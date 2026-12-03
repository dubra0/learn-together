/* 💰 Wallet extras (needs supabase/update-39-wallet-plus.sql + update-56-gem-chest.sql)
   💌 a message with a gift (the box is in the gift sheet; wallet.js sends it)
   💎 gem chest: the 💎 button in a live → put coins in. A small chest with a countdown appears for everyone;
      after 3 minutes it opens and each person can take the SAME amount (no random shares). No chat text. */
(() => {
  const W2 = {
    en: { wp_notePh: "💌 Add a message (optional)", wp_rp: "💎 Gem chest", wp_rpSub: "Put coins in this live. The chest opens after 3 minutes, then everyone here can take the same amount.",
      wp_total: "Coins in total", wp_shares: "For how many people", wp_put: "💎 Put the chest", wp_noCoins: "🪙 You don't have enough coins", wp_bad: "At least 10 coins, and at least 1 coin for each person",
      wp_slow: "Wait a moment before the next chest", wp_sent: "💎 Chest put in the live", wp_each: "Each person gets {n} 🪙 (all the same)",
      wp_already: "+{n} 🪙", wp_own: "💎", wp_empty: "😅", wp_wait: "⏳", wp_coins: "🪙 Your coins: {n}" },
    ckb: { wp_notePh: "💌 نامەیەک بنووسە (ئارەزوومەندانە)", wp_rp: "💎 سندوقی گەوهەر", wp_rpSub: "کۆین لەم لایڤەدا دابنێ. سندوقەکە دوای ٣ خولەک دەکرێتەوە، پاشان هەموو کەسێکی ئێرە دەتوانێت هەمان بڕ ببات.",
      wp_total: "کۆی کۆینەکان", wp_shares: "بۆ چەند کەس", wp_put: "💎 دانانی سندوق", wp_noCoins: "🪙 کۆینی پێویستت نییە", wp_bad: "لانیکەم ١٠ کۆین، و بۆ هەر کەسێک لانیکەم ١ کۆین",
      wp_slow: "کەمێک چاوەڕێ بکە پێش سندوقی داهاتوو", wp_sent: "💎 سندوقەکە دانرا", wp_each: "هەر کەسێک {n} 🪙 وەردەگرێت (هەمووان وەک یەک)",
      wp_already: "+{n} 🪙", wp_own: "💎", wp_empty: "😅", wp_wait: "⏳", wp_coins: "🪙 کۆینەکانت: {n}" },
    ar: { wp_notePh: "💌 أضف رسالة (اختياري)", wp_rp: "💎 صندوق الجواهر", wp_rpSub: "ضع عملات في هذا البث. يُفتح الصندوق بعد 3 دقائق، ثم يأخذ كل من هنا المبلغ نفسه.",
      wp_total: "مجموع العملات", wp_shares: "لكم شخص", wp_put: "💎 ضع الصندوق", wp_noCoins: "🪙 عملاتك لا تكفي", wp_bad: "10 عملات على الأقل، وعملة واحدة على الأقل لكل شخص",
      wp_slow: "انتظر قليلاً قبل الصندوق التالي", wp_sent: "💎 تم وضع الصندوق", wp_each: "كل شخص يأخذ {n} 🪙 (الجميع بالتساوي)",
      wp_already: "+{n} 🪙", wp_own: "💎", wp_empty: "😅", wp_wait: "⏳", wp_coins: "🪙 عملاتك: {n}" },
  };
  try { for (const [l, o] of Object.entries(W2)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const WAIT = 180e3;   // the chest opens 3 minutes after it is put (the server decides; this is only for old rows)
  const css = document.createElement("style");
  css.textContent = `
  .pg-note{width:100%;box-sizing:border-box;margin-top:10px;padding:10px 14px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:.9rem}
  .pg-note:focus{outline:none;border-color:var(--brand)}
  #rp-float{position:absolute;top:calc(130px + env(safe-area-inset-top));inset-inline-start:10px;z-index:7;display:flex;flex-direction:column;gap:12px;align-items:center;pointer-events:none}
  #rp-float .gc{pointer-events:auto;border:0;background:none;padding:0;cursor:pointer;width:60px;text-align:center;filter:drop-shadow(0 8px 14px rgba(0,0,0,.5));animation:gcbob 2.6s ease-in-out infinite}
  .gc-ring{position:relative;width:60px;height:60px;display:block}
  .gc-ring svg.r{position:absolute;inset:0;transform:rotate(-90deg)}
  .gc-ring .gc-ch{position:absolute;inset:9px}
  .gc-tm{display:inline-block;margin-top:-4px;padding:2px 7px;border-radius:99px;font-weight:900;font-size:12px;letter-spacing:.5px;direction:ltr;font-variant-numeric:tabular-nums;
    color:#2a1a00;background:linear-gradient(180deg,#fff3c4,#f5c95a 55%,#c08a2a);box-shadow:0 3px 10px rgba(245,201,90,.45)}
  .gc-tm[hidden]{display:none}
  #rp-float .gc.ready{animation:gcbob 1.2s ease-in-out infinite}
  #rp-float .gc.ready .gc-ch{animation:gcshake 1.4s ease-in-out infinite}
  @keyframes gcbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  @keyframes gcshake{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-7deg)}82%{transform:rotate(6deg)}89%{transform:rotate(-4deg)}}
  /* the big chest */
  .gc-sheet{position:fixed;inset:0;z-index:120;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55)}
  .gc-panel{position:relative;width:100%;max-width:560px;border-radius:26px 26px 0 0;padding:14px 18px calc(22px + env(safe-area-inset-bottom));text-align:center;overflow:hidden;
    background:radial-gradient(120% 70% at 50% 0%,#3a2a0c,#120d05 65%);border-top:1px solid rgba(245,201,90,.5);animation:gcup .3s ease-out;color:#f6efe0}
  @keyframes gcup{from{transform:translateY(100%)}}
  .gc-grab{width:44px;height:5px;border-radius:9px;background:#4a3a1a;margin:0 auto 10px}
  .gc-big{position:relative;width:170px;height:170px;margin:6px auto 4px}
  .gc-big svg.r{position:absolute;inset:0;transform:rotate(-90deg)}
  .gc-big .gc-ch{position:absolute;inset:28px}
  .gc-rays{position:absolute;inset:-30px;border-radius:50%;opacity:0;pointer-events:none;transition:opacity .6s;
    background:repeating-conic-gradient(from 0deg,rgba(255,231,166,.35) 0 8deg,transparent 8deg 22deg);
    -webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%);animation:gcspin 10s linear infinite}
  .gc-panel.ready .gc-rays,.gc-panel.opened .gc-rays{opacity:1}
  @keyframes gcspin{to{transform:rotate(360deg)}}
  .gc-clock{display:flex;justify-content:center;gap:6px;direction:ltr;margin:6px 0 4px}
  .gc-clock[hidden]{display:none}
  .gc-clock .d{position:relative;width:44px;height:58px;border-radius:12px;display:grid;place-items:center;font-size:38px;font-weight:900;font-variant-numeric:tabular-nums;
    color:#2a1a00;background:linear-gradient(180deg,#fff7d6,#f5c95a 50%,#c08a2a 51%,#e6b44a);box-shadow:0 6px 18px rgba(245,201,90,.35),inset 0 -2px 0 rgba(0,0,0,.2)}
  .gc-clock .d::after{content:"";position:absolute;inset:50% 0 auto;height:1px;background:rgba(0,0,0,.25)}
  .gc-clock .d.tick{animation:gcflip .35s ease-out}
  @keyframes gcflip{0%{transform:rotateX(-80deg);opacity:.3}100%{transform:none;opacity:1}}
  .gc-clock .col{font-size:34px;font-weight:900;color:#f5c95a;align-self:center;animation:gcblink 1s steps(2) infinite}
  @keyframes gcblink{50%{opacity:.25}}
  .gc-won{font-size:30px;font-weight:900;color:#ffe7a6;margin:4px 0 6px;text-shadow:0 0 18px rgba(245,201,90,.6)}
  .gc-won:empty{display:none}
  .gc-btn{width:100%;height:52px;margin-top:10px;border:0;border-radius:16px;font:inherit;font-weight:900;font-size:22px;cursor:pointer;color:#2a1a00;
    background:linear-gradient(135deg,#fff7d1,#f7d675 28%,#b8801f 52%,#ffe8a0 74%,#8c5b12)}
  .gc-btn:disabled{filter:grayscale(.7);opacity:.55;cursor:default}
  .gc-btn.go{animation:gcpulse 1.1s ease-in-out infinite}
  @keyframes gcpulse{50%{box-shadow:0 0 0 8px rgba(245,201,90,.18)}}
  .gc-fly{position:absolute;font-size:22px;pointer-events:none;animation:gcfly 1.1s ease-out forwards}
  @keyframes gcfly{to{transform:translate(var(--x),var(--y)) scale(.4) rotate(var(--r));opacity:0}}
  .gc-lid{transform-origin:20px 52px;transition:transform .7s cubic-bezier(.2,1.5,.4,1)}
  .gc-panel.opened .gc-lid{transform:rotate(-38deg) translate(-4px,-6px)}
  .gc-in{opacity:0;transition:opacity .4s}
  .gc-panel.opened .gc-in{opacity:1}
  .gc-tw{animation:gctw 2.2s ease-in-out infinite}
  @keyframes gctw{0%,100%{opacity:.3}50%{opacity:1}}
  @media (prefers-reduced-motion:reduce){#rp-float .gc,.gc-tw,.gc-rays,.gc-btn.go{animation:none}}
  .rp-form{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 6px}.rp-form label{display:grid;gap:4px;font-weight:700;font-size:.85rem}
  .rp-form input{padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:16px}
  .rp-each{font-size:.85rem;font-weight:700;color:#d9a93f;margin-bottom:10px}`;
  document.head.appendChild(css);

  // the gold, the gems and the chest (drawn once; every chest on screen uses these)
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#f2c04e"/><stop offset=".7" stop-color="#b47a1e"/><stop offset="1" stop-color="#6e4710"/></linearGradient>
    <linearGradient id="gcw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1d6e"/><stop offset="1" stop-color="#1c0a30"/></linearGradient>
    <linearGradient id="gcring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#f5c95a"/><stop offset="1" stop-color="#b47a1e"/></linearGradient>
    <radialGradient id="gcruby" cx=".35" cy=".3"><stop offset="0" stop-color="#ffd1dc"/><stop offset=".4" stop-color="#ff2d55"/><stop offset="1" stop-color="#7a0020"/></radialGradient>
    <radialGradient id="gcsaph" cx=".35" cy=".3"><stop offset="0" stop-color="#d6e6ff"/><stop offset=".4" stop-color="#2f6bff"/><stop offset="1" stop-color="#0a1f6e"/></radialGradient>
    <radialGradient id="gcemer" cx=".35" cy=".3"><stop offset="0" stop-color="#d7ffe9"/><stop offset=".4" stop-color="#14c47a"/><stop offset="1" stop-color="#05502e"/></radialGradient>
    <radialGradient id="gcshine" cx=".5" cy=".5"><stop offset="0" stop-color="#fff7d6"/><stop offset=".5" stop-color="rgba(255,214,110,.6)"/><stop offset="1" stop-color="rgba(255,214,110,0)"/></radialGradient>
  </defs></svg>`;
  const CHEST = `<svg viewBox="0 0 100 100" width="100%" height="100%">
    <ellipse class="gc-in" cx="50" cy="48" rx="40" ry="22" fill="url(#gcshine)"/>
    <g class="gc-in"><circle cx="40" cy="47" r="4" fill="url(#gcruby)"/><circle cx="52" cy="44" r="4.5" fill="url(#gcsaph)"/><circle cx="62" cy="48" r="3.6" fill="url(#gcemer)"/><circle cx="46" cy="50" r="3" fill="#ffe08a"/><circle cx="57" cy="51" r="3" fill="#ffe08a"/></g>
    <rect x="16" y="52" width="68" height="34" rx="6" fill="url(#gcw)" stroke="url(#gcg)" stroke-width="4"/>
    <rect x="44" y="52" width="12" height="34" fill="url(#gcg)"/><rect x="16" y="66" width="68" height="5" fill="url(#gcg)"/>
    <rect x="43" y="60" width="14" height="14" rx="3" fill="url(#gcg)" stroke="#6e4710" stroke-width="1"/><circle cx="50" cy="66" r="3.2" fill="url(#gcruby)"/>
    <circle class="gc-tw" cx="26" cy="78" r="3" fill="url(#gcsaph)"/><circle class="gc-tw" cx="74" cy="78" r="3" fill="url(#gcemer)" style="animation-delay:.7s"/>
    <circle class="gc-tw" cx="26" cy="60" r="2.4" fill="url(#gcemer)" style="animation-delay:1.2s"/><circle class="gc-tw" cx="74" cy="60" r="2.4" fill="url(#gcsaph)" style="animation-delay:.4s"/>
    <g class="gc-lid"><path d="M16 52 V40 Q16 24 50 24 Q84 24 84 40 V52 Z" fill="url(#gcw)" stroke="url(#gcg)" stroke-width="4"/><path d="M44 25 H56 V52 H44 Z" fill="url(#gcg)"/><path d="M17 44 H83" stroke="url(#gcg)" stroke-width="4"/>
      <circle class="gc-tw" cx="50" cy="35" r="4.4" fill="url(#gcsaph)" style="animation-delay:.2s"/><circle class="gc-tw" cx="30" cy="36" r="3" fill="url(#gcruby)" style="animation-delay:.9s"/><circle class="gc-tw" cx="70" cy="36" r="3" fill="url(#gcruby)" style="animation-delay:1.5s"/></g>
  </svg>`;
  const ring = (r, w) => `<svg class="r" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="${w > 4 ? "rgba(0,0,0,.45)" : "none"}" stroke="rgba(255,255,255,.12)" stroke-width="${w}"/><circle class="gc-prog" cx="50" cy="50" r="${r}" fill="none" stroke="url(#gcring)" stroke-width="${w}" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>`;
  document.body.insertAdjacentHTML("beforeend", DEFS);

  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  let chan = null, chanRoom = null, skew = 0, tickT = 0;   // skew = server clock − phone clock
  const packets = new Map();   // id → chest (still open in this live)
  const now = () => Date.now() + skew;
  // when it opens (an old chest from before update-56 has no time: it is open already)
  const opensAt = (p) => (p.opens_at ? new Date(p.opens_at).getTime() : 0);
  const mmss = (ms) => { const s = Math.ceil(Math.max(0, ms) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  function floatBox() {
    let f = document.getElementById("rp-float");
    if (!f) { const room = document.getElementById("screen-room"); if (!room) return null; f = document.createElement("div"); f.id = "rp-float"; room.appendChild(f); }
    return f;
  }
  const visible = () => [...packets.values()].filter((p) => new Date(p.expires_at).getTime() > now() && p.left_shares > 0 && p.mine == null).slice(0, 3);
  function paint() {
    const f = floatBox(); if (!f) return;
    const list = visible();
    const ids = list.map((p) => String(p.id)).join(",");
    if (f.dataset.ids !== ids) {
      f.dataset.ids = ids;
      f.innerHTML = list.map((p) => `<button type="button" class="gc" data-rp="${p.id}" aria-label="chest"><span class="gc-ring">${ring(45, 6)}<span class="gc-ch">${CHEST}</span></span><span class="gc-tm"></span></button>`).join("");
    }
    tick();
    clearInterval(tickT);
    if (list.length || document.querySelector(".gc-sheet")) tickT = setInterval(tick, 250);
  }
  // the countdowns (small chests + the big one)
  let lastDigits = "";
  function tick() {
    const t0 = now();
    document.querySelectorAll("#rp-float .gc").forEach((b) => {
      const p = packets.get(Number(b.dataset.rp)); if (!p) return;
      const left = opensAt(p) - t0, frac = Math.max(0, Math.min(1, left / WAIT));
      b.querySelector(".gc-prog").style.strokeDashoffset = String(100 - frac * 100);
      const tm = b.querySelector(".gc-tm"); tm.hidden = left <= 0; if (left > 0) tm.textContent = mmss(left);
      b.classList.toggle("ready", left <= 0);
    });
    const sh = document.querySelector(".gc-sheet"); if (!sh) return;
    const p = packets.get(Number(sh.dataset.id)); if (!p) return;
    const left = opensAt(p) - t0, frac = Math.max(0, Math.min(1, left / WAIT));
    sh.querySelector(".gc-prog").style.strokeDashoffset = String(100 - frac * 100);
    const panel = sh.querySelector(".gc-panel"), clock = sh.querySelector(".gc-clock"), btn = sh.querySelector(".gc-btn");
    clock.hidden = left <= 0;
    if (left > 0) {
      const s = mmss(left).replace(":", "");
      if (s !== lastDigits) {
        lastDigits = s;
        const d = clock.querySelectorAll(".d"), v = [s.slice(0, -2), s.slice(-2, -1), s.slice(-1)];
        d.forEach((el, i) => { if (el.textContent !== v[i]) { el.textContent = v[i]; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); } });
      }
    }
    const ready = left <= 0;
    panel.classList.toggle("ready", ready);
    if (!panel.classList.contains("opened")) {
      const own = p.from_id === me.id;
      btn.disabled = !ready || own || p.mine != null;
      btn.classList.toggle("go", ready && !own && p.mine == null);
    }
  }

  function openChest(id) {
    const p = packets.get(id); if (!p) return;
    document.querySelector(".gc-sheet")?.remove();
    lastDigits = "";
    const sh = document.createElement("div"); sh.className = "gc-sheet"; sh.dataset.id = String(id);
    sh.innerHTML = `<div class="gc-panel"><div class="gc-grab"></div>
      <div class="gc-big"><div class="gc-rays"></div>${ring(46, 3)}<div class="gc-ch">${CHEST}</div></div>
      <div class="gc-clock"><span class="d">3</span><span class="col">:</span><span class="d">0</span><span class="d">0</span></div>
      <div class="gc-won"></div>
      <button type="button" class="gc-btn" disabled>💎</button></div>`;
    sh.addEventListener("click", (e) => { if (e.target === sh) close(); });
    const close = () => { sh.remove(); paint(); };
    sh.querySelector(".gc-btn").addEventListener("click", () => claim(id, sh));
    document.body.appendChild(sh);
    paint();
  }
  async function claim(id, sh) {
    const btn = sh.querySelector(".gc-btn"); btn.disabled = true; btn.classList.remove("go");
    const { data, error } = await sb.rpc("claim_red_packet", { p_id: id });
    if (error) { btn.disabled = false; return toast(t("error") + error.message); }
    const r = (Array.isArray(data) ? data[0] : data) || {};
    const p = packets.get(id), panel = sh.querySelector(".gc-panel");
    if (r.o_status === "ok" || r.o_status === "already") {
      if (p) { p.mine = r.o_coins; if (r.o_status === "ok") p.left_shares = Math.max(0, p.left_shares - 1); }
      panel.classList.add("opened"); btn.textContent = "✓";
      sh.querySelector(".gc-won").textContent = `+${fmt(r.o_coins)} 🪙`;
      if (r.o_status === "ok") burst(panel);
      if (typeof loadWallet === "function") loadWallet().catch(() => {});
      setTimeout(() => { if (sh.isConnected) sh.remove(); paint(); }, 2600);
    } else if (r.o_status === "wait") { btn.disabled = false; }
    else if (r.o_status === "own") { /* the sender only watches */ }
    else { if (p) p.left_shares = 0; sh.querySelector(".gc-won").textContent = "😅"; setTimeout(() => { if (sh.isConnected) sh.remove(); paint(); }, 1400); }
  }
  function burst(panel) {
    const box = panel.querySelector(".gc-big"), r = box.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    for (let i = 0; i < 18; i++) {
      const f = document.createElement("span"); f.className = "gc-fly"; f.textContent = ["💎", "🪙", "✨", "💠"][i % 4];
      f.style.left = (r.left - pr.left + r.width / 2 - 11) + "px"; f.style.top = (r.top - pr.top + r.height / 2 - 11) + "px";
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 90;
      f.style.setProperty("--x", Math.cos(a) * d + "px"); f.style.setProperty("--y", Math.sin(a) * d - 40 + "px"); f.style.setProperty("--r", (Math.random() * 360 - 180) + "deg");
      f.style.animationDelay = (i * 25) + "ms";
      panel.appendChild(f); setTimeout(() => f.remove(), 1500);
    }
  }
  async function loadOpen(roomId) {
    try {
      const { data } = await sb.rpc("room_red_packets", { p_room: roomId });
      if (chanRoom !== roomId) return;
      const rows = data || [];
      if (rows[0]?.now_at) skew = new Date(rows[0].now_at).getTime() - Date.now();
      rows.forEach((p) => packets.set(p.id, p));
      paint();
    } catch {}
  }
  // the live I'm in: listen for new chests only while I'm there
  function sync() {
    const id = (typeof currentRoom !== "undefined" && currentRoom?.id) || null;
    const btn = document.getElementById("rp-btn"); if (btn) btn.hidden = !id;
    if (id === chanRoom) return;
    if (chan) { try { sb.removeChannel(chan); } catch {} chan = null; }
    chanRoom = id; packets.clear(); document.querySelector(".gc-sheet")?.remove(); paint();
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return;
    chan = sb.channel("rp-room-" + id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "red_packets", filter: `room_id=eq.${id}` }, (pl) => {
        const p = pl.new; if (!p || (typeof blocked !== "undefined" && blocked.has(p.from_id))) return;
        packets.set(p.id, { ...p, mine: null });
        paint();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "red_packets", filter: `room_id=eq.${id}` }, (pl) => {
        const p = pl.new, old = packets.get(p?.id); if (!p || !old) return;
        old.left_shares = p.left_shares; if (p.refunded) old.left_shares = 0; paint();
      })
      .subscribe();
    loadOpen(id);
  }
  async function openCreate() {
    if (typeof currentRoom === "undefined" || !currentRoom) return;
    let coins = 0;
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; coins = w?.coins || 0; } catch {}
    openSheet(`<h1>${esc(t("wp_rp"))}</h1><p class="muted small">${esc(t("wp_rpSub"))}</p>
      <div class="rp-form"><label>${esc(t("wp_total"))}<input id="rp-total" type="number" inputmode="numeric" min="10" step="10" value="100"></label>
        <label>${esc(t("wp_shares"))}<input id="rp-shares" type="number" inputmode="numeric" min="1" max="100" value="5"></label></div>
      <div class="rp-each" id="rp-each"></div>
      <div class="muted small" style="margin-bottom:10px">${esc(t("wp_coins", { n: fmt(coins) }))}</div>
      <button type="button" class="btn block" id="rp-go">${esc(t("wp_put"))}</button>`);
    const each = () => {
      const total = Math.floor(Number(document.getElementById("rp-total").value)), shares = Math.floor(Number(document.getElementById("rp-shares").value));
      document.getElementById("rp-each").textContent = total >= 10 && shares >= 1 && total >= shares ? t("wp_each", { n: fmt(Math.floor(total / shares)) }) : "";
    };
    document.getElementById("rp-total").addEventListener("input", each);
    document.getElementById("rp-shares").addEventListener("input", each);
    each();
    document.getElementById("rp-go").addEventListener("click", async (e) => {
      const b = e.currentTarget;
      const total = Math.floor(Number(document.getElementById("rp-total").value)), shares = Math.floor(Number(document.getElementById("rp-shares").value));
      if (!(total >= 10) || !(shares >= 1) || shares > 100 || total < shares) return toast(t("wp_bad"));
      if (total > coins) return toast(t("wp_noCoins"));
      b.disabled = true;
      const { data, error } = await sb.rpc("create_red_packet", { p_room: currentRoom.id, p_total: total, p_shares: shares });
      const r = (Array.isArray(data) ? data[0] : data) || {};
      if (error) { b.disabled = false; return toast(t("error") + error.message); }
      if (r.o_status !== "ok") { b.disabled = false; return toast(r.o_status === "no_coins" ? t("wp_noCoins") : r.o_status === "slow_down" ? t("wp_slow") : t("wp_bad")); }
      closeSheet(); toast(t("wp_sent"));
      if (typeof loadWallet === "function") loadWallet().catch(() => {});
    });
  }

  // the 💎 button next to 🎁 in a live
  function addButton() {
    const gift = document.getElementById("gift-btn");
    if (!gift || document.getElementById("rp-btn")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "s-round"; b.id = "rp-btn"; b.title = "chest"; b.textContent = "💎"; b.hidden = true;
    b.addEventListener("click", openCreate);
    gift.before(b);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("#rp-float [data-rp]"); if (b) openChest(Number(b.dataset.rp)); });

  window.WalletPlus = { openCreate };
  const boot = setInterval(() => {
    if (typeof sb !== "undefined" && sb && typeof me !== "undefined" && me) { clearInterval(boot); addButton(); setInterval(sync, 1000); setInterval(paint, 15000); }
  }, 1000);
})();
