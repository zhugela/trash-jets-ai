"""【快脑 Fast Brain】确定性多人实时合作游戏引擎（不依赖 LLM，0 延迟推进）。"""

from __future__ import annotations

import math
import random
import time
import uuid
from dataclasses import dataclass, field
from typing import Any

from app.models import (
    STATIONS,
    ITEMS,
    BlackboxReport,
    ChatMessage,
    CrisisState,
    DroppedItem,
    DirectorEventState,
    Difficulty,
    EventLogItem,
    PlaneStats,
    PlayerState,
    RoomPhase,
    StationId,
)

PLAYER_COLORS = ["#38bdf8", "#fb7185", "#facc15", "#a78bfa", "#34d399", "#f97316", "#22d3ee", "#e879f9"]
MAX_HUMAN_PLAYERS = 8
SPAWN_POINTS = [(150,100),(300,100),(500,100),(680,120),(680,320),(500,350),(300,350),(150,320)]
AI_TEAMMATE_ID = "ai_adai"
AI_TEAMMATE_NAME = "阿呆(AI空少)"
CABIN_BOUNDS = (95.0, 725.0, 72.0, 368.0)  # min_x, max_x, min_y, max_y

CRISIS_TEMPLATES: list[dict[str, Any]] = [
    {
        "station": "engine_top",
        "title": "左引擎起火冒黑烟",
        "description": "9.9包邮胶带熔化了！快去左引擎灭火重贴！",
        "severity": 3.4,
        "persona": "",
    },
    {
        "station": "engine_bottom",
        "title": "右引擎疯狂漏油",
        "description": "机翼正在往外喷油！去右引擎拍两巴掌堵住！",
        "severity": 3.2,
        "persona": "",
    },
    {
        "station": "cockpit",
        "title": "雷暴气流机头下坠",
        "description": "飞机快掉进海里了！快去驾驶舱把高度拉回来！",
        "severity": 3.8,
        "persona": "",
    },
    {
        "station": "cabin",
        "title": "大爷偷偷带活鸡上机",
        "description": "活鸡满过道乱飞！走去客舱端茶或直接打字嘴炮忽悠大爷！",
        "severity": 3.0,
        "persona": "带活鸡的张大爷",
    },
    {
        "station": "cabin",
        "title": "网红主播嫌泡面没加蛋",
        "description": "10万观众正在看直播骂航司！去客舱或打字画大饼稳住她！",
        "severity": 3.2,
        "persona": "挑刺网红米粒",
    },
    {
        "station": "cabin",
        "title": "神秘大姐开箱吃榴莲",
        "description": "后排乘客快被熏晕了！去客舱处理或打字讲道理劝收起来！",
        "severity": 3.0,
        "persona": "带榴莲的王大姐",
    },
]


