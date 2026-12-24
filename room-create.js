/* =====================================================================
   ✨ The "New room" page (same as the approved demo): you stand in your room while you make it.
   The scene, the name and the seats are the top half; the choices are below; one gold button opens the room.
   It only draws the page: the real form (#create-form in index.html) and its rules stay in app.js. The choices are
   written into that form and it is submitted, so if this file ever fails, the old form is still there and works.
   Uses globals: t, esc, toast, avHtml, profile, LANGS, LEVEL_CODES, RoomLooks (room-looks.js), openSheet, closeSheet, goMain
   ===================================================================== */
(() => {
  const L = window.RoomLooks, scr = document.getElementById("screen-create"), form = document.getElementById("create-form");
  if (!L || !scr || !form) return;
  const W = {
    en: { rc_name: "Name your room", rc_scene: "Room scene", rc_speak: "Language", rc_people: "people", rc_go: "Open the room", rc_plan: "Set the time", rc_buy: "Buy {name} for", rc_done: "Done",
      rc_needName: "First give your room a name", rc_who: "Who can join", rc_count: "People", rc_upto: "Up to {n}", rc_i1: "Chat in {lang}", rc_i2: "Learn new words", rc_i3: "Let's get to know each other",
      rc_all: "Everyone", rc_allD: "Anyone can come in", rc_link: "Link only", rc_linkD: "The room opens only with the link you send", rc_pw: "Password", rc_pwD: "Everyone sees it, but enters with a secret number",
      rc_nowD: "You go in and start talking right away", rc_laterD: "Pick a day and a time", rc_today: "Today", rc_tom: "Tomorrow", rc_day: "Day" },
    ckb: { rc_name: "ناوی ژوورەکەت بنووسە", rc_scene: "دیمەنی ژوور", rc_speak: "زمانی قسەکردن", rc_people: "کەس", rc_go: "ژوورەکە بکەرەوە", rc_plan: "کاتەکەی دابنێ", rc_buy: "کڕینی {name} بە", rc_done: "تەواو",
      rc_needName: "سەرەتا ناوێک بۆ ژوورەکەت بنووسە", rc_who: "کێ بێتە ژوورەوە", rc_count: "ژمارەی کەس", rc_upto: "تا {n}", rc_i1: "گفتوگۆ بە {lang}", rc_i2: "وشەی نوێ فێر ببین", rc_i3: "با یەکتر بناسین",
      rc_all: "هەمووان", rc_allD: "هەر کەسێک دەتوانێت بێتە ژوورەوە", rc_link: "تەنها بە لینک", rc_linkD: "ژوورەکە تەنها بەو لینکە دەکرێتەوە کە تۆ دەینێریت", rc_pw: "وشەی نهێنی", rc_pwD: "هەموو کەس دەیبینێت، بەڵام بە ژمارەی نهێنی دێتە ژوورەوە",
      rc_nowD: "یەکسەر دەچیتە ژوورەوە و دەست دەکەیت بە قسە", rc_laterD: "ڕۆژ و کاتێک هەڵبژێرە", rc_today: "ئەمڕۆ", rc_tom: "سبەی", rc_day: "ڕۆژ" },
    ar: { rc_name: "اكتب اسم غرفتك", rc_scene: "مشهد الغرفة", rc_speak: "لغة الحديث", rc_people: "شخص", rc_go: "افتح الغرفة", rc_plan: "حدّد الموعد", rc_buy: "شراء {name} بـ", rc_done: "تم",
      rc_needName: "اكتب اسماً لغرفتك أولاً", rc_who: "من يدخل", rc_count: "العدد", rc_upto: "حتى {n}", rc_i1: "محادثة بـ{lang}", rc_i2: "نتعلم كلمات جديدة", rc_i3: "لنتعارف",
      rc_all: "الجميع", rc_allD: "يمكن لأي شخص الدخول", rc_link: "بالرابط فقط", rc_linkD: "تُفتح الغرفة فقط بالرابط الذي ترسله", rc_pw: "كلمة سر", rc_pwD: "يراها الجميع لكن الدخول برقم سري",
      rc_nowD: "تدخل وتبدأ الحديث فوراً", rc_laterD: "اختر يوماً ووقتاً", rc_today: "اليوم", rc_tom: "غداً", rc_day: "اليوم" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  // each language is shown by its own letters
  const GLYPH = { en: "Aa", ar: "ع", es: "Ññ", fr: "Çç", de: "Ää", tr: "Ğğ", fa: "پ", ckb: "کو", kmr: "Êê", it: "Èè", pt: "Ãã", ru: "Жж", zh: "文", ja: "あ", ko: "한", hi: "अ", nl: "Nl", sv: "Åå" };
  const CKB = { en: "ئینگلیزی", ckb: "کوردی", kmr: "کورمانجی", ar: "عەرەبی", tr: "تورکی", fa: "فارسی", de: "ئەڵمانی", fr: "فەڕەنسی", es: "ئیسپانی", it: "ئیتاڵی", pt: "پورتوگالی", ru: "ڕووسی", zh: "چینی", ja: "ژاپۆنی", ko: "کۆری", hi: "هیندی", nl: "هۆڵەندی", sv: "سویدی" };
  const CKB_DAYS = ["یەکشەممە", "دووشەممە", "سێشەممە", "چوارشەممە", "پێنجشەممە", "هەینی", "شەممە"];
  const own = (k) => (LANGS[k] || k).replace(/^\S+\s/, "");   // "🇬🇧 English" → "English"
  const langName = (k) => { if (uiLang === "ckb") return CKB[k] || own(k); try { return new Intl.DisplayNames([uiLang], { type: "language" }).of(k === "kmr" ? "ku" : k) || own(k); } catch { return own(k); } };
  const plain = (s) => String(s).replace(/^[^\p{L}\p{N}]+/u, "");   // a text without its first emoji
  const num = (n) => Number(n).toLocaleString("en-US");
  const $ = (id) => document.getElementById(id);
  const ICO = {
    all: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.600 6 3.600 9S15 18 12 21c-3-3-3.600-6-3.600-9S9 6 12 3"/>', link: '<path d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3A4.500 4.500 0 0 0 13 4.600l-1 1M14 10a4.500 4.500 0 0 0-6.400 0l-3 3A4.500 4.500 0 0 0 11 19.400l1-1"/>',
    lock: '<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>', now: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', later: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>', plus: '<path d="M12 6v12M6 12h12"/>', back: '<path d="m15 18-6-6 6-6"/>',
  };
  const svg = (k, s = 22, c = "") => `<svg class="${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

  let S = null, coins = null, opened = false, sending = false, seatsFor = 0, part = "", shown = "", pending = null;
  const look = () => L.byId(S.look) || L.byId("jade");
  const locked = () => !L.owned.has(S.look);
  const pwOk = () => /^[0-9]{4,8}$/.test(S.pw);
  const startAt = () => { const d = new Date(), [h, m] = S.time.split(":"); d.setDate(d.getDate() + S.day); d.setHours(+h, +m, 0, 0); return d; };
  const timeOk = () => startAt().getTime() > Date.now() + 90e3;
  const dayName = (i) => { if (i < 2) return t(i ? "rc_tom" : "rc_today"); const d = new Date(); d.setDate(d.getDate() + i); if (uiLang === "ckb") return CKB_DAYS[d.getDay()]; try { return new Intl.DateTimeFormat(uiLang, { weekday: "short" }).format(d); } catch { return String(d.getDate()); } };

  const rc = document.createElement("div"); rc.id = "rc";
  rc.innerHTML = `<div id="rc-room"><div id="rc-scene"></div>
      <header><button type="button" class="rc-round" id="rc-back" data-back="main">${svg("back", 22, "flip")}</button><div id="rc-top"></div><span id="rc-coins" hidden></span></header>
      <div id="rc-name"><textarea id="rc-title" rows="1" maxlength="80" dir="auto" enterkeyhint="done"></textarea><i></i><p id="rc-facts"></p><div id="rc-ideas"></div></div>
      <div id="rc-seats"></div></div>
    <div id="rc-panel"><div id="rc-pick">
      <div><h2><span id="rc-l1"></span><b id="rc-scn"></b></h2><div class="rc-strip scs" id="rc-scenes" role="radiogroup"></div></div>
      <div><h2 id="rc-l2"></h2><div class="rc-strip" id="rc-langs" role="radiogroup"></div></div>
      <div class="rc-seg" id="rc-levels" role="radiogroup"></div><div class="rc-tiles" id="rc-tiles"></div></div>
      <div id="rc-foot"><button type="button" class="rc-gold" id="rc-go"></button></div></div>`;
  scr.appendChild(rc); scr.classList.add("rc-on");

  /* ---------- drawing ---------- */
  const size = () => { const x = $("rc-title"); x.classList.toggle("long", x.value.length > 18); x.style.height = "auto"; if (x.scrollHeight) x.style.height = x.scrollHeight + "px"; };
  // 📷 the person's own photo, once they chose one
  const myTile = () => { const id = L.mine(); return id ? `<button type="button" role="radio" class="rc-sc" data-my data-v="${id}"><span class="rc-th"><img alt="" src="${esc(L.byId(id).photo)}"></span>${esc(t("rl_my"))}</button>` : ""; };
  function build() {
    $("rc-back").setAttribute("aria-label", t("cancel")); $("rc-top").textContent = t("createTitle");
    $("rc-title").placeholder = t("rc_name"); $("rc-title").setAttribute("aria-label", t("roomTitle"));
    $("rc-l1").textContent = t("rc_scene"); $("rc-l2").textContent = t("rc_speak");
    $("rc-scenes").setAttribute("aria-label", t("rc_scene")); $("rc-langs").setAttribute("aria-label", t("language")); $("rc-levels").setAttribute("aria-label", t("level"));
    // the living scenes first (cities between the free ones), then the plain colours
    const a = L.list.filter((x) => x.scene && !x.price), b = L.list.filter((x) => x.price && x.scene), mix = [];
    ["n_sunset", "g_sakura", "n_moon", "g_sea", "n_dawn", "g_clouds"].reverse().forEach((id) => { const i = a.findIndex((x) => x.id === id); if (i >= 0) a.unshift(a.splice(i, 1)[0]); });
    while (a.length || b.length) { if (a.length) mix.push(a.shift()); if (b.length) mix.push(b.shift()); }
    $("rc-scenes").innerHTML = `<button type="button" class="rc-sc" id="rc-gal"><span class="rc-th rc-plus">${L.galIcon}</span>${esc(t("rl_gal"))}</button>${myTile()}` + [...mix, ...L.list.filter((x) => !x.scene)].map((l) => `<button type="button" role="radio" class="rc-sc" data-v="${l.id}"><span class="rc-th" style="background:${l.css || L.jade}">${l.scene ? (L.pics[l.id] ? `<img alt="" src="${L.pics[l.id]}">` : "") : L.fxHtml(l, .18)}${l.price ? `<em data-p="${l.id}"><s class="rc-coin"></s>${num(l.price)}</em>` : ""}</span>${esc(plain(t("rl_" + l.id)).replace(/\s*👑$/, ""))}</button>`).join("");
    $("rc-langs").innerHTML = Object.keys(LANGS).map((k) => `<button type="button" role="radio" class="rc-lg" data-v="${k}"><b>${GLYPH[k] || esc(own(k).slice(0, 2))}</b><span dir="auto">${esc(own(k).replace(/\s*\(.*\)/, ""))}</span></button>`).join("");
    $("rc-levels").innerHTML = Object.entries(LEVEL_CODES).map(([k, c]) => `<button type="button" role="radio" data-v="${k}"><b>${esc(plain(t(k)))}</b><small>${c}</small></button>`).join("");
  }
  function seats() {
    if (seatsFor === S.max) return; seatsFor = S.max; const e = `<span class="rc-seat">${svg("plus", 18)}</span>`;
    $("rc-seats").innerHTML = `${e}${e}<span class="rc-host">${avHtml(profile?.name || t("guest"), profile?.avatar_url, "md")}<s>${svg("mic", 15)}</s></span>${e}<span class="rc-seat">+${S.max - 4}</span>`;
  }
  function scene() {
    if (shown === S.look) return; const first = !shown, l = look(), h = $("rc-scene"); shown = S.look;
    const put = () => {
      if (!opened || shown !== l.id) return;
      h.style.background = l.css || L.jade; h.querySelectorAll(".rl-star,.rl-glow,.rl-flake,.rl-bubble,.rl-photo").forEach((x) => x.remove());
      if (l.scene) L.scenes().then((s) => { if (s && opened && shown === l.id) s.start(h, l.id); });
      else { if (h.querySelector("canvas")) window.RoomScenes?.stop(); if (l.css) h.insertAdjacentHTML("beforeend", L.fxHtml(l, .5)); }
      h.style.opacity = 1;
    };
    if (first) return put();
    h.style.opacity = 0; setTimeout(put, 220);
  }
  function draw() {
    const mark = (box, v) => $(box).querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-checked", b.dataset.v === v));
    mark("rc-scenes", S.look); mark("rc-langs", S.lang); mark("rc-levels", S.level);
    $("rc-coins").hidden = coins == null; $("rc-coins").innerHTML = `<s class="rc-coin"></s>${num(coins || 0)}`;
    const name = $("rc-scenes").querySelector(`[data-v="${S.look}"]`)?.lastChild?.textContent || "";
    $("rc-scn").textContent = name;
    $("rc-facts").textContent = `${langName(S.lang)} · ${plain(t(S.level))} · ${S.max} ${t("rc_people")}`;
    $("rc-ideas").hidden = !!S.title.trim();
    $("rc-ideas").innerHTML = [t("rc_i1", { lang: langName(S.lang) }), t("rc_i2"), t("rc_i3")].map((x) => `<button type="button">${esc(x)}</button>`).join("");
    $("rc-tiles").innerHTML = [["who", t("rc_who"), t({ public: "rc_all", private: "rc_link", locked: "rc_pw" }[S.who])], ["when", plain(t("when")).replace(/[؟?]$/, ""), S.when === "now" ? plain(t("now")) : `${dayName(S.day)} ${S.time}`], ["max", t("rc_count"), t("rc_upto", { n: S.max })]]
      .map(([k, a, b]) => `<button type="button" data-k="${k}" aria-haspopup="dialog">${esc(a)}<b>${esc(b)}</b></button>`).join("");
    const poor = locked() && coins != null && coins < look().price;
    $("rc-go").disabled = sending || poor;
    $("rc-go").innerHTML = poor ? esc(plain(t("rl_noCoins"))) : locked() ? `${esc(t("rc_buy", { name }))} <s class="rc-coin dark"></s> ${num(look().price)}` : S.when === "now" ? svg("mic", 21) + esc(t("rc_go")) : svg("later", 21) + esc(t("rc_plan"));
    rc.querySelectorAll("em[data-p]").forEach((e) => { e.hidden = L.owned.has(e.dataset.p); });
    seats(); scene();
  }
  // the little pictures still missing are drawn one at a time, so the phone stays quick
  let filling = false;
  async function fill() {
    if (filling) return; filling = true; const s = await L.scenes();
    const step = () => {
      const b = opened && s && [...$("rc-scenes").querySelectorAll(".rc-sc")].find((x) => L.byId(x.dataset.v)?.scene && !L.pics[x.dataset.v]);
      if (!b) { filling = false; L.savePics(); return; }
      const p = s.thumb(b.dataset.v); if (!p) { filling = false; return; }
      L.pics[b.dataset.v] = p; b.querySelector(".rc-th").insertAdjacentHTML("afterbegin", `<img alt="" src="${p}">`); setTimeout(step, 90);
    };
    setTimeout(step, 500);
  }

  /* ---------- the page opens / closes ---------- */
  function open() {
    if (opened) return; opened = true; sending = false; seatsFor = 0; shown = ""; pending = null;
    let last = ""; try { last = localStorage.getItem("lt-rc-look") || ""; } catch {}
    S = { title: "", look: L.byId(last) && L.owned.has(last) ? last : "n_sunset", lang: $("room-lang").value || "en", level: $("room-level").value || "beginner", who: "public", pw: "", when: "now", day: 0, time: "21:00", max: Number($("room-max").value) || 20 };
    $("rc-title").value = ""; build(); draw(); size(); fill();
    for (const id of ["rc-scenes", "rc-langs"]) $(id).querySelector('[aria-checked="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
    $("rc-pick").scrollTop = 0;
    const had = last && !L.owned.has(last) ? last : "";
    Promise.resolve(L.loadOwned()).then(() => { if (!opened) return; if (had && L.owned.has(had) && S.look === "n_sunset") S.look = had; draw(); }).catch(() => {});
    (async () => { try { const w = typeof loadWallet === "function" ? await loadWallet() : null; if (w && opened) { coins = Number(w.coins || 0); draw(); } } catch {} })();
  }
  function close() {
    if (!opened) return; opened = false; part = ""; shown = "";
    if ($("rc-scene").querySelector("canvas")) { if (document.getElementById("screen-room").hidden && !lk) window.RoomScenes?.free(); else window.RoomScenes?.stop(); }
    $("rc-scene").innerHTML = "";
    if (lk && document.getElementById("screen-room").hidden) L.refresh();   // a live is minimized: give it its scene back
  }
  new MutationObserver(() => (scr.hidden ? close() : open())).observe(scr, { attributes: true, attributeFilter: ["hidden"] });

  /* ---------- choices ---------- */
  for (const [id, key] of [["rc-scenes", "look"], ["rc-langs", "lang"], ["rc-levels", "level"]]) $(id).addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]"); if (!b) return; S[key] = b.dataset.v; b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); draw();
  });
  $("rc-scenes").addEventListener("click", (e) => {
    if (!e.target.closest("#rc-gal")) return;
    L.fromGallery((id) => {
      if (!opened) return;
      $("rc-scenes").querySelector("[data-my]")?.remove(); $("rc-gal").insertAdjacentHTML("afterend", myTile());
      S.look = id; draw(); $("rc-gal").scrollIntoView({ inline: "center", block: "nearest" });
    });
  });
  $("rc-title").addEventListener("input", () => { const x = $("rc-title"); if (/\n/.test(x.value)) x.value = x.value.replace(/\n/g, " "); S.title = x.value; size(); $("rc-ideas").hidden = !!S.title.trim(); });
  $("rc-title").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("rc-title").blur(); } });
  $("rc-ideas").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.title = $("rc-title").value = b.textContent; size(); draw(); });
  $("rc-back").addEventListener("click", () => goMain());
  addEventListener("resize", () => { if (opened) size(); });

  /* who · when · how many: in the app's own bottom sheet, so the phone's Back closes it */
  const opt = (key, v, n, d, i) => `<button type="button" role="radio" class="rc-opt" data-s="${key}" data-v="${v}" aria-checked="${S[key] === v}"><i>${svg(i)}</i><span><b>${esc(n)}</b>${esc(d)}</span></button>`;
  function body() {
    if (part === "who") return opt("who", "public", t("rc_all"), t("rc_allD"), "all") + opt("who", "private", t("rc_link"), t("rc_linkD"), "link") + opt("who", "locked", t("rc_pw"), t("rc_pwD"), "lock") + (S.who === "locked" ? `<label class="rc-fld">${esc(t("rp_pwLbl"))}<input id="rc-pw" inputmode="numeric" maxlength="8" autocomplete="off" value="${esc(S.pw)}"></label>` : "");
    if (part === "when") return opt("when", "now", plain(t("now")), t("rc_nowD"), "now") + opt("when", "later", plain(t("later")), t("rc_laterD"), "later") + (S.when === "later" ? `<div class="rc-days" role="radiogroup" aria-label="${esc(t("rc_day"))}">${Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return `<button type="button" role="radio" data-s="day" data-v="${i}" aria-checked="${i === S.day}"><b>${d.getDate()}</b>${esc(dayName(i))}</button>`; }).join("")}</div><label class="rc-fld">${esc(t("startTime"))}<input id="rc-time" type="time" value="${S.time}"></label>` : "");
    return `<div class="rc-nums" role="radiogroup" aria-label="${esc(t("maxPeople"))}">${[...$("room-max").options].map((o) => Number(o.value)).map((n) => `<button type="button" role="radio" data-s="max" data-v="${n}" aria-checked="${n === S.max}"><b>${n}</b>${esc(t("rc_people"))}</button>`).join("")}</div>`;
  }
  const paintBody = () => { const d = $("rc-body").querySelector(".rc-days")?.scrollLeft; $("rc-body").innerHTML = body(); const n = $("rc-body").querySelector(".rc-days"); if (n && d != null) n.scrollLeft = d; };
  const wrong = () => (part === "who" && S.who === "locked" && !pwOk() ? t("rp_pwBad") : part === "when" && S.when === "later" && !timeOk() ? t("timeInPast") : "");
  $("rc-tiles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return; part = b.dataset.k;
    openSheet(`<h1>${esc(part === "max" ? t("maxPeople") : t(part === "who" ? "roomType" : "when"))}</h1><div id="rc-body"></div><button type="button" class="rc-gold" id="rc-ok">${esc(t("rc_done"))}</button>`);
    paintBody();
    $("rc-body").addEventListener("click", (ev) => {
      const o = ev.target.closest("[data-s]"); if (!o) return; const k = o.dataset.s, v = o.dataset.v;
      S[k] = k === "day" || k === "max" ? Number(v) : v;
      if (k === "when" && v === "later" && !timeOk()) S.day = 1;
      paintBody(); draw();
      if (v === "locked") $("rc-pw").focus(); else $("rc-body").querySelector(`[data-s="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true });
    });
    $("rc-body").addEventListener("input", (ev) => {
      const x = ev.target; $("rc-body").querySelector(".rc-err")?.remove();
      if (x.id === "rc-pw") S.pw = x.value = x.value.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 1776).replace(/\D/g, "");
      if (x.id === "rc-time" && x.value) { S.time = x.value; draw(); }
    });
    $("rc-ok").addEventListener("click", () => { const m = wrong(); $("rc-body").querySelector(".rc-err")?.remove(); if (m) return $("rc-body").insertAdjacentHTML("beforeend", `<p class="rc-err" role="alert">${esc(m)}</p>`); closeSheet(); });
  });
  // closed another way (the phone's Back, a tap outside) with something unfinished → back to the simple choice
  new MutationObserver(() => {
    if (!opened || !part || !$("sheet").hidden) return;
    if (part === "who" && S.who === "locked" && !pwOk()) { S.who = "public"; S.pw = ""; }
    if (part === "when" && S.when === "later" && !timeOk()) S.when = "now";
    part = ""; draw();
  }).observe($("sheet"), { attributes: true, attributeFilter: ["hidden"] });

  /* ---------- the gold button ---------- */
  $("rc-go").addEventListener("click", async () => {
    if (sending) return;
    if (locked()) {
      const id = S.look; sending = true; draw();
      const r = await L.buy(id); sending = false;
      if (r.coins != null) coins = r.coins;
      if (opened) draw();
      return;
    }
    if (S.title.trim().length < 2) { $("rc-title").focus(); return toast(t("rc_needName")); }
    if (S.when === "later" && !timeOk()) return toast(t("timeInPast"));
    // the choices go into the real form, then app.js does the rest
    $("room-title").value = S.title.trim(); $("room-lang").value = S.lang; $("room-level").value = S.level; $("room-max").value = String(S.max);
    form.querySelector(`#room-type [data-v="${S.who}"]`).click(); $("room-pw").value = S.who === "locked" ? S.pw : "";
    form.querySelector(`#room-when [data-v="${S.when}"]`).click();
    if (S.when === "later") { const d = startAt(); $("room-time").value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
    pending = S.look; try { localStorage.setItem("lt-rc-look", S.look); } catch {}
    sending = true; draw();
    form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
  });
  // app.js switches its own button on again when the server has answered; if the page is still open then, it didn't work
  new MutationObserver(() => { if (sending && !$("create-submit").disabled) setTimeout(() => { if (opened && sending) { sending = false; draw(); } }, 2500); }).observe($("create-submit"), { attributes: true, attributeFilter: ["disabled"] });

  const css = document.createElement("style");
  css.textContent = `
#screen-create.rc-on > .appbar,#screen-create.rc-on > .wrap{display:none}
#rc{--rbg:#150b20;--rup:#24152f;--rup2:#33203f;--rink:#fbf4e6;--rmut:#c9b9c4;--rgold:#f5c95a;--rdeep:#2a1a00;--rmetal:linear-gradient(160deg,#fff4c9,#f5c95a 42%,#c08a2c);
  position:fixed;inset:0;z-index:1;display:flex;flex-direction:column;overflow:hidden;background:var(--rbg);color:var(--rink);font-weight:500;font-size:15px;line-height:1.5}
#rc *{min-width:0}
#rc button{cursor:pointer;border:0;background:none;padding:0;color:inherit}
#rc :focus-visible,#rc-body :focus-visible,#rc-ok:focus-visible{outline:2px solid #f5c95a;outline-offset:2px}
#rc s,#rc-body s{text-decoration:none}
#rc svg,#rc-body svg{display:block;flex:none}
#rc-room{position:relative;flex:1 1 0;min-height:290px;display:flex;flex-direction:column;overflow:hidden;isolation:isolate}
#rc-scene{position:absolute;inset:0;z-index:-1;overflow:hidden;transition:opacity .25s}
#rc-scene::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,6,24,.46),rgba(14,6,24,.12) 46%,rgba(14,6,24,.05) 62%,rgba(14,6,24,.66))}
#rc-scene:has(.rl-photo)::after{background:linear-gradient(180deg,rgba(14,6,24,.6),rgba(14,6,24,.4) 50%,rgba(14,6,24,.3) 66%,rgba(14,6,24,.7))}
#rc header{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 0}
#rc-top{flex:1;font-size:17px;font-weight:800;text-shadow:0 1px 8px #0008}
#rc .rc-round{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(20,8,30,.5)}
#rc-coins{display:flex;align-items:center;gap:6px;height:36px;padding:0 12px;border-radius:18px;background:rgba(20,8,30,.5);font-weight:800}
.rc-coin{flex:none;display:inline-block;width:15px;height:15px;border-radius:50%;background:linear-gradient(160deg,#fff4c9,#f5c95a 42%,#c08a2c);box-shadow:inset 0 0 0 2px #a8741e55}
.rc-coin.dark{box-shadow:inset 0 0 0 2px #6a4408}
#rc-name{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:8px 20px}
#rc #rc-title{width:100%;max-width:520px;min-height:0;resize:none;border:0;border-radius:0;background:none;box-shadow:none;color:#fff;text-align:center;font-weight:800;font-size:31px;line-height:1.45;caret-color:var(--rgold);overflow:hidden;padding:0;text-shadow:0 2px 18px rgba(10,2,20,.75);outline:0}
#rc #rc-title.long{font-size:24px}
#rc #rc-title::placeholder{color:#fff;opacity:.82}
#rc-name i{width:120px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,var(--rgold),transparent);transition:width .3s}
#rc-title:focus~i{width:240px!important}
#rc-facts{margin:0;font-weight:700;text-align:center;padding:3px 14px;border-radius:16px;background:rgba(20,8,30,.5)}
#rc-ideas{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
#rc-ideas button{min-height:40px;padding:0 11px;font-size:14px;border-radius:20px;background:rgba(20,8,30,.56);box-shadow:inset 0 0 0 1px #ffffff2e}
#rc-seats{display:flex;justify-content:center;align-items:center;gap:12px;padding:0 14px 36px;direction:ltr}
.rc-seat{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(20,8,30,.42);box-shadow:inset 0 0 0 1.5px #ffffff66;color:#fff;font-size:13px;font-weight:800}
.rc-host{position:relative;width:74px;height:74px;border-radius:50%;padding:3.5px;background:var(--rmetal);box-shadow:0 6px 24px #0009}
#rc .rc-host .av{width:100%;height:100%;font-size:26px;border:0;box-shadow:none;background:radial-gradient(circle at 35% 25%,#a24a78,#4a1a48);color:#fff}
.rc-host s{position:absolute;right:-3px;bottom:-1px;width:27px;height:27px;border-radius:50%;display:grid;place-items:center;background:var(--rmetal);color:var(--rdeep);border:2px solid #2a1430}
#rc-panel{flex:none;display:flex;flex-direction:column;max-height:65%;background:var(--rbg);border-radius:26px 26px 0 0;margin-top:-22px;position:relative;z-index:1}
#rc-pick{overflow-y:auto;overscroll-behavior:contain;padding:16px 0 12px;display:grid;gap:14px}
#rc h2{margin:0;padding:0 16px;display:flex;justify-content:space-between;gap:12px;font-weight:800;font-size:15px;line-height:1.5;color:var(--rink)}
#rc h2::before{display:none}
#rc h2 b{color:var(--rgold);font-weight:800}
.rc-strip{display:flex;gap:10px;overflow-x:auto;padding:4px 16px;margin-top:4px;scrollbar-width:none}
.rc-strip::-webkit-scrollbar,.rc-days::-webkit-scrollbar{display:none}
.rc-sc{flex:0 0 auto;min-width:78px!important;white-space:nowrap;display:grid;gap:4px;justify-items:center;font-size:13px;line-height:1.35;color:var(--rmut)!important}
.rc-th{position:relative;display:block;width:78px;height:98px;border-radius:16px;overflow:hidden}
.rc-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.rc-plus{display:grid!important;place-items:center;background:var(--rup);box-shadow:inset 0 0 0 1.5px var(--rgold);color:var(--rgold)}
.rc-plus svg{width:32px;height:32px}
.rc-th .rl-glow{filter:blur(12px)}
.rc-sc em{position:absolute;inset:auto 4px 4px;display:flex;align-items:center;justify-content:center;gap:4px;height:23px;border-radius:12px;background:rgba(18,7,28,.8);color:#fff;font-style:normal;font-weight:800;font-size:13px;line-height:1}
.rc-sc em .rc-coin{width:11px;height:11px}
.rc-sc[aria-checked=true],.rc-lg[aria-checked=true]{color:var(--rink)!important;font-weight:800}
.rc-sc[aria-checked=true] .rc-th{box-shadow:0 0 0 2px var(--rbg),0 0 0 4.5px var(--rgold)}
.rc-lg{flex:0 0 66px;display:grid;justify-items:center;gap:5px;font-size:13px;line-height:1.3;color:var(--rmut)!important}
.rc-lg b{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;background:var(--rup);box-shadow:inset 0 0 0 1px rgba(255,236,200,.14);font-size:19px;font-weight:800;line-height:1;color:var(--rink)}
.rc-lg span{white-space:nowrap}
.rc-lg[aria-checked=true] b{background:var(--rmetal);color:var(--rdeep)}
.rc-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 16px;padding:4px;border-radius:18px;background:var(--rup)}
.rc-seg button{min-height:48px;border-radius:14px;line-height:1.35;color:var(--rmut)!important}
.rc-seg b{display:block;color:var(--rink);font-size:15px}.rc-seg small{font-size:13px;direction:ltr;display:inline-block}
#rc .rc-seg [aria-checked=true]{background:var(--rup2);box-shadow:inset 0 0 0 1.5px var(--rgold)}
.rc-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 16px}
#rc .rc-tiles button{display:grid;justify-items:start;align-content:center;gap:1px;padding:9px 12px;min-height:66px;border-radius:18px;background:var(--rup);text-align:start;font-size:13px;color:var(--rmut);line-height:1.4}
.rc-tiles b{color:var(--rink);font-size:15px;line-height:1.35}
#rc-foot{padding:6px 16px calc(14px + env(safe-area-inset-bottom))}
#rc .rc-gold,#sheet .rc-gold{width:100%;min-height:54px;border:0;border-radius:18px;background:linear-gradient(160deg,#fff4c9,#f5c95a 42%,#c08a2c);color:#2a1a00;font:inherit;font-weight:800;font-size:17px;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer;box-shadow:0 8px 24px rgba(200,140,40,.26)}
.rc-gold:active{transform:scale(.985)}
#rc .rc-gold:disabled{opacity:.55;cursor:default}
#rc-body{display:grid;gap:10px;margin:12px 0 16px}
#rc-body *{min-width:0}
#rc-body button{font:inherit;border:0;cursor:pointer;background:var(--card);color:var(--muted);box-shadow:inset 0 0 0 1px var(--line)}
#rc-body .rc-opt{display:grid;grid-template-columns:46px 1fr 24px;align-items:center;gap:12px;padding:12px;border-radius:20px;text-align:start;font-size:14px;line-height:1.45}
#rc-body b{display:block;color:var(--ink);font-size:16px}
.rc-opt i{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--soft);color:var(--brand)}
.rc-opt::after{content:"";width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--muted)}
#rc-body .rc-opt[aria-checked=true]{box-shadow:inset 0 0 0 2px var(--brand)}
.rc-opt[aria-checked=true]::after{background:radial-gradient(var(--brand) 42%,transparent 46%);box-shadow:inset 0 0 0 2px var(--brand)}
.rc-fld{display:grid;gap:6px;font-size:14px;color:var(--muted)}
#rc-body .rc-fld input{background:var(--card);color:var(--ink);height:54px;border-radius:16px;text-align:center;font-size:22px;font-weight:800;direction:ltr;width:100%}
#rc-pw{letter-spacing:.35em}
.rc-err{margin:0;color:#e5484d;font-size:14px;font-weight:700}
.rc-days{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px}
#rc-body .rc-days button{flex:0 0 78px}
#rc-body .rc-days button,#rc-body .rc-nums button{min-height:62px;border-radius:16px;font-size:13px;line-height:1.4}
.rc-nums{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
#rc-body .rc-nums b{font-size:21px}#rc-body .rc-days b{font-size:18px}
#rc-body .rc-days [aria-checked=true],#rc-body .rc-nums [aria-checked=true]{background:linear-gradient(160deg,#fff4c9,#f5c95a 42%,#c08a2c);color:#2a1a00;box-shadow:none}
#rc-body .rc-days [aria-checked=true] b,#rc-body .rc-nums [aria-checked=true] b{color:#2a1a00}
@media(min-width:620px){
 #rc{flex-direction:row}
 #rc-panel{width:min(48%,500px);max-height:none;margin:0;margin-inline-start:-24px;border-radius:0;border-start-start-radius:30px;border-end-start-radius:30px}
 #rc-pick{flex:1;padding-top:26px;gap:22px;align-content:start}
 .rc-strip{flex-wrap:wrap}.rc-strip.scs{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));justify-items:center}
 #rc #rc-title{font-size:38px}#rc-seats{padding-bottom:30px}#rc header{padding-inline-end:40px}
}
@media(max-height:720px) and (max-width:619px){#rc-ideas button:nth-child(3){display:none}#rc{overflow-y:auto;display:block}#rc-room{height:330px}#rc-panel{max-height:none}#rc-pick{overflow:visible}#rc-foot{position:sticky;bottom:0;background:var(--rbg)}}
@media(prefers-reduced-motion:reduce){#rc *{animation:none!important;transition:none!important}}`;
  document.head.appendChild(css);

  window.RoomCreate = {
    // app.js: the room is made → remember the scene chosen for it (room-looks.js shows it when the host goes in)
    made(row) { if (row?.id && pending) L.remember(row.id, pending); pending = null; },
  };
  if (!scr.hidden) open();
})();
