/* =====================================================================
   👑 VIP profile frames — shop + showing frames around avatars
   14 designs × 10 colours (the approved 3D demo). Buy a design once with
   coins (rpc buy_vip_frame, update-50) → all its colours are yours; wear one
   with rpc set_vip_frame. Everyone sees it on the profile page, room seats,
   video tiles and the audience row.
   The 3D engine (vip-frames-3d.js) is loaded only when a frame must be drawn.
   Uses globals from app.js: sb, me, profile, esc, t, toast, avHtml, loadWallet, W, pfId
   ===================================================================== */
(() => {
  const W2 = {
    en: { vf_row: "VIP frames", vf_title: "👑 VIP frames", vf_colours: "🎨 Pick a colour", vf_all: "👑 All frames",
      vf_buy: "Buy for 🪙 {n}", vf_wear: "✓ Wear this", vf_wearing: "✓ You are wearing it", vf_off: "Take off frame",
      vf_noCoins: "🪙 Not enough coins", vf_bought: "✓ The frame is yours — all 10 colours", vf_worn: "👑 Frame on", vf_removed: "Frame taken off",
      vf_owned: "✓ Yours", vf_loading: "Drawing the frame…", vf_fail: "Couldn't draw this frame" },
    ckb: { vf_row: "چوارچێوەی VIP", vf_title: "👑 چوارچێوەی VIP", vf_colours: "🎨 ڕەنگێک هەڵبژێرە", vf_all: "👑 هەموو چوارچێوەکان",
      vf_buy: "کڕین بە 🪙 {n}", vf_wear: "✓ لەبەری بکە", vf_wearing: "✓ ئێستا لەبەرتە", vf_off: "لابردنی چوارچێوە",
      vf_noCoins: "🪙 کۆینت بەس نییە", vf_bought: "✓ چوارچێوەکە هی تۆیە، بە هەر ١٠ ڕەنگەکەوە", vf_worn: "👑 چوارچێوەکە لەبەرکرا", vf_removed: "چوارچێوەکە لابرا",
      vf_owned: "✓ هی تۆیە", vf_loading: "چوارچێوەکە دروست دەبێت…", vf_fail: "نەتوانرا ئەم چوارچێوەیە پیشان بدرێت" },
    ar: { vf_row: "إطارات VIP", vf_title: "👑 إطارات VIP", vf_colours: "🎨 اختر لوناً", vf_all: "👑 كل الإطارات",
      vf_buy: "شراء بـ 🪙 {n}", vf_wear: "✓ ارتدِه", vf_wearing: "✓ ترتديه الآن", vf_off: "إزالة الإطار",
      vf_noCoins: "🪙 لا تكفي العملات", vf_bought: "✓ الإطار لك بكل ألوانه العشرة", vf_worn: "👑 تم ارتداء الإطار", vf_removed: "تمت إزالة الإطار",
      vf_owned: "✓ لك", vf_loading: "جارٍ رسم الإطار…", vf_fail: "تعذّر عرض هذا الإطار" },
  };
  try { for (const [l, o] of Object.entries(W2)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  // order = the approved gallery; def = the colour it opens in
  const DESIGNS = [
    { id: "image", lv: 1, def: 1, price: 5000 }, { id: "phoenixw", lv: 1, def: 1, price: 5000 }, { id: "phoenix", lv: 1, def: 1, price: 6000 },
    { id: "dragon", lv: 2, def: 0, price: 9000 }, { id: "star", lv: 3, def: 2, price: 15000 }, { id: "lotus", lv: 4, def: 3, price: 22000 },
    { id: "lion", lv: 5, def: 4, price: 28000 }, { id: "eagle", lv: 6, def: 5, price: 35000 }, { id: "rose", lv: 7, def: 6, price: 42000 },
    { id: "panther", lv: 8, def: 7, price: 55000 }, { id: "ocean", lv: 9, def: 8, price: 70000 }, { id: "emperor", lv: 10, def: 9, price: 99999 },
    { id: "wings", lv: 0, def: 2, price: 8000 }, { id: "moon", lv: 0, def: 0, price: 12000 },
  ];
  const COLOURS = ["#0c9a52", "#c8102e", "#1f5bff", "#8a2be2", "#ff7a10", "#66c8ff", "#ff4f8b", "#1c1c1c", "#14c4b4", "#7a2cff"];
  // 💎 the 37 jewel frames (update-72): one colour each, their own movement; drawn by jewel-frames-3d.js. Code = "x…:0"
  const LUX = new Set(["xcrown", "xangel", "xfire", "xpeacock", "xice", "xroyal", "xorbit", "xlights", "xbaroque", "xpome"]);   // these ten cost 4,999
  const JEWELS = [
    ["xskull", 5999, "پاشای مردووان", "King of the dead", "ملك الموتى"], ["xdemon", 5999, "دێوی خوێن", "Blood demon", "شيطان الدم"],
    ["xsnake", 5999, "کۆبرای شاهانە", "Royal cobra", "الكوبرا الملكية"], ["xdragon", 5999, "ئەژدیهای ئاگر", "Fire dragon", "تنين النار"], ["xlion", 5999, "شێری پاشا", "Lion king", "الأسد الملك"],
    ["xbutters", 5999, "پەپوولە شینەکان", "Blue butterflies", "الفراشات الزرقاء"], ["xeagle", 5999, "هەڵۆی ئاسمان", "Sky eagle", "نسر السماء"], ["xphoenix", 5999, "سیمورغی زەردەپەڕ", "Sunset phoenix", "عنقاء الغروب"],
    ["xwolf", 5999, "گورگی زیوین", "Silver wolf", "الذئب الفضي"], ["xpanther", 5999, "پڵنگی ڕەش", "Black panther", "النمر الأسود"], ["xstag", 5999, "ئاسکی دارستان", "Forest stag", "أيل الغابة"], ["xkoi", 5999, "دوو ماسی زێڕین", "Golden koi", "سمكتا الكوي"],
    ["xcrown", 3999, "تاجی پاشا", "King's crown", "تاج الملك"], ["xangel", 3999, "باڵی فریشتە", "Angel wings", "أجنحة الملاك"], ["xfire", 3999, "گڕی ئاگر", "Flames", "ألسنة اللهب"], ["xpeacock", 3999, "کلکی تاوس", "Peacock", "الطاووس"],
    ["xsun", 3999, "خۆری زێڕین", "Golden sun", "الشمس الذهبية"], ["xice", 3999, "کریستاڵی سەهۆڵ", "Ice crystal", "كريستال جليدي"], ["xbutterfly", 3999, "باڵی پەپوولە", "Butterfly wings", "أجنحة الفراشة"], ["xlotus", 3999, "گوڵی نیلۆفەر", "Lotus", "زهرة اللوتس"],
    ["xthorn", 3999, "دڕکی شەرابی", "Wine thorns", "أشواك خمرية"], ["xlaurel", 3999, "گەڵای زمرد", "Emerald laurel", "غار الزمرد"], ["xocean", 3999, "شەپۆلی دەریا", "Sea waves", "أمواج البحر"], ["xheart", 3999, "دڵی یاقووت", "Ruby heart", "قلب الياقوت"],
    ["xmoon", 3999, "مانگ و ئەستێرە", "Moon and stars", "القمر والنجوم"], ["xrose", 3999, "باخی گوڵ", "Rose garden", "حديقة الورد"], ["xroyal", 3999, "شکۆی بنەوشەیی", "Purple glory", "المجد البنفسجي"], ["xhoney", 3999, "هەنگوین", "Honey", "العسل"],
    ["xorbit", 3999, "گەردوون", "Universe", "الكون"], ["xnight", 3999, "باڵی شەو", "Night wings", "أجنحة الليل"], ["xlights", 3999, "چرای ئاهەنگ", "Party lights", "أضواء الحفل"], ["xbaroque", 3999, "زێڕی کۆشک", "Palace gold", "ذهب القصر"],
    ["xbraid", 3999, "پەتی گەوهەر", "Jewel braid", "ضفيرة الجواهر"], ["xpome", 3999, "هەناری کوردی", "Kurdish pomegranate", "الرمان الكردي"], ["xwheat", 3999, "گوڵەگەنم", "Wheat", "سنابل القمح"], ["xnorth", 3999, "ئەستێرەی باکوور", "North star", "نجم الشمال"], ["xchain", 3999, "زنجیری زێڕ", "Gold chain", "السلسلة الذهبية"],
  ].map(([id, price, ckb, en, ar]) => ({ id, price: LUX.has(id) ? 4999 : price, def: 0, jewel: true, ckb, en, ar }));
  // 🛍️ the owner's prices and what is hidden come from the admin page (coin-prices.js); the numbers above are the first ones
  window.CoinPrices?.use((cp) => [...JEWELS, ...DESIGNS].forEach((d) => { d.first ??= d.price; d.price = cp.price("frame", d.id, d.first); d.off = !cp.on("frame", d.id); }));
  const isJewel = (code) => typeof code === "string" && code[0] === "x";
  const L3 = (ckb, en, ar) => { const l = typeof lang !== "undefined" ? lang : document.documentElement.lang; return l === "ar" ? ar : l === "ckb" || !l ? ckb : en; };
  const byId = (id) => JEWELS.find((d) => d.id === id) || DESIGNS.find((d) => d.id === id);
  const valid = (code) => typeof code === "string" && /^[a-z]{3,10}:[0-9]$/.test(code) && !!byId(code.split(":")[0]);

  /* ---------- engine (loaded once, on demand) ---------- */
  let enginePromise = null, E3 = null;
  const readyUrl = new Map();   // code -> saved picture already in memory (shown with no wait)
  function engine() {
    if (!enginePromise) enginePromise = import("./vip-frames-3d.js").then(() => (E3 = window.VipFrames3D)).catch((e) => { enginePromise = null; throw e; });
    return enginePromise;
  }
  // finished sheets are kept on the phone (Cache Storage), so each frame is drawn only once ever
  const SHEET_BOX = "vip-frames-v5", sheets = new Map(), NF = 24;
  try { caches.delete("vip-frames-v4"); } catch {}   // the old 12-picture strips
  // scale = frame box ÷ photo size (chosen so the gold ring sits just over the photo's edge and moving wings stay inside the box)
  const metaOf = (code) => (isJewel(code) ? { scale: 2.556, yoff: -.0435 } : code.startsWith("image:") ? { scale: 1.6, yoff: .022 } : { scale: 1.87, yoff: 0 });
  async function sheetFromBox(code) {
    try { const box = await caches.open(SHEET_BOX); const r = await box.match("/vf/" + code); if (r) return URL.createObjectURL(await r.blob()); } catch {}
    return null;
  }
  function sheet(code) {
    if (!sheets.has(code)) sheets.set(code, (async () => {
      let url = await sheetFromBox(code);
      if (!url) {
        const E = await engine(); const s = await E.sheet(code, true); url = s.url;
        try { const box = await caches.open(SHEET_BOX); await box.put("/vf/" + code, new Response(s.blob, { headers: { "Content-Type": s.blob.type || "image/png" } })); } catch {}
      }
      return { url, n: NF, ...metaOf(code) };
    })().catch((e) => { sheets.delete(code); throw e; }));
    return sheets.get(code);
  }
  // ⚡ the small shop cards show a still picture (one frame), not a moving strip: the shop opened 25 strips at once before,
  // which was too heavy for iPhones (slow, and some never appeared)
  const thumbs = new Map(), thumbUrl = new Map();
  // ⚡ new pictures are drawn one by one with a short rest between them (the page can move), and not at all once the shop is closed
  let turn = Promise.resolve();
  const myTurn = () => { const before = turn; let done; turn = new Promise((r) => (done = r)); return before.then(() => () => setTimeout(done, 60)); };
  const asks = new Map();   // code → everyone who asked for it ("is it still needed?"): the shop may be closed and opened again meanwhile
  function thumb(code, wanted) {
    if (isJewel(code)) return Promise.resolve(pic(code));   // 💎 a finished file
    if (!thumbUrl.has(code)) asks.set(code, [...(asks.get(code) || []), wanted || (() => true)]);
    if (!thumbs.has(code)) thumbs.set(code, (async () => {
      try { const box = await caches.open(SHEET_BOX); const r = await box.match("/vft/" + code); if (r) return URL.createObjectURL(await r.blob()); } catch {}
      const next = await myTurn(); let s;
      try {
        const ask = asks.get(code) || []; asks.delete(code);
        if (ask.length && !ask.some((f) => f())) throw new Error("closed");
        const E = await engine(); s = await E.thumb(code);
      } finally { next(); }
      try { const box = await caches.open(SHEET_BOX); await box.put("/vft/" + code, new Response(s.blob, { headers: { "Content-Type": s.blob.type || "image/png" } })); } catch {}
      return s.url;
    })().then((u) => (thumbUrl.set(code, u), u)).catch((e) => { thumbs.delete(code); throw e; }));
    return thumbs.get(code);
  }
  const still = (url) => `<b class="vf-still" style="background-image:url(${url})"></b>`;

  /* ---------- 💎 the jewel frames: finished files, nothing is drawn in 3D on the phone ----------
     frame-pics/xlion.webp   a still picture, seen at once
     frames/xlion.mp4        the movement in high quality (profile page, shop); frames/xlion-s.mp4 a small one for lists
     A video has no transparency of its own: the colours are in its upper half, the transparency in its lower half,
     and a small hidden canvas puts the two together. Videos are saved on the phone after the first time. */
  const HOME = location.hostname === "localhost" && !location.port ? "https://dubra0.github.io/learn-together/" : "";   // inside the phone apps the videos are in the app itself; our site is only the second place to ask
  const FILE_BOX = "vip-frames-files-1", BIG = 640, SMALL = 240, MAX_SMALL = 6;   // at most 6 small videos move at the same time
  const pic = (code) => "frame-pics/" + code.split(":")[0] + ".webp";
  try { caches.open(SHEET_BOX).then(async (b) => { for (const r of await b.keys()) if (/\/vft?\/x/.test(r.url)) b.delete(r); }).catch(() => {}); } catch {}   // the blurry ones of the first version
  const files = new Map();   // file name → promise of its address in memory
  function file(name) {
    if (!files.has(name)) files.set(name, (async () => {
      let box = null, r = null;
      const good = (x) => x && x.ok && /video/.test(x.headers.get("content-type") || "");
      if (HOME) { try { r = await fetch(name); } catch {} if (!good(r)) r = null; }   // 📱 in the app: no internet, and no second copy on the phone
      if (!r) try { box = await caches.open(FILE_BOX); r = await box.match("/" + name); } catch {}
      if (!r) {
        r = await fetch(HOME + name);
        if (!good(r)) throw new Error(name + " " + r.status);
        try { await box?.put("/" + name, r.clone()); } catch {}
      }
      return URL.createObjectURL(new Blob([await r.blob()], { type: "video/mp4" }));
    })().catch((e) => { setTimeout(() => files.delete(name), 8000); throw e; }));   // a weak moment of the internet: asked again a little later
    return files.get(name);
  }
  const videoName = (code, big) => "frames/" + code.split(":")[0] + (big ? "" : "-s") + ".mp4";
  let gl = null, glCv = null, glDead = false, glLast = null, nest = null;
  function glStart() {
    if (gl || glDead) return !!gl;
    glCv = document.createElement("canvas"); glCv.width = glCv.height = BIG;
    gl = glCv.getContext("webgl", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    if (!gl) { glDead = true; return false; }
    glCv.addEventListener("webglcontextlost", () => { gl = null; });
    const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 q;varying vec2 u;void main(){u=q*.5+.5;gl_Position=vec4(q,0.,1.);}"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec2 u;uniform sampler2D s;void main(){vec3 c=texture2D(s,vec2(u.x,min(.5-u.y*.5,.4985))).rgb;float a=smoothstep(.012,1.,texture2D(s,vec2(u.x,max(1.-u.y*.5,.5015))).g);gl_FragColor=vec4(min(c,vec3(a)),a);}"));
    gl.bindAttribLocation(p, 0, "q"); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return true;
  }
  const films = new Map();   // "xlion:0" / "xlion:0-s" → { v: video, big, used, t }
  function film(code, big) {
    const key = code + (big ? "" : "-s"); let f = films.get(key); if (f) return f;
    if (!big && [...films.values()].filter((x) => !x.big).length >= MAX_SMALL) return null;   // it keeps its still picture until another one is free
    if (big) for (const x of [...films.values()]) if (x.big && performance.now() - x.used > 1500) drop(x);   // looking at many frames in the shop: the ones before are let go
    const v = document.createElement("video"); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.preload = "auto"; v.disableRemotePlayback = true;
    if (!nest?.isConnected) { nest = document.createElement("div"); nest.className = "vf-nest"; nest.setAttribute("aria-hidden", "true"); document.body.appendChild(nest); }   // iPhones only play a video that is in the page
    nest.appendChild(v);
    f = { v, big, key, used: performance.now(), t: -1, ask: 0, go: false }; films.set(key, f);
    try { v.requestVideoFrameCallback?.(() => { f.go = true; }); } catch {}
    file(videoName(code, big)).then((u) => { if (films.get(key) === f) v.src = u; }).catch((e) => { console.warn(e); setTimeout(() => drop(f), 8000); });
    return f;
  }
  function drop(f) { if (films.get(f.key) === f) films.delete(f.key); f.v.pause(); f.v.removeAttribute("src"); f.v.load(); f.v.remove(); }
  const players = new Set(); let playRaf = 0;
  const calm = window.matchMedia ? matchMedia("(prefers-reduced-motion:reduce)") : { matches: false };
  const seenIo = window.IntersectionObserver ? new IntersectionObserver((l) => l.forEach((e) => { if (e.target._p) e.target._p.seen = e.isIntersecting; })) : null;
  function playLoop(now) {
    playRaf = 0;
    const now2 = performance.now(), show = new Map();   // film → the places on the screen where it is seen
    for (const p of [...players]) {
      if (!p.cv.isConnected) { players.delete(p); seenIo?.unobserve(p.cv); continue; }
      if (!p.seen) continue;
      const f = film(p.code, p.big); if (!f) continue;
      f.used = now2; show.has(f) ? show.get(f).push(p) : show.set(f, [p]);
    }
    for (const f of films.values()) if (!show.has(f) && !f.v.paused) f.v.pause();
    for (const [f, list] of show) {
      const v = f.v; if (!v.src || v.readyState < 2) continue;
      if (v.paused && now2 - f.ask > 1500) { f.ask = now2; v.play()?.catch(() => {}); }
      if (!f.go && v.currentTime < .12) continue;   // its first picture is not really there yet (an iPhone saving its battery may say no: then the picture stands still)
      // ⚡ the videos have 30 pictures a second at most: a 60 or 120 Hz screen drew every picture 2–4 times before
      if ((v.currentTime === f.t || now2 - f.at < 26) && list.every((p) => p.on)) continue;
      if (!glStart()) continue;
      try {
        if (glLast !== f) { glLast = f; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(4)); }   // never a moment of somebody else's frame
        const s = v.videoWidth; gl.viewport(0, 0, s, s); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); gl.drawArrays(gl.TRIANGLES, 0, 3);
        for (const p of list) { const w = p.cv.width; p.x.clearRect(0, 0, w, w); p.x.drawImage(glCv, 0, BIG - s, s, s, 0, 0, w, w); if (!p.on) { p.on = true; p.cv.previousElementSibling?.remove(); } }
        f.t = v.currentTime; f.at = now2;
      } catch (e) { console.warn(e); }
    }
    if (players.size) playRaf = requestAnimationFrame(playLoop); else for (const f of films.values()) f.v.pause();
  }
  // videos nobody looks at any more leave the memory (they stay saved on the phone)
  setInterval(() => { const now = performance.now(); for (const f of [...films.values()]) if (now - f.used > (f.big ? 20000 : 4000)) drop(f); }, 2000);
  function playJewel(ov, code, big) {
    ov.innerHTML = still(pic(code));   // at once
    if (calm.matches) return;
    const cv = document.createElement("canvas"); cv.width = cv.height = Math.min(big ? BIG : SMALL, Math.max(48, Math.round((ov.offsetWidth || 100) * Math.min(3, devicePixelRatio || 1))));
    const p = { cv, x: cv.getContext("2d"), code, big, on: false, seen: !seenIo }; cv._p = p;
    ov.appendChild(cv); players.add(p); seenIo?.observe(cv); if (!playRaf) playRaf = requestAnimationFrame(playLoop);
  }

  /* ---------- who wears what (batched, cached 2 min) ---------- */
  const worn = new Map(); // id -> {code, at}
  // remember who wears what between visits, so known frames appear instantly (still re-checked in the background)
  const SEEN_KEY = "vf_seen";
  try { const o = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}"); for (const [id, code] of Object.entries(o)) if (valid(code)) worn.set(id, { code, at: 0 }); } catch {}
  let saveT = 0;
  function saveSeen() { clearTimeout(saveT); saveT = setTimeout(() => { try { const o = {}; let n = 0; for (const [id, r] of worn) if (r.code && n++ < 400) o[id] = r.code; localStorage.setItem(SEEN_KEY, JSON.stringify(o)); } catch {} }, 1500); }
  let want = new Set(), wantTimer = 0;
  function frameOf(id) {
    const r = worn.get(id);
    if (r && Date.now() - r.at < 120000) return r.code;
    if (!want.has(id)) { want.add(id); clearTimeout(wantTimer); wantTimer = setTimeout(fetchWanted, 120); }
    return r ? r.code : undefined;
  }
  async function fetchWanted() {
    const ids = [...want].filter((x) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 200); want = new Set();
    if (!ids.length || typeof sb === "undefined" || !sb) return;
    const { data, error } = await sb.rpc("vip_frames_of", { p_ids: ids });
    if (error) return;
    const now = Date.now();
    ids.forEach((id) => worn.set(id, { code: null, at: now }));
    (data || []).forEach((r) => { if (valid(r.frame)) worn.set(r.id, { code: r.frame, at: now }); });
    saveSeen(); schedule();
  }

  /* ---------- draw a frame around an avatar ---------- */
  function overlay(host, av, code, isLive) {
    let ov = host.querySelector(":scope > .vfx");
    if (!code) { if (ov) { ov.remove(); host.classList.remove("vfs", "vfj", "vfp"); host.style.marginBottom = ""; } return; }
    // ⚡ already there with the same frame: nothing to do (measuring the page on every change made phones slow)
    if (ov && ov.dataset.code === code) { if (ov.dataset.w !== String(av.offsetWidth)) place(ov, av); return; }
    ov?.remove();
    const prof = host.classList.contains("pf2-av"); if (prof) host.classList.add("vfp");   // on a profile the photo and its frame are a little smaller together
    const jewel = isJewel(code), big = prof || av.offsetWidth >= 80;
    host.classList.toggle("vfs", !prof && !host.classList.contains("vf-host"));   // everywhere but the shop's big preview: 20% smaller, the photo together with its frame (the owner's wish, v185)
    host.classList.toggle("vfj", jewel && !big);   // jewel frames are large: a small photo gets a little smaller, so the name beside it stays free
    ov = document.createElement("span"); ov.className = "vfx"; ov.dataset.code = code; ov.setAttribute("aria-hidden", "true");
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.appendChild(ov);
    // every frame — the profile too — is a saved strip of pictures played by the browser (no live 3D drawing any more)
    const m = metaOf(code); ov.dataset.scale = m.scale; ov.dataset.yoff = m.yoff; place(ov, av);
    const put = (url) => { if (ov.isConnected && ov.dataset.code === code) ov.innerHTML = `<i style="background-image:url(${url});width:${NF * 100}%;animation-timing-function:steps(${NF})"></i>`; };
    const quick = readyUrl.get(code);
    if (quick) { put(quick); return; }
    // while the moving frame is being made, show its still picture if we already have it (no empty moment)
    const st = thumbUrl.get(code);
    if (st) ov.innerHTML = still(st);
    if (jewel) return playJewel(ov, code, big);
    sheet(code).then((s) => { readyUrl.set(code, s.url); put(s.url); }).catch(() => ov.remove());
  }
  function place(ov, av) {
    // measure the photo's real place on screen (works whatever the layout, borders or padding of its box)
    const host = ov.parentElement; if (!host) return;
    const ar = av.getBoundingClientRect(), hr = host.getBoundingClientRect(); if (!ar.width) return;
    const sx = host.offsetWidth ? hr.width / host.offsetWidth : 1;      // undo any scale animation on the box
    const w = ar.width / sx, cx = (ar.left + ar.width / 2 - hr.left) / sx - host.clientLeft, cy = (ar.top + ar.height / 2 - hr.top) / sx - host.clientTop;
    ov.dataset.w = String(av.offsetWidth);
    const size = w * (+ov.dataset.scale || 1.75), yo = (+ov.dataset.yoff || 0) * size;
    ov.style.width = ov.style.height = size + "px";
    ov.style.left = (cx - size / 2) + "px";
    ov.style.top = (cy - size / 2 + yo) + "px";
    // 🪪 on a profile the frame reaches far below the photo: the ID and the buttons under it move down, so nothing is hidden
    if (host.classList.contains("pf2-av")) host.style.marginBottom = Math.max(0, Math.round(cy + size / 2 + yo - host.offsetHeight - 12)) + "px";
  }
  let lastSheetId = null;
  function targets() {
    const out = [];
    const meId = typeof me !== "undefined" && me ? me.id : null;
    document.querySelectorAll(".pf2-av").forEach((h) => {
      const inOther = !!h.closest("#pf-body"); const id = inOther ? (typeof pfId !== "undefined" ? pfId : null) : meId;
      const av = h.querySelector(":scope > .av"); if (id && av) out.push([h, av, id, true]);
    });
    // 🎙️ no frames on the people at the mic in a live (the owner's choice): only the "talking now" sign shows there
    document.querySelectorAll(".seat[data-pid] .ring2 > .vfx, .vtile .vfx, .seat[data-hostaway] .vfx").forEach((o) => o.remove());
    document.querySelectorAll(".aud[data-pid]").forEach((h) => {
      const id = h.closest("[data-pid]")?.dataset.pid; const av = h.querySelector(":scope > .av"); if (id && av) out.push([h, av, id]);
    });
    // posts: the author's picture on the feed / full-screen posts, and comment writers
    document.querySelectorAll(".rail-av[data-person], .post-h[data-person], .cm2-av[data-person]").forEach((h) => {
      const av = h.querySelector(":scope > .av"); if (av) out.push([h, av, h.dataset.person]);
    });
    document.querySelectorAll(".profile-head .ring").forEach((h) => { const av = h.querySelector(":scope > .av"); if (lastSheetId && av) out.push([h, av, lastSheetId]); });
    // live room: the host's picture at the top, and the small "LIVE" bubble when the room is minimised
    const room = typeof currentRoom !== "undefined" ? currentRoom : null;
    if (room?.host_id) ["ll-av", "ll-mini"].forEach((x) => { const h = document.getElementById(x); const av = h?.querySelector(":scope > .av"); if (av) out.push([h, av, room.host_id]); });
    return out;
  }
  function decorate() {
    for (const [h, av, id, isLive] of targets()) {
      const code = id === (typeof me !== "undefined" && me ? me.id : "") && myFrame !== undefined ? myFrame : frameOf(id);
      if (code !== undefined) overlay(h, av, code, isLive);
    }
    addSettingsRow();
  }
  // ⚡ at most ~5 times a second, and never for changes inside our own frames (chat messages in a live used to trigger it 60×/s)
  let raf = 0, tmr = 0, lastRun = 0;
  function schedule() {
    if (raf || tmr) return;
    const wait = Math.max(0, 200 - (performance.now() - lastRun));
    tmr = setTimeout(() => { tmr = 0; raf = requestAnimationFrame(() => { raf = 0; lastRun = performance.now(); try { decorate(); } catch (e) { console.warn(e); } }); }, wait);
  }
  new MutationObserver((list) => { for (const m of list) { if (!(m.target.closest && m.target.closest(".vfx"))) { schedule(); return; } } })
    .observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", () => { document.querySelectorAll(".vfx").forEach((o) => (o.dataset.w = "")); schedule(); });
  // remember whose small profile sheet is open
  if (typeof window.openProfile === "function") {
    const orig = window.openProfile;
    window.openProfile = function (id, ...rest) { lastSheetId = id; return orig.call(this, id, ...rest); };
  }

  /* ---------- my own frame + what I own ---------- */
  let myFrame, owned = new Set(), ownedLoaded = false;
  try { const m = localStorage.getItem("vf_mine"); if (m === "" ) myFrame = null; else if (valid(m)) myFrame = m; } catch {}   // known at once from last time
  const saveMine = () => { try { localStorage.setItem("vf_mine", myFrame || ""); } catch {} };
  async function loadMine() {
    if (typeof sb === "undefined" || !sb || typeof me === "undefined" || !me) return;
    const [o, f] = await Promise.all([
      sb.from("vip_frames_owned").select("design"),
      sb.rpc("vip_frames_of", { p_ids: [me.id] }),
    ]);
    if (!o.error) { owned = new Set((o.data || []).map((x) => x.design)); ownedLoaded = true; }
    if (!f.error) { const r = (f.data || [])[0]; myFrame = r && valid(r.frame) ? r.frame : null; worn.set(me.id, { code: myFrame, at: Date.now() }); saveMine(); }
    schedule();
  }

  /* ---------- the row in settings ---------- */
  function addSettingsRow() {
    if (window.Shop) return;   // 🛒 the frames are in the shop now (shop.js), not in Settings
    if (document.getElementById("me-vipframes")) return;
    const anchor = document.getElementById("me-support") || document.getElementById("me-inbox") || document.getElementById("me-id"); if (!anchor) return;
    anchor.insertAdjacentHTML("afterend", `<button type="button" id="me-vipframes">👑 ${esc(t("vf_row"))}<span class="chev">›</span></button>`);
    document.getElementById("me-vipframes").addEventListener("click", openShop);
  }

  /* ---------- 🛒 the shop ---------- */
  async function openShop() {
    document.getElementById("vf-shop")?.remove();
    if (!ownedLoaded) loadMine();
    const first = () => (JEWELS.find((d) => !d.off) || JEWELS[0]).id + ":0", tag = (n) => (n ? "🪙 " + n.toLocaleString("en-US") : L3("بەخۆڕایی", "Free", "مجاني"));
    window.CoinPrices?.load();
    let pick = (myFrame && byId(myFrame.split(":")[0])) ? myFrame : first(), coins = null;
    const card = (d) => `<button type="button" class="vf-card" data-d="${d.id}" aria-label="${esc(d.jewel ? L3(d.ckb, d.en, d.ar) : "VIP " + (d.lv || ""))}">
      <span class="vf-logo"></span><small class="vf-price"></small>${owned.has(d.id) ? `<span class="vf-own">✓</span>` : ""}</button>`;
    const prices = () => el.querySelectorAll(".vf-card").forEach((b) => { const id = b.dataset.d; b.querySelector(".vf-price").textContent = owned.has(id) ? L3("✓ هی تۆیە", "✓ Yours", "✓ لك") : tag(byId(id).price); });
    const part = (title, list) => !list.length ? "" : `<h3>${esc(title)}</h3><div class="vf-grid">${list.map(card).join("")}</div>`;
    const el = document.createElement("div"); el.id = "vf-shop";
    el.innerHTML = `<div class="vf-back"></div><div class="vf-panel" role="dialog" aria-label="${esc(t("vf_title"))}">
      <div class="vf-grab"></div>
      <h2>${esc(t("vf_title"))} <span id="vf-coins"></span></h2>
      ${window.TalkBg ? `<div class="vf-seg"><button type="button" class="on" data-p="frames">👑 ${esc(L3("چوارچێوە", "Frames", "الإطارات"))}</button><button type="button" data-p="talk">🎙️ ${esc(L3("باکگراوندی قسەکردن", "Talking backgrounds", "خلفيات التحدث"))}</button></div>` : ""}
      <div class="vf-page" data-page="frames">
      <div class="vf-stage"><span class="vf-host">${avHtml(profile?.name, profile?.avatar_url, "lg")}</span></div>
      <b class="vf-name"></b>
      <div class="vf-acts"></div>
      <div class="vf-colbox"><h3>${esc(t("vf_colours"))}</h3><div class="vf-cols"></div></div>
      ${part(L3("💀 ترسناک", "💀 Scary", "💀 مخيفة"), JEWELS.slice(0, 2).filter((d) => !d.off))}
      ${part(L3("🦁 ئاژەڵەکان", "🦁 Animals", "🦁 الحيوانات"), JEWELS.slice(2, 12).filter((d) => !d.off))}
      ${part(L3("💎 گەوهەرەکان", "💎 Jewels", "💎 الجواهر"), JEWELS.slice(12).filter((d) => !d.off))}
      <div class="vf-colbox vf-old" hidden></div></div>
      <div class="vf-page" data-page="talk" hidden></div></div>`;
    document.body.appendChild(el);
    el.querySelector(".vf-seg")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]"); if (!b) return;
      el.querySelectorAll(".vf-seg button").forEach((x) => x.classList.toggle("on", x === b));
      el.querySelectorAll(".vf-page").forEach((p) => { p.hidden = p.dataset.page !== b.dataset.p; });
      const talk = el.querySelector('[data-page="talk"]');
      if (b.dataset.p === "talk") window.TalkBg.render(talk, (n) => { coins = n; showCoins(); draw(); }); else talk.innerHTML = "";
    });
    const close = () => el.remove();
    el.querySelector(".vf-back").addEventListener("click", close);
    const stageHost = el.querySelector(".vf-host"), stageAv = stageHost.querySelector(".av");

    // the 14 old frames are not sold any more (the owner's choice); a person who bought one still finds it here
    function oldOnes() {
      const box = el.querySelector(".vf-old"), list = [...DESIGNS, ...JEWELS.filter((d) => d.off)].filter((d) => owned.has(d.id) && !el.querySelector(`.vf-card[data-d="${d.id}"]`)); if (!list.length || box.firstElementChild) return;
      box.innerHTML = part(L3("👑 چوارچێوە کۆنەکانی خۆت", "👑 Your older frames", "👑 إطاراتك القديمة"), list); box.hidden = false; fillGallery(box);
    }
    function fillGallery(root) {
      const load = (b) => { const d = byId(b.dataset.d); thumb(d.id + ":" + d.def, () => b.isConnected).then((u) => { b.querySelector(".vf-logo").innerHTML = still(u); b.classList.add("ready"); }).catch(() => {}); };
      // ⚡ a card gets its picture when it comes near the screen, not all at once
      const io = window.IntersectionObserver ? new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); load(x.target); } }), { rootMargin: "120px" }) : null;
      root.querySelectorAll(".vf-card").forEach((b) => {
        const d = byId(b.dataset.d);
        if (io) io.observe(b); else load(b);
        b.addEventListener("click", () => { pick = d.id + ":" + d.def; draw(true); el.querySelector(".vf-stage").scrollIntoView({ block: "center", behavior: "smooth" }); });
      });
    }

    function draw(pop) {
      const [d, c] = pick.split(":"), info = byId(d), have = owned.has(d), wearing = myFrame === pick;
      overlay(stageHost, stageAv, pick, true);
      el.querySelectorAll(".vf-card").forEach((b) => b.classList.toggle("on", b.dataset.d === d)); prices();
      const cols = el.querySelector(".vf-cols");
      el.querySelector(".vf-name").textContent = info.jewel ? L3(info.ckb, info.en, info.ar) : "";
      el.querySelector(".vf-colbox").hidden = !!info.jewel;   // a jewel frame has one colour of its own
      cols.classList.toggle("pop", !!pop);
      cols.innerHTML = info.jewel ? "" : COLOURS.map((hex, i) => `<button type="button" class="vf-col ${String(i) === c ? "on" : ""}" data-c="${i}" style="--g:${hex};--i:${i}" aria-label="${i + 1}"><span class="vf-logo"></span></button>`).join("");
      cols.querySelectorAll(".vf-col").forEach((b) => {
        thumb(d + ":" + b.dataset.c, () => cols.isConnected && pick.startsWith(d + ":")).then((u) => { const l = b.querySelector(".vf-logo"); if (l) { l.innerHTML = still(u); b.classList.add("ready"); } }).catch(() => {});
        b.addEventListener("click", () => { pick = d + ":" + b.dataset.c; draw(false); });
      });
      const acts = el.querySelector(".vf-acts");
      acts.innerHTML = have
        ? `<button type="button" class="vf-btn" ${wearing ? "disabled" : ""}>${esc(wearing ? t("vf_wearing") : t("vf_wear"))}</button>${myFrame ? `<button type="button" class="vf-btn ghost" data-off="1">${esc(t("vf_off"))}</button>` : ""}`
        : `<button type="button" class="vf-btn" ${coins != null && coins < info.price ? "disabled" : ""}>${esc(coins != null && coins < info.price ? t("vf_noCoins") : info.price ? t("vf_buy", { n: info.price.toLocaleString("en-US") }) : t("cx_get"))}</button>`;
      acts.querySelector(".vf-btn:not([data-off])").addEventListener("click", (e) => (have ? wear(pick, e.currentTarget) : buy(d, e.currentTarget)));
      acts.querySelector("[data-off]")?.addEventListener("click", (e) => wear(null, e.currentTarget));
    }
    async function buy(d, btn) {
      btn.disabled = true;
      const args = { p_design: d }, { data, error } = await sb.rpc("buy_vip_frame", window.CoinPrices?.seen(args, byId(d).price) || args);
      const r = Array.isArray(data) ? data[0] : null;
      if (error || !r) { btn.disabled = false; return toast(t("error") + (error?.message || "")); }
      if (r.o_coins != null) { coins = Number(r.o_coins); showCoins(); }
      if (await window.CoinPrices?.moved(r.o_status)) return draw();
      if (r.o_status === "no_coins") { draw(); return toast(t("vf_noCoins")); }
      if (r.o_status !== "ok" && r.o_status !== "owned") { draw(); return toast(t("error") + r.o_status); }
      owned.add(d); if (typeof W !== "undefined" && W.wallet) W.wallet.coins = coins;
      el.querySelector(`.vf-card[data-d="${d}"]`)?.insertAdjacentHTML("beforeend", `<span class="vf-own">✓</span>`);
      toast(byId(d).jewel ? L3("✓ چوارچێوەکە هی تۆیە", "✓ The frame is yours", "✓ الإطار لك") : t("vf_bought"));
      draw(); await wear(pick, null);
    }
    async function wear(code, btn) {
      if (btn) btn.disabled = true;
      const { data, error } = await sb.rpc("set_vip_frame", { p_frame: code || "" });
      if (error || (data !== "ok" && data !== "off")) { if (btn) btn.disabled = false; return toast(t("error") + (error?.message || data || "")); }
      myFrame = code || null; worn.set(me.id, { code: myFrame, at: Date.now() }); saveMine();
      toast(code ? t("vf_worn") : t("vf_removed"));
      draw(); schedule();
    }
    function showCoins() { const c = el.querySelector("#vf-coins"); if (c) c.textContent = coins == null ? "" : "🪙 " + Number(coins).toLocaleString("en-US"); }
    // 🛍️ the owner changed a price or hid something while this page is open
    const again = () => {
      if (!el.isConnected) return document.removeEventListener("coin-prices", again);
      el.querySelectorAll(".vf-card").forEach((b) => { const d = byId(b.dataset.d); b.style.display = d.off && !owned.has(d.id) ? "none" : ""; });
      const d = byId(pick.split(":")[0]); if (d.off && !owned.has(d.id)) pick = first();
      draw();
    };
    document.addEventListener("coin-prices", again);
    draw(true); fillGallery(el); oldOnes();   // the big preview and its colours are drawn first, then the gallery
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; coins = w ? Number(w.coins || 0) : null; } catch {}
    if (!ownedLoaded) await loadMine();
    if (document.body.contains(el)) { oldOnes(); showCoins(); draw(); el.querySelectorAll(".vf-card").forEach((b) => { if (owned.has(b.dataset.d) && !b.querySelector(".vf-own")) b.insertAdjacentHTML("beforeend", `<span class="vf-own">✓</span>`); }); }
  }

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
.vfx{position:absolute;pointer-events:none;overflow:hidden;z-index:3}
.pf2-idline{position:relative;z-index:4}
.vf-still{position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat}
.vfx .vf-still+canvas{background:none}
.vfx canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.vfx i,.vf-logo i{position:absolute;inset:0 auto 0 0;height:100%;background-size:100% 100%;background-repeat:no-repeat;animation:vfxplay 2s infinite}
@keyframes vfxplay{to{transform:translateX(-100%)}}
.ring2,.pf2-av,.profile-head .ring,.aud,.seat,.rail-av,.post-h,.cm2-av{overflow:visible!important}
#vf-shop{position:fixed;inset:0;z-index:300}
#vf-shop .vf-back{position:absolute;inset:0;background:rgba(0,0,0,.55)}
#vf-shop .vf-panel{position:absolute;inset:auto 0 0;max-width:560px;margin:0 auto;max-height:92%;overflow-y:auto;background:radial-gradient(120% 50% at 50% 0%,#2a1f0a,#0b0a08 60%);color:#f6efe0;
  border-radius:26px 26px 0 0;border-top:1px solid rgba(245,201,90,.45);padding:10px 16px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;animation:vfup .28s ease-out}