@dataclass
class GameRoom:
    room_code: str
    flight_duration_sec: float = 120.0
    phase: RoomPhase = "lobby"
    enable_ai_teammate: bool = True
    players: dict[str, PlayerState] = field(default_factory=dict)
    stats: PlaneStats = field(default_factory=PlaneStats)
    crises: dict[StationId, CrisisState] = field(default_factory=dict)
    chat: list[ChatMessage] = field(default_factory=list)
    event_log: list[EventLogItem] = field(default_factory=list)
    dropped_items: list[DroppedItem] = field(default_factory=list)
    active_event: DirectorEventState | None = None
    next_event_at: float = 0.0
    _event_index: int = 0
    difficulty: Difficulty = "normal"
    started_at: float = 0.0
    elapsed_sec: float = 0.0
    next_crisis_at: float = 0.0
    end_reason: str = ""
    survived: bool = False
    blackbox_report: BlackboxReport | None = None
    _color_idx: int = 0

    def add_player(self, name: str) -> PlayerState:
        pid = uuid.uuid4().hex[:8]
        color = PLAYER_COLORS[self._color_idx % len(PLAYER_COLORS)]
        self._color_idx += 1
        spawn_x, spawn_y = SPAWN_POINTS[self._color_idx % len(SPAWN_POINTS)]
        player = PlayerState(id=pid, name=name.strip()[:16] or "倒霉机长", color=color, x=spawn_x, y=spawn_y)
        self.players[pid] = player
        self.push_chat("广播", "system", f"「{player.name}」登机就位！准备起飞。")
        return player

    def can_join(self) -> bool:
        return self.human_count() < MAX_HUMAN_PLAYERS

    def remove_player(self, player_id: str) -> None:
        player = self.players.pop(player_id, None)
        if player and not player.is_ai:
            self.push_chat("广播", "system", f"「{player.name}」偷偷跳伞离开了机舱。")

    def human_count(self) -> int:
        return sum(1 for p in self.players.values() if not p.is_ai)

    def push_chat(self, sender: str, role: str, text: str) -> None:
        self.chat.append(ChatMessage(sender=sender, role=role, text=text, ts=time.time()))
        if len(self.chat) > 40:
            self.chat = self.chat[-40:]

    def log_event(self, event: str, actor: str = "system", detail: str = "") -> None:
        self.event_log.append(
            EventLogItem(elapsed_sec=int(self.elapsed_sec), event=event, actor=actor, detail=detail)
        )
        if len(self.event_log) > 80:
            self.event_log = self.event_log[-80:]

    def start_match(self, enable_ai_teammate: bool | None = None, difficulty: str | None = None) -> None:
        if enable_ai_teammate is not None:
            self.enable_ai_teammate = enable_ai_teammate
        self.difficulty = difficulty if difficulty in ("chill", "normal", "chaos") else "normal"
        self.phase = "playing"
        self.stats = PlaneStats()
        self.crises.clear()
        self.event_log.clear()
        self.dropped_items.clear()
        self.active_event = None
        self.next_event_at = random.uniform(30.0, 40.0) * {"chill": 1.25, "normal": 1.0, "chaos": 0.7}[self.difficulty]
        self._event_index = 0
        self.blackbox_report = None
        self.end_reason = ""
        self.survived = False
        self.started_at = time.time()
        self.elapsed_sec = 0.0
        self.next_crisis_at = 2.0

        for idx, p in enumerate(self.players.values()):
            p.fixes_done = 0
            p.work_ticks = 0
            p.persuade_wins = 0
            p.persuade_fails = 0
            p.interacting = False
            p.ai_target = None
            p.carrying = None
            p.bump_drops = 0
            p.bump_cooldown_until = 0.0
            if not p.is_ai:
                p.x, p.y = SPAWN_POINTS[idx % len(SPAWN_POINTS)]
            elif p.id == AI_TEAMMATE_ID:
                p.x, p.y = 500.0, 220.0

        if self.enable_ai_teammate:
            if AI_TEAMMATE_ID not in self.players:
                self.players[AI_TEAMMATE_ID] = PlayerState(
                    id=AI_TEAMMATE_ID,
                    name=AI_TEAMMATE_NAME,
                    color="#fb923c",
                    x=500.0,
                    y=220.0,
                    is_ai=True,
                )
        else:
            self.players.pop(AI_TEAMMATE_ID, None)

        self.push_chat("塔台", "system", "🛫 糊弄航空 996 次航班起飞！撑住 120 秒活着降落就算赢！")
        self.log_event("takeoff", "塔台", "红眼破烂航班起飞")
        # 立即触发第一起危机，0秒进入手忙脚乱状态
        self.spawn_crisis(preferred_station="engine_top")

    def set_player_input(self, player_id: str, vx: float, vy: float, interacting: bool, drop: bool = False) -> None:
        player = self.players.get(player_id)
        if not player or player.is_ai:
            return
        mag = math.hypot(vx, vy)
        if mag > 1.0:
            vx /= mag
            vy /= mag
        player.vx = vx
        player.vy = vy
        player.interacting = interacting
        if drop and player.carrying:
            self._drop_or_pass(player)

    def set_player_role(self, player_id: str, role: str) -> bool:
        if role not in ("captain", "mechanic", "attendant", "intern") or player_id not in self.players:
            return False
        self.players[player_id].role = role
        return True

    def assign_ai_target(self, station: StationId | None, speech: str) -> None:
        ai = self.players.get(AI_TEAMMATE_ID)
        if not ai:
            return
        if station is not None:
            ai.ai_target = station
            self.log_event("ai_command", ai.name, f"领命冲向 {STATIONS[station].name}")
        ai.speech = speech
        ai.speech_until = time.time() + 5.0
        self.push_chat(ai.name, "ai_teammate", speech)

    def apply_persuasion_result(
        self,
        player_id: str,
        success: bool,
        passenger_reply: str,
        bonus_hull: int = 0,
    ) -> None:
        player = self.players.get(player_id)
        crisis = self.crises.get("cabin")
        if not crisis:
            return
        actor = player.name if player else "机组"
        self.push_chat(crisis.passenger_persona or "奇葩乘客", "passenger", passenger_reply)
        if success:
            del self.crises["cabin"]
            self.stats.rating = min(100.0, self.stats.rating + 10.0)
            if bonus_hull > 0:
                self.stats.hull = min(100.0, self.stats.hull + bonus_hull)
            if player:
                player.persuade_wins += 1
                player.fixes_done += 1
            if player.carrying == "snack_box":
                player.carrying = None
            self.log_event("persuade_ok", actor, f"嘴炮成功安抚「{crisis.passenger_persona}」")
        else:
            self.stats.rating = max(0.0, self.stats.rating - 12.0)
            if player:
                player.persuade_fails += 1
            self.log_event("persuade_fail", actor, f"把「{crisis.passenger_persona}」彻底惹毛，好评-12")

    def spawn_crisis(self, preferred_station: StationId | None = None) -> CrisisState | None:
        free_stations = [s for s in STATIONS if s not in self.crises]
        if not free_stations:
            return None
        if preferred_station and preferred_station in free_stations:
            candidates = [t for t in CRISIS_TEMPLATES if t["station"] == preferred_station]
        else:
            candidates = [t for t in CRISIS_TEMPLATES if t["station"] in free_stations]
        tpl = random.choice(candidates)
        station: StationId = tpl["station"]
        crisis = CrisisState(
            id=uuid.uuid4().hex[:6],
            station=station,
            title=tpl["title"],
            description=tpl["description"],
            severity=tpl["severity"],
            created_at=self.elapsed_sec,
            passenger_persona=tpl["persona"],
        )
        self.crises[station] = crisis
        self.push_chat("机舱警报", "system", f"⚠️ 【{STATIONS[station].name}】{crisis.title}：{crisis.description}")
        self.log_event("crisis_spawn", "系统", f"{STATIONS[station].name}发生「{crisis.title}」")
        return crisis

    def tick(self, dt: float) -> bool:
        """推进一帧快脑模拟。返回 True 表示本帧刚刚结束游戏（需异步生成黑匣子报告）。"""
        if self.phase != "playing":
            return False

        self.elapsed_sec += dt
        now = time.time()

        if self.active_event:
            self.active_event.remaining_sec -= dt
            if self.active_event.remaining_sec <= 0:
                self.active_event = None
                self.next_event_at = self.elapsed_sec + random.uniform(30.0, 40.0) * {"chill": 1.25, "normal": 1.0, "chaos": 0.7}[self.difficulty]
        if not self.active_event and self.elapsed_sec >= self.next_event_at:
            defs = [("captain_toilet", "机长去上厕所了", "驾驶舱没人扶高度要掉！", 12.0), ("luggage_burst", "行李架炸了", "客舱过道临时减速！", 12.0), ("mystery_inspector", "民航暗访抽查", "修危机可获得额外奖励！", 15.0)]
            eid, title, desc, duration = defs[self._event_index % 3]; self._event_index += 1
            self.active_event = DirectorEventState(eid, title, desc, duration)
            self.push_chat("AI导演", "system", f"🎬 {title}：{desc}")
            self.log_event("director_event", "AI导演", title)
            ai = self.players.get(AI_TEAMMATE_ID)
            if ai:
                ai.ai_target = "cockpit" if eid == "captain_toilet" else ("cabin" if eid == "luggage_burst" and "cabin" in self.crises else (min(self.crises.values(), key=lambda c: c.created_at).station if self.crises else None))
                ai.speech = {"captain_toilet": "我来扶住机头，厕所不能耽误飞行！", "luggage_burst": "行李炸了我也要修！", "mystery_inspector": "暗访来了，大家装得专业点！"}[eid]
                ai.speech_until = now + 5.0
                self.push_chat(ai.name, "ai_teammate", ai.speech)

        # 1. 定时刷出危机（最后 35 秒频率加快，制造高潮）
        if self.elapsed_sec >= self.next_crisis_at:
            humans = max(1, self.human_count())
            max_concurrent = 4 if humans >= 6 else (3 if humans >= 3 else 2)
            if self.elapsed_sec > self.flight_duration_sec - 35 and humans < 6:
                max_concurrent += 1
            if len(self.crises) < max_concurrent:
                self.spawn_crisis()
            interval = random.uniform(7.5, 11.5) if self.elapsed_sec > self.flight_duration_sec - 35 else random.uniform(11.0, 15.5)
            scale = max(0.45, 1.0 - 0.08 * (humans - 1))
            self.next_crisis_at = self.elapsed_sec + interval * scale * {"chill": 1.25, "normal": 1.0, "chaos": 0.72}[self.difficulty]

        # 2. 更新 AI 猪队友寻路与维修行为
        self._tick_ai_teammate(dt, now)

        # 3. 更新所有玩家移动与维修进度
        min_x, max_x, min_y, max_y = CABIN_BOUNDS
        for player in self.players.values():
            speed = 165.0 if player.is_ai else 210.0
            if self.active_event and self.active_event.id == "luggage_burst" and player.x <= 340.0:
                speed *= 0.55
            player.x = max(min_x, min(max_x, player.x + player.vx * speed * dt))
            player.y = max(min_y, min(max_y, player.y + player.vy * speed * dt))

            if self.stats.turbulence >= 0.65:
                player.x = max(min_x, min(max_x, player.x + math.sin(self.elapsed_sec * 6.0) * 55.0 * self.stats.turbulence * dt))

            if player.interacting:
                self._pickup_item(player)
                station = self._nearest_station_in_range(player)
                if station and station in self.crises:
                    crisis = self.crises[station]
                    rate = 24.0 if player.is_ai else 38.0
                    if player.carrying and station in ITEMS[player.carrying].target_stations:
                        rate *= 1.8
                    role_bonus = {"captain": ("cockpit",), "mechanic": ("engine_top", "engine_bottom"), "attendant": ("cabin",), "intern": ("cockpit", "engine_top", "engine_bottom", "cabin")}
                    if station in role_bonus[player.role]: rate *= 1.15 if player.role != "intern" else 1.05
                    crisis.progress = min(100.0, crisis.progress + rate * dt)
                    player.work_ticks += 1
                    if crisis.progress >= 100.0:
                        self._resolve_crisis(station, player)
                elif station == "cockpit" and self.stats.altitude < 100.0:
                    self.stats.altitude = min(100.0, self.stats.altitude + 8.0 * dt)
                    player.work_ticks += 1

        self._resolve_collisions()

        if self.active_event and self.active_event.id == "captain_toilet":
            cockpit_help = any(p.interacting and self._nearest_station_in_range(p) == "cockpit" for p in self.players.values())
            if not cockpit_help:
                self.stats.altitude = max(0.0, self.stats.altitude - 2.5 * dt)

        # 4. 连锁危机与颠簸度
        turbulence = 0.0
        for crisis in list(self.crises.values()):
            turbulence += {"engine_top": .30, "engine_bottom": .30, "cockpit": .35, "cabin": .10}[crisis.station]
            if crisis.station in ("engine_top", "engine_bottom") and self.elapsed_sec - crisis.created_at >= 8.0 and not crisis.chain_triggered:
                crisis.chain_triggered = True
                if "cabin" not in self.crises: self.spawn_crisis(preferred_station="cabin")
                else: self.stats.rating = max(0.0, self.stats.rating - 6.0)
                self.push_chat("机舱警报", "system", "🔥 引擎持续起火，客舱连锁危机爆发！")
                self.log_event("chain_crisis", "系统", "引擎危机引发客舱连锁危机")
            if crisis.chain_triggered: turbulence += .20
        self.stats.turbulence = max(0.0, min(1.0, turbulence * {"chill": .75, "normal": 1.0, "chaos": 1.25}[self.difficulty]))

        # 5. 活跃危机持续扣血
        for station, crisis in list(self.crises.items()):
            dmg = crisis.severity * dt * (1.2 if self.difficulty == "chaos" else 1.0)
            if station in ("engine_top", "engine_bottom"):
                self.stats.hull = max(0.0, self.stats.hull - dmg)
            elif station == "cockpit":
                self.stats.altitude = max(0.0, self.stats.altitude - dmg)
            elif station == "cabin":
                self.stats.rating = max(0.0, self.stats.rating - dmg)

        # 6. 胜负判定
        if self.stats.hull <= 0.0:
            return self._end_match(False, "双发报废、胶带崩裂，机身空中解体")
        if self.stats.altitude <= 0.0:
            return self._end_match(False, "无人拉杆，飞机扎进了海里")
        if self.stats.rating <= 0.0:
            return self._end_match(False, "乘客集体差评暴走，把机长轰下了飞机")
        if self.elapsed_sec >= self.flight_duration_sec:
            return self._end_match(True, "成功熬过 120 秒，破烂航班奇迹降落！")

        return False

    def _tick_ai_teammate(self, dt: float, now: float) -> None:
        ai = self.players.get(AI_TEAMMATE_ID)
        if not ai:
            return
        # 若指令目标已经没危机，自动改去处理最老的危机
        if ai.ai_target and ai.ai_target not in self.crises:
            ai.ai_target = None
        if not ai.ai_target and self.crises:
            oldest = min(self.crises.values(), key=lambda c: c.created_at)
            ai.ai_target = oldest.station

        if not ai.ai_target:
            ai.vx = 0.0
            ai.vy = 0.0
            ai.interacting = False
            return

        if ai.carrying is None:
            matching = [k for k,v in ITEMS.items() if ai.ai_target in v.target_stations]
            wrong = [k for k in ITEMS if k not in matching]
            ai.carrying = random.choice(matching if random.random() < 0.8 or not wrong else wrong)
            if ai.carrying in wrong:
                ai.speech = "????????????????"
                self.push_chat(ai.name, "ai_teammate", ai.speech)
                self.log_event("ai_wrong_item", ai.name, ai.carrying)
        target_st = STATIONS[ai.ai_target]
        dx = target_st.x - ai.x
        dy = target_st.y - ai.y
        dist = math.hypot(dx, dy)
        if dist > 26.0:
            ai.vx = dx / dist
            ai.vy = dy / dist
            ai.interacting = False
        else:
            ai.vx = 0.0
            ai.vy = 0.0
            ai.interacting = True
            if now >= ai.speech_until and random.random() < 0.02:
                ai.speech = random.choice(["胶带贴紧了别晃！", "这破飞机真费手！", "谁来搭把手啊！"])
                ai.speech_until = now + 3.0

    def _pickup_item(self, player: PlayerState) -> None:
        for dropped in list(self.dropped_items):
            if math.hypot(player.x - dropped.x, player.y - dropped.y) <= 48.0:
                player.carrying = dropped.item_id
                self.dropped_items.remove(dropped)
                return
        for item in ITEMS.values():
            if math.hypot(player.x-item.x, player.y-item.y) <= item.radius + 14.0:
                player.carrying = item.id
                return

    def _drop_or_pass(self, player: PlayerState) -> None:
        nearby = [p for p in self.players.values() if p.id != player.id and p.carrying is None and math.hypot(p.x-player.x, p.y-player.y) <= 70]
        item = player.carrying
        if nearby:
            nearby[0].carrying, player.carrying = item, None
            return
        mag = math.hypot(player.vx, player.vy) or 1.0
        x = max(CABIN_BOUNDS[0], min(CABIN_BOUNDS[1], player.x + player.vx / mag * 32))
        y = max(CABIN_BOUNDS[2], min(CABIN_BOUNDS[3], player.y + player.vy / mag * 32))
        self.dropped_items.append(DroppedItem(uuid.uuid4().hex[:6], item, x, y))
        player.carrying = None

    def _resolve_collisions(self) -> None:
        ps = list(self.players.values())
        for i, a in enumerate(ps):
            for b in ps[i+1:]:
                dx, dy = b.x-a.x, b.y-a.y
                d = math.hypot(dx, dy)
                if d >= 28: continue
                if d == 0: dx, dy, d = 1.0, 0.0, 1.0
                nx, ny = dx/d, dy/d
                push = (28-d)*.5
                a.x -= nx*push; a.y -= ny*push; b.x += nx*push; b.y += ny*push
                min_x, max_x, min_y, max_y = CABIN_BOUNDS
                a.x = max(min_x, min(max_x, a.x)); a.y = max(min_y, min(max_y, a.y))
                b.x = max(min_x, min(max_x, b.x)); b.y = max(min_y, min(max_y, b.y))
                if self.stats.turbulence >= .65 and (math.hypot(a.vx,a.vy) >= .7 or math.hypot(b.vx,b.vy) >= .7) and self.elapsed_sec >= max(a.bump_cooldown_until,b.bump_cooldown_until):
                    bumper, victim = (a,b) if math.hypot(a.vx,a.vy) >= math.hypot(b.vx,b.vy) else (b,a)
                    if victim.carrying:
                        self.dropped_items.append(DroppedItem(uuid.uuid4().hex[:6], victim.carrying, victim.x, victim.y)); victim.carrying=None
                        bumper.bump_drops += 1; a.bump_cooldown_until = b.bump_cooldown_until = self.elapsed_sec + 1.5
                        self.push_chat("机舱警报", "system", f"💥 {bumper.name} 把 {victim.name} 的道具撞飞了！")
                        self.log_event("bump_drop", bumper.name, f"撞落 {victim.name} 的道具")

    def _nearest_station_in_range(self, player: PlayerState) -> StationId | None:
        best: StationId | None = None
        best_dist = 9999.0
        for sid, st in STATIONS.items():
            d = math.hypot(player.x - st.x, player.y - st.y)
            if d <= st.radius + 14.0 and d < best_dist:
                best = sid
                best_dist = d
        return best

    def _resolve_crisis(self, station: StationId, player: PlayerState) -> None:
        crisis = self.crises.pop(station, None)
        if not crisis:
            return
        player.fixes_done += 1
        if self.active_event and self.active_event.id == "mystery_inspector":
            self.stats.rating = min(100.0, self.stats.rating + 8.0)
            self.stats.hull = min(100.0, self.stats.hull + 5.0)
        if station in ("engine_top", "engine_bottom"):
            self.stats.hull = min(100.0, self.stats.hull + 6.0)
        elif station == "cockpit":
            self.stats.altitude = min(100.0, self.stats.altitude + 8.0)
        elif station == "cabin":
            self.stats.rating = min(100.0, self.stats.rating + 8.0)
        self.push_chat("机舱广播", "system", f"✅ 「{player.name}」搞定了【{crisis.title}】！")
        self.log_event("crisis_fixed", player.name, f"解决了「{crisis.title}」")

    def _end_match(self, survived: bool, reason: str) -> bool:
        self.phase = "ended"
        self.survived = survived
        self.end_reason = reason
        for p in self.players.values():
            p.vx = 0.0
            p.vy = 0.0
            p.interacting = False
        self.log_event("match_end", "塔台", reason)
        self.push_chat("塔台", "system", f"{'🎉' if survived else '💥'} 航班结束：{reason}")
        return True

    def snapshot(self) -> dict[str, Any]:
        now = time.time()
        remaining = max(0.0, self.flight_duration_sec - self.elapsed_sec) if self.phase == "playing" else 0.0
        return {
            "type": "state",
            "room_code": self.room_code,
            "phase": self.phase,
            "enable_ai_teammate": self.enable_ai_teammate,
            "remaining_sec": round(remaining, 1),
            "duration_sec": int(self.flight_duration_sec),
            "stats": self.stats.to_dict(),
            "items": [it.to_dict() for it in ITEMS.values()],
            "stations": [
                {"id": st.id, "name": st.name, "role": st.role, "x": st.x, "y": st.y, "radius": st.radius}
                for st in STATIONS.values()
            ],
            "players": [p.to_dict(now) for p in self.players.values()],
            "crises": [c.to_dict() for c in self.crises.values()],
            "dropped_items": [d.to_dict() for d in self.dropped_items],
            "active_event": self.active_event.to_dict() if self.active_event else None,
            "difficulty": self.difficulty,
            "chat": [m.to_dict() for m in self.chat[-16:]],
            "survived": self.survived,
            "end_reason": self.end_reason,
            "blackbox_report": self.blackbox_report.to_dict() if self.blackbox_report else None,
        }
