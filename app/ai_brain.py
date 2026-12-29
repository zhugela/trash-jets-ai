"""【慢脑 Slow Brain】异步 AI 服务（非阻塞，支持真 LLM + 零配置内置喜剧回退）。

职责：
1. parse_teammate_command：听懂玩家队内聊天指令，给 AI 猪队友下发工位动作 + 嘴硬吐槽；
2. judge_passenger_persuasion：判定玩家嘴炮忽悠奇葩乘客是成功安抚还是惹毛对方；
3. generate_blackbox_report：局后根据真实操作日志生成《民航黑匣子甩锅报告》。

支持 OpenAI 兼容接口（DeepSeek / 通义千问 / 本机 RTX 3070 Ollama）。
若未配置 API Key 或接口超时，自动无缝切到内置喜剧规则引擎，绝不阻塞游戏画面。
"""

from __future__ import annotations

import json
import os
import random
from typing import Any

import httpx

from app.models import BlackboxReport, StationId

VALID_STATIONS: set[str] = {"cockpit", "engine_top", "engine_bottom", "cabin"}


class SlowBrainService:
    def __init__(self) -> None:
        self.base_url = os.getenv("LLM_BASE_URL", "").rstrip("/")
        self.api_key = os.getenv("LLM_API_KEY", "")
        self.model = os.getenv("LLM_MODEL", "deepseek-chat")
        self.timeout_sec = float(os.getenv("LLM_TIMEOUT_SEC", "6.0"))

    @property
    def llm_enabled(self) -> bool:
        return bool(self.base_url and (self.api_key or "127.0.0.1" in self.base_url or "localhost" in self.base_url))

    async def _call_llm_json(self, system_prompt: str, user_prompt: str) -> dict[str, Any] | None:
        if not self.llm_enabled:
            return None
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        payload = {
            "model": self.model,
            "temperature": 0.7,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout_sec) as client:
                resp = await client.post(f"{self.base_url}/chat/completions", headers=headers, json=payload)
                resp.raise_for_status()
                content = resp.json()["choices"][0]["message"]["content"]
                return json.loads(content)
        except Exception:
            return None

    async def parse_teammate_command(
        self,
        player_name: str,
        message: str,
        active_crises: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """解析玩家喊话，返回 {'station': StationId | None, 'reply': str, 'source': 'llm'|'fallback'}。"""
        sys_prompt = (
            "你是廉价破烂航空《糊弄航空》里的实习AI空少「阿呆」，性格嘴硬但真去干活。"
            "根据玩家喊话，决定去哪个工位：cockpit(驾驶舱/高度/雷暴)、engine_top(左引擎/灭火/胶带)、"
            "engine_bottom(右引擎/漏油)、cabin(客舱/乘客/泡面)，或者 null（没指派具体任务）。"
            "只输出 JSON：{\"station\": \"cockpit|engine_top|engine_bottom|cabin|null\", \"reply\": \"25字以内搞笑嘴硬回复\"}。"
        )
        user_prompt = f"玩家「{player_name}」喊：{message}\n当前机舱危机：{json.dumps(active_crises, ensure_ascii=False)}"
        llm_data = await self._call_llm_json(sys_prompt, user_prompt)
        if llm_data and isinstance(llm_data.get("reply"), str):
            raw_station = llm_data.get("station")
            station: StationId | None = raw_station if raw_station in VALID_STATIONS else None
            return {"station": station, "reply": llm_data["reply"][:60], "source": "llm"}

        return self._fallback_teammate_command(message, active_crises)

    def _fallback_teammate_command(
        self,
        message: str,
        active_crises: list[dict[str, Any]],
    ) -> dict[str, Any]:
        text = message.lower()
        station: StationId | None = None
        if any(k in text for k in ("驾驶", "高度", "机头", "开飞机", "雷暴", "cockpit")):
            station = "cockpit"
            reply = "收到！别催，我这就去按住操纵杆，科目二我都一把过！"
        elif any(k in text for k in ("左", "上引擎", "engine_top")):
            station = "engine_top"
            reply = "左引擎包我身上！刚撕了三卷 9.9 包邮强力胶带！"
        elif any(k in text for k in ("右", "下引擎", "漏油", "engine_bottom")):
            station = "engine_bottom"
            reply = "冲向右引擎！拍两巴掌再贴张符，肯定能重启！"
        elif any(k in text for k in ("火", "引擎", "修", "胶带")):
            fire_stations = [c["station"] for c in active_crises if c["station"] in ("engine_top", "engine_bottom")]
            station = fire_stations[0] if fire_stations else "engine_top"
            reply = "别慌！灭火器我拎着呢，先喷引擎再喷你！"
        elif any(k in text for k in ("乘客", "客舱", "大爷", "网红", "榴莲", "鸡", "哄", "安抚", "cabin")):
            station = "cabin"
            reply = "我去客舱画大饼！实在不行我就把机长卖给乘客！"
        elif any(k in text for k in ("帮忙", "救命", "干活", "阿呆")):
            if active_crises:
                station = active_crises[0]["station"]
                reply = f"来了来了！先救「{active_crises[0]['title']}」，扣我绩效也没钱扣！"
            else:
                reply = "现在风平浪静，我先在过道溜达摸会儿鱼~"
        else:
            reply = random.choice([
                "听见了但没完全听懂，要我去修引擎还是哄乘客直说！",
                "别光打字啊，喊「阿呆修引擎/开飞机/哄乘客」我立马冲！",
            ])
        return {"station": station, "reply": reply, "source": "fallback"}

    async def judge_passenger_persuasion(
        self,
        player_name: str,
        message: str,
        persona: str,
        crisis_title: str,
    ) -> dict[str, Any]:
        """判定玩家嘴炮忽悠奇葩乘客的效果。"""
        sys_prompt = (
            "你是《糊弄航空》里的奇葩乘客裁判。乘客正在客舱闹事，玩家打字试图嘴炮安抚或忽悠乘客。"
            "只要玩家的话足够诚恳、搞笑、画大饼、给优惠或顺着乘客脾气说，就判 success=true；"
            "如果玩家态度恶劣、骂人或敷衍敷衍到离谱，就判 success=false。"
            "只输出 JSON：{\"success\": true|false, \"passenger_reply\": \"30字以内乘客搞笑回应\", \"bonus_hull\": 0或5}。"
        )
        user_prompt = (
            f"闹事乘客：{persona}（危机：{crisis_title}）\n"
            f"机组「{player_name}」对乘客说：{message}"
        )
        llm_data = await self._call_llm_json(sys_prompt, user_prompt)
        if llm_data and isinstance(llm_data.get("success"), bool) and isinstance(llm_data.get("passenger_reply"), str):
            return {
                "success": llm_data["success"],
                "passenger_reply": llm_data["passenger_reply"][:80],
                "bonus_hull": 5 if llm_data.get("bonus_hull") else 0,
                "source": "llm",
            }

        return self._fallback_passenger_persuasion(message, persona)

    def _fallback_passenger_persuasion(self, message: str, persona: str) -> dict[str, Any]:
        rude_words = ("闭嘴", "滚", "跳机", "烦死", "别闹", "傻", "扔出去", "关我屁事")
        sweet_words = (
            "免单", "退钱", "升舱", "免费", "送", "大哥", "大爷", "姐", "抱歉", "对不起",
            "网红", "流量", "热搜", "加蛋", "头等舱", "优惠券", "安全", "马上", "安排", "老板", "VIP",
        )
        if any(w in message for w in rude_words):
            return {
                "success": False,
                "passenger_reply": f"【{persona}】好啊你敢凶我？！家人们快录屏，这破航司要杀人啦！",
                "bonus_hull": 0,
                "source": "fallback",
            }
        if any(w in message for w in sweet_words) or len(message.strip()) >= 8:
            bonus = 5 if any(w in message for w in ("免单", "升舱", "头等舱", "流量", "VIP")) else 0
            reply = (
                f"【{persona}】这还差不多！既然给升舱，我顺手把旁边松掉的铆钉也帮你们拧紧！"
                if bonus
                else f"【{persona}】看你嘴甜态度好，这事算了，赶紧把飞机开稳！"
            )
            return {
                "success": True,
                "passenger_reply": reply,
                "bonus_hull": bonus,
                "source": "fallback",
            }
        return {
            "success": False,
            "passenger_reply": f"【{persona}】就这？敷衍谁呢！不给个说法我今天就坐过道不起来了！",
            "bonus_hull": 0,
            "source": "fallback",
        }

    async def generate_blackbox_report(
        self,
        survived: bool,
        reason: str,
        duration_sec: int,
        stats: dict[str, float],
        players: list[dict[str, Any]],
        event_log: list[dict[str, Any]],
    ) -> BlackboxReport:
        """局后根据真实遥测日志生成《民航黑匣子甩锅报告》。"""
        sys_prompt = (
            "你是民航黑匣子喜剧调查官，根据《糊弄航空》一局真实记录写搞笑甩锅报告。"
            "只输出 JSON：{\"outcome_title\": \"8~16字标题\", \"summary\": \"50~100字毒舌总结\", "
            "\"awards\": [{\"title\": \"称号\", \"winner\": \"名字\", \"reason\": \"实锤理由\"}], "
            "\"highlights\": [\"3条搞笑关键时刻\"]}。"
        )
        user_prompt = json.dumps(
            {
                "survived": survived,
                "reason": reason,
                "duration_sec": duration_sec,
                "final_stats": stats,
                "players": players,
                "recent_events": event_log[-18:],
            },
            ensure_ascii=False,
        )
        llm_data = await self._call_llm_json(sys_prompt, user_prompt)
        if (
            llm_data
            and isinstance(llm_data.get("outcome_title"), str)
            and isinstance(llm_data.get("summary"), str)
            and isinstance(llm_data.get("awards"), list)
        ):
            return BlackboxReport(
                outcome_title=llm_data["outcome_title"],
                summary=llm_data["summary"],
                awards=llm_data["awards"][:4],
                highlights=[str(x) for x in llm_data.get("highlights", [])][:4],
                source="llm",
            )

        return self._fallback_blackbox_report(survived, reason, duration_sec, stats, players, event_log)

    def _fallback_blackbox_report(
        self,
        survived: bool,
        reason: str,
        duration_sec: int,
        stats: dict[str, float],
        players: list[dict[str, Any]],
        event_log: list[dict[str, Any]],
    ) -> BlackboxReport:
        outcome_title = (
            "奇迹迫降！胶带航空再创民航史诗" if survived else f"黑匣子已打捞：{reason}"
        )
        summary = (
            f"本次红眼航班历时 {duration_sec} 秒，最终以机身 {stats['hull']}% / 高度 {stats['altitude']}% / 好评 {stats['rating']}% 收官。"
            + ("虽然机翼全靠胶带硬撑，但至少全员活着落地了！" if survived else f"经调查组反复回放黑匣子，坠机主因系「{reason}」，建议全员回炉重考科目二。")
        )

        awards: list[dict[str, str]] = []
        if players:
            mvp = max(players, key=lambda p: (p["fixes_done"], p["work_ticks"]))
            slacker = min(players, key=lambda p: (p["fixes_done"], p["work_ticks"]))
            awards.append({
                "title": "最佳救火队长",
                "winner": mvp["name"],
                "reason": f"全场累计扑灭/修复 {mvp['fixes_done']} 次危机，全机唯一带薪干活的人。",
            })
            if len(players) > 1 and slacker["name"] != mvp["name"]:
                awards.append({
                    "title": "头号背锅观光客",
                    "winner": slacker["name"],
                    "reason": f"全场仅完成 {slacker['fixes_done']} 次维修，疑似花钱买票上来体验失重的。",
                })
            talker = max(players, key=lambda p: p["persuade_wins"])
            if talker["persuade_wins"] > 0:
                awards.append({
                    "title": "嘴强王者",
                    "winner": talker["name"],
                    "reason": f"嘴炮成功安抚奇葩乘客 {talker['persuade_wins']} 次，画大饼功力深厚。",
                })
            bumper = max(players, key=lambda p: p.get("bump_drops", 0))
            if bumper.get("bump_drops", 0) > 0:
                awards.append({"title": "过道碰碰车", "winner": bumper["name"], "reason": f"撞落队友道具 {bumper['bump_drops']} 次。"})
            fixer = max(players, key=lambda p: p["fixes_done"])
            if fixer["fixes_done"] > 0:
                awards.append({"title": "9.9 胶带战神", "winner": fixer["name"], "reason": f"修复危机 {fixer['fixes_done']} 次。"})

        highlights = [
            f"[{e['elapsed_sec']}s] {e['actor']}：{e['detail'] or e['event']}"
            for e in event_log[-4:]
        ]
        if not highlights:
            highlights = ["黑匣子磁带被胶带粘住了，暂未记录到更离谱的瞬间。"]

        return BlackboxReport(
            outcome_title=outcome_title,
            summary=summary,
            awards=awards,
            highlights=highlights,
            source="fallback",
        )
