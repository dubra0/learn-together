/* 📞 + 👤 extras (needs supabase/update-37-call-me-plus.sql)
   📞 choose men / women (⭐ Premium) · ⏳ minutes left on the 📞 button
   🎂 birthday (⚙️ Settings; friends see 🎂 that day) · 🔗 profile link · VIP badge for ⭐ Premium (the word alone, no diamond: the owner's wish) */
(() => {
  const W = {
    en: { mp_iam: "I am", mp_m: "👨 Man", mp_f: "👩 Woman", mp_talk: "Talk with", mp_any: "🌍 Anyone", mp_men: "👨 Men", mp_women: "👩 Women", mp_proOnly: "⭐ Choosing men or women is for Premium",
      mp_needMe: "First choose if you are a man or a woman", mp_bday: "🎂 Birthday", mp_bdaySet: "🎂 Birthday saved", mp_bdayNone: "Not set", mp_bdayClear: "Remove", mp_month: "Month", mp_day: "Day",
      mp_bdayToday: "🎂 Today is {name}'s birthday!", mp_bdayTag: "🎂 Birthday today", mp_link: "🔗 Profile link", mp_linkCopied: "🔗 Link copied", mp_vip: "VIP", mp_save: "Save" },
    ckb: { mp_iam: "من", mp_m: "👨 پیاوم", mp_f: "👩 ئافرەتم", mp_talk: "قسە لەگەڵ", mp_any: "🌍 هەر کەسێک", mp_men: "👨 پیاوان", mp_women: "👩 ئافرەتان", mp_proOnly: "⭐ هەڵبژاردنی پیاو یان ئافرەت تەنها بۆ Premium ـە",
      mp_needMe: "سەرەتا هەڵبژێرە کە پیاویت یان ئافرەت", mp_bday: "🎂 ڕۆژی لەدایکبوون", mp_bdaySet: "🎂 ڕۆژی لەدایکبوون پاشەکەوت کرا", mp_bdayNone: "دانەنراوە", mp_bdayClear: "لابردن", mp_month: "مانگ", mp_day: "ڕۆژ",
      mp_bdayToday: "🎂 ئەمڕۆ ڕۆژی لەدایکبوونی {name} ـە!", mp_bdayTag: "🎂 ئەمڕۆ ڕۆژی لەدایکبوونیەتی", mp_link: "🔗 لینکی پرۆفایل", mp_linkCopied: "🔗 لینکەکە کۆپی کرا", mp_vip: "VIP", mp_save: "پاشەکەوت" },
    ar: { mp_iam: "أنا", mp_m: "👨 رجل", mp_f: "👩 امرأة", mp_talk: "تحدث مع", mp_any: "🌍 أي شخص", mp_men: "👨 رجال", mp_women: "👩 نساء", mp_proOnly: "⭐ اختيار الرجال أو النساء لـ Premium فقط",
      mp_needMe: "اختر أولاً إن كنت رجلاً أو امرأة", mp_bday: "🎂 عيد الميلاد", mp_bdaySet: "🎂 تم حفظ عيد الميلاد", mp_bdayNone: "غير محدد", mp_bdayClear: "حذف", mp_month: "الشهر", mp_day: "اليوم",
      mp_bdayToday: "🎂 اليوم عيد ميلاد {name}!", mp_bdayTag: "🎂 عيد ميلاده اليوم", mp_link: "🔗 رابط الملف", mp_linkCopied: "🔗 تم نسخ الرابط", mp_vip: "VIP", mp_save: "حفظ" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  // the line above a shared profile link
  const SEE = { en: "See {name} on Learn Together", ckb: "{name} ببینە لە Learn Together", ar: "شاهد {name} على Learn Together", tr: "{name} Learn Together'da", fa: "{name} را در Learn Together ببین", de: "Schau dir {name} auf Learn Together an", fr: "Découvre {name} sur Learn Together", es: "Mira a {name} en Learn Together" };
  try { for (const [l, s] of Object.entries(SEE)) if (I18N[l]) I18N[l].mp_see = s; } catch {}

  const css = document.createElement("style");
  css.textContent = `
  #rcall .mp-box{display:grid;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px}
  #rcall .mp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  #rcall .mp-row > span{font-weight:800;font-size:.82rem;color:var(--muted);min-width:64px}
  #rcall .mp-row button{border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 12px;font:inherit;font-weight:800;font-size:.82rem;cursor:pointer}
  #rcall .mp-row button.on{border-color:var(--brand);background:var(--soft);color:var(--brand)}
  #rcall .mp-row button.lock::after{content:" ⭐";font-size:.7rem}
  .tabbar .callbtn .mins{position:absolute;top:4px;inset-inline-end:calc(50% - 26px);min-width:16px;height:15px;padding:0 4px;box-sizing:border-box;border-radius:999px;
    background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05;font-size:.6rem;line-height:1;font-weight:900;display:grid;place-items:center;box-shadow:0 1px 4px rgba(0,0,0,.25);z-index:2;font-variant-numeric:tabular-nums}
  .tabbar .callbtn .mins.low{background:#ef4444;color:#fff}
  .pf2-idrow{display:inline-flex;align-items:center;justify-content:center;gap:9px}[dir="rtl"] .pf2-idrow{flex-direction:row-reverse}.pf2-idrow .pf2-idline:not(.idtag){margin:0}
  .pf2-idrow.tg{flex:0 0 100%}.pf2-idrow .pf2-idline.idtag{flex:none;margin:-6px var(--r,-60px) -8px var(--l,-60px)}
  .pf2-vip{display:inline-flex;align-items:center;flex:none;padding:1px 11px;border-radius:999px;font-size:.72rem;font-weight:900;letter-spacing:.06em;color:#3b2300;
    background:linear-gradient(135deg,#fde68a,#f59e0b);box-shadow:0 2px 8px rgba(245,158,11,.4);vertical-align:middle}
  .pf2-bday{display:inline-block;margin:4px 0 0;padding:2px 10px;border-radius:999px;background:rgba(244,114,182,.15);color:#db2777;font-weight:800;font-size:.8rem}
  .pf2 .glass.pf2-link{height:30px;min-width:30px;padding:0 8px;font-size:13px}
  .mp-bd{display:flex;gap:10px;margin:8px 0 14px}.mp-bd label{flex:1;display:grid;gap:4px;font-weight:700;font-size:.85rem}`;
  document.head.appendChild(css);

  const ready = () => typeof me !== "undefined" && me && typeof sb !== "undefined" && sb;

  /* ---------- 📞 man / woman + who to talk with ---------- */
  async function callPrefs(el) {
    const go = el.querySelector("#rc-go"); if (!go || el.querySelector(".mp-box")) return;
    const box = document.createElement("div"); box.className = "mp-box";
    box.innerHTML = `<div class="mp-row"><span>${esc(t("mp_iam"))}</span><button type="button" data-g="m">${esc(t("mp_m"))}</button><button type="button" data-g="f">${esc(t("mp_f"))}</button></div>
      <div class="mp-row"><span>${esc(t("mp_talk"))}</span><button type="button" data-w="any">${esc(t("mp_any"))}</button><button type="button" data-w="m">${esc(t("mp_men"))}</button><button type="button" data-w="f">${esc(t("mp_women"))}</button></div>`;
    go.after(box);
    let st = { o_gender: null, o_want: "any", o_premium: false };
    const paint = () => {
      box.querySelectorAll("[data-g]").forEach((b) => b.classList.toggle("on", b.dataset.g === st.o_gender));
      box.querySelectorAll("[data-w]").forEach((b) => { b.classList.toggle("on", b.dataset.w === st.o_want); b.classList.toggle("lock", b.dataset.w !== "any" && !st.o_premium); });
    };
    try { const { data, error } = await sb.rpc("my_call_prefs"); if (!error) st = (Array.isArray(data) ? data[0] : data) || st; } catch {}
    paint();
    box.addEventListener("click", async (e) => {
      const g = e.target.closest("[data-g]"), w = e.target.closest("[data-w]");
      if (g) {
        const { error } = await sb.rpc("set_my_gender", { p_gender: g.dataset.g });
        if (error) return toast(t("error") + error.message);
        st.o_gender = g.dataset.g; paint();
      } else if (w) {
        if (w.dataset.w !== "any" && !st.o_premium) return toast(t("mp_proOnly"));
        if (w.dataset.w !== "any" && !st.o_gender) return toast(t("mp_needMe"));
        const { error } = await sb.rpc("set_want_gender", { p_want: w.dataset.w });
        if (error) return toast(/premium_only/.test(error.message) ? t("mp_proOnly") : t("error") + error.message);
        st.o_want = w.dataset.w; paint();
      }
    });
  }

  /* ---------- ⏳ minutes left, on the 📞 button ---------- */
  function callBadge(mins) {
    const btn = document.getElementById("tab-call"); if (!btn) return;
    let b = btn.querySelector(".mins");
    if (!b) { b = document.createElement("span"); b.className = "mins"; btn.appendChild(b); }
    b.textContent = mins >= 720 ? "∞" : String(Math.max(0, mins | 0));   // ⭐ Pro: no limit
    b.classList.toggle("low", mins <= 5);
  }
  async function refreshBadge() {
    if (!ready()) return;
    try {
      const { data, error } = await sb.rpc("rc_status"); if (error) return;
      const s = Array.isArray(data) ? data[0] : data; if (!s) return;
      callBadge(Math.floor(Math.max(0, (s.o_limit || 0) - (s.o_used || 0)) / 60));
    } catch {}
  }

  /* ---------- 🎂 birthday ---------- */
  async function openBirthday() {
    let cur = {};
    try { const { data } = await sb.rpc("my_birthday"); cur = (Array.isArray(data) ? data[0] : data) || {}; } catch {}
    const months = Array.from({ length: 12 }, (_, i) => { let n = String(i + 1); try { n = new Intl.DateTimeFormat(uiLang, { month: "long" }).format(new Date(2024, i, 1)); } catch {} return `<option value="${i + 1}" ${cur.o_month === i + 1 ? "selected" : ""}>${esc(n)}</option>`; }).join("");
    const days = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${cur.o_day === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("");
    openSheet(`<h1>${esc(t("mp_bday"))}</h1>
      <div class="mp-bd"><label>${esc(t("mp_month"))}<select id="mp-m"><option value="">—</option>${months}</select></label>
        <label>${esc(t("mp_day"))}<select id="mp-d"><option value="">—</option>${days}</select></label></div>
      <button class="btn block" type="button" id="mp-bsave">${esc(t("mp_save"))}</button>
      ${cur.o_month ? `<button class="btn ghost block" type="button" id="mp-bclear" style="margin-top:8px">${esc(t("mp_bdayClear"))}</button>` : ""}`);
    const save = async (m, d) => {
      const { error } = await sb.rpc("set_birthday", { p_month: m, p_day: d });
      if (error) return toast(t("error") + error.message);
      closeSheet(); toast(t("mp_bdaySet"));
      const st = document.getElementById("me-bday-st"); if (st) st.textContent = m ? `${d}/${m}` : t("mp_bdayNone");
    };
    document.getElementById("mp-bsave").addEventListener("click", () => {
      const m = Number(document.getElementById("mp-m").value) || null, d = Number(document.getElementById("mp-d").value) || null;
      if (!m || !d) return toast(t("mp_bdayNone"));
      save(m, d);
    });
    document.getElementById("mp-bclear")?.addEventListener("click", () => save(null, null));
  }
  async function wireBirthday() {
    const st = document.getElementById("me-bday-st"); if (!st) return;
    try { const { data } = await sb.rpc("my_birthday"); const c = (Array.isArray(data) ? data[0] : data) || {}; st.textContent = c.o_month ? `${c.o_day}/${c.o_month}` : t("mp_bdayNone"); } catch {}
  }
  // once a day: "🎂 Today is Sara's birthday!"
  async function birthdayCheck() {
    if (!ready()) return;
    const key = "bdayShown-" + new Date().toISOString().slice(0, 10);
    try { if (localStorage.getItem(key)) return; } catch {}
    const { data, error } = await sb.rpc("friends_birthdays_today"); if (error || !data?.length) return;
    try { localStorage.setItem(key, "1"); } catch {}
    const ids = data.map((x) => (typeof x === "string" ? x : x.friends_birthdays_today || Object.values(x)[0])).filter(Boolean);
    for (const id of ids.slice(0, 3)) {
      const p = await getProfile(id);
      toast(t("mp_bdayToday", { name: p?.name || t("guest") }), t("open"), () => openProfile(id));
    }
  }

  /* ---------- 🔗 profile link (with the 10-digit ID) ---------- */
  async function shareLink(userId, name) {
    let pid = null;
    try { const { data } = await sb.rpc("public_id_of", { p_user: userId }); pid = data; } catch {}
    const url = pid ? shareUrl("u", pid) : `${siteUrl()}?user=${userId}`;
    // only the link, no words beside it: then the other app shows the card alone (the person's picture and name)
    if (window.ShareApps?.needed) return ShareApps.sheet("", url);
    if (navigator.share) { try { await navigator.share({ url }); return; } catch (e) { if (e?.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); toast(t("mp_linkCopied")); } catch { prompt(t("mp_link"), url); }
  }
  async function openByPublic(v) {
    const n = Number(v); if (!/^\d{1,10}$/.test(String(v || "")) || !n) return;
    const { data } = await sb.rpc("user_by_public_id", { p_id: n });
    if (data) openProfilePage(data);
  }

  /* ---------- on every profile: VIP · 🎂 today · 🔗 link ---------- */
  async function decorateProfile(root, p, isMe) {
    if (!p?.id) return;
    const top = root.querySelector(".pf2-top");
    if (top && !isMe && !top.querySelector(".pf2-link")) {   // not on my own page: the owner wanted it gone from there
      const b = document.createElement("button"); b.type = "button"; b.className = "glass pf2-link"; b.setAttribute("aria-label", t("mp_link")); b.textContent = "🔗";
      b.addEventListener("click", (e) => { e.stopPropagation(); shareLink(p.id, p.name); });
      // someone else: [←]  ……  [🔗][⋯]
      const more = top.querySelector('[data-act="more"]');
      const wrap = document.createElement("span"); wrap.className = "pf2-tl";
      if (more) { more.before(wrap); wrap.append(b, more); } else { top.appendChild(wrap); wrap.appendChild(b); }
    }
    if (vipKnown.get(p.id)) putVip(root, true);   // at once, together with the page: it must not come late like a blink
    const [vip, bd] = await Promise.all([
      sb.rpc("vip_of", { p_ids: [p.id] }).then((r) => (r.error ? null : (r.data || []).length > 0), () => null),   // null = no answer: what we know stays
      sb.rpc("birthday_today", { p_user: p.id }).then((r) => r.data === true, () => false),
    ]);
    if (vip !== null) keepVip(p.id, vip);
    if (root._p !== p) return;
    const nm = root.querySelector(".pf2-name");
    if (bd && nm && !root.querySelector(".pf2-bday")) nm.insertAdjacentHTML("afterend", `<div class="pf2-bday">${esc(t("mp_bdayTag"))}</div>`);
    if (vip !== null) putVip(root, vip);
  }

  // who is VIP, kept on the phone (only the people who are; the newest 300)
  const VIP_KEY = "lt_vip_known", vipKnown = new Map();
  try { for (const u of JSON.parse(localStorage.getItem(VIP_KEY) || "[]")) vipKnown.set(u, true); } catch {}
  function keepVip(id, on) {
    if (!!vipKnown.get(id) === on) return;
    vipKnown.delete(id); if (on) vipKnown.set(id, true);
    try { localStorage.setItem(VIP_KEY, JSON.stringify([...vipKnown.keys()].slice(-300))); } catch {}
  }
  function putVip(root, on) {
    const id = root.querySelector(".pf2-idline"), have = root.querySelector(".pf2-vip"); if (!id || !!have === on) return;
    if (!on) { const row = have.closest(".pf2-idrow"); row.before(id); row.remove(); return; }   // it has ended
    const row = document.createElement("span"); row.className = "pf2-idrow"; id.before(row); row.append(id);   // VIP stands on the right of the ID, in every language
    row.insertAdjacentHTML("beforeend", `<span class="pf2-vip">${esc(t("mp_vip"))}</span>`); besideId(id);
  }

  /* an ID with a moving background (id-tags.js) is drawn on a wide, mostly empty picture: find where the drawing
     really begins and ends, so that VIP stands close to it. people-search.js calls this when the ID has been drawn */
  function besideId(el) {
    const row = el.closest(".pf2-idrow"); if (!row) return;
    const cv = el.classList.contains("idtag") && el.querySelector("canvas.idt"); row.classList.toggle("tg", !!cv); if (!cv) return;
    let a = 60, b = 210;   // (of 270)
    try {
      const c = document.createElement("canvas"); c.width = 270; c.height = 81; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(cv, 0, 0, 270, 81);
      const d = x.getImageData(0, 0, 270, 81).data, full = (i) => { let n = 0; for (let j = 20; j < 61; j++) if (d[(j * 270 + i) * 4 + 3] > 110) n++; return n > 5; };
      let l = 0, r = 269; while (l < r && !full(l)) l++; while (r > l && !full(r)) r--; if (r - l > 40) { a = l; b = r; }
    } catch {}
    const k = (el.offsetWidth || 270) / 270; row.style.setProperty("--l", -a * k + "px"); row.style.setProperty("--r", (b - 269) * k + "px");
  }

  window.MePlus = { callPrefs, callBadge, refreshBadge, openBirthday, wireBirthday, decorateProfile, besideId, openByPublic, shareLink };

  // the minutes on 📞 and the birthday notice, soon after the app opens (and the minutes every 5 minutes)
  let tries = 0;
  const boot = setInterval(() => {
    if (ready()) { clearInterval(boot); refreshBadge(); birthdayCheck(); setInterval(refreshBadge, 5 * 60e3); }
    else if (++tries > 60) clearInterval(boot);
  }, 2000);
})();
