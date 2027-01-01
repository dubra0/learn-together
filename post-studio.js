/* =====================================================================
   🎬 A new post, the same as the approved demo:  photo / video / text  →  the full-screen editor  →  the last page  →  published.
   • a photo or a text post is painted into ONE picture here (cut, filter, light, texts, stickers, drawing), so every place in the
     app (feed, profile, chats, downloads, older app versions) shows it exactly as it was in the editor
   • a video file is never re-made: its edit is saved with the post (posts.edit, v:2) and drawn round the video in the feed
   posts.edit (v:2): a, b, mute, vol = as before (post-editor.js) · s = the look of a video · mu, mv, vo = sound
                     ln, lv = language and level · w = who sees it (f followers, m only me) · nc = no comments · nd = no downloads
   (w and nc are kept by the server: supabase/update-77)
   Uses globals: sb, me, profile, feedCache, t, esc, toast, posterOf, safeVideo, VideoLight, PostEditor, ProPages, ProCovers …
   ===================================================================== */
(() => {
  /* ---------- words ---------- */
  const K = ("img vid txt onc next trim fl stk mus ad crop draw cover bg " + "none gold dawn emerald ice rose vivid cine noir silver film night silk " + "str adt ab ac as aw af av " + "crt zoom tilt rot mir res " +
    "bgt bgh bblur bblack ruby sapphire amethyst pearl " + "pen mark glow last thick " + "trt len norm cvt cvh " + "vvol nomu calm city joy mvol rec rech recs myv " + "loc tag at time lang word qloc qtag qat qlang qword mean add drk " +
    "edit dup front del size from to " + "ph plain box glass fmodern fkufi fnaskh fthin done " + "pub cap lvl who all fol me cmt dl " + "badi badv emp drop dropy dropn wait up cmoff big " + "undo redo cmp play").split(" ");
  const W = {
    en: ["Photo|Video|Text|Write on a colour|Next|Trim|Filter|Sticker|Sound|Light|Size|Draw|Cover|Background", "Original|Gold|Dawn|Emerald|Ice|Rose|Vivid|Cinema|Black & white|Silver|Old film|Night|Silk", "Strength|Light and colour|Light|Contrast|Colour|Warmth|Fade|Dark edge", "Size and place|Zoom|Tilt|Rotate|Mirror|Reset",
      "Behind the picture|You see this above and below when the picture does not fill the screen.|The picture|Black|Ruby|Sapphire|Amethyst|Pearl", "Pen|Marker|Glowing|Last line|Thickness", "Trim the video|Length|Normal|Cover picture|This picture shows on your profile.", "Video sound|No music|Calm|City night|Joy|Music volume|Record my voice|Up to {n} seconds|Stop · {n} s|My voice",
      "Place|Hashtag|A person|Time|Language|Word of the day|Write the place|Write the hashtag|Write the name|What are you learning?|Write the word|Its meaning|Add|Dark", "Edit|One more|Bring forward|Delete|Size|Appears at|Goes at", "Write here|Plain|Box|Glass|Modern|Kufi|Naskh|Thin|Done",
      "Publish|Write something, # for a hashtag|Level|Who can see it|Everyone|My followers|Only me|Comments allowed|Downloads allowed", "This photo couldn't be opened|This video couldn't be opened|Write something first|Leave without keeping your changes?|Leave|Stay|Getting it ready…|Uploading {n}%|Comments are off for this post|This is too much for one post. Remove some drawings or texts.", "Undo|Redo|Hold to see the original|Play or pause"],
    ckb: ["وێنە|ڤیدیۆ|نووسین|نووسین لەسەر ڕەنگ|دواتر|بڕین|فلتەر|ستیکەر|دەنگ|ڕووناکی|قەبارە|کێشان|بەرگ|پشتەوە", "ئەسڵی|زێڕین|بەرەبەیان|زمڕوود|سەهۆڵ|گوڵ|زیندوو|سینەما|ڕەش و سپی|زیو|فیلمی کۆن|شەو|ئاوریشم", "بەهێزی|ڕووناکی و ڕەنگ|ڕووناکی|جیاوازی|ڕەنگ|گەرمی|کاڵی|لێواری تاریک", "قەبارە و شوێن|گەورەکردن|لارکردن|سووڕاندن|ئاوێنە|وەک خۆی",
      "پشتەوەی وێنەکە|کاتێک وێنەکە پڕ بە شاشە نەبێت، ئەمە لە سەر و خوارییەوە دیارە.|وێنەکە|ڕەش|یاقووت|شین|بنەوشەیی|مرواری", "قەڵەم|ماژیک|درەوشاوە|دوایین هێڵ|ئەستووری", "بڕینی ڤیدیۆ|ماوەی ڤیدیۆ|ئاسایی|وێنەی بەرگ|ئەم وێنەیە لە پرۆفایلەکەت دەردەکەوێت.", "دەنگی ڤیدیۆ|بێ مۆسیقا|ئارام|شەوی شار|دڵخۆشی|دەنگی مۆسیقا|دەنگی خۆم تۆمار بکەم|تا {n} چرکە|بیوەستێنە · {n} چرکە|دەنگی خۆم",
      "شوێن|هاشتاگ|ناوی کەسێک|کات|زمان|وشەی ئەمڕۆ|شوێنەکە بنووسە|هاشتاگ بنووسە|ناوەکە بنووسە|چی فێر دەبیت؟|وشەکە بنووسە|واتاکەی|زیادی بکە|ڕەنگی تاریک", "دەستکاری|وەک ئەمە|بیهێنە پێشەوە|سڕینەوە|قەبارە|دەرکەوتن لە|نەمان لە", "لێرە بنووسە|سادە|سندوق|شووشە|مۆدێرن|کووفی|نەسخ|ناسک|تەواو",
      "بڵاوکردنەوە|شتێک بنووسە، # بۆ هاشتاگ|ئاست|کێ دەیبینێت|هەمووان|فۆڵۆوەرەکانم|تەنها من|کۆمێنت ڕێپێدراوە|داگرتن ڕێپێدراوە", "ئەم وێنەیە نەکرایەوە|ئەم ڤیدیۆیە نەکرایەوە|سەرەتا شتێک بنووسە|دەستکارییەکانت فڕێ دەدەیت؟|فڕێی بدە|بمێنەرەوە|ئامادە دەکرێت…|بار دەکرێت {n}٪|کۆمێنت بۆ ئەم پۆستە داخراوە|ئەمە بۆ یەک پۆست زۆرە. هەندێک کێشان یان نووسین لابە.", "گەڕانەوە یەک هەنگاو|دووبارە|دەستی لەسەر دابگرە بۆ بینینی ئەسڵ|لێدان و وەستان"],
    ar: ["صورة|فيديو|نص|اكتب على لون|التالي|قص|فلتر|ملصق|الصوت|الإضاءة|الحجم|رسم|الغلاف|الخلفية", "الأصلي|ذهبي|الفجر|زمرد|جليد|وردي|حيوي|سينما|أبيض وأسود|فضي|فيلم قديم|ليل|حرير", "القوة|الضوء واللون|الضوء|التباين|اللون|الدفء|البهتان|حافة داكنة", "الحجم والمكان|تكبير|إمالة|تدوير|مرآة|كما كانت",
      "خلف الصورة|يظهر هذا فوق الصورة وتحتها عندما لا تملأ الشاشة.|الصورة|أسود|ياقوت|أزرق|بنفسجي|لؤلؤ", "قلم|ماركر|متوهج|آخر خط|السماكة", "قص الفيديو|المدة|عادي|صورة الغلاف|تظهر هذه الصورة في ملفك الشخصي.", "صوت الفيديو|بلا موسيقى|هادئ|ليل المدينة|فرح|صوت الموسيقى|سجّل صوتي|حتى {n} ثانية|إيقاف · {n} ث|صوتي",
      "مكان|هاشتاغ|اسم شخص|الوقت|اللغة|كلمة اليوم|اكتب المكان|اكتب الهاشتاغ|اكتب الاسم|ماذا تتعلم؟|اكتب الكلمة|معناها|إضافة|لون داكن", "تعديل|مثل هذا|إلى الأمام|حذف|الحجم|يظهر عند|يختفي عند", "اكتب هنا|عادي|صندوق|زجاج|حديث|كوفي|نسخ|رفيع|تم",
      "نشر|اكتب شيئاً، و# للهاشتاغ|المستوى|من يراه|الجميع|متابعيّ|أنا فقط|التعليقات مسموحة|التنزيل مسموح", "تعذر فتح هذه الصورة|تعذر فتح هذا الفيديو|اكتب شيئاً أولاً|هل تخرج دون حفظ تعديلاتك؟|خروج|البقاء|جارٍ التجهيز…|جارٍ الرفع {n}٪|التعليقات مغلقة لهذا المنشور|هذا كثير على منشور واحد. احذف بعض الرسوم أو النصوص.", "تراجع|إعادة|اضغط مطولاً لرؤية الأصل|تشغيل وإيقاف"],
    tr: ["Fotoğraf|Video|Yazı|Renk üstüne yaz|İleri|Kes|Filtre|Çıkartma|Ses|Işık|Boyut|Çiz|Kapak|Arka plan", "Orijinal|Altın|Şafak|Zümrüt|Buz|Gül|Canlı|Sinema|Siyah beyaz|Gümüş|Eski film|Gece|İpek", "Güç|Işık ve renk|Işık|Kontrast|Renk|Sıcaklık|Soluk|Koyu kenar", "Boyut ve yer|Yakınlaştır|Eğ|Döndür|Ayna|Eski hali",
      "Fotoğrafın arkası|Fotoğraf ekranı doldurmadığında üstte ve altta bu görünür.|Fotoğraf|Siyah|Yakut|Safir|Ametist|İnci", "Kalem|Keçeli|Parlak|Son çizgi|Kalınlık", "Videoyu kes|Süre|Normal|Kapak resmi|Bu resim profilinde görünür.", "Video sesi|Müziksiz|Sakin|Şehir gecesi|Neşe|Müzik sesi|Sesimi kaydet|En fazla {n} saniye|Durdur · {n} sn|Sesim",
      "Yer|Etiket|Bir kişi|Saat|Dil|Günün kelimesi|Yeri yaz|Etiketi yaz|İsmi yaz|Ne öğreniyorsun?|Kelimeyi yaz|Anlamı|Ekle|Koyu", "Düzenle|Bir tane daha|Öne getir|Sil|Boyut|Görünme|Kaybolma", "Buraya yaz|Sade|Kutu|Cam|Modern|Kufi|Nesih|İnce|Tamam",
      "Yayınla|Bir şey yaz, etiket için #|Seviye|Kim görebilir|Herkes|Takipçilerim|Sadece ben|Yorumlara izin var|İndirmeye izin var", "Bu fotoğraf açılamadı|Bu video açılamadı|Önce bir şey yaz|Değişikliklerin silinsin mi?|Çık|Kal|Hazırlanıyor…|Yükleniyor %{n}|Bu gönderide yorumlar kapalı|Bu bir gönderi için fazla. Bazı çizimleri veya yazıları sil.", "Geri al|Yinele|Orijinali görmek için basılı tut|Oynat veya durdur"],
    fa: ["عکس|ویدیو|نوشته|نوشتن روی رنگ|بعدی|برش|فیلتر|برچسب|صدا|نور|اندازه|نقاشی|کاور|پس‌زمینه", "اصلی|طلایی|سپیده|زمرد|یخ|گل|زنده|سینما|سیاه و سفید|نقره‌ای|فیلم قدیمی|شب|ابریشم", "شدت|نور و رنگ|نور|کنتراست|رنگ|گرما|کم‌رنگی|لبهٔ تیره", "اندازه و جا|بزرگ‌نمایی|کج کردن|چرخاندن|آینه|مثل اول",
      "پشت عکس|وقتی عکس صفحه را پر نمی‌کند، این بالا و پایین آن دیده می‌شود.|خود عکس|سیاه|یاقوت|آبی|بنفش|مروارید", "قلم|ماژیک|درخشان|آخرین خط|ضخامت", "برش ویدیو|مدت|عادی|عکس کاور|این عکس در نمایهٔ شما دیده می‌شود.", "صدای ویدیو|بدون موسیقی|آرام|شب شهر|شادی|صدای موسیقی|ضبط صدای خودم|تا {n} ثانیه|توقف · {n} ث|صدای من",
      "مکان|هشتگ|نام کسی|ساعت|زبان|واژهٔ امروز|مکان را بنویس|هشتگ را بنویس|نام را بنویس|چه یاد می‌گیری؟|واژه را بنویس|معنی آن|افزودن|تیره", "ویرایش|یکی دیگر|بیاور جلو|حذف|اندازه|پیدا شدن در|رفتن در", "اینجا بنویس|ساده|کادر|شیشه|مدرن|کوفی|نسخ|نازک|تمام",
      "انتشار|چیزی بنویس، # برای هشتگ|سطح|چه کسی می‌بیند|همه|دنبال‌کنندگانم|فقط من|نظر دادن آزاد است|دانلود آزاد است", "این عکس باز نشد|این ویدیو باز نشد|اول چیزی بنویس|تغییراتت دور ریخته شود؟|خروج|ماندن|در حال آماده‌سازی…|در حال بارگذاری {n}٪|نظرها برای این پست بسته است|این برای یک پست زیاد است. چند نقاشی یا نوشته را بردار.", "یک قدم عقب|دوباره|برای دیدن اصل نگه دار|پخش و توقف"],
    de: ["Foto|Video|Text|Auf Farbe schreiben|Weiter|Kürzen|Filter|Sticker|Ton|Licht|Größe|Zeichnen|Titelbild|Hintergrund", "Original|Gold|Morgenrot|Smaragd|Eis|Rose|Lebendig|Kino|Schwarzweiß|Silber|Alter Film|Nacht|Seide", "Stärke|Licht und Farbe|Licht|Kontrast|Farbe|Wärme|Blässe|Dunkler Rand", "Größe und Platz|Zoom|Neigen|Drehen|Spiegeln|Zurücksetzen",
      "Hinter dem Bild|Das sieht man oben und unten, wenn das Bild den Bildschirm nicht füllt.|Das Bild|Schwarz|Rubin|Saphir|Amethyst|Perle", "Stift|Marker|Leuchtend|Letzte Linie|Dicke", "Video kürzen|Länge|Normal|Titelbild|Dieses Bild erscheint in deinem Profil.", "Videoton|Keine Musik|Ruhig|Stadtnacht|Freude|Musiklautstärke|Meine Stimme aufnehmen|Bis zu {n} Sekunden|Stopp · {n} s|Meine Stimme",
      "Ort|Hashtag|Eine Person|Uhrzeit|Sprache|Wort des Tages|Ort eingeben|Hashtag eingeben|Namen eingeben|Was lernst du?|Wort eingeben|Bedeutung|Hinzufügen|Dunkel", "Bearbeiten|Noch eins|Nach vorne|Löschen|Größe|Erscheint bei|Geht bei", "Hier schreiben|Schlicht|Kasten|Glas|Modern|Kufi|Naschi|Dünn|Fertig",
      "Veröffentlichen|Schreib etwas, # für einen Hashtag|Niveau|Wer es sehen kann|Alle|Meine Follower|Nur ich|Kommentare erlaubt|Herunterladen erlaubt", "Dieses Foto ließ sich nicht öffnen|Dieses Video ließ sich nicht öffnen|Schreib zuerst etwas|Änderungen verwerfen?|Verwerfen|Bleiben|Wird vorbereitet…|Wird hochgeladen {n} %|Kommentare sind bei diesem Beitrag aus|Das ist zu viel für einen Beitrag. Entferne einige Zeichnungen oder Texte.", "Rückgängig|Wiederholen|Halten, um das Original zu sehen|Abspielen oder anhalten"],
    fr: ["Photo|Vidéo|Texte|Écrire sur une couleur|Suivant|Couper|Filtre|Autocollant|Son|Lumière|Taille|Dessin|Couverture|Fond", "Original|Or|Aube|Émeraude|Glace|Rose|Vif|Cinéma|Noir et blanc|Argent|Vieux film|Nuit|Soie", "Force|Lumière et couleur|Lumière|Contraste|Couleur|Chaleur|Pâleur|Bord sombre", "Taille et place|Zoom|Incliner|Tourner|Miroir|Comme avant",
      "Derrière l'image|On voit ceci en haut et en bas quand l'image ne remplit pas l'écran.|L'image|Noir|Rubis|Saphir|Améthyste|Perle", "Stylo|Marqueur|Lumineux|Dernier trait|Épaisseur", "Couper la vidéo|Durée|Normal|Image de couverture|Cette image apparaît sur ton profil.", "Son de la vidéo|Sans musique|Calme|Nuit en ville|Joie|Volume de la musique|Enregistrer ma voix|Jusqu'à {n} secondes|Arrêter · {n} s|Ma voix",
      "Lieu|Hashtag|Une personne|Heure|Langue|Mot du jour|Écris le lieu|Écris le hashtag|Écris le nom|Qu'apprends-tu ?|Écris le mot|Son sens|Ajouter|Sombre", "Modifier|Encore un|Mettre devant|Supprimer|Taille|Apparaît à|Part à", "Écris ici|Simple|Cadre|Verre|Moderne|Koufi|Naskh|Fin|OK",
      "Publier|Écris quelque chose, # pour un hashtag|Niveau|Qui peut le voir|Tout le monde|Mes abonnés|Moi seulement|Commentaires autorisés|Téléchargement autorisé", "Impossible d'ouvrir cette photo|Impossible d'ouvrir cette vidéo|Écris d'abord quelque chose|Partir sans garder tes changements ?|Partir|Rester|Préparation…|Envoi {n} %|Les commentaires sont fermés pour ce post|C'est trop pour un seul post. Enlève des dessins ou des textes.", "Annuler|Rétablir|Garde le doigt pour voir l'original|Lire ou arrêter"],
    es: ["Foto|Vídeo|Texto|Escribir sobre un color|Siguiente|Recortar|Filtro|Pegatina|Sonido|Luz|Tamaño|Dibujar|Portada|Fondo", "Original|Oro|Amanecer|Esmeralda|Hielo|Rosa|Vivo|Cine|Blanco y negro|Plata|Película antigua|Noche|Seda", "Fuerza|Luz y color|Luz|Contraste|Color|Calidez|Desvaído|Borde oscuro", "Tamaño y lugar|Zoom|Inclinar|Girar|Espejo|Como antes",
      "Detrás de la imagen|Esto se ve arriba y abajo cuando la imagen no llena la pantalla.|La imagen|Negro|Rubí|Zafiro|Amatista|Perla", "Bolígrafo|Rotulador|Brillante|Última línea|Grosor", "Recortar el vídeo|Duración|Normal|Imagen de portada|Esta imagen sale en tu perfil.", "Sonido del vídeo|Sin música|Calma|Noche de ciudad|Alegría|Volumen de la música|Grabar mi voz|Hasta {n} segundos|Parar · {n} s|Mi voz",
      "Lugar|Hashtag|Una persona|Hora|Idioma|Palabra del día|Escribe el lugar|Escribe el hashtag|Escribe el nombre|¿Qué aprendes?|Escribe la palabra|Su significado|Añadir|Oscuro", "Editar|Otro igual|Traer delante|Borrar|Tamaño|Aparece en|Se va en", "Escribe aquí|Sencillo|Caja|Cristal|Moderna|Cúfica|Nasj|Fina|Listo",
      "Publicar|Escribe algo, # para un hashtag|Nivel|Quién puede verlo|Todos|Mis seguidores|Solo yo|Comentarios permitidos|Descargas permitidas", "No se pudo abrir esta foto|No se pudo abrir este vídeo|Escribe algo primero|¿Salir sin guardar los cambios?|Salir|Quedarme|Preparando…|Subiendo {n} %|Los comentarios están cerrados en esta publicación|Es demasiado para una publicación. Quita algunos dibujos o textos.", "Deshacer|Rehacer|Mantén pulsado para ver el original|Reproducir o parar"],
  };
  for (const [l, a] of Object.entries(W)) { try { if (I18N[l]) { const x = a.join("|").split("|"); K.forEach((k, i) => { if (x[i]) I18N[l]["pz_" + k] = x[i]; }); } } catch {} }
  const w = (k, v) => t("pz_" + k, v), we = (k, v) => esc(w(k, v));

  /* ---------- small helpers ---------- */
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)], j = (k, r) => r.querySelector(`[data-j="${k}"]`);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), copy = (o) => JSON.parse(JSON.stringify(o)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const N = (v, lo, hi, d) => { v = Number(v); return v === v && Math.abs(v) !== Infinity ? clamp(v, lo, hi) : d; };
  const rd = (v, k) => Math.round(v * k) / k, has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
  const cv = (a, b) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(a)); c.height = Math.max(1, Math.round(b)); return c; };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  const blobOf = (c, k) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("picture"))), "image/jpeg", k));
  const P = {
    x: "M6 6l12 12M18 6 6 18", ok: "m5 12.5 4.5 4.5L19 7.5", back: "m14.5 5-7 7 7 7", plus: "M12 5v14M5 12h14", undo: "M8 5 4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9", redo: "m16 5 4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h5",
    eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.500 12 2.500 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", play: "M7.500 4.500v15l12-7.500z", pause: "M8 5v14M16 5v14", mute: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5", trash: "M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5",
    img: "M4 6a1.500 1.500 0 0 1 1.500-1.500h13A1.500 1.500 0 0 1 20 6v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15.500 9h.01", vid: "M3.500 7.500A1.500 1.500 0 0 1 5 6h9a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 14 18H5a1.500 1.500 0 0 1-1.500-1.500zM15.500 10.500l5-3v9l-5-3", text: "M5 7V5h14v2M12 5v14M9.500 19h5",
    trim: "M7 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM7 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM9 7.800 20 17M9 16.200 20 7", fl: "M5 19 15.500 8.500M14 4l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7zM19.500 11l.5 1.500 1.500.5-1.500.5-.5 1.500-.5-1.500-1.500-.5 1.500-.5z",
    stk: "M20 12.500A8 8 0 1 1 11.500 4c0 5 3.500 8.500 8.500 8.500ZM11.500 4 20 12.500M9 13.500s1 2 3 2", mus: "M9 17.500V5.500l10-2v12M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0Z", ad: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1 1M17.400 17.400l1 1M5.600 18.400l1-1M17.400 6.600l1-1",
    crop: "M7 3v12.500A1.500 1.500 0 0 0 8.500 17H21M3 7h12.500A1.500 1.500 0 0 1 17 8.500V21", draw: "M4 19c3 1.500 4-3.500 7-3s2 4 5 3 3-3 4-3M8 12.500 17 3.500l2.500 2.500-9 9z", cover: "M5 7h14v13H5zM7.500 4h9M9 15l2-2 3 3", bg: "M12 3.500 20.500 8 12 12.500 3.500 8zM3.500 12 12 16.500l8.500-4.500M3.500 16 12 20.500l8.500-4.500",
    vs: "M12 3v18M9 6H4.500v12H9M15 6h4.500v12H15", gem: "M7 4h10l4 5.500L12 20.500 3 9.500zM3 9.500h18M9 9.500 12 20.500l3-11L12 4z", star: "m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z", moon: "M19.500 14A8 8 0 0 1 10 4.500 8 8 0 1 0 19.500 14Z", fr: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9Z",
    rot: "M19.500 12A7.500 7.500 0 1 1 17 6.400L19.500 9M19.500 4v5h-5", flip: "M12 3.500v17M9 7 3.500 17H9zM15 7l5.500 10H15z", pen: "M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.500a2.100 2.100 0 0 1 0 3L8.500 19zM14 6.500l3.500 3.500", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21",
    loc: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z", tag: "M9.500 4 7.500 20M16.500 4l-2 16M4.500 9h16M3.500 15h16", at: "M15.500 12a3.500 3.500 0 1 1-7 0 3.500 3.500 0 0 1 7 0Zm0 0c0 4 4.500 3.500 4.500-.5A8 8 0 1 0 16.500 18.500", time: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500V12l3 2",
    lang: "M12 5 2.500 9.500 12 14l9.500-4.500zM6 11.500V16c3.500 2.500 8.500 2.500 12 0v-4.500", word: "M4 5.500C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1V18c-3-1.500-6-1-8 1-2-2-5-2.500-8-1zM12 6.500V19",
    globe: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM3.500 12h17M12 3.500c2.500 2.300 3.500 5.200 3.500 8.500s-1 6.200-3.500 8.500c-2.500-2.300-3.500-5.200-3.500-8.500s1-6.200 3.500-8.500Z", users: "M9 11.500A3.500 3.500 0 1 0 9 4.500a3.500 3.500 0 0 0 0 7ZM2.500 19.500a6.500 6.500 0 0 1 13 0M16 5a3.300 3.300 0 0 1 0 6.200M18 14.500a6 6 0 0 1 3.500 5", lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
    chat: "M20.500 12a8 8 0 0 1-11.700 7.100L4 20.400l1.400-4.600A8 8 0 1 1 20.500 12Z", dl: "M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14", share: "M20.500 4 10 14.500M20.500 4l-6.600 16.500-3.400-6.500L4 10.600z",
  };
  const ic = (k, c = "") => `<svg class="pz-i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;

  /* ---------- filters: numbers, so their strength can be changed (b light, c contrast, s colour, p sepia, g grey, h hue) ---------- */
  const FL = {   // [numbers, a colour laid over it, how strong, how it is mixed]
    none: [{}], gold: [{ b: 1.06, c: 1.06, s: 1.18, p: .24 }, "#ffb84d", .2, "soft-light"], dawn: [{ b: 1.1, c: .96, s: 1.12 }, "#ff9e86", .26, "soft-light"], emerald: [{ b: 1.02, c: 1.08, s: 1.1, h: -8 }, "#0f8f78", .24, "soft-light"],
    ice: [{ b: 1.09, c: 1.05, s: .86, h: 6 }, "#7fc4ff", .26, "soft-light"], rose: [{ b: 1.07, c: 1, s: 1.12, h: -6 }, "#ff7aa8", .22, "soft-light"], vivid: [{ b: 1.03, c: 1.16, s: 1.5 }], cine: [{ b: .96, c: 1.22, s: .92 }, "#0b4a6b", .3, "soft-light"],
    noir: [{ b: 1.03, c: 1.26, g: 1 }], silver: [{ b: 1.12, c: .96, g: .82 }, "#cfd8e6", .2, "soft-light"], film: [{ b: 1.05, c: .9, s: .82, p: .3 }, "#ffdca8", .14, "lighten"], night: [{ b: .84, c: 1.18, s: 1.12, h: 8 }, "#2a2470", .34, "soft-light"], silk: [{ b: 1.12, c: .88, s: .96, p: .08 }],
  };
  const AD = [["b", "ad"], ["c", "vs"], ["s", "gem"], ["w", "star"], ["f", "moon"], ["v", "fr"]];
  const FONT = { modern: "800 1em Vazirmatn,Manrope,sans-serif", kufi: "700 1em 'Noto Kufi Arabic',Vazirmatn,sans-serif", naskh: "700 1em 'Noto Naskh Arabic',Vazirmatn,serif", thin: "300 1em Vazirmatn,Manrope,sans-serif" };
  const COL = ["#ffffff", "#1c1424", "#ecd092", "#ff4d68", "#ff9a5c", "#4fd6a2", "#78a6ff", "#c093ff", "#ffc2cc"], OLDCOL = ["#ffffff", "#000000", "#ffb23f", "#f0463c", "#ffb23f", "#2fd1b3", "#4f8cff", "#ff5fa2", "#ff5fa2"];   // (the colours older app versions know)
  const ST = ["plain", "box", "glass", "glow", "gold"], BGS = ["blur", "black", "gold", "ruby", "emerald", "sapphire", "amethyst", "pearl"], SILK = ["night", "gold", "ruby", "emerald", "sapphire", "amethyst", "pearl"], STKS = ["loc", "tag", "at", "time", "lang", "word"];
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), dark = (c) => { const [r, g, b] = hex(c); return r * .3 + g * .59 + b * .11 < 140; };
  const TUNE = { calm: [[[220, 277, 330, 415], [196, 247, 294, 370]], .42], dawn: [[[262, 330, 392, 494], [220, 262, 330, 392], [175, 220, 262, 330]], .3], city: [[[147, 220, 262, 349], [131, 196, 247, 330]], .24], joy: [[[294, 370, 440, 587], [330, 415, 494, 659], [247, 294, 370, 494]], .2] };   // calm tunes the phone plays by itself (nobody's songs)
  const DEFS = `<linearGradient id="pz-gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b98532"/><stop offset=".45" stop-color="#fff3cf"/><stop offset="1" stop-color="#c79b48"/></linearGradient><linearGradient id="pz-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7d92"/><stop offset="1" stop-color="#b3123a"/></linearGradient><linearGradient id="pz-gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3e8ff"/><stop offset="1" stop-color="#2f62d8"/></linearGradient>`;
  const ORN = {
    crown: `<path d="M10 48h44v5H10zM10 45 5 20l14 10L32 11l13 19 14-10-5 25z" fill="url(#pz-gg)" stroke="#7a5418" stroke-width="1"/><circle cx="32" cy="36" r="4" fill="#ff4d68"/><circle cx="19" cy="38" r="2.6" fill="#78a6ff"/><circle cx="45" cy="38" r="2.6" fill="#78a6ff"/>`,
    heart: `<path d="M32 56S7 41 7 23.500A13.500 13.500 0 0 1 32 16a13.500 13.500 0 0 1 25 7.500C57 41 32 56 32 56Z" fill="url(#pz-gr)" stroke="url(#pz-gg)" stroke-width="2.5"/><path d="M15 25a8 8 0 0 1 8-9" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    gem: `<path d="M18 10h28l13 17-27 28L5 27z" fill="url(#pz-gb)" stroke="url(#pz-gg)" stroke-width="2"/><path d="M5 27h54M18 10l6 17 8 28 8-28 6-17M24 27l8-17 8 17" stroke="#fff" stroke-opacity=".6" fill="none"/>`,
    star: `<path d="M32 4c2.500 17 9 24 28 28-19 4-25.500 11-28 28-2.500-17-9-24-28-28 19-4 25.500-11 28-28Z" fill="url(#pz-gg)"/>`,
    line: `<path d="M3 32h20M41 32h20" stroke="#e4c27a" stroke-width="2"/><path d="m32 23 9 9-9 9-9-9z" fill="none" stroke="#ecd092" stroke-width="2"/><path d="m32 28 4 4-4 4-4-4z" fill="#ecd092"/>`,
    ring: `<circle cx="32" cy="32" r="25" fill="none" stroke="url(#pz-gg)" stroke-width="3"/><circle cx="32" cy="32" r="20" fill="none" stroke="#ecd092" stroke-opacity=".6"/><circle cx="32" cy="7" r="4" fill="#4fd6a2" stroke="#ecd092"/>`,
  };
  const blank = () => ({ r: .5625, z: 1, x: 0, y: 0, rot: 0, flip: 1, bg: "blur", fl: "none", fi: 100, ad: { b: 0, c: 0, s: 0, w: 0, f: 0, v: 0 }, ls: [], dr: [], a: 0, z1: 1, sp: 1, cv: 0, vol: 100, mu: "", mv: 70, vo: "", sc: "" });

  /* ---------- an edit, small enough to be saved with the post — and read back carefully (anyone could send anything) ---------- */
  const VO = /^[A-Za-z0-9-]{6,64}\.(mp4|webm)$/, PATH = /^M-?\d{1,4} -?\d{1,4}(?:l-?\d{1,4} -?\d{1,4})*$/, MAXL = 20;
  const packL = (l) => { const o = { k: l.k, v: l.v, x: rd(l.x, 1000), y: rd(l.y, 1000) }; if (l.z && l.z !== 1) o.z = rd(l.z, 100); if (l.r) o.r = rd(l.r, 10); if (l.k === "txt") Object.assign(o, { s: rd(l.s, 10), f: l.f, c: COL.indexOf(l.c), t: l.st }); if (l.d) o.d = 1; if (l.v2) o.w = l.v2; if (l.a0) o.a = rd(l.a0, 100); if ((l.a1 ?? 1) < 1) o.b = rd(l.a1, 100); return o; };
  const pack = (e, n) => ({ n: rd(n, 1e4), r: rd(e.r, 1e4), z: rd(e.z, 1000), x: rd(e.x, 10), y: rd(e.y, 10), o: rd(e.rot, 10), i: e.flip < 0 ? 1 : 0, g: e.bg, f: e.fl, k: e.fi, d: AD.map(([a]) => e.ad[a]), p: e.sp, l: e.ls.map(packL), h: e.dr.map((d) => [COL.indexOf(d.c), d.w, d.o < 1 ? 1 : 0, d.g ? 1 : 0, d.p]) });
  function unpack(s) {
    const e = blank(), str = (v, n) => String(v ?? "").slice(0, n);
    Object.assign(e, { n: N(s.n, .2, 5, .5625), r: N(s.r, .5625, 2, .5625), z: N(s.z, 1, 5, 1), x: N(s.x, -400, 400, 0), y: N(s.y, -400, 400, 0), rot: N(s.o, -3600, 3600, 0), flip: s.i ? -1 : 1, bg: BGS.includes(s.g) ? s.g : "blur", fl: has(FL, s.f) ? s.f : "none", fi: N(s.k, 0, 100, 100), sp: [.5, 1, 1.5, 2].includes(s.p) ? s.p : 1 });
    if (Array.isArray(s.d)) AD.forEach(([a], i) => { e.ad[a] = N(s.d[i], -100, 100, 0); });
    if (Array.isArray(s.l)) e.ls = s.l.slice(0, MAXL).map((o) => {
      if (!o || typeof o !== "object") return null; const l = { k: o.k, v: str(o.v, 300), x: N(o.x, -.5, 1.5, .5), y: N(o.y, -.5, 1.5, .5), z: N(o.z ?? 1, .3, 5, 1), r: N(o.r ?? 0, -3600, 3600, 0), a0: N(o.a ?? 0, 0, 1, 0), a1: N(o.b ?? 1, 0, 1, 1) };
      if (o.k === "txt") return Object.assign(l, { s: N(o.s, 2, 20, 8), f: has(FONT, o.f) ? o.f : "modern", c: COL[o.c] || COL[0], st: ST.includes(o.t) ? o.t : "plain" });
      if (o.k === "orn") return has(ORN, l.v) ? l : null; return STKS.includes(o.k) ? Object.assign(l, { d: o.d ? 1 : 0, v2: str(o.w, 60) }) : null;
    }).filter(Boolean);
    if (Array.isArray(s.h)) e.dr = s.h.slice(0, 80).map((d) => (Array.isArray(d) && typeof d[4] === "string" && d[4].length < 9000 && PATH.test(d[4]) ? { c: COL[d[0]] || COL[0], w: N(d[1], 1, 120, 11), o: d[2] ? .5 : 1, g: d[3] ? 1 : 0, p: d[4] } : null)).filter(Boolean);
    return e;
  }
  const seen = new WeakMap();
  function read(edit) {
    if (!edit || typeof edit !== "object" || edit.v !== 2) return null;
    if (!seen.has(edit)) seen.set(edit, { ln: has(LANGS, edit.ln) ? edit.ln : "", lv: /^[ABC][12]$/.test(edit.lv) ? edit.lv : "", w: edit.w === "f" || edit.w === "m" ? edit.w : "", nc: !!edit.nc, nd: !!edit.nd, mu: has(TUNE, edit.mu) ? edit.mu : "", mv: N(edit.mv, 0, 100, 70), vo: VO.test(edit.vo || "") ? edit.vo : "",
      a: N(edit.a, 0, 36000, 0), b: N(edit.b, 0, 36000, 0), c: edit.s && typeof edit.s === "object" ? unpack(edit.s) : null });
    return seen.get(edit);
  }
  /* fewer points for a drawn line (Ramer–Douglas–Peucker), so many lines fit in one post */
  function thin(p, tol) {
    if (p.length < 3) return p; const keep = new Set([0, p.length - 1]), todo = [[0, p.length - 1]];
    while (todo.length) { const [a, b] = todo.pop(), [x1, y1] = p[a], [x2, y2] = p[b], L = Math.hypot(x2 - x1, y2 - y1) || 1; let far = tol, at = -1; for (let i = a + 1; i < b; i++) { const d = L === 1 ? Math.hypot(p[i][0] - x1, p[i][1] - y1) : Math.abs((x2 - x1) * (y1 - p[i][1]) - (x1 - p[i][0]) * (y2 - y1)) / L; if (d > far) { far = d; at = i; } } if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); } }
    return p.filter((_, i) => keep.has(i));
  }
  const toPath = (p) => { let [x, y] = p[0], s = `M${x} ${y}`; if (p.length === 1) return s + "l0 0"; for (const [a, b] of p.slice(1)) { s += `l${a - x} ${b - y}`; x = a; y = b; } return s; };
  const toPts = (s) => { const m = s.slice(1).split("l").map((x) => x.split(" ").map(Number)); let [x, y] = m[0]; return m.map(([a, b], i) => (i ? [(x += a), (y += b)] : [x, y])); };
  const bytes = (o) => { const s = JSON.stringify(o); return new TextEncoder().encode(s).length + (s.match(/[,:]/g) || []).length; };   // (the database writes a space after each , and :)

  /* ---------- the silk pictures (pro-covers.js), painted on the phone ---------- */
  const covers = () => (window.ProCovers ? Promise.resolve() : (covers.p = covers.p || new Promise((ok, no) => { const s = document.createElement("script"); s.src = "pro-covers.js"; s.onload = ok; s.onerror = () => { covers.p = null; s.remove(); no(new Error("pro-covers")); }; document.body.append(s); })));
  const silks = new Map(), silkUrl = (k) => { if (!window.ProCovers || !SILK.includes(k)) return ""; if (!silks.has(k)) silks.set(k, ProCovers.paint("silk-" + k, 540, 960).toDataURL("image/jpeg", .86)); return silks.get(k); };

  /* ================= one drawing of a post: the editor, the last page and the feed all use it ================= */
  const numbers = (e) => { const f = FL[e.fl][0], k = e.fi / 100, l = (v, d) => d + ((v ?? d) - d) * k, a = e.ad; return { b: l(f.b, 1) * (1 + a.b / 200), c: l(f.c, 1) * (1 + a.c / 200), s: l(f.s, 1) * (1 + a.s / 100), p: l(f.p, 0), g: l(f.g, 0), h: l(f.h, 0) }; };
  const plainN = (n) => Math.abs(n.b - 1) + Math.abs(n.c - 1) + Math.abs(n.s - 1) + n.p + n.g + Math.abs(n.h) < .002;
  const filterCss = (e) => { const n = numbers(e); return plainN(n) ? "none" : `brightness(${n.b.toFixed(3)}) contrast(${n.c.toFixed(3)}) saturate(${n.s.toFixed(3)}) sepia(${n.p.toFixed(3)}) grayscale(${n.g.toFixed(3)}) hue-rotate(${n.h.toFixed(1)}deg)`; };
  const tints = (e) => { const f = FL[e.fl], a = e.ad; return [[f[1] || "none", (f[2] || 0) * 2 * e.fi / 100, f[3] || "normal"], [a.w > 0 ? "#ff9a2e" : "#2e8bff", Math.abs(a.w) / 170, "soft-light"], ["#d8cfc8", Math.max(0, a.f) / 330, "normal"], ["v", Math.max(0, a.v) / 115, "normal"]]; };
  // the picture's size (the frame is 1 wide and 1/r high), and how much it must grow so no corner stays empty when it is turned
  function fit(e, n) {
    const H = 1 / e.r, big = n > e.r, mw = big ? H * n : 1, mh = big ? H : 1 / n, a = e.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    return { H, mw, mh, a, c, s, k: e.z * Math.max((c + H * s) / mw, (s + H * c) / mh) };
  }
  function hold(e, n) {   // it can be moved only as far as it still covers the frame
    const f = fit(e, n), lx = Math.max(0, (f.k * f.mw - (f.c + f.H * f.s)) / 2), ly = Math.max(0, (f.k * f.mh - (f.s + f.H * f.c)) / 2), C = Math.cos(f.a), S = Math.sin(f.a), dx = e.x / 100, dy = e.y / 100 * f.H, u = clamp(dx * C + dy * S, -lx, lx), v = clamp(-dx * S + dy * C, -ly, ly);
    e.x = (u * C - v * S) * 100; e.y = (u * S + v * C) / f.H * 100;
  }
  const rtl = (s) => /^[^A-Za-z\u00c0-\u024f\u0400-\u04ff]*[\u0590-\u08ff\ufb1d-\ufefc]/.test(s || "");
  function layHtml(l) {
    const v = esc(l.v || ""), dir = `dir="${rtl(l.v) ? "rtl" : "ltr"}"`;
    if (l.k === "orn") return `<span class="pz-orn"><svg viewBox="0 0 64 64">${ORN[l.v]}</svg></span>`;
    if (l.k === "word") return `<span class="pz-stk wd"><small dir="auto">${we("word")}</small><b dir="auto">${v}</b><span dir="auto">${esc(l.v2 || "")}</span></span>`;
    if (l.k !== "txt") return `<span class="pz-stk ${l.d ? "dk" : ""}" ${dir}>${ic(l.k)}<span>${v}</span></span>`;
    const s = `font:${FONT[l.f]};font-size:calc(var(--u)*${l.s});line-height:1.5;`;
    if (l.st === "box") return `<span style="${s}" ${dir}><span class="pz-bxd" style="background:${l.c};color:${dark(l.c) ? "#fff" : "#1c1424"}">${v}</span></span>`;
    if (l.st === "glass") return `<span style="${s}" ${dir}><span class="pz-bxd" style="background:rgba(10,7,16,.5);color:${l.c}">${v}</span></span>`;
    return `<span class="pz-tx ${l.st === "gold" ? "au" : ""}" ${dir} style="${s}${l.st === "glow" ? `color:#fff;text-shadow:0 0 .12em #fff,0 0 .35em ${l.c},0 0 .8em ${l.c}` : l.st === "gold" ? "" : `color:${l.c};text-shadow:0 .05em .22em rgba(0,0,0,.45)`}">${v}</span>`;
  }
  function comp(m, e, media) {
    const el = document.createElement("div"); el.className = "pz-cmp"; el._m = m; el._e = e;
    el.innerHTML = `<div class="bgx"></div><div class="bx"><div class="mv"></div>${m.lite ? "" : "<i></i><i></i><i></i><i></i>"}</div><svg class="dr" viewBox="0 0 900 1600" preserveAspectRatio="none"></svg><div class="ly"></div>`;
    q(".mv", el).append((el._v = media)); paint(el); return el;
  }
  function paint(el) {
    const e = el._e, m = el._m, raw = el._raw, f = fit(e, m.r0), bg = q(".bgx", el), mv = q(".mv", el), key = e.r < .57 ? "" : e.bg + "|" + (e.bg === "blur" ? (m.kind === "txt" ? e.sc : m.src) : "");
    q(".bx", el).style.height = 56.25 / e.r + "%";
    if (el._bg !== key) { el._bg = key; bg.hidden = !key; bg.className = "bgx" + (e.bg === "blur" ? " bl" : ""); const u = e.bg === "blur" ? (m.kind === "txt" ? silkUrl(e.sc) : m.src) : e.bg === "black" ? "" : silkUrl(e.bg); bg.style.backgroundImage = u ? `url("${u}")` : ""; if (key && !u && e.bg !== "blur" && e.bg !== "black") covers().then(() => { el._bg = null; paint(el); }, () => {}); }
    if (m.kind === "txt" && el._sc !== e.sc) { el._sc = e.sc; el._v.src = silkUrl(e.sc); }
    mv.style.cssText = `width:${f.mw * 100}%;height:${f.mh / f.H * 100}%;left:${50 + e.x}%;top:${50 + e.y}%;transform:translate(-50%,-50%) rotate(${e.rot}deg) scale(${f.k * e.flip},${f.k});filter:${raw ? "none" : filterCss(e)}`;
    const T = tints(e); qa(".bx>i", el).forEach((i, n) => { const [c, o, mode] = T[n]; i.style.cssText = raw || o <= 0 || c === "none" ? "display:none" : `opacity:${Math.min(1, o)};mix-blend-mode:${mode};background:${c === "v" ? "radial-gradient(75% 62% at 50% 50%,transparent 45%,#000)" : c}`; });
    q("svg.dr", el).innerHTML = raw ? "" : e.dr.map((d) => (d.g ? `<path d="${d.p}" stroke="${d.c}" stroke-opacity=".35" stroke-width="${d.w * 2.8}"/>` : "") + `<path d="${d.p}" stroke="${d.g ? "#fff" : d.c}" stroke-opacity="${d.o}" stroke-width="${d.w}"/>`).join("");
    q(".ly", el).innerHTML = raw ? "" : e.ls.map((l, i) => `<div class="pz-lay${el._sel === i ? " sel" : ""}" data-l="${i}" style="left:${l.x * 100}%;top:${l.y * 100}%;transform:translate(-50%,-50%) rotate(${l.r || 0}deg) scale(${l.z || 1})">${layHtml(l)}</div>`).join("");
  }
  const timed = (e) => e.ls.some((l) => l.a0 || (l.a1 ?? 1) < 1);
  function layTimes(el, p) { const e = el._e; p = clamp(p || 0, 0, 1); qa(".pz-lay", el).forEach((n, i) => { const l = e.ls[i]; if (l && (l.a0 || (l.a1 ?? 1) < 1)) n.style.visibility = el._sel === i || (p >= (l.a0 || 0) && p <= (l.a1 ?? 1)) ? "" : "hidden"; }); }

  /* ================= the same drawing, painted into a real picture ================= */
  const mul = (A, B) => A.map((_, i) => { const r = i / 3 | 0, c = i % 3; return A[r * 3] * B[c] + A[r * 3 + 1] * B[c + 3] + A[r * 3 + 2] * B[c + 6]; });
  function matrix(n) {   // colour, sepia, grey and hue in one step (the numbers of the CSS filters)
    const s = n.s, p = 1 - Math.min(1, n.p), g = 1 - Math.min(1, n.g), a = n.h * Math.PI / 180, C = Math.cos(a), S = Math.sin(a);
    const sat = [.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s];
    const sep = [.393 + .607 * p, .769 - .769 * p, .189 - .189 * p, .349 - .349 * p, .686 + .314 * p, .168 - .168 * p, .272 - .272 * p, .534 - .534 * p, .131 + .869 * p];
    const gry = [.2126 + .7874 * g, .7152 - .7152 * g, .0722 - .0722 * g, .2126 - .2126 * g, .7152 + .2848 * g, .0722 - .0722 * g, .2126 - .2126 * g, .7152 - .7152 * g, .0722 + .9278 * g];
    const hue = [.213 + C * .787 - S * .213, .715 - C * .715 - S * .715, .072 - C * .072 + S * .928, .213 - C * .213 + S * .143, .715 + C * .285 + S * .14, .072 - C * .072 - S * .283, .213 - C * .213 - S * .787, .715 - C * .715 + S * .715, .072 + C * .928 + S * .072];
    return mul(hue, mul(gry, mul(sep, sat)));
  }
  let G = null, Gc = null, Gu = null;   // quick, on the graphics chip
  function gradeGl(c, n) {
    if (G === 0) return null;
    try {
      if (!G) {
        Gc = cv(c.width, c.height); G = Gc.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false }) || 0; if (!G) return null;
        const sh = (ty, s) => { const o = G.createShader(ty); G.shaderSource(o, s); G.compileShader(o); return o; }, p = G.createProgram();
        G.attachShader(p, sh(G.VERTEX_SHADER, "attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;gl_Position=vec4(a,0.,1.);}"));
        G.attachShader(p, sh(G.FRAGMENT_SHADER, "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 p;uniform sampler2D t;uniform float b,c;uniform mat3 m;void main(){vec3 x=clamp(texture2D(t,p).rgb*b,0.,1.);x=clamp((x-.5)*c+.5,0.,1.);gl_FragColor=vec4(clamp(m*x,0.,1.),1.);}"));
        G.linkProgram(p); if (!G.getProgramParameter(p, G.LINK_STATUS)) { G = 0; return null; } G.useProgram(p);
        G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.bindAttribLocation(p, 0, "a"); const at = G.getAttribLocation(p, "a"); G.enableVertexAttribArray(at); G.vertexAttribPointer(at, 2, G.FLOAT, false, 0, 0);
        G.bindTexture(G.TEXTURE_2D, G.createTexture()); [[G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE], [G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR]].forEach(([a, b]) => G.texParameteri(G.TEXTURE_2D, a, b)); G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, true);
        Gu = { b: G.getUniformLocation(p, "b"), c: G.getUniformLocation(p, "c"), m: G.getUniformLocation(p, "m") };
      }
      if (Gc.width !== c.width || Gc.height !== c.height) { Gc.width = c.width; Gc.height = c.height; }
      const M = matrix(n); G.viewport(0, 0, c.width, c.height); G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, c); G.uniform1f(Gu.b, n.b); G.uniform1f(Gu.c, n.c); G.uniformMatrix3fv(Gu.m, false, new Float32Array([M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]])); G.drawArrays(G.TRIANGLE_STRIP, 0, 4);
      if (G.isContextLost() || G.getError()) { G = null; return null; } return Gc;
    } catch { G = 0; return null; }
  }
  function grade(c, g, n) {
    if (plainN(n)) return; const o = gradeGl(c, n); if (o) { g.drawImage(o, 0, 0); return; }
    const d = g.getImageData(0, 0, c.width, c.height), x = d.data, M = matrix(n), T = new Float32Array(256); for (let i = 0; i < 256; i++) T[i] = clamp((clamp(i * n.b, 0, 255) - 127.5) * n.c + 127.5, 0, 255);
    for (let i = 0; i < x.length; i += 4) { const r = T[x[i]], h = T[x[i + 1]], b = T[x[i + 2]]; x[i] = M[0] * r + M[1] * h + M[2] * b; x[i + 1] = M[3] * r + M[4] * h + M[5] * b; x[i + 2] = M[6] * r + M[7] * h + M[8] * b; } g.putImageData(d, 0, 0);
  }
  // put(g, x, y, w, h) draws the photo or the moment of the video
  function paintBox(c, e, n, W, H, put) {
    const g = c.getContext("2d"), f = fit(e, n); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.imageSmoothingQuality = "high";
    g.save(); g.translate(W / 2 + e.x / 100 * W, H / 2 + e.y / 100 * H); g.rotate(f.a); g.scale(f.k * e.flip, f.k); put(g, -f.mw * W / 2, -f.mh * W / 2, f.mw * W, f.mh * W); g.restore(); grade(c, g, numbers(e));
    for (const [col, o, mode] of tints(e)) { if (o <= 0 || col === "none") continue; g.save(); g.globalAlpha = Math.min(1, o); g.globalCompositeOperation = mode === "normal" ? "source-over" : mode; if (col === "v") { g.translate(W / 2, H / 2); g.scale(W * .75, H * .62); const v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(.45, "rgba(0,0,0,0)"); v.addColorStop(1, "#000"); g.fillStyle = v; g.fillRect(-1, -1, 2, 2); } else { g.fillStyle = col; g.fillRect(0, 0, W, H); } g.restore(); }
    return c;
  }
  function soft(c, r) {   // a soft copy (3 × box blur; works in every browser)
    const g = c.getContext("2d"), X = c.width, Y = c.height, d = g.getImageData(0, 0, X, Y); let a = d.data, b = new Uint8ClampedArray(a.length); const D = r * 2 + 1;
    for (let z = 0; z < 6; z++) { const hz = z % 2 === 0, L = hz ? X : Y, M = hz ? Y : X, st = hz ? 4 : X * 4, ln = hz ? X * 4 : 4; for (let m = 0; m < M; m++) for (let k = 0; k < 3; k++) { let s = 0; const at = (i) => a[m * ln + clamp(i, 0, L - 1) * st + k]; for (let i = -r; i <= r; i++) s += at(i); for (let i = 0; i < L; i++) { b[m * ln + i * st + k] = s / D; s += at(i + r + 1) - at(i - r); } } for (let i = 3; i < b.length; i += 4) b[i] = 255; [a, b] = [b, a]; }
    d.data.set(a); g.putImageData(d, 0, 0); return c;
  }
  async function behind(e, n, W, H, put) {
    const c = cv(W, H), g = c.getContext("2d"); g.fillStyle = "#07050b"; g.fillRect(0, 0, W, H); if (e.bg === "black") return c;
    if (e.bg !== "blur") { try { await covers(); g.drawImage(ProCovers.paint("silk-" + e.bg, W, H), 0, 0); } catch {} return c; }
    const s = cv(90, 160), x = s.getContext("2d"), w0 = 104.4, h0 = 185.6, big = n > .5625, a = big ? h0 * n : w0, b = big ? h0 : w0 / n; put(x, 45 - a / 2, 80 - b / 2, a, b); soft(s, 5); g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, W, H); g.fillStyle = "rgba(0,0,0,.38)"; g.fillRect(0, 0, W, H); return c;
  }
  const rr = (g, x, y, a, b, r) => { r = Math.min(r, a / 2, b / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + a, y, x + a, y + b, r); g.arcTo(x + a, y + b, x, y + b, r); g.arcTo(x, y + b, x, y, r); g.arcTo(x, y, x + a, y, r); g.closePath(); };
  // the lines a text really has on the screen, so the picture breaks them at the same words
  function lines(n) {
    const s = n.data, rg = document.createRange(), out = []; let cur = null, par = 0;
    for (let i = 0; i < s.length;) {
      const j = i + String.fromCodePoint(s.codePointAt(i)).length, ch = s.slice(i, j);
      if (ch === "\n") { cur = null; par = j; } else if (!/\s/.test(ch)) { rg.setStart(n, i); rg.setEnd(n, j); const a = rg.getClientRects(), r = a[a.length - 1]; if (r) { if (!cur || Math.abs(r.top - cur.y) > r.height * .5) out.push((cur = { y: r.top, h: r.height, l: r.left, r: r.right, a: i, par })); cur.l = Math.min(cur.l, r.left); cur.r = Math.max(cur.r, r.right); cur.b = j; } }
      i = j;
    }
    return out.map((o) => { const e = s.indexOf("\n", o.par), d = rtl(s.slice(o.par, e < 0 ? undefined : e)) ? "rtl" : "ltr"; return { ...o, d, s: s.slice(o.a, o.b) }; });
  }
  const shotSvg = (inner, s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 64 64"><defs>${DEFS}</defs>${inner}</svg>`); });
  async function drawNode(g, el, R, l, k) {   // k = how large one CSS pixel is in the picture (shadows don't grow by themselves)
    const cs = getComputedStyle(el), px = parseFloat(cs.fontSize);
    if (el.classList.contains("pz-orn")) { const r = el.firstElementChild.getBoundingClientRect(), i = await shotSvg(ORN[l.v], Math.min(1400, Math.ceil(r.width * k))); if (i) { g.save(); g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 15 * k; g.shadowOffsetY = 6.5 * k; g.drawImage(i, r.left - R.left, r.top - R.top, r.width, r.height); g.restore(); } return; }
    if (el.classList.contains("pz-bxd")) { g.fillStyle = cs.backgroundColor; for (const r of el.getClientRects()) { rr(g, r.left - R.left, r.top - R.top, r.width, r.height, px * .34); g.fill(); } }
    if (el.classList.contains("pz-stk")) { const r = el.getBoundingClientRect(); g.fillStyle = cs.backgroundColor; rr(g, r.left - R.left, r.top - R.top, r.width, r.height, parseFloat(cs.borderTopLeftRadius)); g.fill(); }
    if (el.tagName.toLowerCase() === "svg") { const r = el.getBoundingClientRect(); g.save(); g.translate(r.left - R.left, r.top - R.top); g.scale(r.width / 24, r.height / 24); g.strokeStyle = cs.color; g.lineWidth = 1.6; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D(el.firstElementChild.getAttribute("d"))); g.restore(); return; }
    for (const n of el.childNodes) {
      if (n.nodeType === 1) { await drawNode(g, n, R, l, k); continue; } if (n.nodeType !== 3) continue;
      g.save(); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; const m = g.measureText("Aگ"), up = m.fontBoundingBoxAscent || px * .95, dn = m.fontBoundingBoxDescent || px * .4;
      const put = () => { for (const o of lines(n)) { g.direction = o.d; g.fillText(o.s, o.l - R.left, o.y - R.top + (o.h - up - dn) / 2 + up); } }, sh = (c, b, y = 0) => { g.shadowColor = c; g.shadowBlur = b * px * k; g.shadowOffsetY = y * px * k; };
      const st = l.k === "txt" && el.classList.contains("pz-tx") ? l.st : "";
      if (st === "gold") { const r = el.getBoundingClientRect(), a = r.width, b = r.height, L = (a * .985 + b * .174) / 2, X = r.left - R.left + a / 2, Y = r.top - R.top + b / 2, f = g.createLinearGradient(X - L * .985, Y - L * .174, X + L * .985, Y + L * .174); [[0, "#b98532"], [.35, "#fff3cf"], [.55, "#e4c27a"], [.75, "#fff3cf"], [1, "#b98532"]].forEach(([p, c]) => f.addColorStop(p, c)); g.fillStyle = f; sh("rgba(0,0,0,.5)", .1, .06); put(); }
      else if (st === "glow") { g.fillStyle = "#fff"; for (const b of [.8, .35]) { sh(l.c, b); put(); } sh("#fff", .12); put(); }
      else { g.fillStyle = cs.color; if (st === "plain") sh("rgba(0,0,0,.45)", .22, .05); put(); }
      g.restore();
    }
  }
  const fonts = (ls) => Promise.race([Promise.all([...ls.filter((l) => l.k === "txt").map((l) => document.fonts.load(FONT[l.f].replace("1em", "40px"), l.v || "A")), document.fonts.load("700 40px Vazirmatn", "Aگ"), document.fonts.load("700 40px 'Noto Kufi Arabic'", "Aگ")].map((x) => x.catch(() => {}))), wait(5000)]);
  async function drawLays(g, W, ls) {
    if (!ls.length) return; const box = document.createElement("div"), S = W / 1080; box.className = "pz-cmp pz-off"; document.body.append(box);
    try {
      for (const l of ls) { box.innerHTML = `<div class="pz-lay" style="left:0;top:0">${layHtml(l)}</div>`; const n = box.firstElementChild, R = n.getBoundingClientRect(), z = l.z || 1; g.save(); g.scale(S, S); g.translate(l.x * 1080, l.y * 1920); g.rotate((l.r || 0) * Math.PI / 180); g.scale(z, z); g.translate(-R.width / 2, -R.height / 2); for (const c of n.children) await drawNode(g, c, R, l, S * z); g.restore(); }
    } finally { box.remove(); }
  }
  function drawLines(g, W, H, e) { g.save(); g.scale(W / 900, H / 1600); g.lineCap = g.lineJoin = "round"; for (const d of e.dr) { const p = new Path2D(d.p); if (d.g) { g.globalAlpha = .35; g.strokeStyle = d.c; g.lineWidth = d.w * 2.8; g.stroke(p); } g.globalAlpha = d.o; g.strokeStyle = d.g ? "#fff" : d.c; g.lineWidth = d.w; g.stroke(p); } g.restore(); }
  async function picture(e, n, W, put) {
    const H = Math.round(W / .5625), c = cv(W, H), g = c.getContext("2d"), h = Math.min(H, Math.round(W / e.r)); await fonts(e.ls);
    if (h < H - 1) g.drawImage(await behind(e, n, W, H, put), 0, 0); g.drawImage(paintBox(cv(W, h), e, n, W, h, put), 0, Math.round((H - h) / 2)); drawLines(g, W, H, e); await drawLays(g, W, e.ls); return c;
  }
  async function bake(m, e, W, still) {
    let src = still || m.cv; if (m.kind === "txt") { await covers(); src = ProCovers.paint("silk-" + e.sc, W, Math.round(W / .5625)); }
    const c = await picture(e, src.width / src.height, W, (g, x, y, a, b) => g.drawImage(src, x, y, a, b));
    for (const k of [.9, .82, .72, .6]) { const b = await blobOf(c, k); if (b.size < 9.4e5) return b; }
    const s = cv(720, 1280); s.getContext("2d").drawImage(c, 0, 0, 720, 1280); return blobOf(s, .7);
  }
  /* a video being saved to the phone (save-post.js): every moment of it, drawn as in the feed */
  async function film(edit, vw, vh) {
    const o = read(edit), e = o?.c; if (!e) return null; const W = Math.max(720, Math.min(1080, Math.round((e.r < vw / vh ? vh * e.r : vw) / 2) * 2)), H = Math.round(W / .5625 / 2) * 2, h = Math.min(H, Math.round(W / e.r)), n = vw / vh, box = cv(W, h), still = e.ls.filter((l) => !l.a0 && (l.a1 ?? 1) >= 1), mov = e.ls.filter((l) => !still.includes(l)), top = cv(W, H); await fonts(e.ls);
    drawLines(top.getContext("2d"), W, H, e); await drawLays(top.getContext("2d"), W, still); const some = []; for (const l of mov) { const c = cv(W, H); await drawLays(c.getContext("2d"), W, [l]); some.push([l, c]); }
    const len = Math.max(.1, o.b - o.a); let bg = null, t0 = null;
    return { w: W, h: H, async draw(g, s) { const put = (x, a, b, c, d) => s.draw(x, a, b, c, d); if (h < H - 1) { bg = bg || (await behind(e, n, W, H, put)); g.drawImage(bg, 0, 0); } g.drawImage(paintBox(box, e, n, W, h, put), 0, Math.round((H - h) / 2)); g.drawImage(top, 0, 0); if (t0 === null) t0 = s.timestamp; const p = o.b ? (s.timestamp - t0) / len : 0; for (const [l, c] of some) if (p >= (l.a0 || 0) && p <= (l.a1 ?? 1)) g.drawImage(c, 0, 0); } };
  }

  /* ================= sound: the tunes and one's own voice ================= */
  const Snd = {
    c: null, g: null, t: 0, s: null, vt: 0,
    ctx() { try { this.c = this.c || new (window.AudioContext || window.webkitAudioContext)(); if (this.c.state !== "running") this.c.resume()?.catch?.(() => {}); } catch {} return this.c; },
    tune(k, vol) {
      this.hush(); const A = TUNE[k] && this.ctx(); if (!A) return; const g = (this.g = A.createGain()); g.gain.value = vol / 260; g.connect(A.destination); const [ch, st] = TUNE[k]; let i = 0;
      const hit = () => {
        if (A.state !== "running") return; const c = ch[Math.floor(i / 8) % ch.length], f = c[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]] * (i % 3 ? 1 : 2), o = A.createOscillator(), e = A.createGain(), n = A.currentTime; o.type = "sine"; o.frequency.value = f; e.gain.setValueAtTime(0, n); e.gain.linearRampToValueAtTime(.8, n + .02); e.gain.exponentialRampToValueAtTime(.001, n + 1.5); o.connect(e).connect(g); o.start(n); o.stop(n + 1.6);
        if (i % 8 === 0) c.slice(0, 3).forEach((x) => { const p = A.createOscillator(), y = A.createGain(); p.type = "triangle"; p.frequency.value = x / 2; y.gain.setValueAtTime(0, n); y.gain.linearRampToValueAtTime(.22, n + .7); y.gain.linearRampToValueAtTime(0, n + st * 8 + .6); p.connect(y).connect(g); p.start(n); p.stop(n + st * 8 + .7); }); i++;
      };
      hit(); this.t = setInterval(hit, st * 1000);
    },
    vol(v) { if (this.g) this.g.gain.value = v / 260; },
    hush() { clearInterval(this.t); try { this.g?.disconnect(); } catch {} this.g = null; },
    voice(buf, again, from = 0) { this.mum(); const A = buf && from < buf.duration && this.ctx(); if (!A) return; const s = A.createBufferSource(), g = A.createGain(); g.gain.value = 1.2; s.buffer = buf; s.connect(g).connect(A.destination); s.onended = () => { if (again && this.s === s) this.vt = setTimeout(() => this.voice(buf, true), 1200); }; s.start(0, from); this.s = s; },
    mum() { clearTimeout(this.vt); const s = this.s; this.s = null; try { s?.stop(); } catch {} },
    stop() { this.hush(); this.mum(); },
  };

  /* ================= pages on top of the app; the phone's Back closes them one by one ================= */
  let root = null, STK = [], quit = false, trash = []; const early = new Set();   // early = files that go already while the words are written
  const top = () => STK[STK.length - 1], back = () => { if (STK.length) history.back(); };
  function push(el, o = {}) { STK.push(Object.assign(o, { el })); history.pushState({ pv: 1, ps: STK.length }, ""); return el; }
  addEventListener("popstate", (e) => {
    if (!STK.length) return; const d = e.state?.ps || 0;
    while (STK.length > d) { const x = top(), ask = quit ? null : x.guard?.(); if (ask) { history.pushState({ pv: 1, ps: STK.length }, ""); ask(); return; } STK.pop(); x.leave?.(); x.el.remove(); }
    quit = false; if (STK.length) top().back?.(); else end();
  });
  function end() { if (!root) return; visualViewport?.removeEventListener("resize", size); visualViewport?.removeEventListener("scroll", size); Snd.stop(); root.remove(); root = null; STK = []; quit = false; early.forEach((x) => x.drop()); early.clear(); trash.forEach((u) => URL.revokeObjectURL(u)); trash = []; }
  async function closeAll(to = 0) { if (STK.length <= to) return; quit = true; history.go(to - STK.length); for (let i = 0; i < 30 && STK.length > to; i++) await wait(30); if (STK.length > to) { while (STK.length > to) { const x = STK.pop(); x.leave?.(); x.el.remove(); } quit = false; if (!to) end(); } }
  // the keyboard must not cover the page (phones don't make the page smaller by themselves)
  function size() { const v = visualViewport; if (!root || !v || v.scale > 1.05) return; const k = innerHeight - v.height > 90; root.style.height = k ? v.height + "px" : ""; root.style.top = k ? v.offsetTop + "px" : ""; }
  function page(html, cls, o) { const p = document.createElement("section"); p.className = "pz-pg " + cls; p.innerHTML = html; root.append(p); p.addEventListener("click", (e) => { if (e.target.closest("[data-x]")) back(); }); return push(p, o); }
  function sheet(html, o) { const b = document.createElement("div"); b.className = "pz-bd"; b.innerHTML = `<div class="pz-sh" role="dialog">${html}</div>`; root.append(b); b.addEventListener("click", (e) => { if (e.target === b || e.target.closest("[data-x]")) back(); }); return push(b, o); }
  const bar = (n) => `<div class="pz-bar"><button type="button" class="pz-ib" data-x aria-label="${esc(t("close"))}">${ic("back", "pz-fl")}</button><h2>${n}</h2><span class="pz-ib"></span></div>`;
  const slide = (id, n, v, a, b, f) => `<label class="pz-sl"><span>${n}</span><input type="range" data-r="${id}" min="${a}" max="${b}" value="${v}"><output>${f ? f(v) : v}</output></label>`;
  const onSlide = (r, id, fn, f) => { const i = q(`[data-r="${id}"]`, r); i?.addEventListener("input", () => { i.nextElementSibling.textContent = f ? f(+i.value) : i.value; fn(+i.value); }); };
  const slideTo = (r, id, v) => { const i = q(`[data-r="${id}"]`, r); if (i) { i.value = v; i.nextElementSibling.textContent = Math.round(v); } };
  function gest(el, h) {   // one finger moves, two fingers zoom and turn, the wheel zooms on a computer
    const pts = new Map(); let d0 = 0, a0 = 0; const two = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), Math.atan2(b.y - a.y, b.x - a.x) * 57.296]; };
    el.addEventListener("pointerdown", (e) => { try { el.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) h.start(e); if (pts.size === 2) { [d0, a0] = two(); h.two?.(); } });
    el.addEventListener("pointermove", (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (pts.size === 1) h.move(dx, dy, e); else if (pts.size === 2) { const [d, a] = two(); let r = a - a0; r = ((r + 540) % 360) - 180; h.pinch(d / (d0 || 1), r); d0 = d; a0 = a; } });
    const up = (e) => { if (pts.delete(e.pointerId) && !pts.size) h.end(e); }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", (e) => { e.preventDefault(); h.pinch(e.deltaY < 0 ? 1.05 : .953, 0); h.end(e, true); }, { passive: false });
  }
  function pick(accept, cb) { const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.style.display = "none"; i.onchange = () => { if (i.files[0]) cb(i.files[0]); i.remove(); }; (root || document.body).append(i); i.click(); }

  /* ---------- what the server can keep (update-77): how large an edit may be, and who sees a post ---------- */
  let LIM = 0, asked = null;
  const rules = () => (asked = asked || Promise.resolve(sb.rpc("post_rules")).then((r) => { if (!r.error) LIM = Number(r.data) || 0; else if (!/PGRST202|42883|404/.test(r.error.code || "")) asked = null; }, () => { asked = null; }));

  /* ================= 1) photo, video or text ================= */
  async function start(cap = "") {
    if (root) return; if (profile?.banned) return toast(t("e_banned"));
    const sh = document.getElementById("sheet"), was = sh && !sh.hidden; closeSheet(); if (was) await Promise.race([new Promise((r) => addEventListener("popstate", () => setTimeout(r, 0), { once: true })), wait(400)]);
    if (root) return; try { pauseReels(); } catch {} rules(); css(); root = document.createElement("div"); root.id = "pz"; document.body.append(root); visualViewport?.addEventListener("resize", size); visualViewport?.addEventListener("scroll", size);
    const p = page(`${bar(esc(t("pp_newPost")))}<div class="pz-big"><button type="button" data-j="img">${ic("img")}${we("img")}</button><button type="button" data-j="vid">${ic("vid")}${we("vid")}</button><button type="button" data-j="txt">${ic("text")}${we("txt")}</button></div>
      <div class="pz-sec"><h2>${we("onc")}</h2></div><div class="pz-gal">${SILK.map((k) => `<button type="button" data-s="${k}" aria-label="${esc(w(k === "night" ? "night" : k))}"><b>Aa</b></button>`).join("")}</div>`, "scr");
    let busy = false; const go = async (b, fn) => { if (busy) return; busy = true; b?.classList.add("wt"); try { await fn(); } finally { busy = false; b?.classList.remove("wt"); } };
    j("img", p).onclick = (e) => { const b = e.currentTarget; pick("image/*", (f) => go(b, () => openPhoto(f, cap))); }; j("vid", p).onclick = (e) => { const b = e.currentTarget, pl = players(); pick("video/*", (f) => go(b, () => openVideo(f, cap, pl))); };
    const text = async (k) => { try { await covers(); } catch { return toast(t("error")); } openEditor({ kind: "txt", r0: .5625, src: "" }, { sc: k }, cap, "txt"); };
    j("txt", p).onclick = (e) => go(e.currentTarget, () => text("night")); qa("[data-s]", p).forEach((b) => (b.onclick = () => go(b, () => text(b.dataset.s))));
    covers().then(async () => { for (const b of qa("[data-s]", p)) { if (!b.isConnected) return; const i = new Image(); i.alt = ""; i.src = silkUrl(b.dataset.s); b.prepend(i); await wait(0); } }, () => {});
  }
  const tiny = (c) => { const k = 130 / Math.min(c.width, c.height), s = cv(c.width * k, c.height * k); s.getContext("2d").drawImage(c, 0, 0, s.width, s.height); return s.toDataURL("image/jpeg", .8); };
  async function openPhoto(f, cap) {
    const u = URL.createObjectURL(f), i = new Image(); i.src = u;
    try { await new Promise((ok, no) => { i.onload = ok; i.onerror = no; }); if (!i.naturalWidth) throw 0; } catch { URL.revokeObjectURL(u); return toast(w("badi")); }
    const k = Math.min(1, 2160 / Math.max(i.naturalWidth, i.naturalHeight)), c = cv(i.naturalWidth * k, i.naturalHeight * k), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    const src = URL.createObjectURL(await blobOf(c, .93)); trash.push(src); if (!root) return; const r0 = c.width / c.height, r = clamp(r0, .5625, 1.91); openEditor({ kind: "img", r0, src, cv: c, tiny: tiny(c) }, { r: r < .62 ? .5625 : r }, cap);
  }
  /* 🔊 two players made while the finger is on "Video": an iPhone lets only a player that was started by a touch play with sound later */
  const players = () => [0, 1].map(() => { const v = document.createElement("video"); v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; try { v.play()?.catch?.(() => {}); } catch {} return v; });
  async function openVideo(f, cap, pl) {
    if (f.size > VIDEO_MAX_MB * 1048576) return toast(t("videoTooBig")); const url = URL.createObjectURL(f), m = { kind: "vid", url, file: f, dur: 0, r0: 1, vos: {}, main: pl?.[0], hid: pl?.[1] }; trash.push(url);
    let c, at = 0; try { await getReady(m); if (m.dur > VIDEO_MAX_SEC + 1) return toast(t("videoTooLong")); [c, at] = await still(m); } catch { return toast(w("badv")); }
    rest(m); m.src = c.toDataURL("image/jpeg", .85); m.tiny = tiny(c); if (!root) return; const r = clamp(m.r0, .5625, 1.91); openEditor(m, { r: r < .62 ? .5625 : r, cv: at / m.dur }, cap, "trim");
  }
  // the first picture that is not black (many videos begin dark): shown until the video runs, and its cover if nobody chooses another one
  const light = (c) => { try { const s = cv(16, 16), g = s.getContext("2d"); g.drawImage(c, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / 768; } catch { return 99; } };
  async function still(m) { let best = null; for (const s of [Math.min(.2, m.dur / 3), Math.min(1, m.dur * .2), m.dur * .3, m.dur * .55]) { const c = await frameAt(m, s, 540), n = light(c); if (!best || n > best[2]) best = [c, s, n]; if (n > 16) break; } return best; }
  /* a hidden player gives the still pictures of a video */
  const once = (v, ev, ms) => new Promise((ok) => { const f = () => { v.removeEventListener(ev, f); ok(true); }; v.addEventListener(ev, f); setTimeout(() => { v.removeEventListener(ev, f); ok(false); }, ms); });
  async function getReady(m) {
    const v = (m.hv = m.hid = m.hid || document.createElement("video")); v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; const bad = new Promise((_, no) => { v.onerror = () => no(new Error("video")); }); v.src = m.url; v.load();
    const p = once(v, "loadeddata", 12000); v.play()?.then(() => v.pause(), () => {}); if (!(await Promise.race([p, bad])) || !v.videoWidth) throw new Error("video"); v.pause(); m.r0 = v.videoWidth / v.videoHeight; m.dur = v.duration;
    if (!Number.isFinite(m.dur)) { v.currentTime = 1e7; await once(v, "seeked", 4000); m.dur = Number.isFinite(v.duration) ? v.duration : v.currentTime; v.currentTime = 0; await once(v, "seeked", 1500); }   // (some recorded videos don't say how long they are)
    if (!(m.dur > 0)) throw new Error("video");
  }
  let fq = Promise.resolve();
  const frameAt = (m, s, W) => (fq = fq.then(async () => {
    clearTimeout(m.rt); if (!m.hv) try { await getReady(m); } catch (x) { console.warn("still", x); }
    const v = m.hv, c = cv(W, W / m.r0), to = clamp(s, 0, Math.max(0, m.dur - .05)), paint = () => { try { c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); } catch {} };
    if (v && Math.abs(v.currentTime - to) > .02) { const p = once(v, "seeked", 2500); v.currentTime = to; await p; }
    if (v) { paint(); if (light(c) < 2) { await wait(140); paint(); } }   // (some phones say "there" a moment before the picture really is)
    m.rt = setTimeout(() => { fq = fq.then(() => rest(m)); }, 1500); return c;
  }));
  // the hidden player gives the phone's video chip back: many phones can run only one or two big videos, and the one on the screen stayed black
  function rest(m) { clearTimeout(m.rt); const v = m.hv; if (!v) return; m.hv = null; v.onerror = null; v.pause(); v.removeAttribute("src"); v.load(); }

  /* the video in the editor: only the chosen part, at its speed */
  function drive(el) {
    const v = el._v; if (v.tagName !== "VIDEO") return; let on = false;
    const tm = setInterval(() => {
      if (!v.isConnected) { if (on) { clearInterval(tm); v.pause(); v.removeAttribute("src"); v.load(); } return; } on = true; const e = el._e, D = el._m.dur, a = e.a * D, b = e.z1 * D;
      if (v.playbackRate !== e.sp) v.playbackRate = e.sp;
      if (v._stop) { if (!v.paused) v.pause(); } else { if (v.readyState && (v.ended || v.currentTime >= b - .03 || v.currentTime < a - .25)) { v.currentTime = a; el._loop?.(); } if (v.paused) play(v); }   // (never wait for the video to be loaded first: an iPhone loads nothing before "play")
      el._quiet?.(!!v._mt && v.muted && e.vol > 0);
      if (timed(e)) layTimes(el, (v.currentTime - a) / Math.max(.1, b - a)); el._cb?.(v.currentTime, D);
    }, 60);
  }
  // one try at a time; without sound only when the phone refuses the sound (_mt), not when a try was just cut short
  function play(v) {
    if (v._try || Date.now() < (v._next || 0)) return; v._try = true; const done = (x) => { v._try = false; if (!x) return; v._next = Date.now() + 250; if (x.name === "NotAllowedError" && !v.muted) { v.muted = v._mt = true; v._next = 0; } };
    try { const p = v.play(); p ? p.then(() => done(), done) : done(); } catch (x) { done(x); }
  }
  function mediaEl(m, e, main) {
    if (m.kind !== "vid") { const i = new Image(); i.alt = ""; i.draggable = false; i.src = m.kind === "txt" ? silkUrl(e.sc) : m.src; return i; }
    const v = (main && m.main) || document.createElement("video"); v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.muted = true; if (m.src) { v.poster = m.src; v.style.background = `url("${m.src}") center/cover`; }   // (its still picture until it runs, never a black hole)
    let bad = 0; v.addEventListener("error", () => { if (!v.isConnected || !v.getAttribute("src") || ++bad > 4) return; setTimeout(() => { if (!v.isConnected) return; const at = v.currentTime || 0; v._try = false; v.src = m.url; v.load(); if (at > .3) v.addEventListener("loadedmetadata", () => { v.currentTime = at; }, { once: true }); }, 500 * bad); });   // (the phone's video chip was busy: once more)
    v.src = m.url; v.load(); return v;
  }

  /* ================= 2) the editor ================= */
  function openEditor(m, e0, cap, first) {
    const vid = m.kind === "vid", txt = m.kind === "txt"; m.vos = m.vos || {};
    let e = Object.assign(blank(), copy(e0)), hist = [JSON.stringify(e)], hi = 0, sel = -1, tool = "", snap = "", dr = { c: "#ffffff", w: 11, k: "pen" }, sure = false, rec = null;
    const TOOLS = [...(vid ? ["trim"] : []), "fl", "txt", "stk", "mus", "ad", ...(txt ? [] : ["crop"]), "draw", ...(vid ? ["cover"] : []), "bg"];
    const pg = page(`<div class="pz-et"><button type="button" class="pz-ib" data-x aria-label="${esc(t("close"))}">${ic("x")}</button><button type="button" class="pz-ib" data-j="un" aria-label="${we("undo")}">${ic("undo", "pz-fl")}</button><button type="button" class="pz-ib" data-j="re" aria-label="${we("redo")}">${ic("redo", "pz-fl")}</button><button type="button" class="pz-ib" data-j="cmp" aria-label="${we("cmp")}">${ic("eye")}</button>${vid ? `<button type="button" class="pz-ib" data-j="pp" aria-label="${we("play")}">${ic("pause")}</button>` : ""}<span class="g"></span><button type="button" class="pz-bt p sm" data-j="nx">${we("next")}</button></div>
      <div class="pz-est"><i class="gd v"></i><i class="gd h"></i><div class="trs">${ic("trash")}</div><div class="mt" hidden>${ic("mute")}</div></div><div class="pz-dock"></div>`, "ed", {
      guard: () => { if (tool) return () => j("no", dock)?.click(); if (hi > 0 && !sure) return ask; return null; }, leave: () => { rec?.stop(true); Snd.stop(); ro?.disconnect(); }, back: () => { if (el._share) { el._share = false; run(); sound(); } } });
    const lvl = STK.length, st = q(".pz-est", pg), dock = q(".pz-dock", pg), el = comp(m, e, mediaEl(m, e, true)); st.prepend(el);
    const fitIt = () => { const x = Math.min(st.clientWidth - 28, st.clientHeight * .5625); if (x > 0) { el.style.width = x + "px"; el.style.setProperty("--u", x / 100 + "px"); } }, ro = window.ResizeObserver ? new ResizeObserver(fitIt) : null; ro?.observe(st); fitIt();
    const ask = () => { const b = sheet(`<h2>${we("drop")}</h2><div class="pz-two"><button type="button" class="pz-bt p" data-x>${we("dropn")}</button><button type="button" class="pz-bt o" data-j="go">${we("dropy")}</button></div>`); j("go", b).onclick = () => { sure = true; closeAll(lvl - 1); }; };
    if (vid) { el._v.muted = false; drive(el); el._loop = () => { if (e.vo && !rec) Snd.voice(m.vos[e.vo]?.buf); }; 
      const loud = () => { const v = el._v; if (!v._mt || !v.muted || !e.vol || rec || el._share) return; v._mt = v.muted = false; if (!v._stop) v.play()?.catch((x) => { if (x?.name === "NotAllowedError") v.muted = v._mt = true; }); };   // the first touch anywhere brings the sound, if the phone refused it
      ["pointerdown", "touchend", "click"].forEach((n) => pg.addEventListener(n, loud, { capture: true, passive: true })); const mt = q(".mt", st); el._quiet = (on) => { if (mt.hidden === on) mt.hidden = !on; }; }
    const draw = () => { el._e = e; el._sel = sel; paint(el); }, hb = () => { j("un", pg).disabled = !hi; j("re", pg).disabled = hi >= hist.length - 1; };
    const sound = () => { Snd.stop(); if (e.mu) Snd.tune(e.mu, e.mv); if (e.vo) Snd.voice(m.vos[e.vo]?.buf, !vid); if (vid) { el._v.volume = e.vol / 100; el._v.muted = !e.vol; } };
    const commit = () => { const s = JSON.stringify(e); if (s === hist[hi]) return; hist = hist.slice(0, hi + 1); hist.push(s); hi++; hb(); }, jump = (d) => { if (!hist[hi + d]) return; const was = e.mu + e.vo; hi += d; e = JSON.parse(hist[hi]); sel = -1; tools(); draw(); hb(); if (was !== e.mu + e.vo) sound(); };
    j("un", pg).onclick = () => jump(-1); j("re", pg).onclick = () => jump(1); const cb = j("cmp", pg); cb.onpointerdown = () => { el._raw = true; draw(); }; cb.onpointerup = cb.onpointerleave = cb.onpointercancel = () => { if (el._raw) { el._raw = false; draw(); } }; cb.oncontextmenu = (x) => x.preventDefault();
    const signs = () => ["pp", "tp"].forEach((k) => { const b = j(k, pg); if (b) b.innerHTML = ic(el._v._stop ? "play" : "pause"); });
    const turn = () => { const v = el._v; v._stop = !v._stop; signs(); if (v._stop) { v.pause(); Snd.stop(); } else { sound(); play(v); } };
    j("pp", pg)?.addEventListener("click", turn);
    const run = () => { if (vid) { el._v._stop = false; signs(); } };

    /* --- hands on the picture --- */
    const xy = (ev) => { const r = el.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height, r]; }; let held = null, moved = 0, dead = false, line = null, at = {};
    const lim = () => hold(e, m.r0), free = (y) => [0, .13, -.13, .26, -.26, .39, -.39].map((d) => y + d).find((v) => v > .06 && v < .92 && !e.ls.some((l) => Math.abs(l.x - .5) < .15 && Math.abs(l.y - v) < .09)) ?? y;   // (a new one doesn't lie on another)
    gest(st, {
      start(ev) {
        moved = 0; dead = false; const n = document.elementsFromPoint(ev.clientX, ev.clientY).map((x) => x.closest?.(".pz-lay")).find((x) => x && el.contains(x)), [x, y] = xy(ev);
        if (tool === "draw") { line = { c: dr.c, w: dr.k === "mark" ? dr.w * 2.4 : dr.w, o: dr.k === "mark" ? .5 : 1, g: dr.k === "glow" ? 1 : 0, pts: [[Math.round(x * 900), Math.round(y * 1600)]] }; line.p = toPath(line.pts); e.dr.push(line); return; }
        held = n && !["crop", "trim", "cover"].includes(tool) ? +n.dataset.l : null; if (held !== null) { held = [held, sel === held]; sel = held[0]; at = { x: e.ls[sel].x, y: e.ls[sel].y }; draw(); }
      },
      two() { if (line) { e.dr.pop(); line = null; draw(); } },
      move(dx, dy, ev) {
        moved += Math.abs(dx) + Math.abs(dy); const [x, y, r] = xy(ev); if (line) { line.pts.push([Math.round(clamp(x, -.05, 1.05) * 900), Math.round(clamp(y, -.05, 1.05) * 1600)]); line.p = toPath(line.pts); return draw(); }
        if (held !== null && moved > 5) { const l = e.ls[sel]; at.x += dx / r.width; at.y += dy / r.height; l.x = Math.abs(at.x - .5) < .018 ? .5 : at.x; l.y = Math.abs(at.y - .5) < .013 ? .5 : at.y; q(".gd.v", st).classList.toggle("on", l.x === .5); q(".gd.h", st).classList.toggle("on", l.y === .5); const b = q(".trs", st); b.classList.add("on"); const z = b.getBoundingClientRect(); dead = Math.hypot(ev.clientX - z.left - z.width / 2, ev.clientY - z.top - z.height / 2) < 46; b.classList.toggle("hot", dead); draw(); }
        else if (held === null && tool === "crop") { e.x += dx / r.width * 100; e.y += dy / (r.width / e.r) * 100; lim(); draw(); }
      },
      pinch(s, a) { if (tool === "crop") { e.z = clamp(e.z * s, 1, 5); lim(); slideTo(dock, "z", e.z * 100); } else if (sel >= 0 && e.ls[sel]) { const l = e.ls[sel]; l.z = clamp((l.z || 1) * s, .3, 5); l.r = (l.r || 0) + a; const z = Math.round(l.r / 90) * 90; if (Math.abs(l.r - z) < 1.2) l.r = z; slideTo(dock, "lz", l.z * 100); moved += 9; } else return; draw(); },
      end(ev, wheel) {
        qa(".gd", st).forEach((g) => g.classList.remove("on")); q(".trs", st).classList.remove("on", "hot"); if (line) { line.p = toPath(thin(line.pts, 2)); delete line.pts; line = null; draw(); return; } if (wheel) { if (sel >= 0) commit(); return; }
        if (held !== null) { if (dead) { e.ls.splice(sel, 1); sel = -1; commit(); draw(); tools(); } else if (moved < 6) { if (held[1] && e.ls[sel].k === "txt") write(sel); else layPanel(); } else commit(); } else if (moved < 6 && sel >= 0 && tool === "lay") { commit(); sel = -1; tools(); draw(); } held = null;
      },
    });

    /* --- the row of tools, and the panel of one tool --- */
    function tools() { tool = ""; el._cb = null; dock.innerHTML = `<div class="pz-tls">${TOOLS.map((k) => `<button type="button" data-t="${k}">${ic(k === "txt" ? "text" : k)}${we(k)}</button>`).join("")}</div>`; qa("[data-t]", dock).forEach((b) => (b.onclick = () => open(b.dataset.t))); }
    function panel(name, html) {
      dock.innerHTML = `<div class="pz-pnl">${html}<div class="ft"><button type="button" class="pz-ib" data-j="no" aria-label="${we("res")}">${ic("x")}</button><h3>${name}</h3><button type="button" class="pz-ib gl" data-j="ya" aria-label="${we("done")}">${ic("ok")}</button></div></div>`; snap = JSON.stringify(e);
      j("no", dock).onclick = () => { rec?.stop(true); const snd = tool === "mus"; e = JSON.parse(snap); sel = -1; run(); tools(); draw(); if (snd) sound(); }; j("ya", dock).onclick = () => { rec?.stop(); commit(); sel = -1; run(); tools(); draw(); };
    }
    const chips = (list, on, a) => `<div class="pz-hs">${list.map(([k, n]) => `<button type="button" class="pz-ch ${k == on ? "on" : ""}" data-${a}="${k}">${n}</button>`).join("")}</div>`;
    const wire = (a, fn, r = dock) => { const all = qa(`[data-${a}]`, r); all.forEach((b) => (b.onclick = () => { all.forEach((x) => x.classList.toggle("on", x === b)); fn(b.dataset[a], b); })); };
    const small = () => (txt ? silkUrl(e.sc) : m.tiny), len = () => (e.z1 - e.a) * (m.dur || 0) / e.sp;
    const PN = {
      fl() {
        panel(we("fl"), `<div class="pz-flt">${Object.entries(FL).map(([k, f]) => `<button type="button" data-f="${k}" class="${e.fl === k ? "on" : ""}"><span class="th"><img alt="" src="${small()}" style="filter:${filterCss({ ...blank(), fl: k })}">${f[1] ? `<i style="background:${f[1]};opacity:${f[2] * 2};mix-blend-mode:${f[3]}"></i>` : ""}</span>${we(k)}</button>`).join("")}</div><div class="sp">${slide("fi", we("str"), e.fi, 0, 100)}</div>`);
        wire("f", (k, b) => { e.fl = k; b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); draw(); }); onSlide(dock, "fi", (v) => { e.fi = v; draw(); });
      },
      ad() {
        let k = "b"; panel(we("adt"), `<div class="pz-adj">${AD.map(([a, i]) => `<button type="button" data-a="${a}" class="${a === k ? "on" : ""}"><span class="c">${ic(i)}</span>${we("a" + a)}</button>`).join("")}</div><div class="sp" data-j="as"></div>`);
        const one = () => { const b = j("as", dock); b.innerHTML = slide("av", we("a" + k), e.ad[k], "fv".includes(k) ? 0 : -100, 100); onSlide(b, "av", (v) => { e.ad[k] = v; draw(); }); }; one(); wire("a", (x) => { k = x; one(); });
      },
      crop() {
        const RS = [[.5625, "9:16"], [.8, "4:5"], [1, "1:1"], [1.777, "16:9"]].map(([r, n]) => [r, `<bdi dir="ltr">${n}</bdi>`]), o = clamp(m.r0, .5625, 1.91); if (!RS.some((r) => Math.abs(r[0] - o) < .02)) RS.unshift([o, we("none")]); let z = Math.round(e.rot / 90) * 90; const f = (v) => v + "°";
        panel(we("crt"), chips(RS, e.r, "s") + slide("z", we("zoom"), Math.round(e.z * 100), 100, 500) + slide("ro", we("tilt"), Math.round(e.rot - z), -45, 45, f) + `<div class="pz-hs"><button type="button" class="pz-ch" data-j="r9">${ic("rot", "s")}${we("rot")}</button><button type="button" class="pz-ch" data-j="fx">${ic("flip", "s")}${we("mir")}</button><button type="button" class="pz-ch" data-j="ze">${ic("undo", "s pz-fl")}${we("res")}</button></div>`);
        wire("s", (v) => { e.r = +v; lim(); draw(); }); onSlide(dock, "z", (v) => { e.z = v / 100; lim(); draw(); }); onSlide(dock, "ro", (v) => { e.rot = z + v; lim(); draw(); }, f); j("r9", dock).onclick = () => { z += 90; e.rot += 90; lim(); draw(); }; j("fx", dock).onclick = () => { e.flip *= -1; draw(); }; j("ze", dock).onclick = () => { Object.assign(e, { z: 1, x: 0, y: 0, rot: 0, flip: 1 }); z = 0; slideTo(dock, "z", 100); slideTo(dock, "ro", 0); draw(); };
      },
      async bg() {
        try { await covers(); } catch {} const list = txt ? SILK : BGS, on = txt ? e.sc : e.bg;
        panel(we(txt ? "bg" : "bgt"), (!txt && e.r < .57 ? `<p class="mu">${we("bgh")}</p>` : "") + `<div class="pz-flt">${list.map((k) => `<button type="button" data-b="${k}" class="${on === k ? "on" : ""}"><span class="th">${k === "black" ? "" : `<img alt="" src="${k === "blur" ? m.tiny : silkUrl(k)}" ${k === "blur" ? 'style="filter:blur(5px);transform:scale(1.2)"' : ""}>`}</span>${we(k === "blur" || k === "black" ? "b" + k : k)}</button>`).join("")}</div>`);
        wire("b", (k) => { if (txt) e.sc = k; else { e.bg = k; if (e.r < .57) { const o = clamp(m.r0, .5625, 1.91); e.r = o > .6 ? o : .8; lim(); } } draw(); });
      },
      draw() {
        panel(we("draw"), `<div class="pz-hs">${["pen", "mark", "glow"].map((k) => `<button type="button" class="pz-ch ${dr.k === k ? "on" : ""}" data-k="${k}">${we(k)}</button>`).join("")}<button type="button" class="pz-ch" data-j="du">${ic("undo", "s pz-fl")}${we("last")}</button></div>${cols(dr.c)}${slide("dw", we("thick"), dr.w, 4, 40)}`);
        wire("k", (k) => { dr.k = k; }); wire("c", (c) => { dr.c = c; }); onSlide(dock, "dw", (v) => { dr.w = v; }); j("du", dock).onclick = () => { e.dr.pop(); draw(); };
      },
      trim() {
        const s = (x) => `${x.toFixed(1)} s`, mt = (x) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, "0")}`; panel(we("trt"), `<div class="pz-ln tr"><button type="button" class="pz-ib" data-j="tp" aria-label="${we("play")}">${ic("pause")}</button><b data-j="tr" dir="ltr"></b><span class="g"></span><span>${we("len")}</span><b data-j="td" dir="ltr"></b></div><div class="pz-tl"><div class="fs"></div><div class="dm" data-j="d1"></div><div class="dm" data-j="d2"></div><div class="hw"></div><button type="button" class="hd" data-j="h1"></button><button type="button" class="hd" data-j="h2"></button><div class="ph"></div></div><div class="sp2">${chips([[.5, "0.5×"], [1, we("norm")], [1.5, "1.5×"], [2, "2×"]], e.sp, "s")}</div>`);
        const tl = q(".pz-tl", dock), put = () => { const a = e.a * 100, b = e.z1 * 100; j("d1", tl).style.cssText = `left:0;width:${a}%`; j("d2", tl).style.cssText = `left:${b}%;right:0`; q(".hw", tl).style.cssText = `left:${a}%;width:${b - a}%`; j("h1", tl).style.left = a + "%"; j("h2", tl).style.left = b + "%"; j("td", dock).textContent = s(len()); j("tr", dock).textContent = `${mt(e.a * m.dur)} – ${mt(e.z1 * m.dur)}`; }, gap = Math.min(.9, 1 / m.dur); put(); signs(); j("tp", dock).onclick = turn;
        // a finger on the strip itself: listen from there
        tl.onpointerdown = (ev) => { if (ev.target.closest(".hd")) return; const v = el._v, to = (x) => { const r = tl.getBoundingClientRect(), n = clamp((x.clientX - r.left) / r.width, e.a, Math.max(e.a, e.z1 - .15 / m.dur)); v.currentTime = n * m.dur; }; try { tl.setPointerCapture(ev.pointerId); } catch {} v._stop = true; to(ev); tl.onpointermove = to; tl.onpointerup = tl.onpointercancel = () => { tl.onpointermove = tl.onpointerup = tl.onpointercancel = null; run(); }; };
        [["h1", "a"], ["h2", "z1"]].forEach(([h, k]) => { const b = j(h, tl), v = el._v; b.onpointerdown = (ev) => { b.setPointerCapture(ev.pointerId); v._stop = true; b.onpointermove = (x) => { const r = tl.getBoundingClientRect(), n = clamp((x.clientX - r.left) / r.width, 0, 1); e[k] = k === "a" ? Math.max(0, Math.min(n, e.z1 - gap)) : Math.min(1, Math.max(n, e.a + gap)); v.currentTime = e[k] * m.dur; put(); }; }; b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; v.currentTime = k === "a" ? e.a * m.dur : Math.max(e.a * m.dur, e.z1 * m.dur - 2.5 * e.sp); /* (the end was moved: the last seconds before it are heard) */ e.cv = clamp(e.cv, e.a, e.z1); run(); }; });
        wire("s", (v) => { e.sp = +v; put(); }); el._cb = (x, D) => { const p = q(".ph", tl); if (p) p.style.left = 100 * x / D + "%"; }; strip(q(".fs", tl));
      },
      cover() {
        panel(we("cvt"), `<p class="mu">${we("cvh")}</p><div class="pz-tl"><div class="fs"></div><div class="cvh"></div></div><div class="sp2"></div>`); const tl = q(".pz-tl", dock), v = el._v, set = () => { q(".cvh", tl).style.left = clamp(e.cv * 100, 4, 96) + "%"; v._stop = true; v.currentTime = e.cv * m.dur; }; set();
        const mv = (ev) => { const r = tl.getBoundingClientRect(); e.cv = clamp((ev.clientX - r.left) / r.width, 0, .98); set(); }; tl.onpointerdown = (ev) => { tl.setPointerCapture(ev.pointerId); mv(ev); tl.onpointermove = mv; }; tl.onpointerup = tl.onpointercancel = () => { tl.onpointermove = null; }; strip(q(".fs", tl));
      },
      mus() {
        panel(we("mus"), `${vid ? slide("vo", we("vvol"), e.vol, 0, 100) : ""}<div class="pz-hs sp1"><button type="button" class="pz-ch ${e.mu ? "" : "on"}" data-m="">${we("nomu")}</button>${Object.keys(TUNE).map((k) => `<button type="button" class="pz-ch ${e.mu === k ? "on" : ""}" data-m="${k}">${ic("mus", "s")}${we(k)}</button>`).join("")}</div>${slide("mv", we("mvol"), e.mv, 0, 100)}<div data-j="vc"></div>`);
        if (vid) onSlide(dock, "vo", (v) => { e.vol = v; el._v.volume = v / 100; el._v.muted = !v; }); wire("m", (k) => { e.mu = k; k ? Snd.tune(k, e.mv) : Snd.hush(); }); onSlide(dock, "mv", (v) => { e.mv = v; Snd.vol(v); }); voiceRow();
      },
      stk() {
        tool = ""; const add = (o) => { back(); if (e.ls.length >= MAXL) return; e.ls.push(Object.assign({ x: .5, y: free(.5), z: 1, r: 0 }, o)); sel = e.ls.length - 1; commit(); draw(); layPanel(); };
        const b = sheet(`<h2>${we("stk")}</h2><div class="pz-kn">${STKS.map((k) => `<button type="button" class="pz-bt" data-k="${k}">${ic(k)}${we(k)}</button>`).join("")}</div><div class="pz-orns">${Object.keys(ORN).map((k) => `<button type="button" data-o="${k}" aria-label="${k}"><svg viewBox="0 0 64 64">${ORN[k]}</svg></button>`).join("")}</div>`);
        qa("[data-o]", b).forEach((x) => (x.onclick = () => add({ k: "orn", v: x.dataset.o })));
        qa("[data-k]", b).forEach((x) => (x.onclick = () => {
          const k = x.dataset.k; if (k === "time") return add({ k, v: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }), d: 1 });
          q(".pz-sh", b).innerHTML = `<h2>${we(k)}</h2><form class="pz-fm"><label class="pz-fld"><span>${we("q" + k)}</span><input data-j="v" dir="auto" maxlength="40" autocomplete="off"></label>${k === "word" ? `<label class="pz-fld"><span>${we("mean")}</span><input data-j="v2" dir="auto" maxlength="60" autocomplete="off"></label>` : ""}<div class="pz-two"><button class="pz-bt p" type="submit">${we("add")}</button>${k === "word" ? "" : `<button type="button" class="pz-bt o" data-j="dk">${we("drk")}</button>`}</div></form>`;
          const go = (d) => { const v = j("v", b).value.trim(); if (!v) { toast(w("emp")); return j("v", b).focus(); } add({ k, v: k === "tag" ? v.replace(/^#/, "").replace(/\s+/g, "_") : v.replace(/^@/, ""), v2: j("v2", b)?.value.trim() || undefined, d }); }; q("form", b).onsubmit = (y) => { y.preventDefault(); go(0); }; j("dk", b)?.addEventListener("click", () => go(1)); j("v", b).focus();
        }));
      },
      txt() { tool = ""; write(-1); },
    };
    const cols = (on) => `<div class="pz-cols">${COL.map((c) => `<button type="button" data-c="${c}" class="${on === c ? "on" : ""}" style="--c:${c}" aria-label="${c}"><i></i></button>`).join("")}</div>`;
    const strip = async (box) => { for (let i = 0; i < 8; i++) { const c = await frameAt(m, (i + .5) / 8 * m.dur, 90); if (!box.isConnected) return; box.append(c); } };
    const open = (k) => { sel = -1; tool = k; PN[k](); draw(); };

    /* --- one's own voice, spoken over the picture --- */
    const SEC = 60;
    function voiceRow(n) {
      const b = j("vc", dock); if (!b) return;
      if (rec) { b.innerHTML = `<button type="button" class="pz-row red" data-j="sp"><i class="dot"></i><span class="g">${we("recs", { n: n || 0 })}</span></button>`; j("sp", b).onclick = () => rec?.stop(); return; }
      b.innerHTML = e.vo ? `<div class="pz-row">${ic("mic")}<span class="g">${we("myv")}</span><button type="button" class="pz-ib" data-j="vp" aria-label="${we("play")}">${ic("play", "s")}</button><button type="button" class="pz-ib" data-j="vx" aria-label="${we("del")}">${ic("trash", "s")}</button></div>` : `<button type="button" class="pz-row" data-j="vr">${ic("mic")}<span class="g">${we("rec")}<small>${we("rech", { n: SEC })}</small></span></button>`;
      j("vr", b)?.addEventListener("click", record); j("vp", b)?.addEventListener("click", () => { if (vid) el._v.currentTime = e.a * m.dur; Snd.voice(m.vos[e.vo]?.buf, !vid); }); j("vx", b)?.addEventListener("click", () => { e.vo = ""; Snd.mum(); voiceRow(); });
    }
    async function record() {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) return toast(t("browserUnsupported")); let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (x) { return toast(t("error") + (x?.message || x)); }
      if (tool !== "mus" || rec || !pg.isConnected) return s.getTracks().forEach((x) => x.stop());
      const type = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((x) => MediaRecorder.isTypeSupported(x)) || "", r = new MediaRecorder(s, Object.assign({ audioBitsPerSecond: 64000 }, type ? { mimeType: type } : {})), got = []; let sec = 0, off = false;
      Snd.stop(); if (vid) { el._v.muted = true; el._v._stop = false; el._v.currentTime = e.a * m.dur; }
      const tm = setInterval(() => { if (++sec >= SEC) return rec?.stop(); voiceRow(sec); }, 1000); rec = { stop: (drop) => { off = off || !!drop; clearInterval(tm); if (r.state !== "inactive") r.stop(); } };
      r.ondataavailable = (x) => { if (x.data.size) got.push(x.data); };
      r.onstop = async () => { s.getTracks().forEach((x) => x.stop()); rec = null; if (!off && got.length) { const ext = /mp4/.test(r.mimeType || type) ? "mp4" : "webm", blob = new Blob(got, { type: "video/" + ext }), id = uid(); try { m.vos[id] = { blob, ext, buf: await Snd.ctx().decodeAudioData(await blob.arrayBuffer()) }; e.vo = id; if (tool !== "mus") commit(); } catch (x) { toast(t("error") + (x?.message || x)); } } voiceRow(); if (pg.isConnected && !el._share) { if (vid) el._v.currentTime = e.a * m.dur; sound(); } };
      r.start(500); voiceRow(0);
    }

    /* --- a chosen text or sticker --- */
    function layPanel() {
      const l = e.ls[sel]; if (!l) return tools(); tool = "lay"; const sc = (v) => (v / 100 * len()).toFixed(1) + " s", deg = (v) => v + "°";
      panel(we(l.k === "txt" ? "txt" : "stk"), `<div class="pz-hs">${l.k === "txt" ? `<button type="button" class="pz-ch" data-j="le">${ic("pen", "s")}${we("edit")}</button>` : ""}<button type="button" class="pz-ch" data-j="lc">${ic("plus", "s")}${we("dup")}</button><button type="button" class="pz-ch" data-j="lf">${ic("bg", "s")}${we("front")}</button><button type="button" class="pz-ch" data-j="ld">${ic("trash", "s")}${we("del")}</button></div>${slide("lz", we("size"), Math.round((l.z || 1) * 100), 30, 400)}${slide("lr", we("tilt"), Math.round(l.r || 0), -180, 180, deg)}${vid ? slide("l0", we("from"), Math.round((l.a0 || 0) * 100), 0, 95, sc) + slide("l1", we("to"), Math.round((l.a1 ?? 1) * 100), 5, 100, sc) : ""}`);
      onSlide(dock, "lz", (v) => { l.z = v / 100; draw(); }); onSlide(dock, "lr", (v) => { l.r = v; draw(); }, deg); if (vid) { onSlide(dock, "l0", (v) => { l.a0 = Math.min(v / 100, (l.a1 ?? 1) - .05); }, sc); onSlide(dock, "l1", (v) => { l.a1 = Math.max(v / 100, (l.a0 || 0) + .05); }, sc); }
      j("le", dock)?.addEventListener("click", () => write(sel)); j("ld", dock).onclick = () => { e.ls.splice(sel, 1); sel = -1; commit(); tools(); draw(); }; j("lc", dock).onclick = () => { if (e.ls.length >= MAXL) return; e.ls.push(Object.assign(copy(l), { y: Math.min(.92, l.y + .09) })); sel = e.ls.length - 1; commit(); draw(); layPanel(); }; j("lf", dock).onclick = () => { e.ls.push(e.ls.splice(sel, 1)[0]); sel = e.ls.length - 1; commit(); draw(); layPanel(); }; draw();
    }
    /* --- writing on the picture --- */
    function write(i) {
      if (i < 0 && e.ls.length >= MAXL) return; const l = i >= 0 ? copy(e.ls[i]) : { k: "txt", v: "", x: .5, y: free(.42), z: 1, r: 0, s: 9, f: "kufi", c: txt && e.sc === "pearl" ? "#1c1424" : "#ffffff", st: "plain" }, b = document.createElement("div"); b.className = "pz-twr"; b.style.setProperty("--u", pg.clientWidth / 100 + "px");
      b.innerHTML = `<div class="pz-et"><button type="button" class="pz-ib" data-j="wx" aria-label="${esc(t("close"))}">${ic("x")}</button><span class="g"></span><button type="button" class="pz-bt p sm" data-j="wo">${ic("ok")}${we("done")}</button></div><div class="wb"><div class="wp"></div><textarea data-j="wt" dir="auto" maxlength="300" placeholder="${we("ph")}">${esc(l.v)}</textarea></div><div class="wd">${chips(ST.map((k) => [k, we(k)]), l.st, "s")}${chips(Object.keys(FONT).map((k) => [k, we("f" + k)]), l.f, "f")}${cols(l.c)}</div>`; pg.append(b); push(b);
      const a = j("wt", b), wp = q(".wp", b), look = () => { a.style.font = FONT[l.f].replace("1em", "calc(var(--u)*8.4)/1.5"); wp.innerHTML = layHtml({ ...l, v: a.value + (a.value.endsWith("\n") ? "\u200b" : ""), s: 8.4 }); }; a.oninput = look; a.onscroll = () => { wp.scrollTop = a.scrollTop; }; look(); a.focus();
      [["s", "st"], ["f", "f"], ["c", "c"]].forEach(([x, k]) => wire(x, (v) => { l[k] = v; look(); a.focus(); }, b)); j("wx", b).onclick = back;
      j("wo", b).onclick = () => { l.v = a.value.trim(); back(); if (!l.v) { if (i >= 0) { e.ls.splice(i, 1); sel = -1; commit(); tools(); draw(); } return; } if (i >= 0) e.ls[i] = l; else e.ls.push(l); sel = i >= 0 ? i : e.ls.length - 1; commit(); draw(); layPanel(); };
    }
    j("nx", pg).onclick = () => { rec?.stop(); if (tool) { commit(); sel = -1; tools(); draw(); } if (txt && !e.ls.length && !e.dr.length) { toast(w("emp")); return write(-1); } Snd.stop(); el._share = true; if (vid) el._v._stop = true; sharePage(m, e, cap, (x) => { cap = x; }); };
    tools(); hb(); draw(); if (vid) sound(); if (first) open(first);
  }

  /* ================= 3) the last page: words, hashtags, who sees it ================= */
  const AT = /#([\p{L}\p{M}\p{N}_\u200c]*)$/u;
  function sharePage(m, e, cap, keep) {
    const last = (() => { try { return JSON.parse(localStorage.getItem("ps_last") || "{}") || {}; } catch { return {}; } })(), mine = (Array.isArray(profile?.learning) ? profile.learning : [])[0] || {}, PP = window.ProPages || {};
    const O = { ln: has(LANGS, last.ln) ? last.ln : has(LANGS, mine.lang) ? mine.lang : "en", lv: /^[ABC][12]$/.test(last.lv) ? last.lv : { beginner: "A1", intermediate: "B1", advanced: "C1" }[mine.level] || "B1", who: "", c: true, d: true };
    const pick1 = (k, i, n, list, on) => `<label class="pz-row">${ic(i)}<span class="g">${n}</span><select data-j="${k}">${list.map(([v, x]) => `<option value="${esc(v)}" ${v === on ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`, sw = (k, i, n) => `<button type="button" class="pz-row" role="switch" aria-checked="true" data-o="${k}">${ic(i)}<span class="g">${n}</span><i class="sw"></i></button>`;
    const p = page(`${bar(we("pub"))}<div class="pz-dt"><div class="pv"></div><div class="pz-cap"><div class="mir" dir="auto" aria-hidden="true"></div><textarea data-j="cap" dir="auto" maxlength="500" placeholder="${we("cap")}"></textarea></div></div><div class="pz-sgb"></div>
      <div class="pz-opt">${pick1("ln", "globe", we("lang"), Object.keys(LANGS).map((k) => [k, pfLangName(k)]), O.ln)}${pick1("lv", "lang", we("lvl"), ["A1", "A2", "B1", "B2", "C1", "C2"].map((x) => [x, x]), O.lv)}<div data-j="wh"></div>${sw("c", "chat", we("cmt"))}${sw("d", "dl", we("dl"))}</div>
      <div class="pz-act"><button type="button" class="pz-bt p" data-j="pub"><i></i>${ic("share")}<span>${we("pub")}</span></button></div>`, "scr", { guard: () => (busy ? () => {} : null) });
    let busy = false; const box = comp(m, e, mediaEl(m, e)); q(".pv", p).append(box); const size1 = () => box.style.setProperty("--u", (box.clientWidth || 104) / 100 + "px"); size1(); if (m.kind === "vid") { box._v.muted = true; drive(box); }
    const who = () => { const b = j("wh", p); if (b && LIM && !b.firstChild) { b.innerHTML = pick1("w", "users", we("who"), [["", w("all")], ["f", w("fol")], ["m", w("me")]], O.who); j("w", b).onchange = (x) => { O.who = x.target.value; }; } }; who(); rules().then(who, () => {});
    const a = j("cap", p), mir = q(".mir", p), sg = q(".pz-sgb", p); a.value = cap; let n = 0, tm = 0; const num = (x) => fmtNum(Number(x) || 0), dot = (s, c = "") => `<span class="hx">${ic(c || "tag")}</span><span class="g"><b dir="auto">#${esc(s)}</b>`;
    const put = (tag) => { const x = a.value.slice(0, a.selectionStart), y = a.value.slice(a.selectionStart), z = AT.test(x) ? x.replace(AT, "#" + tag + " ") : x + (x && !/\s$/.test(x) ? " " : "") + "#" + tag + " "; a.value = (z + y).slice(0, 500); a.focus(); a.setSelectionRange(z.length, z.length); up(); };
    const sug = async () => {
      const my = ++n, k = a.value.slice(0, a.selectionStart).match(AT), used = new Set(PP.tagsOf?.(a.value) || []);
      if (k && k[1]) { const s = k[1].toLowerCase(), rows = ((await PP.searchTags?.(s)) || []).filter((x) => x.tag !== s).slice(0, 6); if (my !== n) return; sg.innerHTML = `<div class="pz-sug"><button type="button" data-g="${esc(k[1])}">${dot(k[1], "plus")}<small>${esc(t("pp_newtag"))}</small></span></button>${rows.map((x) => `<button type="button" data-g="${esc(x.tag)}">${dot(x.tag)}<small>${esc(t("pp_posts", { n: num(x.n) }))}</small></span></button>`).join("")}</div>`; }
      else { const rows = ((await PP.trending?.()) || []).filter((x) => !used.has(x.tag)).slice(0, 6); if (my !== n) return; sg.innerHTML = `<div class="pz-hs"><button type="button" class="pz-ch gl" data-g="">${ic("tag", "s")}${we("tag")}</button>${rows.map((x) => `<button type="button" class="pz-ch" data-g="${esc(x.tag)}">#${esc(x.tag)}</button>`).join("")}</div>`; }
    };
    const up = () => { keep(a.value); mir.innerHTML = (PP.linkify ? PP.linkify(a.value).replace(/ (role|tabindex|data-hash)="[^"]*"/g, "") : esc(a.value)) + "\u200b"; clearTimeout(tm); tm = setTimeout(() => sug().catch(() => {}), 110); };
    a.oninput = a.onclick = a.onkeyup = up; up(); sg.addEventListener("pointerdown", (x) => { if (x.target.closest("button")) x.preventDefault(); });
    sg.addEventListener("click", (x) => { const b = x.target.closest("[data-g]"); if (!b) return; if (b.dataset.g) return put(b.dataset.g); const s = a.selectionStart, y = a.value.slice(0, s), z = y && !/\s$/.test(y) ? " #" : "#"; a.value = (y + z + a.value.slice(s)).slice(0, 500); a.focus(); a.setSelectionRange(s + z.length, s + z.length); up(); });
    j("ln", p).onchange = (x) => { O.ln = x.target.value; }; j("lv", p).onchange = (x) => { O.lv = x.target.value; }; qa("[data-o]", p).forEach((b) => (b.onclick = () => { O[b.dataset.o] = !O[b.dataset.o]; b.setAttribute("aria-checked", O[b.dataset.o]); }));
    setTimeout(() => { if (p.isConnected && !navigator.connection?.saveData) try { ahead(m, e); } catch (x) { console.warn("early", x); } }, 350);
    const btn = j("pub", p), say = (s, k) => { q("span", btn).textContent = s; q("i", btn).style.width = (k || 0) * 100 + "%"; };
    btn.onclick = async () => {
      if (busy) return; busy = true; btn.classList.add("go"); a.blur(); say(w("wait"), .04); if (m.kind === "vid") box._v._stop = true;
      // 🚀 the page closes at once, the feed opens, the ring there says how much has gone (post-send.js)
      const leave = async () => { try { localStorage.setItem("ps_last", JSON.stringify({ ln: O.ln, lv: O.lv })); } catch {} busy = false; root.style.display = "none"; await closeAll(); goMain("feed"); };
      if (window.PostSend) try { return await send(m, e, a.value.trim().slice(0, 500), O, leave); }
      catch (x) { if (x?.nice) { busy = false; btn.classList.remove("go"); say(w("pub")); box._v._stop = false; return toast(x.nice); } console.warn("the usual way", x); }
      try { const row = await publish(m, e, a.value.trim().slice(0, 500), O, say); try { localStorage.setItem("ps_last", JSON.stringify({ ln: O.ln, lv: O.lv })); } catch {} busy = false; await closeAll(); feedKind = "all"; goMain("feed", true); toast(t("posted")); showFirst(row); }
      catch (x) { console.error(x); busy = false; btn.classList.remove("go"); say(w("pub")); box._v._stop = false; toast(x?.nice || t("error") + (x?.message || x)); }
    };
  }

  /* ================= publishing ================= */
  async function putFile(bucket, path, blob, type, on) {
    const body = blob.type === type ? blob : new Blob([blob], { type }); let tried = false;
    if (on && body.size > 3e5) {   // (with the percent on the button; if this way fails, the usual one below)
      try { const key = (await sb.auth.getSession()).data?.session?.access_token; if (key) { tried = true; const st = await new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open("POST", `${CONFIG.SUPABASE_URL}/storage/v1/object/${bucket}/${path}`); [["authorization", "Bearer " + key], ["apikey", CONFIG.SUPABASE_KEY], ["content-type", type], ["cache-control", "max-age=604800"], ["x-upsert", "false"]].forEach(([a, b]) => x.setRequestHeader(a, b)); x.upload.onprogress = (p) => { if (p.lengthComputable) on(p.loaded / p.total); }; x.onload = () => ok(x.status); x.onerror = no; x.send(body); }); if (st >= 200 && st < 300) return; } } catch {}
    }
    const r = await sb.storage.from(bucket).upload(path, body, { contentType: type, cacheControl: "604800" }); if (r.error && !(tried && /exist|duplicate/i.test(r.error.message || ""))) throw r.error;
  }
  const urlOf = (b, p) => sb.storage.from(b).getPublicUrl(p).data.publicUrl;
  function fitIn(edit) {   // the edit must fit in the database: first the old texts go, then the drawn lines get fewer points
    const lim = LIM || 3900; if (bytes(edit) <= lim) return edit; delete edit.texts; const full = edit.s?.h?.map((d) => d[4]);
    for (const tol of [3, 5, 8, 12, 18]) { if (bytes(edit) <= lim || !full?.length) break; edit.s.h.forEach((d, i) => { d[4] = toPath(thin(toPts(full[i]), tol)); }); }
    if (bytes(edit) > lim) { const x = new Error("too big"); x.nice = w("big"); throw x; } return edit;
  }
  function rowOf(m, e, body, O, id) {   // what goes into "posts" (without the addresses of the files)
    const vid = m.kind === "vid", edit = { v: 2, ln: O.ln, lv: O.lv }, row = { body: body || null, image_url: null };
    if (O.who && LIM) edit.w = O.who; if (!O.c) edit.nc = 1; if (!O.d) edit.nd = 1; if (e.mu) { edit.mu = e.mu; edit.mv = e.mv; } const vo = e.vo && m.vos[e.vo]; if (vo) edit.vo = `${id}.${vo.ext}`;
    if (vid) {
      if (e.a > .002 || e.z1 < .998) { edit.a = rd(e.a * m.dur, 10); edit.b = rd(e.z1 * m.dur, 10); } else if (timed(e)) { edit.a = 0; edit.b = rd(m.dur, 10); } if (!e.vol) edit.mute = true; else if (e.vol < 100) edit.vol = e.vol / 100; edit.s = pack(e, m.r0);
      // what older versions of the app can show of it: the words
      const old = e.ls.filter((l) => l.k === "txt").slice(0, 6).map((l) => ({ s: l.v.slice(0, 80), c: OLDCOL[Math.max(0, COL.indexOf(l.c))], st: l.st === "box" || l.st === "glass" ? "boxed" : "shadow", f: clamp(rd(l.s * (l.z || 1) / 100, 1000), .04, .14), x: Math.round(clamp(l.x * 100, 5, 95)), y: Math.round(clamp(l.y * 100, 5, 95)) })); if (old.length) edit.texts = old;
    }
    row.edit = fitIn(edit); return { row, vo };
  }
  // the cover picture of a video, as it is now in the editor
  const coverOf = async (m, e) => { const at = clamp((e.cv - e.a) / Math.max(.001, e.z1 - e.a), 0, 1); return bake(m, { ...e, ls: e.ls.filter((l) => at >= (l.a0 || 0) && at <= (l.a1 ?? 1)) }, 540, await frameAt(m, Math.max(e.cv, e.a) * m.dur, Math.min(900, 540 * Math.max(1, m.r0 / e.r)))); };
  /* 🚀 the last page is open: what will not change any more goes already. The film is sent as it is (its edit is saved with the post);
     a photo or text post is painted now, and painted again only if the person goes back and changes something. */
  function ahead(m, e) {
    const S = window.PostSend; if (!S || !root) return; const vid = m.kind === "vid", now = JSON.stringify(e), same = m.pre?.now === now;
    if (!vid && !same && m.job) { m.job.drop(); early.delete(m.job); m.job = null; }
    if (!m.job) {
      const id = uid(); m.job = S.open(id); early.add(m.job);
      if (vid) { const ty = /webm/.test(m.file.type) ? "webm" : /quicktime/.test(m.file.type) ? "quicktime" : "mp4"; m.job.add("film", { b: "videos", p: `${me.id}/v-${id}.${ty === "quicktime" ? "mov" : ty}`, t: "video/" + ty, blob: m.file, raw: true }); }
    }
    if (same) return; const job = m.job, E = copy(e);
    m.pre = { now, pic: vid ? coverOf(m, E).catch((x) => { console.warn("cover", x); return null; }) : bake(m, E, 1080).then(async (pic) => {
      job.add("pic", { b: "avatars", p: `${me.id}/post-${job.id}.jpg`, t: "image/jpeg", blob: pic });
      const s = await shrinkPhoto(pic, 640, false).catch(() => null); if (s) job.add("small", { b: "avatars", p: `${me.id}/ps-${job.id}.jpg`, t: "image/jpeg", blob: s, opt: true }); return pic;   // the small copy for weak internet
    }) }; m.pre.pic.catch(() => { m.pre = null; });
  }
  async function mini(blob) { const u = URL.createObjectURL(blob); try { const i = new Image(); i.src = u; await i.decode(); const c = cv(96, 96), k = 96 / Math.min(i.naturalWidth, i.naturalHeight), a = i.naturalWidth * k, b = i.naturalHeight * k; c.getContext("2d").drawImage(i, (96 - a) / 2, (96 - b) / 2, a, b); return c.toDataURL("image/jpeg", .8); } catch { return ""; } finally { URL.revokeObjectURL(u); } }
  /* leave() closes the page and opens the feed: at once, before anything is painted or sent. What still has to be painted is done behind the feed */
  async function send(m, e, body, O, leave) {
    await Promise.race([Promise.resolve(rules()).catch(() => {}), wait(600)]); const vid = m.kind === "vid"; rowOf(m, e, body, O, "x"); ahead(m, e);   // (too much drawing → said here, before the page closes)
    const job = m.job, P = m.pre, { row, vo } = rowOf(m, e, body, O, job.id), held = trash; early.delete(job); m.job = m.pre = null; trash = [];   // (the page's pictures live until everything is painted)
    job.show(m.tiny || "");
    try {
      await leave(); const pic = await P.pic;
      if (vo) job.add("voice", { b: "videos", p: `${me.id}/va-${row.edit.vo}`, t: "video/" + vo.ext, blob: vo.blob }); if (vid && pic) job.add("cover", { b: "avatars", p: `${me.id}/vp-${job.id}.jpg`, t: "image/jpeg", blob: pic, opt: true });
      job.commit({ row, link: vid ? { video_url: "film" } : { image_url: "pic" }, thumb: pic ? await mini(pic) : m.tiny || "", light: vid });
    } catch (x) { console.error(x); job.drop(); toast(t("error") + (x?.message || x)); } finally { held.forEach((u) => URL.revokeObjectURL(u)); }
  }
  async function publish(m, e, body, O, say) {
    await rules()?.catch?.(() => {}); const vid = m.kind === "vid", id = uid(), done = [], put = async (b, p, f, ty, on) => { await putFile(b, p, f, ty, on); done.push([b, p]); }, { row, vo } = rowOf(m, e, body, O, id);
    try {
      if (vo) await put("videos", `${me.id}/va-${row.edit.vo}`, vo.blob, "video/" + vo.ext);
      if (vid) {
        let pic = null; try { pic = await coverOf(m, e); } catch (x) { console.warn("cover", x); }
        // ⚖️ a far too heavy video is made lighter first (once: a second try after an error uses the same film)
        if (!m.film) m.film = (await window.VideoLight?.fit?.(m.file, (k) => say(w("wait"), .04 + k * .3))) || m.file; const film = m.film, from = film === m.file ? .06 : .34;
        const ty = /webm/.test(film.type) ? "webm" : /quicktime/.test(film.type) ? "quicktime" : "mp4", path = `${me.id}/v-${id}.${ty === "quicktime" ? "mov" : ty}`, on = (k) => say(w("up", { n: Math.round(k * 100) }), from + k * (.94 - from)); on(0); await put("videos", path, film, "video/" + ty, on); row.video_url = urlOf("videos", path); if (pic) await put("avatars", `${me.id}/vp-${id}.jpg`, pic, "image/jpeg").catch(() => {});
      } else {
        const pic = await bake(m, e, 1080), path = `${me.id}/post-${id}.jpg`, on = (k) => say(w("up", { n: Math.round(k * 100) }), .3 + k * .6); on(0); await put("avatars", path, pic, "image/jpeg", on); row.image_url = urlOf("avatars", path);
        shrinkPhoto(pic, 640, false).then((b) => putFile("avatars", `${me.id}/ps-${id}.jpg`, b, "image/jpeg")).catch(() => {});   // the small copy for weak internet
      }
      say(w("wait"), .97); const r = await sb.from("posts").insert(row).select("*").single(); if (r.error) throw r.error;
      if (vid) window.VideoLight?.make(m.film || m.file, me.id, id); return r.data;
    } catch (x) { for (const [b, p] of done) sb.storage.from(b).remove([p]).then(() => {}, () => {}); throw x; }
  }
  /* the person who posted sees their new post first */
  async function showFirst(row) {
    if (!row?.id) return; feedCache.set(row.id, row); if (me && profile) profileCache.set(me.id, profile);
    for (let i = 0; i < 60; i++) { await wait(150); if (currentTab !== "feed") return; const b = document.getElementById("feed-list"); if (!b || feedLoading || !b.children.length || (b.children.length === 1 && /^\s*…?\s*$/.test(b.textContent))) continue;
      const x = document.createElement("div"); x.innerHTML = reelHtml(row, 0); wireReels(x); b.querySelector(".reel-empty")?.remove(); b.querySelector(`.reel[data-post="${row.id}"]`)?.remove(); b.prepend(x.firstElementChild); document.getElementById("tab-feed").scrollTop = 0; return; }
  }

  /* ================= in the feed ================= */
  const voUrl = (p, o) => (o.vo && /^[0-9a-f-]{36}$/i.test(p.user_id) ? VIDEO_PREFIX + p.user_id + "/va-" + o.vo : "");
  function dress(root0) {
    root0?.querySelectorAll?.("[data-post]").forEach((el) => {
      const post = feedCache.get(Number(el.dataset.post)), o = read(post?.edit); if (!o || el._ps) return; el._ps = o; css();
      const v = q("video.reel-video, video.post-video", el), reel = el.classList.contains("reel");
      if (!v) el.classList.add("pz-still"); else if (o.c) dressVideo(el, v, o, post, reel);
      if (reel && (o.mu || o.vo)) { el._snd = { mu: o.mu, mv: o.mv, vo: voUrl(post, o) }; watcher().observe(el); const mu = q(".pz-mu", el), flip = () => { el._off = !el._off; mu?.classList.toggle("off", el._off); beat(); }; mu?.addEventListener("click", (x) => { x.stopPropagation(); flip(); }); if (v) v.addEventListener("pause", beat); else el._quiet = flip; }   // (a tap on a photo with music: quiet, another tap: on again; app.js wireReels)
    });
  }
  function dressVideo(el, v, o, post, reel) {
    const pic = posterOf(post.video_url), late = v.getAttribute("preload") === "none", e = o.c, c = comp({ kind: "vid", r0: e.n, src: pic, lite: document.documentElement.classList.contains("lowend") }, e, document.createComment("")); v.removeAttribute("poster");
    if (reel) { el.classList.add("pz-reel"); el.prepend(c); if (pic) { const b = document.createElement("div"); b.className = "reel-bg"; if (late) b.dataset.bg = pic; else b.style.backgroundImage = `url("${pic}")`; el.prepend(b); } }
    else { v.before(c); c.classList.add("pz-in"); v.controls = false; v.loop = true; const b = document.createElement("span"); b.className = "pz-pl"; b.innerHTML = ic("play"); c.append(b); c.addEventListener("click", () => { if (v.paused) v.play().catch(() => {}); else v.pause(); }); ["play", "pause"].forEach((x) => v.addEventListener(x, () => { b.hidden = !v.paused; })); }
    q(".mv", c).replaceChildren(v); c._v = v;
    if (pic) { const i = new Image(); i.className = "pz-cov"; i.alt = ""; if (late) i.loading = "lazy"; i.onerror = () => i.remove(); i.src = pic; c.append(i); v.addEventListener("playing", () => i.classList.add("off")); v.addEventListener("emptied", () => i.classList.remove("off")); }   // (the finished picture stays until the video really plays)
    if (e.sp !== 1) { const f = () => { if (v.playbackRate !== e.sp) v.defaultPlaybackRate = v.playbackRate = e.sp; }; f(); ["loadedmetadata", "play"].forEach((x) => v.addEventListener(x, f)); }
    if (timed(e)) { const f = () => { const b = o.b || v.duration || 1; layTimes(c, (v.currentTime - o.a) / Math.max(.1, b - o.a)); }; f(); v.addEventListener("timeupdate", f); }
  }
  /* 🎵 the tune / the voice of the post that is on the screen */
  let obs = null, cur = null, loop = 0, on = null, was = 0; const bufs = new Map();
  const watcher = () => obs || (obs = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting && x.intersectionRatio >= .6) cur = x.target; else if (cur === x.target) cur = null; if (cur && !loop) loop = setInterval(beat, 250); beat(); }), { threshold: [0, .6] }));
  const canHear = (el) => { if (!el?.isConnected || el._off || document.hidden || !soundAllowed || root) return false; const r = el.getBoundingClientRect(), y = innerHeight / 2; if (!r.height || r.top > y || r.bottom < y) return false; if (!el.closest("#post-viewer") && !feedOnTop()) return false; const v = q("video.reel-video", el); return v ? !v.paused && v.readyState > 1 : true; };
  function beat() {
    const go = canHear(cur) ? cur : null, v = go && q("video.reel-video", go);
    if (go !== on) { if (on) Snd.stop(); on = go; was = 0; if (go) { if (go._snd.mu) Snd.tune(go._snd.mu, go._snd.mv); if (go._snd.vo) say(go, !v); } } else if (v) { if ((v.currentTime < was - .4 || (was && v.currentTime > was + 2.5)) && go._snd.vo) say(go, false); was = v.currentTime; }
    if (!cur && !on) { clearInterval(loop); loop = 0; }
  }
  async function say(el, again) { const u = el._snd.vo; if (!bufs.has(u)) { bufs.set(u, (async () => { const r = await fetch(u); if (!r.ok) throw new Error("voice"); return Snd.ctx().decodeAudioData(await r.arrayBuffer()); })().catch(() => null)); if (bufs.size > 8) bufs.delete(bufs.keys().next().value); } const b = await bufs.get(u); if (b && on === el) { const v = q("video.reel-video", el); Snd.voice(b, again, v ? Math.max(0, v.currentTime - (el._ps?.a || 0)) / (v.playbackRate || 1) : 0); } }   // (the voice goes on from where the video is, also after going back or a pause)

  /* ================= joined to the rest of the app ================= */
  { const d = document.createElement("div"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; d.setAttribute("aria-hidden", "true"); d.innerHTML = `<svg width="0" height="0"><defs>${DEFS}</defs></svg>`; document.body.append(d); }
  const oldForm = window.openCompose; window.openCompose = (cap) => start(typeof cap === "string" ? cap : "").catch((x) => { console.error(x); end(); oldForm(); });
  document.getElementById("new-post-btn")?.addEventListener("click", (x) => { x.stopImmediatePropagation(); window.openCompose(); }, true);
  if (window.PostEditor) { const old = PostEditor.decorate; PostEditor.decorate = (r) => { old(r); try { dress(r); } catch (x) { console.warn("post look", x); } }; }
  const oldC = window.openComments; window.openComments = (id) => { const p = feedCache.get(id); if (p && p.user_id !== me?.id && read(p.edit)?.nc) return toast(w("cmoff")); return oldC(id); };
  window.PostStudio = {
    start, read, film, voiceFile: (p) => { const o = read(p?.edit); return o?.vo ? `${p.user_id}/va-${o.vo}` : ""; }, noDownload: (p) => !!read(p?.edit)?.nd && p.user_id !== me?.id,
    lang: (p) => { const o = read(p?.edit); return o?.ln ? `<span class="pp-lng">${esc(pfLangName(o.ln))}${o.lv ? " · " + o.lv : ""}</span>` : ""; },
    chips: (p) => { const o = read(p?.edit); return o ? (o.mu || o.vo ? `<span class="pz-mu" role="button">${ic(o.mu ? "mus" : "mic")}${we(o.mu || "myv")}</span>` : "") + (o.w ? `<span class="pz-wh">${ic(o.w === "m" ? "lock" : "users")}</span>` : "") : ""; },
    _: { comp, picture, bake, pack, unpack, blank, frameAt, getReady, thin, toPath, toPts, bytes, fitIn, publish, K, W, Snd, matrix, numbers, grade, gradeGl, silkUrl, covers, dress },
  };

  /* ================= the styles ================= */
  let done = false;
  function css() {
    if (done) return; done = true; const s = document.createElement("style"); s.textContent = `
.pz-cmp{--u:1vw;position:relative;aspect-ratio:9/16;overflow:hidden;background:#000;direction:ltr;width:100%;container-type:inline-size;color:#fff}
@supports(width:1cqw){.pz-cmp{--u:1cqw}}
.pz-cmp .bgx{position:absolute;inset:0;background:#07050b center/cover}.pz-cmp .bgx[hidden]{display:none}.pz-cmp .bgx.bl{inset:-8%;filter:blur(22px) brightness(.62)}
.pz-cmp .bx{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);overflow:hidden}
.pz-cmp .mv{position:absolute}.pz-cmp .mv>*{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;background:none;pointer-events:none}
.pz-cmp .bx>i{position:absolute;inset:0;pointer-events:none}
.pz-cmp svg.dr{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:none;stroke-linecap:round;stroke-linejoin:round}
.pz-cmp .ly{position:absolute;inset:0;pointer-events:none}
.pz-lay{position:absolute;white-space:pre-wrap;text-align:center;line-height:1.45;color:#fff;width:max-content;max-width:calc(var(--u)*88);font:400 calc(var(--u)*4)/1.45 Vazirmatn,Manrope,sans-serif;-webkit-user-select:none;user-select:none}
.pz-est .pz-lay{pointer-events:auto;touch-action:none}
.pz-lay.sel{outline:1.5px dashed rgba(255,255,255,.85);outline-offset:calc(var(--u)*1.6);border-radius:calc(var(--u)*1)}
.pz-bxd{padding:.16em .55em;border-radius:.34em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.pz-tx{display:block;overflow-wrap:break-word}.pz-tx.au{background:linear-gradient(100deg,#b98532,#fff3cf 35%,#e4c27a 55%,#fff3cf 75%,#b98532);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .06em .1em rgba(0,0,0,.5))}
.pz-stk{display:inline-flex;align-items:center;gap:.4em;padding:.42em .8em;border-radius:.7em;background:rgba(255,255,255,.94);color:#221a2b;font-weight:700;font-size:calc(var(--u)*4.6);line-height:1.4;overflow-wrap:anywhere}
.pz-stk .pz-i{width:1.15em;height:1.15em;color:#a1701f}.pz-stk.dk{background:rgba(12,8,18,.62);color:#fff}.pz-stk.dk .pz-i{color:#ecd092}
.pz-stk.wd{display:block;text-align:center;padding:.8em 1.4em 1em;border-radius:1em;min-width:calc(var(--u)*42)}.pz-stk.wd b{display:block;font:700 1.7em/1.35 "Noto Kufi Arabic",Vazirmatn,sans-serif}.pz-stk.wd small{display:block;font-size:.78em;color:#a1701f;font-weight:700}.pz-stk.wd span{display:block;font-weight:500;font-size:.95em}
.pz-orn svg{display:block;width:calc(var(--u)*22);height:calc(var(--u)*22);filter:drop-shadow(0 calc(var(--u)*.6) calc(var(--u)*1.4) rgba(0,0,0,.45))}
.pz-off{position:fixed!important;left:-30000px;top:0;width:1080px!important;height:1920px!important;--u:10.8px!important;container-type:normal;visibility:hidden}
.pz-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.pz-i.s{width:16px;height:16px}
html[dir="rtl"] .pz-i.pz-fl{transform:scaleX(-1)}
/* in the feed: the 9:16 picture from the top edge, what is left below stays soft */
.reel.pz-reel>.pz-cmp,.reel.pz-still>.reel-img{position:absolute;top:0;left:50%;transform:translateX(-50%);width:min(100%,56.25vh);width:min(100%,56.25dvh);background:none;-webkit-mask-image:linear-gradient(#000 91%,transparent);mask-image:linear-gradient(#000 91%,transparent)}
.reel.pz-still>.reel-img{height:auto;max-width:none;max-height:none}
.pz-reel .reel-shade,.pz-still .reel-shade{z-index:1}.pz-reel>:is(.reel-rail,.reel-info,.pp-prog,.reel-paused),.pz-still>:is(.reel-rail,.reel-info){z-index:2}
.pz-cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;transition:opacity .2s}.pz-cov.off{opacity:0}
.pz-in{max-width:min(100%,42vh);margin:0 auto;border-radius:14px;cursor:pointer}.pz-pl{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.pz-pl[hidden]{display:none}.pz-pl .pz-i{width:64px;height:64px;fill:rgba(255,255,255,.92);stroke:none;filter:drop-shadow(0 2px 12px rgba(0,0,0,.5))}
.pz-still .post-img{object-fit:contain;max-height:64vh;background:#07050b}
.pz-mu,.pz-wh{display:inline-flex;align-items:center;gap:4px;font-weight:600;cursor:pointer}.pz-mu .pz-i,.pz-wh .pz-i{width:14px;height:14px}.pz-mu.off{opacity:.5;text-decoration:line-through}
.reel-info .cap .pp-tag{unicode-bidi:plaintext}
/* the pages: always dark, like a camera */
#pz{--bg:#0a0810;--bg2:#17111f;--ink:#f8f2e7;--mu:#a99fb1;--g:#ecd092;--ln:rgba(236,208,146,.16);--sf:rgba(255,255,255,.06);--sf2:rgba(255,255,255,.11);--ruby:#ff4d68;position:fixed;inset:0;z-index:80;height:100vh;height:100dvh;background:var(--bg);color:var(--ink);color-scheme:dark;font-size:15px;line-height:1.6;overflow:hidden;-webkit-tap-highlight-color:transparent}
#pz *{box-sizing:border-box;min-width:0}#pz button{background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;cursor:pointer;-webkit-user-select:none;user-select:none}
#pz :is(button,select,input,textarea):focus-visible{outline:2px solid var(--g);outline-offset:2px}#pz textarea:focus-visible{outline:0}
#pz :is(h2,h3){margin:0;font:600 17px/1.5 "Noto Kufi Arabic",Vazirmatn,Manrope,sans-serif;color:var(--ink)}
.pz-pg{position:absolute;inset:0;isolation:isolate;background:var(--bg);display:flex;flex-direction:column;overflow:hidden;animation:pzin .24s cubic-bezier(.2,.8,.2,1)}.pz-pg.scr{display:block;overflow:hidden auto;scrollbar-width:none}.pz-pg.scr>*{max-width:560px;margin-inline:auto}
@keyframes pzin{from{transform:translateY(22px);opacity:0}}@keyframes pzup{from{transform:translateY(40px);opacity:0}}@keyframes pzfd{from{opacity:0}}
#pz :is(.pz-pg,.pz-hs,.pz-tls,.pz-flt,.pz-adj,.pz-cols,.pz-sug,.pz-sh,.wb>*)::-webkit-scrollbar{display:none}
#pz .pz-ib{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;flex:none}#pz .pz-ib.gl{color:var(--g)}#pz .pz-ib:disabled{opacity:.3}
.pz-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;padding:max(10px,env(safe-area-inset-top)) 10px 8px;background:linear-gradient(var(--bg) 72%,transparent)}#pz .pz-bar h2{flex:1;text-align:center}
#pz .pz-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:14px;font-weight:600;background:var(--sf2);white-space:nowrap;transition:transform .12s}#pz .pz-bt:active{transform:scale(.97)}
#pz .pz-bt.p{background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05}#pz .pz-bt.o{background:none;box-shadow:inset 0 0 0 1px var(--ln)}#pz .pz-bt.sm{height:36px;padding:0 16px;border-radius:12px;font-size:14px}
.pz-big{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;padding:6px 18px 18px}#pz .pz-big button{height:96px;border-radius:20px;background:var(--sf);display:grid;place-content:center;justify-items:center;gap:7px;font-size:14px;font-weight:600;transition:transform .12s,opacity .2s}#pz .pz-big button:active{transform:scale(.96)}.pz-big .pz-i{width:27px;height:27px;color:var(--g)}
#pz .wt{opacity:.45;pointer-events:none}#pz .pz-big .wt .pz-i{animation:pssp 1s infinite linear}@keyframes pssp{to{transform:rotate(360deg)}}
.pz-sec{padding:6px 18px 10px}#pz .pz-sec h2{font-size:15.5px}
.pz-gal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;padding-bottom:max(20px,env(safe-area-inset-bottom))}#pz .pz-gal button{position:relative;aspect-ratio:3/4;overflow:hidden;background:var(--sf)}.pz-gal img{width:100%;height:100%;object-fit:cover;display:block}#pz .pz-gal b{position:absolute;inset:0;display:grid;place-items:center;font:700 25px/1 "Noto Kufi Arabic",Manrope,sans-serif;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.45)}
.pz-et{display:flex;align-items:center;padding:max(8px,env(safe-area-inset-top)) 8px 6px;gap:2px;flex:none}.pz-et .g{flex:1}#pz .pz-et .pz-bt{margin-inline-end:6px}
.pz-est{flex:1;min-height:0;display:grid;place-items:center;position:relative;touch-action:none;overflow:hidden}.pz-est .pz-cmp{border-radius:18px;container-type:normal}
.pz-est .gd{position:absolute;background:#ecd092;z-index:5;opacity:0;pointer-events:none}.pz-est .gd.v{width:1px;top:0;bottom:0;left:50%}.pz-est .gd.h{height:1px;left:0;right:0;top:50%}.pz-est .gd.on{opacity:.9}
.pz-est .trs{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);width:54px;height:54px;border-radius:50%;background:rgba(10,7,16,.7);display:none;place-items:center;z-index:6;color:#fff}.pz-est .trs.on{display:grid}.pz-est .trs.hot{background:var(--ruby);transform:translateX(-50%) scale(1.18)}
.pz-dock{flex:none;max-width:640px;width:100%;margin:0 auto}.pz-tls{display:flex;overflow-x:auto;scrollbar-width:none;padding:10px 8px max(14px,env(safe-area-inset-bottom))}#pz .pz-tls button{flex:none;width:67px;display:grid;justify-items:center;gap:4px;font-size:12.5px;color:#e8dfee;padding:6px 0}.pz-tls button:first-child{margin-inline-start:auto}.pz-tls button:last-child{margin-inline-end:auto}
.pz-pnl{padding:12px 0 max(12px,env(safe-area-inset-bottom));animation:pzup .2s}.pz-pnl .ft{display:flex;align-items:center;justify-content:space-between;padding:4px 8px 0}#pz .pz-pnl .ft h3{font-size:14.5px}.pz-pnl .sp{padding-top:8px}.pz-pnl .sp1{padding-top:6px}.pz-pnl .sp2{padding-top:14px}.pz-pnl .mu{margin:0 18px 10px;font-size:13.5px;color:var(--mu);text-align:center}
.pz-flt{display:flex;gap:9px;overflow-x:auto;padding:3.6px 14px;scrollbar-width:none}#pz .pz-flt button{flex:none;width:64px;font-size:12.5px;color:var(--mu);line-height:1.4}.pz-flt .th{display:block;height:82px;border-radius:12px;overflow:hidden;margin-bottom:5px;position:relative;background:#07050b;isolation:isolate}.pz-flt .th img{display:block;width:100%;height:100%;object-fit:cover}.pz-flt .th i{position:absolute;inset:0}#pz .pz-flt .on{color:var(--g);font-weight:600}.pz-flt .on .th{box-shadow:0 0 0 2px var(--bg),0 0 0 3.6px var(--g)}
.pz-adj{display:flex;gap:4px;overflow-x:auto;padding:0 10px;scrollbar-width:none}#pz .pz-adj button{flex:1 0 66px;display:grid;justify-items:center;gap:4px;font-size:12.5px;color:var(--mu);padding:4px 0}.pz-adj .c{width:44px;height:44px;border-radius:50%;border:1.4px solid var(--ln);display:grid;place-items:center}#pz .pz-adj .on{color:var(--g)}.pz-adj .on .c{border-color:var(--g)}
.pz-cols{display:flex;gap:4px;overflow-x:auto;padding:0 12px 4px;scrollbar-width:none}#pz .pz-cols button{flex:1 0 38px;height:40px;display:grid;place-items:center}.pz-cols i{width:25px;height:25px;border-radius:50%;background:var(--c);border:2px solid rgba(255,255,255,.75)}.pz-cols .on i{box-shadow:0 0 0 2.5px var(--bg),0 0 0 4.4px var(--g)}
.pz-hs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:0 14px 10px}#pz .pz-ch{flex:none;height:36px;padding:0 15px;border-radius:12px;font-size:13.5px;font-weight:500;background:var(--sf);color:var(--mu);display:inline-flex;align-items:center;gap:7px;white-space:nowrap}#pz .pz-ch.on{background:var(--ink);color:var(--bg)}#pz .pz-ch.gl{color:var(--g)}
.pz-sl{display:grid;grid-template-columns:96px 1fr 44px;align-items:center;gap:10px;padding:2px 18px;font-size:14px}.pz-sl output{text-align:end;color:var(--mu);font-size:13px;direction:ltr;font-variant-numeric:tabular-nums}
#pz input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:34px;margin:0;padding:0;border:0;background:none;cursor:pointer}#pz input[type=range]::-webkit-slider-runnable-track{height:3px;border-radius:3px;background:rgba(236,208,146,.3)}#pz input[type=range]::-moz-range-track{height:3px;border-radius:3px;background:rgba(236,208,146,.3)}
#pz input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;margin-top:-8.5px;background:radial-gradient(circle at 35% 30%,#fff6dc,#e4c27a 60%,#b98532);box-shadow:0 2px 8px rgba(0,0,0,.4)}#pz input[type=range]::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:#e4c27a}
.pz-ln{display:flex;justify-content:space-between;padding:0 26px 6px;font-size:13.5px}.pz-ln span{color:var(--mu)}.pz-ln.tr{align-items:center;gap:8px;padding:0 26px 4px 26px}.pz-ln.tr .g{flex:1}.pz-ln.tr b{font-variant-numeric:tabular-nums;white-space:nowrap}#pz .pz-ln.tr .pz-ib{width:38px;height:38px;background:var(--sf2);color:var(--g)}
.pz-est .mt{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);width:50px;height:50px;border-radius:50%;background:rgba(10,7,16,.72);color:#ecd092;display:grid;place-items:center;z-index:6;pointer-events:none}.pz-est .mt[hidden]{display:none}
.pz-tl{direction:ltr;margin:4px 26px 0;position:relative;height:56px;touch-action:none}.pz-tl .fs{position:absolute;inset:0;display:flex;border-radius:10px;overflow:hidden;background:var(--sf)}.pz-tl .fs canvas{flex:1;height:100%;object-fit:cover;width:0}.pz-tl .dm{position:absolute;top:0;bottom:0;background:rgba(5,3,9,.72)}.pz-tl .hw{position:absolute;top:-2px;bottom:-2px;border:2.5px solid #ecd092;border-radius:10px;pointer-events:none}
#pz .pz-tl .hd{position:absolute;top:-2px;bottom:-2px;width:44px;margin-left:-22px;cursor:ew-resize;touch-action:none}.pz-tl .hd::after{content:"";position:absolute;inset:0 15px;border-radius:7px;background:#ecd092}.pz-tl .hd::before{content:"";position:absolute;z-index:1;left:21px;top:20px;bottom:20px;width:2px;background:#5b421a}.pz-tl .ph{position:absolute;top:-6px;bottom:-6px;width:3px;margin-left:-1.5px;background:#fff;border-radius:3px;pointer-events:none}
.pz-tl .cvh{position:absolute;top:-4px;bottom:-4px;aspect-ratio:9/16;transform:translateX(-50%);border:2.5px solid #ecd092;border-radius:9px;pointer-events:none}
.pz-twr{position:absolute;inset:0;z-index:30;background:rgba(5,3,9,.78);display:flex;flex-direction:column;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:pzfd .18s}.pz-twr .wb{flex:1;position:relative;min-height:90px}.pz-twr .wb>*{position:absolute;inset:0;width:100%;height:100%;padding:min(9vh,70px) 26px 10px;margin:0;text-align:center;white-space:pre-wrap;overflow-wrap:break-word;overflow:auto;scrollbar-width:none;border:0;border-radius:0}.pz-twr textarea{background:none!important;outline:0;resize:none;color:transparent!important;caret-color:#ecd092;box-shadow:none!important}.pz-twr textarea::placeholder{color:rgba(255,255,255,.5)}.pz-twr .wd{flex:none;padding-bottom:max(14px,env(safe-area-inset-bottom));max-width:640px;width:100%;margin:0 auto}
.pz-dt{display:grid;grid-template-columns:104px minmax(0,1fr);gap:14px;padding:6px 18px 14px}.pz-dt .pz-cmp{border-radius:14px;container-type:normal}
.pz-cap{position:relative}.pz-cap .mir,#pz .pz-cap textarea{font:400 16px/1.75 Vazirmatn,Manrope,sans-serif;padding:0;margin:0;width:100%;white-space:pre-wrap;overflow-wrap:break-word;min-height:150px;letter-spacing:normal}#pz .pz-cap textarea{position:absolute;inset:0;height:100%;background:none;border:0;border-radius:0;box-shadow:none;resize:none;color:transparent;caret-color:var(--g);overflow:hidden}.pz-cap textarea::placeholder{color:var(--mu)}.pz-cap .mir{pointer-events:none;color:var(--ink)}#pz .pz-cap .mir .pp-tag{color:var(--g)}
.pz-sgb .pz-hs{padding:4px 18px 12px}.pz-sug{border-block:1px solid var(--ln);max-height:236px;overflow:auto;scrollbar-width:none;margin-bottom:8px}#pz .pz-sug button{display:flex;align-items:center;gap:12px;width:100%;padding:9px 18px;text-align:start}.pz-sug .g{flex:1}.pz-sug b,.pz-sug small{display:block}.pz-sug small{color:var(--mu);font-size:13px}.pz-sug .hx{width:40px;height:40px;border-radius:13px;background:var(--sf2);color:var(--g);display:grid;place-items:center;flex:none}
.pz-opt{padding:4px 18px 0}#pz .pz-row{display:flex;align-items:center;gap:13px;width:100%;min-height:52px;padding:8px 0;text-align:start;border-bottom:1px solid var(--ln);cursor:pointer}.pz-row .g{flex:1}.pz-row small{display:block;color:var(--mu);font-size:13px;line-height:1.4}.pz-row>.pz-i{color:var(--g)}#pz .pz-pnl .pz-row{padding-inline:18px;border:0}.pz-row.red .dot{width:12px;height:12px;border-radius:50%;background:var(--ruby);margin-inline:5px;animation:psbl 1s infinite alternate}@keyframes psbl{to{opacity:.25}}
#pz select{width:auto;flex:none;max-width:60%;text-align:end;background:none;border:0;box-shadow:none;color:var(--mu);font:inherit;font-size:15px;padding:6px 2px;cursor:pointer}#pz select option{background:#17111f;color:#f8f2e7}
.pz-row .sw{width:46px;height:27px;border-radius:99px;background:var(--sf2);position:relative;flex:none;transition:.2s}.pz-row .sw::after{content:"";position:absolute;width:21px;height:21px;border-radius:50%;background:#fff;top:3px;inset-inline-start:3px;transition:.2s;box-shadow:0 2px 6px rgba(0,0,0,.3)}.pz-row[aria-checked=true] .sw{background:#c79b48}.pz-row[aria-checked=true] .sw::after{inset-inline-start:22px}
.pz-act{position:sticky;bottom:0;padding:14px 18px max(16px,env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--bg) 26%)}#pz .pz-act .pz-bt{position:relative;width:100%;height:50px;overflow:hidden}.pz-act .pz-bt>*{position:relative}#pz .pz-act .pz-bt>i{position:absolute;inset-block:0;inset-inline-start:0;width:0;background:rgba(255,255,255,.5);transition:width .25s}#pz .pz-act .go{pointer-events:none}.pz-act .go .pz-i{display:none}
.pz-bd{position:absolute;inset:0;z-index:60;background:rgba(5,3,9,.56);display:flex;align-items:flex-end;justify-content:center;animation:pzfd .2s}.pz-sh{width:100%;max-width:560px;max-height:84%;overflow:auto;scrollbar-width:none;background:var(--bg2);border-radius:28px 28px 0 0;padding:10px 0 max(22px,env(safe-area-inset-bottom));animation:pzup .26s cubic-bezier(.2,.8,.2,1)}.pz-sh::before{content:"";display:block;width:38px;height:4px;border-radius:4px;background:var(--ln);margin:0 auto 14px}#pz .pz-sh h2{padding:0 20px 12px;text-align:center}
.pz-kn{display:flex;flex-wrap:wrap;gap:10px;padding:4px 18px 18px;justify-content:center}.pz-kn .pz-i{color:var(--g)}.pz-orns{display:grid;grid-template-columns:repeat(6,1fr);padding:0 14px 6px}#pz .pz-orns button{display:grid;place-items:center;padding:6px}.pz-orns svg{width:46px;height:46px;max-width:100%}
.pz-fm{padding:0 20px}.pz-fld{display:block;padding:10px 0;border-bottom:1px solid var(--ln)}.pz-fld span{display:block;font-size:13px;color:var(--mu)}#pz .pz-fld input{width:100%;background:none;border:0;border-radius:0;box-shadow:none;outline:0;padding:4px 0;font:inherit;font-size:17px;color:var(--ink)}
.pz-two{display:flex;gap:9px;padding:16px 0 0}.pz-sh>.pz-two{padding:8px 20px 0}#pz .pz-two .pz-bt{flex:1}
@media(prefers-reduced-motion:reduce){#pz *{animation:none!important}}`; document.head.append(s);
  }
  css();
})();
