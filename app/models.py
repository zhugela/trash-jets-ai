from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Literal

StationId = Literal["cockpit", "engine_top", "engine_bottom", "cabin"]
ItemType = Literal["extinguisher", "duct_tape", "snack_box"]
RoleId = Literal["captain", "mechanic", "attendant", "intern"]
Difficulty = Literal["chill", "normal", "chaos"]
DirectorEventId = Literal["captain_toilet", "luggage_burst", "mystery_inspector"]

@dataclass
class DirectorEventState:
    id: DirectorEventId
    title: str
    desc: str
    remaining_sec: float
    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "title": self.title, "desc": self.desc, "remaining_sec": round(max(0.0, self.remaining_sec), 1)}

@dataclass
class DroppedItem:
    id: str
    item_id: ItemType
    x: float
    y: float
    radius: float = 34.0

    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "item_id": self.item_id, "x": self.x, "y": self.y}
RoomPhase = Literal["lobby", "playing", "ended"]


@dataclass
class ItemDef:
    id: ItemType
    name: str
    x: float
    y: float
    radius: float = 42.0
    target_stations: tuple[StationId, ...] = ()

    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "name": self.name, "x": self.x, "y": self.y, "radius": self.radius, "target_stations": list(self.target_stations)}


ITEMS: dict[ItemType, ItemDef] = {
    "extinguisher": ItemDef("extinguisher", "???", 315.0, 145.0, target_stations=("engine_top", "engine_bottom")),
    "duct_tape": ItemDef("duct_tape", "9.9????", 565.0, 290.0, target_stations=("cockpit", "engine_top", "engine_bottom")),
    "snack_box": ItemDef("snack_box", "????/??", 275.0, 295.0, target_stations=("cabin",)),
}


@dataclass
class StationDef:
    id: StationId
    name: str
    role: str
    x: float
    y: float
    radius: float = 56.0


STATIONS: dict[StationId, StationDef] = {
    "cockpit": StationDef("cockpit", "驾驶舱", "稳住高度/避雷暴", 670.0, 220.0, 60.0),
    "engine_top": StationDef("engine_top", "左引擎", "灭火/狂贴胶带", 390.0, 96.0, 56.0),
    "engine_bottom": StationDef("engine_bottom", "右引擎", "补漏油/拍重启", 390.0, 344.0, 56.0),
    "cabin": StationDef("cabin", "奇葩客舱", "端茶送水/嘴炮安抚", 200.0, 220.0, 62.0),
}


@dataclass
class PlayerState:
    id: str
    name: str
    color: str
    x: float = 440.0
    y: float = 220.0
    vx: float = 0.0
    vy: float = 0.0
    is_ai: bool = False
    interacting: bool = False
    bump_drops: int = 0
    bump_cooldown_until: float = 0.0
    role: RoleId = "attendant"
    carrying: ItemType | None = None
    ai_target: StationId | None = None
    fixes_done: int = 0
    work_ticks: int = 0
    persuade_wins: int = 0
    persuade_fails: int = 0
    speech: str = ""
    speech_until: float = 0.0

    def to_dict(self, now: float) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "color": self.color,
            "x": round(self.x, 1),
            "y": round(self.y, 1),
            "is_ai": self.is_ai,
            "interacting": self.interacting,
            "carrying": self.carrying,
            "role": self.role,
            "ai_target": self.ai_target,
            "fixes_done": self.fixes_done,
            "speech": self.speech if now < self.speech_until else "",
        }


@dataclass
class CrisisState:
    id: str
    station: StationId
    title: str
    description: str
    severity: float  # damage per second
    progress: float = 0.0  # 0..100
    created_at: float = 0.0
    passenger_persona: str = ""
    chain_triggered: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "station": self.station,
            "title": self.title,
            "description": self.description,
            "progress": round(self.progress, 1),
            "passenger_persona": self.passenger_persona,
        }


@dataclass
class ChatMessage:
    sender: str
    role: Literal["player", "ai_teammate", "passenger", "system"]
    text: str
    ts: float

    def to_dict(self) -> dict[str, Any]:
        return {
            "sender": self.sender,
            "role": self.role,
            "text": self.text,
            "ts": round(self.ts, 1),
        }


@dataclass
class PlaneStats:
    hull: float = 100.0
    altitude: float = 100.0
    rating: float = 100.0
    turbulence: float = 0.0

    def to_dict(self) -> dict[str, float]:
        return {
            "hull": round(max(0.0, min(100.0, self.hull)), 1),
            "altitude": round(max(0.0, min(100.0, self.altitude)), 1),
            "rating": round(max(0.0, min(100.0, self.rating)), 1),
            "turbulence": round(max(0.0, min(1.0, self.turbulence)), 2),
        }


@dataclass
class EventLogItem:
    elapsed_sec: int
    event: str
    actor: str = "system"
    detail: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "elapsed_sec": self.elapsed_sec,
            "event": self.event,
            "actor": self.actor,
            "detail": self.detail,
        }


@dataclass
class BlackboxReport:
    outcome_title: str
    summary: str
    awards: list[dict[str, str]] = field(default_factory=list)
    highlights: list[str] = field(default_factory=list)
    source: Literal["llm", "fallback"] = "fallback"

    def to_dict(self) -> dict[str, Any]:
        return {
            "outcome_title": self.outcome_title,
            "summary": self.summary,
            "awards": self.awards,
            "highlights": self.highlights,
            "source": self.source,
        }
