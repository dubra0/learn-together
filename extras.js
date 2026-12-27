/* =====================================================================
   Learn Together — extras (needs supabase/update-53-chat-profile-plus.sql for the 💬/👤 parts)
   🎙️ live:    📨 invite friends to the live   (admins and the report when a live ends are in live-host.js)
   💬 chat:    ↩️ swipe to reply · ↪️ forward · ⏱️ disappearing messages · 🎁 gifts in chat · 🎨 chat backgrounds
   👤 profile: 💞 CP couples
   Uses globals from app.js / wallet.js: sb, me, profile, lk, currentRoom, amHost, hostAction, sendControl, hostParticipant,
   allParticipants, renderPeople, addSystem, openSheet, closeSheet, toast, t, esc, avHtml, uiLang, mutualFriends,
   loadProfiles, profileCache, getProfile, dmWith, dmCanSend, appendDm, joinRoom, openProfilePage, loadCatalog, loadWallet, W.
   ===================================================================== */
"use strict";
(() => {
  const L = (ckb, en, ar) => (typeof uiLang !== "undefined" && uiLang === "ckb" ? ckb : typeof uiLang !== "undefined" && uiLang === "ar" ? ar || en : en);
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const $id = (id) => document.getElementById(id);

  const css = document.createElement("style");
  css.textContent = `
  .x-friends .row-item{cursor:default}
  .x-friends .row-item .btn{flex:none}
  .x-card{display:flex;align-items:center;gap:12px;min-width:200px;padding:11px 14px 11px 13px;border-radius:19px;cursor:pointer;background:linear-gradient(160deg,#2a1e0c,#120c06);color:#f4efe3;border:1px solid rgba(232,180,74,.55)}
  .x-card .ic{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:linear-gradient(165deg,#fbeabd,#e2b660);color:#2a1a00}
  .x-card .ic .ico{width:22px;height:22px}
  .x-card b{display:block;font-size:.94rem}.x-card small{display:block;opacity:.75}
  .x-gift{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:130px;padding:12px 16px;border-radius:18px;text-align:center;position:relative;overflow:hidden;
    background:linear-gradient(160deg,#2a1e0c,#120c06);color:#f4efe3;border:1px solid rgba(232,180,74,.55)}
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

  // the 📨 button is there only while I'm in a live
  setInterval(() => {
    const ib = $id("x-inv-btn"); if (ib) ib.hidden = !(typeof currentRoom !== "undefined" && currentRoom);
    addInviteButton();
  }, 3000);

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
    const b = $id("x-van-btn"); if (b) { b.classList.toggle("on", vanishOn); b.setAttribute("aria-pressed", vanishOn); }
    dmFlags();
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
  // 🛍️ the owner's prices and what is hidden come from the admin page (coin-prices.js); the numbers above are the first ones
  const BG1 = BGS.map((b) => b[2]), CPX = window.CoinPrices, coinTag = (n) => (n ? "🪙 " + fmt(n) : t("cx_free"));
  CPX?.use((cp) => BGS.forEach((b, i) => { if (!b[0]) return; b[2] = cp.price("chat", b[0], BG1[i]); b[4] = !cp.on("chat", b[0]); }));
  const cpPrice = () => CPX?.price("cp", "ring", 999) ?? 999;
  const myBg = () => { try { return localStorage.getItem("x_chat_bg") || ""; } catch { return ""; } };
  function applyBg() {
    const scr = $id("screen-dm"); if (!scr) return;
    const b = BGS.find((x) => x[0] === myBg());
    scr.style.background = b && b[3] ? b[3] : "";
  }
  async function openBgs() {
    if (!(await hasV53())) return toast(L("ئەمە هێشتا ئامادە نییە", "Not ready yet", "غير جاهز بعد"));
    const own = new Set([""]);
    try { const [{ data }] = await Promise.all([sb.from("chat_bg_owned").select("bg"), CPX?.load()]); (data || []).forEach((r) => own.add(r.bg)); } catch {}
    const cur = myBg();
    openSheet(`<h1>🎨 ${esc(L("باکگراوندی چات", "Chat background", "خلفية الدردشة"))}</h1>
      <div class="x-bgs">${BGS.filter((b) => !b[4] || own.has(b[0])).map((b) => `<button type="button" data-xbg="${b[0]}" class="${b[0] === cur ? "on" : ""}"><i style="background:${b[3] || "var(--soft)"}"></i>${esc(b[1])}
        <small>${own.has(b[0]) ? (b[0] === cur ? "✓ " + esc(L("دانراوە", "In use", "مستخدمة")) : esc(L("هی تۆیە", "Yours", "لك"))) : coinTag(b[2])}</small></button>`).join("")}</div>`);
    document.querySelectorAll("#sheet [data-xbg]").forEach((btn) => btn.addEventListener("click", async () => {
      const id = btn.dataset.xbg, b = BGS.find((x) => x[0] === id);
      if (!own.has(id)) {
        if (b[2] && !confirm(L(`«${b[1]}» بە ${fmt(b[2])} کۆین بکڕیت؟`, `Buy “${b[1]}” for ${fmt(b[2])} coins?`, `شراء «${b[1]}» مقابل ${fmt(b[2])} عملة؟`))) return;
        const args = { p_bg: id }, { data, error } = await sb.rpc("buy_chat_bg", CPX?.seen(args, b[2]) || args);
        const r = (Array.isArray(data) ? data[0] : data) || {};
        if (error) return toast(t("error") + error.message);
        if (await CPX?.moved(r.o_status)) return openBgs();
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
      div.innerHTML = `<div class="b"><div class="x-card"><span class="ic">${ico("live")}</span><span><b>${esc(mine ? L("بانگهێشتت کرد بۆ لایڤ", "You invited them to a live", "دعوتهم إلى بث") : L("بانگهێشتت کرا بۆ لایڤ", "You're invited to a live", "تمت دعوتك إلى بث"))}</b><small class="x-rt">…</small></span></div>${tm}</div>`;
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
      const b = document.createElement("button"); b.type = "button"; b.id = "x-gift-btn"; b.className = "dm-ic"; b.innerHTML = ico("gift"); b.title = t("gifts"); b.setAttribute("aria-label", b.title);
      b.addEventListener("click", openChatGift);
      $id("dm-photo").before(b);
    }
  }

  /* =================================================================
     👤 PROFILE: 💞 CP
     ================================================================= */
  async function profileExtras(root, p, isMe) {
    if (!root || !p?.id || !(await hasV53())) return;
    const [cp, inbox] = await Promise.all([
      sb.rpc("cp_of", { p_user: p.id }).then((r) => (Array.isArray(r.data) ? r.data[0] : r.data) || null, () => null),
      isMe ? sb.rpc("cp_inbox").then((r) => r.data || [], () => []) : Promise.resolve([]),
    ]);
    if (root._p !== p) return;
    root.querySelectorAll(".x-cp").forEach((x) => x.remove());
    const head = root.querySelector(".pf2-head"); if (!head) return;
    let html = "";
    // 💞 their couple
    if (cp?.partner) {
      const other = (await getProfile(cp.partner)) || { id: cp.partner, name: t("guest") };
      const days = Math.max(1, Math.floor((Date.now() - new Date(cp.since).getTime()) / 864e5) + 1);
      html += `<div class="x-cp"><div class="pair">${avHtml(p.name, p.avatar_url, "md")}<span class="hrt">💞</span><span data-xcpo>${avHtml(other.name, other.avatar_url, "md")}</span></div>
        <b dir="auto">${esc(p.name || "")} & ${esc(other.name || "")}</b><small>${esc(L(`جووتی CP · ${days} ڕۆژ پێکەوە`, `CP couple · ${days} days together`, `ثنائي CP · ${days} يوم معاً`))}</small>
        ${isMe ? `<div class="acts"><button class="btn ghost" type="button" data-xcp="break">💔 ${esc(L("کۆتاییهێنان", "End", "إنهاء"))}</button></div>` : ""}</div>`;
    } else if (!isMe && me && p.id !== me.id && CPX?.on("cp", "ring") !== false) {
      html += `<div class="x-cp"><b>💞 CP</b>
        <div class="acts"><button class="btn" type="button" data-xcp="ask">💍 ${esc(L("داواکاریی CP", "Ask for CP", "طلب CP"))} · ${esc(coinTag(cpPrice()))}</button></div></div>`;
    }
    // 💌 requests waiting for me
    if (isMe && inbox.length) {
      const ids = inbox.map((r) => r.from_id);
      await loadProfiles(ids);
      html += inbox.map((r) => { const o = profileCache.get(r.from_id) || { name: t("guest") };
        return `<div class="x-cp"><div class="pair">${avHtml(o.name, o.avatar_url, "md")}<span class="hrt">💍</span></div><b dir="auto">${esc(L(`${o.name} داوای CP ی لێکردوویت`, `${o.name} asked you to be a CP couple`, `${o.name} طلب منك CP`))}</b>
          <div class="acts"><button class="btn" type="button" data-xcpy="${esc(r.from_id)}">💞 ${esc(L("قبووڵ", "Accept", "قبول"))}</button><button class="btn ghost" type="button" data-xcpn="${esc(r.from_id)}">${esc(L("نا", "No", "لا"))}</button></div></div>`; }).join("");
    }
    if (!html) return;
    head.insertAdjacentHTML("afterend", html);
    root.querySelector("[data-xcpo]")?.addEventListener("click", () => openProfilePage(cp.partner));
    root.querySelector('[data-xcp="ask"]')?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const cost = cpPrice(), c = fmt(cost);
      if (!confirm(cost ? L(`ئەڵقەیەکی 💍 بە ${c} کۆین بۆ ${p.name} بنێریت؟`, `Send ${p.name} a 💍 ring for ${c} coins?`, `إرسال خاتم 💍 بـ${c} عملة إلى ${p.name}؟`) : L(`ئەڵقەیەکی 💍 بۆ ${p.name} بنێریت؟`, `Send ${p.name} a 💍 ring?`, `إرسال خاتم 💍 إلى ${p.name}؟`))) return;
      btn.disabled = true;
      const args = { p_to: p.id }, { data, error } = await sb.rpc("cp_request", CPX?.seen(args, cost) || args);
      if (error) { btn.disabled = false; return toast(t("error") + error.message); }
      if (await CPX?.moved(data)) return profileExtras(root, p, isMe);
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
  }

  window.Extras = { chatCard, decorate, sendExtra, dmOpen, forward, profile: profileExtras };
})();
