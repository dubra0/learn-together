/* 🛒 Shop: one page with 7 tabs — ✔️ blue tick · 🎙️ rooms · 📞 calls (pro.js) · 🪙 coins · 🪪 VIP ID · 👑 VIP frames · 💵 withdraw.
   (The private jet is gone since v171, also for the people who had bought it — update-82-remove-jet.sql. vip-jet.js is not loaded any more.)
   It reuses the parts the app already has (wallet.js, people-search.js, vip-frames.js): their content is
   shown inside the shop instead of in a sheet, so buying, withdrawing and the server checks stay exactly the same. */
(() => {
  const W = {
    en: { sh_title: "Shop", sh_coins: "Coins", sh_id: "VIP ID", sh_frames: "Frames", sh_cash: "Withdraw" },
    ckb: { sh_title: "فرۆشگا", sh_coins: "کۆین", sh_id: "ID ی VIP", sh_frames: "چوارچێوە", sh_cash: "ڕاکێشان" },
    ar: { sh_title: "المتجر", sh_coins: "العملات", sh_id: "ID مميز", sh_frames: "الإطارات", sh_cash: "السحب" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); for (const l of Object.keys(I18N)) for (const [k, v] of Object.entries(W.en)) if (!(k in I18N[l])) I18N[l][k] = v; } catch {}

  const IC = {
    back: '<path d="M15 6l-6 6 6 6"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    id: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="12" r="2.4"/><path d="M14 10h4M14 14h3"/>',
    frames: '<path d="M3 18 4.5 7l5 4.5L12 5l2.5 6.5 5-4.5L21 18z"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="3"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
  IC.room = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>';
  IC.call = '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>';
  IC.badge = '<path d="M12 1.6l2.5 1.9 3.1-.4 1.2 2.9 2.7 1.6-.5 3.1L22.4 12l-1.4 2.8.5 3.1-2.7 1.6-1.2 2.9-3.1-.4L12 22.4l-2.5-1.9-3.1.4-1.2-2.9-2.7-1.6.5-3.1L1.6 12 3 9.2l-.5-3.1 2.7-1.6 1.2-2.9 3.1.4z"/><path d="M7.6 12.3l3 3 5.9-6.1"/>';
  const TABS = [["badge", "sh_badge"], ["room", "sh_room"], ["call", "sh_call"],["coins", "sh_coins"], ["id", "sh_id"], ["frames", "sh_frames"], ["cash", "sh_cash"]];

  const css = document.createElement("style");
  css.textContent = `
  #lt-shop{position:fixed;inset:0;z-index:58;display:flex;flex-direction:column;color:var(--ink);
    background:radial-gradient(80% 45% at 85% 0%,rgba(245,201,90,.16),transparent 70%),radial-gradient(70% 45% at 0% 100%,rgba(245,201,90,.09),transparent 70%),#0b0814;
    animation:shIn .28s cubic-bezier(.2,.8,.2,1)}
  @keyframes shIn{from{opacity:0;transform:translateY(24px)}}
  .sh-top{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 10px}
  .sh-back{width:44px;height:44px;flex:none;border-radius:50%;border:1px solid rgba(245,201,90,.3);background:rgba(255,255,255,.06);color:#f5c95a;display:grid;place-items:center;cursor:pointer}
  html[dir="rtl"] .sh-back svg{transform:scaleX(-1)}
  .sh-back svg{width:22px;height:22px}
  /* #lt-shop prefix: beats new-look.css "html.nl h1{color:var(--ink)}", which turned the title dark brown on this always-dark page in light mode */
  #lt-shop .sh-top h1{flex:1;margin:0;font-size:1.35rem;font-weight:900;color:#f6efe0}
  .sh-bal{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(245,201,90,.3);font-weight:800;font-size:.9rem;color:#f6efe0}
  .sh-bal i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7d1,#f5c95a 45%,#b47a1e)}
  .sh-tabs{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px 0;margin:0 14px 10px;padding:5px;border-radius:18px;background:rgba(0,0,0,.35);border:1px solid rgba(245,201,90,.2)}
  .sh-tabs button{height:64px;border:0;border-radius:14px;background:none;color:#b9ad98;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer;display:grid;place-items:center;padding:4px 0}
  .sh-tabs svg{width:26px;height:26px}
  .sh-tabs button{position:relative;grid-column:span 3}
  .sh-tabs button:nth-child(n+5){grid-column:span 4}   /* 4 in the first row, 3 in the second */
  .sh-dot{position:absolute;top:7px;inset-inline-end:12px;width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 8px #22c55e}
  .sh-tabs button.on{background:linear-gradient(135deg,#fff7d1 0%,#f5c95a 40%,#b47a1e 100%);color:#2a1a00}
  .sh-body{flex:1;overflow-y:auto;padding:4px 14px calc(24px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
  .sh-body > h1:first-child{display:none}
  .sh-load{display:grid;gap:12px}.sh-load i{height:90px;border-radius:20px;background:linear-gradient(90deg,rgba(255,255,255,.04) 25%,rgba(245,201,90,.14) 50%,rgba(255,255,255,.04) 75%);background-size:200% 100%;animation:shSk 1.1s linear infinite}
  @keyframes shSk{to{background-position:-200% 0}}
  /* the wallet parts: each tab shows only its own */
  #lt-shop[data-tab="coins"] [data-ws="cash"],#lt-shop[data-tab="cash"] [data-ws="coins"],#lt-shop #w-nice{display:none!important}
  #lt-shop .w-bal{grid-template-columns:1fr}
  #lt-shop .card,#lt-shop .w-bal > div,#lt-shop .w-id{background:rgba(255,255,255,.055);border:1px solid rgba(245,201,90,.2);border-radius:22px;color:#f6efe0;box-shadow:none}
  #lt-shop .w-sup{color:#f6efe0;border-radius:22px}
  #lt-shop .ia-box h3{color:#f6efe0}#lt-shop .ia-box .s,#lt-shop .ia-more{color:#b9ad98}   /* (light mode: it was dark on dark) */
  #lt-shop .muted,#lt-shop .w-sub,#lt-shop .lbl{color:#b9ad98}
  #lt-shop .group-title{color:#f5c95a}
  /* history rows: light text on this always-dark page (in light mode they inherited a dark brown and could not be read) */
  #lt-shop .w-item{background:rgba(255,255,255,.055);border:1px solid rgba(245,201,90,.18);color:#f6efe0;align-items:center}
  #lt-shop .w-item .amt{color:#f5c95a;font-size:1rem}
  #lt-shop .w-item .plus{color:#4ade80} #lt-shop .w-item .minus{color:#fb7185}
  #lt-shop input,#lt-shop select{background:rgba(0,0,0,.35);border-color:rgba(245,201,90,.25);color:#f6efe0}
  #lt-shop .btn{background:linear-gradient(135deg,#fff7d1 0%,#f5c95a 40%,#b47a1e 100%);color:#2a1a00;border:0}
  /* 👑 the frames shop sits in the page instead of sliding up */
  #lt-shop #vf-shop{position:static;z-index:auto}
  #lt-shop #vf-shop .vf-back,#lt-shop #vf-shop .vf-grab{display:none}
  #lt-shop #vf-shop .vf-panel{position:static;max-height:none;overflow:visible;background:none;border:0;padding:0;animation:none}
  #lt-shop #vf-shop .vf-panel h2{display:none}
  /* 🛒 opened from the row at the bottom: a section like the others, the row stays on top of it */
  #lt-shop.as-tab{z-index:29;animation:shFade .2s ease-out}
  @keyframes shFade{from{opacity:0}}
  #lt-shop.as-tab .sh-back{display:none}
  #lt-shop.as-tab .sh-body{padding-bottom:calc(var(--tabbar) + 36px + env(safe-area-inset-bottom))}
  body.shop-tab .tabbar{background:rgba(20,14,28,.92)!important;border-color:rgba(245,201,90,.25)!important}
  body.shop-tab .tabbar button{color:#b9ad98!important}
  body.shop-tab .tabbar #tab-shop{color:#f5c95a!important}
  @media (prefers-reduced-motion:reduce){#lt-shop,.sh-load i{animation:none}}`;
  document.head.appendChild(css);

  // the word under 🛒 in the bottom row (app.js wrote the row before this file added its words)
  document.querySelectorAll('[data-i18n="sh_title"]').forEach((el) => { el.textContent = t("sh_title"); });

  let page = null, tab = "coins", asTab = false;
  const body = () => page?.querySelector(".sh-body");
  const loading = () => `<div class="sh-load"><i></i><i></i><i></i></div>`;

  // a sheet that belongs to the shop (wallet / VIP IDs) → move what it shows into the shop page
  const mine = (el) => el.querySelector(".w-bal, .w-fail, #ni-me");
  function grabSheet() {
    if (!page) return;
    const sb2 = document.getElementById("sheet-body");
    if (!sb2 || !mine(sb2)) return;
    const b = body(); b.innerHTML = "";
    while (sb2.firstChild) b.appendChild(sb2.firstChild);
    closeSheet();
  }
  function grabFrames() {
    const vf = document.getElementById("vf-shop");
    if (page && vf && vf.parentElement !== body()) { const b = body(); b.innerHTML = ""; b.appendChild(vf); }
  }
  const watch = new MutationObserver(() => { if (!page) return; grabSheet(); if (tab === "frames") grabFrames(); });

  const coinsNow = () => { const w = Keep.get("wallet", 60); return w ? Number(w.coins || 0).toLocaleString("en-US") : "…"; };
  async function balance() {
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; const el = page?.querySelector(".sh-bal b"); if (el && w) el.textContent = Number(w.coins || 0).toLocaleString("en-US"); } catch {}
  }
  function show(k) {
    tab = k; if (!page) return;
    page.dataset.tab = k;
    page.querySelectorAll(".sh-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === k));
    document.getElementById("vf-shop")?.remove();
    body().innerHTML = loading(); body().scrollTop = 0;
    try { navigator.vibrate?.(8); } catch {}
    if (k === "coins" || k === "cash") { if (typeof openWallet === "function") openWallet(); }
    else if (k === "id") window.PeopleSearch?.openNiceIds();
    else if (k === "frames") window.VipFrames?.openShop();
    else if (k === "badge" || k === "room" || k === "call") window.ProPass?.render(body(), k);
    setTimeout(() => { grabSheet(); if (k === "frames") grabFrames(); }, 0);
  }
  function open(k) {
    const tabs = TABS.filter(([id]) => !["badge", "room", "call"].includes(id) || window.ProPass?.sells?.(id) !== false);   // 🛍️ the owner may hide a pass (admin page)
    window.CoinPrices?.load();
    if (!page) {
      page = document.createElement("div"); page.id = "lt-shop"; page.setAttribute("role", "dialog");
      page.innerHTML = `<div class="sh-top"><button type="button" class="sh-back" aria-label="back">${ic("back")}</button><h1>🛒 ${esc(t("sh_title"))}</h1>
          <span class="sh-bal"><i></i><b>${coinsNow()}</b></span></div>
        <nav class="sh-tabs">${tabs.map(([id, w]) => `<button type="button" data-t="${id}">${ic(id)}${esc(t(w))}</button>`).join("")}</nav>
        <div class="sh-body"></div>`;
      document.body.appendChild(page);
      // fewer than 7 tabs: both rows are still full
      const w = { 6: "444444", 5: "44466", 4: "3333" }[tabs.length]; if (w) page.querySelectorAll(".sh-tabs button").forEach((b, i) => { b.style.gridColumn = "span " + w[i]; });
      page.querySelector(".sh-back").addEventListener("click", close);
      page.querySelector(".sh-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b && b.dataset.t !== tab) show(b.dataset.t); });
      watch.observe(document.getElementById("sheet-body"), { childList: true });
      watch.observe(document.body, { childList: true });
      // a step in the phone's history (pv = "closes itself", so swipe-back.js and the Android ◀ button leave it to us)
      try { history.pushState({ ltShop: 1, pv: 1 }, ""); } catch {}
    }
    show(!k ? "coins" : page.querySelector(`.sh-tabs [data-t="${k}"]`) ? k : page.querySelector(".sh-tabs button").dataset.t); balance(); markNewIds();
  }
  // 🟢 a dot on the "VIP ID" tab while the admin's new IDs (last 7 days, update-63) are for sale
  async function markNewIds() {
    try {
      const { data } = await sb.rpc("list_nice_ids");
      const b = page?.querySelector('.sh-tabs [data-t="id"]');
      if (b && (data || []).some((r) => r.is_new) && !b.querySelector(".sh-dot")) b.insertAdjacentHTML("beforeend", '<i class="sh-dot"></i>');
    } catch {}
  }
  // 🛒 in the bottom row: the section that was open is hidden (its videos stop), the row stays
  function openTab() {
    if (asTab) return;
    if (page) close();
    open("badge");
    asTab = true; page.classList.add("as-tab"); page.setAttribute("role", "region");
    document.body.classList.add("shop-tab");
    pauseReels();
    document.getElementById("tab-" + currentTab).hidden = true;
    ["new-room-btn", "new-post-btn"].forEach((id) => { document.getElementById(id).hidden = true; });
    document.querySelectorAll("#tabbar button").forEach((b) => b.classList.toggle("on", b.id === "tab-shop"));
  }
  // moving = another section or page is opening right now, so the old one is not drawn again
  function leaveTab(moving) {
    if (!asTab) return;
    asTab = false; document.body.classList.remove("shop-tab");
    document.getElementById("tab-shop")?.classList.remove("on");
    if (!moving) renderTab(); else document.getElementById("tab-" + currentTab).hidden = false;
  }
  function drop(moving) {
    watch.disconnect(); document.getElementById("vf-shop")?.remove(); page.remove(); page = null;
    leaveTab(moving === true);
    window.VipFrames?.paintNow?.();
  }
  function close(moving, keepStep) {
    if (!page) return;
    drop(moving);
    if (keepStep !== true && history.state?.ltShop) { try { history.back(); } catch {} }
  }
  // 📱 the phone's back button / swipe closes the shop first
  // (a sheet the shop took over also leaves and removes a step: landing back on the shop's own step keeps it open)
  addEventListener("popstate", () => {
    if (!page || history.state?.ltShop) return;
    drop();
  });

  window.Shop = { open, openTab, close, isOpen: () => !!page, isTab: () => asTab };
})();
