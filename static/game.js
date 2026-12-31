(() => {
  const $ = (id) => document.getElementById(id);

  let ws = null;
  let myId = null;
  let roomCode = "";
  let latestState = null;
  let lastChatHash = "";
  let reportShownForMatch = false;
  let reportDismissedForMatch = false;
  let selectedDifficulty = "normal";
  let lanOrigin = window.location.origin;
  $("lanHint").textContent = "当前地址";
  $("canvasStatus").classList.add("canvas-status");
  let reconnectAttempts = 0; let reconnectTimer = null; let intentionalClose = false;

  const keys = { w: false, a: false, s: false, d: false, interact: false, drop: false };
  const clouds = Array.from({ length: 12 }, () => ({
    x: Math.random() * 800,
    y: Math.random() * 440,
    r: 18 + Math.random() * 34,
    speed: 45 + Math.random() * 75,
  }));

  fetch("/api/health").then(r=>r.ok?r.json():{}).then(()=>{}).catch(()=>{});
  $("copyLanBtn").addEventListener("click",async()=>{const u=`${lanOrigin}/?room=${encodeURIComponent(roomCode)}`;try{await navigator.clipboard.writeText(u);$("lanHint").textContent="已复制";}catch(_){prompt("局域网链接",u);}});
  document.querySelectorAll("[data-difficulty]").forEach(b=>b.addEventListener("click",()=>{selectedDifficulty=b.dataset.difficulty;document.querySelectorAll("[data-difficulty]").forEach(x=>x.classList.toggle("active",x===b));}));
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

  async function joinRoom(isReconnect = false) {
    const name = ($("playerNameInput").value || "倒霉机长").trim();
    if (isReconnect && !roomCode) return;
    let code = roomCode || ($("roomCodeInput").value || "").trim().toUpperCase();
    if (!code) {
      const res = await fetch("/api/rooms", { method: "POST" });
      const data = await res.json();
      code = data.room_code;
    }
    roomCode = code;
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    ws = new WebSocket(`${proto}://${window.location.host}/ws/${encodeURIComponent(code)}?name=${encodeURIComponent(name)}`);

    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "welcome") {
        myId = msg.player_id;
        roomCode = msg.room_code;
        $("joinView").style.display = "none";
        $("gameView").style.display = "grid";
        $("roomCodeDisplay").textContent = `房间 ${roomCode}`;
        $("copyLinkBtn").style.display = "inline-block";
        window.history.replaceState({}, "", `/?room=${encodeURIComponent(roomCode)}`); reconnectAttempts=0; $("networkStatus").textContent="在线"; $("reconnectBtn").style.display="none";
      } else if (msg.type === "state") {
        latestState = msg;
        if (msg.phase === "playing" || msg.phase === "lobby") {
          reportDismissedForMatch = false;
          reportShownForMatch = false;
        }
        syncHUD(msg);
      }
    };

    ws.onclose = () => {
      $("roomCodeDisplay").textContent = "连接已断开（刷新重连）";
    };
  }

  $("joinBtn").addEventListener("click", () => joinRoom());
  $("reconnectBtn").addEventListener("click",()=>{clearTimeout(reconnectTimer); joinRoom(true);});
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
    reportShownForMatch = false;
    reportDismissedForMatch = false;
    $("reportModal").style.display = "none";
    $("reportFailure").hidden = true;
    ws.send(JSON.stringify({ type: "start", enable_ai_teammate: $("aiToggle").checked, use_ai: $("aiToggle").checked, difficulty: selectedDifficulty }));
  }

  $("startBtn").addEventListener("click", startMatch);
  document.querySelectorAll("[data-role]").forEach(b=>b.addEventListener("click",()=>{ ws?.send(JSON.stringify({type:"select_role",role:b.dataset.role})); document.querySelectorAll("[data-role]").forEach(x=>x.classList.toggle("active",x===b)); }));
  document.querySelectorAll(".touch-controls [data-key]").forEach(b=>{ const set=(v,e)=>{e.preventDefault(); keys[b.dataset.key]=v; pushInput();}; b.addEventListener("pointerdown",e=>set(true,e)); ["pointerup","pointercancel","pointerleave"].forEach(t=>b.addEventListener(t,e=>set(false,e))); });
  document.querySelectorAll(".touch-controls [data-action]").forEach(b=>{ const set=(v,e)=>{e.preventDefault(); keys[b.dataset.action==="drop"?"drop":"interact"]=v; pushInput();}; b.addEventListener("pointerdown",e=>set(true,e)); ["pointerup","pointercancel","pointerleave"].forEach(t=>b.addEventListener(t,e=>set(false,e))); });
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

  function updateKey(e, down) {
    if (isTyping()) return;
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

  function pushInput() {
    if (!ws || ws.readyState !== 1 || !latestState || latestState.phase !== "playing") return;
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
  function syncHUD(st) {
    window.trashJetsSfx?.unlock?.();
    if (st.crises?.length) window.trashJetsSfx?.crisis?.();
    if (window.update3DState) window.update3DState(st);
    $("hullVal").textContent = `${Math.round(st.stats.hull)}%`;
    $("altVal").textContent = `${Math.round(st.stats.altitude)}%`;
    $("rateVal").textContent = `${Math.round(st.stats.rating)}%`;
    $("hullBar").style.width = `${st.stats.hull}%`;
    $("altBar").style.width = `${st.stats.altitude}%`;
    $("rateBar").style.width = `${st.stats.rating}%`;
    $("timerVal").textContent = st.phase === "playing" ? `${Math.ceil(st.remaining_sec)}s` : (st.phase === "ended" ? "结束" : `${st.duration_sec}s`);

    $("lobbyOverlay").style.display = st.phase === "lobby" ? "flex" : "none";
    if (st.phase === "lobby") {
      const names = st.players.filter((p) => !p.is_ai).map((p) => p.name).join("、");
      $("lobbyPlayersText").textContent = `当前已登机玩家（${st.players.filter((p) => !p.is_ai).length}人）：${names}`;
    }

    const ev = st.active_event; const eb=$("eventBanner"); if (ev) { eb.hidden=false; eb.textContent=`⚠️ ${ev.title || "突发事件"} · ${ev.description || "全员注意"} · ${Math.ceil(ev.remaining || 0)}s`; } else eb.hidden=true;
    const activeCrises = Array.isArray(st.crises) ? st.crises : [];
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
    const roster=$("playerRoster"); roster.innerHTML=(st.players||[]).map((p,i)=>`<span><i style="background:hsl(${i*45} 80% 55%)"></i>${escapeHtml(p.name)} · ${escapeHtml(p.role || "待定/乘务员")}</span>`).join("");

    // 危机栏
    const strip = $("crisisStrip");
    if (!activeCrises.length) {
      strip.innerHTML = `<span class="dim">✨ 当前机舱暂时平安，抓紧喘口气（或去驾驶舱稳高度）…</span>`;
    } else {
      strip.innerHTML = activeCrises
        .map((c) => `<span class="crisis-tag">${avatarMarkup(c.title)}⚠️ ${escapeHtml(c.title)}（修复 ${Math.round(c.progress)}%）</span>`)
        .join("");
    }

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
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");
      const lines = ["民航总局 · 黑匣子甩锅报告", $("reportTitle").textContent, `玩家：${latestState?.players?.map((p) => p.name).filter(Boolean).join("、") || "本局机组"}`, `事件：${latestState?.active_event?.title || "无突发事件"}`, $("reportSummary").textContent, "", "搞笑称号榜"];
      const awards = Array.from(document.querySelectorAll("#reportAwards .award-card")).map((e) => e.innerText);
      const highlights = Array.from(document.querySelectorAll("#reportHighlights li")).map((e) => "• " + e.innerText);
      const chat = Array.isArray(latestState?.chat) ? latestState.chat : [];
      const eventLines = chat.slice(-3).map((m) => {
        const stamp = Number.isFinite(Number(m.ts)) ? new Date(Number(m.ts) * 1000).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "--:--:--";
        return `[${stamp}] ${m.sender || "广播"}：${m.text || ""}`;
      });
      ctx.font = "18px sans-serif";
      const all = lines.concat(awards, ["", "黑匣子事件时间线"], eventLines, ["", "奇葩乘客 / 高光时刻"], highlights, ["", "糊弄航空 TrashJets AI · 6~8 人开黑战报"]);
      ctx.font = "bold 28px sans-serif";
      const titleLines = wrapCanvasText(ctx, all[0], 648);
      ctx.font = "18px sans-serif";
      const bodyLines = all.slice(1).flatMap((line) => wrapCanvasText(ctx, line, 648));
      const lineHeight = 30;
      canvas.width = 720;
      canvas.height = Math.max(500, 78 + titleLines.length * 34 + bodyLines.length * lineHeight);
      ctx.fillStyle = "#101827";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f8d477";
      ctx.font = "bold 28px sans-serif";
      titleLines.forEach((line, i) => ctx.fillText(line, 36, 52 + i * 34));
      ctx.font = "18px sans-serif";
      ctx.fillStyle = "#e5e7eb";
      const bodyStart = 78 + titleLines.length * 34;
      bodyLines.forEach((line, i) => ctx.fillText(line, 36, bodyStart + i * lineHeight));
      const a = document.createElement("a");
      a.download = `trashjets-blackbox-${String(roomCode || "report").replace(/[^\w-]/g, "_")}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      $("reportFailure").hidden = true;
      button.textContent = "已生成 PNG";
      setTimeout(() => (button.textContent = "📸 一键保存甩锅长图"), 1800);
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
    const crisisCount = latestState ? latestState.crises.length : 0;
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
      const crisisMap = Object.fromEntries(latestState.crises.map((c) => [c.station, c]));

      // 画 4 个交互工位
      for (const st of latestState.stations) {
        const crisis = crisisMap[st.id];
        ctx.save();
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.radius * 0.72, 0, Math.PI * 2);
        ctx.fillStyle = crisis ? "rgba(251, 113, 133, 0.30)" : "rgba(56, 189, 248, 0.14)";
        ctx.fill();
        ctx.lineWidth = crisis ? 3 : 2;
        ctx.strokeStyle = crisis ? "#fb7185" : "#475569";
        ctx.stroke();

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
          const pulse = Math.sin(now / 120) * 4;
          ctx.fillStyle = "#f97316";
          ctx.font = "bold 20px sans-serif";
          ctx.fillText(st.id === "cabin" ? "🤬" : (st.id === "cockpit" ? "⚡" : "🔥"), st.x, st.y - 30 + pulse);

          // 进度条
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(st.x - 36, st.y + 24, 72, 8);
          ctx.fillStyle = "#34d399";
          ctx.fillRect(st.x - 36, st.y + 24, 72 * (crisis.progress / 100), 8);
        }
        ctx.restore();
      }

      // 画所有玩家与 AI 猪队友
      for (const p of latestState.players) {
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

