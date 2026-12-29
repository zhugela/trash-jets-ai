from __future__ import annotations

import asyncio

from fastapi.testclient import TestClient

from app.ai_brain import SlowBrainService
from app.engine import AI_TEAMMATE_ID, GameRoom
from app.main import app
from app.models import STATIONS


def test_engine_start_repair_and_win() -> None:
    room = GameRoom(room_code="TEST", flight_duration_sec=5.0)
    player = room.add_player("亮哥")
    room.start_match(enable_ai_teammate=False)

    assert room.phase == "playing"
    assert "engine_top" in room.crises

    # 把玩家放到左引擎位置并按住维修键，验证危机可以被扑灭
    st = STATIONS["engine_top"]
    player.x, player.y = st.x, st.y
    room.set_player_input(player.id, 0.0, 0.0, True)

    for _ in range(50):
        room.tick(0.1)
        if "engine_top" not in room.crises:
            break

    assert "engine_top" not in room.crises
    assert player.fixes_done >= 1

    # 推进剩余倒计时直到平安降落
    ended = False
    for _ in range(100):
        room.crises.clear()
        if room.tick(0.1):
            ended = True
            break

    assert ended is True
    assert room.phase == "ended"
    assert room.survived is True


def test_engine_ai_teammate_moves_and_fixes_crisis() -> None:
    room = GameRoom(room_code="AIBOT", flight_duration_sec=60.0)
    room.add_player("机长")
    room.start_match(enable_ai_teammate=True)
    assert AI_TEAMMATE_ID in room.players
    assert "engine_top" in room.crises

    for _ in range(120):
        room.tick(0.1)
        if "engine_top" not in room.crises:
            break

    assert "engine_top" not in room.crises
    assert room.players[AI_TEAMMATE_ID].fixes_done >= 1


def test_slow_brain_fallback_command_persuasion_and_report() -> None:
    brain = SlowBrainService()
    brain.base_url = ""  # 强制走内置回退模式

    cmd = asyncio.run(brain.parse_teammate_command("亮哥", "阿呆快去驾驶舱稳住高度", []))
    assert cmd["station"] == "cockpit"
    assert cmd["source"] == "fallback"

    ok = asyncio.run(
        brain.judge_passenger_persuasion("亮哥", "大爷别生气，给您免费升头等舱！", "带活鸡的张大爷", "带活鸡上机")
    )
    assert ok["success"] is True
    assert ok["bonus_hull"] == 5

    bad = asyncio.run(
        brain.judge_passenger_persuasion("亮哥", "闭嘴滚出去", "带活鸡的张大爷", "带活鸡上机")
    )
    assert bad["success"] is False

    report = asyncio.run(
        brain.generate_blackbox_report(
            survived=True,
            reason="奇迹降落",
            duration_sec=120,
            stats={"hull": 72.0, "altitude": 85.0, "rating": 90.0},
            players=[
                {"name": "亮哥", "is_ai": False, "fixes_done": 4, "work_ticks": 120, "persuade_wins": 2, "persuade_fails": 0},
                {"name": "阿呆(AI空少)", "is_ai": True, "fixes_done": 1, "work_ticks": 40, "persuade_wins": 0, "persuade_fails": 0},
            ],
            event_log=[{"elapsed_sec": 12, "event": "crisis_fixed", "actor": "亮哥", "detail": "解决了左引擎起火"}],
        )
    )
    assert report.outcome_title
    assert len(report.awards) >= 2


def test_websocket_two_player_room_sync() -> None:
    client = TestClient(app)
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"

    room_code = client.post("/api/rooms").json()["room_code"]
    with client.websocket_connect(f"/ws/{room_code}?name=机长A") as ws1:
        w1 = ws1.receive_json()
        assert w1["type"] == "welcome"
        s1 = ws1.receive_json()
        assert s1["type"] == "state"

        with client.websocket_connect(f"/ws/{room_code}?name=副驾B") as ws2:
            w2 = ws2.receive_json()
            assert w2["type"] == "welcome"
            s2 = ws2.receive_json()
            assert len(s2["players"]) == 2

            ws1.send_json({"type": "start", "enable_ai_teammate": True})
            started = None
            for _ in range(5):
                msg = ws2.receive_json()
                if msg.get("phase") == "playing":
                    started = msg
                    break
            assert started is not None
            assert len(started["players"]) == 3  # 2 真人 + 1 AI 猪队友
            assert len(started["crises"]) >= 1


def test_eight_humans_and_ai_capacity() -> None:
    room = GameRoom("EIGHT")
    players = [room.add_player(str(i)) for i in range(8)]
    assert len({p.color for p in players}) == 8
    assert room.can_join() is False
    room.start_match(enable_ai_teammate=True)
    assert len(room.players) == 9


def test_items_turbulence_and_chain() -> None:
    room = GameRoom("M1", flight_duration_sec=30)
    player = room.add_player("测试")
    room.start_match(enable_ai_teammate=False)
    player.x, player.y = 315.0, 145.0
    room.set_player_input(player.id, 0, 0, True)
    room.tick(0.1)
    assert player.carrying == "extinguisher"
    room.elapsed_sec = 8.0
    room.tick(0.01)
    assert room.crises["engine_top"].chain_triggered
    assert "cabin" in room.crises
    assert 0 <= room.stats.turbulence <= 1
    assert len(room.snapshot()["items"]) == 3


def test_drop_pass_and_collision_stays_in_bounds() -> None:
    room = GameRoom("DROP")
    a, b = room.add_player("a"), room.add_player("b")
    room.start_match(False)
    a.carrying = "snack_box"; a.x = b.x = 95.0; a.y = b.y = 72.0
    room.set_player_input(a.id, 1, 0, False, drop=True)
    assert b.carrying == "snack_box" or room.dropped_items
    room.stats.turbulence = 0.8; a.vx = 1.0; b.carrying = "duct_tape"
    room.tick(0.01)
    assert 95 <= a.x <= 725 and 72 <= a.y <= 368


def test_director_event_and_role_bonus_contract() -> None:
    room = GameRoom("ROLE")
    p = room.add_player("captain")
    assert room.set_player_role(p.id, "captain") is True
    assert room.set_player_role(p.id, "invalid") is False
    room.start_match(False); room.next_event_at = 0; room.tick(0.01)
    assert room.active_event is not None
    assert room.snapshot()["active_event"]["id"] in {"captain_toilet", "luggage_burst", "mystery_inspector"}

def test_eight_player_chaos_stress_smoke() -> None:
    room = GameRoom("STRESS", flight_duration_sec=3)
    for i in range(8):
        p = room.add_player(str(i)); room.set_player_role(p.id, ("captain", "mechanic", "attendant", "intern")[i % 4])
    room.start_match(True, "chaos")
    for tick in range(60):
        for p in list(room.players.values()):
            if not p.is_ai: room.set_player_input(p.id, 1, 0, True, drop=(tick % 10 == 0))
        room.tick(0.1)
        assert all(95 <= p.x <= 725 and 72 <= p.y <= 368 for p in room.players.values())
    assert room.snapshot()["difficulty"] == "chaos"
