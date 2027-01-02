/* =====================================================================
   Talk Together — wallet: 🪙 coins, 💎 diamonds, premium gifts, withdrawals
   Every money action is checked on the server (update-12-wallet.sql).
   Uses globals from app.js: sb, me, profile, lk, currentRoom, t, esc, toast, openSheet, closeSheet,
   giftTargets, addSystem, amHost, hostBattle, openGifts, uiLang.
   Note: on purpose there is NO "buy" button or link in the app (Google Play rules).
   ===================================================================== */
"use strict";

/* ---------- strings ---------- */
const I18N_W = {
  en: { w_wallet: "Wallet", w_coins: "Coins", w_diamonds: "Diamonds", w_paidGifts: "Premium gifts", w_freeGifts: "Free gifts", w_send: "Send",
    w_noCoins: "Not enough coins.", w_sent: "Gift sent! 🎉", w_got: "{name} sent you {gift} · +{d} 💎", w_onHold: "On hold", w_available: "Available",
    w_holdNote: "Diamonds from gifts can be withdrawn after {n} days.", w_yourId: "Your ID", w_copyId: "Copy ID",
    w_convert: "Diamonds → coins", w_convertBtn: "Convert", w_converted: "+{n} 🪙 added", w_withdraw: "Withdraw money", w_amount: "Diamonds",
    w_method: "Send to", w_account: "Your number", w_youGet: "You get ${usd} (fee {fee}%)", w_request: "Request withdrawal",
    w_requested: "Request sent. You will be paid after review.", w_min: "Minimum {n} 💎", w_history: "History", w_myRequests: "My withdrawals",
    w_pending: "Waiting", w_paid: "Paid", w_rejected: "Rejected", w_e_too_much: "You don't have that many available.",
    w_e_one_pending: "You already have a request waiting.", w_e_bad_account: "Check your number.", w_e_below_min: "Below the minimum.",
    w_e_blocked: "You can't send gifts to this person.", w_e_bad_target: "This person can't receive gifts.", w_empty: "Nothing yet.",
    w_tx_recharge: "Recharge", w_tx_gift_sent: "Gift sent", w_tx_gift_received: "Gift received", w_tx_convert: "Converted",
    w_tx_withdraw: "Withdrawal", w_tx_withdraw_refund: "Refund", w_tx_admin: "Adjustment", w_adminWallet: "Wallet admin", w_to: "To",
    w_m_fib: "FIB", w_m_zaincash: "Zain Cash", w_m_fastpay: "FastPay", w_tapAgain: "Tap again to send" },
  ckb: { w_wallet: "جزدان", w_coins: "سکە", w_diamonds: "ئەڵماس", w_paidGifts: "دیاریی تایبەت", w_freeGifts: "دیاریی بەخۆڕایی", w_send: "بینێرە",
    w_noCoins: "سکەی پێویستت نییە.", w_sent: "دیارییەکە نێردرا! 🎉", w_got: "{name} {gift} ی بۆ ناردیت · +{d} 💎", w_onHold: "چاوەڕوانە", w_available: "ئامادەیە",
    w_holdNote: "ئەڵماسی دیارییەکان دوای {n} ڕۆژ دەتوانرێت ڕابکێشرێت.", w_yourId: "ID ـەکەت", w_copyId: "کۆپیکردنی ID",
    w_convert: "ئەڵماس ← سکە", w_convertBtn: "بیگۆڕە", w_converted: "+{n} 🪙 زیاد کرا", w_withdraw: "ڕاکێشانی پارە", w_amount: "ئەڵماس",
    w_method: "بنێرە بۆ", w_account: "ژمارەکەت", w_youGet: "وەردەگریت ${usd} (ڕسوم {fee}٪)", w_request: "داواکاریی ڕاکێشان",
    w_requested: "داواکارییەکە نێردرا. دوای پشکنین پارەکەت بۆ دەنێردرێت.", w_min: "کەمترین {n} 💎", w_history: "مێژوو", w_myRequests: "ڕاکێشانەکانم",
    w_pending: "چاوەڕوان", w_paid: "دراوە", w_rejected: "ڕەتکراوە", w_e_too_much: "ئەوەندە ئەڵماسی ئامادەت نییە.",
    w_e_one_pending: "داواکارییەکی ترت هەیە کە چاوەڕوانە.", w_e_bad_account: "ژمارەکەت بپشکنە.", w_e_below_min: "لە کەمترین بڕ کەمترە.",
    w_e_blocked: "ناتوانیت دیاری بۆ ئەم کەسە بنێریت.", w_e_bad_target: "ئەم کەسە ناتوانێت دیاری وەربگرێت.", w_empty: "هێشتا هیچ نییە.",
    w_tx_recharge: "شەحن", w_tx_gift_sent: "دیاری نێردرا", w_tx_gift_received: "دیاری وەرگیرا", w_tx_convert: "گۆڕین",
    w_tx_withdraw: "ڕاکێشان", w_tx_withdraw_refund: "گەڕاندنەوە", w_tx_admin: "ڕاستکردنەوە", w_adminWallet: "بەڕێوەبردنی جزدان", w_to: "بۆ",
    w_m_fib: "FIB", w_m_zaincash: "زەین کاش", w_m_fastpay: "FastPay", w_tapAgain: "دووبارە کرتە بکە بۆ ناردن" },
  ar: { w_wallet: "المحفظة", w_coins: "العملات", w_diamonds: "الألماس", w_paidGifts: "هدايا مميزة", w_freeGifts: "هدايا مجانية", w_send: "أرسل",
    w_noCoins: "لا توجد عملات كافية.", w_sent: "تم إرسال الهدية! 🎉", w_got: "{name} أرسل لك {gift} · +{d} 💎", w_onHold: "قيد الانتظار", w_available: "متاح",
    w_holdNote: "يمكن سحب ألماس الهدايا بعد {n} أيام.", w_yourId: "معرّفك", w_copyId: "نسخ المعرّف",
    w_convert: "ألماس ← عملات", w_convertBtn: "حوّل", w_converted: "تمت إضافة +{n} 🪙", w_withdraw: "سحب الأموال", w_amount: "ألماس",
    w_method: "أرسل إلى", w_account: "رقمك", w_youGet: "ستحصل على ${usd} (رسوم {fee}٪)", w_request: "طلب سحب",
    w_requested: "تم إرسال الطلب. سيتم الدفع بعد المراجعة.", w_min: "الحد الأدنى {n} 💎", w_history: "السجل", w_myRequests: "طلبات السحب",
    w_pending: "قيد الانتظار", w_paid: "مدفوع", w_rejected: "مرفوض", w_e_too_much: "ليس لديك هذا القدر المتاح.",
    w_e_one_pending: "لديك طلب قيد الانتظار بالفعل.", w_e_bad_account: "تحقق من رقمك.", w_e_below_min: "أقل من الحد الأدنى.",
    w_e_blocked: "لا يمكنك إرسال هدايا لهذا الشخص.", w_e_bad_target: "لا يمكن لهذا الشخص استلام الهدايا.", w_empty: "لا شيء بعد.",
    w_tx_recharge: "شحن", w_tx_gift_sent: "هدية مرسلة", w_tx_gift_received: "هدية مستلمة", w_tx_convert: "تحويل",
    w_tx_withdraw: "سحب", w_tx_withdraw_refund: "استرداد", w_tx_admin: "تعديل", w_adminWallet: "إدارة المحفظة", w_to: "إلى",
    w_m_fib: "FIB", w_m_zaincash: "زين كاش", w_m_fastpay: "FastPay", w_tapAgain: "اضغط مرة أخرى للإرسال" },
  tr: { w_wallet: "Cüzdan", w_coins: "Jeton", w_diamonds: "Elmas", w_paidGifts: "Özel hediyeler", w_freeGifts: "Ücretsiz hediyeler", w_send: "Gönder",
    w_noCoins: "Yeterli jeton yok.", w_sent: "Hediye gönderildi! 🎉", w_got: "{name} sana {gift} gönderdi · +{d} 💎", w_onHold: "Beklemede", w_available: "Kullanılabilir",
    w_holdNote: "Hediyelerden gelen elmaslar {n} gün sonra çekilebilir.", w_yourId: "Kimliğin", w_copyId: "ID'yi kopyala",
    w_convert: "Elmas → jeton", w_convertBtn: "Çevir", w_converted: "+{n} 🪙 eklendi", w_withdraw: "Para çek", w_amount: "Elmas",
    w_method: "Gönderilecek yer", w_account: "Numaran", w_youGet: "Alacağın: ${usd} (kesinti %{fee})", w_request: "Çekim iste",
    w_requested: "İstek gönderildi. İncelemeden sonra ödeme yapılacak.", w_min: "En az {n} 💎", w_history: "Geçmiş", w_myRequests: "Çekimlerim",
    w_pending: "Bekliyor", w_paid: "Ödendi", w_rejected: "Reddedildi", w_e_too_much: "Bu kadar kullanılabilir elmasın yok.",
    w_e_one_pending: "Bekleyen bir isteğin zaten var.", w_e_bad_account: "Numaranı kontrol et.", w_e_below_min: "En düşük miktarın altında.",
    w_e_blocked: "Bu kişiye hediye gönderemezsin.", w_e_bad_target: "Bu kişi hediye alamaz.", w_empty: "Henüz bir şey yok.",
    w_tx_recharge: "Yükleme", w_tx_gift_sent: "Gönderilen hediye", w_tx_gift_received: "Gelen hediye", w_tx_convert: "Çevirme",
    w_tx_withdraw: "Çekim", w_tx_withdraw_refund: "İade", w_tx_admin: "Düzeltme", w_adminWallet: "Cüzdan yönetimi", w_to: "Alıcı",
    w_m_fib: "FIB", w_m_zaincash: "Zain Cash", w_m_fastpay: "FastPay", w_tapAgain: "Göndermek için tekrar dokun" },
  fa: { w_wallet: "کیف پول", w_coins: "سکه", w_diamonds: "الماس", w_paidGifts: "هدیه‌های ویژه", w_freeGifts: "هدیه‌های رایگان", w_send: "ارسال",
    w_noCoins: "سکهٔ کافی ندارید.", w_sent: "هدیه فرستاده شد! 🎉", w_got: "{name} برای شما {gift} فرستاد · +{d} 💎", w_onHold: "در انتظار", w_available: "در دسترس",
    w_holdNote: "الماس هدیه‌ها پس از {n} روز قابل برداشت است.", w_yourId: "شناسهٔ شما", w_copyId: "کپی شناسه",
    w_convert: "الماس ← سکه", w_convertBtn: "تبدیل", w_converted: "+{n} 🪙 اضافه شد", w_withdraw: "برداشت پول", w_amount: "الماس",
    w_method: "ارسال به", w_account: "شمارهٔ شما", w_youGet: "دریافتی شما ${usd} (کارمزد {fee}٪)", w_request: "درخواست برداشت",
    w_requested: "درخواست فرستاده شد. پس از بررسی پرداخت می‌شود.", w_min: "حداقل {n} 💎", w_history: "تاریخچه", w_myRequests: "برداشت‌های من",
    w_pending: "در انتظار", w_paid: "پرداخت شد", w_rejected: "رد شد", w_e_too_much: "این مقدار الماس در دسترس ندارید.",
    w_e_one_pending: "یک درخواست در انتظار دارید.", w_e_bad_account: "شماره را بررسی کنید.", w_e_below_min: "کمتر از حداقل است.",
    w_e_blocked: "نمی‌توانید به این شخص هدیه بدهید.", w_e_bad_target: "این شخص نمی‌تواند هدیه بگیرد.", w_empty: "هنوز چیزی نیست.",
    w_tx_recharge: "شارژ", w_tx_gift_sent: "هدیهٔ ارسالی", w_tx_gift_received: "هدیهٔ دریافتی", w_tx_convert: "تبدیل",
    w_tx_withdraw: "برداشت", w_tx_withdraw_refund: "بازگشت", w_tx_admin: "اصلاح", w_adminWallet: "مدیریت کیف پول", w_to: "به",
    w_m_fib: "FIB", w_m_zaincash: "زین کش", w_m_fastpay: "FastPay", w_tapAgain: "برای ارسال دوباره بزنید" },
  de: { w_wallet: "Geldbörse", w_coins: "Münzen", w_diamonds: "Diamanten", w_paidGifts: "Premium-Geschenke", w_freeGifts: "Gratis-Geschenke", w_send: "Senden",
    w_noCoins: "Nicht genug Münzen.", w_sent: "Geschenk gesendet! 🎉", w_got: "{name} hat dir {gift} geschickt · +{d} 💎", w_onHold: "Gesperrt", w_available: "Verfügbar",
    w_holdNote: "Diamanten aus Geschenken sind nach {n} Tagen auszahlbar.", w_yourId: "Deine ID", w_copyId: "ID kopieren",
    w_convert: "Diamanten → Münzen", w_convertBtn: "Umwandeln", w_converted: "+{n} 🪙 hinzugefügt", w_withdraw: "Auszahlen", w_amount: "Diamanten",
    w_method: "Senden an", w_account: "Deine Nummer", w_youGet: "Du erhältst ${usd} (Gebühr {fee} %)", w_request: "Auszahlung anfordern",
    w_requested: "Anfrage gesendet. Auszahlung nach Prüfung.", w_min: "Mindestens {n} 💎", w_history: "Verlauf", w_myRequests: "Meine Auszahlungen",
    w_pending: "Wartet", w_paid: "Bezahlt", w_rejected: "Abgelehnt", w_e_too_much: "So viele hast du nicht verfügbar.",
    w_e_one_pending: "Du hast schon eine offene Anfrage.", w_e_bad_account: "Prüfe deine Nummer.", w_e_below_min: "Unter dem Mindestbetrag.",
    w_e_blocked: "Du kannst dieser Person nichts schenken.", w_e_bad_target: "Diese Person kann keine Geschenke erhalten.", w_empty: "Noch nichts.",
    w_tx_recharge: "Aufladung", w_tx_gift_sent: "Geschenk gesendet", w_tx_gift_received: "Geschenk erhalten", w_tx_convert: "Umgewandelt",
    w_tx_withdraw: "Auszahlung", w_tx_withdraw_refund: "Erstattung", w_tx_admin: "Korrektur", w_adminWallet: "Geldbörse verwalten", w_to: "An",
    w_m_fib: "FIB", w_m_zaincash: "Zain Cash", w_m_fastpay: "FastPay", w_tapAgain: "Zum Senden erneut tippen" },
  fr: { w_wallet: "Portefeuille", w_coins: "Pièces", w_diamonds: "Diamants", w_paidGifts: "Cadeaux premium", w_freeGifts: "Cadeaux gratuits", w_send: "Envoyer",
    w_noCoins: "Pas assez de pièces.", w_sent: "Cadeau envoyé ! 🎉", w_got: "{name} t'a envoyé {gift} · +{d} 💎", w_onHold: "En attente", w_available: "Disponible",
    w_holdNote: "Les diamants des cadeaux sont retirables après {n} jours.", w_yourId: "Ton identifiant", w_copyId: "Copier l'ID",
    w_convert: "Diamants → pièces", w_convertBtn: "Convertir", w_converted: "+{n} 🪙 ajoutées", w_withdraw: "Retirer de l'argent", w_amount: "Diamants",
    w_method: "Envoyer sur", w_account: "Ton numéro", w_youGet: "Tu reçois ${usd} (frais {fee} %)", w_request: "Demander un retrait",
    w_requested: "Demande envoyée. Paiement après vérification.", w_min: "Minimum {n} 💎", w_history: "Historique", w_myRequests: "Mes retraits",
    w_pending: "En attente", w_paid: "Payé", w_rejected: "Refusé", w_e_too_much: "Tu n'en as pas autant de disponibles.",
    w_e_one_pending: "Tu as déjà une demande en attente.", w_e_bad_account: "Vérifie ton numéro.", w_e_below_min: "En dessous du minimum.",
    w_e_blocked: "Tu ne peux pas offrir de cadeau à cette personne.", w_e_bad_target: "Cette personne ne peut pas recevoir de cadeaux.", w_empty: "Rien pour l'instant.",
    w_tx_recharge: "Recharge", w_tx_gift_sent: "Cadeau envoyé", w_tx_gift_received: "Cadeau reçu", w_tx_convert: "Conversion",
    w_tx_withdraw: "Retrait", w_tx_withdraw_refund: "Remboursement", w_tx_admin: "Ajustement", w_adminWallet: "Gestion du portefeuille", w_to: "À",
    w_m_fib: "FIB", w_m_zaincash: "Zain Cash", w_m_fastpay: "FastPay", w_tapAgain: "Touche encore pour envoyer" },
  es: { w_wallet: "Billetera", w_coins: "Monedas", w_diamonds: "Diamantes", w_paidGifts: "Regalos premium", w_freeGifts: "Regalos gratis", w_send: "Enviar",
    w_noCoins: "No tienes suficientes monedas.", w_sent: "¡Regalo enviado! 🎉", w_got: "{name} te envió {gift} · +{d} 💎", w_onHold: "Retenido", w_available: "Disponible",
    w_holdNote: "Los diamantes de regalos se pueden retirar tras {n} días.", w_yourId: "Tu ID", w_copyId: "Copiar ID",
    w_convert: "Diamantes → monedas", w_convertBtn: "Convertir", w_converted: "+{n} 🪙 añadidas", w_withdraw: "Retirar dinero", w_amount: "Diamantes",
    w_method: "Enviar a", w_account: "Tu número", w_youGet: "Recibes ${usd} (comisión {fee} %)", w_request: "Solicitar retiro",
    w_requested: "Solicitud enviada. Se pagará tras revisarla.", w_min: "Mínimo {n} 💎", w_history: "Historial", w_myRequests: "Mis retiros",
    w_pending: "Pendiente", w_paid: "Pagado", w_rejected: "Rechazado", w_e_too_much: "No tienes tantos disponibles.",
    w_e_one_pending: "Ya tienes una solicitud pendiente.", w_e_bad_account: "Revisa tu número.", w_e_below_min: "Por debajo del mínimo.",
    w_e_blocked: "No puedes enviar regalos a esta persona.", w_e_bad_target: "Esta persona no puede recibir regalos.", w_empty: "Nada todavía.",
    w_tx_recharge: "Recarga", w_tx_gift_sent: "Regalo enviado", w_tx_gift_received: "Regalo recibido", w_tx_convert: "Conversión",
    w_tx_withdraw: "Retiro", w_tx_withdraw_refund: "Reembolso", w_tx_admin: "Ajuste", w_adminWallet: "Gestión de billetera", w_to: "Para",
    w_m_fib: "FIB", w_m_zaincash: "Zain Cash", w_m_fastpay: "FastPay", w_tapAgain: "Toca otra vez para enviar" },
};
for (const [l, o] of Object.entries(I18N_W)) if (I18N[l]) Object.assign(I18N[l], o);
/* 💵 money shown in dollars + 🪪 ID check (update-60). Other languages fall back to English. */
const I18N_W2 = {
  en: { w_earn: "My earnings", w_ready: "Ready to withdraw", w_toMin: "{usd} more to reach the {min} minimum", w_canNow: "✅ You can withdraw now",
    w_amountUsd: "Amount ($)", w_minUsd: "Minimum {n}", w_all: "All",
    w_toCoins: "Money → coins", w_coinsOut: "= {n} 🪙",
    w_id_needed: "ID needed", w_id_review: "ID under review",
    w_idT: "🪪 Please verify your identity", w_idS: "Before we pay {usd}, we need to confirm it's really you. Your photos are private: only our team sees them, and they are deleted 30 days after the decision.",
    w_idFront: "ID front", w_idBack: "ID back", w_idSelfie: "Selfie holding your ID", w_idSend: "📤 Send for review",
    w_idAdd3: "Add all 3 photos.", w_idSent: "📤 Sent. We'll pay as soon as it's checked.", w_idUp: "Uploading…", w_e_not_needed: "This request doesn't need an ID any more." },
  ckb: { w_earn: "داهاتەکەم", w_ready: "ئامادەیە بۆ ڕاکێشان", w_toMin: "{usd} ی ماوە بۆ گەیشتن بە کەمترین بڕ ({min})", w_canNow: "✅ ئێستا دەتوانیت ڕایبکێشیت",
    w_amountUsd: "بڕ ($)", w_minUsd: "کەمترین {n}", w_all: "هەمووی",
    w_toCoins: "پارە ← سکە", w_coinsOut: "= {n} 🪙",
    w_id_needed: "ناسنامە پێویستە", w_id_review: "ناسنامە لە پشکنیندایە",
    w_idT: "🪪 تکایە ناسنامەکەت بسەلمێنە", w_idS: "پێش ئەوەی {usd} بدەین، دەبێت دڵنیا بین کە خۆتیت. وێنەکانت تایبەتن: تەنها تیمەکەمان دەیانبینێت، و ٣٠ ڕۆژ دوای بڕیار دەسڕێنەوە.",
    w_idFront: "پێشەوەی ناسنامە", w_idBack: "پشتەوەی ناسنامە", w_idSelfie: "سێلفی لەگەڵ ناسنامەکەت", w_idSend: "📤 ناردن بۆ پشکنین",
    w_idAdd3: "هەر ٣ وێنەکە دابنێ.", w_idSent: "📤 نێردرا. دوای پشکنین پارەکەت دەدرێت.", w_idUp: "بارکردن…", w_e_not_needed: "ئەم داواکارییە ئیتر ناسنامەی ناوێت." },
  ar: { w_earn: "أرباحي", w_ready: "جاهز للسحب", w_toMin: "باقي {usd} للوصول إلى الحد الأدنى {min}", w_canNow: "✅ يمكنك السحب الآن",
    w_amountUsd: "المبلغ ($)", w_minUsd: "الحد الأدنى {n}", w_all: "الكل",
    w_toCoins: "مال ← عملات", w_coinsOut: "= {n} 🪙",
    w_id_needed: "الهوية مطلوبة", w_id_review: "الهوية قيد المراجعة",
    w_idT: "🪪 يرجى تأكيد هويتك", w_idS: "قبل دفع {usd} نحتاج للتأكد أنك أنت. صورك خاصة: يراها فريقنا فقط، وتُحذف بعد 30 يوماً من القرار.",
    w_idFront: "وجه الهوية", w_idBack: "ظهر الهوية", w_idSelfie: "سيلفي مع الهوية", w_idSend: "📤 إرسال للمراجعة",
    w_idAdd3: "أضف الصور الثلاث.", w_idSent: "📤 تم الإرسال. سندفع فور التحقق.", w_idUp: "جارٍ الرفع…", w_e_not_needed: "هذا الطلب لم يعد يحتاج هوية." },
};
for (const [l, o] of Object.entries(I18N_W2)) if (I18N[l]) Object.assign(I18N[l], o);
// 📜 names in the history that were missing (they showed as "w_tx_purchase")
for (const [l, a] of Object.entries({
  en: ["Bought", "Gem chest", "Bought with Apple", "Apple refund", "Refund"], ckb: ["کڕین", "سندوقی ئەڵماس", "کڕین لە Apple", "گەڕاندنەوەی Apple", "گەڕاندنەوە"],
  ar: ["شراء", "صندوق الجواهر", "شراء عبر Apple", "استرداد Apple", "استرداد"], tr: ["Satın alma", "Mücevher sandığı", "Apple ile alındı", "Apple iadesi", "İade"],
  fa: ["خرید", "صندوق جواهر", "خرید با Apple", "بازگشت Apple", "بازگشت"], de: ["Gekauft", "Edelsteintruhe", "Mit Apple gekauft", "Apple-Erstattung", "Erstattung"],
  fr: ["Achat", "Coffre de gemmes", "Acheté avec Apple", "Remboursement Apple", "Remboursement"], es: ["Compra", "Cofre de gemas", "Comprado con Apple", "Reembolso de Apple", "Reembolso"],
})) if (I18N[l]) ["purchase", "red_packet", "apple", "apple_refund", "refund"].forEach((k, i) => { I18N[l]["w_tx_" + k] ??= a[i]; });

