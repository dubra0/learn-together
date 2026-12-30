/* =====================================================================
   ✨ The look of the feed, the chats and the profile, with the pages that belong to them:
   #️⃣ hashtags (a page for each one, the popular ones, suggestions while writing) · 🔍 the search page (people)
   🖼️ the cover (only the person's own photo, moved, zoomed, in one of 5 shapes) · 📷 where the profile photo is cut
   💎 albums on the profile, with photos and short videos
   This file is the last one: it takes the place of some drawing functions of app.js and brings its own styles.
   It also works before supabase/update-76-hashtags-cover.sql is run (hashtags are then looked up in the posts, and the
   shape of the cover is kept on this phone only).
   ===================================================================== */
(() => {
  /* ---------- words ---------- */
  const W = {
    en: { pp_foryou: "For you", pp_following: "Following", pp_find: "A name, a hashtag or a word", pp_trend: "Popular hashtags", pp_look: "Look around", pp_posts: "{n} posts", pp_views: "{n} views",
      pp_use: "Post with this hashtag", pp_best: "Best", pp_newest: "Newest", pp_none: "No post with this hashtag yet. Be the first!", pp_newtag: "New hashtag", pp_cover: "Cover photo",
      pp_tpic: "Picture", pp_tshape: "Shape", pp_tadj: "Adjust", pp_own: "A photo from my phone", pp_zoom: "Zoom", pp_lr: "Left, right", pp_ud: "Up, down", pp_light: "Light", pp_center: "Back to the centre",
      pp_set: "Use it", pp_cancel: "Cancel", pp_drag: "Move and zoom with your fingers", pp_done: "Your cover was changed", pp_badpic: "This photo couldn't be opened", pp_savedT: "Saved", pp_newPost: "New post",
      pp_gem: "Colour of my profile", pp_ints: "What I like", pp_intph: "Add one", pp_edge: "Edge", pp_pos: "Move your photo into the circle", pp_photos: "My photos", pp_hash: "Hashtag",
      pp_sh: ["Bow", "Arch", "Dome", "Wave", "Straight"], pp_eg: ["Gold", "Silver", "Rose", "None"] },
    ckb: { pp_foryou: "بۆ تۆ", pp_following: "بەدواداچووەکان", pp_find: "ناو، هاشتاگ یان وشە", pp_trend: "هاشتاگە باوەکان", pp_look: "بگەڕێ", pp_posts: "{n} پۆست", pp_views: "{n} بینین",
      pp_use: "پۆستێک بەم هاشتاگە", pp_best: "باشترین", pp_newest: "نوێترین", pp_none: "هێشتا پۆستێک بەم هاشتاگە نییە. تۆ یەکەم بە!", pp_newtag: "هاشتاگی نوێ", pp_cover: "وێنەی پشتەوە",
      pp_tpic: "وێنە", pp_tshape: "شێوە", pp_tadj: "ڕێکخستن", pp_own: "وێنەیەک لە مۆبایلەکەم", pp_zoom: "گەورەکردن", pp_lr: "ڕاست و چەپ", pp_ud: "سەر و خوار", pp_light: "ڕووناکی", pp_center: "لە ناوەڕاست",
      pp_set: "دابنێ", pp_cancel: "پاشگەزبوونەوە", pp_drag: "بە پەنجە ڕایبکێشە و گەورەی بکە", pp_done: "وێنەی پشتەوە گۆڕدرا", pp_badpic: "ئەم وێنەیە نەکرایەوە", pp_savedT: "پاشەکەوتکراو", pp_newPost: "پۆستی نوێ",
      pp_gem: "ڕەنگی پرۆفایل", pp_ints: "حەزەکانم", pp_intph: "نوێ زیاد بکە", pp_edge: "لێوار", pp_pos: "وێنەکەت بخە ناو بازنەکە", pp_photos: "وێنەکانم", pp_hash: "هاشتاگ",
      pp_sh: ["باڵ", "کەوان", "گومەز", "شەپۆل", "ڕاست"], pp_eg: ["زێڕ", "زیو", "گوڵ", "بێ لێوار"] },
    ar: { pp_foryou: "لك", pp_following: "المتابَعون", pp_find: "اسم أو هاشتاق أو كلمة", pp_trend: "هاشتاقات رائجة", pp_look: "استكشف", pp_posts: "{n} منشور", pp_views: "{n} مشاهدة",
      pp_use: "انشر بهذا الهاشتاق", pp_best: "الأفضل", pp_newest: "الأحدث", pp_none: "لا منشورات بهذا الهاشتاق بعد. كن الأول!", pp_newtag: "هاشتاق جديد", pp_cover: "صورة الغلاف",
      pp_tpic: "الصورة", pp_tshape: "الشكل", pp_tadj: "الضبط", pp_own: "صورة من هاتفي", pp_zoom: "تكبير", pp_lr: "يمين ويسار", pp_ud: "أعلى وأسفل", pp_light: "الإضاءة", pp_center: "إلى الوسط",
      pp_set: "اعتماد", pp_cancel: "إلغاء", pp_drag: "حرّك الصورة وكبّرها بإصبعيك", pp_done: "تم تغيير الغلاف", pp_badpic: "تعذّر فتح هذه الصورة", pp_savedT: "المحفوظات", pp_newPost: "منشور جديد",
      pp_gem: "لون ملفي", pp_ints: "اهتماماتي", pp_intph: "أضف", pp_edge: "الحافة", pp_pos: "ضع صورتك داخل الدائرة", pp_photos: "صوري", pp_hash: "هاشتاق",
      pp_sh: ["جناح", "قوس", "قبة", "موجة", "مستقيم"], pp_eg: ["ذهبي", "فضي", "وردي", "بلا حافة"] },
    tr: { pp_foryou: "Sana özel", pp_following: "Takip", pp_find: "İsim, etiket veya kelime", pp_trend: "Popüler etiketler", pp_look: "Keşfet", pp_posts: "{n} gönderi", pp_views: "{n} görüntülenme",
      pp_use: "Bu etiketle paylaş", pp_best: "En iyi", pp_newest: "En yeni", pp_none: "Bu etikette henüz gönderi yok. İlk sen ol!", pp_newtag: "Yeni etiket", pp_cover: "Kapak fotoğrafı",
      pp_tpic: "Resim", pp_tshape: "Şekil", pp_tadj: "Ayarla", pp_own: "Telefonumdan fotoğraf", pp_zoom: "Yakınlaştır", pp_lr: "Sağ, sol", pp_ud: "Yukarı, aşağı", pp_light: "Işık", pp_center: "Ortala",
      pp_set: "Kullan", pp_cancel: "Vazgeç", pp_drag: "Parmağınla taşı ve yakınlaştır", pp_done: "Kapak değişti", pp_badpic: "Bu fotoğraf açılamadı", pp_savedT: "Kaydedilenler", pp_newPost: "Yeni gönderi",
      pp_gem: "Profil rengim", pp_ints: "Sevdiklerim", pp_intph: "Ekle", pp_edge: "Kenar", pp_pos: "Fotoğrafını daireye yerleştir", pp_photos: "Fotoğraflarım", pp_hash: "Etiket",
      pp_sh: ["Kanat", "Kemer", "Kubbe", "Dalga", "Düz"], pp_eg: ["Altın", "Gümüş", "Gül", "Kenarsız"] },
    fa: { pp_foryou: "برای تو", pp_following: "دنبال‌شده‌ها", pp_find: "نام، هشتگ یا کلمه", pp_trend: "هشتگ‌های محبوب", pp_look: "بگرد", pp_posts: "{n} پست", pp_views: "{n} بازدید",
      pp_use: "پست با این هشتگ", pp_best: "بهترین", pp_newest: "جدیدترین", pp_none: "هنوز پستی با این هشتگ نیست. تو اولی باش!", pp_newtag: "هشتگ جدید", pp_cover: "عکس کاور",
      pp_tpic: "عکس", pp_tshape: "شکل", pp_tadj: "تنظیم", pp_own: "عکسی از گوشی‌ام", pp_zoom: "بزرگ‌نمایی", pp_lr: "راست و چپ", pp_ud: "بالا و پایین", pp_light: "روشنایی", pp_center: "وسط",
      pp_set: "بگذار", pp_cancel: "لغو", pp_drag: "با انگشت جابه‌جا و بزرگ کن", pp_done: "کاور عوض شد", pp_badpic: "این عکس باز نشد", pp_savedT: "ذخیره‌شده‌ها", pp_newPost: "پست جدید",
      pp_gem: "رنگ پروفایل", pp_ints: "علاقه‌هایم", pp_intph: "اضافه کن", pp_edge: "لبه", pp_pos: "عکست را داخل دایره بگذار", pp_photos: "عکس‌هایم", pp_hash: "هشتگ",
      pp_sh: ["بال", "کمان", "گنبد", "موج", "صاف"], pp_eg: ["طلایی", "نقره‌ای", "رز", "بی‌لبه"] },
    de: { pp_foryou: "Für dich", pp_following: "Gefolgt", pp_find: "Name, Hashtag oder Wort", pp_trend: "Beliebte Hashtags", pp_look: "Entdecken", pp_posts: "{n} Beiträge", pp_views: "{n} Aufrufe",
      pp_use: "Mit diesem Hashtag posten", pp_best: "Beste", pp_newest: "Neueste", pp_none: "Noch kein Beitrag mit diesem Hashtag. Sei der Erste!", pp_newtag: "Neuer Hashtag", pp_cover: "Titelbild",
      pp_tpic: "Bild", pp_tshape: "Form", pp_tadj: "Anpassen", pp_own: "Foto von meinem Handy", pp_zoom: "Zoom", pp_lr: "Links, rechts", pp_ud: "Hoch, runter", pp_light: "Helligkeit", pp_center: "Zur Mitte",
      pp_set: "Übernehmen", pp_cancel: "Abbrechen", pp_drag: "Mit den Fingern schieben und zoomen", pp_done: "Titelbild geändert", pp_badpic: "Dieses Foto ließ sich nicht öffnen", pp_savedT: "Gespeichert", pp_newPost: "Neuer Beitrag",
      pp_gem: "Farbe meines Profils", pp_ints: "Was ich mag", pp_intph: "Hinzufügen", pp_edge: "Rand", pp_pos: "Schieb dein Foto in den Kreis", pp_photos: "Meine Fotos", pp_hash: "Hashtag",
      pp_sh: ["Schwinge", "Bogen", "Kuppel", "Welle", "Gerade"], pp_eg: ["Gold", "Silber", "Rosé", "Ohne"] },
    fr: { pp_foryou: "Pour toi", pp_following: "Abonnements", pp_find: "Un nom, un hashtag ou un mot", pp_trend: "Hashtags populaires", pp_look: "Explorer", pp_posts: "{n} publications", pp_views: "{n} vues",
      pp_use: "Publier avec ce hashtag", pp_best: "Meilleurs", pp_newest: "Récents", pp_none: "Aucune publication avec ce hashtag. Lance-toi !", pp_newtag: "Nouveau hashtag", pp_cover: "Photo de couverture",
      pp_tpic: "Image", pp_tshape: "Forme", pp_tadj: "Régler", pp_own: "Une photo de mon téléphone", pp_zoom: "Zoom", pp_lr: "Gauche, droite", pp_ud: "Haut, bas", pp_light: "Lumière", pp_center: "Recentrer",
      pp_set: "Appliquer", pp_cancel: "Annuler", pp_drag: "Déplace et zoome avec tes doigts", pp_done: "Couverture modifiée", pp_badpic: "Impossible d'ouvrir cette photo", pp_savedT: "Enregistrés", pp_newPost: "Nouvelle publication",
      pp_gem: "Couleur de mon profil", pp_ints: "Ce que j'aime", pp_intph: "Ajouter", pp_edge: "Bord", pp_pos: "Place ta photo dans le cercle", pp_photos: "Mes photos", pp_hash: "Hashtag",
      pp_sh: ["Aile", "Arc", "Dôme", "Vague", "Droit"], pp_eg: ["Or", "Argent", "Rose", "Sans"] },
    es: { pp_foryou: "Para ti", pp_following: "Siguiendo", pp_find: "Un nombre, hashtag o palabra", pp_trend: "Hashtags populares", pp_look: "Explorar", pp_posts: "{n} publicaciones", pp_views: "{n} vistas",
      pp_use: "Publicar con este hashtag", pp_best: "Mejores", pp_newest: "Recientes", pp_none: "Aún no hay publicaciones con este hashtag. ¡Sé la primera persona!", pp_newtag: "Hashtag nuevo", pp_cover: "Foto de portada",
      pp_tpic: "Imagen", pp_tshape: "Forma", pp_tadj: "Ajustar", pp_own: "Una foto de mi teléfono", pp_zoom: "Zoom", pp_lr: "Izq., der.", pp_ud: "Arriba, abajo", pp_light: "Luz", pp_center: "Al centro",
      pp_set: "Usar", pp_cancel: "Cancelar", pp_drag: "Mueve y amplía con los dedos", pp_done: "Portada cambiada", pp_badpic: "No se pudo abrir esta foto", pp_savedT: "Guardados", pp_newPost: "Nueva publicación",
      pp_gem: "Color de mi perfil", pp_ints: "Lo que me gusta", pp_intph: "Añadir", pp_edge: "Borde", pp_pos: "Coloca tu foto en el círculo", pp_photos: "Mis fotos", pp_hash: "Hashtag",
      pp_sh: ["Ala", "Arco", "Cúpula", "Ola", "Recto"], pp_eg: ["Oro", "Plata", "Rosa", "Sin borde"] },
  };
  const CW = {   // 🖼️ the cover and 🎬 videos in an album
    en: { pp_cvadd: "Add your background", pp_cvrm: "Remove the photo", pp_hlvl: "The video is too long (max 1 minute)", pp_hlbv: "This video couldn't be opened" },
    ckb: { pp_cvadd: "باکگراوندی خۆت دابنێ", pp_cvrm: "وێنەکە لاببە", pp_hlvl: "ڤیدیۆکە زۆر درێژە (زۆرترین ١ خولەک)", pp_hlbv: "ئەم ڤیدیۆیە نەکرایەوە" },
    ar: { pp_cvadd: "أضف خلفيتك", pp_cvrm: "إزالة الصورة", pp_hlvl: "الفيديو طويل جداً (الحد دقيقة واحدة)", pp_hlbv: "تعذّر فتح هذا الفيديو" },
    tr: { pp_cvadd: "Arka planını ekle", pp_cvrm: "Fotoğrafı kaldır", pp_hlvl: "Video çok uzun (en fazla 1 dakika)", pp_hlbv: "Bu video açılamadı" },
    fa: { pp_cvadd: "پس‌زمینه‌ات را بگذار", pp_cvrm: "حذف عکس", pp_hlvl: "ویدیو خیلی طولانی است (حداکثر ۱ دقیقه)", pp_hlbv: "این ویدیو باز نشد" },
    de: { pp_cvadd: "Eigenen Hintergrund hinzufügen", pp_cvrm: "Foto entfernen", pp_hlvl: "Das Video ist zu lang (max. 1 Minute)", pp_hlbv: "Dieses Video konnte nicht geöffnet werden" },
    fr: { pp_cvadd: "Ajoute ton arrière-plan", pp_cvrm: "Retirer la photo", pp_hlvl: "La vidéo est trop longue (1 minute max)", pp_hlbv: "Impossible d'ouvrir cette vidéo" },
    es: { pp_cvadd: "Añade tu fondo", pp_cvrm: "Quitar la foto", pp_hlvl: "El vídeo es demasiado largo (máx. 1 minuto)", pp_hlbv: "No se pudo abrir este vídeo" },
  };
  // 💎 the little albums on a profile: pp_hls = names to start with (without a picture: everyone adds their own)
  const HW = {
    en: { pp_hls: ["Travel", "Coffee", "Winter", "Nights"], pp_hln: "New", pp_hlt: "New album", pp_hle: "Edit album", pp_hlname: "Name", pp_hlph: "Photos and videos (up to 8)", pp_hlneed: "Give it a name and add a photo or a video", pp_hlmax: "You can have up to 8 albums", pp_hldel: "Delete", pp_hldelq: "Delete this album and everything in it?", pp_pics: "Photos" },
    ckb: { pp_hls: ["سەفەر", "قاوە", "زستان", "شەوان"], pp_hln: "نوێ", pp_hlt: "ئەلبوومی نوێ", pp_hle: "دەستکاریی ئەلبووم", pp_hlname: "ناو", pp_hlph: "وێنە و ڤیدیۆ (تا ٨ دانە)", pp_hlneed: "ناوێکی بۆ بنووسە و وێنەیەک یان ڤیدیۆیەک زیاد بکە", pp_hlmax: "دەتوانیت تا ٨ ئەلبوومت هەبێت", pp_hldel: "سڕینەوە", pp_hldelq: "ئەم ئەلبوومە و هەموو ناوەڕۆکەکەی بسڕدرێتەوە؟", pp_pics: "وێنەکان" },
    ar: { pp_hls: ["سفر", "قهوة", "شتاء", "ليالي"], pp_hln: "جديد", pp_hlt: "ألبوم جديد", pp_hle: "تعديل الألبوم", pp_hlname: "الاسم", pp_hlph: "صور وفيديوهات (حتى 8)", pp_hlneed: "اكتب اسماً وأضف صورة أو فيديو", pp_hlmax: "يمكنك إنشاء 8 ألبومات كحد أقصى", pp_hldel: "حذف", pp_hldelq: "حذف هذا الألبوم وكل ما فيه؟", pp_pics: "الصور" },
    tr: { pp_hls: ["Seyahat", "Kahve", "Kış", "Geceler"], pp_hln: "Yeni", pp_hlt: "Yeni albüm", pp_hle: "Albümü düzenle", pp_hlname: "İsim", pp_hlph: "Fotoğraf ve videolar (en çok 8)", pp_hlneed: "Bir isim yaz ve fotoğraf ya da video ekle", pp_hlmax: "En çok 8 albümün olabilir", pp_hldel: "Sil", pp_hldelq: "Bu albüm ve içindeki her şey silinsin mi?", pp_pics: "Fotoğraflar" },
    fa: { pp_hls: ["سفر", "قهوه", "زمستان", "شب‌ها"], pp_hln: "جدید", pp_hlt: "آلبوم جدید", pp_hle: "ویرایش آلبوم", pp_hlname: "نام", pp_hlph: "عکس و ویدیو (تا ۸ مورد)", pp_hlneed: "نامی بنویس و عکس یا ویدیویی اضافه کن", pp_hlmax: "حداکثر ۸ آلبوم می‌توانی داشته باشی", pp_hldel: "حذف", pp_hldelq: "این آلبوم و همهٔ محتوایش حذف شود؟", pp_pics: "عکس‌ها" },
    de: { pp_hls: ["Reisen", "Kaffee", "Winter", "Nächte"], pp_hln: "Neu", pp_hlt: "Neues Album", pp_hle: "Album bearbeiten", pp_hlname: "Name", pp_hlph: "Fotos und Videos (bis zu 8)", pp_hlneed: "Gib einen Namen ein und füge ein Foto oder Video hinzu", pp_hlmax: "Du kannst bis zu 8 Alben haben", pp_hldel: "Löschen", pp_hldelq: "Dieses Album mit allem darin löschen?", pp_pics: "Fotos" },
    fr: { pp_hls: ["Voyages", "Café", "Hiver", "Nuits"], pp_hln: "Nouveau", pp_hlt: "Nouvel album", pp_hle: "Modifier l'album", pp_hlname: "Nom", pp_hlph: "Photos et vidéos (8 au plus)", pp_hlneed: "Donne un nom et ajoute une photo ou une vidéo", pp_hlmax: "Tu peux avoir 8 albums au plus", pp_hldel: "Supprimer", pp_hldelq: "Supprimer cet album et tout son contenu ?", pp_pics: "Photos" },
    es: { pp_hls: ["Viajes", "Café", "Invierno", "Noches"], pp_hln: "Nuevo", pp_hlt: "Álbum nuevo", pp_hle: "Editar álbum", pp_hlname: "Nombre", pp_hlph: "Fotos y vídeos (hasta 8)", pp_hlneed: "Pon un nombre y añade una foto o un vídeo", pp_hlmax: "Puedes tener hasta 8 álbumes", pp_hldel: "Eliminar", pp_hldelq: "¿Eliminar este álbum y todo su contenido?", pp_pics: "Fotos" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o, HW[l], CW[l]); } catch {}
  const bare = (s) => String(s || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{M}\p{N})]+$/u, "");   // the words without the emoji beside them (this look has drawn icons)

  /* ---------- thin line drawings ---------- */
  const P = {
    search: "M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6ZM20 20l-4.3-4.3", plus: "M12 5v14M5 12h14", heart: "M12 20.3S3.5 15.4 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.700 0 0 1 8.500 2.700c0 6.100-8.500 11-8.500 11Z",
    chat: "M20.5 12a8 8 0 0 1-11.7 7.1L4 20.4l1.4-4.6A8 8 0 1 1 20.5 12Z", save: "M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4.4L6 21z", share: "M20.5 4 10 14.5M20.5 4l-6.6 16.5-3.4-6.5L4 10.6z",
    more: "M5 12h.01M12 12h.01M19 12h.01", back: "m14.500 5-7 7 7 7", arr: "M4.500 12h15M13.500 6l6 6-6 6",
    gear: "M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400ZM19.200 14l1.600 2.400-2.400 2.900-2.700-1a7.600 7.600 0 0 1-1.700 1L13.500 21h-3l-.6-1.900a7.600 7.600 0 0 1-1.700-1l-2.700 1-2.400-2.900L4.800 14a7.800 7.800 0 0 1 0-4L3.200 7.600l2.400-2.900 2.700 1a7.600 7.600 0 0 1 1.700-1L10.500 3h3l.6 1.700a7.600 7.600 0 0 1 1.700 1l2.700-1 2.400 2.900L19.200 10a7.800 7.800 0 0 1 0 4Z",
    eye: "M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
    gift: "M4 11h16v8.500a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 7.500h18V11H3zM12 7.500v13M12 7.500S10.500 3 8 3.500 8 7.500 12 7.500Zm0 0S13.500 3 16 3.500 16 7.500 12 7.500Z",
    coin: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500l3.200 4.500-3.200 4.500L8.800 12z", pen: "M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.500a2.100 2.100 0 0 1 0 3L8.500 19zM14 6.500l3.500 3.500",
    cam: "M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500zM12 16a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600Z",
    img: "M4 6a1.500 1.500 0 0 1 1.500-1.500h13A1.500 1.500 0 0 1 20 6v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15.500 9h.01",
    vid: "M3.500 7.500A1.500 1.500 0 0 1 5 6h9a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 14 18H5a1.500 1.500 0 0 1-1.500-1.500zM15.500 10.500l5-3v9l-5-3", ok: "m5 12.500 4.500 4.500L19 7.500", x: "M6 6l12 12M18 6 6 18", play: "M7.500 4.500v15l12-7.500z",
    lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3", hash: "M9.500 4 7.500 20M16.500 4l-2 16M4.500 9h16M3.500 15h16", pin: "M9 4h6l-1 6 3 3H7l3-3zM12 13v7.500", rep: "M4.500 11V9.500a3 3 0 0 1 3-3H19M16 3.500l3 3-3 3M19.500 13v1.500a3 3 0 0 1-3 3H5M8 20.500l-3-3 3-3",
    grid: "M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z", head: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5.500H5.500A1.500 1.500 0 0 1 4 18zM20 14h-3v5.500h1.500A1.500 1.500 0 0 0 20 18z",
    link: "M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1", move: "M12 3.500v17M3.500 12h17M9.500 6 12 3.500 14.500 6M9.500 18l2.500 2.500 2.500-2.500M6 9.500 3.500 12 6 14.500M18 9.500l2.500 2.500-2.500 2.500",
  };
  const ic = (k, c = "") => `<svg class="pp-i ${k === "more" ? "pp-dots" : ""} ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;

  /* ---------- the shapes and edges of the cover, the colours of the profile ---------- */
  const SH = {   // [the picture's outline, its lower edge, where the middle of the photo sits (part of the height)]
    notch: ["M0,0H1V.92C.83,.92 .8,.89 .745,.79C.68,.67 .6,.62 .5,.62C.4,.62 .32,.67 .255,.79C.2,.89 .17,.92 0,.92Z", "M0,.92C.17,.92 .2,.89 .255,.79C.32,.67 .4,.62 .5,.62C.6,.62 .68,.67 .745,.79C.8,.89 .83,.92 1,.92", .92],
    arch: ["M0,0H1V.7Q.5,1.18 0,.7Z", "M0,.7Q.5,1.18 1,.7", .93],
    dome: ["M0,0H1V.64C.82,.66 .64,.75 .5,.98C.36,.75 .18,.66 0,.64Z", "M0,.64C.18,.66 .36,.75 .5,.98C.64,.75 .82,.66 1,.64", .93],
    wave: ["M0,0H1V.66C.84,.62 .68,.7 .54,.82C.38,.96 .18,1 0,.86Z", "M0,.86C.18,1 .38,.96 .54,.82C.68,.7 .84,.62 1,.66", .87],
    flat: ["M0,0H1V.84H0Z", "M0,.84H1", .84],
  };
  const EG = { gold: ["#ecd092", "#c79b48"], silver: ["#eef1f6", "#a9b2c2"], rose: ["#ffc3b4", "#d98a7a"], none: null };
  const GEM = { gold: "#ecd092", ruby: "#ff6f88", emerald: "#4fd6a2", sapphire: "#78a6ff", amethyst: "#c093ff", pearl: "#e9e2da" };
  {
    const d = document.createElement("div"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<svg width="0" height="0"><defs>${Object.entries(SH).map(([k, s]) => `<clipPath id="pp-cs-${k}" clipPathUnits="objectBoundingBox"><path d="${s[0]}"/></clipPath>`).join("")}
      ${Object.entries(EG).filter(([, g]) => g).map(([k, g]) => `<linearGradient id="pp-e-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${g[1]}"/><stop offset=".3" stop-color="${g[0]}"/><stop offset=".5" stop-color="#fff"/><stop offset=".7" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient>`).join("")}</defs></svg>`;
    document.body.append(d);
  }
  const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const numOr = (v, a, b, d) => { v = v === null || v === "" ? NaN : Number(v); return Number.isFinite(v) ? clamp(v, a, b) : d; };
  // what another person saved is never trusted as it is: only known names and numbers in their range pass
  function clean(l) {
    l = l && typeof l === "object" ? l : {}; const c = l.c && typeof l.c === "object" ? l.c : {};
    return { c: { x: numOr(c.x, 0, 100, 50), y: numOr(c.y, 0, 100, 50), z: numOr(c.z, 1, 4, 1), lt: numOr(c.lt, 45, 130, 100), sh: has(SH, c.sh) ? c.sh : "notch", eg: has(EG, c.eg) ? c.eg : "gold" },
      g: has(GEM, l.g) ? l.g : "gold", i: (Array.isArray(l.i) ? l.i : []).filter((x) => typeof x === "string").map((x) => x.trim().slice(0, 20)).filter(Boolean).slice(0, 5),
      // the albums: only a name and the numbers of the photos are kept; the addresses are made here, always inside that person's own folder
      h: (Array.isArray(l.h) ? l.h : []).filter((a) => a && typeof a.n === "string" && Array.isArray(a.p)).map((a) => ({ n: a.n.trim().slice(0, 16), p: a.p.filter((x) => typeof x === "string" && /^[a-z0-9]{8}$/.test(x)).slice(0, 8) })).filter((a) => a.n && a.p.length).slice(0, 8) };
  }
  const LOOK_KEY = () => "pp_look_" + (me?.id || "");
  const lookCache = new Map();   // other people's
  let mine = null, noLook = false;
  function lookOf(p) {
    if (!p) return clean();
    if (me && p.id === me.id) { if (mine) return mine; if (p.look) return clean(p.look); try { return clean(JSON.parse(localStorage.getItem(LOOK_KEY()) || "null")); } catch { return clean(); } }
    return clean(p.look || (lookCache.has(p.id) ? lookCache.get(p.id) : pfMemo.get(p.id)?.look));   // (the look from last time shows with the page)
  }
  function setMine(l) { mine = clean(l); try { localStorage.setItem(LOOK_KEY(), JSON.stringify(mine)); } catch {} }
  const missing = (e) => !!e && (/^(PGRST20[24]|42883|42703|42P01|42501)$/.test(e.code || "") || /could not find|does not exist|schema cache/i.test(e.message || ""));
  async function pushLook(extra) {
    let r = noLook ? null : await sb.from("profiles").update({ ...extra, look: mine }).eq("id", me.id).select().single();
    if (!r || (r.error && missing(r.error))) {
      noLook = true;   // (update-76 is not run yet: the shape stays on this phone)
      if (!extra) return;
      r = await sb.from("profiles").update(extra).eq("id", me.id).select().single();
    }
    if (r.error) throw r.error;
    profile = r.data; profileCache.set(me.id, r.data);
    try { localStorage.setItem("me_profile_v1", JSON.stringify({ id: me.id, at: Date.now(), p: profile })); } catch {}
  }

  const coverIn = (url, c) => `<div class="pp-cvc" style="-webkit-clip-path:url(#pp-cs-${c.sh});clip-path:url(#pp-cs-${c.sh})">${url ? `<img alt="" draggable="false" src="${esc(url)}" style="${imgCss(c)}">` : ""}<i></i></div>${EG[c.eg]
    ? `<svg class="pp-eg" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="${SH[c.sh][1]}" stroke="${EG[c.eg][0]}" stroke-opacity=".26" stroke-width="7"/><path d="${SH[c.sh][1]}" stroke="url(#pp-e-${c.eg})" stroke-width="2.2"/></svg>` : ""}`;
  const imgCss = (c) => `object-position:${c.x}% ${c.y}%;transform-origin:${c.x}% ${c.y}%;transform:scale(${c.z});filter:brightness(${c.lt / 100})`;

  /* ---------- #️⃣ hashtags in a text ---------- */
  const TAG_RE = /#([\p{L}\p{M}\p{N}_\u200c]{1,40})/gu;
  const tagsOf = (s) => [...new Set([...String(s || "").matchAll(TAG_RE)].map((m) => m[1].toLowerCase()))].slice(0, 10);
  function linkify(s) {   // (looked for in the raw text: after esc() a ' becomes &#39; and would look like a hashtag)
    s = String(s || ""); let o = "", i = 0;
    for (const m of s.matchAll(TAG_RE)) { o += esc(s.slice(i, m.index)) + `<span role="button" tabindex="0" class="pp-tag" data-hash="${esc(m[1].toLowerCase())}">#${esc(m[1])}</span>`; i = m.index + m[0].length; }
    return o + esc(s.slice(i));
  }
  document.addEventListener("click", (e) => { const b = e.target.closest?.("[data-hash]"); if (!b) return; e.preventDefault(); e.stopPropagation(); openTag(b.dataset.hash); }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches?.("[data-hash]")) e.target.click(); });

  let noSql = false, myTags = null;
  const TREND_KEY = "pp_trend";
  const localCount = () => {   // counted from the posts this phone has seen
    const n = new Map(); for (const p of feedCache.values()) for (const x of tagsOf(p.body)) n.set(x, (n.get(x) || 0) + 1);
    return [...n].map(([tag, c]) => ({ tag, n: c })).sort((a, b) => b.n - a.n).slice(0, 12);
  };
  const kept = () => { try { const o = JSON.parse(localStorage.getItem(TREND_KEY) || "null"); return o && Array.isArray(o.rows) ? o : null; } catch { return null; } };
  let trendP = null;
  async function trending() {
    const k = kept(); if (k && Date.now() - k.at < 30 * 60e3) return k.rows;
    if (!noSql && !trendP) trendP = sb.rpc("trending_tags", { p_limit: 12 }).then((r) => {
      if (r.error) { if (missing(r.error)) noSql = true; return null; }
      const rows = (r.data || []).map((x) => ({ tag: String(x.tag), n: Number(x.posts) || 0 }));
      try { localStorage.setItem(TREND_KEY, JSON.stringify({ at: Date.now(), rows })); } catch {}
      return rows;
    }, () => null).finally(() => { trendP = null; });
    return (await trendP) || (k && k.rows) || localCount();
  }
  async function followedTags() {
    if (myTags || noSql) return myTags || new Set();
    const r = await sb.from("tag_follows").select("tag").order("created_at", { ascending: false }).limit(50);
    if (r.error) return new Set();
    return (myTags = new Set((r.data || []).map((x) => x.tag)));
  }
  const cnt = (n) => fmtNum(Number(n) || 0);

  /* ================= 📱 the feed ================= */
  window.likeBtnInner = (post) => `${ic("heart")}<span>${fmtNum(post.like_count)}</span>`;
  window.reelHtml = function (post, i) {
    const u = profileCache.get(post.user_id) || { name: t("guest") }, vid = safeVideo(post.video_url);
    const big = !vid && post.image_url && safeAvatar(post.image_url) ? post.image_url : "", img = big && photoFor(big);
    const canFollow = post.user_id !== me.id && !following.has(post.user_id);
    const lazy = Number.isInteger(i) && i >= 3;   // ⚡ only the first 3 posts load their picture/video at once
    const learn = (Array.isArray(u.learning) ? u.learning : [])[0]?.lang;
    return `<section class="reel ${img || vid ? "" : "tg" + (post.id % 6)}" data-post="${post.id}">
      ${vid ? `<video class="reel-video" src="${esc(vid)}"${posterOf(vid) ? ` poster="${esc(posterOf(vid))}"` : ""} playsinline loop muted preload="${slowNet || lazy ? "none" : "metadata"}" data-rv="${post.id}"></video><div class="reel-paused" hidden>${ic("play")}</div>`
        : img ? `<div class="reel-bg" ${lazy ? `data-bg="${esc(img)}"` : `style="background-image:url('${esc(img)}')"`}></div><img class="reel-img" src="${esc(img)}"${img !== big ? ` data-big="${esc(big)}"` : ""} alt="" loading="lazy">`
        : `<div class="reel-text" dir="auto">${linkify(post.body)}</div>`}
      <div class="reel-shade"></div>
      <div class="reel-rail">
        <div class="rail-av" data-person="${esc(post.user_id)}">${avHtml(u.name, u.avatar_url, "sm")}${canFollow ? `<button type="button" class="plus" data-rfollow="${esc(post.user_id)}" aria-label="${esc(bare(t("pf_follow")))}">${ic("plus")}</button>` : ""}</div>
        <button type="button" class="rail-btn ${likedSet.has(post.id) ? "on" : ""}" data-like="${post.id}">${likeBtnInner(post)}</button>
        <button type="button" class="rail-btn" data-cm="${post.id}">${ic("chat")}<span>${post.comment_count || 0}</span></button>
        ${window.FeedPlus ? `<button type="button" class="rail-btn" data-fsave="${post.id}" aria-label="${esc(t("fp_save"))}">${ic("save")}</button>` : ""}
        <button type="button" class="rail-btn" data-pshare="${post.id}" aria-label="${esc(t("share"))}">${ic("share")}</button>
        <button type="button" class="rail-btn" data-pmore="${post.id}" aria-label="more">${ic("more")}</button>
      </div>
      <div class="reel-info">
        <div class="nm" data-person="${esc(post.user_id)}" dir="auto"><span>${esc(u.name)}</span> ${flag(u.country)} ${lvHtml(u)}</div>
        ${(img || vid) && post.body ? `<div class="cap" dir="auto">${linkify(post.body)}</div>` : ""}
        <div class="tm">${window.PostStudio?.lang(post) || (u.native_lang && learn ? `<span class="pp-lng">${esc(pfLangName(u.native_lang))}${ic("arr", "flip")}${esc(pfLangName(learn))}</span>` : "")}${window.PostStudio?.chips(post) || ""}<span>${esc(shortTime(post.created_at))}</span><span class="pp-vw">${ic("eye")}<span data-views="${post.id}">${fmtNum(post.view_count)}</span></span></div>
      </div>${vid ? `<div class="pp-prog"><i></i></div>` : ""}</section>`;
  };
  const oldWire = window.wireReels;
  window.wireReels = function (root) {
    oldWire(root);
    root.querySelectorAll("video.reel-video").forEach((v) => {   // the thin line: how far the video is
      const line = v.closest(".reel")?.querySelector(".pp-prog i"); if (!line || v._pp) return; v._pp = true;
      const e = window.PostEditor?.clean(feedCache.get(Number(v.dataset.rv))?.edit) || {};
      v.addEventListener("timeupdate", () => { const a = Number(e.a) || 0, b = Number(e.b) || v.duration; if (b > a && Number.isFinite(b)) line.style.transform = `scaleX(${clamp((v.currentTime - a) / (b - a), 0, 1)})`; });
    });
  };
  // double tap: a heart where the finger was
  let tap = [0, 0]; document.addEventListener("pointerdown", (e) => { tap = [e.clientX, e.clientY]; }, { capture: true, passive: true });
  window.likeWithHeart = function (id, el) {
    const r = el.getBoundingClientRect(), h = document.createElement("span"); h.className = "pp-hrt"; h.innerHTML = ic("heart");
    h.style.left = clamp(tap[0] - r.left, 48, Math.max(48, r.width - 48)) + "px"; h.style.top = clamp(tap[1] - r.top, 48, Math.max(48, r.height - 48)) + "px";
    el.appendChild(h); setTimeout(() => h.remove(), 900);
    if (!likedSet.has(id)) toggleLike(id);
  };
  const oldFeed = window.renderFeedTab;
  window.renderFeedTab = function () {
    const done = oldFeed();   // (its first part, the top bar and the saved posts, is drawn at once)
    const top = document.querySelector("#tab-feed .feed-top");
    if (top) {
      const seg = (k, w) => `<button type="button" class="${feedKind === k ? "on" : ""}" data-fk="${k}">${esc(t(w))}</button>`;
      top.classList.add("pp-ftop");
      top.innerHTML = `<div class="pp-r1"><button type="button" class="pp-ib" id="feed-search" aria-label="${esc(t("ps_ph"))}">${ic("search")}</button><div class="pp-fseg">${seg("all", "pp_foryou")}${seg("following", "pp_following")}</div>
        <button type="button" class="pp-ib" id="feed-new" aria-label="${esc(t("pp_newPost"))}">${ic("plus")}</button></div><div class="pp-trend pp-hs" hidden></div>`;
      top.querySelector("#feed-search").addEventListener("click", () => openFind());
      top.querySelector("#feed-new").addEventListener("click", () => openCompose());
      top.querySelectorAll("[data-fk]").forEach((b) => b.addEventListener("click", () => {
        const box = $("#tab-feed"); if (b.dataset.fk === feedKind) return box.scrollTo({ top: 0, behavior: "smooth" });
        feedKind = b.dataset.fk; box.scrollTop = 0; window.renderFeedTab();
      }));
      feedTags();
      Promise.resolve(done).then(feedTags, () => {});
    }
    return done;
  };
  async function feedTags() {
    const [rows, fol] = await Promise.all([trending(), followedTags()]).catch(() => [[], new Set()]);
    const box = document.querySelector("#tab-feed .pp-trend"); if (!box) return;
    const tags = [...new Set([...rows.filter((x) => fol.has(x.tag)).map((x) => x.tag), ...rows.map((x) => x.tag)])].slice(0, 10);
    box.hidden = !tags.length; const html = tags.map((x) => `<button type="button" data-hash="${esc(x)}">#${esc(x)}</button>`).join("");
    if (box._h !== html) { box._h = html; box.innerHTML = html; }
  }

  /* ================= 💬 the chats ================= */
  window.renderChatsTab = async function () {
    const box = $("#tab-chats"), seq = ++chatsSeq, friends = mutualFriends();
    box.innerHTML = `<div class="chat-head"><h2>${esc(t("tabChats"))}</h2><span class="ch-new" id="ch-new" hidden></span><button type="button" class="pp-ib" id="pp-chs" aria-label="${esc(t("searchChats"))}">${ic("search")}</button></div>
      <div class="pp-chq" hidden><input class="chat-search" id="chat-search" type="search" placeholder="${esc(t("searchChats"))}" autocomplete="off"></div>
      <div class="friends-strip" id="friends-strip"></div>
      <div id="inbox-list"><div class="empty">…</div></div>`;
    const inp = $("#chat-search"), q = box.querySelector(".pp-chq");
    const filter = () => {
      const v = inp.value.trim().toLowerCase();
      box.querySelectorAll("#inbox-list [data-dm], #friends-strip [data-dm]").forEach((el) => { const p = profileCache.get(el.dataset.dm); el.hidden = !!v && !(p?.name || "").toLowerCase().includes(v); });
    };
    inp.addEventListener("input", filter);
    $("#pp-chs").addEventListener("click", () => { q.hidden = !q.hidden; if (q.hidden) { inp.value = ""; filter(); } else inp.focus(); });
    const inboxP = fillInbox($("#inbox-list")), strip = $("#friends-strip");
    if (window.Stories) { await Stories.fillRow(strip); if (seq !== chatsSeq) return; }
    else {
      await loadProfiles(friends); if (seq !== chatsSeq) return;
      strip.innerHTML = friends.map((id) => { const p = profileCache.get(id) || { name: t("guest") }; return `<button type="button" data-dm="${esc(id)}">${avHtml(p.name, p.avatar_url, "md")}<span class="fn" dir="auto">${esc(p.name)}</span></button>`; }).join("");
      strip.querySelectorAll("[data-dm]").forEach((el) => el.addEventListener("click", () => openDm(el.dataset.dm)));
    }
    await inboxP;
  };
  // 🟢 who is in the app right now (people who hide it are not told by the server)
  const online = { at: 0, ids: new Set(), key: "" };
  const oldInbox = window.paintInbox;
  window.paintInbox = function (box, list) {
    oldInbox(box, list);
    const ids = list.map((c) => c.id).slice(0, 60), key = ids.slice().sort().join();
    const dots = () => box.querySelectorAll(".ch-row[data-dm]").forEach((r) => { const on = online.ids.has(r.dataset.dm), d = r.querySelector(".pp-on"); if (on && !d) r.insertAdjacentHTML("beforeend", `<i class="pp-on"></i>`); else if (!on && d) d.remove(); });
    dots();
    if (!ids.length || noSql || (key === online.key && Date.now() - online.at < 45e3)) return;
    online.at = Date.now(); online.key = key;
    sb.rpc("online_of", { p_ids: ids }).then((r) => {
      if (r.error) { if (missing(r.error)) noSql = true; return; }
      online.ids = new Set((r.data || []).map((x) => (typeof x === "string" ? x : x.online_of || Object.values(x)[0]))); if (box.isConnected) dots();
    }, () => {});
  };

  /* ================= 👤 the profile ================= */
  window.pfLevelBarHtml = function (p) {
    const coins = Number(p.gift_coins || 0), L = coinLevel(coins);
    const pct = L >= 100 ? 100 : clamp(((coins - LV_NEED[L]) / (LV_NEED[L + 1] - LV_NEED[L])) * 100, 2, 100);
    const txt = L >= 100 ? t("lv_max") : t("pf_lvLeft", { n: (LV_NEED[L + 1] - coins).toLocaleString("en-US"), lv: L + 1 });
    return `<button type="button" class="pf2-lvbar" data-act="level"><span class="tx">${esc(bare(txt))}</span><span class="bar"><i style="width:${pct.toFixed(1)}%"></i></span></button>`;
  };
  const intsHtml = (l) => l.i.map((x) => { const g = tagsOf("#" + x.replace(/\s+/g, "_"))[0]; return g ? `<span role="button" tabindex="0" class="pp-tag" data-hash="${esc(g)}">#${esc(x.replace(/\s+/g, "_"))}</span>` : ""; }).join("");
  window.profileCardHtml = function (p, o) {
    const isMe = !!o.isMe, L = lookOf(p), dia = diaHtml(p, L, isMe);
    const G = (act, icon, label, extra = "", cls = "") => `<button class="glass ${cls}" type="button" data-act="${act}" aria-label="${esc(label)}">${ic(icon, icon === "back" ? "flip" : "")}${extra}</button>`;
    const top = isMe
      ? `<span class="pf2-tl">${G("settings", "gear", t("settings"))}${window.Visitors ? G("visitors", "eye", "visitors", `<span class="n" hidden></span>`, "pf2-eye") : ""}${window.Support ? G("support", "head", "support", `<span class="n pf-sup-dot" hidden></span>`, "pp-sup") : ""}</span>
         <span class="pf2-tl">${typeof openWallet === "function" ? `<button class="glass pp-coin" type="button" data-act="wallet" aria-label="wallet">${ic("coin")}<span class="pf2-coins">…</span></button>` : ""}${G("ppcover", "img", t("pp_cover"))}</span>`
      : G("back", "back", "back") + G("more", "more", "more");
    let acts;
    if (isMe) acts = `<button class="pp-bt p" type="button" data-act="edit">${ic("pen")}${esc(bare(t("pf_edit")))}</button><button class="pp-bt o sq" type="button" data-act="newpost" aria-label="${esc(t("pp_newPost"))}">${ic("plus")}</button>`;
    else {
      const f = following.has(p.id), fm = myFollowers.has(p.id);
      acts = `<button class="pp-bt ${f ? "o" : "p"}" type="button" data-act="follow">${ic(f ? "ok" : "plus")}${esc(bare(f ? t("pf_following") : fm ? t("followBack") : t("pf_follow")))}</button>` +
        `<button class="pp-bt o sq" type="button" data-act="${o.canMsg ? "msg" : "msg-locked"}" aria-label="${esc(t("messageBtn"))}">${ic(o.canMsg ? "chat" : "lock")}</button>` +
        `<button class="pp-bt o sq" type="button" data-act="gift" aria-label="${esc(t("gifts"))}">${ic("gift")}</button>`;
    }
    const rel = !me || p.id === me.id ? "" : following.has(p.id) && myFollowers.has(p.id) ? t("friendsTag") : myFollowers.has(p.id) ? t("followsYou") : "";
    const learn = (Array.isArray(p.learning) ? p.learning : []).filter((l) => l && l.lang);
    const langs = [p.native_lang ? `<span>${esc(pfLangName(p.native_lang))}</span>` : "", learn.map((l) => `<span>${esc(pfLangName(l.lang))}${LEVEL_CODES[l.level] ? ` <em>${esc(LEVEL_CODES[l.level].split("–")[0])}</em>` : ""}</span>`).join("")].filter(Boolean).join(ic("arr", "flip"));
    const stat = (k, w) => `<button type="button" data-fl="${k}"><b data-n="${k}">…</b><small>${esc(w)}</small></button>`;
    const tab = (k, icon, w) => `<button type="button" role="tab" data-pftab="${k}" aria-selected="${k === "posts"}" aria-label="${esc(w)}">${ic(icon)}</button>`;
    return `<div class="pf2 pp${isMe ? " me" : ""}" style="--gem:${GEM[L.g]};--ph:${SH[L.c.sh][2]}">
      <div class="pp-cv"><div class="pp-cvw">${coverIn(safeAvatar(p.cover_url), L.c)}</div>${isMe && !safeAvatar(p.cover_url) ? `<span class="pp-cvadd">${ic("plus")}${esc(t("pp_cvadd"))}</span>` : ""}<div class="pf2-top">${top}</div></div>
      <div class="pf2-head">
        <button type="button" class="pf2-av" aria-label="photo">${avHtml(p.name, p.avatar_url, "lg")}${isMe ? `<span class="pf2-cam">${ic("cam")}</span>` : ""}</button>
        <div class="pf2-name" dir="auto"><span>${esc(p.name || "")}</span>${vfHtml(p)} ${flag(p.country)}</div>
        <div class="pp-at"><button type="button" class="pf2-idline" hidden></button><span class="pf2-lv" data-act="level">${lvPlate(p)}</span>${rel ? `<span class="tag">${esc(rel)}</span>` : ""}</div>
        ${p.bio ? `<p class="pf2-bio" dir="auto">${linkify(p.bio)}</p>` : ""}
        ${langs ? `<div class="pp-lang">${langs}</div>` : ""}
        <div class="pp-ints">${intsHtml(L)}</div>
        ${pfSince(p) ? `<div class="pf2-since">${esc(bare(pfSince(p)))}</div>` : ""}
      </div>
      ${isMe ? "" : `<div class="pf2-livebox"></div>`}
      <div class="pf2-stats">${stat("followers", t("followers"))}${stat("following", t("followingTitle"))}${stat("likes", t("likes"))}</div>
      <div class="pf2-acts">${acts}</div>
      ${isMe ? pfLevelBarHtml(p) : ""}
      <div class="pp-dia pp-hs"${dia ? "" : " hidden"}>${dia}</div>
      <div class="pf2-tabs" role="tablist">${tab("posts", "grid", t("pf_posts"))}${tab("videos", "vid", t("pf_videos"))}${window.FeedPlus ? tab("reposts", "rep", t("fp_reposts")) : ""}${isMe && window.FeedPlus?.savedList ? tab("saved", "save", t("pp_savedT")) : ""}</div>
      <div class="pf-content"><div class="empty">…</div></div>
    </div>`;
  };
  // one post in a grid. Its small copy (about 40 KB) is enough here; an older photo without one shows the big one by itself
  window.tileHtml = function (post) {
    const vid = safeVideo(post.video_url), img = !vid && safeAvatar(post.image_url), small = img && smallPhoto(img);
    return `<button type="button" class="ptile${vid || img ? "" : " tg" + (post.id % 6)}" data-ptile="${post.id}">${post.pinned_at ? `<span class="pin">${ic("pin")}</span>` : ""}
      ${vid ? vidThumb(vid, (Number(post.edit?.a) || 0) + 0.5) : img ? `<img src="${esc(small || img)}"${small ? ` data-big="${esc(img)}"` : ""} alt="" loading="lazy" decoding="async">` : `<div class="txt" dir="auto">${esc(post.body || "")}</div>`}
      <span class="lk">${ic(vid ? "play" : "eye")}${fmtNum(post.view_count)}</span></button>`;
  };
  function wireTiles(box, list) {
    box.querySelectorAll("[data-ptile]").forEach((b) => { if (b._w) return; b._w = true; b.addEventListener("click", () => { const i = list.findIndex((x) => x.id === Number(b.dataset.ptile)); if (i >= 0) openPostViewer(list, i); }); });
  }
  const emptyHtml = (icon, words) => `<div class="pp-none">${ic(icon)}${esc(bare(words))}</div>`;
  window.renderPfContent = function (root) {
    const box = root.querySelector(".pf-content"), all = root._posts, k = root._pfTab || "posts", p = root._p; if (!box || !all) return;
    root.querySelectorAll("[data-pftab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pftab === k)));
    const draw = (list, icon, none, first = "") => { box.innerHTML = list.length || first ? `<div class="pgrid">${first}${list.map(tileHtml).join("")}</div>` : emptyHtml(icon, none); wireTiles(box, list); box.querySelectorAll('[data-act="newpost"]').forEach((b) => b.addEventListener("click", () => openCompose())); };
    if (k === "reposts" || k === "saved") {
      box.innerHTML = `<div class="empty">…</div>`;
      (k === "reposts" ? FeedPlus.reposts(p.id) : FeedPlus.savedList()).then((list) => { if (root._p === p && root._pfTab === k) draw(list, k === "reposts" ? "rep" : "save", t(k === "reposts" ? "fp_noReposts" : "fp_noSaved")); }, () => {});
      return;
    }
    if (k === "videos") return draw(all.filter((x) => safeVideo(x.video_url)), "vid", t("pf_noVideos"));
    draw(all, "grid", t("noPosts"), root._isMe ? `<button type="button" class="ptile new" data-act="newpost">${ic("plus")}${esc(t("pp_newPost"))}</button>` : "");
  };
  function applyLook(root, p) {
    const card = root.querySelector(".pf2.pp"); if (!card) return; const L = lookOf(p);
    card.style.setProperty("--gem", GEM[L.g]); card.style.setProperty("--ph", SH[L.c.sh][2]);
    card.querySelector(".pp-cvw").innerHTML = coverIn(safeAvatar(p.cover_url), L.c); card.querySelector(".pp-ints").innerHTML = intsHtml(L);
    const d = card.querySelector(".pp-dia"); d.innerHTML = diaHtml(p, L, !!root._isMe); d.hidden = !d.innerHTML;
  }
  async function fetchLook(root, p) {
    if (!p?.id || noLook || lookCache.has(p.id)) return;
    const { data, error } = await sb.from("profiles").select("look").eq("id", p.id).maybeSingle();
    if (error) { if (missing(error)) noLook = true; return; }
    const was = JSON.stringify(lookOf(p));
    lookCache.set(p.id, data?.look || null); if (lookCache.size > 200) lookCache.delete(lookCache.keys().next().value);
    pfMemo.put(p.id, { look: data?.look || null });
    if (root._p === p && JSON.stringify(lookOf(p)) !== was) applyLook(root, p);
  }
  const oldCard = window.wireProfileCard;
  window.wireProfileCard = function (root, p, isMe, rerender) {
    oldCard(root, p, isMe, rerender);
    if (isMe) {
      root.querySelector('[data-act="ppcover"]')?.addEventListener("click", (e) => { e.stopPropagation(); openCover(); });
      root.querySelector(".pp-cv")?.addEventListener("click", (e) => { if (e.target.closest("button")) return; if (safeAvatar(profile?.cover_url)) openCover(); else pickPhoto("cover"); });   // (none yet: straight to the phone's photos)
    } else {
      const l = root.querySelector(".pf2-link"); if (l) l.innerHTML = ic("link");
      fetchLook(root, p).catch(() => {});
    }
    const dia = root.querySelector(".pp-dia"); if (!dia) return;
    dia.addEventListener("click", (e) => {
      const b = e.target.closest("[data-hl]"); if (!b) return; const k = b.dataset.hl;
      if (k === "new") editAlbum(-1); else if (k === "sug") editAlbum(-1, b.dataset.n); else openAlbum(p, k === "pics" ? -1 : Number(k), isMe);
    });
  };

  /* ---------- 💎 the albums on a profile: a name and up to 8 photos or videos ----------
     Every item is 8 letters and digits. A photo: avatars/<user>/hl-<item>.jpg and a small hs-<item>.jpg. A video's item starts with "vid":
     the same two pictures of it (so an older copy of the app shows its picture), and videos/<user>/v-hl-<item>.mp4 with the
     light copies that video-light.js makes for weak internet. */
  const hlUrl = (id, x, small) => `${AVATAR_PREFIX}${id}/${small ? "hs" : "hl"}-${x}.jpg`;
  const isVid = (x) => /^vid/.test(x || ""), hlVid = (id, x) => `${VIDEO_PREFIX}${id}/v-hl-${x}.mp4`, HL_SEC = 60;
  const vidFile = (f) => /^video\//.test(f.type) || (!f.type && /\.(mp4|m4v|mov|webm)$/i.test(f.name || ""));
  const vidLen = (f) => new Promise((ok) => {   // how many seconds; 0 = this phone can't open it
    const v = document.createElement("video"), u = URL.createObjectURL(f); let over = false;
    const end = (n) => { if (over) return; over = true; v.removeAttribute("src"); URL.revokeObjectURL(u); ok(n); };
    setTimeout(() => end(0), 10000); v.preload = "metadata"; v.muted = true; v.playsInline = true;
    v.onloadedmetadata = () => end(Number.isFinite(v.duration) ? v.duration || 1 : 1); v.onerror = () => end(0); v.src = u;
  });
  const plainPic = () => new Promise((ok) => { const c = document.createElement("canvas"); c.width = 360; c.height = 640; const g = c.getContext("2d"); g.fillStyle = "#1a1424"; g.fillRect(0, 0, 360, 640); c.toBlob(ok, "image/jpeg", .8); });
  const galleryOf = (p) => (Array.isArray(p.photos) ? p.photos : []).filter((u) => safeAvatar(u));
  function diaHtml(p, L, isMe) {
    const one = (attr, inner, name) => `<button type="button" ${attr}><span class="c">${inner}</span><span class="nm" dir="auto">${esc(name)}</span></button>`, pics = galleryOf(p), used = new Set(L.h.map((a) => a.n));
    const names = I18N[uiLang]?.pp_hls || HW.en.pp_hls, room = Math.max(0, 4 - L.h.length);
    return (isMe ? one(`data-hl="new"`, ic("plus"), t("pp_hln")) : "") +
      L.h.map((a, i) => one(`data-hl="${i}"`, `<img src="${esc(hlUrl(p.id, a.p[0], true))}" data-big="${esc(hlUrl(p.id, a.p[0]))}" alt="" loading="lazy">`, a.n)).join("") +
      (pics.length ? one(`data-hl="pics"`, `<img src="${esc(pics[0])}" alt="" loading="lazy">`, t("pp_pics")) : "") +
      (isMe ? names.filter((n) => !used.has(n)).slice(0, room).map((n) => one(`data-hl="sug" data-n="${esc(n)}"`, ic("img"), n)).join("") : "");   // empty frames that only the owner sees: they add their own photos
  }
  let albEl = null;
  const stopVid = (el) => { const v = el?.querySelector("video"); if (!v) return; v.pause(); v.remove(); v.removeAttribute("src"); v.load(); };
  function closeAlbum() { stopVid(albEl); albEl?.remove(); albEl = null; }
  addEventListener("popstate", (e) => { if (!e.state?.alb) closeAlbum(); });
  document.addEventListener("visibilitychange", () => { const v = albEl?.querySelector("video"); if (v) document.hidden ? v.pause() : v.play().catch(() => {}); });
  function openAlbum(p, k, isMe) {   // k: which album, -1 = the photos added before there were albums
    const all = lookOf(p).h.map((a, i) => ({ k: i, n: a.n, u: a.p.map((x) => ({ pic: hlUrl(p.id, x), vid: isVid(x) ? hlVid(p.id, x) : "" })) })), g = galleryOf(p); if (g.length) all.push({ k: -1, n: t("pp_pics"), u: g.map((pic) => ({ pic })) });
    let a = all.findIndex((x) => x.k === k), i = 0, asked = false; if (a < 0) return;
    closeAlbum(); const el = (albEl = document.createElement("div")); el.id = "pp-alb";
    el.innerHTML = `<img class="ph" alt="" draggable="false"><div class="sd"></div><button type="button" class="pv" aria-label="back"></button><button type="button" class="nx" aria-label="next"></button>
      <div class="tp"><div class="br"></div><div class="hd">${avHtml(p.name, p.avatar_url, "sm")}<div class="w"><b dir="auto"></b><small dir="auto">${esc(p.name || "")}</small></div>${isMe ? `<button type="button" class="pp-ib" data-pen aria-label="${esc(t("pp_hle"))}">${ic("pen")}</button>` : ""}<button type="button" class="pp-ib" data-x aria-label="${esc(t("pp_cancel"))}">${ic("x")}</button></div></div>`;
    document.body.append(el); history.pushState({ pv: 1, alb: 1 }, "");
    const im = el.querySelector(".ph"), br = el.querySelector(".br"), bye = () => { if (history.state?.alb) history.back(); else closeAlbum(); };
    const draw = () => {
      stopVid(el); const s = all[a], it = s.u[i]; el.querySelector(".w b").textContent = s.n; br.innerHTML = s.u.map((_, n) => `<i class="${n < i ? "was" : ""}"><u></u></i>`).join("");
      const bar = br.children[i], go = () => bar.classList.add("go"); im.onload = im.onerror = it.vid ? null : go; im.src = it.pic;   // (under a video: its picture, until the video moves)
      bar.firstChild.addEventListener("animationend", next); const n = s.u[i + 1]; if (n) new Image().src = n.pic;
      if (it.vid) film(it.vid, bar.firstChild, go);
    };
    const film = (url, line, go) => {   // the line on top follows the video, and at its end the next one comes
      const v = document.createElement("video"), on = () => v.isConnected; v.className = "ph post-video"; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.src = url;
      v.addEventListener("playing", () => v.classList.add("on"));
      v.addEventListener("timeupdate", () => { if (on() && v.duration) line.style.width = Math.min(100, v.currentTime / v.duration * 100) + "%"; });
      v.addEventListener("ended", () => { if (on()) next(); });
      v.addEventListener("error", () => { if (!on() || v.dataset.light || v.dataset.saved) return; stopVid(el); line.style.width = ""; go(); });   // it can't be played: its picture, like a photo
      im.after(v); window.VideoLight?.wire(el); playReel(v);
    };
    const next = () => { if (i + 1 < all[a].u.length) i++; else if (a + 1 < all.length) { a++; i = 0; } else return bye(); draw(); };
    const prev = () => { if (i) i--; else if (a) { a--; i = 0; } draw(); };
    let down = 0; const film0 = () => el.querySelector("video");   // a finger held on the picture stops the clock; a short tap goes on (or back)
    el.addEventListener("pointerdown", () => { down = Date.now(); el.classList.add("hold"); film0()?.pause(); }); ["pointerup", "pointercancel"].forEach((n) => el.addEventListener(n, () => { el.classList.remove("hold"); film0()?.play().catch(() => {}); }));
    const tapped = (f) => () => { if (Date.now() - down > 400) return; const v = film0(); if (v?.muted && !asked) { asked = true; return void playReel(v); } f(); };   // (the phone started it without sound: the first tap turns the sound on)
    el.querySelector(".nx").addEventListener("click", tapped(next)); el.querySelector(".pv").addEventListener("click", tapped(prev)); el.querySelector("[data-x]").addEventListener("click", bye);
    el.querySelector("[data-pen]")?.addEventListener("click", () => { const s = all[a], n = i; bye(); setTimeout(() => (s.k < 0 ? viewPhoto(p, (p.photos || []).indexOf(s.u[n].pic), true) : editAlbum(s.k)), 60); });
    draw();
  }
  function editAlbum(k, name) {
    if (!profile || profile.banned) return; const old = k < 0 ? null : lookOf(profile).h[k]; if (k >= 0 && !old) return;
    if (!old && lookOf(profile).h.length >= 8) return toast(t("pp_hlmax"));
    const S = old ? old.p.map((x) => ({ x, url: hlUrl(me.id, x, true) })) : [];
    openSheet(`<div class="pp-hle"><h1>${esc(t(old ? "pp_hle" : "pp_hlt"))}</h1><input id="pp-hn" maxlength="16" dir="auto" autocomplete="off" placeholder="${esc(t("pp_hlname"))}" value="${esc(old ? old.n : name || "")}">
      ${old ? "" : `<div class="pp-hs">${(I18N[uiLang]?.pp_hls || HW.en.pp_hls).map((n) => `<button type="button" class="pp-chip" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>`}
      <h2>${esc(t("pp_hlph"))}</h2><div class="gr"></div><div class="ac"><button type="button" class="pp-bt p" data-ok>${ic("ok")}${esc(bare(t("save")))}</button>${old ? `<button type="button" class="pp-bt o" data-del>${esc(t("pp_hldel"))}</button>` : ""}</div></div>`);
    const box = document.querySelector("#sheet .pp-hle"), inp = box.querySelector("#pp-hn"), gr = box.querySelector(".gr"), ok = box.querySelector("[data-ok]");
    const draw = () => {
      gr.innerHTML = S.map((s, i) => `<div class="t${s.url ? "" : " wt"}">${s.url ? `<img src="${esc(s.url)}" alt=""${s.x ? ` data-big="${esc(hlUrl(me.id, s.x))}"` : ""}>` : ""}${s.vid || isVid(s.x) ? `<span class="v">${ic("play")}</span>` : ""}<button type="button" data-rm="${i}" aria-label="${esc(t("pp_hldel"))}">${ic("x")}</button></div>`).join("") +
        (S.length < 8 ? `<label class="t add"><span>${ic("img")}${ic("vid")}</span><input type="file" accept="image/*,video/*" multiple></label>` : "");
    };
    const most = () => (typeof VideoEncoder === "undefined" ? VIDEO_MAX_MB : 400);   // (a phone that can make a video smaller may take a large one)
    const addVid = (f) => {
      if (f.size > most() * 1048576) return toast(t("videoTooBig"));
      const s = { file: f, vid: true, url: "" }; S.push(s);
      s.wait = (async () => {
        const sec = await vidLen(f), bad = !sec ? "pp_hlbv" : sec > HL_SEC + 1 ? "pp_hlvl" : "";
        if (bad) { const i = S.indexOf(s); if (i >= 0) S.splice(i, 1); toast(t(bad)); }
        else { s.pic = (await videoPoster(f)) || (await plainPic()); s.url = URL.createObjectURL(s.pic); }
        draw();
      })();
    };
    gr.addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (!b) return; S.splice(Number(b.dataset.rm), 1); draw(); });
    gr.addEventListener("change", (e) => { for (const f of [...(e.target.files || [])].slice(0, 8 - S.length)) vidFile(f) ? addVid(f) : S.push({ file: f, url: URL.createObjectURL(f) }); draw(); });
    box.querySelector(".pp-hs")?.addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) inp.value = b.dataset.n; });
    const store = async (h) => { const was = lookOf(profile); setMine({ ...was, h }); try { await pushLook(); if (noLook) throw new Error("update-76"); } catch (e) { setMine(was); throw e; } };
    const drop = (ids) => {
      if (ids.length) sb.storage.from("avatars").remove(ids.flatMap((x) => [`${me.id}/hl-${x}.jpg`, `${me.id}/hs-${x}.jpg`])).catch(() => {});
      const v = ids.filter(isVid); if (v.length) sb.storage.from("videos").remove(v.flatMap((x) => ["v", "vs", "vt"].map((c) => `${me.id}/${c}-hl-${x}.mp4`))).catch(() => {});
    };
    const send = async (box, path, blob, type) => { const up = await sb.storage.from(box).upload(`${me.id}/${path}`, blob, { contentType: type, cacheControl: "31536000" }); if (up.error) throw up.error; };
    const okHtml = ok.innerHTML;
    ok.addEventListener("click", async () => {
      const n = inp.value.trim().slice(0, 16); if (!n || !S.length) { if (!n) inp.focus(); return toast(t("pp_hlneed")); }
      const busy = (on) => { ok.disabled = on; box.classList.toggle("busy", on); if (!on) ok.innerHTML = okHtml; }, put = [], light = []; busy(true);
      try {
        await Promise.all(S.map((s) => s.wait)); if (!S.length) return busy(false);
        const ids = [], news = S.filter((s) => s.file).length; let nr = 0;
        for (const s of S) {
          if (s.x) { ids.push(s.x); continue; }
          ok.textContent = bare(t("uploading")) + (news > 1 ? ` ${++nr}/${news}` : "…");
          let x; do x = [...crypto.getRandomValues(new Uint8Array(8))].map((v) => (v % 36).toString(36)).join(""); while (isVid(x)); if (s.vid) x = "vid" + x.slice(3);
          put.push(x);
          if (s.vid) {
            // a heavy one is first made lighter on this phone (1080p, about 4.5 Mbps: still sharp), so it opens quickly for everybody
            let film = s.file; try { film = (await window.VideoLight?.shrink(s.file, { side: 1080, bps: 4500000, fps: 30, worth: 6000000 })) || s.file; } catch (e) { console.warn("album video", e); }
            if (film.size > VIDEO_MAX_MB * 1048576) throw new Error(t("videoTooBig"));
            const ty = film.type || ""; await send("videos", `v-hl-${x}.mp4`, film, /webm/.test(ty) ? "video/webm" : /quicktime/.test(ty) ? "video/quicktime" : "video/mp4"); light.push([film, x]);
          }
          await send("avatars", `hl-${x}.jpg`, s.vid ? s.pic : await shrinkPhoto(s.file, 1280, false), "image/jpeg");
          await send("avatars", `hs-${x}.jpg`, await shrinkPhoto(s.vid ? s.pic : s.file, 200, true), "image/jpeg");
          ids.push(x);
        }
        const h = [...lookOf(profile).h], a = { n, p: ids }; if (old) h[k] = a; else h.unshift(a);
        await store(h); if (old) drop(old.p.filter((x) => !ids.includes(x)));
        light.forEach(([film, x]) => window.VideoLight?.make(film, me.id, "hl-" + x));   // quietly afterwards: the copies for weak internet
        S.forEach((s) => s.file && URL.revokeObjectURL(s.url));
        if (box.isConnected && !$("#sheet").hidden) { closeSheet(); goMain("me"); } else { toast("✅ " + n); if (currentTab === "me") renderMeTab(); }   // (they went on to another page while it was sent)
      } catch (e) { console.error(e); drop(put); busy(false); toast((e?.message === t("videoTooBig") ? "" : t(S.some((s) => s.vid) ? "error" : "photoFail")) + (e?.message || e)); }
    });
    box.querySelector("[data-del]")?.addEventListener("click", async (e) => {
      if (!confirm(t("pp_hldelq"))) return; e.target.disabled = true;
      try { await store(lookOf(profile).h.filter((_, i) => i !== k)); drop(old.p); closeSheet(); goMain("me"); } catch (x) { e.target.disabled = false; toast(t("error") + (x?.message || x)); }
    });
    draw();
  }

  /* ================= pages of this file: real pages, so the phone's Back works on them ================= */
  const page = (id, html) => { const s = document.createElement("section"); s.id = id; s.className = "screen pp-page"; s.hidden = true; s.innerHTML = html; document.body.insertBefore(s, document.getElementById("screen-room")); return s; };
  const backBtn = `<button class="icon-btn pp-back" type="button" aria-label="back">${ic("back", "flip")}</button>`;
  const find = page("screen-find", `<div class="wrap"><div id="pp-find"></div></div>`);
  const tagPage = page("screen-tag", `<header class="appbar">${backBtn}<div class="title"></div></header><div class="wrap"><div id="pp-tag"></div></div>`);
  const coverPage = page("screen-cover", `<div class="pp-cvp"></div>`);
  const from = {}, scr = { "screen-find": 0, "screen-tag": 0 };
  addEventListener("scroll", () => { const s = visibleScreen(); if (s in scr) scr[s] = scrollY; }, { passive: true });
  function openScreen(id) {
    closeSheet(); if (document.getElementById("post-viewer")) closePostViewer();
    const cur = visibleScreen(); if (cur !== id) from[id] = cur;
    show(id);
  }
  function back(id) {   // one of these pages again, exactly as it was
    if (!(id in scr)) return false;
    if (from[id] === "screen-profile") from[id] = "screen-main";   // (never in a circle: person → hashtag → person …)
    const y = scr[id]; show(id); scrollTo(0, y); return true;
  }
  function leave(id) {
    const f = from[id];
    if (f === "screen-profile") { if (pfPrev === id) pfPrev = "screen-main"; return show(f); }
    if (f in scr && f !== id) return void back(f);
    goMain(id === "screen-cover" ? "me" : undefined);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest?.(".pp-back"); if (b) leave(b.closest(".screen").id); });

  /* ---------- 🔍 the search ---------- */
  function openFind() {   // people only: by name or by ID
    openScreen("screen-find"); scr["screen-find"] = 0;
    PeopleSearch.mount(document.getElementById("pp-find")).insertAdjacentHTML("beforebegin", backBtn);
  }

  /* ---------- #️⃣ the page of one hashtag ---------- */
  async function searchTags(q) {
    if (!noSql) { const r = await sb.rpc("search_tags", { p_q: q }); if (!r.error) return (r.data || []).map((x) => ({ tag: String(x.tag), n: Number(x.posts) || 0 })); if (missing(r.error)) noSql = true; }
    return localCount().filter((x) => x.tag.includes(q));
  }
  let T = null;
  async function tagPosts(tag, newest, off) {
    if (!noSql) {
      const r = await sb.rpc("posts_by_tag", { p_tag: tag, p_new: newest, p_offset: off });
      if (!r.error) return r.data || []; if (!missing(r.error)) throw r.error; noSql = true;
    }
    if (off) return [];
    const r = await sb.from("posts").select("*").ilike("body", `%#${tag}%`).order(newest ? "created_at" : "like_count", { ascending: false }).limit(60);
    if (r.error) throw r.error; return (r.data || []).filter((p) => tagsOf(p.body).includes(tag));
  }
  function openTag(tag) {
    tag = tagsOf("#" + String(tag || "").replace(/^#/, ""))[0]; if (!tag || !me || !sb) return;
    openScreen("screen-tag"); scr["screen-tag"] = 0; scrollTo(0, 0);
    const my = (T = { tag, newest: false, off: 0, list: [], busy: false, done: false }), box = document.getElementById("pp-tag");
    box.innerHTML = `<div class="pp-th"><span class="pp-tile">${ic("hash")}</span><h1 dir="auto">#${esc(tag)}</h1><p class="pp-sub">&nbsp;</p>
      <div class="pp-tacts"><button type="button" class="pp-bt p" data-tuse>${ic("plus")}${esc(t("pp_use"))}</button><button type="button" class="pp-bt o" data-tfol hidden></button></div></div>
      <div class="pp-rel pp-hs" hidden></div>
      <div class="pp-seg"><button type="button" class="on" data-n="">${esc(t("pp_best"))}</button><button type="button" data-n="1">${esc(t("pp_newest"))}</button></div>
      <div class="pgrid pp-grid"></div><div class="pp-more"></div>`;
    const grid = box.querySelector(".pgrid"), end = box.querySelector(".pp-more"), sub = box.querySelector(".pp-sub");
    const load = async () => {
      if (my.busy || my.done || T !== my) return; my.busy = true; const n = my.newest;
      if (!my.list.length) end.innerHTML = `<div class="empty">…</div>`;
      try {
        const rows = (await tagPosts(tag, n, my.off)).filter((p) => !blocked.has(p.user_id) && !my.list.some((x) => x.id === p.id)); await hydratePosts(rows);
        if (T !== my || n !== my.newest) return;
        my.done = !rows.length || noSql; my.off += 48; my.list.push(...rows);
        grid.insertAdjacentHTML("beforeend", rows.map(tileHtml).join("")); wireTiles(grid, my.list);
        end.innerHTML = my.list.length ? "" : emptyHtml("hash", t("pp_none"));
        if (noSql) sub.textContent = t("pp_posts", { n: cnt(my.list.length) });
      } catch (e) { if (T === my) { if (my.list.length) end.innerHTML = ""; else showNetFail(end, e, () => load()); } }
      finally { my.busy = false; if (T === my && n !== my.newest) load(); }
    };
    new IntersectionObserver((en, ob) => { if (!end.isConnected || T !== my) return ob.disconnect(); if (en.some((x) => x.isIntersecting) && my.list.length) load(); }, { rootMargin: "600px 0px" }).observe(end);
    box.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => {
      const n = !!b.dataset.n; if (n === my.newest) return; box.querySelectorAll("[data-n]").forEach((x) => x.classList.toggle("on", x === b));
      Object.assign(my, { newest: n, off: 0, list: [], done: false }); grid.innerHTML = ""; load();
    }));
    box.querySelector("[data-tuse]").addEventListener("click", () => compose(tag));
    load();
    if (!noSql) sb.rpc("tag_info", { p_tag: tag }).then((r) => {
      if (r.error) { if (missing(r.error)) noSql = true; return; } if (T !== my) return;
      const d = (Array.isArray(r.data) ? r.data[0] : r.data) || {}, fol = box.querySelector("[data-tfol]"), rel = box.querySelector(".pp-rel"); let on = !!d.followed;
      sub.textContent = `${t("pp_posts", { n: cnt(d.posts) })} · ${t("pp_views", { n: cnt(d.views) })}`;
      const put = () => { fol.innerHTML = `${ic(on ? "ok" : "plus")}${esc(bare(t(on ? "pf_following" : "pf_follow")))}`; }; put(); fol.hidden = false;
      fol.addEventListener("click", async () => {
        fol.disabled = true; const { error } = on ? await sb.from("tag_follows").delete().eq("user_id", me.id).eq("tag", tag) : await sb.from("tag_follows").insert({ tag }); fol.disabled = false;
        if (error && error.code !== "23505") return toast(t("error") + error.message);
        on = !on; put(); if (myTags) { if (on) myTags.add(tag); else myTags.delete(tag); } feedTags();
      });
      const more = (d.related || []).filter((x) => x && x !== tag); rel.hidden = !more.length; rel.innerHTML = more.map((x) => `<button type="button" class="pp-chip" data-hash="${esc(x)}">#${esc(x)}</button>`).join("");
    }, () => {});
  }

  /* ---------- hands on a picture: one finger moves it, two fingers make it bigger, the wheel too ---------- */
  function gest(el, h) {
    const pts = new Map(); let d0 = 0; const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    el.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; try { el.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); h.start?.(); if (pts.size === 2) d0 = dist(); });
    el.addEventListener("pointermove", (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (pts.size === 1) h.move(dx, dy); else if (pts.size === 2) { const d = dist(); h.zoom(d / (d0 || 1)); d0 = d; } });
    const up = (e) => { if (pts.delete(e.pointerId) && !pts.size) h.end?.(); }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", (e) => { e.preventDefault(); h.zoom(e.deltaY < 0 ? 1.05 : .953); }, { passive: false });
  }
  // move c (x, y in % and z) so the picture follows the finger
  function drag(c, im, Wd, Hd, dx, dy) {
    const b = Math.max(Wd / im.naturalWidth, Hd / im.naturalHeight) * c.z, sx = im.naturalWidth * b - Wd, sy = im.naturalHeight * b - Hd;
    if (sx > 1) c.x = clamp(c.x - (dx / sx) * 100, 0, 100); if (sy > 1) c.y = clamp(c.y - (dy / sy) * 100, 0, 100);
  }
  const slider = (k, w, v, a, b) => `<label class="pp-sl"><span>${esc(w)}</span><input type="range" data-s="${k}" min="${a}" max="${b}" value="${Math.round(v)}"><output>${Math.round(v)}</output></label>`;
  const readImg = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

  /* ---------- 🖼️ the cover: no ready pictures, everyone puts their own photo ---------- */
  let C = null;
  async function openCover(file) {
    if (!profile || profile.banned) return;
    if (visibleScreen() !== "screen-cover" || !C) { C = { c: { ...lookOf(profile).c }, url: safeAvatar(profile.cover_url), blob: null, gone: false, tab: "pic" }; openScreen("screen-cover"); drawCover(); }
    if (!file) return;
    const u = URL.createObjectURL(file);
    try { await readImg(u); } catch { URL.revokeObjectURL(u); return toast(t("pp_badpic")); }
    Object.assign(C, { url: u, blob: file, gone: false, tab: "fit" }); Object.assign(C.c, { x: 50, y: 50, z: 1 }); drawCover();
  }
  function drawCover() {
    const c = C.c, box = coverPage.querySelector(".pp-cvp"), tabs = [["pic", "pp_tpic"], ["sh", "pp_tshape"], ...(C.url ? [["fit", "pp_tadj"]] : [])], L = lookOf(profile);
    box.innerHTML = `<div class="pp-prev" style="--gem:${GEM[L.g]}"><div class="pp-cv drag"></div><span class="pp-hint">${ic("move")}${esc(t("pp_drag"))}</span>${avHtml(profile.name, profile.avatar_url, "lg")}</div>
      <div class="pp-seg">${tabs.map(([k, w]) => `<button type="button" data-t="${k}" class="${C.tab === k ? "on" : ""}">${esc(t(w))}</button>`).join("")}</div><div class="pp-cb"></div>
      <div class="pp-act2"><button type="button" class="pp-bt p" data-ok>${ic("ok")}${esc(t("pp_set"))}</button><button type="button" class="pp-bt o pp-back">${esc(t("pp_cancel"))}</button></div>`;
    const cv = box.querySelector(".pp-cv"), body = box.querySelector(".pp-cb"), hint = box.querySelector(".pp-hint"), im = () => cv.querySelector("img");
    const paint = () => { const i = im(); if (i) i.style.cssText = imgCss(c); };
    const head = () => { cv.innerHTML = coverIn(C.url, c); cv.parentElement.style.setProperty("--ph", SH[c.sh][2]); hint.hidden = !C.url; };
    const put = () => body.querySelectorAll("[data-s]").forEach((i) => { const v = Math.round(i.dataset.s === "z" ? c.z * 100 : c[i.dataset.s]); i.value = v; i.nextElementSibling.textContent = v; });
    gest(cv, { start: () => { hint.style.opacity = 0; }, end: () => { hint.style.opacity = 1; },
      move: (dx, dy) => { const i = im(); if (!i?.naturalWidth) return; drag(c, i, cv.offsetWidth, cv.offsetHeight, dx, dy); paint(); put(); }, zoom: (s) => { if (!im()) return; c.z = clamp(c.z * s, 1, 4); paint(); put(); } });
    const draw = () => {
      if (C.tab === "pic") {
        body.innerHTML = `<div class="pp-pad pp-own"><button type="button" class="pp-bt o w" data-own>${ic("img")}${esc(t("pp_own"))}</button>${C.url ? `<button type="button" class="pp-bt o w" data-none>${ic("x")}${esc(t("pp_cvrm"))}</button>` : ""}</div>`;
        body.querySelector("[data-own]").addEventListener("click", () => pickPhoto("cover"));
        body.querySelector("[data-none]")?.addEventListener("click", () => { Object.assign(C, { url: "", blob: null, gone: true }); Object.assign(c, { x: 50, y: 50, z: 1, lt: 100 }); drawCover(); });
      } else if (C.tab === "sh") {
        const sh = I18N[uiLang]?.pp_sh || W.en.pp_sh, eg = I18N[uiLang]?.pp_eg || W.en.pp_eg;
        body.innerHTML = `<div class="pp-shp">${Object.entries(SH).map(([k, s], i) => `<button type="button" data-sh="${k}" class="${c.sh === k ? "on" : ""}"><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="${s[0]}" fill="currentColor" fill-opacity=".2"/><path d="${s[1]}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>${esc(sh[i])}</button>`).join("")}</div>
          <h2 class="pp-h2">${esc(t("pp_edge"))}</h2><div class="pp-hs pp-pad">${Object.entries(EG).map(([k, g], i) => `<button type="button" class="pp-chip ${c.eg === k ? "on" : ""}" data-eg="${k}">${g ? `<i style="background:linear-gradient(135deg,#fff,${g[0]} 40%,${g[1]})"></i>` : ""}${esc(eg[i])}</button>`).join("")}</div>`;
        body.querySelectorAll("[data-sh]").forEach((b) => b.addEventListener("click", () => { c.sh = b.dataset.sh; head(); draw(); })); body.querySelectorAll("[data-eg]").forEach((b) => b.addEventListener("click", () => { c.eg = b.dataset.eg; head(); draw(); }));
      } else {
        body.innerHTML = slider("z", t("pp_zoom"), c.z * 100, 100, 400) + slider("x", t("pp_lr"), c.x, 0, 100) + slider("y", t("pp_ud"), c.y, 0, 100) + slider("lt", t("pp_light"), c.lt, 45, 130) + `<div class="pp-pad"><button type="button" class="pp-bt o sm" data-mid>${esc(t("pp_center"))}</button></div>`;
        body.querySelectorAll("[data-s]").forEach((i) => i.addEventListener("input", () => { const v = Number(i.value); i.nextElementSibling.textContent = v; if (i.dataset.s === "z") c.z = v / 100; else c[i.dataset.s] = v; paint(); }));
        body.querySelector("[data-mid]").addEventListener("click", () => { Object.assign(c, { x: 50, y: 50, z: 1, lt: 100 }); paint(); put(); });
      }
    };
    box.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { C.tab = b.dataset.t; box.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
    box.querySelector("[data-ok]").addEventListener("click", async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        let extra; const path = `${me.id}/cover.jpg`, gone = C.gone && !!profile.cover_url;
        if (C.blob) {
          const up = await sb.storage.from("avatars").upload(path, await shrinkPhoto(C.blob, 1280, false), { upsert: true, contentType: "image/jpeg", cacheControl: "604800" }); if (up.error) throw up.error;
          extra = { cover_url: sb.storage.from("avatars").getPublicUrl(path).data.publicUrl + "?v=" + Date.now() };
        } else if (gone) extra = { cover_url: null };
        setMine({ ...lookOf(profile), c }); await pushLook(extra);
        if (gone) sb.storage.from("avatars").remove([path]).catch(() => {});
        C = null; goMain("me"); toast(t("pp_done"));
      } catch (err) { console.error(err); btn.disabled = false; toast(t("photoFail") + (err?.message || err)); }
    });
    head(); draw();
  }

  /* ---------- 📷 the profile photo: which part of it goes into the circle ---------- */
  let cropEl = null;
  function closeCrop() { cropEl?.remove(); cropEl = null; }
  addEventListener("popstate", (e) => { if (!e.state?.crop) closeCrop(); });
  async function openCrop(file, done) {
    const u = URL.createObjectURL(file); let im;
    try { im = await readImg(u); } catch { URL.revokeObjectURL(u); return done(file); }   // (this phone can't show it here: as before, the middle of it)
    closeCrop(); const c = { x: 50, y: 50, z: 1 }, el = (cropEl = document.createElement("div")); el.id = "pp-crop";
    el.innerHTML = `<div class="hd">${esc(t("pp_pos"))}</div><div class="st"><div class="ci"><img alt="" draggable="false" src="${u}"></div></div>${slider("z", t("pp_zoom"), 100, 100, 400)}
      <div class="pp-act2"><button type="button" class="pp-bt p" data-ok>${ic("ok")}${esc(t("pp_set"))}</button><button type="button" class="pp-bt o" data-no>${esc(t("pp_cancel"))}</button></div>`;
    document.body.append(el); history.pushState({ pv: 1, crop: 1 }, "");
    const ci = el.querySelector(".ci"), i = ci.querySelector("img"), s = el.querySelector("[data-s]"), paint = () => { i.style.cssText = imgCss({ ...c, lt: 100 }); s.value = Math.round(c.z * 100); s.nextElementSibling.textContent = s.value; };
    gest(el.querySelector(".st"), { move: (dx, dy) => { drag(c, im, ci.offsetWidth, ci.offsetHeight, dx, dy); paint(); }, zoom: (k) => { c.z = clamp(c.z * k, 1, 4); paint(); } });
    s.addEventListener("input", () => { c.z = Number(s.value) / 100; paint(); });
    const bye = () => { if (history.state?.crop) history.back(); else closeCrop(); };
    el.querySelector("[data-no]").addEventListener("click", bye);
    el.querySelector("[data-ok]").addEventListener("click", () => {
      const m = Math.min(im.naturalWidth, im.naturalHeight), S = m / c.z, d = Math.round(Math.min(1080, S)), k = document.createElement("canvas"); k.width = k.height = d;   // the square of the photo that is inside the circle
      k.getContext("2d").drawImage(im, (im.naturalWidth - S) * c.x / 100, (im.naturalHeight - S) * c.y / 100, S, S, 0, 0, d, d);
      k.toBlob((b) => { bye(); URL.revokeObjectURL(u); done(b || file); }, "image/jpeg", .92);
    });
  }
  const oldImg = window.saveProfileImage;
  if (oldImg) window.saveProfileImage = (file, kind) => (kind === "avatar" ? openCrop(file, (b) => oldImg(b, "avatar")) : openCover(file));

  /* ---------- ✍️ a new post: hashtags in colour, and suggestions while one is being written ---------- */
  const ta = $("#compose-text"), cap = document.createElement("div"), mir = document.createElement("div"), sg = document.createElement("div");
  cap.className = "pp-cap"; mir.className = "pp-mir"; mir.dir = "auto"; mir.setAttribute("aria-hidden", "true"); sg.className = "pp-sg"; ta.before(cap); cap.append(mir, ta); $("#compose-count").after(sg);
  const AT = /#([\p{L}\p{M}\p{N}_\u200c]*)$/u;
  function putTag(tag) {
    const a = ta.value.slice(0, ta.selectionStart), b = ta.value.slice(ta.selectionStart), n = AT.test(a) ? a.replace(AT, "#" + tag + " ") : a + (a && !/\s$/.test(a) ? " " : "") + "#" + tag + " ";
    ta.value = (n + b).slice(0, 500); ta.focus(); ta.setSelectionRange(n.length, n.length); ta.dispatchEvent(new Event("input"));
  }
  let sgN = 0, sgT = 0;
  function paintCap() {
    mir.innerHTML = esc(ta.value).length ? linkify(ta.value).replace(/ (role|tabindex|data-hash)="[^"]*"/g, "") + "\u200b" : "\u200b";
    clearTimeout(sgT); sgT = setTimeout(suggest, 120);
  }
  async function suggest() {
    const n = ++sgN, k = ta.value.slice(0, ta.selectionStart).match(AT), used = new Set(tagsOf(ta.value));
    if (k && k[1]) {
      const q = k[1].toLowerCase(), rows = (await searchTags(q)).filter((x) => x.tag !== q).slice(0, 6); if (n !== sgN) return;
      sg.innerHTML = `<div class="pp-sug"><button type="button" data-g="${esc(k[1])}"><span class="pp-hx">${ic("hash")}</span><span class="g"><b dir="auto">#${esc(k[1])}</b><small>${esc(t("pp_newtag"))}</small></span></button>${rows.map((x) => `<button type="button" data-g="${esc(x.tag)}"><span class="pp-hx">${ic("hash")}</span><span class="g"><b dir="auto">#${esc(x.tag)}</b><small>${esc(t("pp_posts", { n: cnt(x.n) }))}</small></span></button>`).join("")}</div>`;
    } else {
      const rows = (await trending()).filter((x) => !used.has(x.tag)).slice(0, 8); if (n !== sgN) return;
      sg.innerHTML = `<div class="pp-hs"><button type="button" class="pp-chip g" data-g="">${ic("hash")}${esc(t("pp_hash"))}</button>${rows.map((x) => `<button type="button" class="pp-chip" data-g="${esc(x.tag)}">#${esc(x.tag)}</button>`).join("")}</div>`;
    }
  }
  sg.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) e.preventDefault(); });   // the keyboard stays open
  sg.addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]"); if (!b) return; if (b.dataset.g) return putTag(b.dataset.g);
    const s = ta.selectionStart, a = ta.value.slice(0, s), w = a && !/\s$/.test(a) ? " #" : "#"; ta.value = (a + w + ta.value.slice(s)).slice(0, 500); ta.focus(); ta.setSelectionRange(s + w.length, s + w.length); ta.dispatchEvent(new Event("input"));
  });
  ["input", "click", "keyup"].forEach((ev) => ta.addEventListener(ev, paintCap));
  new MutationObserver(() => { if (!$("#screen-compose").hidden) paintCap(); }).observe($("#screen-compose"), { attributes: true, attributeFilter: ["hidden"] });
  function compose(tag) { openCompose("#" + tag + " "); if ($("#screen-compose").hidden) return; ta.value = "#" + tag + " "; ta.dispatchEvent(new Event("input")); }
  const faceIcon = (id, k) => { const b = $(id); if (b?.firstChild) b.firstChild.nodeType === 3 ? (b.removeChild(b.firstChild), b.insertAdjacentHTML("afterbegin", ic(k))) : 0; };
  faceIcon("#compose-photo", "img"); faceIcon("#compose-vbtn", "vid");

  /* ---------- ✏️ my profile: its colour, and what I like ---------- */
  const ex = document.createElement("div"); ex.id = "pp-ed"; $("#edit-bio").after(ex); let E = null;
  function drawEdit() {
    ex.innerHTML = `<span class="lbl">${esc(t("pp_gem"))}</span><div class="pp-gems">${Object.entries(GEM).map(([k, c]) => `<button type="button" data-gem="${k}" class="${E.g === k ? "on" : ""}" style="--c:${c}" aria-label="${k}"><i></i></button>`).join("")}</div>
      <label class="lbl" for="pp-int">${esc(t("pp_ints"))}</label><div class="pp-intr">${E.i.map((x, n) => `<button type="button" class="pp-chip" data-ix="${n}">${esc(x)}${ic("x")}</button>`).join("")}${E.i.length < 5 ? `<input id="pp-int" maxlength="20" dir="auto" placeholder="${esc(t("pp_intph"))}">` : ""}</div>`;
  }
  const addInt = (again) => { const i = document.getElementById("pp-int"), v = (i?.value || "").replace(/#/g, "").trim(); if (!v) return; if (!E.i.includes(v)) E.i = [...E.i, v].slice(0, 5); drawEdit(); if (again) document.getElementById("pp-int")?.focus(); };
  ex.addEventListener("click", (e) => { const g = e.target.closest("[data-gem]"), x = e.target.closest("[data-ix]"); if (g) { E.g = g.dataset.gem; ex.querySelectorAll("[data-gem]").forEach((b) => b.classList.toggle("on", b === g)); } else if (x) { E.i.splice(Number(x.dataset.ix), 1); drawEdit(); } });
  ex.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "pp-int") { e.preventDefault(); addInt(true); } });
  new MutationObserver(() => { if ($("#screen-edit").hidden) return; const l = lookOf(profile); E = { g: l.g, i: [...l.i] }; drawEdit(); }).observe($("#screen-edit"), { attributes: true, attributeFilter: ["hidden"] });
  $("#edit-form").addEventListener("submit", () => {
    if (!E || $("#edit-name").value.trim().length < 2) return; addInt();
    const l = lookOf(profile), n = { ...l, g: E.g, i: E.i }; if (JSON.stringify(clean(n)) === JSON.stringify(l)) return;
    setMine(n); if (!noLook) sb.from("profiles").update({ look: mine }).eq("id", me.id).then((r) => { if (missing(r.error)) noLook = true; }, () => {});
  });

  window.ProPages = { ic, linkify, tagsOf, openTag, openFind, openCover, compose, back, trending, searchTags };

  /* ================= the styles ( && = a stronger "html", so these win over the older ones ) ================= */
  const NIGHT = `--pg:#ecd092;--pmu:#aca1b3;--pln:rgba(236,208,146,.15);--psf:rgba(255,255,255,.05);--psf2:rgba(255,255,255,.09);--pbg:#0b0814;--pink:#f8f2e7;--ruby:#ff4d68;--pbtn:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);--pfh:"Noto Kufi Arabic","Vazirmatn","Manrope",sans-serif`;
  const DAY = `--pg:#8a5d14;--pmu:#6f6478;--pln:rgba(125,88,24,.2);--psf:rgba(96,62,20,.05);--psf2:rgba(96,62,20,.1);--pbg:#f7f1e4;--pink:#231a2c`;
  const ALL = ":is(#tab-chats,#tab-me,#screen-profile,#screen-dm,#screen-find,#screen-tag,#screen-cover,#screen-edit,#screen-compose)";
  const css = `
  && :is(#tab-feed,#post-viewer,#pp-crop,#pp-alb,.pp-hle),&& ${ALL}{${NIGHT}}
  html[lang][data-theme="light"] ${ALL}{${DAY}}
  @media(prefers-color-scheme:light){html[lang]:not([data-theme]) ${ALL}{${DAY}}}
  .pp-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
  .pp-i.pp-dots{stroke-width:2.8}
  html[dir="rtl"] .pp-i.flip:not(.rev),html:not([dir="rtl"]) .pp-i.flip.rev{transform:scaleX(-1)}
  .pp-tag{color:var(--pg,#ecd092);cursor:pointer}
  .pp-hs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}.pp-hs[hidden]{display:none}.pp-hs::-webkit-scrollbar{display:none}
  .pp-ib{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}
  .pp-ib .pp-i{width:25px;height:25px}
  .pp-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:0;height:44px;padding:0 18px;border:0;border-radius:14px;font:600 15px/1.2 inherit;font-family:inherit;white-space:nowrap;cursor:pointer;transition:transform .12s,opacity .15s}
  .pp-bt:active{transform:scale(.97)}.pp-bt:disabled{opacity:.6}.pp-bt .pp-i{width:19px;height:19px}
  .pp-bt.p{background:var(--pbtn);color:#2b1c05}.pp-bt.o{background:none;color:var(--pink);box-shadow:inset 0 0 0 1px var(--pln)}.pp-bt.o .pp-i{color:var(--pg)}
  .pp-bt.sq{flex:none;width:44px;padding:0}.pp-bt.w{width:100%}.pp-bt.sm{height:36px;padding:0 14px;border-radius:12px;font-size:14px}
  .pp-chip{flex:none;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border:0;border-radius:12px;background:var(--psf2);color:var(--pink);font:inherit;font-size:14px;font-weight:600;white-space:nowrap;cursor:pointer}
  .pp-chip .pp-i{width:16px;height:16px}.pp-chip.g{color:var(--pg)}.pp-chip.on{box-shadow:inset 0 0 0 1.6px var(--pg);color:var(--pg)}.pp-chip i{width:13px;height:13px;border-radius:50%}
  .pp-none{padding:46px 30px;text-align:center;color:var(--pmu);font-size:15px;line-height:1.7}.pp-none .pp-i{display:block;width:34px;height:34px;margin:0 auto 10px;color:var(--pg)}
  .post-f .pp-i{width:21px;height:21px}.post-f [data-like].on .pp-i{fill:#ff4d68;stroke:#ff4d68}

  /* ---- the feed ---- */
  && .reel .reel-shade{inset:0;height:auto;background:linear-gradient(rgba(0,0,0,.42),transparent 17%,transparent 54%,rgba(0,0,0,.74))}
  && .reel .reel-rail{left:auto;right:auto;inset-inline-end:8px;width:54px;gap:13px}
  && #tab-feed .reel-rail{bottom:calc(var(--tabbar) + 36px + env(safe-area-inset-bottom))}
  && .reel .rail-btn{min-width:44px;gap:1px;padding:0;color:#fff;font-size:12.5px;font-weight:600;line-height:1.5;text-shadow:0 1px 5px rgba(0,0,0,.6)}
  && .reel .rail-btn > span{font-size:inherit;filter:none}
  && .reel .rail-btn .pp-i{width:29px;height:29px;stroke-width:1.5;filter:drop-shadow(0 1px 4px rgba(0,0,0,.45))}
  && .reel .rail-btn .pp-i.pp-dots{stroke-width:2.8}
  && .reel .rail-btn.on .pp-i{fill:var(--ruby);stroke:var(--ruby)}&& .reel .rail-btn.pop .pp-i{animation:pppop .35s}&& .reel .rail-btn.fp-on .pp-i{fill:#ecd092;stroke:#ecd092}
  @keyframes pppop{40%{transform:scale(1.35)}}
  && .reel .rail-av{margin-bottom:10px}&& .reel .rail-av .av{width:46px;height:46px;border:0;box-shadow:0 0 0 1.5px rgba(255,255,255,.85)}
  && .reel .rail-av .plus{bottom:-9px;width:22px;height:22px;padding:0;border:0;display:grid;place-items:center;background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05}
  && .reel .rail-av .plus .pp-i{width:13px;height:13px;stroke-width:2.6}
  && .reel .reel-info{left:auto;right:auto;inset-inline:16px 72px}
  && .reel .reel-info .nm{gap:8px;max-width:100%;font-size:16px;font-weight:700}&& .reel .reel-info .nm > span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  && .reel .reel-info .cap{margin:3px 0 6px;font-size:15px;line-height:1.65}
  && .reel .pp-tag{color:#ffe2a4}
  && .reel .reel-info .tm{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:4px;color:#eae2ee;font-size:12.5px;opacity:1}
  .pp-lng{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:8px;background:rgba(255,255,255,.17);color:#fff;font-weight:600}.pp-lng .pp-i{width:12px;height:12px}
  .pp-vw{display:inline-flex;align-items:center;gap:4px}.pp-vw .pp-i{width:15px;height:15px}
  .pp-prog{position:absolute;z-index:2;inset-inline:16px;bottom:calc(var(--tabbar) + 17px + env(safe-area-inset-bottom));height:2px;border-radius:2px;background:rgba(255,255,255,.22);direction:ltr;overflow:hidden}
  .pp-prog i{display:block;height:100%;background:#ecd092;transform:scaleX(0);transform-origin:left}
  #post-viewer .pp-prog{bottom:calc(12px + env(safe-area-inset-bottom))}
  && .reel .reel-text{padding:28px;padding-inline:28px 80px;font-size:clamp(1.25rem,5.4vw,2rem);font-weight:700;line-height:1.6}
  && .reel .reel-paused .pp-i{width:76px;height:76px;fill:rgba(255,255,255,.9);stroke:none;filter:drop-shadow(0 2px 14px rgba(0,0,0,.5))}
  && :is(.reel,.ptile).tg0{background:radial-gradient(120% 80% at 78% 6%,#8c6420,transparent 62%),radial-gradient(90% 70% at 8% 96%,#4a2a0c,transparent 62%),#170e05}
  && :is(.reel,.ptile).tg1{background:radial-gradient(120% 80% at 22% 6%,#2b4a9c,transparent 62%),radial-gradient(90% 70% at 92% 96%,#2b2370,transparent 62%),#090b1d}
  && :is(.reel,.ptile).tg2{background:radial-gradient(120% 80% at 78% 6%,#94283f,transparent 62%),radial-gradient(90% 70% at 8% 96%,#4c1331,transparent 62%),#17060e}
  && :is(.reel,.ptile).tg3{background:radial-gradient(120% 80% at 50% 0%,#12705a,transparent 64%),radial-gradient(90% 70% at 10% 96%,#0b3b46,transparent 62%),#041511}
  && :is(.reel,.ptile).tg4{background:radial-gradient(120% 80% at 78% 6%,#6236a4,transparent 62%),radial-gradient(90% 70% at 8% 96%,#38195f,transparent 62%),#100722}
  && :is(.reel,.ptile).tg5{background:radial-gradient(120% 80% at 22% 6%,#a5654a,transparent 62%),radial-gradient(90% 70% at 92% 96%,#5c2745,transparent 62%),#190b10}
  && .feed-top.pp-ftop{display:block;padding:max(8px,env(safe-area-inset-top)) 0 0;background:none;color:#fff;pointer-events:none}
  .pp-ftop :is(button,.pp-trend){pointer-events:auto}
  .pp-r1{display:flex;align-items:center;padding:0 8px;pointer-events:none!important}
  .pp-r1 .pp-ib .pp-i{filter:drop-shadow(0 1px 4px rgba(0,0,0,.5))}
  .pp-fseg{flex:1;display:flex;justify-content:center;gap:20px;min-width:0}
  .pp-fseg button{position:relative;height:44px;padding:0;border:0;background:none;color:#fff;font:inherit;font-size:16px;font-weight:600;opacity:.66;text-shadow:0 1px 6px rgba(0,0,0,.5);white-space:nowrap;cursor:pointer}
  .pp-fseg .on{opacity:1}.pp-fseg .on::after{content:"";position:absolute;bottom:4px;left:50%;width:22px;height:2px;margin-left:-11px;border-radius:2px;background:#ecd092}
  .pp-trend{padding:2px 12px 6px;gap:7px}
  .pp-trend button{flex:none;height:30px;padding:0 11px;border:1px solid rgba(255,255,255,.12);border-radius:10px;background:rgba(10,7,16,.38);color:#fff;font:inherit;font-size:12.5px;font-weight:600;white-space:nowrap;cursor:pointer;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  .lowend .pp-trend button{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(10,7,16,.62)}
  .pp-hrt{position:absolute;z-index:4;width:96px;height:96px;margin:-48px;pointer-events:none;animation:pphrt .85s forwards}.pp-hrt .pp-i{width:100%;height:100%;fill:#ff4d68;stroke:none}
  @keyframes pphrt{0%{transform:scale(.2);opacity:0}25%{transform:scale(1.15);opacity:1}60%{transform:scale(1)}100%{transform:scale(1.25) translateY(-40px);opacity:0}}

  /* ---- the chats ---- */
  && #tab-chats .chat-head{display:flex;align-items:center;gap:10px;padding:2px 2px 10px}
  && #tab-chats .chat-head h2{flex:1;margin:0;color:var(--pink);font:700 24px/1.4 var(--pfh)}
  && #tab-chats .chat-head .pp-ib{margin-inline-end:-8px;color:var(--pink)}
  && #tab-chats .ch-new{border:0;background:var(--psf2);color:var(--pg);font-size:12.5px;font-weight:700}
  && #tab-chats .pp-chq{padding-bottom:4px}&& #tab-chats .pp-chq[hidden]{display:none}
  && #tab-chats .st-row,&& #tab-chats .friends-strip{gap:16px;padding:4px 2px 14px}
  && #tab-chats .st-row .st-c{width:64px;gap:7px}
  && #tab-chats .st-row .fn{max-width:66px;font-size:12.5px;font-weight:600}
  && #tab-chats .friends-strip .st-av{padding:1.8px}&& #tab-chats .friends-strip .st-av .av{width:58px;height:58px;border:3px solid var(--pbg)}
  && #tab-chats .st-plus{top:42px;inset-inline-end:1px;width:23px;height:23px;background:linear-gradient(135deg,#f8e8bd,#d9b05f);border-color:var(--pbg)}
  && #tab-chats .st-eye{top:47px}
  && #tab-chats .ch-list{border:0;border-radius:0;background:none;overflow:visible}
  && #tab-chats .ch-row{gap:13px;padding:10px 2px;border-radius:16px}&& #tab-chats .ch-row[hidden]{display:none}
  && #tab-chats .ch-row + .ch-row::before{content:none}&& #tab-chats .ch-row:active{background:var(--psf)}
  && #tab-chats .ch-row .av{width:54px;height:54px;font-size:1.2rem}
  && #tab-chats .ch-nm{color:var(--pink);font-size:15.5px;font-weight:600}&& #tab-chats .ch-row.new .ch-nm{font-weight:700}
  && #tab-chats .ch-b{margin-top:2px;color:var(--pmu);font-size:13.5px}&& #tab-chats .ch-row.new .ch-s{color:var(--pink);font-weight:600}
  && #tab-chats .ch-a time{color:var(--pmu);font-size:12.5px}&& #tab-chats .ch-row.new time{color:var(--pg);font-weight:600}
  && #tab-chats .ch-b .tk.rd{color:var(--pg)}
  && #tab-chats .ch-n{min-width:21px;height:21px;background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05;font-size:12px}
  .pp-on{position:absolute;bottom:11px;inset-inline-start:43px;width:13px;height:13px;border:2.5px solid var(--pbg);border-radius:50%;background:#46d39a}
  /* one chat */
  && #screen-dm{--mine:linear-gradient(105deg,#f3dfae,#ddb768)}
  && #screen-dm > .appbar{border-bottom:0}
  && #screen-dm .dm-who{font-size:16px;font-weight:700}&& #screen-dm .dm-who .av{width:42px;height:42px;margin:0;box-shadow:none}
  && #screen-dm .dm-st{font-size:12.5px;font-weight:500}
  && #screen-dm .day-sep{justify-content:center;margin:16px 0 8px;color:var(--pmu);font-size:12.5px;font-weight:500}&& #screen-dm .day-sep::before,&& #screen-dm .day-sep::after{content:none}
  && #screen-dm .dmsg .b{max-width:min(76%,440px);padding:8px 14px;border:0;border-radius:18px;background:var(--psf2);color:var(--pink);font-size:15.5px;line-height:1.6}
  && #screen-dm .dmsg.mine .b{background:var(--mine);color:#2b1c05}
  && #screen-dm .dmsg:not(.mine) .b{border-start-start-radius:18px;border-end-start-radius:6px}&& #screen-dm .dmsg.mine .b{border-start-end-radius:18px;border-end-end-radius:6px}
  && #screen-dm .dmsg .b.faces,&& #screen-dm .dmsg .b:has(> :is(.x-card,.x-gift)){background:none}
  && #screen-dm .dmsg .b.faces{color:var(--pmu);font-size:2.6rem;line-height:1.3}
  && #screen-dm .dmsg .b.dm-pic{padding:3px}&& #screen-dm .dmsg .b:has(> :is(.x-card,.x-gift)){padding:0}
  && #screen-dm .dmsg .tm{font-size:11.5px;opacity:.7}&& #screen-dm .dmsg .b.dm-pic .tm{opacity:1}
  && #screen-dm .dm-bottom{border-top:0}
  && #screen-dm .dm-pill{height:48px;border:0;border-radius:24px;background:var(--psf2)}&& #screen-dm .dm-pill:focus-within{box-shadow:inset 0 0 0 1.4px var(--pg)}
  && #screen-dm .dm-pill .dm-ic{color:var(--pg)}
  && #screen-dm :is(.dm-send,.dm-rec:not(.rec)){width:48px;height:48px;flex:0 0 48px;background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05}
  /* a photo behind the chat (extras.js): always the night colours, in light mode too, and dark glass under every word */
  html[lang] body #screen-dm.x-ph{${NIGHT};--ink:#f8f2e7;--muted:#ded6e2;--pmu:#e6dfe9;--line:rgba(255,255,255,.16);--card:rgba(20,13,30,.8);--soft:rgba(20,13,30,.84);--brand:#ecd092;--bg:#0b0814;--psf2:rgba(20,13,30,.8)}
  && #screen-dm.x-ph > .appbar,&& #screen-dm.x-ph .dm-bottom{background:rgba(14,9,22,.62);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
  && #screen-dm.x-ph .dm-pill{background:rgba(255,255,255,.13)}
  && #screen-dm.x-ph .day-sep{width:max-content;max-width:90%;margin-inline:auto;padding:3px 13px;border-radius:14px;background:rgba(20,13,30,.66);color:#f3edf5}
  && #screen-dm.x-ph .dmsg .b.faces .tm{display:inline-block;padding:1px 9px;border-radius:10px;background:rgba(20,13,30,.66);color:#f3edf5;opacity:1}
  && #screen-dm.x-ph .dm-hi,&& #screen-dm.x-ph #dm-list > .empty{margin:12vh auto 0;padding:26px 28px;width:max-content;max-width:86%;border:0;border-radius:26px;background:rgba(20,13,30,.72);color:#e6dfe9}

  /* ---- the profile ---- */
  && .pf2.pp{--h:calc(252px + env(safe-area-inset-top));color:var(--pink);font-size:15px}
  .pp-cv{position:relative;height:var(--h);margin:-16px -16px 0}.pf2.me .pp-cv{cursor:pointer}
  .pp-cvw{position:absolute;inset:0}
  .pp-cvc{position:absolute;inset:0;overflow:hidden;background:#1a1424}
  .pp-cvadd{position:absolute;left:50%;top:calc((var(--h) + env(safe-area-inset-top)) * .4);display:flex;align-items:center;gap:8px;padding:9px 18px;border-radius:14px;color:#ecd092;font-size:14.5px;font-weight:600;white-space:nowrap;box-shadow:inset 0 0 0 1px rgba(236,208,146,.36);transform:translate(-50%,-50%);pointer-events:none}.pp-cvadd .pp-i{width:19px;height:19px}
  .pp-cvc img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;-webkit-user-select:none;user-select:none;pointer-events:none}
  .pp-cvc i{position:absolute;inset:0;background:linear-gradient(rgba(8,5,14,.5),transparent 38%);pointer-events:none}
  .pp-eg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.pp-eg path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:butt}
  && .pf2.pp .pf2-top{inset:calc(12px + env(safe-area-inset-top)) 14px auto;color:#fff}
  && .pf2.pp .pf2-tl{gap:8px}
  && .pf2.pp .glass{position:relative;display:grid;place-items:center;width:40px;min-width:40px;height:40px;padding:0;border:1px solid rgba(255,255,255,.14);border-radius:50%;background:rgba(10,7,16,.34);color:#fff;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  && .pf2.pp .glass .pp-i{width:21px;height:21px}
  && .pf2.pp .glass .n{position:absolute;top:-4px;inset-inline-end:-5px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#ff4d68;color:#fff;font-size:11.5px;font-weight:700;line-height:18px;text-align:center}&& .pf2.pp .glass .n[hidden]{display:none}
  && .pf2.pp .glass.pp-coin{display:flex;align-items:center;gap:7px;width:auto;padding:0 14px;border-radius:20px;color:#ffe9b8;font-size:14px;font-weight:700}&& .pf2.pp .glass.pp-coin .pp-i{width:18px;height:18px;color:#ecd092}
  && .pf2.pp .pf2-head{padding:0 8px;text-align:center}
  && .pf2.pp .pf2-av{display:block;width:104px;height:104px;margin:calc(var(--h) * (var(--ph) - 1) - 52px) auto 0;padding:0}&& .pf2.pp .pf2-av.vfp{width:62px;height:62px;margin-top:calc(var(--h) * (var(--ph) - 1) - 31px)}&& .pf2.pp .pf2-av.vfp .av.lg{font-size:26px}&& .pf2.pp .pf2-av.vfp .pf2-cam{bottom:-14px;inset-inline-end:-16px}
  && .pf2.pp .pf2-av::before{display:none}
  && .pf2.pp .pf2-av .av.lg{border:0;box-shadow:0 0 0 4px var(--pbg),0 0 0 5.5px var(--gem)}&& .pf2.pp .pf2-av.vfp .av.lg{box-shadow:none}
  && .pf2.pp .pf2-av:is(.st-new,.st-seen)::before{display:block;inset:-7px;animation:none}&& .pf2.pp .pf2-av:is(.st-new,.st-seen) .av.lg{box-shadow:0 0 0 4px var(--pbg)}
  && .pf2.pp .pf2-cam{bottom:-2px;inset-inline-end:-2px;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:50%;background:var(--pink);color:var(--pbg);box-shadow:0 0 0 3px var(--pbg);z-index:6}&& .pf2.pp .pf2-cam .pp-i{width:18px;height:18px}
  && .pf2.pp .pf2-name{justify-content:center;gap:7px;margin:13px 0 0;font-size:23px;font-weight:700;line-height:1.4}
  && .pf2.pp .pp-at{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 10px;margin-top:3px;color:var(--pmu);font-size:13.5px}
  && .pf2.pp .pf2-idline:not(.idtag):not(.nice){margin:0;color:var(--pmu);font-size:13.5px;font-weight:500}&& .pf2.pp .pf2-idline::after{content:none}
  && .pf2.pp .pf2-lv{position:static;transform:none;order:2;flex:0 0 100%;display:flex;justify-content:center;margin:7px 0 3px}&& .pf2.pp .pf2-lv .lvb{border:0}
  && .pf2.pp .pp-at .tag{padding:2px 10px;border-radius:8px;background:var(--psf2);color:var(--pg);font-size:12.5px;font-weight:600}
  && .pf2.pp .pf2-bio{max-width:36ch;margin:9px auto 0;color:var(--pink);font-size:15px;line-height:1.7;white-space:pre-line;overflow-wrap:anywhere}
  && .pf2.pp .pp-lang{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 9px;margin-top:11px;font-size:13.5px;font-weight:600}
  .pp-lang .pp-i{width:16px;height:16px}.pp-lang :is(em,.pp-i){color:var(--gmt,var(--gem));font-style:normal;font-size:12.5px}
  && .pf2.pp .pp-ints{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;margin-top:9px;font-size:13.5px}&& .pf2.pp .pp-ints:empty{display:none}
  && .pf2.pp .pf2-since{margin-top:8px;color:var(--pmu);font-size:12.5px;font-weight:500}
  && .pf2.pp .pf2-stats{margin:18px 10px 0;border:0;border-radius:0;background:none;box-shadow:none}
  && .pf2.pp .pf2-stats button{position:relative;gap:0;padding:0 4px;border:0;color:var(--pink);line-height:1.4}
  && .pf2.pp .pf2-stats button + button::before{content:"";position:absolute;inset-inline-start:0;top:9px;width:1px;height:24px;background:var(--pln)}
  && .pf2.pp .pf2-stats b{color:var(--pink);font-size:20px;font-weight:700}&& .pf2.pp .pf2-stats small{color:var(--pmu);font-size:13px;font-weight:500}
  && .pf2.pp .pf2-acts{display:flex;flex-wrap:nowrap;gap:9px;padding:17px 2px 0}.pf2.pp .pf2-acts .pp-bt:first-child{flex:1}
  && .pf2.pp .pf2-lvbar{display:flex;align-items:center;gap:12px;width:calc(100% - 4px);margin:17px 2px 0;padding:0;border:0;background:none;color:var(--pmu);cursor:pointer}
  && .pf2.pp .pf2-lvbar .tx{color:var(--pmu);font-size:13px;font-weight:500}
  && .pf2.pp .pf2-lvbar .bar{flex:1;position:relative;height:3px;margin:0 6px 0 6px;border-radius:3px;background:var(--psf2);overflow:visible}
  && .pf2.pp .pf2-lvbar .bar i{position:absolute;inset-block:0;inset-inline-start:0;height:auto;border-radius:3px;background:linear-gradient(90deg,#c79b48,#f0d79c)}
  && .pf2.pp .pf2-lvbar .bar i::after{content:"";position:absolute;inset-inline-end:-5px;top:-3.5px;width:10px;height:10px;background:#f0d79c;box-shadow:0 0 0 2px var(--pbg);transform:rotate(45deg)}
  && .pf2.pp .pf2-live{border:0;border-radius:18px;background:linear-gradient(105deg,#7d1a30,#3a1030);margin-top:16px}&& .pf2.pp .pf2-live .eq i{background:#ffd9df}&& .pf2.pp .pf2-live .t{color:#f3cfd6}&& .pf2.pp .pf2-live .go{border-radius:12px;background:#ff4d68}
  && .pf2.pp .x-cp{margin:16px 2px 0;border-radius:18px}
  && .pf2.pp .x-cp:not(:has(.pair)){display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 14px;border:0;background:var(--psf);color:var(--pink)}
  && .pf2.pp .x-cp:not(:has(.pair)) b{margin:0;font-size:15px;font-weight:600}&& .pf2.pp .x-cp:not(:has(.pair)) .acts{margin:0}&& .pf2.pp .x-cp .acts .btn{height:36px;border-radius:12px;box-shadow:none;font-size:13.5px;font-weight:600}
  .pp-dia{gap:17px;margin:0 -16px;padding:19px 18px 2px}
  .pp-dia button{position:relative;flex:none;display:grid;justify-items:center;gap:5px;width:62px;padding:0;border:0;background:none;color:var(--pmu);font:inherit;font-size:13px;cursor:pointer}
  .pp-dia .nm{max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.5}
  .pp-dia [data-hl="sug"] .c{color:var(--pmu);opacity:.8}
  #pp-alb{position:fixed;inset:0;z-index:70;overflow:hidden;background:#06040a;color:#fff;-webkit-user-select:none;user-select:none;touch-action:manipulation}
  #pp-alb .ph{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;-webkit-touch-callout:none;pointer-events:none}
  #pp-alb video.ph{max-height:none;background:none;opacity:0}#pp-alb video.ph.on{opacity:1}
  #pp-alb .sd{position:absolute;inset:0 0 auto;height:150px;background:linear-gradient(rgba(0,0,0,.6),transparent);pointer-events:none}
  #pp-alb :is(.pv,.nx){position:absolute;inset-block:0;padding:0;border:0;background:none}#pp-alb .pv{inset-inline-start:0;width:34%}#pp-alb .nx{inset-inline-end:0;width:66%}
  #pp-alb .tp{position:absolute;inset:0 0 auto;padding:calc(10px + env(safe-area-inset-top)) 12px 0;transition:opacity .2s}#pp-alb.hold .tp{opacity:0}
  #pp-alb .br{display:flex;gap:4px}#pp-alb .br i{flex:1;height:2.5px;border-radius:2px;background:rgba(255,255,255,.3);overflow:hidden}#pp-alb .br u{display:block;height:100%;width:0;background:#ecd092}#pp-alb .br .was u{width:100%}#pp-alb .br .go u{animation:ppbar 5s linear forwards}#pp-alb.hold .br u{animation-play-state:paused}
  @keyframes ppbar{to{width:100%}}
  #pp-alb .hd{display:flex;align-items:center;gap:10px;padding-top:8px}#pp-alb .hd .av{width:38px;height:38px;flex:none}#pp-alb .w{flex:1;min-width:0;line-height:1.45}#pp-alb .w :is(b,small){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:start}#pp-alb .w b{font-size:15.5px;font-weight:700}#pp-alb .w small{font-size:12.5px;opacity:.8}
  .pp-hle{padding-bottom:6px}&& .pp-hle h1{margin:0 0 14px;color:#f8f2e7;font:700 18px/1.5 var(--pfh)}&& .pp-hle h2{margin:18px 0 10px;color:#aca1b3;font-size:14px;font-weight:600}
  && .pp-hle #pp-hn{width:100%;height:48px;margin:0 0 10px;padding:0 15px;border:0;border-radius:14px;background:rgba(255,255,255,.09);color:#f8f2e7;font-size:16px}
  .pp-hle .gr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.pp-hle .t{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:rgba(255,255,255,.07)}.pp-hle .t img{display:block;width:100%;height:100%;object-fit:cover}
  .pp-hle .t button{position:absolute;top:0;inset-inline-end:0;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;background:none;color:#fff;cursor:pointer}.pp-hle .t button .pp-i{width:20px;height:20px;padding:4px;box-sizing:border-box;border-radius:50%;background:rgba(10,7,16,.72);stroke-width:2.6}
  .pp-hle .add{display:grid;place-items:center;color:#ecd092;box-shadow:inset 0 0 0 1px rgba(236,208,146,.3);cursor:pointer}.pp-hle .add input{position:absolute;inset:0;opacity:0;font-size:0;cursor:pointer}.pp-hle .add span{display:flex;gap:7px}
  .pp-hle .v{position:absolute;inset:auto auto 5px;inset-inline-start:6px;display:flex;color:#fff;filter:drop-shadow(0 1px 3px rgba(0,0,0,.8));pointer-events:none}.pp-hle .v .pp-i{width:18px;height:18px;fill:#fff}
  .pp-hle .wt{animation:pphrtw 1s ease-in-out infinite alternate}@keyframes pphrtw{to{background:rgba(236,208,146,.24)}}
  .pp-hle.busy :is(.gr,.pp-hs,#pp-hn,[data-del]){opacity:.55;pointer-events:none}
  .pp-hle .ac{display:flex;gap:9px;margin-top:20px}.pp-hle .ac .p{flex:1}
  .pp-dia .c{display:grid;place-items:center;width:58px;height:58px;border-radius:18px;overflow:hidden;background:var(--psf2);color:var(--pg);box-shadow:0 0 0 2px var(--pbg),0 0 0 3.6px var(--gem);transform:rotate(45deg) scale(.76)}
  .pp-dia img{width:100%;height:100%;object-fit:cover;transform:rotate(-45deg) scale(1.5)}.pp-dia .pp-i{transform:rotate(-45deg)}
  && .pf2.pp .pf2-tabs{position:sticky;top:0;z-index:4;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:0;margin:16px -16px 0;padding:0;border-bottom:1px solid var(--pln);background:var(--pbg)}
  && .pf2.pp .pf2-tabs button{position:relative;display:grid;place-items:center;height:48px;margin:0;padding:0;border:0;color:var(--pmu)}
  && .pf2.pp .pf2-tabs button[aria-selected="true"]{color:var(--pink)}&& .pf2.pp .pf2-tabs button[aria-selected="true"]::after{content:"";position:absolute;bottom:-1px;width:36px;height:2px;border-radius:2px;background:var(--gem)}
  && :is(.pf2.pp .pgrid,.pp-grid){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;margin:2px -16px 0}
  && :is(.pf2.pp,.pp-page,.fp-grid) .ptile{aspect-ratio:3/4;border-radius:0;color:#fff}
  && :is(.pf2.pp,.pp-page,.fp-grid) .ptile:not(.new)::after{content:"";position:absolute;inset:55% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.5));pointer-events:none}
  && :is(.pf2.pp,.pp-page,.fp-grid) .ptile .txt{display:flex;align-items:center;justify-content:center;padding:12px 10px 26px;font-size:12.5px;font-weight:600;line-height:1.6;text-align:center}
  && .ptile .lk{z-index:1;bottom:6px;inset-inline-start:7px;display:flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;text-shadow:0 1px 4px rgba(0,0,0,.8)}&& .ptile .lk .pp-i{width:14px;height:14px}
  && .ptile .pin{width:auto;height:auto;padding:0;border:0;background:none;position:absolute;z-index:1;top:7px;left:auto;right:auto;inset-inline-end:7px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))}&& .ptile .pin .pp-i{width:17px;height:17px}
  && .pf2.pp .ptile.new{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:0;background:var(--psf);box-shadow:inset 0 0 0 1px var(--pln);color:var(--pg);font:600 13.5px/1.4 inherit;font-family:inherit}.ptile.new .pp-i{width:26px;height:26px}
  html[lang][data-theme="light"] .pf2.pp{--gmt:color-mix(in srgb,var(--gem) 46%,#3a2205)}
  @media(prefers-color-scheme:light){html[lang]:not([data-theme]) .pf2.pp{--gmt:color-mix(in srgb,var(--gem) 46%,#3a2205)}}

  /* ---- search, hashtags ---- */
  .pp-page{color:var(--pink)}
  && .pp-page .wrap{padding-bottom:calc(40px + env(safe-area-inset-bottom))}
  && .pp-page .appbar{background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
  && .pp-page .pp-back.icon-btn{width:44px;height:44px;flex:0 0 44px;border:0;border-radius:50%;background:none;color:var(--pink)}
  && #screen-find .wrap{padding-top:0}
  && #screen-find .ps-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:4px;margin:0 -16px;padding:calc(8px + env(safe-area-inset-top)) 16px 10px 16px;padding-inline-start:6px;background:var(--pbg)}
  && #screen-find .ps-bar{flex:1;min-width:0;height:46px;border:0;border-radius:23px;background:var(--psf2)}&& #screen-find .ps-bar:focus-within{box-shadow:inset 0 0 0 1.4px var(--pg)}&& #screen-find .ps-bar > svg{color:var(--pg)}
  && #screen-find .ps-x{background:none;color:var(--pmu)}
  && #screen-find .ps-h{margin:18px 0 10px;color:var(--pink);font:600 15.5px/1.5 var(--pfh)}&& #screen-find .ps-h button{color:var(--pmu)}
  && #screen-find .ps-strip{margin:0 -16px;padding:2px 16px 6px}
  && #screen-find .ps-rows{gap:0}&& #screen-find .ps-row{padding:9px 0;border:0;border-radius:14px;background:none}&& #screen-find .ps-row .name{font-weight:600}&& #screen-find .ps-row mark{color:var(--pg)}
  && #screen-find .ps-ring:not(.on){padding:0;background:none}&& #screen-find .ps-ring .av{border:0}&& #screen-find .ps-ring.on .av{border:2px solid var(--pbg)}
  && #screen-find .ps-f{min-height:36px;border-radius:12px;background:var(--pbtn);color:#2b1c05;font-size:13.5px;font-weight:600}&& #screen-find .ps-f.on{background:none;box-shadow:inset 0 0 0 1px var(--pln);color:var(--pink)}
  .pp-hx{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:var(--psf2);color:var(--pg)}
  .pp-sug .g{flex:1;min-width:0}.pp-sug .g b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15.5px;font-weight:600;text-align:start}.pp-sug small{color:var(--pmu);font-size:13px}
  .pp-th{text-align:center}.pp-tile{display:grid;place-items:center;width:92px;height:92px;margin:0 auto 14px;border-radius:26px;background:var(--psf2);color:var(--pg)}.pp-tile .pp-i{width:42px;height:42px}
  && .pp-th h1{margin:0;color:var(--pink);font:700 22px/1.5 var(--pfh);overflow-wrap:anywhere}.pp-sub{margin:2px 0 0;color:var(--pmu);font-size:14px}
  .pp-tacts{display:flex;justify-content:center;gap:9px;margin-top:16px}
  .pp-rel{margin:18px -16px 0;padding:0 16px}
  .pp-seg{display:flex;gap:24px;margin-top:16px;border-bottom:1px solid var(--pln)}.pp-seg button{position:relative;height:44px;padding:0;border:0;background:none;color:var(--pmu);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .pp-seg .on{color:var(--pink)}.pp-seg .on::after{content:"";position:absolute;inset-inline:0;bottom:-1px;height:2px;border-radius:2px;background:var(--pg)}

  /* ---- the cover, the photo ---- */
  .pp-cvp{--h:calc(252px + env(safe-area-inset-top));display:flex;flex-direction:column;min-height:100vh;min-height:100dvh;max-width:680px;margin:0 auto}
  .pp-prev{position:relative;padding-bottom:40px}.pp-cvp .pp-cv{margin:0;touch-action:none;cursor:grab}
  && .pp-prev > .av{position:absolute;left:50%;top:calc(var(--h) * var(--ph) - 52px);width:104px;height:104px;margin-left:-52px;border:0;font-size:38px;box-shadow:0 0 0 4px var(--pbg),0 0 0 5.5px var(--gem);pointer-events:none}
  .pp-hint{position:absolute;left:50%;top:calc(62px + env(safe-area-inset-top));display:flex;align-items:center;gap:7px;padding:5px 13px;border-radius:12px;background:rgba(10,7,16,.55);color:#fff;font-size:13px;white-space:nowrap;transform:translateX(-50%);transition:opacity .25s;pointer-events:none}.pp-hint[hidden]{display:none}.pp-hint .pp-i{width:17px;height:17px}
  .pp-cvp > .pp-seg{margin-top:0;padding:0 18px}.pp-cb{flex:1;padding-top:16px}.pp-pad{padding:0 18px 14px}
  .pp-own{display:grid;gap:10px}
  .pp-shp{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;padding:0 18px}.pp-shp button{display:grid;justify-items:center;align-content:center;gap:7px;min-height:84px;padding:0;border:0;border-radius:14px;background:none;box-shadow:inset 0 0 0 1px var(--pln);color:var(--pink);font:inherit;font-size:12.5px;cursor:pointer}.pp-shp svg{width:40px;height:32px;color:var(--pg)}.pp-shp .on{box-shadow:inset 0 0 0 1.8px var(--pg);color:var(--pg)}
  && .pp-h2{margin:20px 18px 10px;color:var(--pink);font:600 15px/1.5 var(--pfh)}
  .pp-sl{display:grid;grid-template-columns:96px 1fr 34px;align-items:center;gap:10px;min-height:44px;padding:0 18px;font-size:14px}.pp-sl output{color:var(--pmu);font-size:13px;text-align:end}
  && .pp-sl input{width:100%;height:32px;margin:0;padding:0;border:0;background:none;box-shadow:none;accent-color:#d9b05f;direction:ltr}
  .pp-act2{position:sticky;bottom:0;z-index:3;display:flex;gap:10px;padding:14px 18px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--pbg) 28%)}.pp-act2 .p{flex:1}
  #pp-crop{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;background:#0b0814;color:#f8f2e7}
  #pp-crop .hd{padding:calc(20px + env(safe-area-inset-top)) 20px 0;text-align:center;font:600 16.5px/1.6 var(--pfh)}
  #pp-crop .st{flex:1;display:grid;place-items:center;min-height:0;touch-action:none;cursor:grab}
  #pp-crop .ci{width:min(74vw,46vh,340px);aspect-ratio:1;border-radius:50%;overflow:hidden;box-shadow:0 0 0 5px #0b0814,0 0 0 7px #ecd092}#pp-crop img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}

  /* ---- a new post, my profile ---- */
  && :is(#screen-compose,#screen-edit) .card{padding:0;border:0;border-radius:0;background:none;box-shadow:none}
  && :is(#screen-compose,#screen-edit) .appbar{background:var(--pbg);border:0;box-shadow:none}&& :is(#screen-compose,#screen-edit) .appbar .title{color:var(--pink);font:600 17px/1.5 var(--pfh)}
  && #screen-edit .lbl{color:var(--pmu);font-size:13.5px;font-weight:500}
  && #screen-edit :is(input,select,textarea){border:0;border-radius:14px;background-color:var(--psf2)}
  && :is(#screen-compose,#screen-edit) :is(#compose-submit,button[type="submit"]){height:50px;border-radius:14px;background:var(--pbtn);color:#2b1c05;box-shadow:none;font-weight:600}
  && #screen-compose .btn.ghost{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;border:0;border-radius:14px;background:none;box-shadow:inset 0 0 0 1px var(--pln);color:var(--pink);font-weight:600}&& #screen-compose .btn.ghost .pp-i{width:20px;height:20px;color:var(--pg)}
  .pp-cap{position:relative;padding:16px;border-radius:18px;background:var(--psf)}
  && .pp-cap :is(.pp-mir,textarea){box-sizing:border-box;width:100%;min-height:136px;margin:0;border:0;font-size:16.5px;font-weight:400;line-height:1.75;letter-spacing:normal;white-space:pre-wrap;overflow-wrap:break-word;text-align:start}
  && .pp-cap .pp-mir{padding:0;color:var(--pink);pointer-events:none}
  && .pp-cap textarea{position:absolute;inset:0;height:100%;padding:16px;border-radius:18px;background:none;box-shadow:none;color:transparent;caret-color:var(--pg);resize:none;overflow:hidden;-webkit-text-fill-color:transparent}&& .pp-cap textarea::placeholder{color:var(--pmu);-webkit-text-fill-color:var(--pmu)}&& .pp-cap textarea:focus{box-shadow:inset 0 0 0 1.4px var(--pln)}
  .pp-sg .pp-hs{margin:4px -16px 6px;padding:4px 16px}.pp-sug{max-height:236px;margin:6px 0;overflow:auto;scrollbar-width:none}.pp-sug button{display:flex;align-items:center;gap:12px;width:100%;padding:7px 0;border:0;background:none;color:var(--pink);font:inherit;text-align:start;cursor:pointer}
  .pp-gems{display:flex;gap:10px;padding:4px 0}.pp-gems button{display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;background:none;cursor:pointer}.pp-gems i{width:25px;height:25px;border-radius:6px;background:linear-gradient(135deg,rgba(255,255,255,.75),transparent 52%),var(--c);transform:rotate(45deg)}.pp-gems .on i{box-shadow:0 0 0 3px var(--pbg),0 0 0 5px var(--c)}
  .pp-intr{display:flex;flex-wrap:wrap;gap:8px}&& #screen-edit .pp-intr input{width:140px;height:36px;padding:0 13px;border-radius:12px;font-size:16px}

  /* ---- the post editor and "share a story": the same gold ---- */
  && #pe{background:#0a0810;color:#f8f2e7}&& #pe :is(.pe-x,.pe-trim,.pe-tog,.pe-seg button,.pe-btns .del){background-color:#241a2e}
  && #pe :is(.pe-panel,.pe-tools button){background:#17111f}&& #pe :is(.pe-panel h2 small,.pe-tools button,.pe-row output){color:#a99fb1}
  && #pe .pe-tools button b{display:grid;place-items:center;height:22px;color:#ecd092}&& #pe .pe-tools button[aria-pressed="true"]{background:#241a2e;color:#f8f2e7;box-shadow:inset 0 0 0 1.5px #ecd092}
  && #pe :is(.pe-ok,.pe-btns .pri,.pe-seg button[aria-pressed="true"]){background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05}
  && #pe :is(.pe-tb i,.pe-h){background:#ecd092}&& #pe .pe-win{border-color:#ecd092}&& #pe .pe-row input[type=range]{accent-color:#ecd092}
  && #pe .pe-tin{border-color:rgba(236,208,146,.25);background:#0a0810}&& #pe .pe-sw button{border-color:rgba(236,208,146,.25)}
  && #st-make .mk-share{background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05}
  @media(max-width:350px){.pp-fseg{gap:14px}.pp-fseg button{font-size:15px}&& .pf2.pp .glass.pp-coin{padding:0 11px}&& .pf2.pp .pf2-tl{gap:6px}.pp-tacts .pp-bt{padding:0 13px;font-size:14px}}
  @media(prefers-reduced-motion:reduce){.pp-hrt,&& .reel .rail-btn.pop .pp-i{animation:none}}`;
  const st = document.createElement("style"); st.id = "pp-css"; st.textContent = css.split("&&").join("html[lang]"); document.head.append(st);
})();
