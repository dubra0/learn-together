/* =====================================================================
   👑 For the person who opened the live
   - 🎙️ mic requests: a small pill at the top with the photos of those who asked; tap → the list. Only the owner sees them.
   - 🛡️ admins: the owner names up to 5 and gives each one a role; an admin's comments carry a very small gold shield.
   - 💵 gifts: nothing about money while the live is on; what came in is shown once, when the live is over.
   The admins ride on the owner's LiveKit attributes ("mods" = who, "roles" = who:role), so everyone sees them. An admin's tap goes to
   the owner's phone, which checks the role and does it (the server takes orders only from the owner).
   Uses globals from app.js / wallet.js: sb, me, lk, currentRoom, uiLang, amHost, isSpeaker, handUp, stageCount, MAX_STAGE, findParticipant,
   hostParticipant, allParticipants, setSpeaker, sendControl, hostAction, renderPeople, addSystem, openSheet, closeSheet, openProfile, toast,
   t, esc, flag, avHtml, lvHtml, vfId, pName, pPhoto, profileCache, loadProfiles, blocked, srvNow, loadWallet, dUsd, W.
   ===================================================================== */
"use strict";
(() => {
  const L = (ckb, en, ar) => (uiLang === "ckb" ? ckb : uiLang === "ar" ? ar : en);
  const UUID = /^[0-9a-f-]{36}$/i, MAX = 5;
  const $id = (id) => document.getElementById(id);
  const num = (n) => Number(n || 0).toLocaleString("en-US");

  const I = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    mute: '<path d="M9 9.2V11a3 3 0 0 0 4.9 2.300M15 10V6a3 3 0 0 0-5.800-1.100M5.500 11a6.500 6.500 0 0 0 10.400 5.200M18.500 11c0 .8-.1 1.500-.4 2.200M12 17.500V21M4 4l16 16"/>',
    chat: '<path d="M20.500 12a8 8 0 0 1-11.600 7.100L4 20.500l1.400-4.900A8 8 0 1 1 20.500 12Z"/><path d="m10 9.800 5 5M15 9.800l-5 5"/>',
    kick: '<path d="M13.500 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6.500M10.500 12H20m-3.500-3.500L20 12l-3.500 3.500"/>',
    shield: '<path d="M12 3 5 5.800v5.400c0 4.500 2.900 7.900 7 9.300 4.100-1.400 7-4.800 7-9.300V5.800z"/><path d="m9 11.800 2.200 2.200 3.900-4"/>',
    plus: '<path d="M12 5.500v13M5.500 12h13"/>', x: '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>', go: '<path d="m9 6 6 6-6 6"/>',
  };
  const svg = (k, s = 20) => `<svg class="${k === "go" ? "go" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
  const uri = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const metal = '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2c2"/><stop offset=".5" stop-color="#f5c95a"/><stop offset="1" stop-color="#c08a2c"/></linearGradient></defs>';
  const SHIELD = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${metal}<path d="M12 1.700 3.700 5v6.500c0 5.200 3.500 9.100 8.300 10.800 4.800-1.700 8.300-5.600 8.300-10.800V5z" fill="url(#a)" stroke="#6b4508" stroke-width="1.300"/><path d="M12 4.300v15.400c3.400-1.600 5.900-4.300 5.900-8.200V6.600z" fill="#7d5010" opacity=".5"/></svg>`);
  const CROWN = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${metal}<path d="M3.200 18.500 2.300 7.200l5.700 4.100L12 4.200l4 7.100 5.700-4.100-.9 11.300z" fill="url(#a)" stroke="#6b4508" stroke-width="1" stroke-linejoin="round"/></svg>`);
  const GOLD = "linear-gradient(160deg,#fff4c9,#f5c95a 42%,#c08a2c)";

  const css = document.createElement("style");
  css.textContent = `
  .adm-i,.own-i,.adm-b{display:inline-block;flex:none;width:13px;height:13px;vertical-align:-2px;background:${SHIELD} center/contain no-repeat}
  .own-i{background-image:${CROWN};width:14px;height:14px}
  .smsg .adm-b{display:none}.smsg.adm .adm-b{display:inline-block}
  .seat .mod-b{position:absolute;top:-3px;inset-inline-end:-2px;width:18px;height:18px;background:${SHIELD} center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}

  /* 🎙️ the pill at the top (between 🏆 and the people) */
  #hands-btn{position:relative;flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border-radius:999px;border:1px solid rgba(245,201,90,.6);cursor:pointer;
    background:linear-gradient(180deg,rgba(44,32,16,.9),rgba(20,14,9,.9));color:#ffe3a1;font:inherit;font-size:.84rem;font-weight:800;font-variant-numeric:tabular-nums;box-shadow:0 2px 12px rgba(245,201,90,.18)}
  #hands-btn[hidden]{display:none}
  #hands-btn::before{content:"";position:absolute;inset:-8px -4px}
  #hands-btn .ph{display:flex;margin-inline-start:-7px}
  #hands-btn .ph .av{width:23px;height:23px;font-size:.66rem;border:1.5px solid #2a1e10;background:#1f5c4f;color:#fff}#hands-btn .ph .av + .av{margin-inline-start:-9px}
  #hands-btn.new{animation:lhNew .7s ease-out}
  @keyframes lhNew{35%{transform:scale(1.09);box-shadow:0 0 0 6px rgba(245,201,90,.22),0 0 20px rgba(245,201,90,.6)}}
  @media (max-width:359px){#hands-btn .ph{display:none}}

  /* the sheets */
  .lh{display:grid;gap:12px;color:var(--ink)}
  .lh *{min-width:0}
  .lh svg{display:block;flex:none}
  html[dir="rtl"] .lh svg.go{transform:scaleX(-1)}
  .lh-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
  .lh .lh-top h1{margin:0;font-size:1.12rem;font-weight:900;display:flex;align-items:center;gap:8px}
  .lh-top em{font-style:normal;display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:${GOLD};color:#2a1a00;font-size:.82rem;line-height:1}
  .lh-cap{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;background:var(--soft);color:var(--muted);font-size:.82rem;font-weight:800;font-variant-numeric:tabular-nums}
  .lh-cap.full{color:#e5484d}
  .lh-list{display:grid;gap:8px;max-height:min(56vh,460px);overflow-y:auto;overscroll-behavior:contain}
  .lh-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:18px;background:var(--soft);border:1px solid var(--line);transition:opacity .2s}
  .lh-row.gone{opacity:.35;pointer-events:none}
  .lh-row .n{flex:none;width:15px;text-align:center;font-size:.8rem;font-weight:900;color:#b8892e;font-variant-numeric:tabular-nums}
  .lh-p{flex:1;display:flex;align-items:center;gap:10px;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}
  .lh-ph{flex:none;padding:2px;border-radius:50%;background:${GOLD}}
  .lh-ph .av{display:grid;width:42px;height:42px;font-size:1rem;border:2px solid #17102a;background:#2d1f45;color:#ffd98a}
  .lh-p b{display:block;font-size:.95rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .lh-p small{display:flex;align-items:center;gap:5px;margin-top:1px;color:var(--muted);font-size:.8rem}
  .lh-p .i{flex:1}
  .lh-yes,.lh-no{flex:none;height:42px;border-radius:21px;cursor:pointer;font:inherit}
  .lh-yes{display:inline-flex;align-items:center;gap:6px;padding:0 15px;border:0;background:${GOLD};color:#2a1a00;font-weight:900;font-size:.9rem}
  .lh-no{width:42px;display:grid;place-items:center;border:1px solid var(--line);background:none;color:var(--muted)}
  .lh-yes:disabled{opacity:.45}
  .lh-none{display:grid;justify-items:center;gap:10px;padding:26px 10px 30px;color:var(--muted);font-weight:700;text-align:center}
  .lh-none svg{color:#c9982f}
  .lh-gold{width:100%;min-height:50px;border:0;border-radius:16px;background:${GOLD};color:#2a1a00;font:inherit;font-weight:900;font-size:1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
  .lh-gold:active,.lh-yes:active{transform:scale(.98)}.lh-gold:disabled{opacity:.5}
  .lh-red{min-height:42px;border:0;background:none;color:#e5484d;font:inherit;font-weight:800;cursor:pointer}
  .lh-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border-radius:999px;border:1px solid rgba(200,150,50,.5);background:rgba(245,201,90,.13);color:var(--ink);font-size:.78rem;font-weight:800;vertical-align:middle}
  .lh-face{display:grid;justify-items:center;gap:7px;text-align:center}
  .lh-face .lh-ph{padding:3px}.lh-face .lh-ph .av{width:76px;height:76px;font-size:1.7rem;border-width:3px}
  .lh-face b{font-size:1.1rem;font-weight:900}
  .lh-roles{display:grid;gap:8px}
  .lh-roles button{display:flex;align-items:center;gap:12px;padding:8px 14px 8px 8px;border-radius:18px;border:1.5px solid var(--line);background:var(--soft);color:var(--ink);font:inherit;text-align:start;cursor:pointer}
  html[dir="rtl"] .lh-roles button{padding:8px 8px 8px 14px}
  .lh-roles i{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--card);color:#b8892e;box-shadow:inset 0 0 0 1px var(--line)}
  .lh-roles b{flex:1;font-size:.96rem;font-weight:800}
  .lh-roles .pw{display:flex;gap:7px;color:var(--muted)}
  .lh-roles button::after{content:"";flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--line)}
  .lh-roles [aria-checked="true"]{border-color:#dba63a;background:linear-gradient(100deg,rgba(245,201,90,.22),rgba(245,201,90,.05))}
  .lh-roles [aria-checked="true"]::after{background:radial-gradient(#dba63a 44%,transparent 48%);box-shadow:inset 0 0 0 2px #dba63a}

  /* 💵 the live is over */
  .lh-hero{position:relative;overflow:hidden;display:grid;justify-items:center;gap:2px;padding:22px 14px 20px;border-radius:24px;text-align:center;color:#f6ead0;border:1px solid rgba(245,201,90,.4);
    background:radial-gradient(70% 90% at 50% 0%,rgba(245,201,90,.28),transparent 70%),linear-gradient(170deg,#2a1838,#130a1d)}
  .lh-hero span{font-size:.88rem;font-weight:700;opacity:.86}
  .lh-hero strong{direction:ltr;font-size:2.7rem;line-height:1.25;font-weight:900;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#fff6d8,#f5c95a 60%,#cf9a35);-webkit-background-clip:text;background-clip:text;color:transparent}
  .lh-hero .t{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.7}
  .lh-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  .lh-stats div{display:grid;gap:1px;padding:10px 4px;border-radius:16px;background:var(--soft);border:1px solid var(--line);text-align:center}
  .lh-stats b{font-size:1.05rem;font-weight:900;font-variant-numeric:tabular-nums}
  .lh-stats span{font-size:.72rem;color:var(--muted);line-height:1.35}
  .lh-row .c{flex:none;font-weight:900;font-size:.88rem;color:#b8892e;font-variant-numeric:tabular-nums}
  #hands-btn:focus-visible,.lh button:focus-visible{outline:2px solid #f5c95a;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){#hands-btn.new{animation:none}}`;
  document.head.appendChild(css);

  const face = (id, name, url) => `<span class="lh-ph">${avHtml(name, url, "md")}</span>`;
  // name + flag + level of somebody (from their profile when this phone knows it, else from the live)
  function who(id) {
    const p = typeof lk !== "undefined" && lk ? findParticipant(id) : null, k = profileCache.get(id) || null;
    let meta = {}; try { meta = JSON.parse(p?.metadata || "{}"); } catch {}
    return { id, p, k, name: k?.name || p?.name || t("guest"), url: k?.avatar_url || meta.avatar || null, country: k?.country || meta.country || "" };
  }
  const line = (w) => `<small>${flag(w.country)} ${w.k ? lvHtml(w.k, true) : ""}</small>`;
  const getAll = (ids) => { const need = ids.filter((id) => !profileCache.has(id)); return need.length ? Promise.resolve(loadProfiles(need)).catch(() => {}) : Promise.resolve(); };

  /* =================================================================
     🎙️ MIC REQUESTS
     ================================================================= */
  const seen = new Map();   // person → when their request came (keeps the order)
  function waiting(all) {
    const up = all.filter((p) => handUp(p) && !isSpeaker(p) && !blocked.has(p.identity)), ids = new Set(up.map((p) => p.identity)), now = Date.now();
    for (const id of [...seen.keys()]) if (!ids.has(id)) seen.delete(id);
    up.forEach((p) => { if (!seen.has(p.identity)) seen.set(p.identity, now); });
    return up.sort((a, b) => seen.get(a.identity) - seen.get(b.identity));
  }
  const micTitle = () => L("داواکاریی مایک", "Mic requests", "طلبات المايك");
  function hands(all) {
    let btn = $id("hands-btn");
    if (!amHost()) { if (btn) btn.hidden = true; return; }
    const list = waiting(all);
    if (!btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = "hands-btn"; btn.hidden = true; btn._n = 0;
      btn.addEventListener("click", openHands);
    }
    const row = document.querySelector("#screen-room .ll-row");
    if (row && btn.parentElement !== row) row.insertBefore(btn, row.lastElementChild);
    else if (!row && !btn.isConnected) document.querySelector("#screen-room .stage-head")?.after(btn);
    const html = list.length ? `<span class="ph">${list.slice(0, 3).map((p) => avHtml(pName(p), pPhoto(p), "xs")).join("")}</span>${svg("mic", 15)}<b>${list.length > 99 ? "99+" : list.length}</b>` : "";
    if (btn._h !== html) {
      btn._h = html; btn.innerHTML = html; btn.setAttribute("aria-label", `${micTitle()}: ${list.length}`);
      if (list.length > btn._n) { btn.classList.remove("new"); void btn.offsetWidth; btn.classList.add("new"); }
      btn._n = list.length;
    }
    btn.hidden = !list.length;
    if ($id("hands-sheet") && !$id("sheet").hidden) drawHands(list);   // the list is open: it stays right as requests come and go
  }
  function openHands() {
    const list = waiting(allParticipants());
    openSheet(`<div class="lh" id="hands-sheet"></div>`);
    drawHands(list);
    getAll(list.map((p) => p.identity)).then(() => { if ($id("hands-sheet")) drawHands(waiting(allParticipants())); });
  }
  function drawHands(list) {
    const box = $id("hands-sheet"); if (!box) return;
    const on = stageCount(), full = on >= MAX_STAGE;
    const html = `<div class="lh-top"><h1>${esc(micTitle())}${list.length ? `<em>${list.length}</em>` : ""}</h1><span class="lh-cap ${full ? "full" : ""}">${svg("mic", 14)}<bdi dir="ltr">${on}/${MAX_STAGE}</bdi></span></div>` +
      (list.length ? `<div class="lh-list">${list.slice(0, 100).map((p, i) => {   // (the longest waiting first)
        const w = who(p.identity), id = esc(p.identity);
        return `<div class="lh-row"><span class="n">${i + 1}</span><button type="button" class="lh-p" data-pid="${id}">${face(p.identity, w.name, w.url)}<span class="i"><b><bdi>${esc(w.name)}</bdi>${vfId(p.identity)}</b>${line(w)}</span></button>
          <button type="button" class="lh-no" data-hdown="${id}" aria-label="${esc(t("decline"))}">${svg("x", 18)}</button>
          <button type="button" class="lh-yes" data-hallow="${id}" ${full ? "disabled" : ""}>${svg("mic", 16)}${esc(L("قبوڵ", "Accept", "قبول"))}</button></div>`;
      }).join("")}</div>` : `<div class="lh-none">${svg("mic", 34)}<span>${esc(L("کەس داوای مایکی نەکردووە", "No mic requests", "لا توجد طلبات"))}</span></div>`);
    if (box._h === html) return;   // nothing changed: the list isn't drawn again under the finger
    const top = box.querySelector(".lh-list")?.scrollTop || 0;
    box._h = html; box.innerHTML = html;
    const l = box.querySelector(".lh-list"); if (l) l.scrollTop = top;
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest?.("[data-hallow],[data-hdown]");
    if (!b || typeof lk === "undefined" || !lk || !amHost()) return;
    const id = b.dataset.hallow || b.dataset.hdown, row = b.closest(".lh-row");
    b.disabled = true; row?.classList.add("gone");
    if (b.dataset.hallow) await setSpeaker(id, true);   // the server puts their request away too
    else await sendControl({ type: "hand_down" }, [id]);
    setTimeout(() => { b.disabled = false; row?.classList.remove("gone"); renderPeople(); }, 600);
  });

  /* =================================================================
     🛡️ ADMINS AND THEIR ROLE
     ================================================================= */
  const ROLES = { a: ["chat", "mute", "kick"], c: ["chat"], m: ["mute"], d: ["kick"] };
  const roleName = (r) => ({ a: L("سەرئەدمین", "Full admin", "مشرف كامل"), c: L("ڕاگرتنی کۆمێنت", "Stop comments", "إيقاف التعليقات"), m: L("کوژاندنەوەی مایک", "Turn off mics", "إيقاف المايك"), d: L("دەرکردن لە لایڤ", "Remove people", "الإخراج من البث") }[r]);
  const roleIcon = (r) => (r === "a" ? "shield" : ROLES[r][0]);
  const word = () => L("ئەدمین", "Admin", "مشرف");
  const KEY = "lt-room-mods";
  let st = { room: null, list: new Map(), said: new Set(), ready: false };   // list: person → role
  let told = null;   // the connection that already carries my admins
  const pack = (m) => ({ mods: [...m.keys()].join(","), roles: [...m].map(([id, r]) => `${id}:${r}`).join(",") });
  function parse(a) {
    const roles = new Map(String(a?.roles || "").split(",").map((x) => x.split(":")).filter(([id, r]) => UUID.test(id) && /^[acmd]$/.test(r || "")));
    // an owner with an older version names admins without a role: they may do everything, as before
    return new Map(String(a?.mods || "").split(",").filter((x) => UUID.test(x)).slice(0, MAX).map((id) => [id, roles.get(id) || "a"]));
  }
  // my admins of this live are kept on my phone: LiveKit forgets them when the line drops
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; } };
  function keep() {
    const all = Object.entries(saved()).filter(([k]) => k !== st.room).slice(-9);
    if (st.list.size) all.push([st.room, pack(st.list)]);
    try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(all))); } catch {}
  }
  const isMod = (id) => !!id && st.list.has(id) && !!currentRoom && st.room === currentRoom.id;
  const myPowers = () => (typeof me !== "undefined" && me && isMod(me.id) ? ROLES[st.list.get(me.id)] : []);
  const marks = () => document.querySelectorAll("#chat-list .smsg[data-from]").forEach((d) => d.classList.toggle("adm", isMod(d.dataset.from)));

  // the list changed (everyone's phone): one line in the live for a new admin, and a word to the person
  function take(next) {
    const old = st.list, mineNew = next.get(me?.id), mineOld = old.get(me?.id);
    const added = [...next.keys()].filter((id) => !old.has(id)), same = !added.length && next.size === old.size && [...next].every(([id, r]) => old.get(id) === r);
    st.list = next;
    if (same) return;
    added.forEach((id) => {
      if (st.said.has(id)) return;
      st.said.add(id);
      const w = who(id);
      if (w.p || w.k) addSystem(L(`🛡️ ${w.name} بوو بە ئەدمین`, `🛡️ ${w.name} is now an admin`, `🛡️ ${w.name} أصبح مشرفاً`));
    });
    if (!amHost()) {
      if (mineNew && mineNew !== mineOld) toast(L(`🛡️ تۆ ئەدمینی ئەم لایڤەیت · ${roleName(mineNew)}`, `🛡️ You are an admin here · ${roleName(mineNew)}`, `🛡️ أنت مشرف هنا · ${roleName(mineNew)}`));
      else if (mineOld && !mineNew) toast(L("ئیتر ئەدمینی ئەم لایڤە نیت", "You are no longer an admin here", "لم تعد مشرفاً هنا"));
    }
    marks();
  }
  function admins() {
    if (st.room !== currentRoom.id) st = { room: currentRoom.id, list: amHost() ? parse(saved()[currentRoom.id]) : new Map(), said: new Set(), ready: false };
    if (amHost()) {
      if (told === lk || lk.state !== "connected") return;
      const room = lk; told = room;
      st.list.forEach((_, id) => st.said.add(id));
      if (st.list.size) room.localParticipant.setAttributes(pack(st.list)).catch(() => { if (told === room) told = null; });
      return;
    }
    const h = hostParticipant(); if (!h) return;   // the owner's phone is reconnecting: the admins stay as they were
    const now = parse(h.attributes);
    if (!st.ready) { st.ready = true; st.list = now; now.forEach((_, id) => st.said.add(id)); marks(); return; }
    if (now.size) take(now);
  }
  // app.js: the owner's list changed (also when it became empty)
  function changed(p) { if (currentRoom && !amHost() && p?.identity === currentRoom.host_id && st.room === currentRoom.id && st.ready) take(parse(p.attributes)); }

  async function setRole(id, role) {
    if (!lk || !amHost()) return false;
    const next = new Map(st.list);
    if (!role) next.delete(id);
    else {
      if (!next.has(id) && next.size >= MAX) { toast(L(`زۆرترین ${MAX} ئەدمین`, `Up to ${MAX} admins`, `حتى ${MAX} مشرفين`)); return false; }
      next.set(id, role);
    }
    try { await lk.localParticipant.setAttributes(pack(next)); } catch (e) { toast(t("error") + (e?.message || e)); return false; }
    take(next); keep(); renderPeople();
    return true;
  }

  /* the owner chooses the role */
  function openRole(id, back) {
    if (!lk || !amHost()) return;
    const w = who(id), cur = st.list.get(id) || null; let pick = cur || "a";
    openSheet(`<div class="lh"><div class="lh-face">${face(id, w.name, w.url)}<b dir="auto">${esc(w.name)}${vfId(id)}</b>${cur ? chip(id) : ""}</div>
      <div class="lh-roles" role="radiogroup">${Object.keys(ROLES).map((r) => `<button type="button" role="radio" data-r="${r}" aria-checked="${r === pick}"><i>${svg(roleIcon(r), 20)}</i><b>${esc(roleName(r))}</b>${r === "a" ? `<span class="pw">${ROLES.a.map((x) => svg(x, 16)).join("")}</span>` : ""}</button>`).join("")}</div>
      <button type="button" class="lh-gold" id="lh-save">${svg("shield", 19)}${esc(cur ? L("پاشەکەوتکردن", "Save", "حفظ") : L("بیکە بە ئەدمین", "Make admin", "اجعله مشرفاً"))}</button>
      ${cur ? `<button type="button" class="lh-red" id="lh-off">${esc(L("لابردنی ئەدمین", "Remove admin", "إزالة المشرف"))}</button>` : ""}</div>`);
    const box = $id("sheet-body");
    box.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => { pick = b.dataset.r; box.querySelectorAll("[data-r]").forEach((x) => x.setAttribute("aria-checked", String(x === b))); }));
    const end = async (btn, role) => { btn.disabled = true; const ok = await setRole(id, role); btn.disabled = false; if (!ok) return; if (back) openAdmins(); else closeSheet(); };
    $id("lh-save").addEventListener("click", (e) => (pick === cur ? (back ? openAdmins() : closeSheet()) : end(e.currentTarget, pick)));
    $id("lh-off")?.addEventListener("click", (e) => end(e.currentTarget, null));
  }
  /* the owner's list of admins */
  function openAdmins() {
    if (!lk || !amHost()) return;
    const ids = [...st.list.keys()];
    const draw = () => {
      openSheet(`<div class="lh" id="lh-admins"><div class="lh-top"><h1>${esc(L("ئەدمینەکان", "Admins", "المشرفون"))}</h1><span class="lh-cap">${svg("shield", 14)}<bdi dir="ltr">${st.list.size}/${MAX}</bdi></span></div>
        ${ids.length ? `<div class="lh-list">${ids.map((id) => { const w = who(id), r = st.list.get(id); return `<div class="lh-row"><button type="button" class="lh-p" data-lhrole="${esc(id)}">${face(id, w.name, w.url)}<span class="i"><b><bdi>${esc(w.name)}</bdi>${vfId(id)}</b><small>${svg(roleIcon(r), 14)}${esc(roleName(r))}</small></span>${svg("go", 18)}</button></div>`; }).join("")}</div>`
          : `<div class="lh-none">${svg("shield", 34)}<span>${esc(L("هێشتا ئەدمین نییە", "No admins yet", "لا يوجد مشرفون"))}</span></div>`}
        ${st.list.size < MAX ? `<button type="button" class="lh-gold" id="lh-add">${svg("plus", 18)}${esc(L("زیادکردنی ئەدمین", "Add an admin", "إضافة مشرف"))}</button>` : ""}</div>`);
      $id("lh-add")?.addEventListener("click", openAdd);
      wireRoles();
    };
    draw();
    getAll(ids).then(() => { if ($id("lh-admins") && !$id("sheet").hidden) draw(); });
  }
  const wireRoles = () => document.querySelectorAll("#sheet [data-lhrole]").forEach((b) => b.addEventListener("click", () => openRole(b.dataset.lhrole, true)));
  /* … and the people in the live who can become one */
  function openAdd() {
    const ids = allParticipants().map((p) => p.identity).filter((id) => id !== me.id && !st.list.has(id) && !blocked.has(id)).slice(0, 100);
    const draw = () => {
      openSheet(`<div class="lh" id="lh-people"><div class="lh-top"><h1>${esc(L("زیادکردنی ئەدمین", "Add an admin", "إضافة مشرف"))}</h1></div>
        ${ids.length ? `<div class="lh-list">${ids.map((id) => { const w = who(id); return `<div class="lh-row"><button type="button" class="lh-p" data-lhrole="${esc(id)}">${face(id, w.name, w.url)}<span class="i"><b><bdi>${esc(w.name)}</bdi>${vfId(id)}</b>${line(w)}</span>${svg("plus", 20)}</button></div>`; }).join("")}</div>`
          : `<div class="lh-none">${svg("shield", 34)}<span>${esc(L("کەسی تر لە لایڤەکە نییە", "Nobody else is in the live", "لا يوجد أحد آخر في البث"))}</span></div>`}</div>`);
      wireRoles();
    };
    draw();
    if (ids.some((id) => !profileCache.has(id))) getAll(ids).then(() => { if ($id("lh-people") && !$id("sheet").hidden) draw(); });
  }

  /* in somebody's profile sheet */
  const chip = (id) => (isMod(id) ? `<span class="lh-chip"><i class="adm-i"></i>${esc(word())}</span>` : "");
  function hostButtons(id) {
    if (!lk || !currentRoom || !amHost() || id === me?.id || id === currentRoom.host_id) return "";
    return `<button class="btn ghost" id="lh-role">🛡️ ${esc(isMod(id) ? L("ڕۆڵی ئەدمین", "Admin role", "دور المشرف") : L("بیکە بە ئەدمین", "Make admin", "اجعله مشرفاً"))}</button>`;
  }
  // what I may do to this person: the owner everything; an admin what their role allows, never to the owner or another admin
  const may = (id, act) => !!lk && !!currentRoom && id !== me?.id && id !== currentRoom.host_id && (amHost() || (!isMod(id) && myPowers().includes(act)));
  const canWrite = (p) => (p?.permissions ? p.permissions.canPublishData !== false : true);
  function modButtons(id, p) {
    if (amHost()) return "";
    return (may(id, "mute") && p?.isMicrophoneEnabled ? `<button class="btn ghost" data-lhact="mute">${esc(t("sf_muteMic"))}</button>` : "") +
      (may(id, "chat") ? `<button class="btn ${canWrite(p) ? "danger-ghost" : "ghost"}" data-lhact="chat" data-allow="${canWrite(p) ? 0 : 1}">${esc(t(canWrite(p) ? "sf_muteChat" : "sf_allowChat"))}</button>` : "") +
      (may(id, "kick") ? `<button class="btn danger-ghost" data-lhact="kick">🚪 ${esc(t("removeFromRoom"))}</button>` : "");
  }
  function act(id, action, allow) {
    if (amHost()) hostAction(action === "chat" ? { action, identity: id, allow } : { action, identity: id });
    else sendControl({ type: "modact", action, identity: id, allow }, [currentRoom.host_id]);
    toast(t("sf_done"));
  }
  function wire(id, name) {
    $id("lh-role")?.addEventListener("click", () => openRole(id));
    document.querySelectorAll("#sheet [data-lhact]").forEach((b) => b.addEventListener("click", () => {
      const a = b.dataset.lhact;
      if (a === "kick" && !confirm(t("removeConfirm", { name }))) return;
      closeSheet(); act(id, a, b.dataset.allow === "1");
    }));
  }
  /* in the menu of a comment: the writer's profile, and "stop comments" for the owner and admins who may */
  function msgRows(p) {
    const q = p && lk ? findParticipant(p.identity) : null; if (!q) return "";
    return `<button type="button" data-lhm="who">👤 ${esc(L("پرۆفایل", "Profile", "الملف الشخصي"))}</button>` +
      (may(q.identity, "chat") ? `<button type="button" data-lhm="chat" class="${canWrite(q) ? "danger" : ""}">${esc(t(canWrite(q) ? "sf_muteChat" : "sf_allowChat"))}</button>` : "");
  }
  function wireMsg(p) {
    document.querySelectorAll("#sheet [data-lhm]").forEach((b) => b.addEventListener("click", () => {
      const q = findParticipant(p.identity); closeSheet(); if (!q) return;
      if (b.dataset.lhm === "who") openProfile(q.identity, q); else act(q.identity, "chat", !canWrite(q));
    }));
  }
  // on the owner's phone: an admin asked for something
  function onModAct(p, msg) {
    if (!amHost() || !p || !isMod(p.identity)) return;
    const id = msg?.identity, a = msg?.action;
    if (!ROLES[st.list.get(p.identity)].includes(a) || typeof id !== "string" || !UUID.test(id) || id === currentRoom.host_id || isMod(id)) return;
    hostAction(a === "chat" ? { action: a, identity: id, allow: !!msg.allow } : { action: a, identity: id });
    addSystem(`🛡️ ${pName(p)} · ${a === "mute" ? "🔇" : a === "kick" ? "🚪" : msg.allow ? "💬" : "🚫"} ${who(id).name}`);
  }
  // the owner removed somebody from the live: they are no admin any more
  function dropped(id) { if (amHost() && isMod(id)) setRole(id, null); }

  // 🛡️ in the ⌘ tools of the live (owner only)
  function toolBtn() {
    const panel = $id("ll-tools"); if (!panel) return;
    let b = $id("adm-btn");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "adm-btn"; b.className = "s-round"; b.innerHTML = svg("shield", 22); b.addEventListener("click", openAdmins); panel.prepend(b); }
    b.hidden = !amHost(); b.title = L("ئەدمینەکان", "Admins", "المشرفون"); b.setAttribute("aria-label", b.title);
  }

  /* app.js calls this each time the people in the live are drawn */
  function sync(all) {
    if (typeof lk === "undefined" || !lk || !currentRoom) return;
    admins(); hands(all || allParticipants()); toolBtn();
  }

  /* =================================================================
     💵 WHAT THE GIFTS BROUGHT — only when the live is over
     ================================================================= */
  let stat = null;             // my own live: how long, how many people
  const got = new Map();       // lives in which somebody sent me a gift → their title
  function gift(row) { if (row?.room_id) got.set(row.room_id, currentRoom?.id === row.room_id ? currentRoom.title || "" : got.get(row.room_id) || ""); }
  function look() {
    if (typeof currentRoom === "undefined" || !currentRoom || typeof lk === "undefined" || !lk || !amHost()) return;
    if (!stat || stat.id !== currentRoom.id) stat = { id: currentRoom.id, title: currentRoom.title || "", start: Date.now(), peak: 0, seen: new Set() };
    try { const ps = allParticipants(); stat.peak = Math.max(stat.peak, ps.length - 1); ps.forEach((p) => p.identity !== me.id && stat.seen.add(p.identity)); } catch {}
    stat.last = Date.now();
  }
  setInterval(look, 3000);
  // every gift of these lives that came to me (1000 at a time: the server never sends more at once)
  async function giftRows(ids) {
    const all = [];
    for (let from = 0; from < 20000; from += 1000) {
      const { data, error } = await sb.from("gift_sends").select("id,from_id,from_name,price,diamonds,qty").in("room_id", ids).eq("to_id", me.id).order("id").range(from, from + 999);
      if (error) return from ? all : null;
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return all;
  }
  // app.js: I'm out of the live for good (not when the line only dropped, or on a swipe to the next live)
  async function left() {
    const s = stat, ids = [...new Set([...(s ? [s.id] : []), ...got.keys()])], title = s ? s.title : [...got.values()].pop() || "";
    stat = null; got.clear();
    if (!ids.length || !sb || !me) return;
    if (s) s.last = Date.now();
    await new Promise((r) => setTimeout(r, 700));   // the last gifts reach the server
    let rows = await giftRows(ids).catch(() => null);
    if (!rows) { await new Promise((r) => setTimeout(r, 2500)); rows = await giftRows(ids).catch(() => null); }
    rows = rows || [];
    if (!rows.length && (!s || s.last - s.start < 60e3)) return;
    const by = new Map();
    rows.forEach((r) => { const k = r.from_id || r.from_name, o = by.get(k) || { id: r.from_id, n: r.from_name || t("guest"), c: 0 }; o.c += Number(r.price || 0); by.set(k, o); });
    const top = [...by.values()].sort((a, b) => b.c - a.c).slice(0, 3);
    const [f] = await Promise.all([
      s ? sb.from("follows").select("follower", { count: "exact", head: true }).eq("followee", me.id).gte("created_at", new Date(srvNow() - (Date.now() - s.start)).toISOString()).then((r) => r.count || 0, () => 0) : 0,
      typeof W !== "undefined" && !W.wallet && typeof loadWallet === "function" ? loadWallet().catch(() => {}) : 0,
      getAll(top.map((x) => x.id).filter(Boolean)),
    ]);
    if (typeof currentRoom !== "undefined" && currentRoom) return;   // already in another live
    const sum = rows.reduce((a, r) => a + Number(r.diamonds || 0), 0), n = rows.reduce((a, r) => a + (Number(r.qty) || 1), 0);
    const mins = s ? Math.round((s.last - s.start) / 60000) : 0;
    const cell = (v, k) => `<div><b dir="ltr">${v}</b><span>${esc(k)}</span></div>`;
    openSheet(`<div class="lh lh-end"><div class="lh-hero"><span>${esc(s ? L("لایڤەکەت تەواو بوو", "Your live has ended", "انتهى بثك") : L("لایڤەکە تەواو بوو", "The live has ended", "انتهى البث"))}</span>
        <strong>${rows.length ? dUsd(sum) : num(s.seen.size)}</strong><span>${rows.length ? `🎁 ${num(n)}` : esc(L("بینەر", "viewers", "مشاهد"))}</span>${title ? `<span class="t" dir="auto">${esc(title)}</span>` : ""}</div>
      ${s ? `<div class="lh-stats">${cell(`${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`, L("ماوە", "Length", "المدة"))}${cell(num(s.seen.size), L("بینەر", "Viewers", "مشاهدون"))}${cell(num(s.peak), L("زۆرترین پێکەوە", "Most at once", "الأعلى معاً"))}${cell(`+${num(f)}`, L("فۆڵۆوەری نوێ", "New followers", "متابعون جدد"))}</div>` : ""}
      ${top.length ? `<div class="lh-list">${top.map((x, i) => { const k = profileCache.get(x.id); return `<div class="lh-row"><span class="n">${i + 1}</span><span class="lh-p" style="cursor:default">${face(x.id, k?.name || x.n, k?.avatar_url)}<span class="i"><b><bdi>${esc(k?.name || x.n)}</bdi>${vfId(x.id)}</b></span></span><span class="c">🪙 ${num(x.c)}</span></div>`; }).join("")}</div>` : ""}
      <button type="button" class="lh-gold" id="lh-ok">${esc(t("close"))}</button></div>`);
    $id("lh-ok").addEventListener("click", closeSheet);
  }

  window.LiveHost = { sync, changed, isMod, chip, hostButtons, modButtons, wire, msgRows, wireMsg, onModAct, dropped, openAdmins, gift, left,
    title: () => L("ئەدمینەکان", "Admins", "المشرفون"),
    lowered: () => L("داواکاریی مایکەکەت ڕەت کرایەوە", "Your mic request was declined", "رُفض طلب المايك") };
})();