/* ---------- styles for the wallet + premium gift panel ---------- */
(() => {
  const s = document.createElement("style");
  s.textContent = `
  .w-bal{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
  .w-bal > div{border-radius:18px;padding:14px;color:#fff}
  .w-bal .c{background:linear-gradient(135deg,#f59e0b,#f97316)} .w-bal .d{background:linear-gradient(135deg,#8b5cf6,#3b82f6)}
  .w-bal b{display:block;font-size:1.5rem;font-variant-numeric:tabular-nums} .w-bal span{font-size:.8rem;opacity:.9}
  .w-sub{font-size:.75rem;opacity:.9;margin-top:4px}
  .w-id{display:flex;align-items:center;gap:8px;background:var(--soft);border-radius:14px;padding:10px 12px;margin:10px 0}
  .w-id code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:none;font-size:.8rem}
  .w-sup{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;margin:10px 0 14px;padding:11px 14px;border:1px solid rgba(226,182,90,.45);border-radius:18px;background:linear-gradient(135deg,rgba(245,201,90,.16),rgba(245,201,90,.05));color:inherit;font:inherit;text-align:start;cursor:pointer}
  .w-sup i{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:1.15rem;background:linear-gradient(135deg,#fff7d1 0%,#f5c95a 45%,#b47a1e 100%)}
  .w-sup > span{flex:1;min-width:0;display:grid;gap:1px}.w-sup b{font-weight:900}.w-sup small{font-size:.78rem;opacity:.72}.w-sup em{font-style:normal}
  .w-sup svg{flex:none;width:20px;height:20px;color:#d9a93f}html[dir="rtl"] .w-sup svg{transform:scaleX(-1)}.w-sup:active{opacity:.8}
  .w-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap} .w-row > *{flex:1;min-width:120px}
  .w-calc{font-size:.85rem;color:var(--muted);margin-top:6px}
  .w-list{display:flex;flex-direction:column;gap:6px;margin-top:6px}
  .w-item{display:flex;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:12px;background:var(--soft);font-size:.86rem}
  .w-item .amt{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
  .w-item .plus{color:#16a34a} .w-item .minus{color:#e11d48}
  .w-st{border-radius:999px;padding:1px 9px;font-size:.75rem;font-weight:700}
  .w-st.pending{background:#fef3c7;color:#92400e} .w-st.paid{background:#dcfce7;color:#166534} .w-st.rejected{background:#ffe4e6;color:#9f1239}
  .w-st.id_needed{background:#ffe4e6;color:#9f1239} .w-st.id_review{background:#dbeafe;color:#1e40af}
  .w-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.25);overflow:hidden;margin-top:8px} .w-bar i{display:block;height:100%;background:#fff}
  .w-idbox{border:1px solid rgba(225,29,72,.45);background:rgba(225,29,72,.07);border-radius:18px;padding:14px;margin:10px 0}
  .w-idup{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}
  .w-idup label{border:1.5px dashed rgba(245,201,90,.4);border-radius:14px;padding:10px 4px;text-align:center;font-size:.72rem;cursor:pointer;display:grid;gap:4px;place-items:center;min-height:86px;overflow:hidden}
  .w-idup label.done{border-style:solid;border-color:#16a34a}
  .w-idup label img{width:100%;height:52px;object-fit:cover;border-radius:8px}
  .w-idup label b{font-size:1.5rem} .w-idup input{display:none}
  .pg-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .pg-coins{font-weight:800;color:#f59e0b;font-variant-numeric:tabular-nums}
  .pg-tabs{display:flex;gap:6px;margin:10px 0}
  .pg-tabs button{flex:1;border:0;border-radius:12px;padding:8px 4px;font:inherit;font-weight:700;font-size:.82rem;background:var(--soft);color:var(--ink);cursor:pointer}
  .pg-tabs button.on{background:linear-gradient(135deg,#8b5cf6,#3b82f6);color:#fff}
  .pg-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-height:42vh;overflow-y:auto}
  .pg-item{border:2px solid transparent;background:var(--soft);border-radius:14px;padding:8px 2px 6px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;font:inherit;color:inherit}
  .pg-item .e{font-size:2rem;line-height:1.15}
  .pg-item .pic{width:52px;height:52px;object-fit:contain;display:block;filter:drop-shadow(0 3px 6px rgba(0,0,0,.25))} .pg-item .p{font-size:.72rem;font-weight:800;color:#f59e0b;font-variant-numeric:tabular-nums}
  .pg-item.on{border-color:#f59e0b;background:rgba(245,158,11,.12)} .pg-item.poor{opacity:.45}`;
  document.head.appendChild(s);
})();