@keyframes vfup{from{transform:translateY(100%)}}
.vf-grab{width:44px;height:5px;border-radius:9px;background:#4a3a1a;margin:0 auto}
.vf-panel h2{margin:0;font-size:16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;color:#f5d98a}
.vf-panel h2 span{font-size:13px;color:#ffb23f}
.vf-panel h3{margin:4px 0 0;font-size:14px;font-weight:800;color:#f5d98a}
.vfs > .av{transform:scale(.8)}
.vfj > .av{transform:scale(.672)}
.pf2-av.vfp{width:62px;height:62px}
.post-h.vfj > .av,.cm2-av.vfj > .av{transform:scale(.544)}
.vf-page{display:flex;flex-direction:column;gap:12px}
.vf-page[hidden],.vf-colbox[hidden]{display:none}
.vf-colbox{display:grid;gap:12px}
.vf-name{text-align:center;font-size:17px;font-weight:900;color:#f5d98a}
.vf-name:empty{display:none}
.vf-stage{display:grid;place-items:center;padding:94px 0 76px;background:radial-gradient(circle at 50% 50%,#3a1420,#12060b 72%);border-radius:20px;overflow:hidden;flex:none}
.vf-host{position:relative;display:grid;place-items:center;width:104px;height:104px}
.vf-host .av.lg{width:104px!important;height:104px!important;margin:0!important;font-size:40px}
.vf-acts{display:flex;gap:8px}
.vf-btn{flex:1;border:0;border-radius:16px;height:48px;font:inherit;font-weight:900;font-size:15px;cursor:pointer;color:#2a1a00;background:linear-gradient(135deg,#fff7d1,#f7d675 28%,#b8801f 52%,#ffe8a0 74%,#8c5b12)}
.vf-btn.ghost{flex:0 0 auto;padding:0 14px;background:#1d1a12;color:#f6efe0;border:1px solid #3a2e14}
.vf-btn:disabled{opacity:.55;cursor:default}
.vf-cols{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.vf-col,.vf-card{position:relative;aspect-ratio:1;border-radius:14px;border:1px solid #2e2616;background:#000;padding:0;cursor:pointer;overflow:hidden}
.vf-col{box-shadow:0 0 12px color-mix(in srgb,var(--g) 45%,transparent)}
.vf-col.on,.vf-card.on{border-color:#f5c95a;box-shadow:0 0 0 1.5px #f5c95a,0 0 18px rgba(245,201,90,.35)}
.vf-cols.pop .vf-col{animation:vfpop .5s cubic-bezier(.2,1.6,.4,1) both;animation-delay:calc(var(--i)*50ms)}
@keyframes vfpop{from{opacity:0;transform:scale(.3)}}
.vf-logo{position:absolute;inset:4px;overflow:hidden;border-radius:10px}
.vf-card{aspect-ratio:auto;display:block;padding:0 0 9px;color:inherit;font:inherit}
.vf-card .vf-logo{position:relative;inset:auto;display:block;width:100%;aspect-ratio:1}
.vf-price{display:block;text-align:center;font-size:13px;line-height:1.3;font-weight:900;color:#ffb23f}
.vf-nest{position:fixed;left:0;bottom:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1}
.vf-nest video{position:absolute;width:2px;height:2px}
.vf-col:not(.ready)::after,.vf-card:not(.ready)::after{content:"";position:absolute;inset:38%;border-radius:50%;border:2px solid #3a2e14;border-top-color:#f5c95a;animation:vfspin .9s linear infinite}
@keyframes vfspin{to{transform:rotate(360deg)}}
.vf-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.vf-own{position:absolute;top:6px;inset-inline-end:6px;width:20px;height:20px;border-radius:50%;background:#f5c95a;color:#2a1a00;font-size:12px;font-weight:900;display:grid;place-items:center}
#me-vipframes{color:inherit}
@media (prefers-reduced-motion:reduce){.vfx i,.vf-logo i{animation:none}}`;
  document.head.appendChild(css);

  // start once signed in
  let tries = 0;
  (function wait() {
    if (typeof me !== "undefined" && me && typeof sb !== "undefined" && sb) {
      loadMine(); schedule();
      // ⚡ the 3D engine is NOT loaded at start any more. Only my own frame is prepared once (quietly, when the phone is idle);
      // after that it comes from the phone's storage, so the engine is needed only for a frame never seen before.
      const warm = () => { if (isJewel(myFrame)) file(videoName(myFrame, true)).catch(() => {}); else if (myFrame) sheet(myFrame).then((s) => readyUrl.set(myFrame, s.url)).catch(() => {}); };
      setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(warm, { timeout: 4000 }) : warm()), 1500);
    } else if (tries++ < 120) setTimeout(wait, 1000);
  })();

  window.VipFrames = { openShop, refresh: () => { worn.clear(); loadMine(); }, paintNow: () => { try { decorate(); } catch {} } };
})();
