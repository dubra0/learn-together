/* 🔍 Find people + 🪪 10-digit IDs (needs supabase/update-33-ids-names-search.sql)
   - the 🔍 at the top of the feed opens the search: people I looked for last, who is live now, active people
   - type the start of a name ("a" → everyone whose name starts with a) or the digits of an ID
   - every profile shows its ID under the name (tap it to copy) */
(() => {
  const W = {
    en: { ps_ph: "Name or ID", ps_none: "Nobody found", ps_recent: "Recent", ps_live: "Live now", ps_people: "Active people", ps_clear: "Clear", idLbl: "ID", nameTaken: "❌ This name is taken — please choose another one" },
    ckb: { ps_ph: "ناو یان ID", ps_none: "کەس نەدۆزرایەوە", ps_recent: "دوایین گەڕانەکان", ps_live: "ئێستا لە لایڤن", ps_people: "کەسە چالاکەکان", ps_clear: "سڕینەوە", idLbl: "ID", nameTaken: "❌ ئەم ناوە کەسێکی تر هەیەتی، تکایە ناوێکی تر هەڵبژێرە" },
    ar: { ps_ph: "الاسم أو المعرّف", ps_none: "لم يتم العثور على أحد", ps_recent: "عمليات البحث الأخيرة", ps_live: "مباشر الآن", ps_people: "أشخاص نشطون", ps_clear: "مسح", idLbl: "ID", nameTaken: "❌ هذا الاسم مستخدم — اختر اسماً آخر" },
    tr: { ps_ph: "İsim veya ID", ps_none: "Kimse bulunamadı", ps_recent: "Son aramalar", ps_live: "Şimdi canlı", ps_people: "Aktif kişiler", ps_clear: "Temizle", idLbl: "ID", nameTaken: "❌ Bu isim alınmış — başka bir isim seç" },
    fa: { ps_ph: "نام یا ID", ps_none: "کسی پیدا نشد", ps_recent: "جستجوهای اخیر", ps_live: "اکنون زنده", ps_people: "افراد فعال", ps_clear: "پاک کردن", idLbl: "ID", nameTaken: "❌ این نام گرفته شده — نام دیگری انتخاب کن" },
    de: { ps_ph: "Name oder ID", ps_none: "Niemand gefunden", ps_recent: "Zuletzt gesucht", ps_live: "Jetzt live", ps_people: "Aktive Leute", ps_clear: "Löschen", idLbl: "ID", nameTaken: "❌ Dieser Name ist vergeben — bitte wähle einen anderen" },
    fr: { ps_ph: "Nom ou ID", ps_none: "Personne trouvé", ps_recent: "Recherches récentes", ps_live: "En direct", ps_people: "Personnes actives", ps_clear: "Effacer", idLbl: "ID", nameTaken: "❌ Ce nom est déjà pris — choisis-en un autre" },
    es: { ps_ph: "Nombre o ID", ps_none: "No se encontró a nadie", ps_recent: "Búsquedas recientes", ps_live: "En vivo ahora", ps_people: "Personas activas", ps_clear: "Borrar", idLbl: "ID", nameTaken: "❌ Ese nombre ya está en uso — elige otro" },
  };
  // 💎 the shop of nice IDs (update-40)
  const N = {
    en: { ps_niceTitle: "Nice IDs", ps_buy: "Buy", ps_sold: "Sold", ps_mine: "Yours ✅",
      ps_buyQ: "Buy the ID {id} for {p} coins? Your ID becomes {id}.", ps_bought: "🎉 Your ID is now {id}!", ps_noCoins: "🪙 You don't have enough coins", ps_myId: "Your ID: {id}", ps_segTags: "ID backgrounds", ps_segIds: "Special IDs" },
    ckb: { ps_niceTitle: "ID ـی جوان", ps_buy: "کڕین", ps_sold: "نەماوە", ps_mine: "هی تۆیە ✅",
      ps_buyQ: "ID ـی {id} بە {p} کۆین دەکڕیت؟ ID ـەکەت دەبێتە {id}.", ps_bought: "🎉 ئێستا ID ـەکەت {id} ـە!", ps_noCoins: "🪙 کۆینی پێویستت نییە", ps_myId: "ID ـەکەت: {id}", ps_segTags: "باکگراوندی ID", ps_segIds: "ID ـی تایبەت" },
    ar: { ps_niceTitle: "معرّفات مميزة", ps_buy: "شراء", ps_sold: "مُباع", ps_mine: "لك ✅",
      ps_buyQ: "شراء المعرّف {id} بـ {p} عملة؟ سيصبح معرّفك {id}.", ps_bought: "🎉 معرّفك الآن {id}!", ps_noCoins: "🪙 عملاتك لا تكفي", ps_myId: "معرّفك: {id}", ps_segTags: "خلفيات ID", ps_segIds: "معرّفات مميزة" },
  };
  // 🆕 IDs the admin added in the last 7 days (update-63)
  const NW = { en: { ps_newBar: "🆕 {n} new ID added!", ps_newBars: "🆕 {n} new IDs added!" },
    ckb: { ps_newBar: "🆕 {n} ID ـی نوێ زیاد کرا!", ps_newBars: "🆕 {n} ID ـی نوێ زیاد کران!" },
    ar: { ps_newBar: "🆕 تمت إضافة {n} معرّف جديد!", ps_newBars: "🆕 تمت إضافة {n} معرّفات جديدة!" } };
  // 1️⃣ every person can buy only one special ID (the server checks it too, update-85)
  const ONE = { en: { ps_one: "Each person can buy only 1 special ID.", ps_haveOne: "You already have a special ID. Each person can buy only 1." },
    ckb: { ps_one: "هەر کەسێک تەنها دەتوانێت 1 ID ـی تایبەت بکڕێت.", ps_haveOne: "تۆ ID ـی تایبەتت هەیە. هەر کەسێک تەنها دەتوانێت 1 دانە بکڕێت." },
    ar: { ps_one: "يمكن لكل شخص شراء معرّف مميز واحد فقط.", ps_haveOne: "لديك معرّف مميز بالفعل. يمكن لكل شخص شراء واحد فقط." },
    tr: { ps_one: "Herkes yalnızca 1 özel ID satın alabilir.", ps_haveOne: "Zaten özel bir ID'n var. Herkes yalnızca 1 tane satın alabilir." },
    fa: { ps_one: "هر نفر فقط می‌تواند ۱ ID ویژه بخرد.", ps_haveOne: "تو از قبل یک ID ویژه داری. هر نفر فقط می‌تواند ۱ عدد بخرد." },
    de: { ps_one: "Jede Person kann nur 1 besondere ID kaufen.", ps_haveOne: "Du hast schon eine besondere ID. Jede Person kann nur 1 kaufen." },
    fr: { ps_one: "Chaque personne peut acheter un seul ID spécial.", ps_haveOne: "Tu as déjà un ID spécial. Chaque personne peut en acheter un seul." },
    es: { ps_one: "Cada persona puede comprar solo 1 ID especial.", ps_haveOne: "Ya tienes un ID especial. Cada persona puede comprar solo 1." } };
  try { for (const [l, o] of Object.entries(ONE)) if (N[l]) Object.assign(N[l], o); else N[l] = o; } catch {}
  try { for (const [l, o] of Object.entries(NW)) if (N[l]) Object.assign(N[l], o); else N[l] = o; } catch {}
  try { for (const [l, o] of Object.entries(N)) if (W[l]) Object.assign(W[l], o); else W[l] = o; } catch {}
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .feed-top .srch{position:absolute;left:12px;top:calc(8px + env(safe-area-inset-top));width:34px;height:34px;border-radius:12px;border:0;
    background:rgba(255,255,255,.18);color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  .feed-top .srch svg{width:18px;height:18px}
  /* 🔍 the search */
  .ps{min-height:min(74vh,640px)}
  .ps button{font:inherit;cursor:pointer}
  .ps-top{position:sticky;top:-8px;z-index:3;margin:0 -18px;padding:6px 18px 12px;background:linear-gradient(180deg,#1b1330 74%,rgba(27,19,48,0))}
  .ps-bar{display:flex;align-items:center;gap:11px;height:50px;padding-inline:17px 7px;border-radius:999px;border:1px solid rgba(245,201,90,.5);background:rgba(255,255,255,.055);cursor:text;transition:border-color .2s,box-shadow .2s}
  .ps-bar:focus-within{border-color:#f5c95a;box-shadow:0 0 0 4px rgba(245,201,90,.13)}
  .ps-bar > svg{flex:none;width:20px;height:20px;color:#f5c95a}
  .ps-bar #ps-in{flex:1;min-width:0;height:100%;margin:0;padding:0;border:0;outline:0;border-radius:0;background:none;box-shadow:none;color:var(--ink);font:inherit;font-size:1rem;-webkit-appearance:none;appearance:none}
  .ps-bar #ps-in::placeholder{color:var(--muted)}
  .ps-bar #ps-in::-webkit-search-cancel-button{display:none}
  .ps-x{flex:none;width:36px;height:36px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(245,201,90,.14);color:#f5dfa8}
  .ps-x[hidden]{display:none}.ps-x svg{width:16px;height:16px}
  .ps-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 2px 10px;font-size:.88rem;font-weight:900;color:#ecd5a0}
  .ps-h button{min-height:32px;padding:0 6px;border:0;background:none;color:var(--muted);font-size:.8rem;font-weight:700}
  .ps-strip{display:flex;gap:14px;margin:0 -18px;padding:2px 18px 8px;overflow-x:auto;scrollbar-width:none}
  .ps-strip::-webkit-scrollbar{display:none}
  .ps-b{flex:none;width:66px;display:grid;justify-items:center;gap:6px;padding:0;border:0;background:none;color:var(--ink)}
  .ps-b span.n{max-width:66px;font-size:.75rem;font-weight:700;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ps-ring{position:relative;flex:none;padding:2px;border-radius:50%;background:linear-gradient(160deg,#fff4c9,#f5c95a 45%,#a8701c)}
  .ps-ring .av{display:grid;width:48px;height:48px;font-size:1.1rem;border:2px solid #17102a;background:#2d1f45;color:#ffd98a}
  .ps-b .ps-ring .av{width:58px;height:58px;font-size:1.3rem}
  .ps-ring.on{background:conic-gradient(#ff5b6e,#f5c95a,#ff3d57,#f5c95a,#ff5b6e)}
  .ps-ring em{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);padding:0 7px;border-radius:999px;background:#ef3350;color:#fff;font-style:normal;font-size:.56rem;font-weight:900;line-height:1.7;letter-spacing:.5px;border:1.5px solid #17102a}
  .ps-rows{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
  .ps-row{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:20px;border:1px solid rgba(245,201,90,.16);background:linear-gradient(100deg,rgba(245,201,90,.09),rgba(255,255,255,.03) 60%);cursor:pointer}
  .ps-row:active{background:rgba(245,201,90,.14)}
  .ps-row .info{flex:1;min-width:0}
  .ps-row .name{display:flex;align-items:center;gap:5px;font-size:.95rem;font-weight:800}
  .ps-row .name bdi{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ps-row .name > :not(bdi){flex:none}
  .ps-row .id{margin-top:2px;color:var(--muted);font-size:.78rem;font-variant-numeric:tabular-nums}
  .ps-row .id:not(:has(.nid)){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ps-row .id .nid{padding:0 9px;font-size:.74rem;letter-spacing:1px}
  .ps-row mark{background:none;color:#ffd76a;font-weight:900}
  .ps-f{flex:none;min-height:38px;padding:0 14px;border:0;border-radius:999px;background:linear-gradient(160deg,#fff4c9,#f5c95a 45%,#c08a2c);color:#2a1a00;font-size:.82rem;font-weight:900;white-space:nowrap}
  .ps-f.on{background:none;box-shadow:inset 0 0 0 1px rgba(245,201,90,.4);color:#ecd5a0}
  .ps-f:disabled{opacity:.5}
  .ps-no{display:grid;justify-items:center;gap:12px;padding:46px 10px;color:var(--muted);font-weight:700}
  .ps-no svg{width:44px;height:44px;color:#c9982f}
  .ps-busy{opacity:.55;transition:opacity .15s}
  .ps button:focus-visible{outline:2px solid #f5c95a;outline-offset:2px}
  .pf2-idline{display:inline-flex;align-items:center;gap:6px;margin:2px 0 0;padding:2px 0;border:0;background:none;color:var(--muted);font:inherit;font-size:.8rem;
    font-weight:700;font-variant-numeric:tabular-nums;cursor:pointer}
  .pf2-idline::after{content:"📋";font-size:.75rem;opacity:.7}
  /* 💎 nice IDs: a moving, shining background (gold = 1111, purple = 1212, blue-green = 1122) */
  .nid{display:inline-flex;align-items:center;gap:4px;padding:2px 11px;border-radius:999px;color:#fff;font-weight:900;letter-spacing:1.5px;font-variant-numeric:tabular-nums;
    position:relative;overflow:hidden;background-size:220% 100%;animation:nidshift 4s linear infinite;text-shadow:0 1px 2px rgba(0,0,0,.35);vertical-align:middle;isolation:isolate}
  .nid::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);transform:translateX(-100%);animation:nidshine 2.6s ease-in-out infinite;z-index:-1}
  .nid.t1{background-image:linear-gradient(90deg,#b45309,#f59e0b,#fde047,#f59e0b,#ef4444,#b45309);box-shadow:0 0 14px rgba(245,158,11,.65),inset 0 0 0 1px rgba(255,255,255,.35)}
  .nid.t2{background-image:linear-gradient(90deg,#6d28d9,#ec4899,#8b5cf6,#3b82f6,#6d28d9);box-shadow:0 0 12px rgba(139,92,246,.55),inset 0 0 0 1px rgba(255,255,255,.3)}
  .nid.t3{background-image:linear-gradient(90deg,#0e7490,#06b6d4,#10b981,#3b82f6,#0e7490);box-shadow:0 0 10px rgba(6,182,212,.5),inset 0 0 0 1px rgba(255,255,255,.3)}
  @keyframes nidshift{to{background-position:220% 0}}
  @keyframes nidshine{0%,60%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
  @media (prefers-reduced-motion:reduce){.nid,.nid::after{animation:none}}
  .pf2-idline.nice{padding:0}.pf2-idline.nice::after{content:none}
  .ni-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}
  .ni{--g:#f5c95a;display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 6px 12px;border-radius:18px;cursor:pointer;font:inherit;color:#f6efe0;position:relative;overflow:hidden;
    border:1px solid color-mix(in srgb,var(--g) 55%,transparent);background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--g) 24%,transparent),transparent 70%),#1b1424}
  .ni.t2{--g:#d9a2ff}.ni.t3{--g:#7fdcf0}
  .ni small{font-size:.7rem;font-weight:800;letter-spacing:3px;color:var(--g)}
  .ni b{direction:ltr;font:900 1.75rem/1.2 Cinzel,Georgia,serif;letter-spacing:3px;background:linear-gradient(180deg,#fff 20%,var(--g));-webkit-background-clip:text;background-clip:text;color:transparent}
  .ni span.p{margin-top:4px;font-size:.78rem;font-weight:900;background:rgba(0,0,0,.35);border-radius:999px;padding:3px 10px}
  .ni.sold{filter:grayscale(.8);opacity:.55;cursor:default}.ni.sold b{text-decoration:line-through}.ni.mine{outline:2px solid var(--g);outline-offset:-2px}
  .ni.lock{opacity:.55}.ni-one{margin-top:4px;color:#ecd5a0;font-size:.8rem;font-weight:800}
  .ni-seg{margin-bottom:12px}
  .ni-page{display:grid;gap:12px}.ni-page[data-page="ids"]{display:block}.ni-page[hidden]{display:none}
  .ni-new{position:absolute;top:10px;inset-inline-end:-30px;transform:rotate(40deg);width:110px;text-align:center;z-index:3;pointer-events:none;
    font-size:.66rem;font-weight:900;letter-spacing:1px;padding:3px 0;color:#fff;background:linear-gradient(90deg,#16a34a,#22c55e);
    box-shadow:0 2px 8px rgba(34,197,94,.55);animation:niNew 1.6s ease-in-out infinite}
  html[dir="rtl"] .ni-new{transform:rotate(-40deg)}
  @keyframes niNew{50%{filter:brightness(1.35)}}
  .ni-newbar{display:flex;align-items:center;gap:8px;margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.45);color:#c9f7d8;font-size:.85rem;font-weight:800}
  @media (prefers-reduced-motion:reduce){.ni-new{animation:none}}`;
  document.head.appendChild(css);

  const idCache = new Map(), styleCache = new Map();
  // ⚡ IDs + badge looks seen before are kept on the phone, so the badge shows the moment a profile opens
  const ID_KEY = "pid_cache";
  try { for (const [u, [pid, st]] of Object.entries(JSON.parse(localStorage.getItem(ID_KEY) || "{}"))) { if (pid) idCache.set(u, pid); if (st != null) styleCache.set(u, st); } } catch {}   // st = the ID background ("" = none)
  // ⚡ my own ID background gets ready soon after the opening: my profile then shows it, and VIP beside it, at once (no jump)
  setTimeout(async () => { try { await afterFeed(); if (me && !slowNet && window.IdTags?.has(styleCache.get(me.id))) IdTags.ready().catch(() => {}); } catch {} }, 2500);
  let idSaveT = 0;
  const saveIds = () => { clearTimeout(idSaveT); idSaveT = setTimeout(() => { try { const o = {}; let n = 0; for (const [u, pid] of [...idCache].reverse()) { if (n++ >= 300) break; o[u] = [pid, styleCache.get(u) ?? null]; } localStorage.setItem(ID_KEY, JSON.stringify(o)); } catch {} }, 800); };
  const fmtId = (n) => String(n || "");
  // 💎 which kind of nice ID (normal IDs have 10 digits)
  const niceTier = (id) => {
    const s = String(id || ""); if (!s || s.length >= 10) return "";
    if (/^(\d)\1{3}$/.test(s)) return "t1";          // 8888
    if (/^(\d)(\d)\1\2$/.test(s)) return "t2";       // 1212
    return "t3";                                     // 1122 and the rest
  };
  const idBadge = (id) => { const k = niceTier(id); return k ? `<span class="nid ${k}">💎 ${esc(fmtId(id))}</span>` : esc(fmtId(id)); };

  let niPage = "tags";   // which half of the "VIP ID" tab is open: the moving backgrounds, or the special numbers
  async function openNiceIds() {
    const two = !!window.IdTags;
    openSheet(`<h1>💎 ${esc(t("ps_niceTitle"))}</h1>
      ${two ? `<div class="vf-seg ni-seg"><button type="button" data-np2="tags">🪪 ${esc(t("ps_segTags"))}</button><button type="button" data-np2="ids">💎 ${esc(t("ps_segIds"))}</button></div>` : ""}
      <div class="ni-page" data-page="tags" hidden></div>
      <div class="ni-page" data-page="ids"><div class="muted small" id="ni-me"></div>
      <div id="ni-list"><div class="empty">…</div></div></div>`);
    const seg = document.querySelector(".ni-seg"), pages = [...document.querySelectorAll(".ni-page")], box = document.getElementById("ni-list");
    const pidQ = sb.rpc("public_id_of", { p_user: me.id }).then((r) => { if (r.data) idCache.set(me.id, r.data); return r.data || idCache.get(me.id); }, () => idCache.get(me.id));
    const go = (p) => {
      niPage = p; seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.np2 === p)); pages.forEach((x) => { x.hidden = x.dataset.page !== p; });
      if (p !== "tags") pages[0].innerHTML = "";
      else (idCache.has(me.id) ? Promise.resolve(idCache.get(me.id)) : pidQ).then((pid) => { if (niPage === "tags" && pages[0].isConnected) IdTags.renderShop(pages[0], pid, () => go("ids")); });
    };
    if (two) { seg.addEventListener("click", (e) => { const b = e.target.closest("[data-np2]"); if (b && b.dataset.np2 !== niPage) go(b.dataset.np2); }); go(niPage); }
    const [list, pid] = await Promise.all([sb.rpc("list_nice_ids"), pidQ]);
    if (!box?.isConnected) return;
    if (pid && document.getElementById("ni-me")) document.getElementById("ni-me").textContent = t("ps_myId", { id: String(pid) });
    if (list.error) return showNetFail(box, list.error, openNiceIds);
    const rows = list.data || [];
    const newN = rows.filter((r) => r.is_new).length;   // 🆕 added by the admin in the last 7 days (comes first in the list)
    const have = rows.some((r) => r.mine);   // 1️⃣ I bought one already: the others can be seen, not bought
    box.innerHTML = `<div class="ni-one">${esc(t(have ? "ps_haveOne" : "ps_one"))}</div>${newN ? `<div class="ni-newbar">${esc(t(newN === 1 ? "ps_newBar" : "ps_newBars", { n: String(newN) }))}</div>` : ""}<div class="ni-grid">${rows.map((r) => `<button type="button" class="ni ${niceTier(r.id) || "t3"} ${r.mine ? "mine" : r.sold ? "sold" : have ? "lock" : ""}" data-ni="${r.id}" data-np="${r.price}" ${r.sold && !r.mine ? "disabled" : ""}>
      ${r.is_new ? `<span class="ni-new">NEW</span>` : ""}<small>ID</small><b>${esc(String(r.id))}</b><span class="p">${r.mine ? esc(t("ps_mine")) : r.sold ? esc(t("ps_sold")) : `🪙 ${Number(r.price).toLocaleString("en-US")}`}</span></button>`).join("")}</div>`;
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-ni]"); if (!b || b.classList.contains("sold") || b.classList.contains("mine")) return;
      if (have) return toast(t("ps_haveOne"));
      const id = b.dataset.ni, p = Number(b.dataset.np).toLocaleString("en-US");
      if (!confirm(t("ps_buyQ", { id, p }).replaceAll("{id}", id) + "\n\n" + t("ps_one"))) return;   // the ID stands in the question twice
      b.disabled = true;
      const { data, error } = await sb.rpc("buy_nice_id", { p_id: Number(id) });
      if (error) { b.disabled = false; return toast(t("error") + error.message); }
      const r = (Array.isArray(data) ? data[0] : data) || {};
      if (r.o_status === "ok") {
        idCache.set(me.id, Number(id));
        toast(t("ps_bought", { id }));
        if (typeof loadWallet === "function") loadWallet().catch(() => {});
        niPage = "tags";   // 🎁 the 50 backgrounds are free now: show them at once
        closeSheet(); openNiceIds();
      } else { b.disabled = false; toast(t({ no_coins: "ps_noCoins", one_only: "ps_haveOne" }[r.o_status] || "ps_sold")); if (r.o_status === "sold" || r.o_status === "one_only") { closeSheet(); openNiceIds(); } }
    });
  }

  const svgI = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = { find: svgI('<circle cx="11" cy="11" r="6.800"/><path d="m20 20-4-4"/>'), x: svgI('<path d="m6 6 12 12M18 6 6 18"/>') };
  // the last 12 people I opened from the search (only on this phone)
  const REC_KEY = "ps_recent";
  const recent = () => { try { const a = JSON.parse(localStorage.getItem(REC_KEY) || "[]"); return Array.isArray(a) ? a.filter((r) => r && r.id && !blocked.has(r.id)) : []; } catch { return []; } };
  function remember(id) {
    const p = profileCache.get(id), old = recent(), was = old.find((r) => r.id === id);
    const one = p ? { id, n: String(p.name || "").slice(0, 40), a: p.avatar_url || null } : was; if (!one) return;
    try { localStorage.setItem(REC_KEY, JSON.stringify([one, ...old.filter((r) => r.id !== id)].slice(0, 12))); } catch {}
  }
  const liveNow = (rows) => (rows || []).filter((r) => r.host_id !== me?.id && !r.is_private && !blocked.has(r.host_id) && liveAlive(r) && (!r.starts_at || new Date(r.starts_at).getTime() <= srvNow())).slice(0, 12);
  // active people: one small question to the server, kept for 6 hours
  const SUG_KEY = "ps_sug";
  const useful = (rows) => rows.filter((p) => p.id !== me?.id && !blocked.has(p.id) && !following.has(p.id)).slice(0, 10);
  function suggestCache() {
    try { const o = JSON.parse(localStorage.getItem(SUG_KEY) || "null"); if (!o || Date.now() - o.at > 6 * 3600e3) return null; o.rows.forEach((p) => { if (!profileCache.has(p.id)) profileCache.set(p.id, p); }); return useful(o.rows); } catch { return null; }
  }
  async function suggest() {
    const { data } = await sb.from("profiles").select(PROFILE_COLS).eq("banned", false).order("xp", { ascending: false }).limit(20);
    if (!data) return null;
    data.forEach((p) => profileCache.set(p.id, p));
    try { localStorage.setItem(SUG_KEY, JSON.stringify({ at: Date.now(), rows: data })); } catch {}
    return useful(data);
  }
  // one person: photo in a gold ring, name (what I typed is gold), flag, level, ID, follow
  function rowHtml(p, q = "") {
    const nm = String(p.name || ""), isNum = /^\d+$/.test(q), pid = idCache.get(p.id), num = fmtId(pid), on = following.has(p.id);
    const name = q && !isNum && nm.toLowerCase().startsWith(q.toLowerCase()) ? `<mark>${esc(nm.slice(0, q.length))}</mark>${esc(nm.slice(q.length))}` : esc(nm);
    const id = !pid ? esc(langsLine(p)) : niceTier(pid) ? idBadge(pid) : `${esc(t("idLbl"))}: ${isNum && num.startsWith(q) ? `<mark>${esc(q)}</mark>${esc(num.slice(q.length))}` : esc(num)}`;
    return `<div class="ps-row" data-ps="${esc(p.id)}"><span class="ps-ring">${avHtml(p.name, p.avatar_url, "md")}</span>
      <div class="info"><div class="name"><bdi>${name}</bdi><span>${flag(p.country)}</span>${lvHtml(p)}</div><div class="id">${id}</div></div>
      ${p.id === me?.id ? "" : `<button type="button" class="ps-f ${on ? "on" : ""}" data-psf="${esc(p.id)}">${esc(t(on ? "pf_following" : "pf_follow"))}</button>`}</div>`;
  }

  window.PeopleSearch = {
    openNiceIds, niceTier, idBadge,
    // 🪪 put the ID under the name on a profile
    async fillId(root, userId) {
      const el = root.querySelector(".pf2-idline"); if (!el || !userId) return;
      let id = idCache.get(userId);
      const known = id != null && styleCache.has(userId);
      // ask the server in the background; shown at once from what we already know, redrawn only if it changed
      const fresh = Promise.all([
        sb.rpc("public_id_of", { p_user: userId }).then((r) => (r.error ? null : r.data), () => null),
        sb.rpc("id_tag_of", { p_user: userId }).then((r) => (r.error ? undefined : r.data || ""), () => undefined),   // no answer: keep what we know
      ]).then(([pid, tg]) => {
        if (pid == null) return;
        const tag = tg === undefined ? styleCache.get(userId) || "" : tg;
        const changed = pid !== idCache.get(userId) || tag !== styleCache.get(userId);
        idCache.set(userId, pid); styleCache.set(userId, tag); saveIds();
        if (changed && known && el.isConnected) window.PeopleSearch.fillId(root, userId);
      });
      if (!known) { await fresh; id = idCache.get(userId); }
      if (!id || !el.isConnected) return;
      const tag = styleCache.get(userId), num = fmtId(id);
      el.hidden = false;
      el.onclick = async (e) => { e.stopPropagation(); try { await navigator.clipboard.writeText(num); toast(t("copied")); } catch { prompt(t("idLbl"), num); } };
      const plain = () => {
        window.IdTags?.clear(el); el.classList.remove("idtag"); el.classList.toggle("nice", !!niceTier(id));
        if (niceTier(id)) el.innerHTML = idBadge(id); else el.textContent = `${t("idLbl")}: ${num}`;   // 💎 a bought nice ID shines
        window.MePlus?.besideId?.(el);   // VIP next to it
      };
      // 🪪 the background this person bought (id-tags.js); until its files are here the ID is plain text
      if (!window.IdTags?.has(tag)) return plain();
      if (!el.querySelector("canvas.idt")) plain();
      try {
        await IdTags.ready();
        if (!el.isConnected || styleCache.get(userId) !== tag || idCache.get(userId) !== id) return;
        el.classList.remove("nice"); el.classList.add("idtag"); await IdTags.render(el, tag, num); window.MePlus?.besideId?.(el);
      } catch (e) { console.warn(e); plain(); }
    },
    // my own background changed in the shop: show it at once on my open profile
    tagChanged(tag) {
      styleCache.set(me.id, tag || ""); saveIds();
      document.querySelectorAll(".pf2.me").forEach((root) => window.PeopleSearch.fillId(root, me.id));
    },
    /* 🔍 the search. Before anything is typed: the people I looked for last, who is live now, and active people */
    open() {
      if (window.ProPages) return window.ProPages.openFind();   // a page of its own (pro-pages.js)
      openSheet(`<div id="ps-host"></div>`); window.PeopleSearch.mount(document.getElementById("ps-host"));
    },
    // draws the search into any place, and gives its bar back
    mount(host) {
      host.innerHTML = `<div class="ps"><div class="ps-top"><div class="ps-bar">${ICON.find}<input id="ps-in" type="search" enterkeyhint="search" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(t("ps_ph"))}" placeholder="${esc(t("ps_ph"))}"><button type="button" class="ps-x" aria-label="${esc(t("ps_clear"))}" hidden>${ICON.x}</button></div></div>
        <div id="ps-list"></div></div>`;
      const inp = host.querySelector("#ps-in"), list = host.querySelector("#ps-list"), x = host.querySelector(".ps-x"), bar = host.querySelector(".ps-bar");
      bar.addEventListener("click", (e) => { if (!e.target.closest("button")) inp.focus(); });
      let seq = 0, timer = 0;
      const start = async () => {
        const my = ++seq, here = () => my === seq && list.isConnected;
        let lives = liveNow(roomsCacheGet()), sug = suggestCache();
        const draw = () => {
          const rec = recent();
          list.innerHTML = (rec.length ? `<div class="ps-h">${esc(t("ps_recent"))}<button type="button" data-psc>${esc(t("ps_clear"))}</button></div>
            <div class="ps-strip">${rec.map((r) => { const p = profileCache.get(r.id); return `<button type="button" class="ps-b" data-ps="${esc(r.id)}"><span class="ps-ring">${avHtml(p?.name || r.n, p ? p.avatar_url : r.a, "md")}</span><span class="n" dir="auto">${esc(p?.name || r.n)}</span></button>`; }).join("")}</div>` : "") +
          (lives.length ? `<div class="ps-h">${esc(t("ps_live"))}</div>
            <div class="ps-strip">${lives.map((r) => `<button type="button" class="ps-b" data-psl="${esc(r.id)}"><span class="ps-ring on">${avHtml(hostName(r), hostPhoto(r), "md")}<em>LIVE</em></span><span class="n" dir="auto">${esc(hostName(r))}</span></button>`).join("")}</div>` : "") +
          (sug?.length ? `<div class="ps-h">${esc(t("ps_people"))}</div><div class="ps-rows">${sug.map((p) => rowHtml(p)).join("")}</div>` : "");
        };
        draw();
        // asked for in the background, only when this phone doesn't have them already
        const [rooms, people] = await Promise.all([roomsCacheGet() ? null : fetchRoomRows().then((r) => r.data, () => null), sug ? null : suggest()]);
        if (!here()) return;
        if (rooms) lives = liveNow(rooms);
        if (people) sug = people;
        if (rooms || people) draw();
        const hosts = lives.map((r) => r.host_id).filter((id) => !profileCache.has(id));
        if (hosts.length) { await loadProfiles(hosts).catch(() => {}); if (here()) draw(); }
      };
      const run = async () => {
        const q = inp.value.trim();
        if (!q) { list.classList.remove("ps-busy"); return start(); }
        const my = ++seq, here = () => my === seq && list.isConnected;
        list.classList.add("ps-busy");
        const { data, error } = await sb.rpc("search_people", { p_q: q });
        if (!here()) return;
        const rows = (data || []).filter((r) => !blocked.has(r.id));
        rows.forEach((r) => idCache.set(r.id, r.public_id));
        if (rows.length) { await loadProfiles(rows.map((r) => r.id)).catch(() => {}); if (!here()) return; }
        list.classList.remove("ps-busy");
        if (error) return showNetFail(list, error, run);
        list.innerHTML = rows.length ? `<div class="ps-rows">${rows.map((r) => profileCache.get(r.id)).filter(Boolean).map((p) => rowHtml(p, q)).join("")}</div>`
          : `<div class="ps-no">${ICON.find}<span>${esc(t("ps_none"))}</span></div>`;
      };
      inp.addEventListener("input", () => { x.hidden = !inp.value; clearTimeout(timer); timer = setTimeout(run, 220); });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
      x.addEventListener("click", (e) => { e.preventDefault(); inp.value = ""; x.hidden = true; clearTimeout(timer); run(); inp.focus(); });
      list.addEventListener("click", async (e) => {
        const f = e.target.closest("[data-psf]");
        if (f) {
          f.disabled = true; await toggleFollow(f.dataset.psf); f.disabled = false;
          const on = following.has(f.dataset.psf); f.classList.toggle("on", on); f.textContent = t(on ? "pf_following" : "pf_follow");
          return;
        }
        if (e.target.closest("[data-psc]")) { try { localStorage.removeItem(REC_KEY); } catch {} return start(); }
        const live = e.target.closest("[data-psl]"), row = e.target.closest("[data-ps]");
        if (live) { closeSheet(); openRoomLink(live.dataset.psl); }
        else if (row) { remember(row.dataset.ps); closeSheet(); openProfile(row.dataset.ps); }
      });
      start();
      return bar;
    },
  };
})();