/* ---------- state ---------- */
const W = { wallet: null, catalog: [], tab: "small", chosen: null, sending: false };
const fmtN = (n) => Number(n || 0).toLocaleString("en");
// 💵 diamonds stay inside the server; people see dollars. Rounded DOWN, so the screen never promises more than the server pays.
const dRate = () => Number(W.wallet?.usd_per_1000 || 0.99) / 1000;
const toUsd = (d) => Math.floor(Number(d || 0) * dRate() * 100 + 1e-6) / 100;
const fmtUsd = (x) => "$" + Number(x || 0).toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dUsd = (d) => fmtUsd(toUsd(d));
const TIER_OF = (id) => (window.GiftFX?.tierOf(id)) || "small";

async function loadWallet() {
  if (!sb || !me) return null;
  const { data, error } = await sb.rpc("get_wallet");
  W.err = error || null;
  if (error) { console.warn("wallet", error); return null; }
  W.wallet = Array.isArray(data) ? data[0] : null;
  if (W.wallet) Keep.set("wallet", W.wallet);   // ⚡ next time the balance is there at once
  return W.wallet;
}
async function loadCatalog() {
  if (W.catalog.length) return W.catalog;
  // with the admin's own video gifts (update-28). Older database: fall back to the basic list.
  let r = await sb.from("gift_catalog").select("id,emoji,price,sort,active,video_url,tier,keying,size,name,image_url,display_size").order("price");
  if (r.error) r = await sb.from("gift_catalog").select("id,emoji,price,sort,active,video_url,tier,keying,size,name,image_url").order("price");
  if (r.error) r = await sb.from("gift_catalog").select("id,emoji,price,sort,active,video_url,tier,keying,size,name").order("price");
  if (r.error) r = await sb.from("gift_catalog").select("id,emoji,price,sort,active").order("price");
  const rows = r.data || [];
  // every video gift is made playable (even hidden ones), so a gift someone just sent still shows for everyone
  rows.forEach((g) => { if (g.video_url) window.GiftFX?.register?.(g); if (g.display_size) window.GiftFX?.setSize?.(g.id, g.display_size); });
  // one list, cheapest first
  W.catalog = rows.filter((g) => g.active !== false && window.GiftFX?.has(g.id)).sort((a, b) => a.price - b.price || (a.sort || 0) - (b.sort || 0));
  return W.catalog;
}
const statusMsg = (st) => ({ no_coins: t("w_noCoins"), blocked: t("w_e_blocked"), bad_target: t("w_e_bad_target"), banned: t("e_banned"),
  too_much: t("w_e_too_much"), one_pending: t("w_e_one_pending"), bad_account: t("w_e_bad_account"), below_min: t("w_e_below_min") }[st] || (t("error") + st));

