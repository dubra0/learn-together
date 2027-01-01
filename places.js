/* 🏳️ Where I am from: flag (all countries, and Kurdistan), city, and male / female.
   Asked when an account is made; nothing has to be filled in, and everything can be changed later in
   ⚙️ Settings → account, or in "Edit profile". Country is the old column; city and gender need update-91
   (before it is run only the flag is asked).
   Kurdistan has no flag among the emojis, so app.js writes <lt-flag class="kd"> and it is drawn here. Its code "KD" is our own. */
(() => {
  /* every country and every land that has a flag of its own, with its Kurdish name (the other languages: the phone knows them) */
  const KU = Object.fromEntries("KD:کوردستان|IQ:عێراق|IR:ئێران|TR:تورکیا|SY:سووریا|AF:ئەفغانستان|AL:ئەلبانیا|DZ:جەزائیر|AD:ئەندۆرا|AO:ئەنگۆلا|AG:ئەنتیگوا و باربودا|AR:ئەرژەنتین|AM:ئەرمینیا|AU:ئوسترالیا|AT:نەمسا|AZ:ئازەربایجان|BS:باهاما|BH:بەحرەین|BD:بەنگلادیش|BB:باربادۆس|BY:بیلاڕووس|BE:بەلجیکا|BZ:بەلیز|BJ:بێنین|BT:بووتان|BO:بۆلیڤیا|BA:بۆسنە و هەرزەگۆڤینا|BW:بۆتسوانا|BR:بەڕازیل|BN:بروونای|BG:بولگاریا|BF:بورکینا فاسۆ|BI:بوروندی|KH:کەمبۆدیا|CM:کامیرۆن|CA:کەنەدا|CV:کەیپ ڤێرد|CF:ئەفریقای ناوەڕاست|TD:چاد|CL:چیلی|CN:چین|CO:کۆڵۆمبیا|KM:دوورگەکانی قەمەر|CG:کۆنگۆ|CD:کۆنگۆی دیموکرات|CR:کۆستاریکا|CI:کەناری عاج|HR:کرواتیا|CU:کووبا|CY:قوبرس|CZ:چیک|DK:دانمارک|DJ:جیبووتی|DM:دۆمینیکا|DO:کۆماری دۆمینیکان|EC:ئیکوادۆر|EG:میسر|SV:ئێل سالڤادۆر|GQ:گینێی یەکسانی|ER:ئەریتریا|EE:ئیستۆنیا|SZ:ئیسواتینی|ET:ئەسیۆپیا|FJ:فیجی|FI:فینلاند|FR:فەرەنسا|GA:گابۆن|GM:گامبیا|GE:جۆرجیا|DE:ئەڵمانیا|GH:غانا|GR:یۆنان|GD:گرینادا|GT:گواتیمالا|GN:گینێ|GW:گینێ بیساو|GY:گویانا|HT:هایتی|HN:هۆندوراس|HU:هەنگاریا|IS:ئایسلەندا|IN:هیندستان|ID:ئیندۆنیزیا|IE:ئیرلەندا|IL:ئیسرائیل|IT:ئیتالیا|JM:جامایکا|JP:ژاپۆن|JO:ئوردن|KZ:کازاخستان|KE:کینیا|KI:کیریباتی|KP:کۆریای باکوور|KR:کۆریای باشوور|XK:کۆسۆڤۆ|KW:کوێت|KG:قرغیزستان|LA:لاوس|LV:لاتڤیا|LB:لوبنان|LS:لیسۆتۆ|LR:لیبێریا|LY:لیبیا|LI:لیختنشتاین|LT:لیتوانیا|LU:لوکسمبۆرگ|MG:مەدەغەشقەر|MW:مالاوی|MY:مالیزیا|MV:ماڵدیڤ|ML:مالی|MT:ماڵتا|MH:دوورگەکانی مارشاڵ|MR:مۆریتانیا|MU:مۆریشیۆس|MX:مەکسیک|FM:مایکرۆنیزیا|MD:مۆڵدۆڤا|MC:مۆناکۆ|MN:مەنگۆلیا|ME:مۆنتینیگرۆ|MA:مەغریب|MZ:مۆزەمبیق|MM:میانمار|NA:نامیبیا|NR:ناوروو|NP:نیپاڵ|NL:هۆڵەندا|NZ:نیوزلەندا|NI:نیکاراگوا|NE:نیجەر|NG:نێجیریا|MK:مەکدۆنیای باکوور|NO:نەرویج|OM:عومان|PK:پاکستان|PW:پالاو|PS:فەلەستین|PA:پەنەما|PG:پاپوا گینێی نوێ|PY:پاراگوای|PE:پێروو|PH:فلیپین|PL:پۆڵەندا|PT:پورتوگال|QA:قەتەر|RO:ڕۆمانیا|RU:ڕووسیا|RW:ڕواندا|KN:سەینت کیتس و نێڤیس|LC:سەینت لووشیا|VC:سەینت ڤینسێنت|WS:ساموا|SM:سان مارینۆ|ST:ساوتۆمێ و پرینسیپ|SA:سعوودیە|SN:سینێگاڵ|RS:سربیا|SC:سیشێل|SL:سیرالیۆن|SG:سینگاپوور|SK:سلۆڤاکیا|SI:سلۆڤێنیا|SB:دوورگەکانی سلێمان|SO:سۆماڵ|ZA:ئەفریقای باشوور|SS:سوودانی باشوور|ES:ئیسپانیا|LK:سریلانکا|SD:سوودان|SR:سورینام|SE:سوید|CH:سویسرا|TW:تایوان|TJ:تاجیکستان|TZ:تانزانیا|TH:تایلەند|TL:تیمۆری ڕۆژهەڵات|TG:تۆگۆ|TO:تۆنگا|TT:ترینیداد و تۆباگۆ|TN:توونس|TM:تورکمانستان|TV:توڤالوو|UG:ئوگەندا|UA:ئۆکراینا|AE:ئیمارات|GB:بەریتانیا|US:ئەمریکا|UY:ئوروگوای|UZ:ئوزبەکستان|VU:ڤانواتوو|VA:ڤاتیکان|VE:ڤەنزوێلا|VN:ڤیەتنام|YE:یەمەن|ZM:زامبیا|ZW:زیمبابوێ|AX:ئۆلاند|AS:ساموای ئەمریکی|AI:ئەنگویلا|AW:ئارووبا|BM:بەرموودا|BQ:کاریبی هۆڵەندا|KY:دوورگەکانی کایمان|CX:دوورگەی کریسمس|CK:دوورگەکانی کووک|CW:کوراساو|FK:دوورگەکانی فۆکلاند|FO:دوورگەکانی فارۆ|GF:گویانای فەرەنسی|PF:پۆلینیزیای فەرەنسی|GI:جەبەل تارق|GL:گرینلاند|GP:گوادلووپ|GU:گوام|GG:گێرنزی|HK:هۆنگ کۆنگ|IM:دوورگەی مان|JE:جێرزی|MO:ماکاو|MQ:مارتینیک|YT:مایۆت|MS:مۆنتسێرات|NC:کالیدۆنیای نوێ|NU:نیووێ|NF:دوورگەی نۆرفۆڵک|MP:ماریانای باکوور|PN:پیتکێرن|PR:پۆرتۆڕیکۆ|RE:ڕێیونیۆن|BL:سەینت بارتێلێمی|SH:سەینت هێلێنا|MF:سەینت مارتن|PM:سەینت پیێر و میکێلۆن|SX:سینت مارتن|SJ:سڤالبارد|TC:تورکس و کایکۆس|VG:ڤێرجنی بەریتانیا|VI:ڤێرجنی ئەمریکا|WF:والیس و فوتونا|EH:سەحرای ڕۆژاوا".split("|").map((x) => x.split(":")));
  const OWN = { KD: { en: "Kurdistan", ar: "كردستان", tr: "Kürdistan", fa: "کردستان", de: "Kurdistan", fr: "Kurdistan", es: "Kurdistán" }, PS: { en: "Palestine", ar: "فلسطين", tr: "Filistin", fa: "فلسطین", de: "Palästina", fr: "Palestine", es: "Palestina" } };
  const intl = {};
  function nameOf(cc, lang = uiLang) {
    if (lang === "ckb" && KU[cc]) return KU[cc];
    if (OWN[cc]) return OWN[cc][lang] || OWN[cc].en;
    try { return (intl[lang] ||= new Intl.DisplayNames([lang, "en"], { type: "region" })).of(cc) || cc; } catch { return cc; }
  }

  const W = {
    en: ["Gender", "Male", "Female", "Flag", "City", "Choose your flag", "Choose your city", "Search…", "Search, or write your city", "Use “{x}”", "Nothing found", "Later", "Remove", "Gender, flag & city", "Close"],
    ckb: ["ڕەگەز", "نێر", "مێ", "ئاڵا", "شار", "ئاڵاکەت هەڵبژێرە", "شارەکەت هەڵبژێرە", "گەڕان…", "بگەڕێ، یان شارەکەت بنووسە", "«{x}» دابنێ", "هیچ نەدۆزرایەوە", "دواتر", "لابردن", "ڕەگەز، ئاڵا و شار", "داخستن"],
    ar: ["الجنس", "ذكر", "أنثى", "العلم", "المدينة", "اختر علمك", "اختر مدينتك", "بحث…", "ابحث أو اكتب مدينتك", "استخدم «{x}»", "لا توجد نتائج", "لاحقًا", "إزالة", "الجنس والعلم والمدينة", "إغلاق"],
    tr: ["Cinsiyet", "Erkek", "Kadın", "Bayrak", "Şehir", "Bayrağını seç", "Şehrini seç", "Ara…", "Ara ya da şehrini yaz", "“{x}” kullan", "Sonuç yok", "Sonra", "Kaldır", "Cinsiyet, bayrak ve şehir", "Kapat"],
    fa: ["جنسیت", "مرد", "زن", "پرچم", "شهر", "پرچمت را انتخاب کن", "شهرت را انتخاب کن", "جستجو…", "جستجو کن یا شهرت را بنویس", "«{x}» را بگذار", "چیزی پیدا نشد", "بعداً", "حذف", "جنسیت، پرچم و شهر", "بستن"],
    de: ["Geschlecht", "Männlich", "Weiblich", "Flagge", "Stadt", "Wähle deine Flagge", "Wähle deine Stadt", "Suchen…", "Suchen oder Stadt eingeben", "„{x}“ nehmen", "Nichts gefunden", "Später", "Entfernen", "Geschlecht, Flagge und Stadt", "Schließen"],
    fr: ["Genre", "Homme", "Femme", "Drapeau", "Ville", "Choisis ton drapeau", "Choisis ta ville", "Rechercher…", "Cherche ou écris ta ville", "Utiliser « {x} »", "Aucun résultat", "Plus tard", "Retirer", "Genre, drapeau et ville", "Fermer"],
    es: ["Género", "Hombre", "Mujer", "Bandera", "Ciudad", "Elige tu bandera", "Elige tu ciudad", "Buscar…", "Busca o escribe tu ciudad", "Usar «{x}»", "Sin resultados", "Más tarde", "Quitar", "Género, bandera y ciudad", "Cerrar"],
  };
  const KEYS = "sex m f flag city pickF pickC find findC use none later del row close".split(" ");
  for (const l in W) if (I18N[l]) KEYS.forEach((k, i) => { I18N[l]["pl_" + k] = W[l][i]; });

  /* ---------- the flag of Kurdistan: red, white, green and the sun with its 21 rays ---------- */
  const sun = Array.from({ length: 42 }, (_, i) => { const r = i % 2 ? 3.3 : 5, a = (i / 21) * Math.PI - Math.PI / 2; return (15 + r * Math.cos(a)).toFixed(2) + "," + (10 + r * Math.sin(a)).toFixed(2); }).join(" ");
  const KD = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 20'><path fill='#fff' d='M0 0h30v20H0z'/><path fill='#ed2024' d='M0 0h30v6.67H0z'/><path fill='#278e43' d='M0 13.33h30V20H0z'/><polygon fill='#febd11' points='${sun}'/></svg>`;
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const PIN = svg('<path d="M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.600"/>'), FLAG = svg('<path d="M5 21V4M5 5c4-2.500 7 2.500 14 0v9c-7 2.500-10-2.500-14 0"/>'), X = svg('<path d="m6 6 12 12M18 6 6 18"/>');
  const SEX = { m: svg('<circle cx="10" cy="14" r="5.500"/><path d="m14 10 6-6m-5 0h5v5"/>'), f: svg('<circle cx="12" cy="9" r="5.500"/><path d="M12 14.500V21m-3-3.200h6"/>') };

  const css = document.createElement("style");
  // Windows has no flags among its emojis (it writes the two letters): a small font of flags, only there (Twemoji, CC-BY 4.0)
  css.textContent = `${/Windows/.test(navigator.userAgent) ? '@font-face{font-family:"LT Flags";src:url("https://cdn.jsdelivr.net/npm/country-flag-emoji-polyfill@0.1.8/dist/TwemojiCountryFlags.woff2") format("woff2");font-display:swap}lt-flag{font-family:"LT Flags",sans-serif;font-weight:400}' : ""}
  lt-flag.kd{display:inline-block;flex:none;width:1.16em;height:.78em;vertical-align:-.06em;border-radius:.14em;background:url("data:image/svg+xml,${encodeURIComponent(KD)}") center/100% 100% no-repeat;box-shadow:0 0 0 .5px rgba(0,0,0,.28)}
  .pl-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pl-two.one{grid-template-columns:1fr}
  .pl-b{display:flex;align-items:center;gap:9px;min-width:0;width:100%;height:52px;box-sizing:border-box;padding:0 14px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;font-size:16px;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .pl-b[hidden],.pl-sexes[hidden]{display:none}.pl-b:active{opacity:.8}
  .pl-b .v{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pl-b .v.e{color:var(--muted)}
  .pl-b .f{flex:none;font-size:25px;line-height:1}.pl-b svg{flex:none;width:21px;height:21px;color:var(--brand)}
  .pl-sexes .pl-b{justify-content:center}.pl-sexes .pl-b[aria-pressed="true"]{background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250)!important;border-color:transparent;color:#2b1c05;font-weight:600}.pl-sexes .pl-b[aria-pressed="true"] svg{color:inherit}
  #screen-name .pl-b{border:1px solid rgba(201,151,63,.55);border-radius:18px;background:rgba(7,5,13,.55);color:#f6efe0}
  #screen-edit .pl-b{height:50px;border:0;background:var(--psf2)}
  .pp-loc{display:flex;align-items:center;justify-content:center;gap:5px;margin-top:9px;color:var(--pmu,var(--muted));font-size:13.5px;font-weight:600}.pp-loc[hidden]{display:none}
  .pp-loc > svg{width:16px;height:16px;flex:none;color:var(--pg,var(--brand))}.pp-loc span{min-width:0;overflow-wrap:anywhere}
  .pp-sex{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border-radius:50%;background:var(--psf2,var(--soft));color:var(--pg,var(--brand))}.pp-sex svg{width:15px;height:15px;stroke-width:2.2}
  /* the page where the flag and the city are chosen */
  #pl{--pb:#0b0814;--pi:#f8f2e7;--pm:#b3a892;--pg2:#ecd092;--pf:rgba(255,255,255,.06);--pl:rgba(236,208,146,.2);position:fixed;inset:0;z-index:320;display:flex;flex-direction:column;background:radial-gradient(110% 46% at 50% 0%,#21173a,transparent 72%),var(--pb);color:var(--pi);animation:plin .28s cubic-bezier(.2,.8,.2,1)}
  #pl.day{--pb:#f7f1e4;--pi:#231a2c;--pm:#6f6478;--pg2:#8a5d14;--pf:rgba(96,62,20,.07);--pl:rgba(125,88,24,.22);background:var(--pb)}
  @keyframes plin{from{opacity:0;transform:translateY(26px)}}@media(prefers-reduced-motion:reduce){#pl{animation:none}}
  #pl button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}#pl button:focus-visible,.pl-b:focus-visible{outline:2px solid var(--pg2,#f0d08a);outline-offset:2px}
  #pl .in{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;padding-inline:16px}
  #pl .tp{display:flex;align-items:center;gap:10px;padding-top:calc(env(safe-area-inset-top) + 12px)}
  #pl .tp h2{flex:1;margin:0;text-align:center;font-size:19px;font-weight:700;line-height:1.5}
  #pl .rd{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--pf)}#pl .rd svg{width:20px;height:20px}
  #pl .lt{flex:none;min-width:44px;height:44px;padding:0 4px;border:0;background:none;color:var(--pg2)!important;font-weight:600;font-size:15px}
  #pl input{width:100%;height:50px;margin:12px 0 10px;box-sizing:border-box;padding:0 18px;border:1px solid var(--pl);border-radius:16px;background:var(--pf);color:var(--pi);font:inherit;font-size:16px;outline:none}#pl input:focus{border-color:var(--pg2)}#pl input::placeholder{color:var(--pm)}
  #pl .ls{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:calc(env(safe-area-inset-bottom) + 26px)}
  #pl .gr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
  #pl .gr button{display:flex;flex-direction:column;align-items:center;gap:5px;min-height:96px;padding:13px 6px 9px;border:1px solid transparent;border-radius:18px;background:var(--pf);content-visibility:auto;contain-intrinsic-size:auto 98px}
  #pl .gr .f{display:grid;place-items:center;height:44px;font-size:40px;line-height:1}#pl .gr .n{font-size:13px;font-weight:600;line-height:1.35;text-align:center;overflow-wrap:anywhere}
  #pl .ro{display:flex;flex-direction:column}#pl .ro button{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 6px;border:0;border-bottom:1px solid var(--pl);background:none;text-align:start;font-size:16px;font-weight:600}
  #pl .ro svg{flex:none;width:19px;height:19px;color:var(--pg2)}#pl .ro .us{color:var(--pg2)}
  #pl .on{border-color:var(--pg2)!important;color:var(--pg2)!important}#pl .ls [hidden]{display:none!important}
  #pl .no{padding:44px 20px;text-align:center;color:var(--pm)}#pl .dl{margin:0 0 10px;height:38px;padding:0 15px;border:1px solid var(--pl);border-radius:12px;background:none;font-size:14px;font-weight:600}`;
  document.head.appendChild(css);

  /* ---------- are the new columns (city, gender) there yet? ---------- */
  let more = store.get("lt_places") === "1" ? true : null;
  async function has() {
    if (more !== null) return more;
    try {
      const { error } = await sb.from("profiles").select("city,gender").limit(1);
      if (!error) { more = true; store.set("lt_places", "1"); } else if (/^(42703|PGRST204)$/.test(error.code || "")) more = false;
    } catch {}
    return !!more;
  }
  let cityFile = null;
  const cities = () => (window.PlaceCities ? Promise.resolve(window.PlaceCities) : (cityFile ||= new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = "places-cities.js"; s.onload = () => ok(window.PlaceCities); s.onerror = () => { cityFile = null; s.remove(); no(new Error("places-cities.js")); }; document.head.appendChild(s);
  })));
  const cityName = (c) => (c ? window.PlaceCities?.name(c, uiLang) || c : "");

  /* ---------- the three questions (the account page, "Edit profile", Settings) ---------- */
  const mounted = new Set();
  function draw(el) {
    const v = el._pl, on = !!more;
    el.innerHTML = `<div class="pl-sexes"${on ? "" : " hidden"}><label class="lbl">${esc(t("pl_sex"))}</label><div class="pl-two" role="group" aria-label="${esc(t("pl_sex"))}">${["m", "f"].map((k) => `<button type="button" class="pl-b" data-sex="${k}" aria-pressed="${v.gender === k}">${SEX[k]}<span>${esc(t("pl_" + k))}</span></button>`).join("")}</div></div>
      <div class="pl-two${on ? "" : " one"}"><div><label class="lbl">${esc(t("pl_flag"))}</label><button type="button" class="pl-b" data-pick="f" aria-label="${esc(t("pl_pickF"))}">${v.country ? `<span class="f">${flag(v.country)}</span>` : FLAG}<span class="v${v.country ? "" : " e"}">${esc(v.country ? nameOf(v.country) : t("choose"))}</span></button></div>
      <div${on ? "" : " hidden"}><label class="lbl">${esc(t("pl_city"))}</label><button type="button" class="pl-b" data-pick="c" aria-label="${esc(t("pl_pickC"))}">${PIN}<span class="v${v.city ? "" : " e"}" dir="auto">${esc(v.city ? cityName(v.city) : t("choose"))}</span></button></div></div>`;
  }
  function mount(el, v = {}) {
    if (!el) return;
    el._pl = { country: v.country || "", city: v.city || "", gender: v.gender || "" };
    if (!mounted.has(el)) {
      mounted.add(el);
      el.addEventListener("click", (e) => {
        const s = e.target.closest("[data-sex]"), p = e.target.closest("[data-pick]");
        if (s) { el._pl.gender = el._pl.gender === s.dataset.sex ? "" : s.dataset.sex; draw(el); }
        else if (p) open(p.dataset.pick, el._pl, () => draw(el), !!el.closest("#screen-name"));
      });
    }
    draw(el);
    if (more === null) has().then((ok) => { if (ok) draw(el); });
    if (el._pl.city && !window.PlaceCities) cities().then(() => draw(el), () => {});
  }
  // what goes into the profile row (city and gender only when the database knows them)
  function row(el) { const v = el?._pl || {}; return { country: v.country || null, ...(more ? { city: v.city || null, gender: v.gender || null } : {}) }; }
  new MutationObserver(() => mounted.forEach((el) => (el.isConnected || el.closest("section") ? draw(el) : mounted.delete(el)))).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ---------- the page with all the flags, then the cities of that flag ---------- */
  let page = null;
  const plain = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0652\u0640\u200c]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ك/g, "ک").replace(/[يى]/g, "ی").replace(/ة/g, "ه").trim();
  // the lands people here most likely look for stand first: Kurdistan and its neighbours, and where the phone is
  function first() {
    let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
    const at = { "Asia/Baghdad": "IQ", "Asia/Tehran": "IR", "Europe/Istanbul": "TR", "Asia/Damascus": "SY", "Europe/Berlin": "DE", "Europe/London": "GB", "Europe/Paris": "FR", "Europe/Madrid": "ES", "Europe/Stockholm": "SE", "Europe/Amsterdam": "NL", "Europe/Oslo": "NO", "Europe/Vienna": "AT", "Asia/Riyadh": "SA", "Asia/Dubai": "AE", "Africa/Cairo": "EG", "Asia/Amman": "JO", "Asia/Beirut": "LB" }[z] || (/^America\/(New_York|Chicago|Denver|Los_Angeles|Detroit|Phoenix)/.test(z) ? "US" : "");
    const lang = { en: ["KD", "IQ", at].filter((c) => c), ckb: ["KD", "IQ", "IR", "TR", "SY"], ar: ["IQ", "KD", "SY", "SA", "AE", "EG"], fa: ["IR", "AF", "KD"], tr: ["TR", "KD"], de: ["DE", "AT", "CH"], fr: ["FR", "BE", "CH"], es: ["ES", "MX", "AR"] }[uiLang] || [];
    return [...new Set([...(at === "IQ" ? ["KD", "IQ"] : []), ...(/^(ckb|en)$/.test(uiLang) ? lang : [at, ...lang])].filter(Boolean))];
  }
  function shut() { if (!page) return; page.remove(); page = null; }
  const close = () => { if (!page) return; if (history.state?.pl) history.back(); shut(); };
  addEventListener("popstate", (e) => { if (!e.state?.pl) shut(); });   // the phone's Back closes it too
  function open(step, v, changed, night) {
    shut();
    const light = document.documentElement.dataset.theme === "light" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: light)").matches);
    page = document.createElement("div"); page.id = "pl"; page.className = light && !night ? "day" : ""; page.setAttribute("role", "dialog"); page.setAttribute("aria-modal", "true");
    document.body.append(page); history.pushState({ pv: 1, pl: 1 }, "");
    (step === "c" && v.country ? cityStep : flagStep)(v, changed);
  }
  function frame(title, ph, later) {
    page.setAttribute("aria-label", title);
    page.innerHTML = `<div class="in"><div class="tp"><button type="button" class="rd" data-x aria-label="${esc(t("pl_close"))}">${X}</button><h2>${title}</h2>${later ? `<button type="button" class="lt" data-x>${esc(t("pl_later"))}</button>` : `<span style="width:44px"></span>`}</div>
      <input type="search" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" maxlength="40" dir="auto" placeholder="${esc(ph)}" aria-label="${esc(ph)}"></div><div class="ls"><div class="in"></div></div>`;
    page.querySelectorAll("[data-x]").forEach((b) => b.addEventListener("click", close));
    return [page.querySelector("input"), page.querySelector(".ls .in"), page.querySelector(".ls")];
  }
  function flagStep(v, changed) {
    const [inp, box, ls] = frame(esc(t("pl_pickF")), t("pl_find")), top = first();
    const all = Object.keys(KU).map((c) => ({ c, n: nameOf(c) })).sort((a, b) => a.n.localeCompare(b.n, uiLang));
    const list = [...top.map((c) => all.find((x) => x.c === c)), ...all.filter((x) => !top.includes(x.c))];
    box.innerHTML = `${v.country ? `<button type="button" class="dl" data-del>${esc(t("pl_del"))}</button>` : ""}<div class="gr">${list.map(({ c, n }) => `<button type="button" data-c="${c}" class="${c === v.country ? "on" : ""}"><span class="f">${flag(c)}</span><span class="n">${esc(n)}</span></button>`).join("")}</div><div class="no" hidden>${esc(t("pl_none"))}</div>`;
    const tiles = [...box.querySelectorAll("[data-c]")].map((b) => ({ b, h: plain([b.dataset.c, KU[b.dataset.c], nameOf(b.dataset.c), nameOf(b.dataset.c, "en"), nameOf(b.dataset.c, "ar")].join("|")) }));
    const look = () => { const q = plain(inp.value); let n = 0; for (const x of tiles) { const ok = x.h.includes(q); x.b.hidden = !ok; n += ok; } box.querySelector(".no").hidden = !!n; ls.scrollTop = 0; };
    const pick = async (c) => { if (c !== v.country) v.city = ""; v.country = c; changed(v); if (!c || !(await has())) return close(); if (page) cityStep(v, changed); };
    inp.addEventListener("input", look);
    inp.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; e.preventDefault(); const x = inp.value.trim() && tiles.find((y) => !y.b.hidden); if (x) pick(x.b.dataset.c); });
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) pick(b.dataset.c); else if (e.target.closest("[data-del]")) pick(""); });
  }
  async function cityStep(v, changed) {
    const [inp, box, ls] = frame(`${flag(v.country)} ${esc(t("pl_pickC"))}`, t("pl_findC"), true), here = page;
    const P = await cities().catch(() => null); if (page !== here || !inp.isConnected) return;
    const list = P ? P.of(v.country) : [], hay = P ? list.map(P.hay) : [], norm = P ? P.plain : plain;
    const pick = (c) => { v.city = c; changed(v); close(); };
    const write = () => { const x = inp.value.replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 40); return x.length < 2 ? "" : P?.known(v.country, x) || x; };
    const show = () => {
      const q = norm(inp.value), hit = list.filter((_, i) => hay[i].includes(q)), mine = inp.value.trim(), exact = mine && hit.some((n) => P.hay(n).split("|").includes(q));
      box.innerHTML = `${v.city && !mine ? `<button type="button" class="dl" data-del>${esc(t("pl_del"))}</button>` : ""}<div class="ro">${hit.map((n) => `<button type="button" data-n="${esc(n)}" class="${n === v.city ? "on" : ""}">${PIN}<bdi>${esc(cityName(n))}</bdi></button>`).join("")}${mine.length > 1 && !exact ? `<button type="button" class="us" data-own>${PIN}<bdi>${esc(t("pl_use", { x: mine }))}</bdi></button>` : ""}</div>${hit.length || mine.length > 1 ? "" : `<div class="no">${esc(t("pl_findC"))}</div>`}`;
      ls.scrollTop = 0;
    };
    show(); inp.addEventListener("input", show);
    inp.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; e.preventDefault(); const c = write(); if (c) pick(c); });
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) pick(b.dataset.n); else if (e.target.closest("[data-own]")) { const c = write(); if (c) pick(c); } else if (e.target.closest("[data-del]")) pick(""); });
  }

  /* ---------- on a profile: "city, country" and ♂ ♀ in one small line under the ID ---------- */
  const seen = new Map();   // other people's (they come together with the look of their profile: pro-pages.js)
  const know = (id, d) => { seen.set(id, { city: d?.city || "", gender: d?.gender || "" }); if (seen.size > 300) seen.delete(seen.keys().next().value); };
  function paint(root, p) {
    const at = root?.querySelector(".pp-loc"); if (!at || !p) return;
    const m = (p.id && seen.get(p.id)) || (typeof pfMemo !== "undefined" && p.id && p.id !== me?.id && pfMemo.get(p.id)?.more) || {}, city = p.city ?? m.city, g = p.gender ?? m.gender;
    at.hidden = !city && !SEX[g];
    at.innerHTML = (city ? `${PIN}<span dir="auto">${esc([cityName(city), p.country ? nameOf(p.country) : ""].filter(Boolean).join(RTL.has(uiLang) ? "، " : ", "))}</span>` : "") + (SEX[g] ? `<i class="pp-sex" role="img" aria-label="${esc(t("pl_" + g))}">${SEX[g]}</i>` : "");
    if (city && !window.PlaceCities && uiLang !== "en") cities().then(() => { if (at.isConnected) paint(root, p); }, () => {});
  }

  /* ---------- ⚙️ Settings → account: change them later ---------- */
  const settingsRow = () => `<button type="button" id="me-place">${esc(t("pl_row"))}<span class="end">${profile?.country ? flag(profile.country) : ""}</span><span class="chev">›</span></button>`;
  function openRow() {
    openSheet(`<h1>${esc(t("pl_row"))}</h1><div id="pl-set"></div><div style="height:18px"></div><button type="button" class="btn block" id="pl-save">${esc(t("save"))}</button>`);
    const el = document.getElementById("pl-set"), b = document.getElementById("pl-save"); mount(el, profile || {});
    b.addEventListener("click", async () => {
      b.disabled = true;
      try {
        const { data, error } = await sb.from("profiles").update(row(el)).eq("id", me.id).select().single(); if (error) throw error;
        profile = data; profileCache.set(profile.id, profile); closeSheet(); toast(t("profileSaved"));
        const end = document.querySelector("#me-place .end"); if (end) end.innerHTML = profile.country ? flag(profile.country) : "";
        for (const k in tabShownAt) delete tabShownAt[k];
      } catch (err) { b.disabled = false; toast(t("error") + (err?.message || err)); }
    });
  }
  document.addEventListener("click", (e) => { if (e.target.closest?.("#me-place")) openRow(); });

  window.Places = { has, mount, row, name: nameOf, know, paint, settingsRow, codes: Object.keys(KU) };
  mount(document.getElementById("name-place"), {});
})();
