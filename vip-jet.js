/* ✈️ VIP jet entrance — sold in the shop (🪙 30,000 for 30 days, update-64-3d-gifts-jet.sql).
   When someone who has it joins a room, a gold private jet flies in with their name (gifts-3d.js).
   "Try" shows it to you for free; "Buy" takes the coins on the server. */
(() => {
  const PRICE = 30000;
  const TXT = {
    en: { sh_jet: "Entrance", vj_title: "Private Jet", vj_sub: "A gold private jet flies in with your name when you join a room. Everyone in the room sees it.",
      vj_try: "Try", vj_buy: "Buy · 🪙 {n} / 30 days", vj_more: "Add 30 days · 🪙 {n}", vj_until: "Active until {d}", vj_bought: "✅ Bought! Your jet is active for 30 days",
      vj_noCoins: "Not enough coins", vj_me: "You (try)" },
    ckb: { sh_jet: "هاتنەژوورەوە", vj_title: "فڕۆکەی تایبەت", vj_sub: "کاتێک دێیتە ژوورێک، فڕۆکەیەکی زێڕین بە ناوی تۆوە دێتە ناوەوە. هەموو ئەوانەی لە ژوورەکەن دەیبینن.",
      vj_try: "تاقیکردنەوە", vj_buy: "بیکڕە · 🪙 {n} / ٣٠ ڕۆژ", vj_more: "٣٠ ڕۆژی تر · 🪙 {n}", vj_until: "چالاکە تا {d}", vj_bought: "✅ کڕدرا! فڕۆکەکەت ٣٠ ڕۆژ چالاکە",
      vj_noCoins: "کۆینت بەس نییە", vj_me: "تۆ (تاقیکردنەوە)" },
    ar: { sh_jet: "الدخول", vj_title: "طائرة خاصة", vj_sub: "عند دخولك أي غرفة تدخل طائرة ذهبية خاصة باسمك، ويراها كل من في الغرفة.",
      vj_try: "تجربة", vj_buy: "اشترِ · 🪙 {n} / 30 يوم", vj_more: "أضف 30 يوماً · 🪙 {n}", vj_until: "فعّال حتى {d}", vj_bought: "✅ تم الشراء! طائرتك فعّالة 30 يوماً",
      vj_noCoins: "العملات غير كافية", vj_me: "أنت (تجربة)" },
  };
  try { for (const [l, o] of Object.entries(TXT)) if (I18N[l]) Object.assign(I18N[l], o); for (const l of Object.keys(I18N)) for (const [k, v] of Object.entries(TXT.en)) if (!(k in I18N[l])) I18N[l][k] = v; } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .vj-card{border-radius:24px;padding:16px;background:linear-gradient(180deg,rgba(245,201,90,.12),rgba(255,255,255,.04));border:1px solid rgba(245,201,90,.35);color:#f6efe0;text-align:center}
  .vj-pic{height:170px;display:grid;place-items:center;border-radius:18px;background:radial-gradient(60% 60% at 50% 45%,#3a2810,#0d0905);overflow:hidden}
  .vj-pic img{width:200px;height:200px;object-fit:contain;animation:vjF 3.2s ease-in-out infinite}
  .vj-pic span{font-size:64px}
  @keyframes vjF{50%{transform:translateY(-8px) rotate(-3deg)}}
  .vj-card h2{margin:14px 0 4px;font-size:1.3rem;font-weight:900;color:#f5c95a}
  .vj-card p{margin:0 0 12px;color:#b9ad98;font-size:.88rem;line-height:1.5}
  .vj-until{display:inline-block;margin-bottom:12px;padding:5px 12px;border-radius:999px;background:rgba(34,197,94,.15);color:#4ade80;font-weight:800;font-size:.82rem}
  .vj-acts{display:grid;grid-template-columns:1fr 2fr;gap:8px}
  .vj-acts button{height:48px;border-radius:14px;font:inherit;font-weight:900;cursor:pointer}
  .vj-acts .ghost{background:rgba(255,255,255,.06);border:1px solid rgba(245,201,90,.35);color:#f5c95a}
  .vj-acts .gold{border:0;background:linear-gradient(135deg,#fff7d1 0%,#f5c95a 40%,#b47a1e 100%);color:#2a1a00}
  .vj-acts button:disabled{opacity:.5}
  @media (prefers-reduced-motion:reduce){.vj-pic img{animation:none}}`;
  document.head.appendChild(css);

  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  let mineUntil = null;
  async function myJet() {
    if (!me?.id) return null;
    try {
      const { data } = await sb.from("vip_entrances").select("expires_at").eq("user_id", me.id).eq("design", "jet").maybeSingle();
      mineUntil = data && new Date(data.expires_at) > new Date() ? new Date(data.expires_at) : null;
    } catch { mineUntil = null; }
    return mineUntil;
  }

  // 🛍️ the shop's "Entrance" tab
  async function render(box) {
    if (!box) return;
    const until = await myJet();
    if (!box.isConnected || box.closest("#lt-shop")?.dataset.tab !== "jet") return;
    box.innerHTML = `<div class="vj-card">
        <div class="vj-pic"><img data-g3="jet" alt="" src="${window.Gifts3D?.cachedThumb("jet") || ""}" ${window.Gifts3D?.cachedThumb("jet") ? "" : 'style="opacity:0"'}></div>
        <h2>✈️ ${esc(t("vj_title"))}</h2>
        <p>${esc(t("vj_sub"))}</p>
        ${until ? `<span class="vj-until">${esc(t("vj_until", { d: until.toLocaleDateString() }))}</span>` : ""}
        <div class="vj-acts"><button type="button" class="ghost" data-a="try">${esc(t("vj_try"))}</button>
          <button type="button" class="gold" data-a="buy">${esc(t(until ? "vj_more" : "vj_buy", { n: fmt(PRICE) }))}</button></div>
      </div>`;
    const img = box.querySelector("img[data-g3]");
    window.Gifts3D?.fillThumbs(box)?.then(() => { if (img) img.style.opacity = ""; });
    box.querySelector('[data-a="try"]').addEventListener("click", () => {
      window.Shop?.close();
      setTimeout(() => window.Gifts3D?.entrance(t("vj_me")), 350);
    });
    box.querySelector('[data-a="buy"]').addEventListener("click", (e) => buy(e.currentTarget, box));
  }
  async function buy(btn, box) {
    btn.disabled = true;
    const { data, error } = await sb.rpc("buy_vip_entrance", { p_design: "jet" });
    const r = Array.isArray(data) ? data[0] : null;
    if (error || !r) { btn.disabled = false; return toast(t("error") + (error?.message || "")); }
    try { if (typeof W !== "undefined" && W.wallet && r.o_coins != null) W.wallet.coins = Number(r.o_coins); } catch {}
    const bal = document.querySelector("#lt-shop .sh-bal b"); if (bal && r.o_coins != null) bal.textContent = fmt(r.o_coins);
    if (r.o_status === "no_coins") { btn.disabled = false; return toast(t("vj_noCoins")); }
    if (r.o_status !== "ok") { btn.disabled = false; return toast(t("error") + r.o_status); }
    toast(t("vj_bought"));
    jetCache.set(me.id, { until: new Date(r.o_until), at: Date.now() });
    render(box);
  }

  // 👀 who has the jet (asked once a minute per person at most)
  const jetCache = new Map();
  async function hasJet(id) {
    const c = jetCache.get(id);
    if (c && Date.now() - c.at < 60000) return c.until && c.until > new Date();
    try {
      const { data } = await sb.rpc("entrances_of", { p_ids: [id] });
      const row = (data || []).find((x) => x.design === "jet");
      jetCache.set(id, { until: row ? new Date(row.expires_at) : null, at: Date.now() });
      return !!row;
    } catch { return false; }
  }

  // ✈️ joining a room: the jet flies in for people who have it (and the normal entrance still shows)
  const orig = window.showEntranceFor;
  window.showEntranceFor = async function (identity) {
    try { orig?.(identity); } catch (e) { console.warn(e); }
    if (!identity || !window.Gifts3D) return;
    if (!(await hasJet(identity))) return;
    const r = document.getElementById("screen-room");
    if (!r || r.hidden || document.hidden) return;
    const p = identity === me?.id ? profile : (typeof profileCache !== "undefined" && profileCache.get(identity)) || null;
    window.Gifts3D.entrance(p?.name || "VIP");
  };

  window.VipJet = { render, hasJet };
})();
