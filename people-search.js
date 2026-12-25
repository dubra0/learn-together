/* 🔍 Find people + 🪪 10-digit IDs (needs supabase/update-33-ids-names-search.sql)
   - the 🔍 at the top of the feed opens the search
   - type the start of a name ("a" → everyone whose name starts with a) or the digits of an ID
   - every profile shows its ID under the name (tap it to copy) */
(() => {
  const W = {
    en: { ps_title: "🔍 Find people", ps_ph: "Name or ID", ps_hint: "Type the start of a name, or an ID", ps_none: "Nobody found", idLbl: "ID", nameTaken: "❌ This name is taken — please choose another one" },
    ckb: { ps_title: "🔍 گەڕان بۆ کەسەکان", ps_ph: "ناو یان ID", ps_hint: "سەرەتای ناوێک یان ID ـەکەی بنووسە", ps_none: "کەس نەدۆزرایەوە", idLbl: "ID", nameTaken: "❌ ئەم ناوە کەسێکی تر هەیەتی، تکایە ناوێکی تر هەڵبژێرە" },
    ar: { ps_title: "🔍 ابحث عن أشخاص", ps_ph: "الاسم أو المعرّف", ps_hint: "اكتب بداية الاسم أو المعرّف", ps_none: "لم يتم العثور على أحد", idLbl: "ID", nameTaken: "❌ هذا الاسم مستخدم — اختر اسماً آخر" },
    tr: { ps_title: "🔍 Kişi bul", ps_ph: "İsim veya ID", ps_hint: "Bir ismin başını veya bir ID yaz", ps_none: "Kimse bulunamadı", idLbl: "ID", nameTaken: "❌ Bu isim alınmış — başka bir isim seç" },
    fa: { ps_title: "🔍 پیدا کردن افراد", ps_ph: "نام یا ID", ps_hint: "ابتدای یک نام یا ID را بنویس", ps_none: "کسی پیدا نشد", idLbl: "ID", nameTaken: "❌ این نام گرفته شده — نام دیگری انتخاب کن" },
    de: { ps_title: "🔍 Leute finden", ps_ph: "Name oder ID", ps_hint: "Tippe den Anfang eines Namens oder eine ID", ps_none: "Niemand gefunden", idLbl: "ID", nameTaken: "❌ Dieser Name ist vergeben — bitte wähle einen anderen" },
    fr: { ps_title: "🔍 Trouver des gens", ps_ph: "Nom ou ID", ps_hint: "Tape le début d'un nom, ou un ID", ps_none: "Personne trouvé", idLbl: "ID", nameTaken: "❌ Ce nom est déjà pris — choisis-en un autre" },
    es: { ps_title: "🔍 Buscar personas", ps_ph: "Nombre o ID", ps_hint: "Escribe el inicio de un nombre, o un ID", ps_none: "No se encontró a nadie", idLbl: "ID", nameTaken: "❌ Ese nombre ya está en uso — elige otro" },
  };
  // 💎 the shop of nice IDs (update-40)
  const N = {
    en: { ps_niceTitle: "Nice IDs", ps_niceSub: "Buy a special ID with coins. It replaces your ID (your old ID is gone).", ps_buy: "Buy", ps_sold: "Sold", ps_mine: "Yours ✅",
      ps_buyQ: "Buy the ID {id} for {p} coins? Your ID becomes {id}.", ps_bought: "🎉 Your ID is now {id}!", ps_noCoins: "🪙 You don't have enough coins", ps_myId: "Your ID: {id}", ps_segTags: "ID backgrounds", ps_segIds: "Special IDs" },
    ckb: { ps_niceTitle: "ID ـی جوان", ps_niceSub: "ID ـێکی تایبەت بە کۆین بکڕە. دەبێتە ID ـی تۆ و ID ـە کۆنەکەت نامێنێت.", ps_buy: "کڕین", ps_sold: "نەماوە", ps_mine: "هی تۆیە ✅",
      ps_buyQ: "ID ـی {id} بە {p} کۆین دەکڕیت؟ ID ـەکەت دەبێتە {id}.", ps_bought: "🎉 ئێستا ID ـەکەت {id} ـە!", ps_noCoins: "🪙 کۆینی پێویستت نییە", ps_myId: "ID ـەکەت: {id}", ps_segTags: "باکگراوندی ID", ps_segIds: "ID ـی تایبەت" },
    ar: { ps_niceTitle: "معرّفات مميزة", ps_niceSub: "اشترِ معرّفاً مميزاً بالعملات. يصبح معرّفك (ويختفي القديم).", ps_buy: "شراء", ps_sold: "مُباع", ps_mine: "لك ✅",
      ps_buyQ: "شراء المعرّف {id} بـ {p} عملة؟ سيصبح معرّفك {id}.", ps_bought: "🎉 معرّفك الآن {id}!", ps_noCoins: "🪙 عملاتك لا تكفي", ps_myId: "معرّفك: {id}", ps_segTags: "خلفيات ID", ps_segIds: "معرّفات مميزة" },
  };
  // 🆕 IDs the admin added in the last 7 days (update-63)
  const NW = { en: { ps_newBar: "🆕 {n} new ID added!", ps_newBars: "🆕 {n} new IDs added!" },
    ckb: { ps_newBar: "🆕 {n} ID ـی نوێ زیاد کرا!", ps_newBars: "🆕 {n} ID ـی نوێ زیاد کران!" },
    ar: { ps_newBar: "🆕 تمت إضافة {n} معرّف جديد!", ps_newBars: "🆕 تمت إضافة {n} معرّفات جديدة!" } };
  try { for (const [l, o] of Object.entries(NW)) if (N[l]) Object.assign(N[l], o); else N[l] = o; } catch {}
  try { for (const [l, o] of Object.entries(N)) if (W[l]) Object.assign(W[l], o); else W[l] = o; } catch {}
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .feed-top .srch{position:absolute;left:12px;top:calc(8px + env(safe-area-inset-top));width:34px;height:34px;border-radius:12px;border:0;
    background:rgba(255,255,255,.18);color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  .feed-top .srch svg{width:18px;height:18px}
  .ps-in{width:100%;box-sizing:border-box;margin:4px 0 10px;padding:12px 14px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:1rem}
  .ps-in:focus{outline:none;border-color:var(--brand)}
  .ps-row{display:flex;align-items:center;gap:10px;padding:9px 2px;cursor:pointer}
  .ps-row+.ps-row{border-top:1px solid var(--line)}
  .ps-row .info{flex:1;min-width:0}.ps-row .name{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ps-row .id{color:var(--muted);font-size:.78rem;font-variant-numeric:tabular-nums}
  .ps-row mark{background:none;color:var(--brand);font-weight:900}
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
      <div class="ni-page" data-page="ids"><div class="muted small">${esc(t("ps_niceSub"))}</div><div class="muted small" id="ni-me" style="margin-top:6px"></div>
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
    box.innerHTML = `${newN ? `<div class="ni-newbar">${esc(t(newN === 1 ? "ps_newBar" : "ps_newBars", { n: String(newN) }))}</div>` : ""}<div class="ni-grid">${rows.map((r) => `<button type="button" class="ni ${niceTier(r.id) || "t3"} ${r.mine ? "mine" : r.sold ? "sold" : ""}" data-ni="${r.id}" data-np="${r.price}" ${r.sold && !r.mine ? "disabled" : ""}>
      ${r.is_new ? `<span class="ni-new">NEW</span>` : ""}<small>ID</small><b>${esc(String(r.id))}</b><span class="p">${r.mine ? esc(t("ps_mine")) : r.sold ? esc(t("ps_sold")) : `🪙 ${Number(r.price).toLocaleString("en-US")}`}</span></button>`).join("")}</div>`;
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-ni]"); if (!b || b.classList.contains("sold") || b.classList.contains("mine")) return;
      const id = b.dataset.ni, p = Number(b.dataset.np).toLocaleString("en-US");
      if (!confirm(t("ps_buyQ", { id, p }))) return;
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
      } else { b.disabled = false; toast(r.o_status === "no_coins" ? t("ps_noCoins") : t("ps_sold")); if (r.o_status === "sold") { closeSheet(); openNiceIds(); } }
    });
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
      };
      // 🪪 the background this person bought (id-tags.js); until its files are here the ID is plain text
      if (!window.IdTags?.has(tag)) return plain();
      if (!el.querySelector("canvas.idt")) plain();
      try {
        await IdTags.ready();
        if (!el.isConnected || styleCache.get(userId) !== tag || idCache.get(userId) !== id) return;
        el.classList.remove("nice"); el.classList.add("idtag"); await IdTags.render(el, tag, num);
      } catch (e) { console.warn(e); plain(); }
    },
    // my own background changed in the shop: show it at once on my open profile
    tagChanged(tag) {
      styleCache.set(me.id, tag || ""); saveIds();
      document.querySelectorAll(".pf2.me").forEach((root) => window.PeopleSearch.fillId(root, me.id));
    },
    open() {
      openSheet(`<h1>${esc(t("ps_title"))}</h1>
        <input class="ps-in" id="ps-in" type="search" maxlength="40" autocomplete="off" dir="auto" placeholder="${esc(t("ps_ph"))}">
        <div id="ps-list"><div class="empty">${esc(t("ps_hint"))}</div></div>`);
      const inp = document.getElementById("ps-in"), list = document.getElementById("ps-list");
      setTimeout(() => inp?.focus(), 60);
      let seq = 0, timer = 0;
      const run = async () => {
        const q = inp.value.trim(), my = ++seq;
        if (!q) { list.innerHTML = `<div class="empty">${esc(t("ps_hint"))}</div>`; return; }
        const { data, error } = await sb.rpc("search_people", { p_q: q });
        if (my !== seq || !list.isConnected) return;
        if (error) return showNetFail(list, error, run);
        const rows = (data || []).filter((r) => !blocked.has(r.id));
        if (!rows.length) { list.innerHTML = `<div class="empty"><span class="big">🔍</span>${esc(t("ps_none"))}</div>`; return; }
        rows.forEach((r) => idCache.set(r.id, r.public_id));
        const need = rows.map((r) => r.id).filter((id) => !profileCache.has(id));
        if (need.length) {
          const r = await sb.from("profiles").select(PROFILE_COLS).in("id", need);
          (r.data || []).forEach((p) => profileCache.set(p.id, p));
          if (my !== seq || !list.isConnected) return;
        }
        const isNum = /^\d+$/.test(q);
        list.innerHTML = rows.map((r) => {
          const p = profileCache.get(r.id); if (!p) return "";
          const nm = String(p.name || "");
          const nameHtml = !isNum && nm.toLowerCase().startsWith(q.toLowerCase()) ? `<mark>${esc(nm.slice(0, q.length))}</mark>${esc(nm.slice(q.length))}` : esc(nm);
          const idTxt = fmtId(r.public_id);
          const idHtml = niceTier(r.public_id) ? idBadge(r.public_id) : isNum && idTxt.startsWith(q) ? `<mark>${esc(q)}</mark>${esc(idTxt.slice(q.length))}` : esc(idTxt);
          return `<div class="ps-row" data-ps="${esc(r.id)}">${avHtml(p.name, p.avatar_url, "sm")}
            <div class="info"><div class="name" dir="auto">${nameHtml} ${flag(p.country)} ${lvHtml(p)}</div><div class="id">${niceTier(r.public_id) ? "" : esc(t("idLbl")) + ": "}${idHtml}</div></div></div>`;
        }).join("");
      };
      inp.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 220); });
      list.addEventListener("click", (e) => {
        const row = e.target.closest("[data-ps]"); if (!row) return;
        closeSheet(); openProfile(row.dataset.ps);
      });
    },
  };
})();
