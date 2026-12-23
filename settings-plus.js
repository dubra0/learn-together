/* ⚙️ Settings extras
   🌙 Look: Auto (like the phone) / ☀️ Light / 🌙 Dark  (kept on this phone)
   📵 Only my friends can call me (random calls; needs supabase/update-38-settings-plus.sql)
   🚫 Blocked people: see them and unblock */
(() => {
  const W = {
    en: { sp_theme: "🌗 Look", sp_auto: "📱 Auto", sp_light: "☀️ Light", sp_dark: "🌙 Dark", sp_royal: "👑 Royal", sp_friends: "📵 Only my friends can call me", sp_on: "✅ On", sp_off: "Off",
      sp_friendsOn: "📵 Random calls now only match you with friends (people you follow each other with)", sp_friendsOff: "📞 Random calls can match you with anyone again",
      sp_blocked: "🚫 Blocked people", sp_noBlocked: "You haven't blocked anyone.", sp_unblock: "Unblock", sp_unblocked: "✅ Unblocked" },
    ckb: { sp_theme: "🌗 ڕووکار", sp_auto: "📱 خۆکار", sp_light: "☀️ ڕووناک", sp_dark: "🌙 تاریک", sp_royal: "👑 شاهانە", sp_friends: "📵 تەنها هاوڕێکانم پەیوەندیم پێوە بکەن", sp_on: "✅ داگیرساوە", sp_off: "کوژاوە",
      sp_friendsOn: "📵 ئێستا پەیوەندی هەڕەمەکی تەنها لەگەڵ هاوڕێکانت دەبێت (ئەوانەی یەکترتان فۆڵۆو کردووە)", sp_friendsOff: "📞 دووبارە پەیوەندی هەڕەمەکی لەگەڵ هەر کەسێک دەبێت",
      sp_blocked: "🚫 بلۆککراوەکان", sp_noBlocked: "هیچ کەسێکت بلۆک نەکردووە.", sp_unblock: "لابردنی بلۆک", sp_unblocked: "✅ بلۆکەکە لابرا" },
    ar: { sp_theme: "🌗 المظهر", sp_auto: "📱 تلقائي", sp_light: "☀️ فاتح", sp_dark: "🌙 داكن", sp_royal: "👑 ملكي", sp_friends: "📵 فقط أصدقائي يمكنهم الاتصال بي", sp_on: "✅ مفعّل", sp_off: "متوقف",
      sp_friendsOn: "📵 المكالمات العشوائية الآن مع أصدقائك فقط (من تتابعون بعضكم)", sp_friendsOff: "📞 المكالمات العشوائية مع أي شخص من جديد",
      sp_blocked: "🚫 المحظورون", sp_noBlocked: "لم تحظر أحداً.", sp_unblock: "إلغاء الحظر", sp_unblocked: "✅ تم إلغاء الحظر" },
  };
  const S2 = {
    en: { st_account: "Account", st_prefs: "Preferences", st_privacy: "Privacy", st_mine: "My things", st_legal: "Legal", st_admin: "Admin", st_danger: "Danger zone" },
    ckb: { st_account: "ئەکاونت", st_prefs: "ڕێکخستنەکان", st_privacy: "تایبەتمەندی", st_mine: "شتەکانم", st_legal: "یاسایی", st_admin: "بەڕێوەبردن", st_danger: "ئاگاداربە" },
    ar: { st_account: "الحساب", st_prefs: "التفضيلات", st_privacy: "الخصوصية", st_mine: "أشيائي", st_legal: "قانوني", st_admin: "الإدارة", st_danger: "منطقة الخطر" },
    tr: { st_account: "Hesap", st_prefs: "Tercihler", st_privacy: "Gizlilik", st_mine: "Benim", st_legal: "Yasal", st_admin: "Yönetim", st_danger: "Tehlikeli bölge" },
    fa: { st_account: "حساب", st_prefs: "تنظیمات", st_privacy: "حریم خصوصی", st_mine: "چیزهای من", st_legal: "قانونی", st_admin: "مدیریت", st_danger: "منطقه خطر" },
    de: { st_account: "Konto", st_prefs: "Einstellungen", st_privacy: "Privatsphäre", st_mine: "Meins", st_legal: "Rechtliches", st_admin: "Admin", st_danger: "Gefahrenzone" },
    fr: { st_account: "Compte", st_prefs: "Préférences", st_privacy: "Confidentialité", st_mine: "Mes trucs", st_legal: "Légal", st_admin: "Admin", st_danger: "Zone sensible" },
    es: { st_account: "Cuenta", st_prefs: "Preferencias", st_privacy: "Privacidad", st_mine: "Lo mío", st_legal: "Legal", st_admin: "Admin", st_danger: "Zona de peligro" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  try { for (const [l, o] of Object.entries(S2)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const S3 = {
    en: { sp_via: "Signed in with {how}", sp_byEmail: "email code", sp_hidden: "Hidden email", ce_btn: "Change",
      ce_title: "Change email", ce_now: "Now:", ce_new: "New email", ce_info: "Your account, coins and friends stay the same. Only the email changes.", ce_send: "Send code", ce_have: "I already have the code",
      ce_codeNew: "Enter the code we sent to your NEW email:", ce_codeOld: "One more step. Enter the code we sent to your OLD email:", ce_ok: "Confirm", ce_spam: "No code? Look in your Spam folder.",
      ce_bad: "That email doesn't look right. Example: you@gmail.com", ce_same: "This is already your email.", ce_taken: "This email already belongs to another account.", ce_wait: "Too many tries. Please wait a minute and try again.",
      ce_wrong: "That code is wrong or expired.", ce_done: "✅ Email changed", ce_old: "The old Google account is still connected. Please write to support.", ce_fail: "Something went wrong: " },
    ckb: { sp_via: "چوویتە ژوورەوە بە {how}", sp_byEmail: "کۆدی ئیمەیڵ", sp_hidden: "ئیمەیڵی شاراوە", ce_btn: "گۆڕین",
      ce_title: "گۆڕینی ئیمەیڵ", ce_now: "ئێستا:", ce_new: "ئیمەیڵی نوێ", ce_info: "ئەکاونت و کۆین و هاوڕێکانت وەک خۆیان دەمێننەوە. تەنها ئیمەیڵەکە دەگۆڕێت.", ce_send: "ناردنی کۆد", ce_have: "کۆدەکەم پێ گەیشتووە",
      ce_codeNew: "ئەو کۆدە بنووسە کە ناردمان بۆ ئیمەیڵە نوێیەکەت:", ce_codeOld: "یەک هەنگاوی تر. ئەو کۆدە بنووسە کە ناردمان بۆ ئیمەیڵە کۆنەکەت:", ce_ok: "پشتڕاستکردنەوە", ce_spam: "کۆدەکەت نەگەیشت؟ سەیری بەشی Spam بکە.",
      ce_bad: "ئیمەیڵەکە دروست نییە. بۆ نموونە: you@gmail.com", ce_same: "ئەمە ئێستا ئیمەیڵی خۆتە.", ce_taken: "ئەم ئیمەیڵە هی ئەکاونتێکی ترە.", ce_wait: "هەوڵی زۆرت دا. تکایە یەک خولەک چاوەڕێ بکە.",
      ce_wrong: "کۆدەکە هەڵەیە یان کاتی بەسەرچووە.", ce_done: "✅ ئیمەیڵەکە گۆڕدرا", ce_old: "ئەکاونتە کۆنەکەی Google هێشتا بەستراوە. تکایە بۆ پشتگیری بنووسە.", ce_fail: "هەڵەیەک ڕوویدا: " },
    ar: { sp_via: "سجّلت الدخول عبر {how}", sp_byEmail: "رمز البريد", sp_hidden: "بريد مخفي", ce_btn: "تغيير",
      ce_title: "تغيير البريد", ce_now: "الآن:", ce_new: "البريد الجديد", ce_info: "حسابك وعملاتك وأصدقاؤك يبقون كما هم. البريد فقط يتغير.", ce_send: "إرسال الرمز", ce_have: "لدي الرمز",
      ce_codeNew: "أدخل الرمز الذي أرسلناه إلى بريدك الجديد:", ce_codeOld: "خطوة أخيرة. أدخل الرمز الذي أرسلناه إلى بريدك القديم:", ce_ok: "تأكيد", ce_spam: "لم يصل الرمز؟ تحقق من مجلد Spam.",
      ce_bad: "البريد غير صحيح. مثال: you@gmail.com", ce_same: "هذا بريدك الحالي.", ce_taken: "هذا البريد مرتبط بحساب آخر.", ce_wait: "محاولات كثيرة. انتظر دقيقة ثم حاول مجدداً.",
      ce_wrong: "الرمز خاطئ أو منتهي.", ce_done: "✅ تم تغيير البريد", ce_old: "حساب Google القديم ما زال مرتبطاً. يرجى مراسلة الدعم.", ce_fail: "حدث خطأ: " },
  };
  // (stories.js also uses the word key "st_mine" = "My story", so "my things" has its own key)
  try {
    for (const l of Object.keys(I18N)) I18N[l].st_things = (S2[l] || S2.en).st_mine;
    Object.assign(I18N.en, { st_account: "My account", st_danger: "Log out & delete" });
    Object.assign(I18N.ckb, { st_account: "ئەکاونتەکەم", st_prefs: "ئاگادارکردنەوە و ئۆنلاین", st_danger: "چوونەدەرەوە و سڕینەوە" });
    Object.assign(I18N.ar, { st_account: "حسابي", st_danger: "الخروج والحذف" });
  } catch {}
  try { for (const l of Object.keys(I18N)) Object.assign(I18N[l], S3[l] || S3.en); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .sp-acc{display:flex;align-items:center;gap:12px;margin:4px 8px 10px;padding:12px 14px;border-radius:16px;background:rgba(226,182,90,.14);border:1.5px solid rgba(226,182,90,.6);color:inherit}
  .sp-acc i{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:#fff;font-style:normal;font-size:1.2rem}
  .sp-acc svg{width:22px;height:22px}
  .sp-acc button{flex:none;border:0;border-radius:999px;padding:9px 14px;font:inherit;font-size:.82rem;font-weight:800;cursor:pointer;background:linear-gradient(180deg,#f7d98b,#d9a441);color:#2a1a00}
  .ce{display:grid;gap:12px}.ce p{margin:0;line-height:1.7}.ce bdi{font-weight:800;overflow-wrap:anywhere}
  .ce input{width:100%;box-sizing:border-box;direction:ltr;text-align:left;border:1.5px solid rgba(226,182,90,.6);border-radius:16px;padding:14px;font:inherit;font-size:1rem;background:#fffaf0!important;color:#241a0a!important}
  .ce input.code{text-align:center;font-size:1.5rem;font-weight:900;letter-spacing:.35em}
  .ce .err{min-height:1.3em;color:#ff7d86;font-size:.86rem;font-weight:700}
  .sp-acc div{flex:1;min-width:0;display:grid;gap:2px;text-align:start}
  .sp-acc b{font-size:.98rem;font-weight:800;color:inherit;overflow-wrap:anywhere;text-align:start}
  .sp-acc span{font-size:.82rem;color:inherit;opacity:.8}
  #settings-body > .stc[hidden]{display:none}
  #settings-body > .stc[data-page] > h3{display:none}   /* the name is already at the top of the page */
  .st-hub .menu > button{display:flex;align-items:center;gap:14px;width:100%;min-height:66px;padding:10px;text-align:start}
  .st-hub i{width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;font-style:normal;font-size:1.25rem;background:linear-gradient(180deg,rgba(247,217,139,.35),rgba(217,164,65,.18));border:1px solid rgba(226,182,90,.55)}
  .st-hub .nm{flex:1;min-width:0;display:grid;gap:2px}
  .st-hub .nm b{font-size:1.02rem;font-weight:800}
  .st-hub .sub{font-size:.8rem;font-weight:600;opacity:.72;overflow-wrap:anywhere}
  .st-hub .sub[hidden]{display:none}
  .sp-theme{display:flex;gap:6px;margin-inline-start:auto}
  .sp-theme button{border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:5px 10px;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer}
  .sp-theme button.on{border-color:var(--brand);background:var(--soft);color:var(--brand)}
  .sp-row{display:flex;align-items:center;gap:10px;padding:14px 16px;flex-wrap:wrap}
  .sp-bl{display:flex;align-items:center;gap:10px;padding:10px 2px}.sp-bl+.sp-bl{border-top:1px solid var(--line)}
  .sp-bl .info{flex:1;min-width:0;font-weight:800}

  /* ===== ⚙️ Settings: dark navy, golden cards ===== */
  #screen-settings.st-night{--g:#e2b65a;--g2:#f7d98b;--ink2:#f6eedb;--mut2:rgba(246,238,219,.62);color:var(--ink2);min-height:100vh;
    background:radial-gradient(90% 40% at 50% 0%,rgba(226,182,90,.10),transparent 70%),linear-gradient(180deg,#0b1030 0%,#121a45 40%,#0c1233 72%,#070a1f 100%);
    background-attachment:fixed}
  #screen-settings.st-night .appbar{background:none;border:0;box-shadow:none;justify-content:center;position:sticky;top:0;
    padding-top:calc(10px + env(safe-area-inset-top));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
  #screen-settings.st-night .appbar .title{color:#fff;font-weight:900;font-size:1.5rem;text-shadow:0 2px 12px rgba(226,182,90,.45);flex:0 1 auto}
  #screen-settings.st-night .appbar .icon-btn{position:absolute;inset-inline-start:14px;width:46px;height:46px;border-radius:50%;background:rgba(10,14,40,.6);
    border:2px solid var(--g);color:var(--g2);box-shadow:0 0 12px rgba(226,182,90,.35)}
  #screen-settings.st-night .wrap{max-width:560px}
  .st-night .stc{position:relative;margin:18px 0 0;padding:10px 4px 6px;border-radius:22px;
    background:linear-gradient(180deg,rgba(16,22,58,.9),rgba(10,14,40,.92));border:1.5px solid var(--g);
    box-shadow:0 0 0 1px rgba(0,0,0,.4),0 0 18px rgba(226,182,90,.22),inset 0 0 22px rgba(226,182,90,.10)}
  .st-night .stc::after{content:"";position:absolute;left:50%;bottom:-6px;width:12px;height:12px;transform:translateX(-50%) rotate(45deg);
    background:var(--g);border-radius:2px;box-shadow:0 0 8px rgba(226,182,90,.7)}
  .st-night .stc h3{margin:6px 14px 6px;color:var(--g);font-size:.92rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:center;gap:6px}
  .st-night .stc .menu,.st-night .stc .card{background:none;border:0;box-shadow:none;margin:0;padding:0 6px}
  .st-night .stc .menu > button,.st-night .stc .menu > a,.st-night .stc .menu > label,.st-night .stc .menu > .sp-row{color:var(--ink2);background:none;border:0;
    border-top:1px solid rgba(226,182,90,.16);font-weight:700;border-radius:0}
  .st-night .stc .menu > :first-child{border-top:0}
  .st-night .stc .menu .end,.st-night .stc .menu .chev{color:var(--mut2)}
  .st-night .stc .menu .chev{margin-inline-start:auto;font-size:1.15rem}
  .st-night .stc .menu .end + .chev{margin-inline-start:8px}
  .st-night .stc .menu .danger{color:#ff8a8a}
  /* real on / off switches */
  .st-night .tgl .end{display:none}
  .st-night .tgl .sw{margin-inline-start:auto;flex:0 0 auto;width:50px;height:28px;border-radius:999px;position:relative;background:rgba(0,0,0,.45);border:1.5px solid rgba(226,182,90,.75);transition:background .2s}
  .st-night .tgl .sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:19px;height:19px;border-radius:50%;background:#f6eedb;box-shadow:0 1px 4px rgba(0,0,0,.4);transition:transform .2s}
  .st-night .tgl.on .sw{background:linear-gradient(90deg,#b8862e,#f3cc6b);box-shadow:0 0 10px rgba(243,204,107,.6)}
  .st-night .tgl.on .sw::after{transform:translateX(22px);background:#fffdf5}
  html[dir="rtl"] .st-night .tgl.on .sw::after{transform:translateX(-22px)}
  /* look: one long golden pill */
  .st-night .sp-row{flex-direction:column;align-items:stretch;gap:8px}
  .st-night .sp-theme{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1.5px solid rgba(226,182,90,.7);border-radius:999px;padding:3px;background:rgba(0,0,0,.35)}
  .st-night .sp-theme button{border:0;background:none;color:var(--ink2);border-radius:999px;padding:7px 4px}
  .st-night .sp-theme button.on{background:linear-gradient(180deg,#f7d98b,#d9a441);color:#2a1a00;box-shadow:0 0 10px rgba(243,204,107,.55)}
  .st-night .st-lang{padding:6px 10px 10px}
  .st-night .st-lang select{width:100%;padding:10px 14px;border-radius:999px;border:1.5px solid rgba(226,182,90,.7);background:rgba(0,0,0,.35);color:var(--ink2);font:inherit;font-weight:800}
  .st-night .stc .stats3 > div{background:rgba(0,0,0,.3);border:1px solid rgba(226,182,90,.25);color:var(--ink2)}
  .st-night .stc .stats3 span,.st-night .stc .badge-l{color:var(--mut2)}`;
  document.head.appendChild(css);

  const getMode = () => { try { const m = localStorage.getItem("themeMode"); return m === "light" || m === "dark" ? m : "auto"; } catch { return "auto"; } };
  function setMode(m) {
    try { if (m === "auto") localStorage.removeItem("themeMode"); else localStorage.setItem("themeMode", m); } catch {}
    if (m === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", m);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", m === "light" ? "#f2f5f3" : m === "dark" ? "#08110f" : "#0c1a17");
  }

  const GOOGLE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9c-.3 1.4-1 2.5-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8C3.9 20.6 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.8 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V7H2.1C1.4 8.5 1 10.2 1 12s.4 3.5 1.1 5l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.5 2.1 15 1 12 1 7.7 1 3.9 3.4 2.1 7l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>`;
  window.SettingsPlus = {
    // 👤 which account this phone is signed in with (only I see it): "you@gmail.com · Signed in with Google"
    accountHtml() {
      const u = (typeof me !== "undefined" && me) || {};
      const last = [...(u.identities || [])].sort((a, b) => String(b.last_sign_in_at || "").localeCompare(String(a.last_sign_in_at || "")))[0];
      const how = last?.provider || u.app_metadata?.provider || "email";
      const hidden = /privaterelay\.appleid\.com$/i.test(u.email || "");   // Apple's "Hide My Email"
      const mail = u.email && !hidden ? u.email : last?.identity_data?.email && !hidden ? last.identity_data.email : t("sp_hidden");
      const name = { google: "Google", apple: "Apple", email: t("sp_byEmail") }[how] || how;
      const icon = how === "google" ? GOOGLE : how === "apple" ? "🍏" : "✉️";
      return `<div class="sp-acc" id="sp-acc"><i>${icon}</i><div><b><bdi>${esc(mail)}</bdi></b><span>${esc(t("sp_via", { how: name }))}</span></div><button type="button" id="sp-mail">${esc(t("ce_btn"))}</button></div>`;
    },
    // the rows added to ⚙️ Settings (each one goes into its own section)
    themeHtml() {
      const m = getMode();
      return `<div class="sp-row"><span>${esc(t("sp_theme"))}</span><span class="sp-theme" id="sp-theme">
          <button type="button" data-tm="auto" class="${m === "auto" ? "on" : ""}">${esc(t("sp_auto"))}</button>
          <button type="button" data-tm="light" class="${m === "light" ? "on" : ""}">${esc(t("sp_light"))}</button>
          <button type="button" data-tm="dark" class="${m === "dark" ? "on" : ""}">${esc(t("sp_dark"))}</button></span></div>`;
    },
    friendsHtml: () => `<button type="button" id="sp-friends" class="tgl">${esc(t("sp_friends"))}<span class="end" id="sp-friends-st">…</span><span class="sw" aria-hidden="true"></span></button>`,
    blockedHtml: () => `<button type="button" id="sp-blocked">${esc(t("sp_blocked"))}<span class="end">${blocked.size || ""}</span><span class="chev">›</span></button>`,
    html() { return SettingsPlus.themeHtml() + SettingsPlus.friendsHtml() + SettingsPlus.blockedHtml(); },
    // 🌙 the night look, and on / off rows get a real switch (it follows the "✅ …" text the row shows)
    decorate() {
      const scr = document.getElementById("screen-settings"); if (!scr) return;
      scr.classList.add("st-night");
      scr.querySelectorAll(".tgl").forEach((row) => {
        const st = row.querySelector(".end"); if (!st) return;
        const sync = () => row.classList.toggle("on", /^✅/.test(st.textContent.trim()));
        sync();
        new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true });
      });
    },
    // 📑 Settings = a short list of sections. Every section is already in the page (so all its buttons are wired), only hidden.
    pages() {
      const body = document.getElementById("settings-body"); if (!body) return;
      const all = [...body.querySelectorAll(":scope > .stc[data-page]")];
      const u = (typeof me !== "undefined" && me) || {};
      const sub = { account: /privaterelay\.appleid\.com$/i.test(u.email || "") ? "" : u.email || "", lang: document.querySelector("#me-lang option:checked")?.textContent.trim() || "" };
      body.insertAdjacentHTML("afterbegin", `<nav class="stc st-hub"><div class="menu">${all.map((s) => `<button type="button" data-open="${s.dataset.page}">
        <i>${s.dataset.icon}</i><span class="nm"><b>${esc(s.dataset.title)}</b><span class="sub" ${sub[s.dataset.page] ? "" : "hidden"}><bdi>${esc(sub[s.dataset.page] || "")}</bdi></span></span><span class="chev">›</span></button>`).join("")}</div></nav>`);
      body.querySelector(".st-hub").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) SettingsPlus.openPage(b.dataset.open); });
      showPage("");
    },
    // open one section (noStep: the phone's Back step for it is already there)
    openPage(key, noStep) {
      if (!document.querySelector(`#settings-body > .stc[data-page="${key}"]`)) return;
      if (!noStep) history.pushState({ lt: "set", at: Date.now() }, "");
      showPage(key);
    },
    async wire() {
      document.getElementById("sp-theme")?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tm]"); if (!b) return;
        setMode(b.dataset.tm);
        document.querySelectorAll("#sp-theme [data-tm]").forEach((x) => x.classList.toggle("on", x === b));
      });
      window.NewLook?.wire();   // 👑 the look picker (gems / old look)
      document.getElementById("sp-blocked")?.addEventListener("click", openBlocked);
      const fb = document.getElementById("sp-friends"), st = document.getElementById("sp-friends-st");
      if (fb && st) {
        let on = false;
        const show = () => { st.textContent = on ? t("sp_on") : t("sp_off"); };
        try { const { data, error } = await sb.rpc("my_call_friends_only"); if (!error) on = data === true; } catch {}
        show();
        fb.addEventListener("click", async () => {
          fb.disabled = true;
          const { data, error } = await sb.rpc("set_call_friends_only", { p_on: !on });
          fb.disabled = false;
          if (error) return toast(t("error") + error.message);
          on = data === true; show(); toast(on ? t("sp_friendsOn") : t("sp_friendsOff"));
        });
      }
    },
  };

  let page = "";   // the section that is open now ("" = the list)
  function showPage(key) {
    page = key;
    const scr = document.getElementById("screen-settings"), body = document.getElementById("settings-body");
    body.querySelectorAll(":scope > .stc").forEach((s) => { s.hidden = key ? s.dataset.page !== key : !s.classList.contains("st-hub"); });
    const title = scr.querySelector(".appbar .title");
    title.textContent = key ? body.querySelector(`:scope > .stc[data-page="${key}"]`).dataset.title : t("settings");
    window.scrollTo(0, 0);
  }
  // ‹ inside a section goes back to the list, not out of Settings (the phone's own Back presses this same button: swipe-back.js)
  document.getElementById("screen-settings")?.addEventListener("click", (e) => {
    if (!page || !e.target.closest("[data-back]")) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.isTrusted && history.state?.lt === "set") history.back(); else showPage("");
  }, true);

  /* ---------- ✉️ move my account to another email (Gmail or any other) ----------
     The new email gets a code; with Supabase's "Secure email change" ON the old email gets one too, so someone
     holding my phone can't take the account. Supabase → Emails → "Change email address" must show {{ .Token }}. */
  document.addEventListener("click", (e) => { if (e.target.closest?.("#sp-mail")) openChangeEmail(); });
  const freshMe = async () => { const { data, error } = await sb.auth.getUser(); if (error) throw error; if (data?.user) me = data.user; return me; };
  const errText = (err) => {
    const m = `${err?.code || ""} ${err?.message || err}`;
    return /email_exists|already.*(registered|exists)/i.test(m) ? t("ce_taken") : /otp_expired|expired|invalid.*(token|otp)|token.*invalid/i.test(m) ? t("ce_wrong")
      : /rate|too many|seconds/i.test(m) ? t("ce_wait") : /email_address_invalid|validate email/i.test(m) ? t("ce_bad") : t("ce_fail") + (err?.message || err);
  };
  function openChangeEmail() {
    const old = me?.email || "";
    openSheet(`<h1>✉️ ${esc(t("ce_title"))}</h1><form class="ce" id="ce" novalidate>
      ${old ? `<p>${esc(t("ce_now"))} <bdi>${esc(old)}</bdi></p>` : ""}
      <input id="ce-em" type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" aria-label="${esc(t("ce_new"))}" value="${esc(me?.new_email || "")}">
      <p class="muted small">${esc(t("ce_info"))}</p><p class="err" role="alert"></p>
      <button class="btn block" type="submit">${esc(t("ce_send"))}</button>
      ${me?.new_email ? `<button class="btn line block" type="button" id="ce-have">${esc(t("ce_have"))}</button>` : ""}</form>`);
    const f = document.getElementById("ce"), err = f.querySelector(".err"), inp = document.getElementById("ce-em");
    document.getElementById("ce-have")?.addEventListener("click", () => askCode(me.new_email, old, false));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = inp.value.trim().toLowerCase(), b = f.querySelector("[type=submit]");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = t("ce_bad"); return; }
      if (v === old.toLowerCase()) { err.textContent = t("ce_same"); return; }
      b.disabled = true; err.textContent = "";
      try {
        const { data, error } = await sb.auth.updateUser({ email: v });
        if (error) throw error;
        if (data?.user) me = data.user;
        if (f.isConnected) askCode(v, old, false);
      } catch (x) { err.textContent = errText(x); }
      b.disabled = false;
    });
  }
  // the code of the new email, then (when Supabase asks for both) the code of the old one
  function askCode(next, old, second) {
    openSheet(`<h1>🔐 ${esc(t("ce_title"))}</h1><form class="ce" id="ce" novalidate>
      <p>${esc(t(second ? "ce_codeOld" : "ce_codeNew"))}<br><bdi>${esc(second ? old : next)}</bdi></p>
      <input class="code" id="ce-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="${esc(t("ce_ok"))}">
      <p class="err" role="alert"></p>
      <button class="btn block" type="submit">${esc(t("ce_ok"))}</button>
      <p class="muted small">💡 ${esc(t("ce_spam"))}</p></form>`);
    const f = document.getElementById("ce"), err = f.querySelector(".err"), inp = document.getElementById("ce-code");
    setTimeout(() => inp.focus(), 60);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = f.querySelector("[type=submit]"), token = inp.value.replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15).replace(/\D/g, "");
      if (token.length !== 6) { err.textContent = t("ce_wrong"); return; }
      b.disabled = true; err.textContent = "";
      try {
        const { error } = await sb.auth.verifyOtp({ email: second ? old : next, token, type: "email_change" });
        if (error) throw error;
        await freshMe();
        if ((me.email || "").toLowerCase() === next) await emailChanged(next, f.isConnected);
        else if (!second && old) { if (f.isConnected) askCode(next, old, true); }
        else throw new Error("not_changed");
      } catch (x) { err.textContent = errText(x); }
      b.disabled = false;
    });
  }
  async function emailChanged(next, close) {
    // the old Gmail must not open this account any more
    let left = false;
    for (const i of (me.identities || []).filter((x) => x.provider === "google" && (x.identity_data?.email || "").toLowerCase() !== next)) {
      try { const { error } = await sb.auth.unlinkIdentity(i); if (error) throw error; } catch (x) { left = true; console.warn("unlink", x); }
    }
    try { await freshMe(); } catch {}
    if (close) closeSheet();
    const card = document.getElementById("sp-acc"); if (card) card.outerHTML = SettingsPlus.accountHtml();
    const row = document.querySelector('.st-hub [data-open="account"] .sub'); if (row) { row.innerHTML = `<bdi>${esc(me.email || "")}</bdi>`; row.hidden = !me.email; }
    toast(left ? t("ce_old") : t("ce_done"));
  }

  async function openBlocked() {
    openSheet(`<h1>${esc(t("sp_blocked"))}</h1><div id="sp-bl"><div class="empty">…</div></div>`);
    const ids = [...blocked];
    const box = () => document.getElementById("sp-bl");
    if (!ids.length) { if (box()) box().innerHTML = `<div class="empty"><span class="big">🚫</span>${esc(t("sp_noBlocked"))}</div>`; return; }
    const r = await sb.from("profiles").select(PROFILE_COLS).in("id", ids);
    (r.data || []).forEach((p) => profileCache.set(p.id, p));
    const draw = () => {
      const b = box(); if (!b) return;
      const list = [...blocked];
      b.innerHTML = list.length ? list.map((id) => {
        const p = profileCache.get(id) || { name: t("guest") };
        return `<div class="sp-bl">${avHtml(p.name, p.avatar_url, "sm")}<div class="info" dir="auto">${esc(p.name)} ${flag(p.country)}</div>
          <button type="button" class="btn sm ghost" data-unb="${esc(id)}">${esc(t("sp_unblock"))}</button></div>`;
      }).join("") : `<div class="empty"><span class="big">🚫</span>${esc(t("sp_noBlocked"))}</div>`;
    };
    draw();
    box()?.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-unb]"); if (!b) return;
      b.disabled = true;
      if (blocked.has(b.dataset.unb)) await toggleBlock(b.dataset.unb);
      toast(t("sp_unblocked")); draw();
    });
  }

  // follow the phone again when it switches between light and dark (only in Auto)
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (getMode() === "auto") setMode("auto"); }); } catch {}
  setMode(getMode());
})();