/* =====================================================================
   🎁 Premium gifts inside a room
   ===================================================================== */
// targets: given (from a profile) or everyone who can receive in the current room
async function openPaidGifts(given) {
  const targets = Array.isArray(given) && given.length ? given : (typeof giftTargets === "function") ? giftTargets() : [];
  if (!targets.length) return toast(t("giftNoTarget"));
  if (!W.target || !targets.some((x) => x.id === W.target)) W.target = targets[0].id;
  // seen before: open instantly with what we know, then refresh the coin count quietly
  const early = !!W.catalog?.length;
  if (early) { if (!W.chosen) W.chosen = W.catalog[0].id; renderPaid(targets); }
  await Promise.all([loadWallet(), loadCatalog()]);
  if (!W.chosen) W.chosen = W.catalog[0]?.id || null;
  if (early && !$("#pg-send")) return; // closed, or another sheet was opened meanwhile
  renderPaid(targets);
}
// the gift's real picture (set by the admin) — or its emoji when it has none
const GIFT_IMG = "/storage/v1/object/public/gift-images/";
function giftPic(g) {
  const u = g.image_url;
  // 💎 a gold 3D gift: its own 3D picture (drawn once on this phone, then kept); the emoji until it is ready
  if (window.Gifts3D?.has(g.id)) {
    const src = window.Gifts3D.cachedThumb(g.id) || "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="68" font-size="54" text-anchor="middle">${g.emoji || "🎁"}</text></svg>`);
    return `<img class="pic" data-g3="${esc(g.id)}" src="${src}" alt="" decoding="async">`;
  }
  if (typeof u === "string" && u.startsWith(CONFIG.SUPABASE_URL + GIFT_IMG)) return `<img class="pic" src="${esc(u)}" alt="" loading="lazy" decoding="async">`;
  return `<span class="e">${g.emoji}</span>`;
}
function renderPaid(targets) {
  const coins = W.wallet?.coins || 0;
  // all gifts on one page, cheapest first (no tabs)
  const tabs = [];
  const list = W.catalog;
  if (!list.some((g) => g.id === W.chosen)) W.chosen = list[0]?.id || null;
  // 📍 the list stays where it was (no jump back to the top when it is drawn again)
  const sh = $("#sheet"), wasOpen = sh && !sh.hidden && !!sh.querySelector(".pg-head");
  const keepTop = wasOpen ? sh.scrollTop : 0, keepGrid = wasOpen ? (sh.querySelector(".pg-grid")?.scrollTop || 0) : 0;
  openSheet(`<div class="pg-head"><h1 style="margin:0">🪙 ${esc(t("w_paidGifts"))}</h1><span class="pg-coins">🪙 ${fmtN(coins)}</span></div>
    <div class="muted small" style="margin-top:8px">${esc(t("sendTo"))}</div>
    <div class="gift-targets">${targets.map((x) => `<button type="button" class="btn sm ${x.id === W.target ? "" : "ghost"}" data-pt="${esc(x.id)}">${x.side === "a" ? "❤️ " : x.side === "b" ? "💙 " : ""}${esc(x.name)}</button>`).join("")}</div>
    <div class="pg-tabs" ${tabs.length < 2 ? "hidden" : ""}>${tabs.map(([k, ic]) => `<button type="button" data-tab="${k}" class="${W.tab === k ? "on" : ""}">${ic}</button>`).join("")}</div>
    <div class="pg-grid">${list.map((g) => `<button type="button" class="pg-item ${g.id === W.chosen ? "on" : ""} ${g.price > coins ? "poor" : ""}" data-pg="${esc(g.id)}">
      ${giftPic(g)}<span class="p">🪙 ${fmtN(g.price)}</span></button>`).join("") || `<div class="muted">${esc(t("w_empty"))}</div>`}</div>
    ${window.WalletPlus ? `<input class="pg-note" id="pg-note" maxlength="80" autocomplete="off" dir="auto" placeholder="${esc(t("wp_notePh"))}" value="${esc(W.note || "")}">` : ""}
    <button type="button" class="btn block" id="pg-send" style="margin-top:12px" ${W.sending ? "disabled" : ""}>${esc(t("w_send"))} ${W.catalog.find((g) => g.id === W.chosen)?.emoji || "🎁"}</button>`);
  document.querySelectorAll("#sheet [data-pt]").forEach((b) => b.addEventListener("click", () => { W.target = b.dataset.pt; renderPaid(targets); }));
  document.querySelectorAll("#sheet [data-tab]").forEach((b) => b.addEventListener("click", () => {
    W.tab = b.dataset.tab; W.chosen = W.catalog.find((g) => TIER_OF(g.id) === W.tab)?.id || null; renderPaid(targets);
  }));
  window.Gifts3D?.fillThumbs($("#sheet"));
  if (wasOpen) { sh.scrollTop = keepTop; const gr = sh.querySelector(".pg-grid"); if (gr) gr.scrollTop = keepGrid; }
  document.querySelectorAll("#sheet [data-pg]").forEach((b) => b.addEventListener("click", () => {
    if (W.chosen === b.dataset.pg) return sendPaidGift(targets); // second tap sends
    // choose another gift: mark it in place — the list is not drawn again, so it never moves
    W.chosen = b.dataset.pg;
    document.querySelectorAll("#sheet [data-pg]").forEach((x) => x.classList.toggle("on", x === b));
    const send = $("#pg-send"); if (send) send.textContent = `${t("w_send")} ${W.catalog.find((g) => g.id === W.chosen)?.emoji || "🎁"}`;
    window.GiftFX?.warm?.(W.chosen);
  }));
  $("#pg-send").addEventListener("click", () => sendPaidGift(targets));
  $("#pg-note")?.addEventListener("input", (e) => { W.note = e.target.value; }); // 💌 a message with the gift
}
/* 🔢 tap again and again: each tap counts at once on my screen (x1, x2, x3 …).
   Fast taps are grouped: "100 × 🌹" goes to the server as ONE send (send_gifts, update-21),
   so 100 or 50,000 taps never flood the server or the other phones in the live. */
