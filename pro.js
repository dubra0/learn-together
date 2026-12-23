/* =====================================================================
   ⭐ Pro + free minutes (needs supabase/update-67-pro-limits.sql)
   - 🎙️ on the mic: free 60 minutes a day, counted only while the microphone is on · 👂 listening is always free
   - everyone in a room sees, small under each speaker's name, how many minutes that person has left (∞ = Pro)
   - 15 minutes left → one small notice · 0 left → the mic goes off, the person stays in the room and listens
   - ⭐ Pro: 5,000 🪙 / 30 days or 50,000 🪙 / year, sold in the shop; gold ✔️ next to the name
   - 📞 the 12 free call minutes are counted by random-call.js + the server
   If update-67 is not run yet, nothing here limits anybody.
   Uses globals from app.js: sb, me, lk, t, uiLang, I18N, esc, toast, openSheet, closeSheet, amHost, isSpeaker, allParticipants, renderPeople.
   ===================================================================== */
"use strict";
(() => {
  const PRICE = { pro_month: 5000, pro_year: 50000 };
  const FULL = 86400, WARN = 900;
  const TXT = {
    en: { sh_pro: "Pro", pp_cart: "Shop", pp_title: "Pro badge", pp_sub: "Talk without a limit",
      pp_b1: "🎙️ Talk in rooms, no limit", pp_b2: "📞 Calls, no limit on your side", pp_b3: "Gold badge next to your name",
      pp_month: "1 month", pp_year: "1 year", pp_days: "30 days", pp_instead: "instead of {n}", pp_free2: "2 months free",
      pp_buy: "Buy · {n} 🪙", pp_later: "Later", pp_until: "Pro until {d}", pp_ok: "⭐ You are Pro now", pp_noCoins: "🪙 Not enough coins",
      pp_warn: "⏳ Only 15 minutes left on the mic today", pp_over: "Your 60 minutes on the mic for today are used up. You can keep listening for free. New minutes at {h}.",
      pp_callWarn: "⏳ Only 2 minutes left", pp_left: "{n} minutes left on the mic today", pp_close: "Close",
      rc_freeBig: "12 min", rc_pro: "⭐ Pro", rc_proBig: "No limit", rc_proSub: "5,000 🪙 a month · 50,000 🪙 a year", rc_buyPro: "⭐ Pro",
      rc_dayOver: "⏱️ Your 12 minutes for today are used up", rc_dayOverS: "You get 12 new minutes tomorrow, or get Pro and talk without a limit",
      rc_proOn: "⭐ Pro until {d}", rc_noLimit: "No limit", mp_proOnly: "⭐ Choosing men or women is for Pro" },
    ckb: { sh_pro: "Pro", pp_cart: "سەبەتە", pp_title: "نیشانەی Pro", pp_sub: "بێ سنوور قسە بکە",
      pp_b1: "🎙️ قسەکردن لە ژوور، بێ سنوور", pp_b2: "📞 پەیوەندی، بێ سنوور لە لای تۆوە", pp_b3: "نیشانەی زێڕین لە تەنیشت ناوت",
      pp_month: "1 مانگ", pp_year: "1 ساڵ", pp_days: "30 ڕۆژ", pp_instead: "لەبری {n}", pp_free2: "2 مانگ بەخۆڕایی",
      pp_buy: "کڕین · {n} 🪙", pp_later: "دواتر", pp_until: "Pro تا {d}", pp_ok: "⭐ ئێستا تۆ Pro ـیت", pp_noCoins: "🪙 کۆینت بەس نییە",
      pp_warn: "⏳ ئەمڕۆ تەنها 15 خولەکت ماوە لەسەر مایک", pp_over: "60 خولەکی ئەمڕۆت لەسەر مایک تەواو بوو. هێشتا دەتوانیت بەخۆڕایی گوێ بگریت. خولەکی نوێ: کاتژمێر {h}.",
      pp_callWarn: "⏳ تەنها 2 خولەک ماوە", pp_left: "ئەمڕۆ {n} خولەکی ماوە لەسەر مایک", pp_close: "داخستن",
      rc_freeBig: "12 خولەک", rc_pro: "⭐ Pro", rc_proBig: "بێ سنوور", rc_proSub: "مانگێک 5,000 🪙 · ساڵێک 50,000 🪙", rc_buyPro: "⭐ Pro",
      rc_dayOver: "⏱️ 12 خولەکی ئەمڕۆت تەواو بوو", rc_dayOverS: "بەیانی 12 خولەکی نوێت دەبێت، یان ببە بە Pro و بێ سنوور قسە بکە",
      rc_proOn: "⭐ Pro تا {d}", rc_noLimit: "بێ سنوور", mp_proOnly: "⭐ هەڵبژاردنی پیاو یان ئافرەت تەنها بۆ Pro ـە" },
    ar: { sh_pro: "Pro", pp_cart: "المتجر", pp_title: "شارة Pro", pp_sub: "تحدث بلا حدود",
      pp_b1: "🎙️ التحدث في الغرف بلا حدود", pp_b2: "📞 مكالمات بلا حدود من جهتك", pp_b3: "شارة ذهبية بجانب اسمك",
      pp_month: "شهر واحد", pp_year: "سنة واحدة", pp_days: "30 يوماً", pp_instead: "بدلاً من {n}", pp_free2: "شهران مجاناً",
      pp_buy: "شراء · {n} 🪙", pp_later: "لاحقاً", pp_until: "Pro حتى {d}", pp_ok: "⭐ أنت الآن Pro", pp_noCoins: "🪙 عملاتك لا تكفي",
      pp_warn: "⏳ بقي لك 15 دقيقة فقط على المايك اليوم", pp_over: "انتهت دقائقك الستون على المايك اليوم. يمكنك الاستماع مجاناً. دقائق جديدة الساعة {h}.",
      pp_callWarn: "⏳ بقيت دقيقتان فقط", pp_left: "بقي {n} دقيقة على المايك اليوم", pp_close: "إغلاق",
      rc_freeBig: "12 دقيقة", rc_pro: "⭐ Pro", rc_proBig: "بلا حدود", rc_proSub: "5,000 🪙 شهرياً · 50,000 🪙 سنوياً", rc_buyPro: "⭐ Pro",
      rc_dayOver: "⏱️ انتهت دقائقك الـ12 لليوم", rc_dayOverS: "تحصل على 12 دقيقة جديدة غداً، أو احصل على Pro وتحدث بلا حدود",
      rc_proOn: "⭐ Pro حتى {d}", rc_noLimit: "بلا حدود", mp_proOnly: "⭐ اختيار الرجال أو النساء لـ Pro فقط" },
  };
  try {
    for (const [l, o] of Object.entries(TXT)) if (I18N[l]) Object.assign(I18N[l], o);
    for (const l of Object.keys(I18N)) for (const [k, v] of Object.entries(TXT.en)) if (!(k in I18N[l])) I18N[l][k] = v;
  } catch {}

  const PATH = "M12 1.6l2.5 1.9 3.1-.4 1.2 2.9 2.7 1.6-.5 3.1L22.4 12l-1.4 2.8.5 3.1-2.7 1.6-1.2 2.9-3.1-.4L12 22.4l-2.5-1.9-3.1.4-1.2-2.9-2.7-1.6.5-3.1L1.6 12 3 9.2l-.5-3.1 2.7-1.6 1.2-2.9 3.1.4z";
  // the gold ✔️ (app.js puts it next to names; the blue one stays for people the admin verified)
  window.PRO_SVG = `<svg class="vf vf-pro" viewBox="0 0 24 24" role="img" aria-label="Pro"><path d="${PATH}" fill="#f0bd3f"/><path d="M7.6 12.3l3 3 5.9-6.1" fill="none" stroke="#2a1a00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // its own gradient id each time: a second copy inside a closed sheet would leave this one without colour
  let bigN = 0;
  const big = () => BIG.replaceAll("pp-g", "pp-g" + ++bigN);
  const BIG = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="pp-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".45" stop-color="#f0bd3f"/><stop offset="1" stop-color="#9a5f0c"/></linearGradient></defs><path d="${PATH}" fill="url(#pp-g)"/><path d="M7.6 12.3l3 3 5.9-6.1" fill="none" stroke="#2a1a00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.4l2.3 11h10l2.3-8H6.3"/><circle cx="9.3" cy="19.4" r="1.5"/><circle cx="16.6" cy="19.4" r="1.5"/></svg>';

  const css = document.createElement("style");
  css.textContent = `
  .pp-left{display:block;font-size:.68rem;line-height:1.3;font-weight:700;color:#c9bea8;font-variant-numeric:tabular-nums;white-space:nowrap}
  .seat .pp-left{margin-top:-4px}
  .vlabel .pp-left{display:inline-block;margin-inline-start:5px;color:#fff}
  .pp-left.low{color:#ff8a7e!important}.pp-left.pro{color:#f5c95a!important}
  .pp-cart{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:46px;padding:0 15px;flex:none;border:0;border-radius:16px;cursor:pointer;font:inherit;font-weight:900;font-size:.92rem;
    background:linear-gradient(120deg,#ffe9a6,#f0c14b 50%,#c78b1e);color:#2a1a00}
  .pp-cart svg{width:25px;height:25px;flex:none}
  .stage-head .pp-cart{width:42px;height:42px;padding:0;border-radius:14px}
  .pf2 .glass[data-act="shop"]{height:40px;min-width:48px;font-size:20px}
  .pp-box{display:grid;gap:14px;color:var(--ink)}
  #lt-shop .pp-box{color:#f6efe0}
  .pp-top{display:grid;justify-items:center;text-align:center;gap:4px}
  .pp-top svg{width:84px;height:84px;filter:drop-shadow(0 10px 22px rgba(245,201,90,.35))}
  .pp-top h2{margin:0;font-size:1.35rem;font-weight:900}.pp-top p{margin:0;opacity:.8;font-size:.9rem;line-height:1.6}
  .pp-top .pp-on{padding:3px 12px;border-radius:999px;background:rgba(34,197,94,.15);color:#4ade80;font-weight:800;font-size:.84rem}
  .pp-ben{margin:0;padding:0;list-style:none;display:grid;gap:7px;font-weight:600;font-size:.93rem}
  .pp-plans{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
  .pp-plans button{position:relative;display:grid;gap:2px;padding:18px 6px 13px;border-radius:20px;border:1.5px solid rgba(245,201,90,.25);background:rgba(255,255,255,.05);color:inherit;font:inherit;text-align:center;cursor:pointer}
  .pp-plans button[aria-pressed="true"]{border-color:#f5c95a;background:rgba(245,201,90,.15)}
  .pp-plans b{font-size:1.3rem;font-weight:900;font-variant-numeric:tabular-nums}.pp-plans small{opacity:.75}
  .pp-plans em{position:absolute;top:-11px;left:50%;transform:translateX(-50%);padding:1px 10px;border-radius:999px;background:#f5c95a;color:#2a1a00;font-style:normal;font-weight:800;font-size:.72rem;white-space:nowrap}
  .pp-buy{height:54px;border:0;border-radius:16px;background:linear-gradient(120deg,#ffe9a6,#f0c14b 50%,#c78b1e);color:#2a1a00;font:inherit;font-weight:900;font-size:1.05rem;cursor:pointer}
  .pp-buy:disabled{opacity:.5}
  .pp-no{height:44px;border:0;background:none;color:inherit;opacity:.8;font:inherit;font-weight:700;cursor:pointer}
  #pp-note{position:fixed;inset-inline:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:48;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:16px;
    background:#1d1528;border:1px solid rgba(245,201,90,.35);color:#f6efe0;font-weight:700;font-size:.88rem;box-shadow:0 10px 28px rgba(0,0,0,.45)}
  #pp-note span{flex:1}#pp-note button{border:0;background:none;color:#f5c95a;font:inherit;font-weight:900;padding:8px;cursor:pointer}
  .pp-cart:focus-visible,.pp-box button:focus-visible,#pp-note button:focus-visible{outline:2px solid #f5c95a;outline-offset:2px}`;
  document.head.appendChild(css);

  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const mins = (s) => Math.ceil(Math.max(0, s) / 60);
  const row = (d) => (Array.isArray(d) ? d[0] : d);
  const today = () => new Date().toISOString().slice(0, 10);
  // when the new day starts, on this phone's clock (00:00 UTC)
  const newDay = () => { const d = new Date(); d.setUTCHours(24, 0, 0, 0); return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); };

  /* ---------- ✔️ who is Pro (gold badge) ---------- */
  try { window.PRO_IDS = new Set(JSON.parse(localStorage.getItem("pro_ids") || "[]")); } catch { window.PRO_IDS = new Set(); }
  async function loadPro() {
    if (typeof sb === "undefined" || !sb || !me) return void setTimeout(loadPro, 1500);
    try {
      const { data, error } = await sb.rpc("pro_ids");
      if (error || !Array.isArray(data)) return;
      const ids = data.map((x) => (typeof x === "string" ? x : x && Object.values(x)[0])).filter(Boolean);
      window.PRO_IDS = new Set(ids);
      if (typeof lk !== "undefined" && lk) renderPeople();   // the badge shows on the seats at once
      try { localStorage.setItem("pro_ids", JSON.stringify(ids.slice(0, 3000))); } catch {}
    } catch {}
  }
  loadPro(); setInterval(loadPro, 10 * 60e3);

  /* ---------- 🎙️ minutes on the mic ---------- */
  const left = new Map();       // person id → { left: seconds, pro }
  const tried = new Set();      // people already asked about in this room
  let asked = 0, asking = false, unsent = 0, sending = false, lastT = Date.now(), wasLive = false, stopping = false;
  const mine = () => (me ? left.get(me.id) : null);
  const outOfTime = () => { const m = mine(); return !!m && !m.pro && m.left <= 0; };
  const speakers = () => { try { return allParticipants().filter(isSpeaker); } catch { return []; } };

  async function ask() {
    if (asking || typeof sb === "undefined" || !sb || !me) return;
    const ids = [...new Set([me.id, ...speakers().map((p) => p.identity)])].slice(0, 30);
    asking = true; asked = Date.now(); ids.forEach((id) => tried.add(id));
    try {
      const { data, error } = await sb.rpc("mic_left", { p_ids: ids });
      if (!error && Array.isArray(data)) for (const r of data) {
        const old = left.get(r.o_id);
        let v = r.o_left;
        if (r.o_id === me.id) v -= unsent;   // seconds the server doesn't know about yet
        // the others report every 30 s: don't let their number jump up and down by a few seconds
        else if (old && !r.o_pro && !old.pro && v > old.left && v - old.left < 90) v = old.left;
        left.set(r.o_id, { left: Math.max(0, v), pro: !!r.o_pro });
      }
    } catch {} finally { asking = false; }
    paint();
  }
  async function send() {
    if (sending || unsent < 1) return;
    const n = Math.min(120, Math.floor(unsent)); unsent -= n; sending = true;
    try {
      const { data, error } = await sb.rpc("mic_tick", { p_secs: n });
      const r = row(data);
      if (error) unsent += n;
      else if (r && me) left.set(me.id, { left: Math.max(0, r.o_left - unsent), pro: !!r.o_pro });
    } catch { unsent += n; } finally { sending = false; }
  }

  function chip(id, box) {
    let el = box.querySelector(".pp-left");
    const v = left.get(id);
    if (!v) { el?.remove(); return; }
    if (!el) { el = document.createElement("span"); el.className = "pp-left"; box.appendChild(el); }
    const txt = v.pro ? "∞" : "⏳ " + mins(v.left);
    if (el.textContent !== txt) { el.textContent = txt; el.setAttribute("aria-label", v.pro ? t("rc_noLimit") : t("pp_left", { n: mins(v.left) })); }
    el.classList.toggle("pro", v.pro); el.classList.toggle("low", !v.pro && v.left <= WARN);
  }
  // app.js calls this after it draws the stage, so a changed seat has its number at once
  function paint() {
    document.querySelectorAll("#seats .seat[data-pid]").forEach((s) => chip(s.dataset.pid, s));
    document.querySelectorAll("#video-grid .vtile[data-pid]").forEach((s) => { const l = s.querySelector(".vlabel"); if (l) chip(s.dataset.pid, l); });
  }

  function note(msg) {
    document.getElementById("pp-note")?.remove();
    const el = document.createElement("div"); el.id = "pp-note"; el.setAttribute("role", "status");
    el.innerHTML = `<span>${esc(msg)}</span><button type="button" data-a="pro">⭐ Pro</button><button type="button" data-a="x" aria-label="${esc(t("pp_close"))}">✕</button>`;
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; el.remove(); if (b.dataset.a === "pro") open(); });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 20000);
  }
  async function timeUp() {
    if (stopping) return;
    stopping = true;
    try {
      window._selfMuting = true;   // not "the host muted me"
      try { await lk?.localParticipant.setMicrophoneEnabled(false); } catch {}
      setTimeout(() => (window._selfMuting = false), 800);
      document.getElementById("pp-note")?.remove();
      open(t("pp_over", { h: newDay() }));
      if (lk && !amHost()) document.getElementById("stage-down-btn")?.click();   // back to the listeners; the host keeps the room
      renderPeople();
    } finally { setTimeout(() => { stopping = false; }, 2500); }
  }

  setInterval(() => {
    const now = Date.now(), dt = Math.min(90, (now - lastT) / 1000); lastT = now;
    if (typeof lk === "undefined" || !lk) {
      if (wasLive) { wasLive = false; send(); document.getElementById("pp-note")?.remove(); }
      return;
    }
    if (!wasLive) { wasLive = true; left.clear(); tried.clear(); ask(); }
    const people = speakers();
    if (now - asked > 45000 || people.some((p) => !tried.has(p.identity))) ask();   // someone new on the mic: ask at once, but only once
    for (const p of people) {
      const v = left.get(p.identity);
      if (!v || v.pro || !p.isMicrophoneEnabled) continue;
      v.left = Math.max(0, v.left - dt);
      if (p !== lk.localParticipant) continue;
      unsent += dt;
      if (v.left <= WARN && v.left > 0) {
        let seen = ""; try { seen = localStorage.getItem("pp_warn") || ""; } catch {}
        if (seen !== today()) { try { localStorage.setItem("pp_warn", today()); } catch {} note(t("pp_warn")); }
      }
      if (v.left <= 0) { send(); timeUp(); }
    }
    if (unsent >= 30) send();
    paint();
  }, 1000);
  addEventListener("pagehide", () => { send(); });

  // no minutes left: the mic button, ✋ and an empty seat explain it instead of doing nothing
  document.addEventListener("click", (e) => {
    if (typeof lk === "undefined" || !lk || !outOfTime()) return;
    const mic = e.target.closest?.("#mic-btn"), up = e.target.closest?.("#hand-btn, [data-seat]");
    if (!(mic && !lk.localParticipant.isMicrophoneEnabled) && !(up && !amHost())) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(t("pp_over", { h: newDay() }));
  }, true);

  /* ---------- ⭐ the Pro page (in the shop, and as a sheet) ---------- */
  function html(sub, sheet) {
    return `<div class="pp-box"><div class="pp-top">${big()}<h2>${esc(t("pp_title"))}</h2><p>${esc(sub || t("pp_sub"))}</p><span class="pp-on" hidden></span></div>
      <ul class="pp-ben"><li>${esc(t("pp_b1"))}</li><li>${esc(t("pp_b2"))}</li><li>${window.PRO_SVG} ${esc(t("pp_b3"))}</li></ul>
      <div class="pp-plans"><button type="button" data-plan="pro_month" aria-pressed="false"><span>${esc(t("pp_month"))}</span><b>${fmt(PRICE.pro_month)} 🪙</b><small>${esc(t("pp_days"))}</small></button>
        <button type="button" data-plan="pro_year" aria-pressed="true"><em>${esc(t("pp_free2"))}</em><span>${esc(t("pp_year"))}</span><b>${fmt(PRICE.pro_year)} 🪙</b><small>${esc(t("pp_instead", { n: fmt(PRICE.pro_month * 12) }))}</small></button></div>
      <button type="button" class="pp-buy">${esc(t("pp_buy", { n: fmt(PRICE.pro_year) }))}</button>
      ${sheet ? `<button type="button" class="pp-no">${esc(t("pp_later"))}</button>` : ""}</div>`;
  }
  async function until(box) {
    try {
      const { data } = await sb.rpc("rc_status"); const s = row(data);
      const d = s?.o_premium_until && new Date(s.o_premium_until), on = box.querySelector(".pp-on");
      if (on && d && d > new Date()) { on.textContent = t("pp_until", { d: d.toLocaleDateString("en-GB") }); on.hidden = false; }
    } catch {}
  }
  function wire(box) {
    let plan = "pro_year";
    const buyBtn = box.querySelector(".pp-buy");
    box.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => {
      plan = b.dataset.plan;
      box.querySelectorAll("[data-plan]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      buyBtn.textContent = t("pp_buy", { n: fmt(PRICE[plan]) });
    }));
    box.querySelector(".pp-no")?.addEventListener("click", closeSheet);
    buyBtn.addEventListener("click", async () => {
      buyBtn.disabled = true;
      try {
        const { data, error } = await sb.rpc("rc_buy", { p_what: plan });
        const r = row(data);
        if (error) return toast(t("error") + error.message);
        if (r?.o_status === "no_coins") {
          toast(t("pp_noCoins"));
          if (!box.closest("#lt-shop")) closeSheet();
          if (window.Shop) Shop.open("coins"); else if (typeof openWallet === "function") openWallet();
          return;
        }
        if (r?.o_status !== "ok") return toast(t("error") + (r?.o_status || ""));
        bought(r.o_coins, box);
      } finally { buyBtn.disabled = false; }
    });
    until(box);
  }
  function bought(coins, box) {
    toast(t("pp_ok"));
    if (me) { window.PRO_IDS.add(me.id); left.set(me.id, { left: FULL, pro: true }); }
    unsent = 0;
    try { if (typeof W !== "undefined" && W.wallet && coins != null) W.wallet.coins = Number(coins); } catch {}
    const bal = document.querySelector("#lt-shop .sh-bal b"); if (bal && coins != null) bal.textContent = fmt(coins);
    if (box.closest("#lt-shop")) until(box); else closeSheet();
    if (typeof lk !== "undefined" && lk) renderPeople();
    window.rcNowPro?.();                 // 📞 a call that is running keeps going
    window.MePlus?.refreshBadge();
    loadPro();
  }
  function open(sub) {
    openSheet(html(sub, true));
    wire(document.querySelector("#sheet-body .pp-box"));
  }
  // 🛍️ the shop's "Pro" tab
  function render(box) { if (!box) return; box.innerHTML = html("", false); wire(box.querySelector(".pp-box")); }

  /* ---------- 🛒 the basket in the live room (the 📞 page has its own, random-call.js) ---------- */
  const cartBtn = (label) => `<button type="button" class="pp-cart" data-ppcart aria-label="${esc(t("pp_cart"))}">${CART}${label ? `<span>${esc(t("pp_cart"))}</span>` : ""}</button>`;
  document.getElementById("room-share")?.insertAdjacentHTML("beforebegin", cartBtn(false));
  document.addEventListener("click", (e) => { if (e.target.closest?.("[data-ppcart]")) { if (window.Shop) Shop.open("pro"); else open(); } });

  window.ProPass = { open, render, paint, note, cartBtn };
})();
