/* 🔐 Sign in first — nobody enters without a real account.
   🌍 "Golden world" page: a slowly turning golden globe, greetings fly from city to city.
   Ways in: ✉️ email + 6-digit code · 🔑 email + password · 🍏 Apple (iPhone app) · G Google (website, Android, iPhone).
   Password: a new person may choose one after the code ("Not now" is fine). Forgotten → a code to the email, then a new one.
   A new person then picks a photo + name and gives their date of birth (18+ only, checked by the server: update-44).
   People who already have an account go straight in: they never see the registration form.
   Supabase setup (once): Email provider ON, email templates show {{ .Token }}, custom SMTP (Resend);
   Google provider ON (+ set GOOGLE_ON below to true); URL Configuration → Redirect URLs has the site address. */
(() => {
  const GOOGLE_ON = true;    // Google is set up (Google Cloud project "Learn Together" + Supabase → Providers → Google)
  const PW_MIN = 8;

  const W = {
    en: { ap_tag: "Learn languages by talking", ap_apple: "Continue with Apple", ap_google: "Continue with Google", ap_email: "Continue with email",ap_by: "Sign in", ap_byCode: "with a code", ap_byPw: "with a password",
      ap_terms: "By continuing you accept the", ap_termsL: "Terms & Privacy",
      ap_emT: "Enter your email", ap_emS: "We'll send you a 6-digit code.", ap_pwT: "Sign in with password", ap_pwS: "Enter your email and password.", ap_emL: "Email", ap_pwL: "Password",
      ap_send: "Send code", ap_signin: "Sign in", ap_forgot: "I forgot my password", ap_showPw: "Show password",
      ap_emBad: "That email doesn't look right. Example: you@gmail.com", ap_sent: "✉️ Code sent", ap_codeT: "Enter the code", ap_codeS: "We sent a 6-digit code to", ap_code6: "6-digit code", ap_change: "Change",
      ap_resend: "Send code again", ap_resendIn: "Send again ({n})", ap_spam: "No code? Look in your Spam folder.", ap_codeBad: "That code is wrong or expired. Try again.",
      ap_wait: "Too many tries. Please wait a minute and try again.", ap_pwNeed: "Please enter your password.", ap_pwBad: "Wrong email or password. If you don't have a password yet, tap “I forgot my password”.",
      ap_pwShort: "The password needs at least 8 characters.", ap_pwEasy: "This password is too easy. Please choose another one.",
      ap_newT: "Choose a password", ap_newT2: "Choose a new password", ap_newS: "Next time you can also sign in with it. At least 8 characters.", ap_savePw: "Save password", ap_later: "Not now", ap_pwSaved: "✅ Password saved",
      ap_in: "Welcome", ap_me: "Tell us about you", ap_via: "Signed in with {how}", ap_dob: "Date of birth", ap_dobDay: "Day", ap_dobMonth: "Month", ap_dobYear: "Year",
      ap_dobNeed: "Please choose your date of birth.", ap_under18: "Sorry, Learn Together is only for people 18 or older.", ap_start: "Get started", ap_fail: "Something went wrong: ",
      ageConfirm: "I am 18 or older and I accept the", ageRequired: "Please confirm you are 18 or older.",
      ap_blocked: "🚫 Account blocked. This account was deleted and can't be used again." },
    ckb: { ap_tag: "فێربوونی زمان بە قسەکردن", ap_apple: "بەردەوامبە بە Apple", ap_google: "بەردەوامبە بە Google", ap_email: "بەردەوامبە بە ئیمەیڵ",ap_by: "چوونەژوورەوە", ap_byCode: "بە کۆد", ap_byPw: "بە پاسۆرد",
      ap_terms: "بە بەردەوامبوون، ڕازیت بە", ap_termsL: "مەرج و تایبەتمەندی",
      ap_emT: "ئیمەیڵەکەت بنووسە", ap_emS: "کۆدێکی ٦ ژمارەییت بۆ دەنێرین.", ap_pwT: "بە پاسۆرد بچۆ ژوورەوە", ap_pwS: "ئیمەیڵ و پاسۆردەکەت بنووسە.", ap_emL: "ئیمەیڵ", ap_pwL: "پاسۆرد",
      ap_send: "ناردنی کۆد", ap_signin: "چوونەژوورەوە", ap_forgot: "پاسۆردم لەبیرچووە", ap_showPw: "پیشاندانی پاسۆرد",
      ap_emBad: "ئیمەیڵەکە دروست نییە. بۆ نموونە: you@gmail.com", ap_sent: "✉️ کۆدەکە نێردرا", ap_codeT: "کۆدەکە بنووسە", ap_codeS: "کۆدێکی ٦ ژمارەییمان نارد بۆ", ap_code6: "کۆدی ٦ ژمارەیی", ap_change: "گۆڕین",
      ap_resend: "ناردنەوەی کۆد", ap_resendIn: "ناردنەوە ({n})", ap_spam: "کۆدەکەت نەگەیشت؟ سەیری بەشی Spam بکە.", ap_codeBad: "کۆدەکە هەڵەیە یان کاتی بەسەرچووە. دووبارە هەوڵ بدەرەوە.",
      ap_wait: "هەوڵی زۆرت دا. تکایە یەک خولەک چاوەڕێ بکە و دووبارە هەوڵ بدەرەوە.", ap_pwNeed: "تکایە پاسۆردەکەت بنووسە.", ap_pwBad: "ئیمەیڵ یان پاسۆردەکە هەڵەیە. ئەگەر هێشتا پاسۆردت نییە، «پاسۆردم لەبیرچووە» دابگرە.",
      ap_pwShort: "پاسۆرد دەبێت لانیکەم ٨ پیت یان ژمارە بێت.", ap_pwEasy: "ئەم پاسۆردە زۆر ئاسانە. تکایە یەکێکی تر هەڵبژێرە.",
      ap_newT: "پاسۆردێک دابنێ", ap_newT2: "پاسۆردی نوێ دابنێ", ap_newS: "جاری داهاتوو بە پاسۆردیش دەچیتە ژوورەوە. لانیکەم ٨ پیت یان ژمارە.", ap_savePw: "هەڵگرتنی پاسۆرد", ap_later: "جارێ نا", ap_pwSaved: "✅ پاسۆردەکە هەڵگیرا",
      ap_in: "بەخێربێیت", ap_me: "خۆت بناسێنە", ap_via: "چوویتە ژوورەوە بە {how}", ap_dob: "ڕۆژی لەدایکبوون", ap_dobDay: "ڕۆژ", ap_dobMonth: "مانگ", ap_dobYear: "ساڵ",
      ap_dobNeed: "تکایە ڕۆژی لەدایکبوونت هەڵبژێرە.", ap_under18: "ببورە، Learn Together تەنها بۆ کەسانی ١٨ ساڵ و سەرووترە.", ap_start: "دەستپێکردن", ap_fail: "هەڵەیەک ڕوویدا: ",
      ageConfirm: "تەمەنم ١٨ ساڵ یان زیاترە و ڕازیم بە", ageRequired: "تکایە دڵنیای بکەرەوە کە تەمەنت ١٨ ساڵ یان زیاترە.",
      ap_blocked: "🚫 ئەکاونت بلۆک کراوە. ئەم ئەکاونتە سڕاوەتەوە و ناتوانرێت دووبارە بەکاربهێنرێتەوە." },
    ar: { ap_tag: "تعلّم اللغات بالمحادثة", ap_apple: "المتابعة باستخدام Apple", ap_google: "المتابعة باستخدام Google", ap_email: "المتابعة بالبريد الإلكتروني",ap_by: "تسجيل الدخول", ap_byCode: "برمز", ap_byPw: "بكلمة مرور",
      ap_terms: "بالمتابعة توافق على", ap_termsL: "الشروط والخصوصية",
      ap_emT: "أدخل بريدك الإلكتروني", ap_emS: "سنرسل لك رمزاً من 6 أرقام.", ap_pwT: "الدخول بكلمة المرور", ap_pwS: "أدخل بريدك وكلمة المرور.", ap_emL: "البريد الإلكتروني", ap_pwL: "كلمة المرور",
      ap_send: "إرسال الرمز", ap_signin: "تسجيل الدخول", ap_forgot: "نسيت كلمة المرور", ap_showPw: "إظهار كلمة المرور",
      ap_emBad: "البريد غير صحيح. مثال: you@gmail.com", ap_sent: "✉️ أُرسل الرمز", ap_codeT: "أدخل الرمز", ap_codeS: "أرسلنا رمزاً من 6 أرقام إلى", ap_code6: "رمز من 6 أرقام", ap_change: "تغيير",
      ap_resend: "إعادة إرسال الرمز", ap_resendIn: "إعادة الإرسال ({n})", ap_spam: "لم يصل الرمز؟ تحقق من مجلد Spam.", ap_codeBad: "الرمز خاطئ أو منتهي. حاول مجدداً.",
      ap_wait: "محاولات كثيرة. انتظر دقيقة ثم حاول مجدداً.", ap_pwNeed: "يرجى إدخال كلمة المرور.", ap_pwBad: "البريد أو كلمة المرور غير صحيحة. إن لم تكن لديك كلمة مرور بعد، اضغط «نسيت كلمة المرور».",
      ap_pwShort: "يجب أن تكون كلمة المرور 8 أحرف على الأقل.", ap_pwEasy: "كلمة المرور سهلة جداً. اختر غيرها.",
      ap_newT: "اختر كلمة مرور", ap_newT2: "اختر كلمة مرور جديدة", ap_newS: "في المرة القادمة يمكنك الدخول بها أيضاً. 8 أحرف على الأقل.", ap_savePw: "حفظ كلمة المرور", ap_later: "ليس الآن", ap_pwSaved: "✅ حُفظت كلمة المرور",
      ap_in: "أهلاً بك", ap_me: "عرّفنا بنفسك", ap_via: "سجّلت الدخول عبر {how}", ap_dob: "تاريخ الميلاد", ap_dobDay: "اليوم", ap_dobMonth: "الشهر", ap_dobYear: "السنة",
      ap_dobNeed: "يرجى اختيار تاريخ ميلادك.", ap_under18: "عذراً، Learn Together للأشخاص بعمر 18 سنة فأكثر فقط.", ap_start: "ابدأ", ap_fail: "حدث خطأ: ",
      ageConfirm: "عمري 18 سنة أو أكثر وأوافق على", ageRequired: "يرجى تأكيد أن عمرك 18 سنة أو أكثر.",
      ap_blocked: "🚫 الحساب محظور. هذا الحساب حُذف ولا يمكن استخدامه مجدداً." },
    tr: { ap_tag: "Konuşarak dil öğren", ap_apple: "Apple ile devam et", ap_google: "Google ile devam et", ap_email: "E-posta ile devam et",ap_by: "Giriş", ap_byCode: "kodla", ap_byPw: "şifreyle",
      ap_terms: "Devam ederek kabul edersin:", ap_termsL: "Şartlar ve Gizlilik",
      ap_emT: "E-postanı yaz", ap_emS: "Sana 6 haneli bir kod göndereceğiz.", ap_pwT: "Şifreyle giriş yap", ap_pwS: "E-postanı ve şifreni yaz.", ap_emL: "E-posta", ap_pwL: "Şifre",
      ap_send: "Kod gönder", ap_signin: "Giriş yap", ap_forgot: "Şifremi unuttum", ap_showPw: "Şifreyi göster",
      ap_emBad: "Bu e-posta doğru görünmüyor. Örnek: you@gmail.com", ap_sent: "✉️ Kod gönderildi", ap_codeT: "Kodu yaz", ap_codeS: "6 haneli kodu şu adrese gönderdik:", ap_code6: "6 haneli kod", ap_change: "Değiştir",
      ap_resend: "Kodu tekrar gönder", ap_resendIn: "Tekrar gönder ({n})", ap_spam: "Kod gelmedi mi? Spam klasörüne bak.", ap_codeBad: "Kod yanlış ya da süresi dolmuş. Tekrar dene.",
      ap_wait: "Çok fazla deneme. Bir dakika bekleyip tekrar dene.", ap_pwNeed: "Lütfen şifreni yaz.", ap_pwBad: "E-posta ya da şifre yanlış. Henüz şifren yoksa “Şifremi unuttum”a dokun.",
      ap_pwShort: "Şifre en az 8 karakter olmalı.", ap_pwEasy: "Bu şifre çok kolay. Lütfen başka bir tane seç.",
      ap_newT: "Bir şifre belirle", ap_newT2: "Yeni bir şifre belirle", ap_newS: "Bir dahaki sefere şifreyle de girebilirsin. En az 8 karakter.", ap_savePw: "Şifreyi kaydet", ap_later: "Şimdi değil", ap_pwSaved: "✅ Şifre kaydedildi",
      ap_in: "Hoş geldin", ap_me: "Kendini tanıt", ap_via: "{how} ile giriş yapıldı", ap_dob: "Doğum tarihi", ap_dobDay: "Gün", ap_dobMonth: "Ay", ap_dobYear: "Yıl",
      ap_dobNeed: "Lütfen doğum tarihini seç.", ap_under18: "Üzgünüz, Learn Together yalnızca 18 yaş ve üzeri içindir.", ap_start: "Başla", ap_fail: "Bir sorun oluştu: ",
      ap_blocked: "🚫 Hesap engellendi. Bu hesap silindi ve bir daha kullanılamaz." },
    fa: { ap_tag: "یادگیری زبان با گفت‌وگو", ap_apple: "ادامه با Apple", ap_google: "ادامه با Google", ap_email: "ادامه با ایمیل",ap_by: "ورود", ap_byCode: "با کد", ap_byPw: "با رمز عبور",
      ap_terms: "با ادامه دادن می‌پذیرید:", ap_termsL: "شرایط و حریم خصوصی",
      ap_emT: "ایمیل خود را بنویسید", ap_emS: "یک کد ۶ رقمی برایتان می‌فرستیم.", ap_pwT: "ورود با رمز عبور", ap_pwS: "ایمیل و رمز عبور خود را بنویسید.", ap_emL: "ایمیل", ap_pwL: "رمز عبور",
      ap_send: "ارسال کد", ap_signin: "ورود", ap_forgot: "رمز عبورم را فراموش کرده‌ام", ap_showPw: "نمایش رمز عبور",
      ap_emBad: "ایمیل درست نیست. مثال: you@gmail.com", ap_sent: "✉️ کد ارسال شد", ap_codeT: "کد را بنویسید", ap_codeS: "کد ۶ رقمی را فرستادیم به", ap_code6: "کد ۶ رقمی", ap_change: "تغییر",
      ap_resend: "ارسال دوباره کد", ap_resendIn: "ارسال دوباره ({n})", ap_spam: "کد نرسید؟ پوشه Spam را ببینید.", ap_codeBad: "کد اشتباه است یا زمانش گذشته. دوباره امتحان کنید.",
      ap_wait: "تلاش‌ها زیاد بود. یک دقیقه صبر کنید و دوباره امتحان کنید.", ap_pwNeed: "لطفاً رمز عبور خود را بنویسید.", ap_pwBad: "ایمیل یا رمز عبور اشتباه است. اگر هنوز رمز عبور ندارید، «رمز عبورم را فراموش کرده‌ام» را بزنید.",
      ap_pwShort: "رمز عبور باید حداقل ۸ نویسه باشد.", ap_pwEasy: "این رمز عبور خیلی ساده است. یکی دیگر انتخاب کنید.",
      ap_newT: "یک رمز عبور بسازید", ap_newT2: "رمز عبور تازه بسازید", ap_newS: "دفعه بعد با رمز عبور هم وارد می‌شوید. حداقل ۸ نویسه.", ap_savePw: "ذخیره رمز عبور", ap_later: "فعلاً نه", ap_pwSaved: "✅ رمز عبور ذخیره شد",
      ap_in: "خوش آمدید", ap_me: "خودتان را معرفی کنید", ap_via: "ورود با {how}", ap_dob: "تاریخ تولد", ap_dobDay: "روز", ap_dobMonth: "ماه", ap_dobYear: "سال",
      ap_dobNeed: "لطفاً تاریخ تولد خود را انتخاب کنید.", ap_under18: "متأسفیم، Learn Together فقط برای افراد ۱۸ سال به بالا است.", ap_start: "شروع", ap_fail: "مشکلی پیش آمد: ",
      ap_blocked: "🚫 حساب مسدود است. این حساب حذف شده و دیگر قابل استفاده نیست." },
    de: { ap_tag: "Sprachen lernen durch Sprechen", ap_apple: "Mit Apple fortfahren", ap_google: "Mit Google fortfahren", ap_email: "Mit E-Mail fortfahren",ap_by: "Anmelden", ap_byCode: "mit Code", ap_byPw: "mit Passwort",
      ap_terms: "Wenn du fortfährst, akzeptierst du:", ap_termsL: "Bedingungen & Datenschutz",
      ap_emT: "Deine E-Mail", ap_emS: "Wir schicken dir einen 6-stelligen Code.", ap_pwT: "Mit Passwort anmelden", ap_pwS: "Gib deine E-Mail und dein Passwort ein.", ap_emL: "E-Mail", ap_pwL: "Passwort",
      ap_send: "Code senden", ap_signin: "Anmelden", ap_forgot: "Passwort vergessen", ap_showPw: "Passwort anzeigen",
      ap_emBad: "Diese E-Mail stimmt nicht. Beispiel: you@gmail.com", ap_sent: "✉️ Code gesendet", ap_codeT: "Code eingeben", ap_codeS: "Wir haben einen 6-stelligen Code gesendet an", ap_code6: "6-stelliger Code", ap_change: "Ändern",
      ap_resend: "Code erneut senden", ap_resendIn: "Erneut senden ({n})", ap_spam: "Kein Code? Schau im Spam-Ordner nach.", ap_codeBad: "Der Code ist falsch oder abgelaufen. Versuch es noch einmal.",
      ap_wait: "Zu viele Versuche. Warte eine Minute und versuch es noch einmal.", ap_pwNeed: "Bitte gib dein Passwort ein.", ap_pwBad: "E-Mail oder Passwort ist falsch. Noch kein Passwort? Tippe auf „Passwort vergessen“.",
      ap_pwShort: "Das Passwort braucht mindestens 8 Zeichen.", ap_pwEasy: "Dieses Passwort ist zu einfach. Bitte wähle ein anderes.",
      ap_newT: "Passwort wählen", ap_newT2: "Neues Passwort wählen", ap_newS: "Nächstes Mal kannst du dich auch damit anmelden. Mindestens 8 Zeichen.", ap_savePw: "Passwort speichern", ap_later: "Jetzt nicht", ap_pwSaved: "✅ Passwort gespeichert",
      ap_in: "Willkommen", ap_me: "Stell dich vor", ap_via: "Angemeldet mit {how}", ap_dob: "Geburtsdatum", ap_dobDay: "Tag", ap_dobMonth: "Monat", ap_dobYear: "Jahr",
      ap_dobNeed: "Bitte wähle dein Geburtsdatum.", ap_under18: "Learn Together ist leider erst ab 18 Jahren.", ap_start: "Los geht's", ap_fail: "Etwas ist schiefgelaufen: ",
      ap_blocked: "🚫 Konto gesperrt. Dieses Konto wurde gelöscht und kann nicht mehr benutzt werden." },
    fr: { ap_tag: "Apprends les langues en parlant", ap_apple: "Continuer avec Apple", ap_google: "Continuer avec Google", ap_email: "Continuer avec un e-mail",ap_by: "Se connecter", ap_byCode: "avec un code", ap_byPw: "mot de passe",
      ap_terms: "En continuant, tu acceptes :", ap_termsL: "Conditions et confidentialité",
      ap_emT: "Ton e-mail", ap_emS: "Nous t'envoyons un code à 6 chiffres.", ap_pwT: "Connexion par mot de passe", ap_pwS: "Écris ton e-mail et ton mot de passe.", ap_emL: "E-mail", ap_pwL: "Mot de passe",
      ap_send: "Envoyer le code", ap_signin: "Se connecter", ap_forgot: "Mot de passe oublié", ap_showPw: "Afficher le mot de passe",
      ap_emBad: "Cet e-mail n'est pas correct. Exemple : you@gmail.com", ap_sent: "✉️ Code envoyé", ap_codeT: "Entre le code", ap_codeS: "Nous avons envoyé un code à 6 chiffres à", ap_code6: "Code à 6 chiffres", ap_change: "Changer",
      ap_resend: "Renvoyer le code", ap_resendIn: "Renvoyer ({n})", ap_spam: "Pas de code ? Regarde dans tes spams.", ap_codeBad: "Le code est faux ou expiré. Réessaie.",
      ap_wait: "Trop d'essais. Attends une minute et réessaie.", ap_pwNeed: "Écris ton mot de passe.", ap_pwBad: "E-mail ou mot de passe incorrect. Pas encore de mot de passe ? Appuie sur « Mot de passe oublié ».",
      ap_pwShort: "Le mot de passe doit avoir au moins 8 caractères.", ap_pwEasy: "Ce mot de passe est trop simple. Choisis-en un autre.",
      ap_newT: "Choisis un mot de passe", ap_newT2: "Nouveau mot de passe", ap_newS: "La prochaine fois, il te servira aussi pour te connecter. Au moins 8 caractères.", ap_savePw: "Enregistrer", ap_later: "Plus tard", ap_pwSaved: "✅ Mot de passe enregistré",
      ap_in: "Bienvenue", ap_me: "Présente-toi", ap_via: "Connecté avec {how}", ap_dob: "Date de naissance", ap_dobDay: "Jour", ap_dobMonth: "Mois", ap_dobYear: "Année",
      ap_dobNeed: "Choisis ta date de naissance.", ap_under18: "Désolé, Learn Together est réservé aux personnes de 18 ans ou plus.", ap_start: "Commencer", ap_fail: "Un problème est survenu : ",
      ap_blocked: "🚫 Compte bloqué. Ce compte a été supprimé et ne peut plus être utilisé." },
    es: { ap_tag: "Aprende idiomas hablando", ap_apple: "Continuar con Apple", ap_google: "Continuar con Google", ap_email: "Continuar con correo",ap_by: "Entrar", ap_byCode: "con código", ap_byPw: "con contraseña",
      ap_terms: "Al continuar aceptas:", ap_termsL: "Términos y privacidad",
      ap_emT: "Escribe tu correo", ap_emS: "Te enviaremos un código de 6 dígitos.", ap_pwT: "Entrar con contraseña", ap_pwS: "Escribe tu correo y tu contraseña.", ap_emL: "Correo", ap_pwL: "Contraseña",
      ap_send: "Enviar código", ap_signin: "Entrar", ap_forgot: "Olvidé mi contraseña", ap_showPw: "Mostrar contraseña",
      ap_emBad: "Ese correo no es correcto. Ejemplo: you@gmail.com", ap_sent: "✉️ Código enviado", ap_codeT: "Escribe el código", ap_codeS: "Enviamos un código de 6 dígitos a", ap_code6: "Código de 6 dígitos", ap_change: "Cambiar",
      ap_resend: "Enviar otra vez", ap_resendIn: "Enviar otra vez ({n})", ap_spam: "¿No llegó? Mira en la carpeta de spam.", ap_codeBad: "El código es incorrecto o ha caducado. Inténtalo otra vez.",
      ap_wait: "Demasiados intentos. Espera un minuto e inténtalo otra vez.", ap_pwNeed: "Escribe tu contraseña.", ap_pwBad: "Correo o contraseña incorrectos. ¿Aún no tienes contraseña? Toca «Olvidé mi contraseña».",
      ap_pwShort: "La contraseña necesita al menos 8 caracteres.", ap_pwEasy: "Esa contraseña es demasiado fácil. Elige otra.",
      ap_newT: "Elige una contraseña", ap_newT2: "Elige una contraseña nueva", ap_newS: "La próxima vez también podrás entrar con ella. Al menos 8 caracteres.", ap_savePw: "Guardar contraseña", ap_later: "Ahora no", ap_pwSaved: "✅ Contraseña guardada",
      ap_in: "¡Hola!", ap_me: "Preséntate", ap_via: "Entraste con {how}", ap_dob: "Fecha de nacimiento", ap_dobDay: "Día", ap_dobMonth: "Mes", ap_dobYear: "Año",
      ap_dobNeed: "Elige tu fecha de nacimiento.", ap_under18: "Lo sentimos, Learn Together es solo para mayores de 18 años.", ap_start: "Empezar", ap_fail: "Algo salió mal: ",
      ap_blocked: "🚫 Cuenta bloqueada. Esta cuenta se eliminó y no se puede volver a usar." },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  // the 13+ line in other languages becomes 18+ too
  try { for (const l of Object.keys(I18N)) for (const k of ["ageConfirm", "ageRequired", "reasonUnderage"]) if (typeof I18N[l][k] === "string") I18N[l][k] = I18N[l][k].replace(/13|١٣|۱۳/g, (m) => (m === "13" ? "18" : m === "١٣" ? "١٨" : "۱۸")); } catch {}

  const showApple = () => !!window.AppleLogin?.available;
  const isNativeApp = (() => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } })();
  // website + phone apps (there Google opens in a secure Chrome / Safari page and comes back into the app)
  // an app build without the App + Browser plugins can't do that: no Google button there
  const hasPlugin = (name) => { const C = window.Capacitor; return !!(C?.PluginHeaders?.some((h) => h.name === name) || C?.Plugins?.[name]); };
  const showGoogle = () => GOOGLE_ON && (!isNativeApp || (hasPlugin("Browser") && hasPlugin("App")));
  const APP_RETURN = "com.learntogether.live://login-callback";   // also in Supabase → Authentication → URL Configuration → Redirect URLs
  const plug = (name) => { const C = window.Capacitor; return C?.Plugins?.[name] || (typeof C?.registerPlugin === "function" ? C.registerPlugin(name) : null); };
  // Google in the phone apps uses its own small client with PKCE: what comes back in the address is only a one-time code,
  // useless to any other app, because the secret half never leaves this app
  const G_KEY = "lt-google";
  let gClient = null;
  const google = () => gClient || (gClient = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY, { auth: { flowType: "pkce", storageKey: G_KEY, autoRefreshToken: false, detectSessionInUrl: false } }));
  let flow = false;   // a sign-in is being finished by this page: Supabase's own "signed in" event must not jump ahead of it
  let lastBack = "";
  if (isNativeApp && hasPlugin("App")) {
    // back from Google: com.learntogether.live://login-callback?code=… → sign in here
    try {
      plug("App")?.addListener("appUrlOpen", async ({ url } = {}) => {
        // 🔗 a shared link of learntogetherlive.com was tapped and the phone opened the app with it (app.js openAppLink).
        // Both kinds of address come through this one listener: the phone gives the address that opened the app only to the first one
        if (/^https:/i.test(url || "")) { if (window.openAppLink) openAppLink(url); else window.LT_LINK = url; return; }
        if (!url || !url.startsWith(APP_RETURN) || url === lastBack) return;
        lastBack = url;
        try { await plug("Browser")?.close(); } catch {}
        for (let i = 0; i < 100 && !(typeof sb !== "undefined" && sb); i++) await new Promise((r) => setTimeout(r, 50));   // the phone had closed the app meanwhile: wait until it is ready
        const u = new URL(url.replace(APP_RETURN, "https://x/cb"));
        const p = new URLSearchParams(u.search.slice(1) + "&" + u.hash.slice(1));
        try {
          if (p.get("code")) {
            flow = true;
            const { data, error } = await google().auth.exchangeCodeForSession(p.get("code"));
            if (error) throw error;
            const s = data.session;
            const r = await sb.auth.setSession({ access_token: s.access_token, refresh_token: s.refresh_token });
            try { localStorage.removeItem(G_KEY); } catch {}   // only the app's own client keeps the sign-in
            if (r.error) throw r.error;
            await signedIn("");                                 // someone with an account goes straight in; a new person fills the profile
          } else if (p.get("error_description") || p.get("error")) {
            const msg = p.get("error_description") || p.get("error");
            if (/blocked|banned/i.test(msg)) { try { showBlocked(); } catch { toast(msg); } } else toast(t("ap_fail") + msg);
          }
        } catch (err) { flow = false; toast(t("ap_fail") + (err?.message || err)); }
        const gb = document.getElementById("ap-google"); if (gb) gb.disabled = false;
      });
    } catch (e) { console.warn("google return", e); }
  }

  const css = document.createElement("style");
  css.textContent = `
  html:has(#screen-name:not([hidden])){background:#07050d}
  /* always the night colours here, whatever look the phone has */
  #screen-name{--bg:#0b0814;--card:rgba(255,255,255,.05);--ink:#f6efe0;--muted:#cbbd9c;--line:rgba(201,151,63,.45);--brand:#f0d08a;--brand-ink:#2a1a05;--soft:rgba(240,208,138,.14);
    --latin:"Cormorant Garamond","Times New Roman",serif;--head:"Aref Ruqaa","Vazirmatn",serif;color-scheme:dark;position:relative;background:#07050d!important;color:var(--ink)}
  html[dir="ltr"] #screen-name{--head:var(--latin)}
  #ap-sky{position:fixed;inset:0;z-index:0;box-sizing:border-box;padding-top:env(safe-area-inset-top);overflow:hidden;pointer-events:none;background:radial-gradient(130% 74% at 50% 30%,#1d1533 0%,#0e0a1a 54%,#07050d 100%)}
  #ap-sky canvas{position:absolute;top:0;left:0;display:block}
  #screen-name .welcome-hero{display:none}
  #screen-name.ap-auth #name-form{display:none}
  #screen-name:not(.ap-auth) #ap{display:none}
  #screen-name > .wrap{position:relative;z-index:1;padding:0}
  #screen-name:not(.ap-auth) > .wrap{padding:calc(env(safe-area-inset-top) + 18px) 18px calc(env(safe-area-inset-bottom) + 28px)}
  #ap{position:relative;max-width:446px;margin:0 auto;overflow:hidden}
  #ap .p{display:flex;flex-direction:column;box-sizing:border-box;min-height:100vh;min-height:100dvh;padding:calc(env(safe-area-inset-top) + 18px) 28px max(24px,calc(env(safe-area-inset-bottom) + 8px));animation:apUp .7s cubic-bezier(.2,.7,.2,1)}
  #ap .p[hidden]{display:none!important}
  #ap form{display:flex;flex-direction:column;margin:0}
  #ap button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
  #ap button:active{transform:scale(.985)}
  #ap :is(button,a):focus-visible{outline:2px solid #f5d488;outline-offset:3px}
  @keyframes apUp{from{opacity:0;transform:translateY(12px)}}
  @keyframes apIn{from{opacity:0;transform:scale(.86)}}
  @keyframes apSh{from{background-position:100% 0}to{background-position:0 0}}
  @keyframes apNo{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
  .ap-au{background:linear-gradient(100deg,#d9a24a 4%,#fff1c4 34%,#e9bc63 58%,#fff1c4 82%,#d9a24a 98%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:apSh 7s ease-in-out infinite alternate}
  /* the first page: the globe has the room above the name */
  .ap-air{flex:1 0 200px}
  #ap .ap-name{margin:0;text-align:center;font:600 clamp(34px,10.3vw,42px)/1.15 var(--latin)}
  .ap-tag{margin:4px 0 0;text-align:center;font-size:17px;line-height:1.7;color:#e4d7b8}
  .ap-stack{display:flex;flex-direction:column;gap:12px;margin-top:clamp(16px,3.2vh,30px)}
  .ap-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:52px;box-sizing:border-box;padding:0 12px;border:0;border-radius:26px;font-size:16px!important;font-weight:600!important}
  .ap-btn[disabled]{opacity:.55;cursor:default}
  .ap-btn svg{width:20px;height:20px;flex:none}
  .ap-apple{background:#fff;color:#000}.ap-apple svg{fill:#000;margin-top:-3px}
  .ap-google{background:#131314;color:#e3e3e3;border:1px solid #8e918f}
  .ap-gold{background:#f0d08a;color:#2a1a05}
  .ap-email{background:rgba(201,151,63,.1);color:#f8e3b2;border:1px solid #c9973f}
  .ap-ln{fill:none;stroke:#f0d08a;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
  .ap-legal{margin:4px 0 0;text-align:center;font-size:12.5px;line-height:1.7;color:#bfb192}
  .ap-legal a{color:#f0d08a}
  #ap-blocked{margin:14px 0 0;padding:12px 14px;border-radius:18px;background:rgba(127,29,29,.88);border:1px solid #f87171;color:#fff;font-size:14px;font-weight:600;line-height:1.7;text-align:center}
  /* the steps */
  .ap-top{display:flex;align-items:center;gap:14px}
  .ap-back{flex:none;width:46px;height:46px;padding:0;border:1px solid #c9973f;border-radius:50%;background:rgba(11,8,20,.4);color:#f0d08a;display:grid;place-items:center}
  .ap-back svg{width:20px;height:20px}
  .ap-seg{position:relative;flex:1;display:grid;grid-template-columns:1fr 1fr;height:56px;box-sizing:border-box;padding:4px;border:1px solid rgba(201,151,63,.55);border-radius:28px;background:rgba(11,8,20,.4)}
  .ap-seg::before{content:"";position:absolute;top:4px;bottom:4px;inset-inline-start:4px;width:calc(50% - 4px);border-radius:24px;background:#f0d08a;transition:transform .32s cubic-bezier(.3,.8,.3,1)}
  .ap-seg[data-by="pw"]::before{transform:translateX(100%)}
  html[dir="rtl"] .ap-seg[data-by="pw"]::before{transform:translateX(-100%)}
  #ap .ap-seg button{position:relative;border:0;padding:0 4px;background:none;color:#f0d9a6;border-radius:24px;line-height:1.35;white-space:nowrap;transition:color .2s}
  .ap-seg small{display:block;font-size:11.5px;font-weight:500;opacity:.85}.ap-seg b{display:block;font-size:clamp(13px,3.8vw,15px);font-weight:600}
  #ap .ap-seg button[aria-pressed="true"]{color:#2a1a05}
  #screen-name .ap-h{margin:clamp(18px,5vh,44px) -.14em 0;padding:.06em .14em 0;font:400 clamp(30px,9.4vw,40px)/1.5 var(--head);text-wrap:balance}
  html[dir="ltr"] #screen-name .ap-h{font-weight:600;line-height:1.2}
  .ap-s{margin:6px 0 0;font-size:16px;line-height:1.8;color:#e4d7b8}
  .ap-s bdi{font-weight:600;color:#fff6e0;overflow-wrap:anywhere}
  .ap-lab{margin-top:clamp(14px,3vh,28px);font-size:14px;font-weight:600;color:#f0d08a}
  .ap-lab + input,.ap-lab + .ap-pw{margin-top:0}
  #ap input.ap-in1{width:100%;box-sizing:border-box;height:54px;padding:0 2px;border:0;border-bottom:1px solid #c9973f;border-radius:0;background:transparent;box-shadow:none;outline:none;direction:ltr;text-align:left;font:500 22px/1.2 var(--latin);font-variant-numeric:lining-nums;color:#fff6e0;transition:box-shadow .2s,border-color .2s}
  #ap input.ap-in1:focus{border-color:#f5d488;box-shadow:0 1px 0 #f5d488}
  #ap input.ap-in1::placeholder{color:#a8997a}
  #ap input.ap-in1:is(:-webkit-autofill,:autofill){-webkit-text-fill-color:#fff6e0;caret-color:#fff6e0;transition:background-color 99999s}
  .ap-pw{position:relative;direction:ltr}
  #ap .ap-pw input.ap-in1{padding-right:50px}
  .ap-eye{position:absolute;right:0;top:5px;width:44px;height:44px;padding:0;border:0;background:none;color:#f0d08a;display:grid;place-items:center}
  .ap-eye svg{width:22px;height:22px}.ap-eye[aria-pressed="true"] .sl{display:none}
  .ap-chips{display:flex;justify-content:space-between;margin-top:6px;direction:ltr}
  #ap .ap-chips button{height:44px;border:0;background:none;color:#e9cd90;font-size:13.5px;padding:0 2px}
  .ap-err{margin:12px 0 0;color:#ffb4a8;font-size:14px;line-height:1.7}
  .ap-err:empty{display:none}
  #ap form .ap-btn{margin-top:22px}
  #ap .ap-link{align-self:center;min-height:44px;margin-top:8px;padding:0 10px;border:0;background:none;color:#f0d08a;font-size:15px;font-weight:500;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px}
  #ap .ap-link[disabled]{color:#cbbd9c;text-decoration:none;cursor:default}
  #ap .ap-s .ap-link{margin:0;padding:0 6px;font-size:14px}
  .ap-code{position:relative;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-top:clamp(20px,4.4vh,36px);direction:ltr}
  .ap-code.no{animation:apNo .4s}
  .ap-code span{height:62px;box-sizing:border-box;border-bottom:1px solid #a47a34;display:grid;place-items:center;font:600 40px/1 var(--latin);font-variant-numeric:lining-nums;color:#ffe9b0;transition:border-color .2s}
  .ap-code span.on{border-bottom:2px solid #f0d08a}
  .ap-code:focus-within span.now{border-bottom:2px solid #fff1c4;background:linear-gradient(0deg,rgba(240,208,138,.14),transparent 70%)}
  #ap .ap-code input{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;padding:0;border:0;background:transparent;box-shadow:none;outline:none;color:transparent;-webkit-text-fill-color:transparent;caret-color:transparent;font-size:16px}
  .ap-tip{margin:10px 0 0;text-align:center;font-size:14px;line-height:1.8;color:#cbbd9c}
  .ap-hid{position:absolute!important;width:1px!important;height:1px!important;opacity:0;pointer-events:none}
  #ap #ap-in{align-items:center;justify-content:flex-end;padding-bottom:12.4vh;animation:none;cursor:default}
  #ap-hi{padding:0 10px;text-align:center;font:400 clamp(52px,20vw,78px)/1.6 var(--head)}
  html[dir="ltr"] #ap-hi{font:600 clamp(46px,16.5vw,68px)/1.25 var(--latin)}
  #ap-in > *{animation:apIn 1.1s .45s cubic-bezier(.2,.7,.2,1) backwards}
  #ap-in > .ap-au{animation:apIn 1.1s .45s cubic-bezier(.2,.7,.2,1) backwards,apSh 7s ease-in-out infinite alternate}
  #ap-in p{margin:0;font:600 24px/1.3 var(--latin);color:#f6efe0}
  /* profile step: the app's own name form, dressed to match */
  #screen-name #name-form{margin:0;padding:22px 18px;background:rgba(11,8,20,.7)!important;border:1px solid rgba(201,151,63,.4)!important;border-radius:28px!important;box-shadow:none!important;color:var(--ink);animation:apUp .7s cubic-bezier(.2,.7,.2,1)}
  #screen-name #name-form .ap-h{margin:0 0 12px;text-align:center;font-size:34px}
  #name-form .btn{height:52px;border-radius:26px;background:#f0d08a;color:#2a1a05;box-shadow:none;font-size:16px;font-weight:600}
  #name-form #name-input,.ap-dob select{width:100%;height:52px;box-sizing:border-box;border:1px solid rgba(201,151,63,.55);border-radius:18px;background:rgba(7,5,13,.55);color:#f6efe0;font:inherit;font-size:16px}
  .ap-dob select{padding:0 10px}
  #name-form #name-input:focus,.ap-dob select:focus{outline:none;border-color:#f5d488;box-shadow:0 0 0 3px rgba(240,208,138,.18)}
  .ap-dob{display:grid;grid-template-columns:1fr 1.4fr 1.2fr;gap:8px}
  .ap-who{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:10px 14px;border-radius:20px;border:1px solid rgba(201,151,63,.4);background:rgba(240,208,138,.07);font-size:14px}
  .ap-who > span{display:grid;place-items:center}.ap-who svg{width:22px;height:22px}
  .ap-who div{min-width:0}.ap-who b{display:block;color:#fff6e0;font-weight:600}.ap-who bdi{color:#cbbd9c;overflow-wrap:anywhere}
  .ap-who em{margin-inline-start:auto;flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#f0d08a;color:#2a1a05;font-style:normal;font-weight:700;font-size:13px}
  @media (prefers-reduced-motion:reduce){#ap .p,.ap-au,#ap-in > *,#ap-in > .ap-au,#screen-name #name-form,.ap-code.no{animation:none}.ap-seg::before{transition:none}}`;
  document.head.appendChild(css);

  const GLOGO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9c-.3 1.4-1 2.5-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8C3.9 20.6 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.8 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V7H2.1C1.4 8.5 1 10.2 1 12s.4 3.5 1.1 5l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.5 2.1 15 1 12 1 7.7 1 3.9 3.4 2.1 7l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>`;
  const MAIL = `<svg class="ap-ln" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.8 7 8.2 6.200L20.200 7"/></svg>`;
  const EYE = `<svg class="ap-ln" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/><path class="sl" d="m4 20 16-16"/></svg>`;
  const back = (to) => `<button type="button" class="ap-back" data-ap="${to}" aria-label="${esc(t("back"))}"><svg class="ap-ln flip" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 5-7 7 7 7"/></svg></button>`;
  const pwField = (id, auto) => `<div class="ap-pw"><input class="ap-in1" id="${id}" type="password" autocomplete="${auto}" ${auto === "new-password" ? 'maxlength="72" placeholder="8+"' : ""} enterkeyhint="go"><button type="button" class="ap-eye" data-eye="${id}" aria-pressed="false">${EYE}</button></div>`;

  const scr = document.getElementById("screen-name");
  const wrap = scr?.querySelector(".wrap");
  const form = document.getElementById("name-form");
  if (!scr || !wrap || !form) return;
  const $ = (id) => document.getElementById(id);

  // ---------- the pages of the sign-in ----------
  scr.classList.add("ap-auth");   // start on the sign-in buttons; the profile form shows only after signing in
  wrap.insertAdjacentHTML("afterbegin", `<div id="ap">
    <section class="p" id="ap-start">
      <div class="ap-air"></div>
      <h1 class="ap-name ap-au" id="ap-name" dir="ltr">Learn Together</h1><p class="ap-tag" data-i18n="ap_tag"></p>
      <div class="ap-stack">
        <button type="button" class="ap-btn ap-email" id="ap-email">${MAIL}<span data-i18n="ap_email"></span></button>
        ${showApple() ? `<button type="button" class="ap-btn ap-apple" id="ap-apple">${window.AppleLogin.logo || ""}<span data-i18n="ap_apple"></span></button>` : ""}
        ${showGoogle() ? `<button type="button" class="ap-btn ap-google" id="ap-google">${GLOGO}<span data-i18n="ap_google"></span></button>` : ""}
        <p class="ap-legal"><span data-i18n="ap_terms"></span> <a href="privacy.html" target="_blank" rel="noopener" data-i18n="ap_termsL"></a></p>
      </div>
    </section>
    <section class="p" id="ap-mail" hidden>
      <div class="ap-top">${back("ap-start")}
        <div class="ap-seg" id="ap-seg" data-by="code">${["code", "pw"].map((w) => `<button type="button" data-way="${w}" aria-pressed="false"><small data-i18n="ap_by"></small><b data-i18n="${w === "pw" ? "ap_byPw" : "ap_byCode"}"></b></button>`).join("")}</div></div>
      <h2 class="ap-h ap-au" id="ap-mail-t"></h2>
      <form id="ap-mail-f" novalidate>
        <label class="ap-lab" for="ap-em" data-i18n="ap_emL"></label>
        <input class="ap-in1" id="ap-em" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="you@gmail.com">
        <div class="ap-chips" id="ap-doms"><button type="button">gmail.com</button><button type="button">icloud.com</button><button type="button">yahoo.com</button><button type="button">hotmail.com</button></div>
        <label class="ap-lab" for="ap-pw" id="ap-pw-l" data-i18n="ap_pwL"></label>
        ${pwField("ap-pw", "current-password")}
        <p class="ap-err" id="ap-em-err" role="alert"></p>
        <button type="submit" class="ap-btn ap-gold" id="ap-send"></button>
        <button type="button" class="ap-link" id="ap-forgot" data-i18n="ap_forgot"></button>
      </form>
    </section>
    <section class="p" id="ap-code" hidden>
      <div class="ap-top">${back("ap-mail")}</div>
      <h2 class="ap-h ap-au" data-i18n="ap_codeT"></h2>
      <p class="ap-s"><span data-i18n="ap_codeS"></span><br><bdi id="ap-em-show"></bdi><button type="button" class="ap-link" data-ap="ap-mail" data-i18n="ap_change"></button></p>
      <div class="ap-code" id="ap-boxes"><span></span><span></span><span></span><span></span><span></span><span></span><input id="ap-c" inputmode="numeric" autocomplete="one-time-code"></div>
      <p class="ap-err" id="ap-c-err" role="alert" style="text-align:center"></p>
      <button type="button" class="ap-link" id="ap-resend" style="margin-top:20px" disabled></button>
      <p class="ap-tip" id="ap-tip" data-i18n="ap_spam" hidden></p>
    </section>
    <section class="p" id="ap-new" hidden>
      <div class="ap-top" style="height:46px"></div>
      <h2 class="ap-h ap-au" id="ap-new-t"></h2>
      <form id="ap-new-f" novalidate>
        <input class="ap-hid" id="ap-np-em" type="email" autocomplete="username" tabindex="-1" aria-hidden="true" readonly>
        <label class="ap-lab" for="ap-np" data-i18n="ap_pwL"></label>
        ${pwField("ap-np", "new-password")}
        <p class="ap-err" id="ap-np-err" role="alert"></p>
        <button type="submit" class="ap-btn ap-gold" id="ap-np-save" data-i18n="ap_savePw"></button>
        <button type="button" class="ap-link" id="ap-later" data-i18n="ap_later"></button>
      </form>
    </section>
    <section class="p" id="ap-in" role="status" hidden><div class="ap-au" id="ap-hi" data-i18n="ap_in"></div><p dir="ltr">Learn Together</p></section>
  </div>`);

  // the profile step (the app's own form): who I signed in as + date of birth (18+)
  form.insertAdjacentHTML("afterbegin", `<h2 class="ap-h ap-au" data-i18n="ap_me"></h2><div class="ap-who" id="ap-who" hidden><span id="ap-who-ic"></span><div><b id="ap-who-t"></b><bdi id="ap-who-v"></bdi></div><em aria-hidden="true">✓</em></div>`);
  const ageLabel = $("age-check")?.closest("label");
  const nowY = new Date().getFullYear();
  const dobHtml = `<label class="lbl" for="ap-d" data-i18n="ap_dob"></label><div class="ap-dob">
    <select id="ap-d"><option value="" data-i18n="ap_dobDay"></option>${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select>
    <select id="ap-m"><option value="" data-i18n="ap_dobMonth"></option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"></option>`).join("")}</select>
    <select id="ap-y"><option value="" data-i18n="ap_dobYear"></option>${Array.from({ length: 90 }, (_, i) => `<option>${nowY - 18 - i}</option>`).join("")}</select></div>`;
  if (ageLabel) ageLabel.insertAdjacentHTML("beforebegin", dobHtml); else form.querySelector("[type=submit]")?.insertAdjacentHTML("beforebegin", dobHtml);
  const startBtn = form.querySelector("[type=submit]"); if (startBtn) startBtn.dataset.i18n = "ap_start";

  // every word follows the language chosen on the opening pages (applyI18n fills all [data-i18n]; the rest is filled here)
  const word = (id, key) => { $(id).dataset.i18n = key; $(id).textContent = t(key); };
  let who = "", left = 0;
  function relabel() {
    [...$("ap-m").options].forEach((o, i) => { if (i) o.textContent = new Date(2000, i - 1, 1).toLocaleString(document.documentElement.lang || undefined, { month: "long" }); });
    for (const [id, k] of [["ap-d", "ap_dobDay"], ["ap-m", "ap_dobMonth"], ["ap-y", "ap_dobYear"], ["ap-c", "ap_code6"]]) $(id).setAttribute("aria-label", t(k));
    document.querySelectorAll("#ap .ap-eye").forEach((b) => b.setAttribute("aria-label", t("ap_showPw")));
    document.querySelectorAll("#ap .ap-back").forEach((b) => b.setAttribute("aria-label", t("back")));
    $("ap-who-t").textContent = who ? t("ap_via", { how: who }) : "";
    $("ap-resend").textContent = left > 0 ? t("ap_resendIn", { n: left }) : t("ap_resend");
  }

  // ---------- 🌍 the golden world (drawn by hand on one canvas; it stands still while this page is not on the screen) ----------
  const globe = (() => {
    const sky = document.createElement("div"); sky.id = "ap-sky"; sky.setAttribute("aria-hidden", "true"); sky.innerHTML = "<canvas></canvas>";
    scr.prepend(sky);
    const cv = sky.firstChild, c = cv.getContext("2d"), D = Math.PI / 180, calm = matchMedia("(prefers-reduced-motion: reduce)");
    const weak = document.documentElement.classList.contains("lowend");
    const lerp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
    let W = 0, H = 0, k = 1, dots = null, city, stars, mode = "start", goal = [0, 0, 27], cy = 0, r = 0, lat = 27, lon = 24, cl, sl, ct, st;
    let raf = 0, odd = false, pt = 0, t0 = 0, flights = [], burst = null, ci = 2;

    // land = 2076 dots, packed as run lengths (Natural Earth, public domain)
    function setup() {
      const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      const S = "~5C~hC~nC~rD~KCkD~NBlD~IBIBlE~TCmF~JDxFBB~ACFBBEyHaEgECH0IZFgO1IZHfP2JYIEBaQ2LXJDCaP4MWJDCcNGBzNVKDCeKPPdOVMCCfGBC6QWMDBhDCB7RWLnBDB7TVLkBHBBB5TUMdCMDEB0TWMbBGCFFCB2QYNaCCDBBFBBB~BNaPYCDD~LNaPXBBBDD~LLTBFSVBBBFC~LIUaNBSB~FCBHUcLCHBCB~LBFBXZDBKCKC~IDcZBCLCIFEC6DfXBEJDHFEB4GGEUXBGHFEF~BDDBEBYWBHGGCG5BBDGBaVBIET0BBEGBaTBFCBBCBVxGGBaSBFBbwJBCbytNaJCBEgDBnPaGJeCBBCkQYBCDGgCBCCgRWDFBBBBIBWCBEBfRUEDBBDBCBDCYiRBBRBBDBBBEDDBaCCbUSJBBBDBadPBBBCOqaUPoXMBGMDBkDBSMBEOBFdECKBEKEDNBDBCbECGDDKECQDCcBCFPDBBBDBKjEPCBDCDCEgCgFBZcDESBHDBOJIBDKBBCFEJBCFOBFEMDCBKBBGDBGBG";
      let bits = "", on = 0, m = 0, q = 0;
      for (const ch of S) { if (ch === "~") { m += 60; continue; } bits += String(on).repeat(m + A.indexOf(ch)); m = 0; on = 1 - on; }
      dots = [];
      for (let la = -55.2; la <= 80; la += 2.3) {
        const n = Math.round(360 * Math.cos(la * D) / 2.3), a = Math.cos(la * D), b = Math.sin(la * D);
        for (let i = 0; i < n; i++) if (bits[q++] === "1") { const lo = (-180 + 360 * i / n) * D; dots.push([a * Math.sin(lo), b, a * Math.cos(lo)]); }
      }
      const at = (lo, la) => [Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D), Math.cos(la * D) * Math.cos(lo * D)];
      city = [["سڵاو", 45.4, 35.6], ["Merhaba", 32.9, 39.9], ["Bonjour", 2.3, 48.9], ["مرحبا", 31.2, 30], ["Hello", -.1, 51.5], ["سلام", 51.4, 35.7], ["Hallo", 13.4, 52.5], ["Hola", -3.7, 40.4], ["سڵاو", 44, 36.2], ["Ciao", 12.5, 41.9],
        ["Привет", 37.6, 55.7], ["你好", 116.4, 39.9], ["こんにちは", 139.7, 35.7], ["Hello", 151, -33.8], ["안녕하세요", 127, 37.5], ["Hello", -74, 40.7], ["Hola", -99, 19.4], ["Olá", -46.6, -23.5], ["Hola", -58.4, -34.6], ["Hello", -118, 34]]
        .map(([w, lo, la]) => ({ w, v: at(lo, la), ar: /[\u0600-\u06ff]/.test(w) }));
      const rnd = (i, m) => { const s = Math.sin(i * m) * 43758.5453; return s - Math.floor(s); };
      stars = Array.from({ length: 64 }, (_, i) => [rnd(i, 12.9898), rnd(i, 78.233) * .74, .35 + rnd(i, 37.719) * .55, .12 + rnd(i, 4.1414) * .4]);
    }
    const open = (T) => { ci = 2; flights = [{ a: 6, b: 0, t: T - 1.9 }, { a: 0, b: 2, t: T - .75 }]; };

    // where the globe stands on each page: above the name · a horizon at the bottom · large, above the welcome
    function aim() {
      if (!W) return;
      if (mode === "form") {
        // (on short phones the horizon sinks a little, so it stays under the last button)
        const end = scr.classList.contains("ap-auth") ? [...(document.querySelector("#ap .p:not([hidden])")?.children || [])].filter((x) => !x.hidden).pop() : null, R = lerp(W * .62, 470, 640);
        goal = [Math.max(H * .782, Math.min(H * .9, end ? end.offsetTop + end.offsetHeight + 12 : 0)) + R, R, 14];
      }
      else {
        const first = mode === "start", safe = parseFloat(getComputedStyle(sky).paddingTop) || 0;
        const foot = first ? $("ap-name").offsetTop - 40 : $("ap-hi").offsetTop - 44, room = foot - safe - 56;
        const R = Math.max(56, Math.min(W * (first ? .39 : .595), first ? 200 : 300, room / 2));
        goal = [foot - R - Math.max(0, room - 2 * R - 50) * .35, R, first ? 27 : 30];
      }
      if (!r) { [cy, r, lat] = goal; r *= .94; }
    }
    function size() {
      const w = document.documentElement.clientWidth, h = innerHeight, typing = /^(INPUT|SELECT)$/.test(document.activeElement?.tagName || "");
      if (w === W && (h === H || (typing && h < H))) return;   // the keyboard opened: the world stays where it is
      W = w; H = h; k = Math.min(weak ? 1.25 : 2, devicePixelRatio || 1);
      cv.width = Math.round(W * k); cv.height = Math.round(H * k); cv.style.width = W + "px"; cv.style.height = H + "px";
      aim();
    }

    const proj = (v) => {
      const x = v[0] * cl - v[2] * sl, z1 = v[2] * cl + v[0] * sl, y = v[1] * ct - z1 * st, z = v[1] * st + z1 * ct;
      return [W / 2 + x * r, cy - y * r, z, x * x + y * y];
    };
    const glow = (x, y, R, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, R); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); };
    // many round dots in one stroke of the pen (small squares on weak phones: at this size they look the same)
    const spray = (list, col, R) => { c.fillStyle = col; c.beginPath(); for (const p of list) { const q = R(p); if (weak) c.rect(p[0] - q * .9, p[1] - q * .9, q * 1.8, q * 1.8); else { c.moveTo(p[0] + q, p[1]); c.arc(p[0], p[1], q, 0, 7); } } c.fill(); };

    function frame(t, still) {
      if (!pt) { t0 = t; open(0); }
      const dt = still ? 0 : lerp(t - pt, 0, .05), T = t - t0, inn = mode === "in"; pt = t || 1e-6;
      const e = still ? 1 : 1 - Math.exp(-dt * (inn ? 1.9 : 3.2));
      cy += (goal[0] - cy) * e; r += (goal[1] - r) * e; lat += (goal[2] - lat) * e;
      if (inn) lon += ((36 - lon + 900) % 360 - 180) * e; else lon += dt * 3.6;
      if (lon > 180) lon -= 360;
      cl = Math.cos(lon * D); sl = Math.sin(lon * D); ct = Math.cos(lat * D); st = Math.sin(lat * D);
      const cx = W / 2;
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
      for (const s of stars) { c.fillStyle = `rgba(255,236,196,${s[3]})`; c.beginPath(); c.arc(s[0] * W, s[1] * H, s[2], 0, 7); c.fill(); }
      const hw = 34 + r * .16; let g = c.createRadialGradient(cx, cy, r * .96, cx, cy, r + hw);
      g.addColorStop(0, "rgba(255,214,128,.38)"); g.addColorStop(.18, "rgba(236,180,88,.17)"); g.addColorStop(.5, "rgba(206,146,62,.055)"); g.addColorStop(1, "rgba(206,146,62,0)");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r + hw, 0, 7); c.fill();
      g = c.createRadialGradient(cx - r * .4, cy - r * .5, r * .04, cx, cy, r);
      g.addColorStop(0, "#43335f"); g.addColorStop(.42, "#241a3d"); g.addColorStop(.85, "#110b20"); g.addColorStop(1, "#1a1226");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
      const lit = [[], [], [], [], [], [], []], far = [], sc = Math.sqrt(r / 152);
      for (const v of dots) {
        const p = proj(v); if (p[0] < -4 || p[0] > W + 4 || p[1] < -4 || p[1] > H + 4) continue;
        if (p[2] < 0) { far.push(p); continue; }
        const l = .2 + .8 * Math.max(0, (p[0] - cx) / r * -.46 + (cy - p[1]) / r * .56 + p[2] * .69);
        lit[Math.min(6, Math.floor(l * Math.min(1, p[2] * 4.5) * 7))].push(p);
      }
      spray(far, "rgba(222,176,96,.15)", () => .55 * sc);
      ["#4a3517", "#70501f", "#99702d", "#c2933f", "#e2b559", "#f6d488", "#fff1c6"].forEach((col, i) => spray(lit[i], col, (p) => (.6 + .55 * p[2]) * sc));
      g = c.createLinearGradient(cx - r * .7, cy - r * .8, cx + r * .6, cy + r * .7);
      g.addColorStop(0, "rgba(255,240,196,.95)"); g.addColorStop(.42, "rgba(245,201,110,.30)"); g.addColorStop(1, "rgba(245,201,110,.06)");
      c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, r - .5, 0, 7); c.stroke();
      if (inn) {
        // 🎉 welcome: light leaves Kurdistan for every city
        burst ||= city.map((_, i) => ({ a: 0, b: i, t: T + (still ? -9 : .35 + i * .05), n: 1 })).filter((f) => f.b && f.b !== 8);
        const p = proj(city[0].v);
        glow(p[0], p[1], 44, [[0, `rgba(255,248,222,${.8 + .2 * Math.sin(T * 5)})`], [.12, "rgba(255,226,150,.6)"], [.5, "rgba(245,190,90,.14)"], [1, "rgba(245,190,90,0)"]]);
        talk(T, still, burst);
      } else if (burst) { burst = null; open(T); }
      if (mode === "start") talk(T, still);
    }
    // arcs of light between the cities, and the greeting over the city they reach
    function talk(T, still, all) {
      const last = flights[flights.length - 1];
      if (!still && !all && T - last.t > 2.3) {
        let n = ci;
        for (let i = 0; i < city.length; i++) { n = (n + 1) % city.length; if (n !== last.b && proj(city[n].v)[2] > .42) break; }
        ci = n; flights.push({ a: last.b, b: n, t: T }); if (flights.length > 4) flights.shift();
      }
      const near = all || Math.abs(r - goal[1]) < 6 ? 1 : 0, big = lerp(r / 152, .72, 1.25);
      if (!near) return;
      for (const f of all || flights) {
        const a = city[f.a].v, b = city[f.b], h = T - f.t; if (h < 0) continue;
        const u = Math.min(1, h / 1.35), p = u * u * (3 - 2 * u), q = f.n ? 0 : lerp((h - 1.5) / 1.7, 0, 1);
        const an = Math.acos(lerp(a[0] * b.v[0] + a[1] * b.v[1] + a[2] * b.v[2], -1, 1)), sn = Math.sin(an) || 1, lift = .05 + .2 * an; let o = null;
        for (let i = 0; i <= 44 && i / 44 <= p; i++) {
          const s = i / 44, w1 = Math.sin((1 - s) * an) / sn, w2 = Math.sin(s * an) / sn, m = 1 + lift * Math.sin(Math.PI * s);
          const z = proj([0, 1, 2].map((j) => (a[j] * w1 + b.v[j] * w2) * m)), seen = z[2] > 0 || z[3] > 1;
          if (o && seen && s > q) { c.strokeStyle = `rgba(255,229,160,${.18 + .72 * Math.pow(s / Math.max(p, .01), 2)})`; c.lineWidth = 1.1; c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(z[0], z[1]); c.stroke(); }
          o = seen ? z : null;
        }
        if (o && u < 1) glow(o[0], o[1], 9, [[0, "rgba(255,248,220,1)"], [.25, "rgba(255,220,140,.55)"], [1, "rgba(255,200,100,0)"]]);
        const y = h - 1.25; if (y < 0 || (y > 3.3 && !f.n)) continue;
        const z = proj(b.v), al = Math.min(1, y / .45) * (f.n ? 1 : Math.min(1, (3.3 - y) / .6)) * lerp(z[2] * 5, 0, 1); if (al <= 0) continue;
        const ring = Math.min(1, y / 1.1);
        c.strokeStyle = `rgba(255,233,176,${(1 - ring) * .8 * al})`; c.lineWidth = 1; c.beginPath(); c.arc(z[0], z[1], 2 + ring * 15, 0, 7); c.stroke();
        c.globalAlpha = al; c.fillStyle = "#fff6da"; c.beginPath(); c.arc(z[0], z[1], 2.3, 0, 7); c.fill();
        if (!f.n) {
          c.strokeStyle = "rgba(255,233,176,.85)"; c.beginPath(); c.moveTo(z[0], z[1] - 4); c.lineTo(z[0], z[1] - 4 - 24 * big * Math.min(1, y / .4)); c.stroke();
          c.font = b.ar ? `700 ${27 * big}px "Aref Ruqaa", serif` : `italic 600 ${28 * big}px "Cormorant Garamond", "Noto Serif", serif`; c.textAlign = "center";
          const half = c.measureText(b.w).width / 2, tx = lerp(z[0], 24 + half, W - 24 - half), ty = z[1] - 36 * big - (b.ar ? 4 : 2);
          c.shadowColor = "#0a0614"; c.shadowBlur = 14 * k; c.fillStyle = "#fff3cf"; c.fillText(b.w, tx, ty); c.fillText(b.w, tx, ty); c.shadowBlur = 0; c.shadowColor = "transparent";
        }
        c.globalAlpha = 1;
      }
    }

    function loop(ms) {
      raf = 0;
      if (scr.hidden) { cv.width = cv.height = W = H = 0; return; }   // inside the app now: the picture gives its memory back
      raf = requestAnimationFrame(loop);
      // every second picture is enough on weak phones, and while someone is typing over the quiet horizon
      if ((weak || (mode === "form" && Math.abs(r - goal[1]) < 2)) && (odd = !odd)) return;
      frame(ms / 1000, false);
    }
    function play() {
      if (scr.hidden) return;
      if (!dots) setup();
      size();
      if (calm.matches) { cancelAnimationFrame(raf); raf = 0; frame(0, true); } else if (!raf) raf = requestAnimationFrame(loop);
    }
    new MutationObserver(play).observe(scr, { attributes: true, attributeFilter: ["hidden"] });
    addEventListener("resize", play);
    calm.addEventListener?.("change", play);
    return { to(m) { mode = m; aim(); play(); }, refit() { aim(); play(); }, calm: () => calm.matches };
  })();

  // the two fine fonts are fetched only for people who see this page
  let fonts = false;
  function loadFonts() {
    if (fonts) return; fonts = true;
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,600&family=Vazirmatn:wght@600&display=swap";
    l.onload = () => Promise.all([`700 27px "Aref Ruqaa"`, `400 27px "Aref Ruqaa"`, `italic 600 28px "Cormorant Garamond"`, `600 28px "Cormorant Garamond"`].map((f) => document.fonts.load(f, "سڵاو Hello"))).then(globe.refit, () => {});
    document.head.appendChild(l);
  }

  const panels = ["ap-start", "ap-mail", "ap-code", "ap-new", "ap-in"], FIRST = { "ap-mail": "ap-em", "ap-code": "ap-c", "ap-new": "ap-np" };
  const go = (id) => {
    scr.classList.add("ap-auth"); panels.forEach((p) => ($(p).hidden = p !== id));
    window.scrollTo(0, 0); globe.to(id === "ap-start" ? "start" : id === "ap-in" ? "in" : "form");
    if (FIRST[id]) setTimeout(() => { if (!$(id).hidden) $(FIRST[id]).focus(); }, 60);
  };
  document.querySelectorAll("#ap [data-ap]").forEach((b) => b.addEventListener("click", () => go(b.dataset.ap)));
  document.querySelectorAll("#ap [data-eye]").forEach((b) => b.addEventListener("click", () => {
    const i = $(b.dataset.eye), show = i.type === "password"; i.type = show ? "text" : "password"; b.setAttribute("aria-pressed", show); i.focus();
  }));

  // signed in with a real account (not an anonymous one)?
  const realUser = (u) => !!u && !u.is_anonymous;
  const HOW = { apple: "Apple", google: "Google", email: "Email" };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // does this account have a profile already? The registration form is only for people of whom the server clearly says "new":
  // no answer (weak internet) is asked again, it never means "new"
  async function findProfile() {
    for (let i = 0; i < 6; i++) {
      await loadMyProfile();
      if (profile) return true;
      const { data, error } = await sb.from("profiles").select("id").eq("id", me.id).maybeSingle();
      if (!error && !data) return false;
      await sleep(500 * (i + 1));
    }
    throw new Error("no internet");
  }
  let asked = "";   // the account that is filling the registration form now
  function toProfile(user, name) {
    loadFonts(); asked = user?.id || "";
    scr.classList.remove("ap-auth"); globe.to("form");
    const prov = (user?.app_metadata?.provider || (user?.identities || [])[0]?.provider || "email");
    $("ap-who").hidden = false;
    $("ap-who-ic").innerHTML = prov === "apple" ? (window.AppleLogin?.logo || "").replace("<svg", '<svg fill="#fff"') : prov === "google" ? GLOGO : MAIL;
    who = HOW[prov] || prov; $("ap-who-t").textContent = t("ap_via", { how: who });
    $("ap-who-v").textContent = user?.email && !/privaterelay/i.test(user.email) ? user.email : "";
    const inp = $("name-input");
    const guess = name || user?.user_metadata?.full_name || user?.user_metadata?.name || "";
    if (inp && !inp.value && guess) inp.value = String(guess).slice(0, 30);
    window.Places?.mount(document.getElementById("name-place"), {});   // male / female, flag, city (asked again now: signed in, the database answers)
  }
  // after any sign-in: the welcome moment, then an existing person goes straight in and a new person fills the profile
  async function signedIn(name) {
    flow = true;
    loadFonts(); document.activeElement?.blur?.();
    go("ap-in");
    const from = Date.now(), tap = new Promise((r) => $("ap-in").addEventListener("click", r, { once: true }));
    try {
      const { data } = await sb.auth.getUser();
      me = data?.user || me;
      const known = await findProfile();
      await Promise.race([tap, sleep((globe.calm() ? 900 : known ? 1200 : 2400) - (Date.now() - from))]);
      if (known) { store.set("onboarded", "1"); return enterApp(); }
      toProfile(me, name);
    } catch (err) { go("ap-start"); toast(t("ap_fail") + (err?.message || err)); }
    finally { flow = false; }
  }

  // ---------- 🚫 a deleted account can't come back (the server answers "account_blocked": update-45) ----------
  const blocked = (err) => /account_blocked|banned/i.test(String(err?.message || err || ""));
  function showBlocked() {
    go("ap-start");
    let bar = $("ap-blocked");
    if (!bar) {
      bar = document.createElement("div"); bar.id = "ap-blocked"; bar.setAttribute("role", "alert"); bar.dataset.i18n = "ap_blocked";
      document.querySelector("#ap .ap-stack").before(bar);
    }
    bar.textContent = t("ap_blocked"); globe.refit();
  }
  // coming back from Google with "account_blocked" in the address
  try {
    const q = new URLSearchParams(location.search + "&" + location.hash.replace(/^#/, ""));
    if (blocked(q.get("error_description") || q.get("error") || "")) {
      history.replaceState(null, "", location.pathname);
      setTimeout(showBlocked, 300);
    }
  } catch {}

  // ---------- 🍏 Apple ----------
  $("ap-apple")?.addEventListener("click", async (e) => {
    const b = e.currentTarget; b.disabled = true; flow = true;
    try { const r = await window.AppleLogin.login(); if (r) await signedIn(r.name); }
    catch (err) { blocked(err) ? showBlocked() : toast(err?.message || String(err)); }
    finally { b.disabled = false; flow = false; }
  });
  // ---------- G Google (leaves the page and comes back signed in) ----------
  $("ap-google")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    if (isNativeApp) {
      // phone apps: Google's page in a secure Chrome / Safari page (Google refuses sign-in inside an app's own web view)
      const { data, error } = await google().auth.signInWithOAuth({ provider: "google", options: { redirectTo: APP_RETURN, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } } });   // always lets the person choose which Gmail
      if (error || !data?.url) { btn.disabled = false; toast(t("ap_fail") + (error?.message || "")); return; }
      try { await plug("Browser").open({ url: data.url }); }
      catch (err) { btn.disabled = false; toast(t("ap_fail") + (err?.message || err)); }
      setTimeout(() => { btn.disabled = false; }, 4000);   // closed the tab without signing in → the button works again
      return;
    }
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } });
    if (error) { btn.disabled = false; toast(t("ap_fail") + error.message); }
  });

  // ---------- ✉️ email: with a code, or with a password (the person chooses at the top) ----------
  let email = "", sentAt = 0, timer = null, by = "code", reset = false;
  function setBy(v) {
    by = v; const pw = v === "pw";
    $("ap-seg").dataset.by = v;
    $("ap-seg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.way === v));
    $("ap-doms").hidden = pw; $("ap-forgot").hidden = $("ap-pw-l").hidden = $("ap-pw").parentElement.hidden = !pw;
    word("ap-mail-t", pw ? "ap_pwT" : "ap_emT"); word("ap-send", pw ? "ap_signin" : "ap_send");
    $("ap-em").autocomplete = pw ? "username" : "email";
    $("ap-em-err").textContent = "";
    globe.refit();
  }
  $("ap-email").addEventListener("click", () => { $("ap-em-err").textContent = ""; go("ap-mail"); });
  $("ap-seg").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { setBy(b.dataset.way); $(by === "pw" && $("ap-em").value ? "ap-pw" : "ap-em").focus(); }));
  $("ap-doms").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $("ap-em").value = $("ap-em").value.trim().split("@")[0] + "@" + b.textContent; $("ap-em-err").textContent = ""; $("ap-em").focus();
  });
  // a red line goes away as soon as the person starts to correct it
  for (const [i, e] of [["ap-em", "ap-em-err"], ["ap-pw", "ap-em-err"], ["ap-np", "ap-np-err"]]) $(i).addEventListener("input", () => { $(e).textContent = ""; });
  const errMsg = (err) => (blocked(err) ? t("ap_blocked") : /rate|too many|seconds/i.test(err?.message || "") ? t("ap_wait") : t("ap_fail") + (err?.message || err));
  function typedEmail() {
    const v = $("ap-em").value.trim().toLowerCase(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    $("ap-em-err").textContent = ok ? "" : t(v ? "ap_emBad" : "ap_emT");
    if (!ok) $("ap-em").focus();
    return ok ? v : "";
  }
  async function sendCode(v) {
    if (v === email && Date.now() - sentAt < 60000) return true;   // the code from a moment ago is still good
    const { error } = await sb.auth.signInWithOtp({ email: v, options: { shouldCreateUser: true } });
    if (error) { $("ap-em-err").textContent = $("ap-c-err").textContent = errMsg(error); return false; }
    email = v; sentAt = Date.now(); toast(t("ap_sent")); countdown(); return true;
  }
  function countdown() {
    const draw = () => { left = Math.max(0, 60 - Math.floor((Date.now() - sentAt) / 1000)); $("ap-resend").disabled = left > 0; relabel(); if (!left) clearInterval(timer); };
    clearInterval(timer); timer = setInterval(draw, 1000); draw();
  }
  async function toCode(v, forgot) {
    const btns = [$("ap-send"), $("ap-forgot")]; btns.forEach((b) => (b.disabled = true));
    const ok = await sendCode(v); btns.forEach((b) => (b.disabled = false));
    if (!ok) return;
    reset = forgot; $("ap-em-show").textContent = v; $("ap-c-err").textContent = ""; $("ap-c").value = ""; $("ap-tip").hidden = true; drawCode(); go("ap-code");
  }
  // 🧪 store review account (Google Play / App Store reviewers can't receive email codes): it always signs in with its password
  const REVIEW_EMAILS = ["review@learntogether.live"];
  $("ap-mail-f").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = typedEmail(); if (!v) return;
    if (by === "code" && REVIEW_EMAILS.includes(v)) { setBy("pw"); $("ap-pw").focus(); return; }
    if (by === "pw") passwordLogin(v); else toCode(v, false);
  });
  $("ap-resend").addEventListener("click", () => { $("ap-c-err").textContent = ""; $("ap-tip").hidden = false; globe.refit(); sendCode(email); });   // asked for a second code → now the Spam folder is worth a look

  // ---------- the 6 digits: one input under six cells (the phone can fill or paste the whole code) ----------
  let checking = false;
  const digits = (s) => s.replace(/[٠-٩۰-۹]/g, (ch) => ch.charCodeAt(0) & 15).replace(/\D/g, "").slice(0, 6);
  function drawCode() {
    const v = $("ap-c").value;
    [...$("ap-boxes").querySelectorAll("span")].forEach((s, i) => { s.textContent = v[i] || ""; s.className = i < v.length ? "on" : i === v.length ? "now" : ""; });
  }
  $("ap-c").addEventListener("input", () => { $("ap-c").value = digits($("ap-c").value); drawCode(); if ($("ap-c").value.length === 6) tryCode(); });
  async function tryCode() {
    if (checking) return;
    checking = flow = true; $("ap-c-err").textContent = "";
    const { data, error } = await sb.auth.verifyOtp({ email, token: $("ap-c").value, type: "email" });
    if (error) {
      checking = flow = false;
      $("ap-c-err").textContent = blocked(error) ? t("ap_blocked") : /rate|too many/i.test(error.message) ? t("ap_wait") : t("ap_codeBad");
      $("ap-boxes").classList.add("no"); setTimeout(() => $("ap-boxes").classList.remove("no"), 450);
      $("ap-c").value = ""; drawCode(); $("ap-c").focus(); return;
    }
    clearInterval(timer); sentAt = left = 0;
    me = data?.user || me;
    // someone who already has an account goes straight in, with no question. Only a new person is asked to choose a password
    // (may be skipped), and someone who forgot it chooses a new one
    const known = reset ? false : await findProfile().catch(() => true);
    checking = false;
    if (!reset && (known || me?.user_metadata?.has_password)) return signedIn("");
    word("ap-new-t", reset ? "ap_newT2" : "ap_newT"); $("ap-later").hidden = reset;
    $("ap-np-em").value = email; $("ap-np").value = ""; $("ap-np-err").textContent = ""; go("ap-new");
  }

  // ---------- 🔑 password ----------
  async function passwordLogin(v) {
    const pw = $("ap-pw").value;
    if (!pw) { $("ap-em-err").textContent = t("ap_pwNeed"); $("ap-pw").focus(); return; }
    $("ap-send").disabled = flow = true; $("ap-em-err").textContent = "";
    const { data, error } = await sb.auth.signInWithPassword({ email: v, password: pw });
    $("ap-send").disabled = false;
    if (error) {
      flow = false; if (blocked(error)) return showBlocked();
      $("ap-em-err").textContent = error.code === "invalid_credentials" || /invalid login/i.test(error.message) ? t("ap_pwBad") : errMsg(error); return;
    }
    $("ap-pw").value = ""; me = data?.user || me;
    await signedIn("");
  }
  $("ap-forgot").addEventListener("click", () => { const v = typedEmail(); if (v) toCode(v, true); });
  $("ap-later").addEventListener("click", () => signedIn(""));
  $("ap-new-f").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pw = $("ap-np").value, err = $("ap-np-err");
    if (pw.length < PW_MIN) { err.textContent = t("ap_pwShort"); $("ap-np").focus(); return; }
    $("ap-np-save").disabled = $("ap-later").disabled = true; err.textContent = "";
    let { error } = await sb.auth.updateUser({ password: pw, data: { has_password: true } });
    // the "new" password is the one they already had: that is fine, they know it now
    if (error?.code === "same_password") ({ error } = await sb.auth.updateUser({ data: { has_password: true } }));
    $("ap-np-save").disabled = $("ap-later").disabled = false;
    if (error) { err.textContent = error.code === "weak_password" ? t("ap_pwEasy") : errMsg(error); return; }
    $("ap-np").value = ""; toast(t("ap_pwSaved"));
    await signedIn("");
  });

  // ---------- 🔞 the profile form: a real account + date of birth (18+) ----------
  let dobOK = false;
  document.addEventListener("submit", async (e) => {
    if (e.target !== form || dobOK) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const { data: { session } } = await sb.auth.getSession();
    if (!realUser(session?.user)) { go("ap-start"); return; }            // nobody gets in without signing in first
    const d = +$("ap-d").value, m = +$("ap-m").value, y = +$("ap-y").value;
    if (!d || !m || !y) return toast(t("ap_dobNeed"));
    const dob = new Date(Date.UTC(y, m - 1, d));
    if (dob.getUTCDate() !== d) return toast(t("ap_dobNeed"));            // e.g. 31 February
    const iso = dob.toISOString().slice(0, 10);
    const { data: res, error } = await sb.rpc("set_birth_date", { p_date: iso });
    if (error) return toast(t("ap_fail") + error.message);
    if (res === "under_18") return toast(t("ap_under18"));
    if (res !== "ok") return toast(t("ap_dobNeed"));
    const age = $("age-check"); if (age) age.checked = true;
    dobOK = true;
    try { form.requestSubmit(); } finally { setTimeout(() => (dobOK = false), 0); }
  }, true);

  // ---------- which step to show ----------
  setBy("code"); drawCode();
  try { applyI18n(); } catch {}   // fills the words of the pages above (and the 18+ line of the welcome form)
  relabel();
  new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  async function decide() {
    if (flow) return;
    let user = null;
    try { user = (await sb.auth.getSession()).data.session?.user || null; } catch {}
    if (flow) return;
    if (!realUser(user)) { asked = ""; loadFonts(); go("ap-start"); return; }
    if (profile || asked === user.id) return;
    // signed in, and the profile is not here yet. While the app is still opening it looks for the profile itself (app.js init);
    // if this page has to be shown after all, it is the welcome, never the registration form, until we know
    if (scr.hidden) { go("ap-in"); return; }
    me = me || user;
    await signedIn("");
  }
  function begin() {
    if (typeof sb === "undefined" || !sb) return setTimeout(begin, 50);
    decide();
    sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" && !profile) setTimeout(decide, 0); });   // not inside the callback: supabase waits for it
    new MutationObserver(() => { if (!scr.hidden) decide(); }).observe(scr, { attributes: true, attributeFilter: ["hidden"] });
  }
  begin();
})();