let sendChain = Promise.resolve(), inFlight = 0, notified = new Set();
const GB = new Map();   // taps waiting to be sent: "to|gift|room" → { g, to, toName, room, qty, timer }
let batchOk = true;     // false = the server doesn't have send_gifts yet (update-21 not run): send one by one
function paintCoins() {
  const coins = W.wallet?.coins || 0;
  const c = document.querySelector("#sheet .pg-coins"); if (c) c.textContent = `🪙 ${fmtN(coins)}`;
  document.querySelectorAll("#sheet [data-pg]").forEach((b) => {
    const g = W.catalog.find((x) => x.id === b.dataset.pg); if (g) b.classList.toggle("poor", g.price > coins);
  });
}
function sendPaidGift(targets) {
  const g = W.catalog.find((x) => x.id === W.chosen);
  if (!g || !W.target) return;
  if (!W.wallet && W.err) { loadWallet().then(paintCoins); return toast(t("netErr")); }   // the balance isn't known yet
  if ((W.wallet?.coins || 0) < g.price) return toast(t("w_noCoins"));
  const to = W.target, room = currentRoom?.id || null;
  const toName = targets.find((x) => x.id === to)?.name || "";
  // show it now (my coins go down at once, the counter goes up at once)
  W.wallet = { ...W.wallet, coins: (W.wallet?.coins || 0) - g.price };
  paintCoins();
  window.GiftFX?.play(g.id, profile?.name || "", toName, me?.id, { qty: 1, price: g.price });
  // ⚡ tell everyone in the live right now (LiveKit, ~0.1 s) instead of waiting for the server (~2 s).
  // Coins, the chat line and the receiver's wallet still come only from the server.
  if (room && typeof lk !== "undefined" && lk) {
    try { lk.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ type: "pgift", g: g.id, to: String(toName).slice(0, 60) })), { reliable: true, topic: "gift" }); } catch {}
  }
  tapCount(g, to);
  // group the taps: send when the finger stops for a moment (or every 500 taps)
  const note = (W.note || "").trim().slice(0, 80);
  const key = `${to}|${g.id}|${room}|${note}`;
  let q = GB.get(key);
  if (!q) { q = { g, to, toName, room, note, qty: 0, timer: 0 }; GB.set(key, q); }
  q.qty++;
  clearTimeout(q.timer);
  if (q.qty >= 500) flushGifts(key); else q.timer = setTimeout(() => flushGifts(key), 350);
}
/* 🔢 right under my finger: the gift I tap shows ×1, ×2, ×3 … (resets 2.5 s after I stop) */
let tapN = 0, tapKey = "", tapT = 0;
function tapCount(g, to) {
  const key = g.id + "|" + to;
  tapN = key === tapKey ? tapN + 1 : 1; tapKey = key;
  clearTimeout(tapT); tapT = setTimeout(() => { tapN = 0; tapKey = ""; document.querySelectorAll("#sheet .pg-x").forEach((e) => e.remove()); }, 2500);
  const item = document.querySelector(`#sheet [data-pg="${CSS.escape(g.id)}"]`);
  if (item) {
    let x = item.querySelector(".pg-x");
    if (!x) { x = document.createElement("span"); x.className = "pg-x"; item.appendChild(x); }
    x.textContent = "×" + tapN.toLocaleString("en-US");
    try { x.animate([{ transform: "scale(1.6)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" }); } catch {}
  }
  const b = $("#pg-send");
  if (b) { const e = g.emoji || "🎁"; b.textContent = `${t("w_send")} ${e} ×${tapN.toLocaleString("en-US")}`; try { b.animate([{ transform: "scale(.95)" }, { transform: "scale(1)" }], { duration: 160 }); } catch {} }
}
const waitingCost = () => { let s = 0; for (const q of GB.values()) s += q.qty * q.g.price; return s; };
function flushGifts(key) {
  const q = GB.get(key); if (!q) return;
  GB.delete(key); clearTimeout(q.timer);
  inFlight++;
  sendChain = sendChain.then(() => sendBatch(q)).finally(() => { inFlight--; paintCoins(); });
}
async function sendBatch(q) {
  const { g, to, toName, room, note } = q;
  let sent = 0, coinsNow = null, status = "ok";
  try {
    if (batchOk) {
      // 💌 with a message → send_gifts_note (update 39); without → send_gifts as before
      const { data, error } = note
        ? await sb.rpc("send_gifts_note", { p_to: to, p_gift: g.id, p_room: room, p_qty: q.qty, p_note: note })
        : await sb.rpc("send_gifts", { p_to: to, p_gift: g.id, p_room: room, p_qty: q.qty });
      if (!error && note) { W.note = ""; const n = $("#pg-note"); if (n) n.value = ""; }
      if (error && /send_gifts|PGRST202|function/i.test((error.code || "") + (error.message || ""))) batchOk = false;
      else if (error) throw error;
      else { const r = Array.isArray(data) ? data[0] : null; status = r?.o_status || "error"; coinsNow = r?.o_coins ?? null; sent = r?.o_qty || 0; }
    }
    if (!batchOk) {   // older server: one by one (works, just slower)
      for (let i = 0; i < q.qty; i++) {
        const { data, error } = await sb.rpc("send_gift", { p_to: to, p_gift: g.id, p_room: room });
        if (error) throw error;
        const r = Array.isArray(data) ? data[0] : null;
        status = r?.o_status || "error"; coinsNow = r?.o_coins ?? coinsNow;
        if (status !== "ok") break;
        sent++;
      }
    }
    // my coins = the server's number, minus taps that are still waiting to be sent
    if (coinsNow != null) W.wallet = { ...W.wallet, coins: Math.max(0, coinsNow - waitingCost()) };
    if (status !== "ok" && !sent) return toast(statusMsg(status));
    if (sent < q.qty) toast(t("w_noCoins"));
    if (!sent) return;
    if (currentRoom && typeof addSystem === "function") giftLine(profile?.name || "", g.id, g.emoji, sent, toName, note);
    // 👑 my level comes from coins I gave: did these gifts take me to a new level?
    if (profile) {
      const before = coinLevel(profile.gift_coins || 0);
      profile.gift_coins = (profile.gift_coins || 0) + g.price * sent;
      const after = coinLevel(profile.gift_coins);
      window.refreshLevel?.(me.id, profile.gift_coins);   // my level badge + level bar move at once
      if (after > before && currentRoom && typeof lk !== "undefined" && lk) {
        window.LevelFX?.levelup(profile.name || "", after);
        if (typeof addSystem === "function") addSystem(t("lx_sys", { name: profile.name || "", lv: after }));
        try { lk.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ type: "levelup", lv: after, coins: profile.gift_coins })), { reliable: true, topic: "lv" }); } catch {}
      }
    }
    const nk = to + "|" + Math.floor(Date.now() / 60000);
    if (!notified.has(nk)) { notified.add(nk); window.Push?.notify("gift", { target: to }); } // 🔔 once a minute, not 100 times
    if (!currentRoom) toast(t("w_sent"));
  } catch (err) { console.error(err); toast(t("error") + (err?.message || err)); loadWallet().then(paintCoins); }
}

