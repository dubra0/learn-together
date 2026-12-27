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
      ce_title: "Change email", ce_now: "Now:", ce_new: "New email", ce_send: "Send code", ce_have: "I already have the code",
      ce_codeNew: "Enter the code we sent to your NEW email:", ce_codeOld: "One more step. Enter the code we sent to your OLD email:", ce_ok: "Confirm",
      ce_bad: "That email doesn't look right. Example: you@gmail.com", ce_same: "This is already your email.", ce_taken: "This email already belongs to another account.", ce_wait: "Too many tries. Please wait a minute and try again.",
      ce_wrong: "That code is wrong or expired.", ce_done: "✅ Email changed", ce_old: "The old Google account is still connected. Please write to support.", ce_fail: "Something went wrong: " },
    ckb: { sp_via: "چوویتە ژوورەوە بە {how}", sp_byEmail: "کۆدی ئیمەیڵ", sp_hidden: "ئیمەیڵی شاراوە", ce_btn: "گۆڕین",
      ce_title: "گۆڕینی ئیمەیڵ", ce_now: "ئێستا:", ce_new: "ئیمەیڵی نوێ", ce_send: "ناردنی کۆد", ce_have: "کۆدەکەم پێ گەیشتووە",
      ce_codeNew: "ئەو کۆدە بنووسە کە ناردمان بۆ ئیمەیڵە نوێیەکەت:", ce_codeOld: "یەک هەنگاوی تر. ئەو کۆدە بنووسە کە ناردمان بۆ ئیمەیڵە کۆنەکەت:", ce_ok: "پشتڕاستکردنەوە",
      ce_bad: "ئیمەیڵەکە دروست نییە. بۆ نموونە: you@gmail.com", ce_same: "ئەمە ئێستا ئیمەیڵی خۆتە.", ce_taken: "ئەم ئیمەیڵە هی ئەکاونتێکی ترە.", ce_wait: "هەوڵی زۆرت دا. تکایە یەک خولەک چاوەڕێ بکە.",
      ce_wrong: "کۆدەکە هەڵەیە یان کاتی بەسەرچووە.", ce_done: "✅ ئیمەیڵەکە گۆڕدرا", ce_old: "ئەکاونتە کۆنەکەی Google هێشتا بەستراوە. تکایە بۆ پشتگیری بنووسە.", ce_fail: "هەڵەیەک ڕوویدا: " },
    ar: { sp_via: "سجّلت الدخول عبر {how}", sp_byEmail: "رمز البريد", sp_hidden: "بريد مخفي", ce_btn: "تغيير",
      ce_title: "تغيير البريد", ce_now: "الآن:", ce_new: "البريد الجديد", ce_send: "إرسال الرمز", ce_have: "لدي الرمز",
      ce_codeNew: "أدخل الرمز الذي أرسلناه إلى بريدك الجديد:", ce_codeOld: "خطوة أخيرة. أدخل الرمز الذي أرسلناه إلى بريدك القديم:", ce_ok: "تأكيد",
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
  // 🗑️ delete my account: say why, 7 days to change my mind (update-80)
  const S4 = {
    en: { deleteAccount: "Delete account", del_info: "Your account will be deleted after 7 days: your profile, posts, messages and coins. If you sign in again before that, it is active again at once.",
      del_anon: "Your account will be deleted after 7 days: your profile, posts, messages and coins. This account has no email, so you will not be able to sign in to it again.",
      del_why: "Why do you want to delete it?", del_r1: "I don't use it much", del_r2: "Something doesn't work", del_r3: "Someone bothered me", del_r4: "I worry about my privacy", del_r5: "I have another account", del_r6: "Another reason",
      del_more: "Tell us more (optional)", del_tell: "Write your reason", del_keep: "Keep my account", del_doneT: "Your account will be deleted", del_done: "It will be deleted on {date}. If you sign in before that, it is active again.",
      del_ok: "OK", del_back: "Welcome back! Your account is active again.", del_later: "This doesn't work right now. Please try again later.", del_owner: "The owner's account can't be deleted." },
    ckb: { deleteAccount: "سڕینەوەی ئەکاونت", del_info: "ئەکاونتەکەت پاش ٧ ڕۆژ دەسڕێتەوە: پرۆفایل، پۆست، نامە و کۆینەکانت. ئەگەر پێش ئەوە بگەڕێیتەوە و بچیتە ژوورەوە، یەکسەر دووبارە کارا دەبێتەوە.",
      del_anon: "ئەکاونتەکەت پاش ٧ ڕۆژ دەسڕێتەوە: پرۆفایل، پۆست، نامە و کۆینەکانت. ئەم ئەکاونتە ئیمەیڵی نییە، بۆیە ناتوانیت جارێکی تر بچیتە ناوی.",
      del_why: "بۆچی دەتەوێت بیسڕیتەوە؟", del_r1: "زۆر بەکاری ناهێنم", del_r2: "شتێک کار ناکات", del_r3: "کەسێک بێزاری کردم", del_r4: "نیگەرانی تایبەتمەندیم", del_r5: "ئەکاونتێکی ترم هەیە", del_r6: "هۆکارێکی تر",
      del_more: "زیاتر بنووسە (ئارەزوومەندانە)", del_tell: "هۆکارەکەت بنووسە", del_keep: "نامەوێت بیسڕمەوە", del_doneT: "ئەکاونتەکەت دەسڕێتەوە", del_done: "لە {date} دەسڕێتەوە. ئەگەر پێش ئەوە بچیتە ژوورەوە، دووبارە کارا دەبێتەوە.",
      del_ok: "باشە", del_back: "بەخێربێیتەوە! ئەکاونتەکەت دووبارە کارایە.", del_later: "ئێستا کار ناکات. تکایە دواتر هەوڵ بدەرەوە.", del_owner: "ئەکاونتی خاوەن ناسڕدرێتەوە." },
    ar: { deleteAccount: "حذف الحساب", del_info: "سيُحذف حسابك بعد 7 أيام: ملفك ومنشوراتك ورسائلك وعملاتك. إذا سجّلت الدخول قبل ذلك يعود نشطاً فوراً.",
      del_anon: "سيُحذف حسابك بعد 7 أيام: ملفك ومنشوراتك ورسائلك وعملاتك. هذا الحساب بلا بريد، لذلك لن تتمكن من الدخول إليه مجدداً.",
      del_why: "لماذا تريد حذفه؟", del_r1: "لا أستخدمه كثيراً", del_r2: "هناك شيء لا يعمل", del_r3: "أزعجني شخص", del_r4: "أقلق على خصوصيتي", del_r5: "لدي حساب آخر", del_r6: "سبب آخر",
      del_more: "أخبرنا المزيد (اختياري)", del_tell: "اكتب السبب", del_keep: "إبقاء حسابي", del_doneT: "سيُحذف حسابك", del_done: "سيُحذف في {date}. إذا سجّلت الدخول قبل ذلك يعود نشطاً.",
      del_ok: "حسناً", del_back: "أهلاً بعودتك! حسابك نشط من جديد.", del_later: "لا يعمل الآن. حاول لاحقاً.", del_owner: "لا يمكن حذف حساب المالك." },
    tr: { deleteAccount: "Hesabı sil", del_info: "Hesabın 7 gün sonra silinecek: profilin, gönderilerin, mesajların ve jetonların. Bundan önce tekrar giriş yaparsan hemen yeniden aktif olur.",
      del_anon: "Hesabın 7 gün sonra silinecek: profilin, gönderilerin, mesajların ve jetonların. Bu hesabın e-postası yok, bu yüzden tekrar giriş yapamazsın.",
      del_why: "Neden silmek istiyorsun?", del_r1: "Pek kullanmıyorum", del_r2: "Bir şey çalışmıyor", del_r3: "Biri beni rahatsız etti", del_r4: "Gizliliğim için endişeliyim", del_r5: "Başka hesabım var", del_r6: "Başka bir neden",
      del_more: "Daha fazla anlat (isteğe bağlı)", del_tell: "Nedenini yaz", del_keep: "Hesabımı koru", del_doneT: "Hesabın silinecek", del_done: "{date} tarihinde silinecek. Bundan önce giriş yaparsan yeniden aktif olur.",
      del_ok: "Tamam", del_back: "Tekrar hoş geldin! Hesabın yeniden aktif.", del_later: "Şu anda çalışmıyor. Lütfen sonra tekrar dene.", del_owner: "Sahibin hesabı silinemez." },
    fa: { deleteAccount: "حذف حساب", del_info: "حساب شما پس از ۷ روز حذف می‌شود: پروفایل، پست‌ها، پیام‌ها و سکه‌ها. اگر پیش از آن دوباره وارد شوید، فوراً فعال می‌شود.",
      del_anon: "حساب شما پس از ۷ روز حذف می‌شود: پروفایل، پست‌ها، پیام‌ها و سکه‌ها. این حساب ایمیل ندارد، پس دیگر نمی‌توانید وارد آن شوید.",
      del_why: "چرا می‌خواهید آن را حذف کنید؟", del_r1: "زیاد استفاده نمی‌کنم", del_r2: "چیزی کار نمی‌کند", del_r3: "کسی مزاحمم شد", del_r4: "نگران حریم خصوصی‌ام هستم", del_r5: "حساب دیگری دارم", del_r6: "دلیل دیگر",
      del_more: "بیشتر بگویید (اختیاری)", del_tell: "دلیل را بنویسید", del_keep: "حسابم بماند", del_doneT: "حساب شما حذف می‌شود", del_done: "در {date} حذف می‌شود. اگر پیش از آن وارد شوید، دوباره فعال می‌شود.",
      del_ok: "باشه", del_back: "خوش برگشتید! حساب شما دوباره فعال است.", del_later: "الان کار نمی‌کند. لطفاً بعداً دوباره امتحان کنید.", del_owner: "حساب مالک حذف نمی‌شود." },
    de: { deleteAccount: "Konto löschen", del_info: "Dein Konto wird nach 7 Tagen gelöscht: Profil, Beiträge, Nachrichten und Münzen. Wenn du dich vorher wieder anmeldest, ist es sofort wieder aktiv.",
      del_anon: "Dein Konto wird nach 7 Tagen gelöscht: Profil, Beiträge, Nachrichten und Münzen. Es hat keine E-Mail, du kannst dich also nicht mehr anmelden.",
      del_why: "Warum möchtest du es löschen?", del_r1: "Ich nutze es kaum", del_r2: "Etwas funktioniert nicht", del_r3: "Jemand hat mich belästigt", del_r4: "Sorge um meine Privatsphäre", del_r5: "Ich habe ein anderes Konto", del_r6: "Ein anderer Grund",
      del_more: "Erzähl uns mehr (optional)", del_tell: "Schreib deinen Grund", del_keep: "Konto behalten", del_doneT: "Dein Konto wird gelöscht", del_done: "Es wird am {date} gelöscht. Wenn du dich vorher anmeldest, ist es wieder aktiv.",
      del_ok: "OK", del_back: "Willkommen zurück! Dein Konto ist wieder aktiv.", del_later: "Das geht gerade nicht. Bitte versuche es später.", del_owner: "Das Konto des Inhabers kann nicht gelöscht werden." },
    fr: { deleteAccount: "Supprimer le compte", del_info: "Ton compte sera supprimé après 7 jours : profil, publications, messages et pièces. Si tu te reconnectes avant, il redevient actif tout de suite.",
      del_anon: "Ton compte sera supprimé après 7 jours : profil, publications, messages et pièces. Il n'a pas d'e-mail, tu ne pourras donc plus t'y connecter.",
      del_why: "Pourquoi veux-tu le supprimer ?", del_r1: "Je l'utilise peu", del_r2: "Quelque chose ne marche pas", del_r3: "Quelqu'un m'a dérangé", del_r4: "Je m'inquiète pour ma vie privée", del_r5: "J'ai un autre compte", del_r6: "Une autre raison",
      del_more: "Dis-nous en plus (facultatif)", del_tell: "Écris ta raison", del_keep: "Garder mon compte", del_doneT: "Ton compte sera supprimé", del_done: "Il sera supprimé le {date}. Si tu te connectes avant, il redevient actif.",
      del_ok: "OK", del_back: "Bon retour ! Ton compte est de nouveau actif.", del_later: "Ça ne marche pas pour le moment. Réessaie plus tard.", del_owner: "Le compte du propriétaire ne peut pas être supprimé." },
    es: { deleteAccount: "Eliminar cuenta", del_info: "Tu cuenta se eliminará después de 7 días: perfil, publicaciones, mensajes y monedas. Si vuelves a entrar antes, se activa de nuevo al instante.",
      del_anon: "Tu cuenta se eliminará después de 7 días: perfil, publicaciones, mensajes y monedas. No tiene correo, así que no podrás volver a entrar.",
      del_why: "¿Por qué quieres eliminarla?", del_r1: "Casi no la uso", del_r2: "Algo no funciona", del_r3: "Alguien me molestó", del_r4: "Me preocupa mi privacidad", del_r5: "Tengo otra cuenta", del_r6: "Otro motivo",
      del_more: "Cuéntanos más (opcional)", del_tell: "Escribe tu motivo", del_keep: "Conservar mi cuenta", del_doneT: "Tu cuenta se eliminará", del_done: "Se eliminará el {date}. Si entras antes, se activa de nuevo.",
      del_ok: "OK", del_back: "¡Hola de nuevo! Tu cuenta vuelve a estar activa.", del_later: "Ahora no funciona. Inténtalo más tarde.", del_owner: "La cuenta del propietario no se puede eliminar." },
  };
  try { for (const l of Object.keys(I18N)) Object.assign(I18N[l], S4[l] || S4.en); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .sp-acc{display:flex;align-items:center;gap:12px;margin:4px 8px 10px;padding:12px 14px;border-radius:16px;background:rgba(226,182,90,.14);border:1.5px solid rgba(226,182,90,.6);color:inherit}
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
  .st-hub .menu > button{display:flex;align-items:center;gap:10px;width:100%;min-height:58px;padding:10px 12px;text-align:start}
  .st-hub .menu > .out .nm b{color:#e5484d}
  /* 🗑️ delete my account */
  .del p{margin:0 0 14px;line-height:1.75}.del h2{margin:0 0 6px;font-size:1rem;font-weight:800}
  .del label{display:flex;align-items:center;gap:12px;min-height:46px;padding:4px 2px;border-top:1px solid rgba(226,182,90,.25);cursor:pointer;font-weight:600}
  .del input{width:20px;height:20px;flex:none;margin:0;accent-color:#d9a441}
  .del textarea{width:100%;box-sizing:border-box;min-height:74px;margin-top:10px;resize:vertical;border:1.5px solid rgba(226,182,90,.6);border-radius:16px;padding:12px 14px;font:inherit;font-size:16px;background:#fffaf0!important;color:#241a0a!important}
  .del .err{min-height:1.4em;margin:4px 0;color:#e5484d;font-size:.86rem;font-weight:700}
  .del .go{width:100%;min-height:50px;border:0;border-radius:999px;background:#d13b40;color:#fff;font:inherit;font-weight:800;cursor:pointer}
  .del .go:disabled{opacity:.45}
  .del .keep{width:100%;min-height:46px;margin-top:8px;border:0;background:none;color:inherit;font:inherit;font-weight:700;cursor:pointer}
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

  // Settings is plain text: a picture (emoji, flag) in front of a word is not shown there. The ✅ of the on / off rows stays
  // (it is hidden; the switch follows it).
  const PICTURE = /^\s*(?:[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}\u200D\uFE0F]\s*)+/u;
  const bare = (txt) => String(txt ?? "").replace(PICTURE, "");
  function plain(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (PICTURE.test(n.data) && !n.parentElement.closest(".end, .chev")) n.data = bare(n.data);
  }
  window.SettingsPlus = {
    bare,
    // 👤 which account this phone is signed in with (only I see it): "you@gmail.com · Signed in with Google"
    accountHtml() {
      const u = (typeof me !== "undefined" && me) || {};
      const last = [...(u.identities || [])].sort((a, b) => String(b.last_sign_in_at || "").localeCompare(String(a.last_sign_in_at || "")))[0];
      const how = last?.provider || u.app_metadata?.provider || "email";
      const hidden = /privaterelay\.appleid\.com$/i.test(u.email || "");   // Apple's "Hide My Email"
      const mail = u.email && !hidden ? u.email : last?.identity_data?.email && !hidden ? last.identity_data.email : t("sp_hidden");
      const name = { google: "Google", apple: "Apple", email: t("sp_byEmail") }[how] || how;
      return `<div class="sp-acc" id="sp-acc"><div><b><bdi>${esc(mail)}</bdi></b><span>${esc(t("sp_via", { how: name }))}</span></div><button type="button" id="sp-mail">${esc(t("ce_btn"))}</button></div>`;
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
      plain(document.getElementById("settings-body"));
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
        <span class="nm"><b>${esc(s.dataset.title)}</b><span class="sub" ${sub[s.dataset.page] ? "" : "hidden"}><bdi>${esc(sub[s.dataset.page] || "")}</bdi></span></span>${s.dataset.page === "support" ? `<span class="sp-dot pf-sup-dot" hidden></span>` : ""}<span class="chev">›</span></button>`).join("")}
        <button type="button" id="me-logout" class="out"><span class="nm"><b>${esc(t("logOut"))}</b></span></button></div></nav>`);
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
    openSheet(`<h1>${esc(t("ce_title"))}</h1><form class="ce" id="ce" novalidate>
      ${old ? `<p>${esc(t("ce_now"))} <bdi>${esc(old)}</bdi></p>` : ""}
      <input id="ce-em" type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" aria-label="${esc(t("ce_new"))}" value="${esc(me?.new_email || "")}">
      <p class="err" role="alert"></p>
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
    openSheet(`<h1>${esc(t("ce_title"))}</h1><form class="ce" id="ce" novalidate>
      <p>${esc(t(second ? "ce_codeOld" : "ce_codeNew"))}<br><bdi>${esc(second ? old : next)}</bdi></p>
      <input class="code" id="ce-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="${esc(t("ce_ok"))}">
      <p class="err" role="alert"></p>
      <button class="btn block" type="submit">${esc(t("ce_ok"))}</button></form>`);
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

  /* ---------- 🗑️ delete my account (update-80): I say why; it is deleted after 7 days; signing in before that brings it back ---------- */
  const REASONS = ["not_used", "problem", "bothered", "privacy", "other_account", "other"];   // del_r1 … del_r6; the admin panel reads these names
  const KU_MONTHS = ["کانوونی دووەم", "شوبات", "ئازار", "نیسان", "ئایار", "حوزەیران", "تەمووز", "ئاب", "ئەیلوول", "تشرینی یەکەم", "تشرینی دووەم", "کانوونی یەکەم"];
  const dayText = (at) => {
    const d = new Date(at);
    if (uiLang === "ckb") return `${d.getDate()}ی ${KU_MONTHS[d.getMonth()]}`;
    try { return d.toLocaleDateString(uiLang, { day: "numeric", month: "long" }); } catch { return d.toLocaleDateString(); }
  };
  SettingsPlus.openDelete = () => {
    openSheet(`<h1>${esc(t("deleteAccount"))}</h1><form class="del" id="del" novalidate>
      <p>${esc(t(me?.is_anonymous ? "del_anon" : "del_info"))}</p>
      <h2 id="del-why">${esc(t("del_why"))}</h2>
      <div role="radiogroup" aria-labelledby="del-why">${REASONS.map((r, i) => `<label><input type="radio" name="why" value="${r}"><span>${esc(t("del_r" + (i + 1)))}</span></label>`).join("")}</div>
      <textarea id="del-more" maxlength="500" rows="2" dir="auto" placeholder="${esc(t("del_more"))}" aria-label="${esc(t("del_more"))}"></textarea>
      <p class="err" role="alert"></p>
      <button class="go" type="submit" disabled>${esc(t("deleteAccount"))}</button>
      <button class="keep" type="button">${esc(t("del_keep"))}</button></form>`);
    const f = document.getElementById("del"), go = f.querySelector(".go"), more = document.getElementById("del-more"), err = f.querySelector(".err");
    const why = () => f.querySelector("[name=why]:checked")?.value || "";
    // "another reason" has to be written
    const check = () => { go.disabled = !why() || (why() === "other" && more.value.trim().length < 2); more.placeholder = t(why() === "other" ? "del_tell" : "del_more"); };
    f.addEventListener("change", () => { check(); if (why() === "other") more.focus(); });
    more.addEventListener("input", check);
    f.querySelector(".keep").addEventListener("click", closeSheet);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (go.disabled) return;
      go.disabled = true; err.textContent = "";
      const extra = more.value.trim();
      try {
        const { data: at, error } = await sb.rpc("ask_delete_account", { p_reason: why() + (extra ? ": " + extra : "") });
        if (error) throw error;
        await signOutHere();
        me = null; profile = null; following.clear(); blocked.clear();
        try { localStorage.removeItem("me_profile_v1"); } catch {}
        show("screen-name");
        leavingApp = false;   // the same page stays open: signing in again works here
        openSheet(`<h1>${esc(t("del_doneT"))}</h1><div class="del"><p>${esc(t("del_done", { date: dayText(at) }))}</p><button class="btn block" type="button" id="del-ok">${esc(t("del_ok"))}</button></div>`);
        document.getElementById("del-ok").addEventListener("click", closeSheet);
      } catch (x) {
        const m = `${x?.code || ""} ${x?.message || x}`;
        err.textContent = /owner_cannot_delete/.test(m) ? t("del_owner") : /PGRST202|could not find the function/i.test(m) ? t("del_later") : t("error") + (x?.message || x);
        check();
      }
    });
  };
  // the app calls this when it opens: a deletion that was waiting is cancelled, because the person is back
  SettingsPlus.cameBack = async () => {
    try { const { data } = await sb.rpc("came_back"); if (data === true) toast(t("del_back")); } catch {}
  };

  async function openBlocked() {
    openSheet(`<h1>${esc(bare(t("sp_blocked")))}</h1><div id="sp-bl"><div class="empty">…</div></div>`);
    const ids = [...blocked];
    const box = () => document.getElementById("sp-bl");
    if (!ids.length) { if (box()) box().innerHTML = `<div class="empty">${esc(t("sp_noBlocked"))}</div>`; return; }
    const r = await sb.from("profiles").select(PROFILE_COLS).in("id", ids);
    (r.data || []).forEach((p) => profileCache.set(p.id, p));
    const draw = () => {
      const b = box(); if (!b) return;
      const list = [...blocked];
      b.innerHTML = list.length ? list.map((id) => {
        const p = profileCache.get(id) || { name: t("guest") };
        return `<div class="sp-bl">${avHtml(p.name, p.avatar_url, "sm")}<div class="info" dir="auto">${esc(p.name)} ${flag(p.country)}</div>
          <button type="button" class="btn sm ghost" data-unb="${esc(id)}">${esc(t("sp_unblock"))}</button></div>`;
      }).join("") : `<div class="empty">${esc(t("sp_noBlocked"))}</div>`;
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
