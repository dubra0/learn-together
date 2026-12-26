/* =====================================================================
   🎨 Room backgrounds (same as the approved demo)
   The host picks a background for the live room; everyone in the room sees it.
   Free: 4 colours, the pink and the nature ones. The others are bought once with coins (buy_room_look, prices in
   update-69; every city is 8,000) and stay yours. The cities, pink and nature ones are drawn by room-scenes.js.
   The choice travels with the host's LiveKit attribute "bg", so it needs no extra server work.
   Uses globals from app.js: sb, me, lk, currentRoom, amHost, hostParticipant, esc, t, toast, loadWallet, W
   ===================================================================== */
(() => {
  const W2 = {
    en: { rl_title: "🎨 Room background", rl_free: "Free", rl_mine: "✓ Yours", rl_use: "✓ Use", rl_inUse: "✓ In use", rl_buy: "Buy for 🪙 {n}",
      rl_noCoins: "🪙 Not enough coins", rl_hint: "Tap one to try it in the room. Everyone in the room sees it.", rl_bought: "✓ {name} is yours",
      rl_changed: "🎨 Room background changed", rl_menu: "🎨 Room background",
      rl_jade: "App green", rl_night: "Night", rl_sea: "Sea", rl_sunset: "Sunset", rl_galaxy: "Galaxy", rl_snow: "Snow", rl_cafe: "Café", rl_aurora: "Aurora", rl_gold: "Gold 👑" },
    ckb: { rl_title: "🎨 باکگراوندی ژوور", rl_free: "بەخۆڕایی", rl_mine: "✓ هی تۆیە", rl_use: "✓ بەکارهێنان", rl_inUse: "✓ ئێستا بەکاردێت", rl_buy: "کڕین بە 🪙 {n}",
      rl_noCoins: "🪙 کۆینت بەس نییە", rl_hint: "دەست لە هەر یەکێک بدە بۆ ئەوەی لە ژوورەکەدا بیبینیت. هەموو ئەوانەی لە ژوورەکەدان دەیبینن.", rl_bought: "✓ {name} کڕدرا",
      rl_changed: "🎨 باکگراوندی ژوورەکە گۆڕا", rl_menu: "🎨 باکگراوندی ژوور",
      rl_jade: "سەوزی ئەپ", rl_night: "شەو", rl_sea: "دەریا", rl_sunset: "ئاوابوون", rl_galaxy: "گەردوون", rl_snow: "بەفر", rl_cafe: "کافێ", rl_aurora: "ئۆرۆرا", rl_gold: "زێڕین 👑" },
    ar: { rl_title: "🎨 خلفية الغرفة", rl_free: "مجاني", rl_mine: "✓ لك", rl_use: "✓ استخدام", rl_inUse: "✓ مستخدمة الآن", rl_buy: "شراء بـ 🪙 {n}",
      rl_noCoins: "🪙 لا تكفي العملات", rl_hint: "اضغط على واحدة لتجربتها في الغرفة. يراها كل من في الغرفة.", rl_bought: "✓ أصبحت {name} لك",
      rl_changed: "🎨 تغيّرت خلفية الغرفة", rl_menu: "🎨 خلفية الغرفة",
      rl_jade: "أخضر التطبيق", rl_night: "ليل", rl_sea: "بحر", rl_sunset: "غروب", rl_galaxy: "مجرة", rl_snow: "ثلج", rl_cafe: "مقهى", rl_aurora: "شفق", rl_gold: "ذهبي 👑" },
  };
  // 🏙️ the living backgrounds (drawn by room-scenes.js): id, colours shown until it is drawn, names in en / ckb / ar
  const SCENES = [
    ["c_erbil", "#1b1a50,#a8447a 55%,#5a2250", "Erbil", "هەولێر", "أربيل"], ["c_istanbul", "#352868,#dc5a62 55%,#7a3a4c", "Istanbul", "ئیستانبوڵ", "إسطنبول"],
    ["c_dubai", "#070a24,#2c2c74 55%,#141644", "Dubai", "دوبەی", "دبي"], ["c_paris", "#0d143c,#8a5a94 55%,#3a2a5c", "Paris", "پاریس", "باريس"],
    ["c_london", "#1c2658,#96588e 55%,#4a3468", "London", "لەندەن", "لندن"], ["c_newyork", "#131848,#98488a 55%,#4a2258", "New York", "نیویۆرک", "نيويورك"],
    ["c_cairo", "#5c3468,#ee7844 55%,#8a4a38", "Cairo", "قاهیرە", "القاهرة"], ["c_japan", "#3e4c94,#d880ac 55%,#6a5a94", "Japan", "ژاپۆن", "اليابان"],
    ["c_rome", "#0a1036,#46488e 55%,#2a2450", "Rome", "ڕۆما", "روما"], ["c_sydney", "#2e3f8a,#d8607e 55%,#8a4a6c", "Sydney", "سیدنی", "سيدني"],
    ["g_sakura", "#6a4a8a,#d88aa4 55%,#a83a6c", "Cherry blossom", "گوڵی گێلاس", "زهر الكرز"], ["g_silk", "#5a1a38,#c04a78 55%,#6a1a40", "Pink silk", "ئاوریشمی پەمەیی", "حرير وردي"],
    ["g_clouds", "#5a4a8a,#d878b8 45%,#a85a8c", "Pink clouds", "هەوری پەمەیی", "غيوم وردية"], ["g_sea", "#5a4a8a,#d878a8 50%,#4a2a50", "Pink sea", "دەریای پەمەیی", "بحر وردي"],
    ["n_sunset", "#2a2a5c,#d8602c 52%,#1c1c34", "Sea sunset", "ئاوابوونی دەریا", "غروب البحر"], ["n_moon", "#0a1230,#1c2c4c 55%,#060c1c", "Moonlight", "مانگەشەو", "ضوء القمر"],
    ["n_dawn", "#1c2c5c,#c8643c 50%,#2a2438", "Mountain dawn", "بەیانیی چیا", "فجر الجبال"], ["n_north", "#04101c,#0c4a3c 45%,#04141c", "Northern lights", "ڕووناکیی باکوور", "أضواء الشمال"],
    ["n_rain", "#0a0e20,#2a2230 60%,#141018", "City rain", "بارانی شار", "مطر المدينة"], ["n_clouds", "#1c2458,#c86a4c 50%,#6a4058", "Above the clouds", "سەرووی هەورەکان", "فوق الغيوم"],
    ["n_silk", "#3a0410,#8a0c20 50%,#2a0208", "Ruby silk", "ئاوریشمی یاقووت", "حرير ياقوتي"], ["n_galaxy", "#04040c,#241a34 50%,#04040c", "Milky Way", "کاکێشان", "درب التبانة"],
  ];
  const CITY_PRICE = 8000;   // the server has the real price (update-69); this is only what the button shows
  Object.assign(W2.en, { rl_t_c: "Cities", rl_t_g: "Pink", rl_t_n: "Nature", rl_t_o: "Colours" });
  Object.assign(W2.ckb, { rl_t_c: "شارەکان", rl_t_g: "کچانە", rl_t_n: "سروشت", rl_t_o: "ڕەنگەکان" });
  Object.assign(W2.ar, { rl_t_c: "المدن", rl_t_g: "وردي", rl_t_n: "الطبيعة", rl_t_o: "الألوان" });
  Object.assign(W2.en, { rl_gal: "From gallery", rl_my: "My photo", rl_upl: "Preparing the photo…" });
  Object.assign(W2.ckb, { rl_gal: "لە گەلەری", rl_my: "وێنەی خۆم", rl_upl: "وێنەکە ئامادە دەکرێت…" });
  Object.assign(W2.ar, { rl_gal: "من المعرض", rl_my: "صورتي", rl_upl: "جارٍ تجهيز الصورة…" });
  for (const [id, , en, ckb, ar] of SCENES) { W2.en["rl_" + id] = en; W2.ckb["rl_" + id] = ckb; W2.ar["rl_" + id] = ar; }
  try { for (const [l, o] of Object.entries(W2)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const LOOKS = [
    { id: "jade", price: 0, css: "" },   // the normal room look
    { id: "night", price: 0, css: "linear-gradient(180deg,#0b1430,#1c2a5c 60%,#3a2f6b)", fx: "stars" },
    { id: "sea", price: 0, css: "linear-gradient(180deg,#0a5d7a,#073b55 55%,#04202f)", fx: "bubbles" },
    { id: "sunset", price: 0, css: "linear-gradient(180deg,#ff8a3d,#c2185b 55%,#3b0d3a)" },
    { id: "cafe", price: 300, css: "radial-gradient(60% 40% at 70% 20%,rgba(255,178,63,.45),transparent 70%),linear-gradient(180deg,#4a2c1d,#24140c)", glow: ["#ffb23f"] },
    { id: "galaxy", price: 500, css: "radial-gradient(70% 45% at 30% 30%,rgba(122,92,255,.55),transparent 70%),radial-gradient(60% 40% at 80% 70%,rgba(255,95,162,.45),transparent 70%),#07051a", fx: "stars", glow: ["#7a5cff", "#ff5fa2"] },
    { id: "snow", price: 800, css: "linear-gradient(180deg,#5d7fa3,#2c4566 60%,#16243a)", fx: "snow" },
    { id: "aurora", price: 1500, css: "linear-gradient(180deg,#041a1f,#062a2c 50%,#0c1a17)", glow: ["#2fd1b3", "#7a5cff", "#3ee07a"], fx: "stars" },
    { id: "gold", price: 3000, css: "radial-gradient(70% 45% at 50% 20%,rgba(255,215,106,.55),transparent 70%),linear-gradient(180deg,#3a2600,#120b00)", glow: ["#ffd76a", "#ff8a3d"], fx: "sparkle" },
    ...SCENES.map(([id, c]) => ({ id, price: id[0] === "c" ? CITY_PRICE : 0, css: `linear-gradient(180deg,${c})`, scene: true })),
  ];
  const tabOf = (l) => (l.scene ? l.id[0] : "o");
  // the drawing code is big, so it is loaded only when it is really needed
  let loading = null;
  const scenes = () => window.RoomScenes ? Promise.resolve(window.RoomScenes) : (loading ||= new Promise((ok) => { const s = document.createElement("script"); s.src = "room-scenes.js"; s.onload = () => ok(window.RoomScenes || null); s.onerror = () => { loading = null; s.remove(); ok(null); }; document.head.appendChild(s); }));
  // little pictures for the picker: drawn once on this phone, then remembered
  let pics = {}; try { pics = JSON.parse(localStorage.getItem("lt-rl-pics1") || "{}") || {}; } catch {}
  // 📷 the host's own photo: its id is "p:<user>/rb-<time>.jpg", a file in the person's own folder of the public "avatars"
  // storage. Only that exact shape is accepted, so nobody can make the other phones open some other address.
  const PHOTO = /^p:([0-9a-f-]{36}\/rb-\d{10,16}\.jpg)$/, local = {};   // local: the photo as it is on this phone (no download needed)
  const photoUrl = (id) => local[id] || sb.storage.from("avatars").getPublicUrl(id.slice(2)).data.publicUrl;
  const byId = (id) => LOOKS.find((x) => x.id === id) || (PHOTO.test(id || "") ? { id, price: 0, css: "linear-gradient(180deg,#2b2140,#120d1c)", photo: photoUrl(id) } : null);
  const JADE_CSS = "radial-gradient(110% 55% at 50% 0%,#17473c 0%,#0f231e 45%,#050c0a 100%)";
  const owned = new Set(LOOKS.filter((l) => !l.price).map((l) => l.id));
  let ownedLoaded = false, shown = null, sendingPhoto = false;
  // the photo this person chose last ("" = none yet)
  function mine() {
    let id = ""; try { id = localStorage.getItem("lt-my-bg") || ""; } catch {}
    if (!me || !PHOTO.test(id) || !id.startsWith(`p:${me.id}/`)) return "";
    owned.add(id); return id;
  }
  // open the phone's gallery; done(id) runs when the photo is ready to use
  function fromGallery(done) {
    if (sendingPhoto) return toast(t("rl_upl"));
    document.getElementById("rl-file")?.remove();
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.id = "rl-file"; inp.hidden = true;
    inp.addEventListener("change", async () => {
      const f = inp.files?.[0]; inp.remove(); if (!f || !me) return;
      sendingPhoto = true; toast(t("rl_upl"));
      try {
        const blob = await shrinkPhoto(f, 1200, false), name = `rb-${Date.now()}.jpg`, id = `p:${me.id}/${name}`, box = sb.storage.from("avatars");
        const up = await box.upload(id.slice(2), blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (up.error) throw up.error;
        const before = mine(); if (before) owned.delete(before);
        local[id] = URL.createObjectURL(blob);
        try { localStorage.setItem("lt-my-bg", id); } catch {}
        mine(); done(id);
        // older photos that none of my rooms uses any more are removed
        const keep = new Set([id, ...Object.values(roomLooks())].map((x) => String(x).split("/")[1]));
        box.list(me.id, { limit: 100, search: "rb-" }).then(({ data }) => {
          const old = (data || []).filter((x) => /^rb-\d+\.jpg$/.test(x.name) && !keep.has(x.name)).map((x) => `${me.id}/${x.name}`);
          if (old.length) return box.remove(old);
        }).catch(() => {});
      } catch (err) { console.error(err); toast(t("photoFail") + (err?.message || err)); }
      finally { sendingPhoto = false; }
    });
    document.body.appendChild(inp); inp.click();
  }

  function fxHtml(look, scale = 1) {
    if (look.photo) return `<img class="rl-photo" alt="" src="${esc(look.photo)}" onerror="this.remove()">`;
    let s = "";
    const r = (a, b) => a + Math.random() * (b - a);
    (look.glow || []).forEach((c, i) => { s += `<span class="rl-glow" style="background:${c};width:${55 * scale}vw;height:${55 * scale}vw;max-width:${420 * scale}px;max-height:${420 * scale}px;left:${r(-10, 55)}%;top:${r(5, 55)}%;animation-delay:${-i * 2}s"></span>`; });
    if (look.fx === "stars" || look.fx === "sparkle") for (let i = 0; i < Math.round(50 * scale) + 6; i++) s += `<span class="rl-star${look.fx === "sparkle" ? " gold" : ""}" style="left:${r(0, 100)}%;top:${r(0, 100)}%;animation-delay:${r(-3, 0).toFixed(2)}s"></span>`;
    if (look.fx === "snow") for (let i = 0; i < Math.round(36 * scale) + 4; i++) s += `<span class="rl-flake" style="left:${r(0, 100)}%;font-size:${(r(8, 16) * Math.max(.6, scale)).toFixed(1)}px;animation-duration:${r(6, 12).toFixed(1)}s;animation-delay:${r(-12, 0).toFixed(1)}s">❄</span>`;
    if (look.fx === "bubbles") for (let i = 0; i < Math.round(16 * scale) + 3; i++) { const z = (r(6, 16) * Math.max(.6, scale)).toFixed(1); s += `<span class="rl-bubble" style="left:${r(0, 100)}%;width:${z}px;height:${z}px;animation-duration:${r(7, 14).toFixed(1)}s;animation-delay:${r(-14, 0).toFixed(1)}s"></span>`; }
    return s;
  }

  /* show a look on the room screen (everyone) */
  function apply(id) {
    const scr = document.getElementById("screen-room"); if (!scr) return;
    const look = byId(id) || LOOKS[0];
    if (shown === look.id) return;
    shown = look.id;
    let layer = scr.querySelector(":scope > .rl-fx");
    if (!layer) { layer = document.createElement("div"); layer.className = "rl-fx"; scr.prepend(layer); }
    scr.style.background = look.css || "";
    window.RoomScenes?.stop();
    layer.innerHTML = look.css ? fxHtml(look) : "";
    layer.classList.toggle("scene", !!look.scene || !!look.photo);
    layer.classList.toggle("photo", !!look.photo);
    scr.classList.toggle("rl-on", !!look.css);
    if (look.scene) scenes().then((s) => { if (s && shown === look.id && layer.isConnected) s.start(layer, look.id); });
  }
  function reset() { shown = null; window.RoomScenes?.free(); const scr = document.getElementById("screen-room"); if (!scr) return; scr.style.background = ""; scr.classList.remove("rl-on"); scr.querySelector(":scope > .rl-fx")?.remove(); }
  // 🏠 the scene the host picked for a room (on the "New room" page or in the picker), kept on the host's phone:
  // used when they go in, and again after the line dropped (LiveKit forgets the attribute then)
  const roomLooks = () => { try { return JSON.parse(localStorage.getItem("lt-room-looks") || "{}") || {}; } catch { return {}; } };
  function remember(roomId, id) {
    const all = Object.entries(roomLooks()).filter(([k]) => k !== roomId).slice(-19);
    if (id && id !== "jade") all.push([roomId, id]);
    try { localStorage.setItem("lt-room-looks", JSON.stringify(Object.fromEntries(all))); } catch {}
  }
  const wanted = () => { if (!currentRoom || currentRoom.video || !amHost()) return ""; const id = roomLooks()[currentRoom.id]; return byId(id) ? id : ""; };
  let told = null;   // the connection that already heard about the host's scene
  // read the host's choice (called whenever the people in the room change)
  function sync() {
    if (typeof lk === "undefined" || !lk || !currentRoom) return;
    const h = typeof hostParticipant === "function" ? hostParticipant() : null, now = h?.attributes?.bg || "", want = now ? "" : wanted();
    if (want && told !== lk && lk.state === "connected") { const room = lk; told = room; room.localParticipant.setAttributes({ bg: want }).catch(() => { if (told === room) told = null; }); }
    const id = now || want || "jade";
    if (byId(id)) apply(id);
  }
  // the host goes in: their scene is there at once, before the line is ready
  function open() { const w = wanted(); if (w) apply(w); }
  function refresh() { shown = null; sync(); }
  // buy with coins; { ok, coins } (coins = what is left, null if unknown)
  async function buy(id) {
    const { data, error } = await sb.rpc("buy_room_look", { p_look: id });
    const r = Array.isArray(data) ? data[0] : null;
    if (error || !r) { toast(t("error") + (error?.message || "")); return { ok: false, coins: null }; }
    const ok = r.o_status === "ok" || r.o_status === "owned";
    if (!ok) { toast(r.o_status === "no_coins" ? t("rl_noCoins") : t("error") + r.o_status); return { ok, coins: r.o_coins }; }
    owned.add(id);
    if (typeof W !== "undefined" && W.wallet) W.wallet.coins = r.o_coins;
    toast(t("rl_bought", { name: t("rl_" + id) }));
    return { ok, coins: r.o_coins };
  }
  const GAL_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4"/></svg>';
  const savePics =() => { try { localStorage.setItem("lt-rl-pics1", JSON.stringify(pics)); } catch {} };

  async function loadOwned() {
    if (ownedLoaded || !sb || !me) return;
    const { data } = await sb.from("room_looks_owned").select("look");
    (data || []).forEach((x) => owned.add(x.look));
    ownedLoaded = true;
  }

  /* 🎨 the picker (host only) */
  async function openPicker() {
    if (!amHost()) return;
    document.getElementById("rl-sheet")?.remove();
    const active = (lk?.localParticipant?.attributes?.bg) || "jade";
    let picked = active, coins = null, tab = active === "jade" || !byId(active) || byId(active).photo ? "c" : tabOf(byId(active)), pos = 0, busy = false;
    const sh = document.createElement("div"); sh.id = "rl-sheet";
    sh.innerHTML = `<div class="rl-back"></div><div class="rl-panel" role="dialog" aria-label="${esc(t("rl_title"))}"></div>`;
    document.getElementById("screen-room").appendChild(sh);
    const panel = sh.querySelector(".rl-panel");
    const close = (keep) => { if (!keep) apply(lk?.localParticipant?.attributes?.bg || "jade"); sh.remove(); if (!byId(shown)?.scene) window.RoomScenes?.free(); };
    sh.querySelector(".rl-back").addEventListener("click", () => close());
    // draw the little pictures that are still missing, one at a time so the phone stays quick
    const fill = async () => {
      if (busy) return; busy = true;
      const s = await scenes();
      const step = () => {
        const l = s && sh.isConnected && LOOKS.find((x) => x.scene && tabOf(x) === tab && !pics[x.id]);
        if (!l) { busy = false; savePics(); return; }
        const p = s.thumb(l.id); if (!p) { busy = false; return; }
        pics[l.id] = p; const im = panel.querySelector(`[data-l="${l.id}"] .rl-pic`); if (im) { im.src = p; im.hidden = false; }
        setTimeout(step, 90);
      };
      setTimeout(step, 300);
    };
    const draw = () => {
      pos = panel.querySelector(".rl-grid")?.scrollTop || 0;
      const my = mine(), look = byId(picked), have = !!look.photo || owned.has(picked), cur = (lk?.localParticipant?.attributes?.bg) || "jade";
      panel.innerHTML = `<div class="rl-grab"></div>
        <h2>${esc(t("rl_title"))} <span>${coins == null ? "" : "🪙 " + Number(coins).toLocaleString("en-US")}</span></h2>
        <div class="rl-own"><button type="button" data-gal>${GAL_ICON}<span>${esc(t("rl_gal"))}</span></button>${my ? `<button type="button" data-l="${my}" aria-pressed="${my === picked}"><img alt="" src="${esc(byId(my).photo)}"><span>${esc(t("rl_my"))}${my === cur ? " ✓" : ""}</span></button>` : ""}</div>
        <div class="rl-tabs">${["c", "g", "n", "o"].map((k) => `<button type="button" data-t="${k}" aria-pressed="${k === tab}">${esc(t("rl_t_" + k))}</button>`).join("")}</div>
        <div class="rl-grid">${LOOKS.filter((l) => tabOf(l) === tab).map((l) => `<button type="button" class="rl-bg" data-l="${l.id}" aria-pressed="${l.id === picked}">
          <span class="rl-th" style="background:${l.css || JADE_CSS}">${l.scene ? `<img class="rl-pic" alt="" ${pics[l.id] ? `src="${pics[l.id]}"` : "hidden"}>` : fxHtml(l, .22)}
            <span class="rl-tag ${l.price ? "" : "free"}">${l.price ? (owned.has(l.id) ? esc(t("rl_mine")) : "🪙 " + l.price.toLocaleString("en-US")) : esc(t("rl_free"))}</span>
            ${l.id === cur ? '<span class="rl-ok">✓</span>' : ""}${!owned.has(l.id) ? '<span class="rl-lock">🔒</span>' : ""}</span>
          <span class="rl-nm">${esc(t("rl_" + l.id))}</span></button>`).join("")}</div>
        ${have ? `<button type="button" class="rl-act use" ${picked === cur ? "disabled" : ""}>${esc(picked === cur ? t("rl_inUse") : t("rl_use"))}</button>`
          : `<button type="button" class="rl-act" ${coins != null && coins < look.price ? "disabled" : ""}>${esc(coins != null && coins < look.price ? t("rl_noCoins") : t("rl_buy", { n: look.price.toLocaleString("en-US") }))}</button>`}
        <p class="rl-hint">${esc(t("rl_hint"))}</p>`;
      panel.querySelector(".rl-grid").scrollTop = pos;
      panel.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.t; draw(); panel.querySelector(".rl-grid").scrollTop = 0; }));
      if (tab !== "o") fill();
      panel.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => { picked = b.dataset.l; apply(picked); draw(); }));
      panel.querySelector("[data-gal]").addEventListener("click", () => fromGallery((id) => { if (!sh.isConnected) return; picked = id; apply(id); draw(); }));
      panel.querySelector(".rl-act").addEventListener("click", async (e) => {
        const btn = e.currentTarget; btn.disabled = true;
        if (!owned.has(picked)) {
          const r = await buy(picked);
          if (r.coins != null) coins = r.coins;
          if (!r.ok) return draw();
        }
        if (currentRoom) remember(currentRoom.id, picked);
        try { await lk.localParticipant.setAttributes({ bg: picked === "jade" ? "" : picked }); }
        catch (err) { btn.disabled = false; return toast(t("error") + (err?.message || err)); }
        apply(picked); draw();
        setTimeout(() => { close(true); toast(t("rl_changed")); }, 300);
      });
    };
    draw();
    await loadOwned();
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; coins = w ? Number(w.coins || 0) : null; } catch {}
    if (document.body.contains(sh)) draw();
  }

  const css = document.createElement("style");
  css.textContent = `
#screen-room > .rl-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
.rl-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.rl-fx.scene::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,4,20,.34),rgba(6,4,20,.06) 30%,rgba(6,4,20,.1) 60%,rgba(6,4,20,.42))}
.rl-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.rl-fx.photo::after{background:linear-gradient(180deg,rgba(6,4,20,.55),rgba(6,4,20,.24) 30%,rgba(6,4,20,.28) 60%,rgba(6,4,20,.62))}
.rl-own{display:flex;gap:8px}
.rl-own button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:9px;min-height:52px;padding:4px 10px;border:0;border-radius:14px;background:#17302a;box-shadow:inset 0 0 0 1.5px #ffd76a66;color:#eaf6f2;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
.rl-own svg{color:#ffd76a;flex:none}.rl-own img{width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none}
.rl-own button[aria-pressed="true"]{box-shadow:inset 0 0 0 2.5px #2fd1b3}
.rl-pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.rl-pic[hidden]{display:none}
.rl-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.rl-tabs button{border:0;border-radius:12px;min-height:44px;padding:0 4px;background:#17302a;color:#eaf6f2;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
.rl-tabs button[aria-pressed="true"]{background:#ffd76a;color:#2a1800}
#screen-room.rl-on > .stage-head,#screen-room.rl-on > .stage-body,#screen-room.rl-on > .s-bottom{position:relative;z-index:1}
#screen-room.rl-on > .ll-row{position:relative;z-index:1}
#screen-room.video-mode > .rl-fx{display:none}
/* 💬 comments stay easy to read over any picture: a nearly solid dark bubble and clear white writing.
   (No glass blur here: it is heavy over a moving picture, and some phones then don't draw the bubble at all) */
#screen-room.rl-on:not(.video-mode) .smsg .bub{background:rgba(14,8,24,.78);backdrop-filter:none;-webkit-backdrop-filter:none;border:1px solid rgba(255,255,255,.16);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.28)}
#screen-room.rl-on:not(.video-mode) .smsg.mine .bub{background:linear-gradient(rgba(226,182,90,.24),rgba(226,182,90,.24)),rgba(14,8,24,.8);border-color:rgba(226,182,90,.6)}
#screen-room.rl-on:not(.video-mode) .smsg.vip .bub{background:linear-gradient(90deg,rgba(217,119,6,.5),rgba(217,119,6,.08)),rgba(14,8,24,.8);border-color:rgba(250,204,21,.6)}
#screen-room.rl-on:not(.video-mode) .smsg.sys .bub{background:rgba(14,8,24,.66);color:rgba(255,255,255,.92);border:0;box-shadow:none}
#screen-room.rl-on:not(.video-mode) .smsg.sys.gift .bub{background:linear-gradient(90deg,#a81c5e,#5b2bb0);color:#fde68a}
#screen-room.rl-on:not(.video-mode) .smsg.sys.red .bub{background:#8f1d1d;color:#fff}
#screen-room.rl-on:not(.video-mode) .smsg.sys.lvup .bub{background:linear-gradient(90deg,#15803d,#0f3d26);color:#fff}
#screen-room.rl-on:not(.video-mode) .s-chat .smsg{animation-name:rlchat}
@keyframes rlchat{from{transform:translateY(14px)}}
#screen-room.rl-on:not(.video-mode) .smsg .quote{color:rgba(255,255,255,.82)}
#screen-room.rl-on:not(.video-mode) .smsg.sys.gift .gx,#screen-room.rl-on:not(.video-mode) .seat .nm,#screen-room.rl-on:not(.video-mode) .aud-head{text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.6)}
#screen-room.rl-on:not(.video-mode) .seat.empty .nm,#screen-room.rl-on:not(.video-mode) .aud-head{color:rgba(255,255,255,.9)}
#screen-room.rl-on:not(.video-mode) .seat.empty .ring2{background:rgba(14,8,24,.42);border-color:rgba(255,226,160,.6)}
.rl-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;animation:rltw 2.6s ease-in-out infinite alternate}
.rl-star.gold{background:#ffd76a;width:3px;height:3px}
@keyframes rltw{from{opacity:.15}to{opacity:1}}
.rl-flake{position:absolute;top:-12px;color:#fff;opacity:.85;animation:rlfall linear infinite}
@keyframes rlfall{to{transform:translateY(110vh) rotate(200deg)}}
.rl-bubble{position:absolute;bottom:-20px;border-radius:50%;border:1.5px solid rgba(255,255,255,.45);animation:rlrise linear infinite}
@keyframes rlrise{to{transform:translateY(-115vh)}}
.rl-glow{position:absolute;border-radius:50%;filter:blur(30px);opacity:.45;animation:rldrift 7s ease-in-out infinite alternate}
@keyframes rldrift{to{transform:translate(40px,-30px) scale(1.2)}}
#rl-sheet{position:absolute;inset:0;z-index:40}
#rl-sheet .rl-back{position:absolute;inset:0;background:rgba(0,0,0,.25)}
#rl-sheet .rl-panel{position:absolute;inset:auto 0 0;max-width:560px;margin:0 auto;background:#0c1a17;color:#eaf6f2;border-radius:26px 26px 0 0;
  padding:10px 14px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;max-height:74%;box-shadow:0 -10px 40px rgba(0,0,0,.5);animation:rlup .25s ease-out}
@keyframes rlup{from{transform:translateY(100%)}}
.rl-grab{width:44px;height:5px;border-radius:9px;background:#244038;margin:0 auto}
.rl-panel h2{margin:0;font-size:15px;font-weight:900;display:flex;justify-content:space-between;align-items:center;color:#eaf6f2}
.rl-panel h2 span{font-size:13px;color:#ffb23f}
.rl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;overflow-y:auto;min-height:0;padding:2px}
.rl-bg{border:0;padding:0;background:none;display:flex;flex-direction:column;gap:5px;text-align:center;color:#eaf6f2;cursor:pointer;font:inherit}
.rl-th{position:relative;aspect-ratio:3/4;border-radius:16px;overflow:hidden;border:2.5px solid transparent;max-width:100%}
.rl-bg[aria-pressed="true"] .rl-th{border-color:#2fd1b3}
.rl-th .rl-glow{filter:blur(12px)}
.rl-tag{position:absolute;top:6px;inset-inline-start:6px;background:rgba(0,0,0,.55);border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:800;color:#fff;z-index:1}
.rl-tag.free{background:#0fa88f}
.rl-ok{position:absolute;bottom:6px;inset-inline-end:6px;width:22px;height:22px;border-radius:50%;background:#2fd1b3;color:#04201a;display:grid;place-items:center;font-size:12px;font-weight:900;z-index:1}
.rl-lock{position:absolute;bottom:6px;inset-inline-start:6px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;background:rgba(0,0,0,.55);z-index:1}
.rl-nm{font-size:12px;font-weight:800}
.rl-act{border:0;border-radius:16px;flex:0 0 48px;height:48px;font:inherit;font-weight:900;font-size:15px;background:linear-gradient(135deg,#ffb23f,#ff8a3d);color:#2a1800;cursor:pointer}
.rl-act.use{background:#2fd1b3;color:#04201a}
.rl-act:disabled{opacity:.5;cursor:default}
.rl-hint{margin:0;font-size:12px;color:#93a9a1;text-align:center}
@media (prefers-reduced-motion:reduce){.rl-star,.rl-flake,.rl-bubble,.rl-glow,#rl-sheet .rl-panel{animation:none!important}}`;
  document.head.appendChild(css);

  window.RoomLooks = { openPicker, apply, sync, reset, open, refresh, remember, buy, loadOwned, scenes, byId, owned, pics, savePics, fxHtml, list: LOOKS, jade: JADE_CSS, mine, fromGallery, galIcon: GAL_ICON };   // the second half is for room-create.js
})();