/* 🎁 the gift's line in the live's comments (live-look.js draws it; the plain text is for older pieces that only read text) */
function giftLine(from, gift, emoji, qty, to, note) {
  const img = W.catalog.find((x) => x.id === gift)?.image_url || "";
  addSystem(`🪙 ${from || ""} ${emoji}${qty > 1 ? " ×" + qty : ""} → ${to || ""}${note ? ` · 💌 “${note}”` : ""}`, { from: from || "", emoji, img, qty, to: to || "", note: note || "" });
}
/* everyone in the room sees a paid gift (it comes from the server, so it can't be faked) */
/* Each phone listens only to: gifts in the live it is in + gifts sent to me.
   (Before, every phone heard every gift in the whole app — a big gift storm slowed everyone down.) */
let giftSub = null, roomSub = null, roomSubId = null;
const seenGift = new Set();
// ⚡ gifts already shown from the sender's live message: "sender|gift" → [{ n, at }]. When the server's copy
// arrives (with the real count), only the part not shown yet is played, so nothing plays twice.
const peerShown = new Map(), peerRate = new Map(), PEER_MAX = 1000;
window.PeerGift = (p, msg) => {
  const g = W.catalog.find((x) => x.id === msg.g); if (!g || !p?.identity || p.identity === me?.id) return;
  if (!currentRoom) return;
  // 🔒 this message comes from the sender's phone, not from the server. So only small gifts show at once, and at most
  // 12 a second from one person; a big gift shows when the server says it was really paid (about 1–2 s later)
  if (g.price >= PEER_MAX) return;
  const at = Date.now(), r = peerRate.get(p.identity);
  if (r && at - r.at < 1000) { if (++r.n > 12) return; } else peerRate.set(p.identity, { at, n: 1 });
  const key = p.identity + "|" + g.id, now = at;
  const list = (peerShown.get(key) || []).filter((x) => now - x.at < 20000); list.push({ n: 1, at: now }); peerShown.set(key, list);
  window.GiftFX?.play(g.id, typeof pName === "function" ? pName(p) : p.name || "", typeof msg.to === "string" ? msg.to.slice(0, 60) : "", p.identity, { qty: 1, price: g.price });
};
function takeShown(key, qty) {
  const now = Date.now(), list = (peerShown.get(key) || []).filter((x) => now - x.at < 20000);
  let left = qty; while (left > 0 && list.length) { list.shift(); left--; }
  if (list.length) peerShown.set(key, list); else peerShown.delete(key);
  return left;   // how many of these were NOT shown yet
}
function onGiftRow(payload) {
  const row = payload.new; if (!row || seenGift.has(row.id)) return;
  seenGift.add(row.id); if (seenGift.size > 500) seenGift.delete(seenGift.values().next().value);
  const qty = Math.max(1, Number(row.qty) || 1), unit = Math.round((Number(row.price) || 0) / qty);
  const notShown = row.from_id && row.from_id !== me.id ? takeShown(row.from_id + "|" + row.gift_id, qty) : qty;
  const emoji = window.GiftFX?.emoji(row.gift_id) || "🎁";
  {
      if (row.room_id && currentRoom && row.room_id === currentRoom.id) window.TopGifters?.soon(row); // 👑 top gifters strip
      if (row.room_id && currentRoom && row.room_id === currentRoom.id && row.from_id !== me.id) {
        if (notShown > 0) window.GiftFX?.play(row.gift_id, row.from_name, row.to_name, row.from_id, { qty: notShown, price: unit });
        if (typeof addSystem === "function") giftLine(row.from_name, row.gift_id, emoji, qty, row.to_name, row.note);
        // in a battle, premium gifts count too (1 point per 10 coins)
        try {
          if (typeof amHost === "function" && amHost() && typeof hostBattle !== "undefined" && hostBattle && !hostBattle.done) {
            const pts = Math.max(1, Math.round(row.price / 10));
            if (row.to_id === hostBattle.a) hostBattle.sa += pts; else if (row.to_id === hostBattle.b) hostBattle.sb += pts;
          }
        } catch {}
      }
      if (row.to_id === me.id) {
        // a gift for me from outside my current room (e.g. from my profile): I still see the animation
        const shownInRoom = row.room_id && currentRoom && row.room_id === currentRoom.id;
        if (!shownInRoom && row.from_id !== me.id && notShown > 0) window.GiftFX?.play(row.gift_id, row.from_name, row.to_name, row.from_id, { qty, price: unit });
        // 💵 what it brought me is not said now: live-host.js shows it once, when the live is over.
        // A gift from outside the live I'm in (my profile, a chat): who sent which gift, without the money
        if (row.room_id) window.LiveHost?.gift(row);
        if (!shownInRoom) toast(`${row.from_name || ""} ${emoji}${qty > 1 ? " ×" + qty : ""}${row.note ? ` · 💌 “${row.note}”` : ""}`);
        clearTimeout(onGiftRow._w); onGiftRow._w = setTimeout(loadWallet, 1500);   // once after a burst, not 100 times
      }
  }
}
function subscribePaidGifts() {
  if (giftSub || !sb || !me) return;
  giftSub = sb.channel("gifts-to-me")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "gift_sends", filter: `to_id=eq.${me.id}` }, onGiftRow)
    .subscribe();
}
// the live I'm in: listen to its gifts only while I'm there
function syncRoomGifts() {
  const id = (typeof currentRoom !== "undefined" && currentRoom?.id) || null;
  if (id === roomSubId) return;
  if (roomSub) { try { sb.removeChannel(roomSub); } catch {} roomSub = null; }
  roomSubId = id;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return;
  roomSub = sb.channel("gifts-room-" + id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "gift_sends", filter: `room_id=eq.${id}` }, onGiftRow)
    .subscribe();
}
// start once the app has signed in
const wWait = setInterval(() => { if (typeof sb !== "undefined" && sb && typeof me !== "undefined" && me) { clearInterval(wWait); subscribePaidGifts(); setInterval(syncRoomGifts, 1000);
  loadCatalog().catch(() => {}); // learn the admin's video gifts right away, so they play when someone sends one
} }, 1000);

