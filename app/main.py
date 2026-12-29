"""TrashJets AI（糊弄航空）FastAPI + WebSocket 多人派对服务端。"""

from __future__ import annotations

import asyncio
import random
import string
import time
import os
import socket
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.ai_brain import SlowBrainService
from app.engine import GameRoom

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
TICK_HZ = 15.0


class RoomManager:
    def __init__(self) -> None:
        self.rooms: dict[str, GameRoom] = {}
        self.sockets: dict[str, dict[str, WebSocket]] = {}
        self.brain = SlowBrainService()
        self._loop_task: asyncio.Task[None] | None = None
        self.room_tasks: dict[str, set[asyncio.Task[Any]]] = {}

    def _spawn_room_task(self, room_code: str, coro: Any) -> asyncio.Task[Any]:
        task = asyncio.create_task(coro)
        self.room_tasks.setdefault(room_code, set()).add(task)
        task.add_done_callback(lambda t: self.room_tasks.get(room_code, set()).discard(t))
        return task

    def _destroy_room(self, room_code: str) -> None:
        for task in self.room_tasks.pop(room_code, set()):
            task.cancel()
        self.rooms.pop(room_code, None)
        self.sockets.pop(room_code, None)

    def get_or_create_room(self, room_code: str) -> GameRoom:
        code = room_code.strip().upper()[:8] or self.new_room_code()
        if code not in self.rooms:
            self.rooms[code] = GameRoom(room_code=code)
            self.sockets[code] = {}
        return self.rooms[code]

    def new_room_code(self) -> str:
        return "".join(random.choices(string.ascii_uppercase + string.digits, k=4))

    async def broadcast(self, room_code: str) -> None:
        room = self.rooms.get(room_code)
        conns = self.sockets.get(room_code)
        if not room or not conns:
            return
        payload = room.snapshot()
        dead: list[str] = []
        for pid, ws in list(conns.items()):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(pid)
        for pid in dead:
            conns.pop(pid, None)
            room.remove_player(pid)

    async def handle_chat(self, room: GameRoom, player_id: str, text: str) -> None:
        clean = text.strip()[:120]
        player = room.players.get(player_id)
        if not clean or not player:
            return

        room.push_chat(player.name, "player", clean)
        player.speech = clean[:22]
        player.speech_until = time.time() + 3.5
        await self.broadcast(room.room_code)

        if room.phase != "playing":
            return

        # 慢脑路由 1：若玩家显式叫阿呆/下达维修指令，或者当前无客舱乘客危机 → 走 AI 猪队友指令解析
        is_ai_cmd = any(
            k in clean for k in ("阿呆", "灭火", "引擎", "开飞机", "驾驶", "胶带", "漏油", "帮忙", "干活")
        )
        cabin_crisis = room.crises.get("cabin")

        if cabin_crisis and not is_ai_cmd:
            self._spawn_room_task(room.room_code, self._run_passenger_persuasion(room, player_id, player.name, clean, cabin_crisis))
        elif room.enable_ai_teammate:
            self._spawn_room_task(room.room_code, self._run_teammate_command(room, player.name, clean))

    async def _run_passenger_persuasion(
        self, room: GameRoom, player_id: str, player_name: str, text: str, crisis: Any
    ) -> None:
        try:
            result = await self.brain.judge_passenger_persuasion(
            player_name=player_name,
            message=text,
            persona=crisis.passenger_persona or "奇葩乘客",
            crisis_title=crisis.title,
            )
        except asyncio.CancelledError:
            return
        if self.rooms.get(room.room_code) is not room: return
        room.apply_persuasion_result(
            player_id=player_id,
            success=result["success"],
            passenger_reply=result["passenger_reply"],
            bonus_hull=result["bonus_hull"],
        )
        await self.broadcast(room.room_code)

    async def _run_teammate_command(self, room: GameRoom, player_name: str, text: str) -> None:
        crises = [c.to_dict() for c in room.crises.values()]
        try:
            result = await self.brain.parse_teammate_command(player_name, text, crises)
        except asyncio.CancelledError:
            return
        if self.rooms.get(room.room_code) is not room: return
        room.assign_ai_target(result["station"], result["reply"])
        await self.broadcast(room.room_code)

    async def _generate_report(self, room: GameRoom) -> None:
        players_summary = [
            {
                "name": p.name,
                "is_ai": p.is_ai,
                "fixes_done": p.fixes_done,
                "work_ticks": p.work_ticks,
                "persuade_wins": p.persuade_wins,
                "persuade_fails": p.persuade_fails,
                "bump_drops": p.bump_drops,
            }
            for p in room.players.values()
        ]
        try:
            report = await self.brain.generate_blackbox_report(
            survived=room.survived,
            reason=room.end_reason,
            duration_sec=int(room.elapsed_sec),
            stats=room.stats.to_dict(),
            players=players_summary,
            event_log=[e.to_dict() for e in room.event_log],
            )
        except asyncio.CancelledError:
            return
        if self.rooms.get(room.room_code) is not room: return
        room.blackbox_report = report
        await self.broadcast(room.room_code)

    async def game_loop(self) -> None:
        dt = 1.0 / TICK_HZ
        while True:
            await asyncio.sleep(dt)
            for code, room in list(self.rooms.items()):
                if room.phase == "playing":
                    ended = room.tick(dt)
                    if ended:
                        self._spawn_room_task(code, self._generate_report(room))
                    await self.broadcast(code)


