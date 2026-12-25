/* =====================================================================
   🪪 ID backgrounds — 50 slim moving tags behind a person's ID on the profile.
   Buy one with coins (rpc buy_id_tag, update-73) → it is yours; wear any of your own (rpc set_id_tag).
   ⚡ Light on purpose: the drawing files (id-tags-draw.js, id-tags-more.js) are loaded only when a tag must be seen;
   one shared loop draws only what is on the screen; the small shop cards are still pictures, made one by one.
   Uses globals from app.js: sb, me, esc, t, toast, loadWallet, W
   ===================================================================== */
(() => {
  const L3 = (ckb, en, ar) => { const l = typeof lang !== "undefined" ? lang : document.documentElement.lang; return l === "ar" ? ar : l === "ckb" || !l ? ckb : en; };
  const PRICE = 1999;
  // the order is the order of the drawings: t1 … t50 (never change it, people own these names)
  const TAGS = [
    ["پەپوولەی ناسک", "Gentle butterfly", "فراشة رقيقة"], ["ڕووناکی زێڕین", "Golden light", "ضوء ذهبي"], ["لقی گوڵ", "Rose branch", "غصن الورد"], ["ئاوریشم", "Silk", "الحرير"], ["مانگ و ئەستێرە", "Moon and stars", "القمر والنجوم"],
    ["ئاوی ڕوون", "Clear water", "ماء صافٍ"], ["گوڵی ساکورا", "Sakura", "زهرة الساكورا"], ["ملوانکەی مرواری", "Pearl necklace", "عقد اللؤلؤ"], ["گوڵەئەستێرەی شەو", "Fireflies", "يراعات الليل"], ["دانەی بەفر", "Snowflake", "ندفة ثلج"],
    ["پەڕی نەرم", "Soft feather", "ريشة ناعمة"], ["شەفەقی ڕەنگین", "Aurora", "الشفق الملون"], ["دڵی زێڕین", "Golden heart", "قلب ذهبي"], ["باڵی سپی", "White wings", "أجنحة بيضاء"], ["ماسی کۆی", "Koi fish", "سمك الكوي"],
    ["گڕی باریک", "Fine flame", "لهب رقيق"], ["هەورەبرووسکە", "Lightning", "البرق"], ["باران", "Rain", "المطر"], ["گوڵەبەڕۆژە", "Sunflower", "دوار الشمس"], ["باخچەی لالە", "Tulip garden", "حديقة التوليب"],
    ["ئەڵماسی باریک", "Fine diamond", "ألماس رقيق"], ["گەڵای پاییز", "Autumn leaves", "أوراق الخريف"], ["بامبۆ", "Bamboo", "الخيزران"], ["لاڤەندەر", "Lavender", "الخزامى"], ["چەرخی کاتژمێر", "Clockwork", "تروس الساعة"],
    ["ئاوازی مۆسیقا", "Music", "لحن الموسيقى"], ["فڕۆکەی کاغەز", "Paper plane", "طائرة ورقية"], ["بەلەمی ئێوارە", "Evening boat", "قارب المساء"], ["گڵۆپی ڕازاوە", "Fairy lights", "أضواء الزينة"], ["فانۆسی سوور", "Red lanterns", "فوانيس حمراء"],
    ["ئاگربازی", "Fireworks", "الألعاب النارية"], ["تیشکی هەتاو", "Sun rays", "أشعة الشمس"], ["گەلاکسی", "Galaxy", "المجرة"], ["هەسارە", "Planet", "الكوكب"], ["نەخشی ئەندازەیی", "Geometric pattern", "نقش هندسي"],
    ["تاجی باریک", "Fine crown", "تاج رقيق"], ["زنجیری زێڕ", "Gold chain", "سلسلة ذهبية"], ["پاپیۆنی ئاوریشم", "Silk bow", "ربطة حرير"], ["بڵقی سابوون", "Soap bubbles", "فقاعات الصابون"], ["مەڕمەڕی زێڕین", "Golden marble", "رخام ذهبي"],
    ["کۆچی باڵندە", "Bird migration", "هجرة الطيور"], ["هەنگوین", "Honey", "العسل"], ["گوڵی لۆتس", "Lotus", "زهرة اللوتس"], ["عەرووسی دەریا", "Jellyfish", "قنديل البحر"], ["شۆڕەبی", "Willow", "الصفصاف"],
    ["تۆزی زێڕین", "Gold dust", "غبار الذهب"], ["کەوانەی ڕەنگین", "Rainbow", "قوس قزح"], ["قەڵەمی خۆشنووسی", "Calligraphy pen", "قلم الخط"], ["قازی سپی", "White swan", "البجعة البيضاء"], ["گوڵی با", "Dandelion", "الهندباء"],
  ].map((n, i) => ({ id: "t" + (i + 1), i, n }));
  const byId = (id) => TAGS.find((x) => x.id === id) || null;
  const name = (x) => L3(...x.n);

  /* ---------- the drawing files and their letters (loaded once, on demand) ---------- */
  let enginePromise = null;
  const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.appendChild(s); });
  const fonts = () => new Promise((ok) => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Marcellus&family=Quicksand:wght@700&display=swap";
    l.onload = () => Promise.all(["700 20px Cinzel", "400 20px Marcellus", "700 20px Quicksand"].map((f) => document.fonts.load(f, "ID0123456789").catch(() => {}))).then(ok); l.onerror = ok;
    document.head.appendChild(l); setTimeout(ok, 1500);   // weak internet: drawn with the phone's own letters meanwhile
  });
  function engine() {
    if (!enginePromise) enginePromise = Promise.all([window.Fine ? null : script("id-tags-draw.js").then(() => script("id-tags-more.js")), fonts()]).then(() => window.Fine)
      .catch((e) => { enginePromise = null; delete window.Fine; throw e; });
    return enginePromise;
  }
  const paint = (cv, tag, sec, text) => window.Fine.draw(cv, window.Fine.TAGS[tag.i], sec, text);

  /* ---------- one loop for every moving tag ---------- */
  const live = new Set(); let raf = 0, last = 0, cost = 0, gap = 32, sharp = 3;
  const calm = window.matchMedia ? matchMedia("(prefers-reduced-motion:reduce)") : { matches: false };
  const io = window.IntersectionObserver ? new IntersectionObserver((l) => l.forEach((e) => { if (e.target._tag) e.target._tag.seen = e.isIntersecting; })) : null;
  function fit(s) { const w = Math.round((s.cv.clientWidth || 270) * Math.min(sharp, window.devicePixelRatio || 1)), h = Math.round(w * .3); if (s.cv.width !== w) { s.cv.width = w; s.cv.height = h; } }
  function loop(now) {
    raf = 0;
    if (now - last >= gap) {   // ~30 pictures a second
      last = now;
      for (const s of [...live]) {
        if (!s.cv.isConnected) { live.delete(s); io?.unobserve(s.cv); continue; }
        if (!s.seen || !window.Fine) continue;
        const a = performance.now(); fit(s);
        try { paint(s.cv, s.tag, now / 1000 + 20, s.text); } catch (e) { console.warn(e); live.delete(s); continue; }
        // ⚡ a slow phone: a little less sharp first, then fewer pictures a second — the page itself never waits
        cost = cost * .9 + (performance.now() - a) * .1;
        if (cost > 9) { if (sharp > 2) { sharp = 2; cost = 0; } else if (gap < 60) { gap = 60; cost = 0; } }
      }
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  /* put a tag into an element; it moves while it is on the screen */
  async function render(el, id, text) {
    const tag = byId(id), key = id + "|" + text; if (!tag) return false;
    if (el.dataset.idt === key && el.querySelector("canvas.idt")) return true;
    el.dataset.idt = key;
    await engine();
    if (el.dataset.idt !== key) return true;   // a newer one took this place
    let cv = el.querySelector("canvas.idt");
    if (!cv) { el.textContent = ""; cv = document.createElement("canvas"); cv.className = "idt"; cv.setAttribute("role", "img"); el.appendChild(cv); }
    cv.setAttribute("aria-label", "ID " + text);
    if (cv._tag) live.delete(cv._tag);
    const s = (cv._tag = { cv, tag, text, seen: true });
    fit(s); paint(cv, tag, 23.4, text);
    if (!calm.matches) { live.add(s); io?.unobserve(cv); io?.observe(cv); if (!raf) raf = requestAnimationFrame(loop); }
    return true;
  }
  function clear(el) { const cv = el.querySelector("canvas.idt"); if (cv?._tag) live.delete(cv._tag); delete el.dataset.idt; }

  /* ---------- mine ---------- */
  let mine, owned = new Set(), loaded = false;
  async function loadMine() {
    if (typeof sb === "undefined" || !sb || typeof me === "undefined" || !me) return;
    const [o, w] = await Promise.all([sb.from("id_tags_owned").select("tag"), sb.rpc("id_tag_of", { p_user: me.id })]);
    if (!o.error) { owned = new Set((o.data || []).map((x) => x.tag)); loaded = true; }
    if (!w.error) mine = byId(w.data)?.id || null;
  }

  /* ---------- 🛒 the shop page (shown inside the "VIP ID" tab, people-search.js) ---------- */
  const coin = (n) => "🪙 " + Number(n).toLocaleString("en-US");
  async function renderShop(box, myId) {
    let pick = mine || TAGS[1].id, coins = null; const num = String(myId || "8888");
    box.innerHTML = `<div class="idt-stage"><div class="idt-big"></div><b class="idt-name"></b></div>
      <div class="vf-acts"></div>
      <div class="idt-grid">${TAGS.map((x) => `<button type="button" class="idt-card" data-g="${x.id}"><canvas width="480" height="144" aria-hidden="true"></canvas><b>${esc(name(x))}</b><small></small></button>`).join("")}</div>
      <p class="vf-hint">${esc(L3("یەک جار بیکڕە، بۆ هەمیشە هی تۆیە. لە پشت ID ـەکەت لە پرۆفایلەکەت دەردەکەوێت و هەمووان دەیبینن. هەر کاتێک ویستت دەتوانیت بیگۆڕیت یان لایبەریت.", "Buy it once and it is yours. It shows behind your ID on your profile and everyone sees it. Change it or take it off whenever you like.", "اشترها مرة واحدة وتبقى لك. تظهر خلف معرّفك في ملفك ويراها الجميع. يمكنك تغييرها أو إزالتها متى شئت."))}</p>`;
    const cards = [...box.querySelectorAll(".idt-card")], big = box.querySelector(".idt-big");
    cards.forEach((c) => c.addEventListener("click", () => { pick = c.dataset.g; draw(); box.querySelector(".idt-stage").scrollIntoView({ block: "center", behavior: "smooth" }); }));
    // ⚡ a card gets its picture when it comes near the screen, one by one with a rest between them
    const queue = []; let busy = false;
    const next = () => {
      const c = queue.shift(); if (!c || !box.isConnected) { busy = false; return; }
      busy = true; try { paint(c.querySelector("canvas"), byId(c.dataset.g), 23.4, num); } catch (e) { console.warn(e); }
      setTimeout(next, 24);
    };
    const ask = (c) => { queue.push(c); if (!busy) next(); };
    engine().then(() => {
      if (!box.isConnected) return;
      if (!window.IntersectionObserver) return cards.forEach(ask);
      const near = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); ask(e.target); } }), { rootMargin: "200px" });
      cards.forEach((c) => near.observe(c));
    }).catch(() => { big.textContent = L3("ئینتەرنێت لاوازە، دووبارە بیکەرەوە", "Weak internet, please open it again", "الإنترنت ضعيف، افتحها مرة أخرى"); });
    function draw() {
      const x = byId(pick), have = owned.has(pick), on = mine === pick, poor = coins != null && coins < PRICE;
      render(big, pick, num).catch(() => {});
      box.querySelector(".idt-name").textContent = name(x);
      cards.forEach((c) => { const id = c.dataset.g; c.classList.toggle("on", id === pick); c.querySelector("small").textContent = mine === id ? L3("✓ بەکاردێت", "✓ In use", "✓ مستخدمة") : owned.has(id) ? L3("✓ هی تۆیە", "✓ Yours", "✓ لك") : coin(PRICE); });
      const acts = box.querySelector(".vf-acts");
      acts.innerHTML = (have
        ? `<button type="button" class="vf-btn" data-go="1" ${on ? "disabled" : ""}>${esc(on ? L3("✓ ئێستا بەکاردێت", "✓ In use now", "✓ مستخدمة الآن") : L3("✓ بەکاری بهێنە", "✓ Use this", "✓ استخدمها"))}</button>`
        : `<button type="button" class="vf-btn" data-go="1" ${poor ? "disabled" : ""}>${esc(poor ? L3("🪙 کۆینت بەس نییە", "🪙 Not enough coins", "🪙 لا تكفي العملات") : L3("کڕین بە ", "Buy for ", "شراء بـ ") + coin(PRICE))}</button>`)
        + (mine ? `<button type="button" class="vf-btn ghost" data-off="1">${esc(L3("لابردن", "Take off", "إزالة"))}</button>` : "");
      acts.querySelector("[data-go]").addEventListener("click", (e) => (have ? wear(pick, e.currentTarget) : buy(pick, e.currentTarget)));
      acts.querySelector("[data-off]")?.addEventListener("click", (e) => wear(null, e.currentTarget));
    }
    async function buy(id, btn) {
      btn.disabled = true;
      const { data, error } = await sb.rpc("buy_id_tag", { p_tag: id }), r = Array.isArray(data) ? data[0] : null;
      if (error || !r) { btn.disabled = false; return toast(t("error") + (error?.message || "")); }
      if (r.o_coins != null) { coins = Number(r.o_coins); if (typeof W !== "undefined" && W.wallet) W.wallet.coins = coins; const b = document.querySelector("#lt-shop .sh-bal b"); if (b) b.textContent = coins.toLocaleString("en-US"); }
      if (r.o_status === "no_coins") { draw(); return toast(L3("🪙 کۆینت بەس نییە", "🪙 Not enough coins", "🪙 لا تكفي العملات")); }
      if (r.o_status !== "ok" && r.o_status !== "owned") { draw(); return toast(t("error") + r.o_status); }
      owned.add(id); await wear(id);
    }
    async function wear(id, btn) {
      if (btn) btn.disabled = true;
      const { data, error } = await sb.rpc("set_id_tag", { p_tag: id || "" });
      if (error || (data !== "ok" && data !== "off")) { if (box.isConnected) draw(); return toast(t("error") + (error?.message || data || "")); }
      mine = id || null; if (box.isConnected) draw();
      window.PeopleSearch?.tagChanged?.(mine);
      toast(id ? L3("🪪 ئێستا لە پشت ID ـەکەتە", "🪪 It is behind your ID now", "🪪 أصبحت خلف معرّفك") : L3("باکگراوندەکە لابرا", "Background taken off", "تمت إزالة الخلفية"));
    }
    draw();
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; coins = w ? Number(w.coins || 0) : null; } catch {}
    if (!loaded) { const before = pick; await loadMine(); if (mine && before === TAGS[1].id && pick === before) pick = mine; }
    if (box.isConnected) draw();
  }

  const css = document.createElement("style");
  css.textContent = `
canvas.idt,.idt-card canvas{background:none!important;border-radius:0}
.idt{display:block;width:100%;aspect-ratio:10/3;height:auto}
.pf2-idline.idtag{display:block;width:270px;max-width:84vw;margin:-6px auto -8px;padding:0;line-height:0;background:none;border:0}
.pf2-idline.idtag::after{content:none}
.idt-stage{display:grid;justify-items:center;gap:6px;padding:22px 0 14px;border-radius:20px;background:linear-gradient(160deg,#4a3d5c,#2b2238 70%);overflow:hidden}
.idt-big{width:min(300px,86%);aspect-ratio:10/3;font-size:13px;color:#f6efe0;text-align:center}
.idt-name{font-size:17px;font-weight:900;color:#f5d98a}
.idt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.idt-card{display:grid;gap:3px;justify-items:center;padding:10px 4px;border-radius:18px;border:1px solid #4a3d5c;background:linear-gradient(160deg,#40344f,#261e32);color:#f6efe0;font:inherit;cursor:pointer}
.idt-card canvas{width:100%;aspect-ratio:10/3;height:auto;display:block}
.idt-card b{font-size:14px}.idt-card small{font-size:12px;color:#ffb23f;font-weight:800}
.idt-card.on{border-color:#f5c95a;box-shadow:0 0 0 1.5px #f5c95a}`;
  document.head.appendChild(css);

  window.IdTags = { TAGS, PRICE, has: (id) => !!byId(id), ready: engine, render, clear, renderShop };
})();
