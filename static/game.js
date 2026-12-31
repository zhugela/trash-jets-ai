(() => {
  const $ = (id) => document.getElementById(id);

  let ws = null;
  let myId = null;
  let roomCode = "";
  let latestState = null;
  let lastChatHash = "";
  let reportShownForMatch = false;
  let reportDismissedForMatch = false;
  const DIFFICULTIES = new Set(["chill", "normal", "chaos"]);
  let selectedDifficulty = "normal";
  let lastPhase = "";
  let crisisAlertIds = new Set();
  let lastCrisisAlertAt = -Infinity;
  let lanOrigin = window.location.origin;
  $("lanHint").textContent = "当前地址";
  $("canvasStatus").classList.add("canvas-status");
  let reconnectAttempts = 0; let reconnectTimer = null; let intentionalClose = false;
  let connectionSerial = 0;

  const keys = { w: false, a: false, s: false, d: false, interact: false, drop: false };
  let inputEnabled = false;
  const clouds = Array.from({ length: 12 }, () => ({
    x: Math.random() * 800,
    y: Math.random() * 440,
    r: 18 + Math.random() * 34,
    speed: 45 + Math.random() * 75,
  }));

  fetch("/api/health").then(r=>r.ok?r.json():{}).then(()=>{}).catch(()=>{});
  $("copyLanBtn").addEventListener("click",async()=>{const u=`${lanOrigin}/?room=${encodeURIComponent(roomCode)}`;try{await navigator.clipboard.writeText(u);$("lanHint").textContent="已复制";}catch(_){prompt("局域网链接",u);}});
  function normalizeDifficulty(value) {
    const difficulty = String(value || "").toLowerCase();
    return DIFFICULTIES.has(difficulty) ? difficulty : "normal";
  }
  function setDifficulty(value) {
    selectedDifficulty = normalizeDifficulty(value);
    document.querySelectorAll("[data-difficulty]").forEach((button) => {
      button.classList.toggle("active", button.dataset.difficulty === selectedDifficulty);
    });
  }
  document.querySelectorAll("[data-difficulty]").forEach((b) => b.addEventListener("click", () => setDifficulty(b.dataset.difficulty)));
  $("copyGroupBtn").addEventListener("click",async()=>{const u=`${lanOrigin}/?room=${encodeURIComponent(roomCode)}`;const t=`✈️【糊弄航空 996 航班急招临时工】房号 ${roomCode}，6~8 人 3D 联机边修飞机边甩锅！点链接直接登机：${u}`;try{await navigator.clipboard.writeText(t);$("copyGroupBtn").textContent="已复制";setTimeout(()=>$("copyGroupBtn").textContent="📋 复制群聊开黑文案",1800);}catch(_){prompt("群聊文案",t);}});
  // 预填 URL 上的 room 参数，支持复制链接直接进同一个房间
  const params = new URLSearchParams(window.location.search);
  if (params.get("room")) {
    $("roomCodeInput").value = params.get("room").toUpperCase();
  }

  // 检查慢脑模式（真实 LLM 还是零配置内置喜剧模式）
  fetch("/api/health")
    .then((r) => r.json())
    .then((d) => {
      $("aiModeBadge").textContent = d.llm_enabled ? "🧠 慢脑：真实 LLM" : "🧠 慢脑：内置喜剧模式（免Key可玩）";
    })
    .catch(() => {});

  function setConnectionStatus(label, showReconnect = false) {
    $("networkStatus").textContent = label;
    $("reconnectBtn").style.display = showReconnect ? "inline-block" : "none";
  }

  function scheduleReconnect() {
    if (intentionalClose || !roomCode || reconnectTimer) return;
    reconnectAttempts += 1;
    const delay = Math.min(10000, 1000 * Math.pow(2, Math.min(reconnectAttempts - 1, 3)));
    setConnectionStatus(`重连中… ${reconnectAttempts}`, true);
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      joinRoom();
    }, delay);
  }

  function resetMatchView() {
    reportShownForMatch = false;
    reportDismissedForMatch = false;
    $("reportModal").style.display = "none";
    $("reportFailure").hidden = true;
  }

  function setInputEnabled(enabled) {
    inputEnabled = Boolean(enabled);
    const controls = $("touchControls");
    if (!controls) return;
    controls.setAttribute("aria-disabled", String(!inputEnabled));
    controls.classList.toggle("is-disabled", !inputEnabled);
  }

  async function joinRoom() {
    const name = ($("playerNameInput").value || "倒霉机长").trim();
    let code = roomCode || ($("roomCodeInput").value || "").trim().toUpperCase();
    try {
      if (!code) {
        const res = await fetch("/api/rooms", { method: "POST" });
        if (!res.ok) throw new Error(`room create failed: ${res.status}`);
        const data = await res.json();
        code = String(data.room_code || "").trim().toUpperCase();
        if (!code) throw new Error("room code missing");
      }
    } catch (_) {
      setConnectionStatus("无法创建房间", true);
      scheduleReconnect();
      return;
    }
    roomCode = code;
    setInputEnabled(false);
    resetKeys(false);
    intentionalClose = false;
    if (ws && ws.readyState < 2) {
      intentionalClose = true;
      ws.close();
    }
    intentionalClose = false;
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    const socket = new WebSocket(`${proto}://${window.location.host}/ws/${encodeURIComponent(code)}?name=${encodeURIComponent(name)}`);
    ws = socket;
    const serial = ++connectionSerial;
    setConnectionStatus("连接中…");

    socket.onopen = () => {
      if (ws !== socket || serial !== connectionSerial) return;
      setConnectionStatus("在线");
    };

    socket.onmessage = (ev) => {
      if (ws !== socket || serial !== connectionSerial) return;
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === "welcome") {
        myId = msg.player_id;
        roomCode = msg.room_code;
        lastChatHash = "";
        $("joinView").style.display = "none";
        $("gameView").style.display = "grid";
        $("roomCodeDisplay").textContent = `房间 ${roomCode}`;
        $("copyLinkBtn").style.display = "inline-block";
        window.history.replaceState({}, "", `/?room=${encodeURIComponent(roomCode)}`);
        reconnectAttempts = 0;
        setConnectionStatus("在线");
      } else if (msg.type === "error") {
        intentionalClose = true;
        setConnectionStatus(msg.message || "连接被拒绝", false);
        socket.close();
      } else if (msg.type === "state") {
        const phase = msg.phase || "";
        if ((phase === "playing" && lastPhase !== "playing") || (phase === "lobby" && lastPhase === "ended")) resetMatchView();
        if (phase !== "playing") {
          crisisAlertIds.clear();
          lastCrisisAlertAt = -Infinity;
        }
        setInputEnabled(phase === "playing");
        if (msg.difficulty) setDifficulty(msg.difficulty);
        lastPhase = phase;
        latestState = msg;
        syncHUD(msg);
      }
    };

    socket.onerror = () => {
      if (ws === socket) {
        setInputEnabled(false);
        resetKeys(false);
        setConnectionStatus("连接异常", true);
      }
    };

    socket.onclose = () => {
      if (ws !== socket || serial !== connectionSerial) return;
      ws = null;
      setInputEnabled(false);
      resetKeys(false);
      $("roomCodeDisplay").textContent = `房间 ${roomCode} · 连接已断开`;
      if (!intentionalClose) scheduleReconnect();
    };
  }

  $("joinBtn").addEventListener("click", () => joinRoom());
  $("reconnectBtn").addEventListener("click",()=>{clearTimeout(reconnectTimer); reconnectTimer=null; reconnectAttempts=0; joinRoom();});
  $("copyLinkBtn").addEventListener("click", async () => {
    const url = `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      $("copyLinkBtn").textContent = "已复制！快发给朋友/新标签页打开";
      setTimeout(() => ($("copyLinkBtn").textContent = "复制双人联机链接"), 2200);
    } catch (_) {
      prompt("复制此链接发给朋友一起登机：", url);
    }
  });

  function startMatch() {
    if (!ws || ws.readyState !== 1) return;
    resetMatchView();
    setDifficulty(selectedDifficulty);
    setInputEnabled(false);
    resetKeys(false);
    ws.send(JSON.stringify({ type: "start", enable_ai_teammate: $("aiToggle").checked, use_ai: $("aiToggle").checked, difficulty: normalizeDifficulty(selectedDifficulty) }));
  }

  $("startBtn").addEventListener("click", startMatch);
  document.querySelectorAll("[data-role]").forEach(b=>b.addEventListener("click",()=>{ ws?.send(JSON.stringify({type:"select_role",role:b.dataset.role})); document.querySelectorAll("[data-role]").forEach(x=>x.classList.toggle("active",x===b)); }));
  function bindTouchButton(button, key) {
    const set = (value, event) => {
      event.preventDefault();
      if (!inputEnabled) {
        keys[key] = false;
        pushInput();
        return;
      }
      if (value && button.setPointerCapture) {
        try { button.setPointerCapture(event.pointerId); } catch (_) {}
      }
      keys[key] = value;
      pushInput();
    };
    button.addEventListener("pointerdown", (event) => set(true, event));
    ["pointerup", "pointercancel", "pointerleave", "lostpointercapture"].forEach((type) => {
      button.addEventListener(type, (event) => set(false, event));
    });
  }
  document.querySelectorAll(".touch-controls [data-key]").forEach((button) => bindTouchButton(button, button.dataset.key));
  document.querySelectorAll(".touch-controls [data-action]").forEach((button) => bindTouchButton(button, button.dataset.action === "drop" ? "drop" : "interact"));
  $("restartBtn").addEventListener("click", startMatch);
  $("closeReportBtn").addEventListener("click", () => {
    reportDismissedForMatch = true;
    $("reportModal").style.display = "none";
  });
  $("exportReportBtn").addEventListener("click", exportReportPng);

  // 聊天与嘴炮输入
  function sendChat(text) {
    if (!ws || ws.readyState !== 1) return;
    const clean = text.trim();
    if (!clean) return;
    ws.send(JSON.stringify({ type: "chat", text: clean }));
  }

  $("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sendChat($("chatInput").value);
    $("chatInput").value = "";
    $("chatInput").blur();
  });

  document.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => sendChat(btn.dataset.msg));
  });

  // 键盘控制（在聊天框打字时不劫持 WASD）
  function isTyping() {
    const el = document.activeElement;
    return el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
  }

  function resetKeys(send = true) {
    Object.keys(keys).forEach((key) => { keys[key] = false; });
    if (send) pushInput();
  }

  function updateKey(e, down) {
    if (down && isTyping()) return;
    if (!inputEnabled) {
      if (!down) resetKeys(false);
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "w" || k === "arrowup") keys.w = down;
    else if (k === "s" || k === "arrowdown") keys.s = down;
    else if (k === "a" || k === "arrowleft") keys.a = down;
    else if (k === "d" || k === "arrowright") keys.d = down;
    else if (k === "q" || k === "shift") {
      keys.drop = down;
      e.preventDefault();
    } else if (k === " " || k === "e") {
      keys.interact = down;
      e.preventDefault();
    } else return;
    pushInput();
  }

  window.addEventListener("keydown", (e) => updateKey(e, true));
  window.addEventListener("keyup", (e) => updateKey(e, false));
  window.addEventListener("blur", () => resetKeys());
  window.addEventListener("pagehide", () => { intentionalClose = true; clearTimeout(reconnectTimer); reconnectTimer = null; resetKeys(false); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) resetKeys(); });

  function pushInput() {
    if (!inputEnabled || !ws || ws.readyState !== 1 || !latestState || latestState.phase !== "playing") return;
    const vx = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
    const vy = (keys.s ? 1 : 0) - (keys.w ? 1 : 0);
    ws.send(JSON.stringify({ type: "input", vx, vy, interacting: keys.interact, drop: keys.drop }));
  }
  setInterval(pushInput, 80);

  function passengerAvatar(value) {
    const text = String(value || "");
    if (/鸡|活鸡|大爷/.test(text)) return "/static/assets/avatars/passenger_chicken_uncle.jpg";
    if (/直播|网红|主播/.test(text)) return "/static/assets/avatars/passenger_streamer.jpg";
    if (/榴莲|大姐/.test(text)) return "/static/assets/avatars/passenger_durian_auntie.jpg";
    return null;
  }
  function avatarMarkup(value) {
    const src = passengerAvatar(value);
    return src ? `<img class="passenger-avatar" src="${src}" alt="" aria-hidden="true" onerror="this.hidden=true">` : "";
  }
  function updateCrisisAudio(crises, phase) {
    if (phase !== "playing") {
      crisisAlertIds.clear();
      lastCrisisAlertAt = -Infinity;
      return;
    }
    const activeIds = new Set((Array.isArray(crises) ? crises : []).map((crisis) => String(crisis.id || crisis.station || crisis.title || "crisis")));
    const hasNewCrisis = [...activeIds].some((id) => !crisisAlertIds.has(id));
    const now = performance.now();
    if (hasNewCrisis && now - lastCrisisAlertAt >= 850) {
      window.trashJetsSfx?.crisis?.();
      lastCrisisAlertAt = now;
    }
    crisisAlertIds = activeIds;
  }
  function crisisProgress(value) {
    const progress = Number(value);
    return Number.isFinite(progress) ? Math.max(0, Math.min(100, Math.round(progress))) : 0;
  }
  function renderCrisisStrip(strip, crises, stations, phase) {
    const activeCrises = Array.isArray(crises) ? crises : [];
    const stationById = new Map(
      (Array.isArray(stations) ? stations : [])
        .filter((station) => station && station.id != null)
        .map((station) => [String(station.id), station])
    );
    if (!activeCrises.length) {
      strip.classList.remove("has-alert");
      strip.innerHTML = `
        <div class="crisis-strip-head">
          <div class="crisis-strip-title"><span class="crisis-kicker">// CRISIS TRIAGE</span><strong>STANDBY</strong></div>
          <span class="crisis-strip-status">STANDBY // ${phase === "playing" ? "NO ACTIVE INCIDENTS" : "AWAITING TAKEOFF"}</span>
        </div>
        <div class="crisis-empty">
          <span class="crisis-empty-mark">✓</span>
          <div><strong>NO ACTIVE INCIDENTS</strong><span>${phase === "playing" ? "抓紧喘气，下一次危机随时出现" : "航班起飞后，危机会在这里排队"}</span></div>
        </div>`;
      return;
    }

    strip.classList.add("has-alert");
    const cards = activeCrises.map((crisis, index) => {
      const stationId = String(crisis?.station || "");
      const station = stationById.get(stationId);
      const stationName = station?.name || stationId || "未知工位";
      const stationRole = station?.role || "";
      const title = crisis?.title || "未命名危机";
      const progress = crisisProgress(crisis?.progress);
      const progressState = progress >= 65 ? "REPAIR // NEAR CLEAR" : progress > 0 ? "REPAIR // IN PROGRESS" : "ALERT // NEEDS CREW";
      const progressClass = progress >= 65 ? " is-recovering" : "";
      return `
        <article class="crisis-card${progressClass}">
          <div class="crisis-card-top">
            <div class="crisis-station-wrap"><span class="crisis-station">${escapeHtml(stationName)}</span>${stationRole ? `<span class="crisis-station-role">${escapeHtml(stationRole)}</span>` : ""}</div>
            <span class="crisis-station-id">${escapeHtml(stationId || "UNKNOWN")}</span>
          </div>
          <h3 class="crisis-title">${avatarMarkup(title)}${escapeHtml(title)}</h3>
          <div class="crisis-progress-row"><span>REPAIR PROGRESS</span><strong>${progress}%</strong></div>
          <div class="crisis-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}" aria-label="${escapeHtml(`${stationName} ${title} 修复进度`)}"><i style="width:${progress}%"></i></div>
          <div class="crisis-card-foot"><span class="crisis-card-status">${progressState}</span><span>PRIORITY ${String(index + 1).padStart(2, "0")}</span></div>
        </article>`;
    }).join("");
    strip.innerHTML = `
      <div class="crisis-strip-head">
        <div class="crisis-strip-title"><span class="crisis-kicker">// CRISIS TRIAGE</span><strong>${activeCrises.length} ACTIVE ${activeCrises.length === 1 ? "INCIDENT" : "INCIDENTS"}</strong></div>
        <span class="crisis-strip-status is-alert"><i class="crisis-status-dot"></i>ALERT // RESPOND</span>
      </div>
      <div class="crisis-grid">${cards}</div>`;
  }
  function syncHUD(st) {
    const stats = st.stats || {};
    const players = Array.isArray(st.players) ? st.players : [];
    const activeCrises = Array.isArray(st.crises) ? st.crises : [];
    updateCrisisAudio(activeCrises, st.phase);
    if (window.update3DState) window.update3DState(st);
    $("hullVal").textContent = `${Math.round(Number(stats.hull) || 0)}%`;
    $("altVal").textContent = `${Math.round(Number(stats.altitude) || 0)}%`;
    $("rateVal").textContent = `${Math.round(Number(stats.rating) || 0)}%`;
    $("hullBar").style.width = `${Math.max(0, Math.min(100, Number(stats.hull) || 0))}%`;
    $("altBar").style.width = `${Math.max(0, Math.min(100, Number(stats.altitude) || 0))}%`;
    $("rateBar").style.width = `${Math.max(0, Math.min(100, Number(stats.rating) || 0))}%`;
    $("timerVal").textContent = st.phase === "playing" ? `${Math.ceil(st.remaining_sec)}s` : (st.phase === "ended" ? "结束" : `${st.duration_sec}s`);

    $("lobbyOverlay").style.display = st.phase === "lobby" ? "flex" : "none";
    $("touchControls").style.display = st.phase === "playing" ? "" : "none";
    setInputEnabled(st.phase === "playing");
    if (st.phase === "lobby") {
      const humans = players.filter((p) => !p.is_ai);
      const names = humans.map((p) => p.name).join("、");
      $("lobbyPlayersText").textContent = `当前已登机玩家（${humans.length}人）：${names}`;
    }

    const ev = st.active_event;
    const eb = $("eventBanner");
    if (ev) {
      const description = ev.description || ev.desc || "全员注意";
      const remaining = ev.remaining ?? ev.remaining_sec ?? 0;
      eb.hidden = false;
      eb.textContent = `⚠️ ${ev.title || "突发事件"} · ${description} · ${Math.ceil(Number(remaining) || 0)}s`;
    } else {
      eb.hidden = true;
      eb.textContent = "";
    }
    const canvasStatus = $("canvasStatus");
    if (st.phase === "playing") {
      canvasStatus.textContent = activeCrises.length
        ? `⚠️ ${activeCrises.length} 个工位告急 · 靠近红色工位并按住空格 / E 修复`
        : "✅ 暂时稳定 · 盯住工位，下一次危机随时出现";
      canvasStatus.classList.toggle("danger", activeCrises.length > 0);
    } else if (st.phase === "ended") {
      canvasStatus.textContent = st.survived ? "🎉 航班撑住了 · 黑匣子报告已出炉" : "💥 航班失控 · 查看黑匣子报告复盘";
      canvasStatus.classList.toggle("danger", !st.survived);
    }
    const roster=$("playerRoster"); roster.innerHTML=players.map((p,i)=>`<span><i style="background:hsl(${i*45} 80% 55%)"></i>${escapeHtml(p.name)} · ${escapeHtml(p.role || "待定/乘务员")}</span>`).join("");

    // 危机分诊 HUD
    renderCrisisStrip($("crisisStrip"), activeCrises, st.stations, st.phase);

    // 聊天栏（仅变更时重绘，防止抖动）
    const chat = Array.isArray(st.chat) ? st.chat : [];
    const hash = JSON.stringify(chat);
    if (hash !== lastChatHash) {
      lastChatHash = hash;
      const latest = chat[chat.length - 1]; if (latest && window.show3DBubble) window.show3DBubble(latest.sender, latest.text);
      const list = $("chatList");
      list.innerHTML = chat
        .map((m) => `<div class="msg ${messageClass(m.role)}">${avatarMarkup(m.sender)}<span class="who">${escapeHtml(m.sender)}:</span>${escapeHtml(m.text)}</div>`)
        .join("");
      list.scrollTop = list.scrollHeight;
    }

    // 结局黑匣子报告弹窗
    if (st.phase === "ended" && !reportShownForMatch && !reportDismissedForMatch) {
      $("reportModal").style.display = "flex";
      renderReportRoster(st.players);
      if (st.blackbox_report) {
        reportShownForMatch = true;
        renderReport(st.blackbox_report);
      } else {
        $("reportTitle").textContent = st.survived ? "🎉 奇迹降落！报告生成中…" : "💥 飞机炸了！报告生成中…";
        $("reportSummary").textContent = st.end_reason || "航班已结束，正在整理最后的遥测记录。";
        $("reportFailure").hidden = false;
        $("reportFailure").textContent = "黑匣子调查官暂时没有回传完整报告；已保留结果、玩家与对讲机记录，请稍后重试或直接导出当前战报。";
        $("reportAwards").innerHTML = "";
        renderFallbackHighlights(st);
      }
    }
  }

  function renderReport(rep) {
    $("reportTitle").textContent = rep.outcome_title || "黑匣子报告";
    $("reportSummary").textContent = `${rep.summary || "暂无总结"}${rep.source === "llm" ? "（由 LLM 黑匣子调查官生成）" : "（内置调查官生成）"}`;
    $("reportFailure").hidden = true;
    $("reportAwards").innerHTML = (rep.awards || [])
      .map(
        (a) =>
          `<div class="award-card">${avatarMarkup(a.winner)}<div class="atitle">🏆 ${escapeHtml(a.title)}</div><div class="awinner">${escapeHtml(a.winner)}</div><div class="areason">${escapeHtml(a.reason)}</div></div>`
      )
      .join("");
    $("reportHighlights").innerHTML = (rep.highlights || [])
      .map((h) => `<li>${escapeHtml(h)}</li>`)
      .join("");
  }

  function renderReportRoster(players) {
    $("reportPlayers").innerHTML = (players || []).map((p) => {
      const label = p.is_ai ? "AI 队友" : "真人玩家";
      return `<span class="report-player"><strong>${escapeHtml(p.name || "未命名机组")}</strong><small>${label}</small></span>`;
    }).join("") || `<span class="dim">本局没有可显示的玩家记录。</span>`;
  }

  function renderFallbackHighlights(st) {
    const chat = Array.isArray(st.chat) ? st.chat : [];
    const highlights = chat.filter((m) => m.role === "system" || m.role === "passenger").slice(-4);
    $("reportHighlights").innerHTML = (highlights.length ? highlights : [{ sender: "塔台", text: st.end_reason || "暂无关键事件" }])
      .map((m) => `<li><strong>${escapeHtml(m.sender || "广播")}</strong>：${escapeHtml(m.text || "")}</li>`)
      .join("");
  }

  function messageClass(role) {
    switch (role) {
      case "system": return "system";
      case "ai_teammate": return "ai_teammate";
      case "passenger": return "passenger";
      case "player": return "player";
      default: return "system";
    }
  }

  function exportReportPng() {
    const button = $("exportReportBtn");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 760;
      canvas.height = 500;
      let ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");
      const lines = ["民航总局 · 黑匣子甩锅报告", $("reportTitle").textContent, `玩家：${latestState?.players?.map((p) => p.name).filter(Boolean).join("、") || "本局机组"}`, `事件：${latestState?.active_event?.title || "无突发事件"}`, $("reportSummary").textContent, "", "搞笑称号榜"];
      const awards = Array.from(document.querySelectorAll("#reportAwards .award-card")).map((e) => e.innerText);
      const highlights = Array.from(document.querySelectorAll("#reportHighlights li")).map((e) => "• " + e.innerText);
      const chat = Array.isArray(latestState?.chat) ? latestState.chat : [];
      const eventLines = chat.slice(-3).map((m) => {
        const stamp = Number.isFinite(Number(m.ts)) ? new Date(Number(m.ts) * 1000).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "--:--:--";
        return `[${stamp}] ${m.sender || "广播"}：${m.text || ""}`;
      });
      const all = lines.concat(awards, ["", "黑匣子事件时间线"], eventLines, ["", "奇葩乘客 / 高光时刻"], highlights, ["", "糊弄航空 TrashJets AI · 6~8 人开黑战报"]);
      const maxWidth = canvas.width - 72;
      ctx.font = "bold 28px sans-serif";
      const titleLines = wrapCanvasText(ctx, all[0], maxWidth);
      ctx.font = "18px sans-serif";
      const bodyLines = all.slice(1).flatMap((line) => wrapCanvasText(ctx, line, maxWidth));
      const lineHeight = 30;
      const titleHeight = titleLines.length * 38;
      const bodyHeight = bodyLines.length * lineHeight;
      canvas.height = Math.max(500, 72 + titleHeight + bodyHeight + 36);
      ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable after resize");
      ctx.fillStyle = "#101827";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f8d477";
      ctx.font = "bold 28px sans-serif";
      titleLines.forEach((line, i) => ctx.fillText(line, 36, 48 + i * 38));
      ctx.font = "18px sans-serif";
      ctx.fillStyle = "#e5e7eb";
      const bodyStart = 72 + titleHeight;
      bodyLines.forEach((line, i) => ctx.fillText(line, 36, bodyStart + i * lineHeight));
      const a = document.createElement("a");
      a.download = `trashjets-blackbox-${String(roomCode || "report").replace(/[^\w-]/g, "_")}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      $("reportFailure").hidden = true;
      button.textContent = "已生成 PNG";
      setTimeout(() => (button.textContent = button.dataset.defaultLabel || "EXPORT PNG"), 1800);
    } catch (_) {
      $("reportFailure").hidden = false;
      $("reportFailure").textContent = "PNG 导出失败，报告内容仍可截图保存。请重试或检查浏览器下载权限。";
      button.textContent = "导出失败 · 可重试";
    }
  }
  function wrapCanvasText(ctx, value, maxWidth) {
    const result = [];
    String(value || "").split(/\r?\n/).forEach((paragraph) => {
      let line = "";
      for (const char of paragraph || " ") {
        const next = line + char;
        if (line && ctx.measureText(next).width > maxWidth) {
          result.push(line);
          line = char;
        } else {
          line = next;
        }
      }
      result.push(line || " ");
    });
    return result;
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // ===== 2D 俯视角机舱渲染循环 =====
  const canvas = $("cabinCanvas");
  const ctx = canvas.getContext("2d");
  let lastFrame = performance.now();

  function draw(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    ctx.save();
    // 危机越多飞机越抖！
    const crisisCount = latestState && Array.isArray(latestState.crises) ? latestState.crises.length : 0;
    if (latestState && latestState.phase === "playing" && crisisCount > 0) {
      const shake = crisisCount * 1.4;
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    // 天空背景
    const sky = ctx.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, "#102a54");
    sky.addColorStop(1, "#1e3a6d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 800, 440);

    // 滚动云朵
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (const c of clouds) {
      c.x -= c.speed * dt;
      if (c.x < -60) { c.x = 860; c.y = Math.random() * 440; }
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 机翼
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(310, 145); ctx.lineTo(470, 145); ctx.lineTo(430, 32); ctx.lineTo(350, 32); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(310, 295); ctx.lineTo(470, 295); ctx.lineTo(430, 408); ctx.lineTo(350, 408); ctx.closePath(); ctx.fill();

    // 机身主体
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(80, 130, 620, 180, [40, 110, 110, 40]);
    ctx.fill();
    ctx.stroke();

    // 胶带补丁装饰
    ctx.fillStyle = "rgba(203, 213, 225, 0.35)";
    ctx.save(); ctx.translate(520, 142); ctx.rotate(-0.2); ctx.fillRect(-20, -6, 40, 12); ctx.restore();
    ctx.save(); ctx.translate(275, 292); ctx.rotate(0.25); ctx.fillRect(-22, -6, 44, 12); ctx.restore();

    // 驾驶舱玻璃
    ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
    ctx.beginPath();
    ctx.roundRect(645, 165, 42, 110, 16);
    ctx.fill();

    // 客舱过道虚线
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 220); ctx.lineTo(635, 220);
    ctx.stroke();
    ctx.setLineDash([]);

    if (latestState) {
      const crisisMap = Object.fromEntries((Array.isArray(latestState.crises) ? latestState.crises : []).map((c) => [c.station, c]));

      // 画 4 个交互工位
      for (const st of (Array.isArray(latestState.stations) ? latestState.stations : [])) {
        const crisis = crisisMap[st.id];
        const progress = crisis ? crisisProgress(crisis.progress) : 0;
        const pulse = (Math.sin(now / 135 + Number(st.x || 0) / 100) + 1) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.radius * 0.72, 0, Math.PI * 2);
        ctx.fillStyle = crisis ? "rgba(251, 113, 133, 0.30)" : "rgba(56, 189, 248, 0.14)";
        ctx.fill();
        ctx.lineWidth = crisis ? 3 : 2;
        ctx.strokeStyle = crisis ? "#fb7185" : "#475569";
        ctx.stroke();

        // 工位待机环 / 危机聚焦环，始终留在主屏内部，不遮挡 HUD 或触控层
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.radius * 0.88 + (crisis ? pulse * 5 : 0), 0, Math.PI * 2);
        ctx.setLineDash(crisis ? [10, 6] : [3, 7]);
        ctx.lineWidth = crisis ? 2.5 : 1.5;
        ctx.strokeStyle = crisis
          ? `rgba(255, 105, 94, ${0.52 + pulse * 0.38})`
          : "rgba(88, 212, 255, 0.32)";
        ctx.stroke();
        ctx.setLineDash([]);

        // 工位文字
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(st.name, st.x, st.y - 2);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "11px sans-serif";
        ctx.fillText(st.role, st.x, st.y + 14);

        // 危机火焰/感叹号 & 维修进度条
        if (crisis) {
          const bob = (pulse - 0.5) * 8;
          ctx.fillStyle = "#f97316";
          ctx.font = "bold 20px sans-serif";
          ctx.fillText(st.id === "cabin" ? "🤬" : (st.id === "cockpit" ? "⚡" : "🔥"), st.x, st.y - 30 + bob);

          ctx.fillStyle = "#ffb3a9";
          ctx.font = "bold 9px monospace";
          ctx.fillText("FOCUS // ALERT", st.x, st.y + st.radius * 0.88 + bob);

          // 进度条
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(st.x - 36, st.y + 24, 72, 8);
          ctx.fillStyle = "#34d399";
          ctx.fillRect(st.x - 36, st.y + 24, 72 * (progress / 100), 8);
        }
        ctx.restore();
      }

      // 画所有玩家与 AI 猪队友
      for (const p of (Array.isArray(latestState.players) ? latestState.players : [])) {
        ctx.save();
        // 阴影
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 18, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // 角色圆身子
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = p.id === myId ? 3 : 2;
        ctx.strokeStyle = p.id === myId ? "#ffffff" : "#0f172a";
        ctx.stroke();

        // 搞笑豆豆眼
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(p.x - 5, p.y - 4, 4, 0, Math.PI * 2); ctx.arc(p.x + 5, p.y - 4, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(p.x - 4, p.y - 4, 2, 0, Math.PI * 2); ctx.arc(p.x + 6, p.y - 4, 2, 0, Math.PI * 2); ctx.fill();

        // 干活扳手图标
        if (p.interacting) {
          ctx.font = "15px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🔧", p.x + 18, p.y - 10);
        }

        // 昵称
        ctx.fillStyle = p.is_ai ? "#fdba74" : "#f8fafc";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.name, p.x, p.y + 32);

        // 头顶气泡
        if (p.speech) {
          ctx.font = "12px sans-serif";
          const w = Math.min(200, ctx.measureText(p.speech).width + 18);
          ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
          ctx.strokeStyle = p.is_ai ? "#fb923c" : "#34d399";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(p.x - w / 2, p.y - 46, w, 24, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.fillText(p.speech.slice(0, 18), p.x, p.y - 30);
        }
        ctx.restore();
      }
    }

    ctx.restore();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