manager = RoomManager()

async def server_info(request: Request) -> dict[str, Any]:
    ips = set()
    try:
        for item in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = item[4][0]
            if not ip.startswith("127.") and not ip.startswith("169.254."): ips.add(ip)
    except OSError:
        pass
    port = request.url.port or int(os.getenv("PORT", "8000"))
    lan_ips = sorted(ips)
    return {"lan_ips": lan_ips, "port": port, "urls": [f"http://{ip}:{port}" for ip in lan_ips]}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    manager._loop_task = asyncio.create_task(manager.game_loop())
    try:
        yield
    finally:
        if manager._loop_task:
            manager._loop_task.cancel()


app = FastAPI(title="糊弄航空 TrashJets AI", lifespan=lifespan)
app.get("/api/server-info")(server_info)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
async def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/health")
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "llm_enabled": manager.brain.llm_enabled,
        "rooms": len(manager.rooms),
    }


@app.post("/api/rooms")
async def create_room() -> dict[str, str]:
    code = manager.new_room_code()
    manager.get_or_create_room(code)
    return {"room_code": code}


@app.websocket("/ws/{room_code}")
async def room_ws(websocket: WebSocket, room_code: str, name: str = "倒霉机长") -> None:
    await websocket.accept()
    room = manager.get_or_create_room(room_code)
    if not room.can_join():
        await websocket.send_json({"type": "error", "message": "房间已满（最多 8 人）"})
        await websocket.close(code=4008)
        return
    player = room.add_player(name)
    manager.sockets[room.room_code][player.id] = websocket

    await websocket.send_json({"type": "welcome", "player_id": player.id, "room_code": room.room_code})
    await manager.broadcast(room.room_code)

    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")
            if msg_type == "input":
                room.set_player_input(
                    player.id,
                    float(data.get("vx", 0.0)),
                    float(data.get("vy", 0.0)),
                    bool(data.get("interacting", False)),
                    drop=bool(data.get("drop", False)),
                )
            elif msg_type == "start":
                enable_ai = data.get("enable_ai_teammate")
                room.start_match(enable_ai_teammate=bool(enable_ai) if enable_ai is not None else None, difficulty=data.get("difficulty"))
                await manager.broadcast(room.room_code)
            elif msg_type == "chat":
                await manager.handle_chat(room, player.id, str(data.get("text", "")))
            elif msg_type == "select_role":
                if room.set_player_role(player.id, str(data.get("role", ""))):
                    await manager.broadcast(room.room_code)
    except WebSocketDisconnect:
        pass
    finally:
        manager.sockets.get(room.room_code, {}).pop(player.id, None)
        room.remove_player(player.id)
        if room.human_count() == 0:
            manager._destroy_room(room.room_code)
        else:
            await manager.broadcast(room.room_code)
