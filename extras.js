/* =====================================================================
   Learn Together — extras (needs supabase/update-53-chat-profile-plus.sql for the 💬/👤 parts)
   🎙️ live:    🛡️ room assistants (up to 2) · 📨 invite friends to the live · 📊 report when the live ends
   💬 chat:    ↩️ swipe to reply · ↪️ forward · ⏱️ disappearing messages · 🎁 gifts in chat · 🎨 chat backgrounds
   👤 profile: ✨ animated background (VIP) · 💞 CP couples
   Uses globals from app.js / wallet.js: sb, me, profile, lk, currentRoom, amHost, hostAction, sendControl, hostParticipant,
   allParticipants, renderPeople, addSystem, openSheet, closeSheet, toast, t, esc, avHtml, uiLang, mutualFriends,
   loadProfiles, profileCache, getProfile, dmWith, dmCanSend, appendDm, joinRoom, openProfilePage, loadCatalog, loadWallet, W.
   ===================================================================== */
"use strict";
(() => {
  const L = (ckb, en, ar) => (typeof uiLang !== "undefined" && uiLang === "ckb" ? ckb : typeof uiLang !== "undefined" && uiLang === "ar" ? ar || en : en);
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const $id = (id) => document.getElementById(id);
  const UUID = /^[0-9a-f-]{36}$/i;

  const css = document.createElement("style");
  css.textContent = `
  .mod-b{position:absolute;bottom:-2px;inset-inline-start:-2px;font-size:15px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
  .x-friends .row-item{cursor:default}
  .x-friends .row-item .btn{flex:none}
  .x-rep{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
  .x-rep div{border-radius:16px;padding:12px;background:var(--soft);text-align:center}
  .x-rep b{display:block;font-size:1.35rem;font-weight:900;font-variant-numeric:tabular-nums}
  .x-rep span{font-size:.78rem;color:var(--muted)}
  .x-top .row-item{padding:8px 0}
  .x-card{display:flex;align-items:center;gap:10px;min-width:200px;padding:10px 12px;border-radius:16px;cursor:pointer;background:linear-gradient(160deg,#0e3b33,#0b1512);color:#eef7f3;border:1px solid rgba(47,209,179,.45)}
  .x-card .ic{font-size:26px}.x-card b{display:block}.x-card small{opacity:.8}
  .x-gift{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:130px;padding:12px 16px;border-radius:18px;text-align:center;position:relative;overflow:hidden;
    background:linear-gradient(160deg,#2a1e0c,#120c06);color:#f4efe3;border:1px solid #e8b44a}
  .x-gift .ge{font-size:46px;line-height:1.1;animation:xPop .6s ease-out}
  .x-gift img{width:64px;height:64px;object-fit:contain;animation:xPop .6s ease-out}
  .x-gift::after{content:"";position:absolute;top:-50%;left:-40%;width:30%;height:200%;background:linear-gradient(90deg,transparent,rgba(255,240,200,.35),transparent);transform:rotate(20deg);animation:xSh 2.6s infinite}
  @keyframes xPop{0%{transform:scale(.2) rotate(-20deg)}70%{transform:scale(1.15)}}
  @keyframes xSh{to{left:130%}}
  .dmsg.x-van .b{outline:1.5px dashed rgba(232,180,74,.7);outline-offset:2px}
  .dmsg.x-gone{animation:xGone 1.1s forwards}
  @keyframes xGone{to{opacity:0;transform:scale(.9);filter:blur(4px)}}
  .dmsg .b{transition:transform .2s}
  .x-hint{position:absolute;top:50%;transform:translateY(-50%);inset-inline-start:-30px;font-size:18px;opacity:0;pointer-events:none}
  .dmsg{position:relative}
  .x-vnote{align-self:center;margin:4px auto;padding:4px 12px;border-radius:999px;font-size:.75rem;font-weight:800;background:rgba(232,180,74,.16);color:#f7d98b}
  .x-hbtn.on{background:linear-gradient(180deg,#f7d98b,#d9a441)!important;color:#2a1a00!important}
  .x-gpick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}
  .x-gpick button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:8px 2px;font:inherit;font-size:.72rem;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer}
  .x-gpick button span{font-size:28px}.x-gpick img{width:36px;height:36px;object-fit:contain}
  .x-gpick button.poor{opacity:.45}
  .x-bgs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}
  .x-bgs button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:8px;font:inherit;font-size:.8rem;font-weight:800;cursor:pointer;display:flex;flex-direction:column;gap:6px}
  .x-bgs button i{display:block;height:74px;border-radius:12px}
  .x-bgs button.on{box-shadow:0 0 0 2px var(--brand)}
  .pf2-cover.x-fx{position:relative;overflow:hidden}
  .pf2-cover.x-fx::before{content:"";position:absolute;inset:0;background:linear-gradient(120deg,rgba(26,19,10,.75),rgba(232,180,74,.45),rgba(14,59,51,.7),rgba(26,19,10,.75));background-size:300% 300%;animation:xAur 8s ease-in-out infinite;pointer-events:none}
  .pf2-cover.x-fx.has-img::before{opacity:.55}
  .pf2-cover.x-fx i.x-sp{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff1c4;box-shadow:0 0 10px #e8b44a;animation:xFl 6s linear infinite;opacity:0;pointer-events:none}
  @keyframes xAur{50%{background-position:100% 50%}}
  @keyframes xFl{10%{opacity:1}90%{opacity:.8}to{transform:translateY(-170px);opacity:0}}
  .x-cp{margin:12px 16px 0;border-radius:22px;padding:14px;text-align:center;background:linear-gradient(160deg,#3a0f22,#1a0710);color:#ffe3ee;border:1px solid #ff7ab0}
  .x-cp .pair{display:flex;align-items:center;justify-content:center;gap:8px}
  .x-cp .pair .av{border:3px solid #ff7ab0}
  .x-cp .hrt{font-size:28px;animation:xBeat 1.2s infinite}
  @keyframes xBeat{15%{transform:scale(1.25)}30%{transform:scale(1)}}
  .x-cp b{display:block;margin-top:6px;font-size:1rem}
  .x-cp small{opacity:.85}
  .x-cp .acts{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}
  .x-cp .acts .btn{height:36px;padding:0 14px}
  .x-me-row{display:flex;align-items:center;gap:10px;margin:12px 16px 0;padding:10px 14px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
  .x-me-row .n{flex:1;font-weight:800}
  .x-prem{font-size:.68rem;font-weight:900;padding:2px 8px;border-radius:999px;background:linear-gradient(180deg,#ffe08a,#e8b44a);color:#2a1a00;margin-inline-start:6px}
  .x-sw{width:50px;height:30px;border-radius:15px;border:0;background:var(--line);position:relative;cursor:pointer;flex:none}
  .x-sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:inset-inline-start .2s}
  .x-sw.on{background:var(--brand)}.x-sw.on::after{inset-inline-start:23px}
  @media (prefers-reduced-motion:reduce){.x-gift .ge,.x-gift img,.x-gift::after,.pf2-cover.x-fx::before,.pf2-cover.x-fx i.x-sp,.x-cp .hrt{animation:none}}`;
  document.head.appendChild(css);

  /* =================================================================
     🛡️ ROOM ASSISTANTS — the host names up to 2; their list rides on the host's LiveKit attributes,
     so everyone sees the 🛡️. An assistant's tap is sent to the host's phone, which does it (the server
     still only takes orders from the host).
     ================================================================= */
  function modsList() {
    try { const h = typeof hostParticipant === "function" ? hostParticipant() : null; return String(h?.attributes?.mods || "").split(",").filter((x) => UUID.test(x)); } catch { return []; }
  }
  const isMod = (id) => !!id && modsList().includes(id);
  async function setMod(id, on, name) {
    if (!lk || !amHost()) return;
    let list = modsList().filter((x) => x !== id);
    if (on) { if (list.length >= 2) return toast(L("زۆرترین ٢ یاریدەدەر", "Up to 2 assistants", "حتى مساعدَين")); list.push(id); }
    try { await lk.localParticipant.setAttributes({ mods: list.join(",") }); } catch (e) { return toast(t("error") + (e?.message || e)); }
    addSystem(on ? L(`🛡️ ${name} ئێستا یاریدەدەرە`, `🛡️ ${name} is now an assistant`, `🛡️ ${name} أصبح مساعداً`) : L(`${name} ئیتر یاریدەدەر نییە`, `${name} is no longer an assistant`, `${name} لم يعد مساعداً`));
    try { renderPeople(); } catch {}
  }
  // buttons in the profile sheet of someone in the room
  function hostButtons(id) {
    if (!lk || !currentRoom || !amHost() || id === me?.id || id === currentRoom.host_id) return "";
    return isMod(id) ? `<button class="btn ghost" id="x-mod-off">🛡️ ${esc(L("لابردنی یاریدەدەر", "Remove assistant", "إزالة المساعد"))}</button>`
      : `<button class="btn ghost" id="x-mod-on">🛡️ ${esc(L("بیکە بە یاریدەدەر", "Make assistant", "اجعله مساعداً"))}</button>`;
  }
  function modButtons(id, participant) {
    if (!lk || !currentRoom || amHost() || !isMod(me?.id) || id === me?.id || id === currentRoom.host_id || isMod(id)) return "";
    const canChat = participant?.permissions ? participant.permissions.canPublishData !== false : true;
    return `<div class="muted small" style="flex-basis:100%">🛡️ ${esc(L("وەک یاریدەدەر", "As an assistant", "كمساعد"))}</div>` +
      (participant?.isMicrophoneEnabled ? `<button class="btn ghost" data-xmod="mute">🔇 ${esc(L("کوژاندنەوەی مایک", "Turn off mic", "إيقاف الميكروفون"))}</button>` : "") +
      `<button class="btn ghost" data-xmod="chat" data-allow="${canChat ? "0" : "1"}">${esc(canChat ? L("🚫 ڕاگرتنی چات", "🚫 Stop chat", "🚫 إيقاف الدردشة") : L("💬 ڕێگەدان بە چات", "💬 Allow chat", "💬 السماح بالدردشة"))}</button>` +
      `<button class="btn danger-ghost" data-xmod="kick">🚪 ${esc(L("دەرکردن لە ژوور", "Remove from room", "إخراج من الغرفة"))}</button>`;
  }
  function wireProfileSheet(id, participant, name) {
    $id("x-mod-on")?.addEventListener("click", () => { closeSheet(); setMod(id, true, name); });
    $id("x-mod-off")?.addEventListener("click", () => { closeSheet(); setMod(id, false, name); });
    document.querySelectorAll("#sheet [data-xmod]").forEach((b) => b.addEventListener("click", () => {
      const action = b.dataset.xmod;
      if (action === "kick" && !confirm(L("لە ژوورەکە دەربکرێت؟", "Remove this person from the room?", "إخراج هذا الشخص؟"))) return;
      closeSheet();
      sendControl({ type: "modact", action, identity: id, allow: b.dataset.allow === "1" }, [currentRoom.host_id]);
      toast(L("✅ نێردرا", "✅ Done", "✅ تم"));
    }));
  }
  // on the host's phone: an assistant asked for something
  function onModAct(p, msg) {
    if (!amHost() || !p || !isMod(p.identity)) return;
    const id = msg?.identity;
    if (typeof id !== "string" || !UUID.test(id) || id === currentRoom.host_id || isMod(id)) return;
    if (msg.action === "mute") hostAction({ action: "mute", identity: id });
    else if (msg.action === "chat") hostAction({ action: "chat", identity: id, allow: !!msg.allow });
    else if (msg.action === "kick") hostAction({ action: "kick", identity: id });
    else return;
    addSystem(`🛡️ ${p.name || t("guest")} · ${msg.action === "mute" ? "🔇" : msg.action === "kick" ? "🚪" : msg.allow ? "💬" : "🚫"}`);
  }

  /* =================================================================
     📨 INVITE FRIENDS TO THE LIVE (a card in their chat, they join with one tap)
     ================================================================= */
  function addInviteButton() {
    const gift = $id("gift-btn");
    if (!gift || $id("x-inv-btn")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "s-round"; b.id = "x-inv-btn"; b.textContent = "📨"; b.hidden = true;
    b.title = L("بانگهێشتی هاوڕێ", "Invite friends", "دعوة الأصدقاء");
    b.addEventListener("click", openInvite);
    gift.before(b);
  }
  async function openInvite() {
    if (!currentRoom) return;
    const room = currentRoom, friends = mutualFriends();
    openSheet(`<h1>📨 ${esc(L("بانگهێشتی هاوڕێ بۆ ئەم لایڤە", "Invite friends to this live", "ادعُ أصدقاءك إلى البث"))}</h1>
      <div class="x-friends" id="x-friends">${friends.length ? `<div class="empty">…</div>` : `<div class="muted small">${esc(t("noFriendsYet"))}</div>`}</div>`);
    if (!friends.length) return;
    await loadProfiles(friends);
    const box = $id("x-friends"); if (!box) return;
    box.innerHTML = friends.slice(0, 80).map((id) => {
      const p = profileCache.get(id) || { name: t("guest") };
      return `<div class="row-item">${avHtml(p.name, p.avatar_url, "sm")}<div class="info"><div class="name" dir="auto">${esc(p.name)}</div></div>
        <button class="btn sm" type="button" data-xinv="${esc(id)}">${esc(L("بانگهێشت", "Invite", "دعوة"))}</button></div>`;
    }).join("");
    box.querySelectorAll("[data-xinv]").forEach((b) => b.addEventListener("click", async () => {
      if (b.disabled) return;
      b.disabled = true;
      const { error } = await sb.from("messages").insert({ receiver: b.dataset.xinv, body: `[live:${room.id}]` });
      if (error) { b.disabled = false; return toast(/row-level|policy/i.test(error.message) ? t("mutualOnly") : t("error") + error.message); }
      b.textContent = L("نێردرا ✓", "Sent ✓", "أُرسلت ✓");
      window.Push?.notify("dm", { target: b.dataset.xinv });
    }));
  }

  /* =================================================================
     📊 REPORT WHEN MY LIVE ENDS
     ================================================================= */
  let stat = null;
  setInterval(() => {
    const host = typeof currentRoom !== "undefined" && currentRoom && typeof lk !== "undefined" && lk && amHost();
    if (host) {
      if (!stat || stat.id !== currentRoom.id) stat = { id: currentRoom.id, title: currentRoom.title || "", start: Date.now(), peak: 0, seen: new Set() };
      try { const ps = allParticipants(); stat.peak = Math.max(stat.peak, ps.length - 1); ps.forEach((p) => p.identity !== me.id && stat.seen.add(p.identity)); } catch {}
      stat.last = Date.now();
    } else if (stat && (typeof currentRoom === "undefined" || !currentRoom)) {
      const s = stat; stat = null;
      if (s.last - s.start > 60e3) showReport(s).catch(() => {});
    }
    const ib = $id("x-inv-btn"); if (ib) ib.hidden = !(typeof currentRoom !== "undefined" && currentRoom);
    addInviteButton();
  }, 3000);
  async function showReport(s) {
    const since = new Date(s.start).toISOString();
    const [g, f] = await Promise.all([
      sb.from("gift_sends").select("from_id,from_name,price,diamonds").eq("room_id", s.id).eq("to_id", me.id).gte("created_at", since).limit(2000),
      sb.from("follows").select("follower", { count: "exact", head: true }).eq("followee", me.id).gte("created_at", since),
    ]);
    const rows = g.data || [];
    const coins = rows.reduce((a, r) => a + (r.price || 0), 0), dia = rows.reduce((a, r) => a + (r.diamonds || 0), 0);
    const by = new Map(); rows.forEach((r) => { const k = r.from_id || r.from_name; const o = by.get(k) || { n: r.from_name || t("guest"), id: r.from_id, c: 0 }; o.c += r.price || 0; by.set(k, o); });
    const top = [...by.values()].sort((a, b) => b.c - a.c).slice(0, 3);
    const mins = Math.round((s.last - s.start) / 60000), dur = `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
    openSheet(`<h1>📊 ${esc(L("لایڤەکەت تەواو بوو", "Your live has ended", "انتهى البث"))}</h1><div class="muted small" dir="auto">${esc(s.title)}</div>
      <div class="x-rep">
        <div><b>${dur}</b><span>⏱️ ${esc(L("ماوە (کاتژمێر:خولەک)", "Length (h:min)", "المدة"))}</span></div>
        <div><b>${fmt(s.peak)}</b><span>👥 ${esc(L("زۆرترین بینەر پێکەوە", "Most viewers at once", "أعلى عدد مشاهدين"))}</span></div>
        <div><b>${fmt(s.seen.size)}</b><span>👀 ${esc(L("کۆی بینەران", "People who came", "إجمالي الزوار"))}</span></div>
        <div><b>+${fmt(f.count || 0)}</b><span>➕ ${esc(L("فۆڵۆوەری نوێ", "New followers", "متابعون جدد"))}</span></div>
        <div><b>${fmt(coins)}</b><span>🎁 ${esc(L("کۆینی دیارییەکان", "Gift coins", "عملات الهدايا"))}</span></div>
        <div><b>${fmt(dia)}</b><span>💎 ${esc(L("ئەڵماسی وەرگیراو", "Diamonds earned", "الألماس"))}</span></div>
      </div>
      ${top.length ? `<b>👑 ${esc(L("زۆرترین دیاری", "Top gifters", "أكثر المهدين"))}</b><div class="x-top">${top.map((x, i) => `<div class="row-item"><span style="font-size:22px">${["🥇", "🥈", "🥉"][i]}</span><div class="info"><div class="name" dir="auto">${esc(x.n)}</div></div><span class="pill">🪙 ${fmt(x.c)}</span></div>`).join("")}</div>` : ""}
      <button class="btn block" type="button" id="x-rep-ok" style="margin-top:12px">${esc(t("close"))}</button>`);
    $id("x-rep-ok")?.addEventListener("click", closeSheet);
  }

  /* =================================================================
     💬 CHAT
     ================================================================= */
  // does the database have update-53 yet? (otherwise these parts stay hidden and nothing breaks)
  let v53 = null;
  async function hasV53() {
    if (v53 !== null) return v53;
    try { const { error } = await sb.from("messages").select("vanish").limit(1); v53 = !error; } catch { v53 = false; }
    return v53;
  }
  let vanishOn = false;
  const vanKey = () => "x_van_" + (typeof dmWith !== "undefined" && dmWith ? dmWith.id : "");
  function paintVanish() {
    const b = $id("x-van-btn"); if (b) b.classList.toggle("on", vanishOn);
    let n = $id("x-vnote");
    if (vanishOn && !n) { n = document.createElement("div"); n.id = "x-vnote"; n.className = "x-vnote"; n.textContent = L("⏱️ نامە نوێیەکانت دوای بینین ون دەبن", "⏱️ Your new messages disappear after they are seen", "⏱️ رسائلك الجديدة تختفي بعد رؤيتها"); $id("dm-list")?.after(n); }
    else if (!vanishOn && n) n.remove();
  }
  // the chat background I chose (only on my phone)
  const BGS = [
    ["", L("سادە", "Plain", "عادي"), 0, ""],
    ["gold", L("کۆشکی زێڕین", "Golden palace", "القصر الذهبي"), 5000, "radial-gradient(80% 60% at 70% 20%,rgba(232,180,74,.35),transparent 60%),linear-gradient(160deg,#1a130a,#07060a)"],
    ["ocean", L("دەریای شین", "Deep ocean", "المحيط"), 6000, "radial-gradient(70% 50% at 30% 20%,rgba(47,209,179,.3),transparent 60%),linear-gradient(180deg,#06243a,#030c16)"],
    ["garden", L("باخچەی گوڵ", "Flower garden", "حديقة الزهور"), 8000, "radial-gradient(60% 50% at 20% 80%,rgba(255,122,176,.35),transparent 60%),radial-gradient(60% 50% at 80% 20%,rgba(155,89,255,.3),transparent 60%),#1a0f1e"],
    ["rose", L("گوڵی سوور", "Red rose", "الوردة الحمراء"), 9000, "radial-gradient(70% 50% at 50% 10%,rgba(229,72,77,.4),transparent 65%),linear-gradient(180deg,#2a0609,#0e0203)"],
    ["stars", L("شەوی ئەستێرە", "Starry night", "ليلة النجوم"), 12000, "radial-gradient(1px 1px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 60%,#fff,transparent),radial-gradient(1.5px 1.5px at 40% 80%,#fff,transparent),radial-gradient(1px 1px at 85% 15%,#fff,transparent),linear-gradient(180deg,#0b1a3a,#050814)"],
  ];
  const myBg = () => { try { return localStorage.getItem("x_chat_bg") || ""; } catch { return ""; } };
  function applyBg() {
    const scr = $id("screen-dm"); if (!scr) return;
    const b = BGS.find((x) => x[0] === myBg());
    scr.style.background = b && b[3] ? b[3] : "";
  }
  async function openBgs() {
    if (!(await hasV53())) return toast(L("ئەمە هێشتا ئامادە نییە", "Not ready yet", "غير جاهز بعد"));
    const own = new Set([""]);
    try { const { data } = await sb.from("chat_bg_owned").select("bg"); (data || []).forEach((r) => own.add(r.bg)); } catch {}
    const cur = myBg();
    openSheet(`<h1>🎨 ${esc(L("باکگراوندی چات", "Chat background", "خلفية الدردشة"))}</h1>
      <div class="x-bgs">${BGS.map((b) => `<button type="button" data-xbg="${b[0]}" class="${b[0] === cur ? "on" : ""}"><i style="background:${b[3] || "var(--soft)"}"></i>${esc(b[1])}
        <small>${own.has(b[0]) ? (b[0] === cur ? "✓ " + esc(L("دانراوە", "In use", "مستخدمة")) : esc(L("هی تۆیە", "Yours", "لك"))) : "🪙 " + fmt(b[2])}</small></button>`).join("")}</div>`);
    document.querySelectorAll("#sheet [data-xbg]").forEach((btn) => btn.addEventListener("click", async () => {
      const id = btn.dataset.xbg, b = BGS.find((x) => x[0] === id);
      if (!own.has(id)) {
        if (!confirm(L(`«${b[1]}» بە ${fmt(b[2])} کۆین بکڕیت؟`, `Buy “${b[1]}” for ${fmt(b[2])} coins?`, `شراء «${b[1]}» مقابل ${fmt(b[2])} عملة؟`))) return;
        const { data, error } = await sb.rpc("buy_chat_bg", { p_bg: id });
        const r = (Array.isArray(data) ? data[0] : data) || {};
        if (error) return toast(t("error") + error.message);
        if (r.o_status === "no_coins") return toast(t("w_noCoins"));
        if (r.o_status !== "ok" && r.o_status !== "owned") return toast(t("error") + (r.o_status || ""));
        if (typeof loadWallet === "function") loadWallet().catch(() => {});
      }
      try { localStorage.setItem("x_chat_bg", id); } catch {}
      applyBg(); closeSheet();
    }));
  }
  // 🎁 a gift from the chat
  async function openChatGift() {
    if (typeof dmWith === "undefined" || !dmWith || !dmCanSend) return toast(t("mutualOnly"));
    const to = dmWith;
    openSheet(`<h1>🎁 ${esc(L("دیاری بۆ", "A gift for", "هدية لـ"))} <span dir="auto">${esc(to.name || "")}</span></h1><div class="empty">…</div>`);
    let cat = [];
    try { await Promise.all([loadCatalog(), loadWallet()]); cat = (W.catalog || []).slice(0, 24); } catch {}
    const coins = W.wallet?.coins || 0;
    if (!cat.length) return openSheet(`<div class="empty">${esc(t("loadFail"))}</div>`);
    openSheet(`<h1>🎁 ${esc(L("دیاری بۆ", "A gift for", "هدية لـ"))} <span dir="auto">${esc(to.name || "")}</span></h1>
      <div class="muted small">🪙 ${fmt(coins)}</div>
      <div class="x-gpick">${cat.map((g) => `<button type="button" data-xg="${esc(g.id)}" class="${g.price > coins ? "poor" : ""}">${g.image_url ? `<img src="${esc(g.image_url)}" alt="">` : `<span>${esc(g.emoji || "🎁")}</span>`}${esc(g.name || g.id)}<small>🪙 ${fmt(g.price)}</small></button>`).join("")}</div>`);
    document.querySelectorAll("#sheet [data-xg]").forEach((b) => b.addEventListener("click", async () => {
      const g = cat.find((x) => x.id === b.dataset.xg); if (!g) return;
      if ((W.wallet?.coins || 0) < g.price) return toast(t("w_noCoins"));
      closeSheet();
      const { data, error } = await sb.rpc("send_gifts", { p_to: to.id, p_gift: g.id, p_room: null, p_qty: 1 });
      const r = (Array.isArray(data) ? data[0] : data) || {};
      if (error) return toast(t("error") + error.message);
      if (r.o_status !== "ok") return toast(r.o_status === "no_coins" ? t("w_noCoins") : t("error") + (r.o_status || ""));
      if (r.o_coins != null && W.wallet) W.wallet.coins = r.o_coins;
      const ins = await sb.from("messages").insert({ receiver: to.id, body: `[gift:${g.id}:1]` }).select().single();
      if (!ins.error && ins.data && typeof dmWith !== "undefined" && dmWith?.id === to.id) appendDm(ins.data);
      window.Push?.notify("gift", { target: to.id });
    }));
  }
  // ↪️ forward a message to another friend
  async function forward(m) {
    const body = m?.body ? String(m.body).slice(0, 1000) : "";
    if (!body) return toast(L("نامەی دەنگی ناتوانرێت فۆروارد بکرێت", "Voice messages can't be forwarded", "لا يمكن إعادة توجيه الرسائل الصوتية"));
    const friends = mutualFriends().filter((id) => id !== (typeof dmWith !== "undefined" && dmWith ? dmWith.id : ""));
    openSheet(`<h1>↪️ ${esc(L("ناردن بۆ…", "Forward to…", "إعادة توجيه إلى…"))}</h1><div class="muted small" dir="auto" style="margin-bottom:8px">${esc(body.slice(0, 120))}</div>
      <div class="x-friends" id="x-fw">${friends.length ? `<div class="empty">…</div>` : `<div class="muted small">${esc(t("noFriendsYet"))}</div>`}</div>`);
    if (!friends.length) return;
    await loadProfiles(friends);
    const box = $id("x-fw"); if (!box) return;
    box.innerHTML = friends.slice(0, 80).map((id) => { const p = profileCache.get(id) || { name: t("guest") };
      return `<div class="row-item">${avHtml(p.name, p.avatar_url, "sm")}<div class="info"><div class="name" dir="auto">${esc(p.name)}</div></div><button class="btn sm" type="button" data-xfw="${esc(id)}">${esc(L("ناردن", "Send", "إرسال"))}</button></div>`; }).join("");
    box.querySelectorAll("[data-xfw]").forEach((b) => b.addEventListener("click", async () => {
      if (b.disabled) return; b.disabled = true;
      const { error } = await sb.from("messages").insert({ receiver: b.dataset.xfw, body });
      if (error) { b.disabled = false; return toast(t("error") + error.message); }
      b.textContent = L("نێردرا ✓", "Sent ✓", "أُرسلت ✓");
      window.Push?.notify("dm", { target: b.dataset.xfw });
    }));
  }
  // the two special chat cards: 🎙️ live invite and 🎁 gift
  function chatCard(div, m, mine, tm) {
    const body = String(m.body || "");
    let x = /^\[live:([0-9a-f-]{36})\]$/i.exec(body);
    if (x) {
      const roomId = x[1];
      div.innerHTML = `<div class="b"><div class="x-card"><span class="ic">🎙️</span><span><b>${esc(mine ? L("بانگهێشتت کرد بۆ لایڤ", "You invited them to a live", "دعوتهم إلى بث") : L("بانگهێشتت کرا بۆ لایڤ", "You're invited to a live", "تمت دعوتك إلى بث"))}</b><small class="x-rt">…</small></span></div>${tm}</div>`;
      sb.from("rooms").select("*").eq("id", roomId).maybeSingle().then(({ data: r }) => {
        const s = div.querySelector(".x-rt"); if (!s) return;
        s.textContent = r ? (r.is_live ? `${r.title || ""} · ${L("ئێستا بچۆ ژوورەوە ›", "join now ›", "انضم الآن ›")}` : L("ئەم لایڤە تەواو بووە", "This live has ended", "انتهى هذا البث")) : "—";
        div.querySelector(".x-card")?.addEventListener("click", async () => {
          if (!r || !r.is_live) return toast(L("ئەم لایڤە تەواو بووە", "This live has ended", "انتهى هذا البث"));
          if (r.locked && r.host_id !== me.id && window.RoomsPlus) { const code = await RoomsPlus.askCode(r); if (code) joinRoom(r, code); return; }
          joinRoom(r);
        });
      });
      return true;
    }
    x = /^\[gift:([a-z0-9_]{1,40}):(\d{1,4})\]$/i.exec(body);
    if (x) {
      const gid = x[1], qty = Number(x[2]) || 1;
      div.innerHTML = `<div class="b"><div class="x-gift"><span class="ge">🎁</span><b class="x-gn">…</b><small>${esc(mine ? L("دیارییەکت نارد", "You sent a gift", "أرسلت هدية") : L("دیارییەکی بۆ ناردیت", "sent you a gift", "أرسل لك هدية"))}${qty > 1 ? " ×" + qty : ""}</small></div>${tm}</div>`;
      Promise.resolve(typeof loadCatalog === "function" ? loadCatalog() : []).then(() => {
        const g = (W.catalog || []).find((c) => c.id === gid);
        const nm = div.querySelector(".x-gn"); if (nm) nm.textContent = g ? (g.name || g.id) : gid;
        const ge = div.querySelector(".ge");
        if (g && ge) { if (g.image_url && typeof safeAvatar === "function") { const img = document.createElement("img"); img.src = g.image_url; img.alt = ""; ge.replaceWith(img); } else ge.textContent = g.emoji || "🎁"; }
      }).catch(() => {});
      return true;
    }
    return false;
  }
  // every chat bubble: swipe to reply, ⏱️ disappearing
  function decorate(div, m, mine) {
    const b = div.querySelector(".b");
    if (b && !m.audio_path) {
      const hint = document.createElement("span"); hint.className = "x-hint"; hint.textContent = "↩️"; div.appendChild(hint);
      let x0 = null, y0 = 0, dx = 0, lock = false;
      b.addEventListener("touchstart", (e) => { if (e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; lock = false; b.style.transition = "none"; }, { passive: true });
      b.addEventListener("touchmove", (e) => {
        if (x0 == null) return;
        const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
        if (!lock && Math.abs(my) > Math.abs(mx)) { x0 = null; b.style.transform = ""; return; }
        lock = true; dx = Math.max(-80, Math.min(80, mx));
        b.style.transform = `translateX(${dx}px)`; hint.style.opacity = String(Math.min(1, Math.abs(dx) / 60));
      }, { passive: true });
      const end = () => {
        if (x0 == null) return; x0 = null;
        b.style.transition = ""; b.style.transform = ""; hint.style.opacity = "0";
        if (Math.abs(dx) > 55 && typeof dmCanSend !== "undefined" && dmCanSend) { try { navigator.vibrate?.(8); } catch {} window.ChatPlus?.reply?.(m); }
      };
      b.addEventListener("touchend", end); b.addEventListener("touchcancel", end);
    }
    if (m.vanish) {
      div.classList.add("x-van");
      // I received it: it goes away a few seconds after I have seen it, for both of us
      if (m.receiver === me?.id) setTimeout(() => {
        sb.rpc("vanish_seen", { p_id: m.id }).then(() => {}, () => {});
        div.classList.add("x-gone"); setTimeout(() => div.remove(), 1100);
      }, 6000);
    }
  }
  // what to add to a message I send now
  function sendExtra() { return vanishOn && v53 ? { vanish: true } : {}; }
  // a chat opened: header buttons ⏱️ 🎨 and the 🎁 next to the box
  async function dmOpen() {
    applyBg();
    try { vanishOn = localStorage.getItem(vanKey()) === "1"; } catch { vanishOn = false; }
    const hd = document.querySelector("#screen-dm > .appbar");
    const ok = await hasV53();
    if (hd && ok && !$id("x-van-btn")) {
      const mk = (id, txt, title, fn) => { const b = document.createElement("button"); b.type = "button"; b.id = id; b.className = "icon-btn dm-mute x-hbtn"; b.textContent = txt; b.title = title; b.setAttribute("aria-label", title); b.addEventListener("click", fn); return b; };
      const mute = $id("dm-mute");
      const van = mk("x-van-btn", "⏱️", L("نامەی کاتی", "Disappearing messages", "رسائل مؤقتة"), () => {
        vanishOn = !vanishOn; try { localStorage.setItem(vanKey(), vanishOn ? "1" : "0"); } catch {}
        paintVanish(); toast(vanishOn ? L("⏱️ نامەی کاتی داگیرسا", "⏱️ Disappearing messages on", "⏱️ تم التفعيل") : L("نامەی کاتی کوژایەوە", "Disappearing messages off", "تم الإيقاف"));
      });
      const bg = mk("x-bg-btn", "🎨", L("باکگراوندی چات", "Chat background", "خلفية الدردشة"), openBgs);
      if (mute) { mute.before(bg); mute.before(van); } else { hd.appendChild(bg); hd.appendChild(van); }
    }
    if (!ok) vanishOn = false;
    paintVanish();
    const form = $id("dm-form");
    if (form && !$id("x-gift-btn")) {
      const b = document.createElement("button"); b.type = "button"; b.id = "x-gift-btn"; b.className = "dm-rec"; b.textContent = "🎁"; b.title = t("gifts");
      b.style.flex = "none";
      b.addEventListener("click", openChatGift);
      form.prepend(b);
    }
  }

  /* =================================================================
     👤 PROFILE: ✨ animated background (VIP) · 💞 CP
     ================================================================= */
  async function profileExtras(root, p, isMe) {
    if (!root || !p?.id || !(await hasV53())) return;
    const [fx, cp, inbox] = await Promise.all([
      sb.rpc("cover_fx_of", { p_user: p.id }).then((r) => r.data === true, () => false),
      sb.rpc("cp_of", { p_user: p.id }).then((r) => (Array.isArray(r.data) ? r.data[0] : r.data) || null, () => null),
      isMe ? sb.rpc("cp_inbox").then((r) => r.data || [], () => []) : Promise.resolve([]),
    ]);
    if (root._p !== p) return;
    // ✨
    const cover = root.querySelector(".pf2-cover");
    if (cover && fx && !cover.classList.contains("x-fx")) {
      cover.classList.add("x-fx");
      for (let i = 0, s = 7; i < 12; i++) { s = (s * 16807) % 2147483647; const sp = document.createElement("i"); sp.className = "x-sp"; sp.style.left = (s % 100) + "%"; sp.style.top = (55 + (s % 40)) + "%"; sp.style.animationDelay = (i * 0.5) + "s"; cover.appendChild(sp); }
    }
    root.querySelectorAll(".x-cp, .x-me-row").forEach((x) => x.remove());
    const head = root.querySelector(".pf2-head"); if (!head) return;
    let html = "";
    // 💞 their couple
    if (cp?.partner) {
      const other = (await getProfile(cp.partner)) || { id: cp.partner, name: t("guest") };
      const days = Math.max(1, Math.floor((Date.now() - new Date(cp.since).getTime()) / 864e5) + 1);
      html += `<div class="x-cp"><div class="pair">${avHtml(p.name, p.avatar_url, "md")}<span class="hrt">💞</span><span data-xcpo>${avHtml(other.name, other.avatar_url, "md")}</span></div>
        <b dir="auto">${esc(p.name || "")} & ${esc(other.name || "")}</b><small>${esc(L(`جووتی CP · ${days} ڕۆژ پێکەوە`, `CP couple · ${days} days together`, `ثنائي CP · ${days} يوم معاً`))}</small>
        ${isMe ? `<div class="acts"><button class="btn ghost" type="button" data-xcp="break">💔 ${esc(L("کۆتاییهێنان", "End", "إنهاء"))}</button></div>` : ""}</div>`;
    } else if (!isMe && me && p.id !== me.id) {
      html += `<div class="x-cp"><b>💞 CP</b><small>${esc(L("بە ئەڵقەیەکی 💍 ٩٩٩ کۆینی داوای لێ بکە ببنە جووت. ئەگەر ڕەتی کردەوە، کۆینەکەت بۆ دەگەڕێتەوە.", "Ask with a 💍 999-coin ring to become a couple. If they say no, you get your coins back.", "اطلب بخاتم 💍 بـ999 عملة. إذا رفض تعود عملاتك."))}</small>
        <div class="acts"><button class="btn" type="button" data-xcp="ask">💍 ${esc(L("داواکاریی CP", "Ask for CP", "طلب CP"))}</button></div></div>`;
    }
    // 💌 requests waiting for me
    if (isMe && inbox.length) {
      const ids = inbox.map((r) => r.from_id);
      await loadProfiles(ids);
      html += inbox.map((r) => { const o = profileCache.get(r.from_id) || { name: t("guest") };
        return `<div class="x-cp"><div class="pair">${avHtml(o.name, o.avatar_url, "md")}<span class="hrt">💍</span></div><b dir="auto">${esc(L(`${o.name} داوای CP ی لێکردوویت`, `${o.name} asked you to be a CP couple`, `${o.name} طلب منك CP`))}</b>
          <div class="acts"><button class="btn" type="button" data-xcpy="${esc(r.from_id)}">💞 ${esc(L("قبووڵ", "Accept", "قبول"))}</button><button class="btn ghost" type="button" data-xcpn="${esc(r.from_id)}">${esc(L("نا", "No", "لا"))}</button></div></div>`; }).join("");
    }
    // ✨ switch on my own page
    if (isMe) html += `<div class="x-me-row"><span class="n">✨ ${esc(L("باکگراوندی جووڵاو", "Animated background", "خلفية متحركة"))}<span class="x-prem">VIP</span></span><button class="x-sw${fx ? " on" : ""}" type="button" id="x-fx-sw" aria-label="animated background"></button></div>`;
    if (!html) return;
    head.insertAdjacentHTML("afterend", html);
    root.querySelector("[data-xcpo]")?.addEventListener("click", () => openProfilePage(cp.partner));
    root.querySelector('[data-xcp="ask"]')?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      if (!confirm(L(`ئەڵقەیەکی 💍 بە ٩٩٩ کۆین بۆ ${p.name} بنێریت؟`, `Send ${p.name} a 💍 ring for 999 coins?`, `إرسال خاتم 💍 بـ999 عملة إلى ${p.name}؟`))) return;
      btn.disabled = true;
      const { data, error } = await sb.rpc("cp_request", { p_to: p.id });
      if (error) { btn.disabled = false; return toast(t("error") + error.message); }
      const msg = { ok: L("💍 نێردرا! چاوەڕێی وەڵامەکەی بە", "💍 Sent! Wait for their answer", "💍 أُرسل! انتظر الرد"), no_coins: t("w_noCoins"), you_have_cp: L("تۆ پێشتر جووتت هەیە", "You already have a CP", "لديك CP بالفعل"),
        they_have_cp: L("ئەم کەسە پێشتر جووتی هەیە", "They already have a CP", "لديه CP بالفعل"), already: L("پێشتر داوات کردووە", "You already asked", "طلبت مسبقاً"), too_many: L("زۆرترین ٣ داواکاری پێکەوە", "Up to 3 requests at once", "حتى 3 طلبات"), blocked: t("error") }[data] || t("error") + data;
      toast(msg); if (typeof loadWallet === "function") loadWallet().catch(() => {});
    });
    root.querySelector('[data-xcp="break"]')?.addEventListener("click", async () => {
      if (!confirm(L("جووتەکەتان کۆتایی پێبێت؟", "End your CP couple?", "إنهاء ثنائي CP؟"))) return;
      await sb.rpc("cp_break"); profileExtras(root, p, isMe);
    });
    root.querySelectorAll("[data-xcpy],[data-xcpn]").forEach((b) => b.addEventListener("click", async () => {
      const yes = !!b.dataset.xcpy, from = b.dataset.xcpy || b.dataset.xcpn;
      const { data, error } = await sb.rpc("cp_answer", { p_from: from, p_yes: yes });
      if (error) return toast(t("error") + error.message);
      toast(data === "paired" ? L("💞 ئێستا جووتن!", "💞 You are a couple now!", "💞 أصبحتما ثنائياً!") : data === "busy" ? L("یەکێکتان پێشتر جووتی هەیە", "One of you already has a CP", "أحدكما لديه CP") : L("ڕەت کرایەوە", "Declined", "تم الرفض"));
      profileExtras(root, p, isMe);
    }));
    root.querySelector("#x-fx-sw")?.addEventListener("click", async (e) => {
      const sw = e.currentTarget, on = !sw.classList.contains("on");
      const { data, error } = await sb.rpc("set_cover_fx", { p_on: on });
      if (error) return toast(t("error") + error.message);
      if (data === "vip_only") { toast(L("👑 بۆ ئەمە پێویستە چوارچێوەیەکی VIP ت هەبێت", "👑 You need a VIP frame for this", "👑 تحتاج إطار VIP")); window.VipFrames?.openShop?.(); return; }
      sw.classList.toggle("on", on);
      const cv = root.querySelector(".pf2-cover");
      if (cv && !on) { cv.classList.remove("x-fx"); cv.querySelectorAll(".x-sp").forEach((x) => x.remove()); }
      else profileExtras(root, p, isMe);
    });
  }

  window.Extras = { isMod, hostButtons, modButtons, wireProfileSheet, onModAct, chatCard, decorate, sendExtra, dmOpen, forward, profile: profileExtras };
})();