/* =====================================================================
   💰 Wallet screen
   ===================================================================== */
let walletTurn = 0;
const walletRows = () => Promise.all([
  sb.from("wallet_tx").select("kind,coins,diamonds,ref,created_at").order("created_at", { ascending: false }).limit(30),
  sb.from("withdrawals").select("*").order("created_at", { ascending: false }).limit(10),
  sb.from("wallet_settings").select("min_withdraw_usd").eq("id", 1).maybeSingle(),
]);
// (called quietly a few seconds after the app opens: even the first opening of the wallet does not have to wait)
async function walletWarm() {
  window.AppleIAP?.warm?.();   // 🍎 the coin packs are asked from Apple before the page is opened (iPhone app only)
  if (!W.wallet && !Keep.get("wallet", 60)) loadWallet().catch(() => {});
  if (!Keep.get("mypid", 60)) sb.rpc("public_id_of", { p_user: me.id }).then(({ data }) => { if (data) Keep.set("mypid", String(data)); }, () => {});
  if (Keep.get("walletpage", 60)) return;
  const [tx, wd, st] = await walletRows();
  if (!tx.error && !wd.error) Keep.set("walletpage", [{ data: tx.data }, { data: wd.data }, { data: st?.data }]);
}
async function openWallet() {
  // ⚡ the page as it was last time is there at once; the server's answer takes its place only when something is different
  const turn = ++walletTurn, last = Keep.get("walletpage", 60), bal = W.wallet || Keep.get("wallet", 60), sig = (w, a) => JSON.stringify([w, a]);
  let shown = "";
  if (last && bal) { W.wallet = bal; shown = sig(bal, last); drawWallet(...last); }
  else if (!W.wallet && !walletHost()) openSheet(`<h1>💰 ${esc(t("w_wallet"))}</h1><div class="empty">…</div>`); // show something right away
  const [w0, [tx, wd, st]] = await Promise.all([loadWallet(), walletRows()]); // everything at once, not one after another
  if (turn !== walletTurn) return;   // opened again meanwhile
  // 💰 the balance could not be loaded: never show "0 coins" (people would think their money is gone)
  if (!W.wallet && W.err) {
    const html = `<h1>💰 ${esc(t("w_wallet"))}</h1><div class="w-fail"></div>`, h = walletHost(); if (h) h.innerHTML = html; else openSheet(html);
    return showNetFail(document.querySelector(".w-fail"), W.err, openWallet);
  }
  if (shown && (!w0 || tx.error || wd.error)) return;   // 📶 no answer: the page from before stays
  const now = [{ data: tx.data }, { data: wd.data }, { data: st?.data }];
  if (w0 && !tx.error && !wd.error) Keep.set("walletpage", now);
  if (shown === sig(W.wallet, now)) return;
  if (shown) {
    const page = document.querySelector(".w-bal")?.parentElement; if (!page?.isConnected || page.closest("[hidden]")) return;   // closed meanwhile
    const f = document.activeElement;
    if ((f && /^(INPUT|SELECT)$/.test(f.tagName) && page.contains(f)) || page.querySelector(".w-idup .done") || [...page.querySelectorAll("#w-conv,#w-amt,#w-acc")].some((i) => i.value)) return;   // somebody is typing: nothing moves under the fingers
  }
  drawWallet(...now);
}
// the shop, when it is open at its coins or withdraw part: the wallet is drawn right in it
const walletHost = () => document.querySelector('#lt-shop[data-tab="coins"] > .sh-body, #lt-shop[data-tab="cash"] > .sh-body');
function drawWallet(tx, wd, st) {
  // (already on the screen: only its content changes, the page stays where it is)
  const at = walletHost() || document.querySelector(".w-bal")?.parentElement, put = (html) => { if (at?.isConnected && !at.closest("[hidden]")) at.innerHTML = html; else openSheet(html); };
  const w = W.wallet || { coins: 0, diamonds: 0, held: 0, withdrawable: 0, usd_per_1000: 0.99, withdraw_fee: 0.03, min_withdraw: 5000, hold_days: 0, payout_methods: ["fib", "zaincash", "fastpay"] };
  const fee = Number(w.withdraw_fee) * 100;
  const minUsd = Number(st?.data?.min_withdraw_usd ?? 100);
  const readyUsd = toUsd(w.withdrawable), allUsd = toUsd(w.diamonds);
  const idReq = (wd.data || []).find((r) => r.status === "id_needed");   // 🪪 the admin asked me for an ID
  const day = (s) => new Date(s).toLocaleDateString(uiLang, { day: "numeric", month: "short" });
  put(`<h1>💰 ${esc(t("w_wallet"))}</h1>
    <div class="w-bal">
      <div class="c" data-ws="coins"><span>🪙 ${esc(t("w_coins"))}</span><b>${fmtN(w.coins)}</b></div>
      <div class="d" data-ws="cash"><span>💵 ${esc(t("w_earn"))}</span><b>${fmtUsd(allUsd)}</b>
        <div class="w-sub">${esc(t("w_ready"))}: ${fmtUsd(readyUsd)}</div>
        <div class="w-bar"><i style="width:${Math.min(100, minUsd ? readyUsd / minUsd * 100 : 100)}%"></i></div>
        <div class="w-sub">${readyUsd >= minUsd ? esc(t("w_canNow")) : esc(t("w_toMin", { usd: fmtUsd(minUsd - readyUsd), min: fmtUsd(minUsd) }))}</div></div>
    </div>
    ${idReq ? `<div class="w-idbox" data-ws="cash"><b>${esc(t("w_idT"))}</b>
      <div class="muted small" style="margin-top:4px">${esc(t("w_idS", { usd: fmtUsd(idReq.usd_net) }))}</div>
      ${idReq.note ? `<div class="small" style="margin-top:6px">💬 ${esc(idReq.note)}</div>` : ""}
      <div class="w-idup">
        <label><input type="file" accept="image/*" data-idk="front"><b>🪪</b>${esc(t("w_idFront"))}</label>
        <label><input type="file" accept="image/*" data-idk="back"><b>🔁</b>${esc(t("w_idBack"))}</label>
        <label><input type="file" accept="image/*" capture="user" data-idk="selfie"><b>🤳</b>${esc(t("w_idSelfie"))}</label>
      </div>
      <button type="button" class="btn block" id="w-idsend">${esc(t("w_idSend"))}</button></div>` : ""}
    ${window.AppleIAP?.available() ? `<div id="iap-box" data-ws="coins"></div>` : ""}
    <div class="w-id" data-ws="coins"><span>🪪</span><code id="w-pid">${esc(Keep.get("mypid", 60) || "…")}</code><button type="button" class="btn sm" id="w-copy">📋 ${esc(t("w_copyId"))}</button></div>
    ${window.Support ? `<button type="button" class="w-sup" id="w-sup" data-ws="coins"><i>🎧</i><span><b>${esc(t("sp_row"))}</b><small>${esc(t("sp_chat"))}</small></span><em class="sp-dot pf-sup-dot" hidden></em><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>` : ""}
    ${window.PeopleSearch ? `<button type="button" class="btn ghost block" id="w-nice" style="margin:-4px 0 12px">💎 ${esc(t("ps_niceTitle"))}</button>` : ""}

    <div class="card" data-ws="cash">
      <div class="group-title" style="margin:0 0 8px">🔄 ${esc(t("w_toCoins"))}</div>
      <div class="w-row"><input id="w-conv" type="number" min="0.01" step="0.01" max="${allUsd}" inputmode="decimal" placeholder="$ ${allUsd.toFixed(2)}">
        <button type="button" class="btn sm" id="w-conv-go">${esc(t("w_convertBtn"))}</button></div>
      <div class="w-calc" id="w-conv-calc"></div>
    </div>

    <div class="card" data-ws="cash">
      <div class="group-title" style="margin:0 0 8px">💵 ${esc(t("w_withdraw"))}</div>
      <label class="lbl" for="w-amt">${esc(t("w_amountUsd"))} · ${esc(t("w_minUsd", { n: fmtUsd(minUsd) }))}</label>
      <div class="w-row"><input id="w-amt" type="number" min="${minUsd}" step="0.01" max="${readyUsd}" inputmode="decimal" placeholder="$ ${readyUsd.toFixed(2)}">
        <button type="button" class="btn sm ghost" id="w-all" style="flex:0 0 auto;min-width:0">${esc(t("w_all"))}</button></div>
      <div class="w-calc" id="w-calc"></div>
      <label class="lbl" for="w-method">${esc(t("w_method"))}</label>
      <select id="w-method">${(w.payout_methods || []).map((m) => `<option value="${esc(m)}">${esc(t("w_m_" + m))}</option>`).join("")}</select>
      <label class="lbl" for="w-acc">${esc(t("w_account"))}</label>
      <input id="w-acc" inputmode="tel" autocomplete="off" dir="ltr" placeholder="07xx xxx xxxx">
      <button type="button" class="btn block" id="w-req" style="margin-top:12px">${esc(t("w_request"))}</button>
      ${Number(w.hold_days) > 0 ? `<div class="muted small" style="margin-top:8px">⏳ ${esc(t("w_holdNote", { n: w.hold_days }))}</div>` : ""}
    </div>

    <div class="group-title" data-ws="cash">🧾 ${esc(t("w_myRequests"))}</div>
    <div class="w-list" data-ws="cash">${(wd.data || []).map((r) => `<div class="w-item"><span>${day(r.created_at)} · ${esc(t("w_m_" + r.method))}${r.note ? " · " + esc(r.note) : ""}</span>
      <span class="amt">$${Number(r.usd_net).toFixed(2)} <span class="w-st ${esc(r.status)}">${esc(t("w_" + r.status))}</span></span></div>`).join("") || `<div class="muted small">${esc(t("w_empty"))}</div>`}</div>

    <div class="group-title" data-ws="coins">📜 ${esc(t("w_history"))}</div>
    <div class="w-list" data-ws="coins">${(tx.data || []).map((r) => {
      const parts = [];
      if (Number(r.coins)) parts.push(`<span class="${r.coins > 0 ? "plus" : "minus"}">${r.coins > 0 ? "+" : ""}${fmtN(r.coins)} 🪙</span>`);
      if (Number(r.diamonds)) parts.push(`<span class="${r.diamonds > 0 ? "plus" : "minus"}">${r.diamonds > 0 ? "+" : "−"}${dUsd(Math.abs(r.diamonds))}</span>`);   // 💵 shown as money
      return `<div class="w-item"><span dir="auto">${day(r.created_at)} · ${esc(t("w_tx_" + r.kind))}${r.ref ? " · " + esc(r.ref) : ""}</span><span class="amt">${parts.join(" ")}</span></div>`;
    }).join("") || `<div class="muted small">${esc(t("w_empty"))}</div>`}</div>`);

  // 🪪 only the short ID (the one you give to an agent for coins)
  let pid = Keep.get("mypid", 60);
  sb.rpc("public_id_of", { p_user: me.id }).then(({ data, error }) => { if (error && pid) return; pid = data ? String(data) : null; if (pid) Keep.set("mypid", pid); const c = $("#w-pid"); if (c) c.textContent = pid || "—"; }, () => {});
  $("#w-copy").addEventListener("click", async () => { if (!pid) return; try { await navigator.clipboard.writeText(pid); toast(t("copied")); } catch { prompt(t("w_yourId"), pid); } });
  // 🎧 help about coins: only the support chat. Never a price or a way to pay here (the rules of Google Play and the App Store).
  $("#w-sup")?.addEventListener("click", () => window.Support.open());
  if ($("#w-sup")) try { window.Support.refreshDot(); } catch {}
  $("#w-nice")?.addEventListener("click", () => window.PeopleSearch.openNiceIds());
  window.AppleIAP?.available() && window.AppleIAP.fill(); // 🍎 coin packs (iPhone app only)
  // $ typed → diamonds for the server. "All" sends every diamond, so nothing small is left behind.
  let useAll = false;
  const dOf = (usdVal, max) => Math.min(Number(max), Math.ceil(Number(usdVal) / dRate() - 1e-6));
  const wantD = () => useAll ? Number(w.withdrawable) : dOf(Number($("#w-amt").value) || 0, w.withdrawable);
  const calc = () => {
    const d = wantD();
    const gross = Math.round(d / 1000 * Number(w.usd_per_1000) * 100) / 100, net = gross - Math.round(gross * Number(w.withdraw_fee) * 100) / 100;
    $("#w-calc").textContent = d ? t("w_youGet", { usd: Math.max(0, net).toFixed(2), fee: fee.toFixed(fee % 1 ? 1 : 0) }) : "";
  };
  $("#w-amt").addEventListener("input", () => { useAll = false; calc(); });
  $("#w-all").addEventListener("click", () => { useAll = true; $("#w-amt").value = readyUsd.toFixed(2); calc(); });
  $("#w-conv").addEventListener("input", () => { const d = dOf(Number($("#w-conv").value) || 0, w.diamonds); $("#w-conv-calc").textContent = d > 0 ? t("w_coinsOut", { n: fmtN(d) }) : ""; });

  // 🪪 the 3 ID photos: made smaller on the phone (max 1600 px, JPEG), then into the private box
  const idFiles = {};
  document.querySelectorAll(".w-idup [data-idk]").forEach((inp) => inp.addEventListener("change", () => {
    const f = inp.files?.[0]; if (!f) return;
    idFiles[inp.dataset.idk] = f;
    const lab = inp.closest("label"); lab.classList.add("done");
    const im = document.createElement("img"); im.src = URL.createObjectURL(f); im.alt = "";
    const old = lab.querySelector("img");
    if (old) { URL.revokeObjectURL(old.src); old.replaceWith(im); } else lab.querySelector("b")?.replaceWith(im);
  }));
  const shrink = (file) => new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob((b) => b ? res(b) : rej(new Error("photo")), "image/jpeg", 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("photo")); };
    img.src = url;
  });
  $("#w-idsend")?.addEventListener("click", async (e) => {
    const kinds = ["front", "back", "selfie"];
    if (!kinds.every((k) => idFiles[k])) return toast(t("w_idAdd3"));
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = t("w_idUp");
    try {
      const paths = [];
      for (const k of kinds) {
        const blob = await shrink(idFiles[k]);
        const path = `${me.id}/${idReq.id}/${k}-${Date.now()}.jpg`;
        const up = await sb.storage.from("id-docs").upload(path, blob, { contentType: "image/jpeg", upsert: false });
        if (up.error) throw up.error;
        paths.push(path);
      }
      const { data, error } = await sb.rpc("submit_id_docs", { p_id: idReq.id, p_paths: paths });
      if (error) throw error;
      if (data !== "ok") throw new Error(data === "not_needed" ? t("w_e_not_needed") : data);
      toast(t("w_idSent")); openWallet();
    } catch (err) { btn.disabled = false; btn.textContent = t("w_idSend"); toast(t("error") + (err?.message || err)); }
  });

  $("#w-conv-go").addEventListener("click", async (e) => {
    const n = dOf(Number($("#w-conv").value) || 0, w.diamonds); if (n < 1) return;
    e.target.disabled = true;
    const { data, error } = await sb.rpc("convert_diamonds", { p_amount: n });
    const r = Array.isArray(data) ? data[0] : null;
    if (error || r?.o_status !== "ok") { e.target.disabled = false; return toast(error ? t("error") + error.message : statusMsg(r?.o_status)); }
    toast(t("w_converted", { n: fmtN(n) })); openWallet();
  });
  $("#w-req").addEventListener("click", async (e) => {
    const n = wantD();
    if (!n || Math.round(n / 1000 * Number(w.usd_per_1000) * 100) / 100 < minUsd) return toast(t("w_e_below_min") + " " + t("w_minUsd", { n: fmtUsd(minUsd) }));
    e.target.disabled = true;
    const { data, error } = await sb.rpc("request_withdrawal", { p_amount: n, p_method: $("#w-method").value, p_account: $("#w-acc").value });
    const r = Array.isArray(data) ? data[0] : null;
    if (error || r?.o_status !== "ok") { e.target.disabled = false; return toast(error ? t("error") + error.message : statusMsg(r?.o_status)); }
    toast(t("w_requested")); openWallet();
  });
}
