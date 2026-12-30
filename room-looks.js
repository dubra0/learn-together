/* =====================================================================
   🎨 Room backgrounds (same as the approved demo): 18 real photos that move (room-pics/ + room-scenes.js)
   The host picks one for the live room; everyone in the room sees it. The chats use the same list (extras.js).
   The cities are bought once with coins (buy_room_look) and stay yours; the pink and the nature ones are free.
   The owner's prices come from the admin page (coin-prices.js).
   The choice travels with the host's LiveKit attribute "bg", so it needs no extra server work.
   Uses globals from app.js: sb, me, lk, currentRoom, amHost, hostParticipant, esc, t, toast, loadWallet, W
   ===================================================================== */
(() => {
  const W2 = {
    en: { rl_title: "🎨 Room background", rl_free: "Free", rl_mine: "✓ Yours", rl_use: "✓ Use", rl_inUse: "✓ In use", rl_buy: "Buy for 🪙 {n}",
      rl_noCoins: "🪙 Not enough coins", rl_bought: "✓ {name} is yours",
      rl_changed: "🎨 Room background changed", rl_menu: "🎨 Room background" },
    ckb: { rl_title: "🎨 باکگراوندی ژوور", rl_free: "بەخۆڕایی", rl_mine: "✓ هی تۆیە", rl_use: "✓ بەکارهێنان", rl_inUse: "✓ ئێستا بەکاردێت", rl_buy: "کڕین بە 🪙 {n}",
      rl_noCoins: "🪙 کۆینت بەس نییە", rl_bought: "✓ {name} کڕدرا",
      rl_changed: "🎨 باکگراوندی ژوورەکە گۆڕا", rl_menu: "🎨 باکگراوندی ژوور" },
    ar: { rl_title: "🎨 خلفية الغرفة", rl_free: "مجاني", rl_mine: "✓ لك", rl_use: "✓ استخدام", rl_inUse: "✓ مستخدمة الآن", rl_buy: "شراء بـ 🪙 {n}",
      rl_noCoins: "🪙 لا تكفي العملات", rl_bought: "✓ أصبحت {name} لك",
      rl_changed: "🎨 تغيّرت خلفية الغرفة", rl_menu: "🎨 خلفية الغرفة" },
  };
  // 🏙️ id, colours of the photo (shown until it is there), names in en / ckb / ar.
  // The order is also the order of the little pictures in room-pics/all.webp (6 in a row) and of SC in room-scenes.js.
  const SCENES = [
    ["c_erbil", "#33508f,#7a4f82 45%,#7d5a45", "Erbil", "هەولێر", "أربيل"], ["c_istanbul", "#f0b84e,#e8952c 50%,#3a1d08", "Istanbul", "ئیستانبوڵ", "إسطنبول"],
    ["c_dubai", "#0a3b66,#1d6a94 50%,#03101f", "Dubai", "دوبەی", "دبي"], ["c_paris", "#7f97a8,#d9a06a 65%,#1c1510", "Paris", "پاریس", "باريس"],
    ["c_london", "#dccfc0,#c9806a 50%,#8a7a72", "London", "لەندەن", "لندن"], ["c_newyork", "#0f4c9c,#8a6a55 45%,#2b2f33", "New York", "نیویۆرک", "نيويورك"],
    ["c_cairo", "#5a93c4,#b08a62 45%,#c98a1e", "Cairo", "قاهیرە", "القاهرة"], ["c_japan", "#3f8fd6,#c9a393 40%,#5a78a8", "Japan", "ژاپۆن", "اليابان"],
    ["c_rome", "#2f4a80,#6b6560 55%,#3a3430", "Rome", "ڕۆما", "روما"], ["c_sydney", "#a9cbe6,#8d8fa6 45%,#2a3c4a", "Sydney", "سیدنی", "سيدني"],
    ["n_sunset", "#2a5aa0,#8a5a80 45%,#6a3520", "Sea sunset", "ئاوابوونی دەریا", "غروب البحر"], ["n_north", "#4a2a72,#4fa58a 50%,#3a2a18", "Northern lights", "ڕووناکیی باکوور", "أضواء الشمال"],
    ["n_dawn", "#8fb0b8,#1f5a4a 45%,#0f8a9c", "Mountain lake", "دەریاچەی چیا", "بحيرة الجبل"], ["n_village", "#7fb0dc,#b0604a 45%,#123a5e", "Seaside village", "گوندی سەر دەریا", "قرية على البحر"],
    ["n_galaxy", "#1c4a9c,#8a9ac8 50%,#0a0c18", "Starry sky", "ئەستێرەکان", "سماء النجوم"],
    ["g_sakura", "#d98aa8,#e0a0b8 50%,#6a7a9a", "Cherry blossom", "گوڵی گێلاس", "زهر الكرز"], ["g_sea", "#5a5ab8,#c878b0 55%,#6a4a80", "Purple sea", "دەریای مۆر", "بحر بنفسجي"],
    ["g_lake", "#e0688a,#e8604a 45%,#c83a5a", "Pink lake", "ئاوی پەمەیی", "بحيرة وردية"],
  ];
  // the older backgrounds are gone: where a phone with an older app still asks for one, the nearest new one is shown
  const OLD = { night: "n_galaxy", galaxy: "n_galaxy", n_moon: "n_galaxy", n_rain: "n_galaxy", sea: "g_sea", g_silk: "g_sea", g_clouds: "g_lake", sunset: "n_sunset", cafe: "n_sunset", gold: "n_sunset", n_clouds: "n_sunset", n_silk: "n_sunset", snow: "n_north", aurora: "n_north" };
  const CITY_PRICE = 8000;   // the first price; the owner's own one comes from the admin page (coin-prices.js)
  Object.assign(W2.en, { rl_t_c: "Cities", rl_t_g: "Pink", rl_t_n: "Nature" });
  Object.assign(W2.ckb, { rl_t_c: "شارەکان", rl_t_g: "کچانە", rl_t_n: "سروشت" });
  Object.assign(W2.ar, { rl_t_c: "المدن", rl_t_g: "وردي", rl_t_n: "الطبيعة" });
  Object.assign(W2.en, { rl_gal: "From gallery", rl_my: "My photo", rl_upl: "Preparing the photo…" });
  Object.assign(W2.ckb, { rl_gal: "لە گەلەری", rl_my: "وێنەی خۆم", rl_upl: "وێنەکە ئامادە دەکرێت…" });
  Object.assign(W2.ar, { rl_gal: "من المعرض", rl_my: "صورتي", rl_upl: "جارٍ تجهيز الصورة…" });
  for (const [id, , en, ckb, ar] of SCENES) { W2.en["rl_" + id] = en; W2.ckb["rl_" + id] = ckb; W2.ar["rl_" + id] = ar; }
  try { for (const [l, o] of Object.entries(W2)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const LOOKS = SCENES.map(([id, c]) => ({ id, price: id[0] === "c" ? CITY_PRICE : 0, css: `linear-gradient(180deg,${c})`, scene: true }));
  const PLAIN = { id: "jade", price: 0, css: "" };   // the normal room look, for a room without a background (it is not in the list)
  const tabOf = (l) => l.id[0];
  // the motion is loaded only when it is really needed; until then (and on phones that can't draw it) the still photo is there
  let loading = null;
  const scenes = () => window.RoomScenes ? Promise.resolve(window.RoomScenes) : (loading ||= new Promise((ok) => { const s = document.createElement("script"); s.src = "room-scenes.js"; s.onload = () => ok(window.RoomScenes || null); s.onerror = () => { loading = null; s.remove(); ok(null); }; document.head.appendChild(s); }));
  // the little picture of a scene, as css (all 18 are in one file; 1% larger, so no line of the next one is ever seen)
  const thumb = (id) => { const i = SCENES.findIndex((x) => x[0] === id), at = (n, all) => ((n * 1.01 + .005) / (all * 1.01 - 1) * 100).toFixed(2) + "%"; return `background-image:url(room-pics/all.webp);background-size:606% 303%;background-position:${at(i % 6, 6)} ${at(i / 6 | 0, 3)}`; };
  try { localStorage.removeItem("lt-rl-pics1"); } catch {}   // the little drawings of the older backgrounds
  // 📷 the host's own photo: its id is "p:<user>/rb-<time>.jpg", a file in the person's own folder of the public "avatars"
  // storage. Only that exact shape is accepted, so nobody can make the other phones open some other address.
  const PHOTO = /^p:([0-9a-f-]{36}\/rb-\d{10,16}\.jpg)$/, local = {};   // local: the photo as it is on this phone (no download needed)
  const photoUrl = (id) => local[id] || sb.storage.from("avatars").getPublicUrl(id.slice(2)).data.publicUrl;
  const byId = (id) => (id === "jade" ? PLAIN : LOOKS.find((x) => x.id === id || x.id === OLD[id])) || (PHOTO.test(id || "") ? { id, price: 0, css: "linear-gradient(180deg,#2b2140,#120d1c)", photo: photoUrl(id) } : null);
  const JADE_CSS = "radial-gradient(110% 55% at 50% 0%,#17473c 0%,#0f231e 45%,#050c0a 100%)";
  const owned = new Set(["jade", ...LOOKS.filter((l) => !l.price).map((l) => l.id)]);
  let ownedLoaded = false, shown = null, sendingPhoto = false;
  // 🛍️ the owner's prices and what is hidden (a price of 0 = free for everybody)
  const FIRST = LOOKS.map((l) => { l.gift = !l.price; return [l, l.price]; });
  window.CoinPrices?.use((cp) => FIRST.forEach(([l, first]) => {
    l.price = cp.price("room", l.id, first); l.off = !cp.on("room", l.id);
    if (!l.price && !l.off) { l.gift = true; owned.add(l.id); } else if (l.gift) { l.gift = false; owned.delete(l.id); ownedLoaded = false; }
  }));
  const shows = (l) => !l.off || owned.has(l.id);   // hidden ones only for the people who have them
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

  /* ⚡ a live opens with its background already there. The host's phone writes the choice into the live's row (beside the names of
     the people on the mic, app.js), so everybody who has the row knows it before the line to the live is ready (that took 1–2 s). */
  const seen = new Map();   // live → the background its host really shows (known once I was inside)
  const bgOf = (row) => { if (!row || row.video) return ""; const own = Array.isArray(row.speakers) ? row.speakers.find((s) => s && s.id === row.host_id)?.bg : ""; return byId(row._bg || own || seen.get(row.id))?.id || ""; };
  const picOf = (look) => (look.scene ? `room-pics/${look.id}.webp` : look.photo);
  const ready = new Map();   // photos that are already on the phone and unpacked
  function warm(rows) {
    for (const row of [].concat(rows || [])) {
      const look = byId(bgOf(row)); if (!look?.css || ready.has(look.id)) continue;
      const im = new Image(); im.decoding = "async"; im.onerror = () => ready.delete(look.id); im.src = picOf(look); im.decode?.().catch(() => {});
      ready.set(look.id, im); if (ready.size > 8) ready.delete(ready.keys().next().value);
      if (look.scene) scenes();
    }
  }
  // what my phone tells about my own live
  const chosen = () => { const id = lk?.localParticipant?.attributes?.bg || wanted(); return byId(id)?.css ? id : ""; };

  // the still photo; the moving one (room-scenes.js) is drawn over it
  const photoHtml = (look) => (look.css ? `<img class="rl-photo${look.scene ? " sc" : ""}" data-id="${esc(look.id)}" alt="" decoding="sync" src="${esc(picOf(look))}"${look.id === "n_sunset" ? ' style="object-position:100% 60%"' : ""} onerror="this.remove()">` : "");
  // photo + motion in any box (the "New room" page, the chats). Nothing starts when the box shows something else by then.
  function put(box, id, still) {
    const look = byId(id); if (!look) return;
    if (box.querySelector("canvas")) window.RoomScenes?.stop();
    box.style.background = look.css;
    if (box.querySelector(".rl-photo")?.dataset.id !== look.id) { box.querySelectorAll(".rl-photo").forEach((x) => x.remove()); box.insertAdjacentHTML("afterbegin", photoHtml(look)); }
    if (look.scene) scenes().then((s) => { if (s && box.isConnected && still()) s.start(box, look.id); });
  }

  /* show a look on the room screen (everyone) */
  function apply(id) {
    const scr = document.getElementById("screen-room"); if (!scr) return;
    const look = byId(id) || PLAIN;
    if (shown === look.id) return;
    shown = look.id;
    let layer = scr.querySelector(":scope > .rl-fx");
    if (!layer) { layer = document.createElement("div"); layer.className = "rl-fx"; scr.prepend(layer); }
    scr.style.background = look.css || "";
    window.RoomScenes?.stop();
    layer.innerHTML = "";
    layer.classList.toggle("scene", !!look.css);
    layer.classList.toggle("photo", !!look.photo);
    scr.classList.toggle("rl-on", !!look.css);
    put(layer, look.id, () => shown === look.id);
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
  const wanted = () => { if (!currentRoom || currentRoom.video || !amHost()) return ""; return byId(roomLooks()[currentRoom.id])?.id || ""; };
  let bareAt = 0, told = null;   // the connection that already heard about the host's scene
  // read the host's choice (called whenever the people in the room change)
  function sync() {
    if (typeof lk === "undefined" || !lk || !currentRoom) return;
    const h = typeof hostParticipant === "function" ? hostParticipant() : null, now = h?.attributes?.bg || "", want = now ? "" : wanted();
    if (want && told !== lk && lk.state === "connected") { const room = lk; told = room; room.localParticipant.setAttributes({ bg: want }).catch(() => { if (told === room) told = null; }); }
    if (now && byId(now)) { currentRoom._bg = now; seen.set(currentRoom.id, now); if (seen.size > 60) seen.delete(seen.keys().next().value); }
    // the host is here but says nothing about a background: after a dropped line it is said again within a second; a host with
    // an older app who took the background off says nothing any more → after 5 seconds the live is plain
    if (h && !now && !want) { if (!bareAt) { bareAt = Date.now(); setTimeout(sync, 5200); } else if (Date.now() - bareAt > 5000) { currentRoom._bg = "jade"; seen.delete(currentRoom.id); } } else bareAt = 0;
    const id = now || want || bgOf(currentRoom) || "jade";   // (the host's phone is away for a moment: the background stays)
    if (byId(id)) apply(id);
  }
  // somebody goes in: the scene is there at once, before the line is ready
  function open() { bareAt = 0; apply(wanted() || bgOf(currentRoom) || "jade"); }
  function refresh() { shown = null; sync(); }
  // buy with coins; { ok, coins } (coins = what is left, null if unknown)
  async function buy(id) {
    const args = { p_look: id }, { data, error } = await sb.rpc("buy_room_look", window.CoinPrices?.seen(args, byId(id)?.price) || args);
    const r = Array.isArray(data) ? data[0] : null;
    if (error || !r) { toast(t("error") + (error?.message || "")); return { ok: false, coins: null }; }
    if (await window.CoinPrices?.moved(r.o_status)) return { ok: false, coins: r.o_coins };
    const ok = r.o_status === "ok" || r.o_status === "owned";
    if (!ok) { toast(r.o_status === "no_coins" ? t("rl_noCoins") : t("error") + r.o_status); return { ok, coins: r.o_coins }; }
    owned.add(id);
    if (typeof W !== "undefined" && W.wallet) W.wallet.coins = r.o_coins;
    toast(t("rl_bought", { name: t("rl_" + id) }));
    return { ok, coins: r.o_coins };
  }
  const GAL_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4"/></svg>';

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
    const inUse = () => byId(lk?.localParticipant?.attributes?.bg)?.id || "jade";
    let picked = inUse(), coins = null, tab = byId(picked).scene ? tabOf(byId(picked)) : "c", pos = 0;
    const sh = document.createElement("div"); sh.id = "rl-sheet";
    sh.innerHTML = `<div class="rl-back"></div><div class="rl-panel" role="dialog" aria-label="${esc(t("rl_title"))}"></div>`;
    document.getElementById("screen-room").appendChild(sh);
    const panel = sh.querySelector(".rl-panel");
    const close = (keep) => { if (!keep) apply(lk?.localParticipant?.attributes?.bg || "jade"); sh.remove(); if (!byId(shown)?.scene) window.RoomScenes?.free(); };
    sh.querySelector(".rl-back").addEventListener("click", () => close());
    const draw = () => {
      pos = panel.querySelector(".rl-grid")?.scrollTop || 0;
      const tabs = ["c", "g", "n"].filter((k) => LOOKS.some((l) => tabOf(l) === k && shows(l))); if (!tabs.includes(tab)) tab = tabs[0];
      const my = mine(), look = byId(picked), have = !!look.photo || owned.has(picked), cur = inUse();
      panel.innerHTML = `<div class="rl-grab"></div>
        <h2>${esc(t("rl_title"))} <span>${coins == null ? "" : "🪙 " + Number(coins).toLocaleString("en-US")}</span></h2>
        <div class="rl-own"><button type="button" data-gal>${GAL_ICON}<span>${esc(t("rl_gal"))}</span></button>${my ? `<button type="button" data-l="${my}" aria-pressed="${my === picked}"><img alt="" src="${esc(byId(my).photo)}"><span>${esc(t("rl_my"))}${my === cur ? " ✓" : ""}</span></button>` : ""}</div>
        <div class="rl-tabs">${tabs.map((k) => `<button type="button" data-t="${k}" aria-pressed="${k === tab}">${esc(t("rl_t_" + k))}</button>`).join("")}</div>
        <div class="rl-grid">${LOOKS.filter((l) => tabOf(l) === tab && shows(l)).map((l) => `<button type="button" class="rl-bg" data-l="${l.id}" aria-pressed="${l.id === picked}">
          <span class="rl-th" style="${thumb(l.id)}"><span class="rl-tag ${l.price ? "" : "free"}">${l.price ? (owned.has(l.id) ? esc(t("rl_mine")) : "🪙 " + l.price.toLocaleString("en-US")) : esc(t("rl_free"))}</span>
            ${l.id === cur ? '<span class="rl-ok">✓</span>' : ""}${!owned.has(l.id) ? '<span class="rl-lock">🔒</span>' : ""}</span>
          <span class="rl-nm">${esc(t("rl_" + l.id))}</span></button>`).join("")}</div>
        ${have ? `<button type="button" class="rl-act use" ${picked === cur ? "disabled" : ""}>${esc(picked === cur ? t("rl_inUse") : t("rl_use"))}</button>`
          : `<button type="button" class="rl-act" ${coins != null && coins < look.price ? "disabled" : ""}>${esc(coins != null && coins < look.price ? t("rl_noCoins") : t("rl_buy", { n: look.price.toLocaleString("en-US") }))}</button>`}`;
      panel.querySelector(".rl-grid").scrollTop = pos;
      panel.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.t; draw(); panel.querySelector(".rl-grid").scrollTop = 0; }));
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
        try { await lk.localParticipant.setAttributes({ bg: picked }); }   // ("jade" is said too, so everybody knows it was taken off)
        catch (err) { btn.disabled = false; return toast(t("error") + (err?.message || err)); }
        apply(picked); draw();
        setTimeout(() => { close(true); toast(t("rl_changed")); }, 300);
      });
    };
    draw();
    await window.CoinPrices?.load(); await loadOwned();
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; coins = w ? Number(w.coins || 0) : null; } catch {}
    if (document.body.contains(sh)) draw();
  }

  const css = document.createElement("style");
  css.textContent = `
#screen-room > .rl-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
.rl-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.rl-fx.scene::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,4,20,.34),rgba(6,4,20,.06) 30%,rgba(6,4,20,.1) 60%,rgba(6,4,20,.42))}
.rl-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.rl-photo.sc{object-position:50% 60%}
.rl-fx.photo::after{background:linear-gradient(180deg,rgba(6,4,20,.55),rgba(6,4,20,.24) 30%,rgba(6,4,20,.28) 60%,rgba(6,4,20,.62))}
.rl-own{display:flex;gap:8px}
.rl-own button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:9px;min-height:52px;padding:4px 10px;border:0;border-radius:14px;background:#17302a;box-shadow:inset 0 0 0 1.5px #ffd76a66;color:#eaf6f2;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
.rl-own svg{color:#ffd76a;flex:none}.rl-own img{width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none}
.rl-own button[aria-pressed="true"]{box-shadow:inset 0 0 0 2.5px #2fd1b3}
.rl-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
.rl-tabs button{border:0;border-radius:12px;min-height:44px;padding:0 4px;background:#17302a;color:#eaf6f2;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
.rl-tabs button[aria-pressed="true"]{background:#ffd76a;color:#2a1800}
#screen-room.rl-on > .stage-head,#screen-room.rl-on > .stage-body,#screen-room.rl-on > .s-bottom{position:relative;z-index:1}
#screen-room.rl-on > .ll-row{position:relative;z-index:1}
#screen-room.video-mode > .rl-fx{display:none}
/* 💬 comments stay easy to read over any picture: the same bubbles (live-look.js), nearly solid */
#screen-room.rl-on:not(.video-mode){--cb:.84}
#screen-room.rl-on:not(.video-mode) .smsg .bub{border-color:rgba(255,255,255,.16);box-shadow:0 2px 10px rgba(0,0,0,.28)}
#screen-room.rl-on:not(.video-mode) .smsg:is(.mine,.vip,.host,.gift,.lvup,.red,.adml) .bub{border-color:rgba(243,206,120,.62)}
#screen-room.rl-on:not(.video-mode) .smsg.sys .bub{color:rgba(255,255,255,.94);box-shadow:none}
#screen-room.rl-on:not(.video-mode) .s-chat .smsg{animation-name:rlchat}
@keyframes rlchat{from{transform:translateY(14px)}}
#screen-room.rl-on:not(.video-mode) .seat .nm,#screen-room.rl-on:not(.video-mode) .aud-head{text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.6)}
#screen-room.rl-on:not(.video-mode) .seat.empty .nm,#screen-room.rl-on:not(.video-mode) .aud-head{color:rgba(255,255,255,.9)}
#screen-room.rl-on:not(.video-mode) .seat.empty .ring2{background:rgba(14,8,24,.42);border-color:rgba(255,226,160,.6)}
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
.rl-th{position:relative;aspect-ratio:3/4;border-radius:16px;overflow:hidden;background:#17302a no-repeat;max-width:100%}
.rl-bg[aria-pressed="true"] .rl-th{box-shadow:0 0 0 2.5px #2fd1b3}
.rl-tag{position:absolute;top:6px;inset-inline-start:6px;background:rgba(0,0,0,.55);border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:800;color:#fff;z-index:1}
.rl-tag.free{background:#0fa88f}
.rl-ok{position:absolute;bottom:6px;inset-inline-end:6px;width:22px;height:22px;border-radius:50%;background:#2fd1b3;color:#04201a;display:grid;place-items:center;font-size:12px;font-weight:900;z-index:1}
.rl-lock{position:absolute;bottom:6px;inset-inline-start:6px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;background:rgba(0,0,0,.55);z-index:1}
.rl-nm{font-size:12px;font-weight:800}
.rl-act{border:0;border-radius:16px;flex:0 0 48px;height:48px;font:inherit;font-weight:900;font-size:15px;background:linear-gradient(135deg,#ffb23f,#ff8a3d);color:#2a1800;cursor:pointer}
.rl-act.use{background:#2fd1b3;color:#04201a}
.rl-act:disabled{opacity:.5;cursor:default}
@media (prefers-reduced-motion:reduce){#rl-sheet .rl-panel{animation:none!important}}`;
  document.head.appendChild(css);

  window.RoomLooks = { openPicker, apply, sync, reset, open, warm, chosen, refresh, remember, buy, loadOwned, byId, owned, put, thumb, list: LOOKS, jade: JADE_CSS, mine, fromGallery, galIcon: GAL_ICON };   // the second half is for room-create.js and the chats (extras.js)
})();
