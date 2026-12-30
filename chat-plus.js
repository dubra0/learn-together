/* 💬 Chat extras (needs supabase/update-34-chat-plus.sql)
   ✓ sent / ✓✓ read (changes live) · "typing…" · 😍 reactions · ↩️ reply · 🗑️ delete for both
   🟢 online / last seen (+ "hide that I'm online" in Settings) · 🔇 mute a chat */
(() => {
  const W = {
    en: { cp_typing: "typing…", cp_online: "🟢 Online", cp_seen: "Last seen {t}", cp_reply: "↩️ Reply", cp_del: "🗑️ Delete for everyone", cp_delQ: "Delete this message for both of you?",
      cp_deleted: "Message deleted", cp_replyTo: "Replying to {name}", cp_you: "You", cp_mute: "🔇 Mute this chat", cp_unmute: "🔔 Unmute this chat", cp_muted: "🔇 Chat muted", cp_unmuted: "🔔 Chat unmuted",
      cp_hide: "🟢 Show when I'm online", cp_hideOn: "✅ On", cp_hideOff: "Hidden", cp_min: "{n} min ago", cp_hr: "{n} h ago", cp_now: "just now", cp_voice: "🎤 Voice message" },
    ckb: { cp_typing: "دەنووسێت…", cp_online: "🟢 ئۆنلاینە", cp_seen: "دوایین جار {t}", cp_reply: "↩️ وەڵامدانەوە", cp_del: "🗑️ سڕینەوە بۆ هەردوولا", cp_delQ: "ئەم نامەیە بۆ هەردووکتان بسڕدرێتەوە؟",
      cp_deleted: "نامەکە سڕایەوە", cp_replyTo: "وەڵامی {name}", cp_you: "خۆت", cp_mute: "🔇 بێدەنگکردنی ئەم چاتە", cp_unmute: "🔔 لابردنی بێدەنگی", cp_muted: "🔇 چاتەکە بێدەنگ کرا", cp_unmuted: "🔔 بێدەنگی لابرا",
      cp_hide: "🟢 نیشاندانی ئۆنلاینبوونم", cp_hideOn: "✅ داگیرساوە", cp_hideOff: "شاراوەیە", cp_min: "{n} خولەک لەمەوبەر", cp_hr: "{n} کاتژمێر لەمەوبەر", cp_now: "ئێستا", cp_voice: "🎤 نامەی دەنگی" },
    ar: { cp_typing: "يكتب…", cp_online: "🟢 متصل", cp_seen: "آخر ظهور {t}", cp_reply: "↩️ رد", cp_del: "🗑️ حذف للجميع", cp_delQ: "حذف هذه الرسالة لكما معاً؟",
      cp_deleted: "تم حذف الرسالة", cp_replyTo: "رد على {name}", cp_you: "أنت", cp_mute: "🔇 كتم هذه المحادثة", cp_unmute: "🔔 إلغاء الكتم", cp_muted: "🔇 تم كتم المحادثة", cp_unmuted: "🔔 تم إلغاء الكتم",
      cp_hide: "🟢 إظهار أنني متصل", cp_hideOn: "✅ مفعّل", cp_hideOff: "مخفي", cp_min: "منذ {n} د", cp_hr: "منذ {n} س", cp_now: "الآن", cp_voice: "🎤 رسالة صوتية" },
    tr: { cp_typing: "yazıyor…", cp_online: "🟢 Çevrimiçi", cp_seen: "Son görülme {t}", cp_reply: "↩️ Yanıtla", cp_del: "🗑️ Herkesten sil", cp_delQ: "Bu mesaj ikiniz için de silinsin mi?",
      cp_deleted: "Mesaj silindi", cp_replyTo: "{name} yanıtlanıyor", cp_you: "Sen", cp_mute: "🔇 Sohbeti sessize al", cp_unmute: "🔔 Sesi aç", cp_muted: "🔇 Sohbet sessizde", cp_unmuted: "🔔 Ses açıldı",
      cp_hide: "🟢 Çevrimiçi olduğumu göster", cp_hideOn: "✅ Açık", cp_hideOff: "Gizli", cp_min: "{n} dk önce", cp_hr: "{n} sa önce", cp_now: "az önce", cp_voice: "🎤 Sesli mesaj" },
    fa: { cp_typing: "در حال نوشتن…", cp_online: "🟢 آنلاین", cp_seen: "آخرین بازدید {t}", cp_reply: "↩️ پاسخ", cp_del: "🗑️ حذف برای همه", cp_delQ: "این پیام برای هر دو نفر حذف شود؟",
      cp_deleted: "پیام حذف شد", cp_replyTo: "پاسخ به {name}", cp_you: "تو", cp_mute: "🔇 بی‌صدا کردن گفتگو", cp_unmute: "🔔 باصدا کردن", cp_muted: "🔇 گفتگو بی‌صدا شد", cp_unmuted: "🔔 باصدا شد",
      cp_hide: "🟢 نمایش آنلاین بودنم", cp_hideOn: "✅ روشن", cp_hideOff: "پنهان", cp_min: "{n} دقیقه پیش", cp_hr: "{n} ساعت پیش", cp_now: "همین الان", cp_voice: "🎤 پیام صوتی" },
    de: { cp_typing: "schreibt…", cp_online: "🟢 Online", cp_seen: "Zuletzt online {t}", cp_reply: "↩️ Antworten", cp_del: "🗑️ Für alle löschen", cp_delQ: "Diese Nachricht für euch beide löschen?",
      cp_deleted: "Nachricht gelöscht", cp_replyTo: "Antwort an {name}", cp_you: "Du", cp_mute: "🔇 Chat stummschalten", cp_unmute: "🔔 Stumm aufheben", cp_muted: "🔇 Chat stumm", cp_unmuted: "🔔 Ton an",
      cp_hide: "🟢 Zeigen, wenn ich online bin", cp_hideOn: "✅ An", cp_hideOff: "Versteckt", cp_min: "vor {n} Min.", cp_hr: "vor {n} Std.", cp_now: "gerade eben", cp_voice: "🎤 Sprachnachricht" },
    fr: { cp_typing: "écrit…", cp_online: "🟢 En ligne", cp_seen: "Vu {t}", cp_reply: "↩️ Répondre", cp_del: "🗑️ Supprimer pour tous", cp_delQ: "Supprimer ce message pour vous deux ?",
      cp_deleted: "Message supprimé", cp_replyTo: "Réponse à {name}", cp_you: "Toi", cp_mute: "🔇 Mettre en sourdine", cp_unmute: "🔔 Réactiver le son", cp_muted: "🔇 Discussion en sourdine", cp_unmuted: "🔔 Son réactivé",
      cp_hide: "🟢 Montrer quand je suis en ligne", cp_hideOn: "✅ Activé", cp_hideOff: "Masqué", cp_min: "il y a {n} min", cp_hr: "il y a {n} h", cp_now: "à l'instant", cp_voice: "🎤 Message vocal" },
    es: { cp_typing: "escribiendo…", cp_online: "🟢 En línea", cp_seen: "Últ. vez {t}", cp_reply: "↩️ Responder", cp_del: "🗑️ Eliminar para todos", cp_delQ: "¿Eliminar este mensaje para ambos?",
      cp_deleted: "Mensaje eliminado", cp_replyTo: "Respondiendo a {name}", cp_you: "Tú", cp_mute: "🔇 Silenciar chat", cp_unmute: "🔔 Quitar silencio", cp_muted: "🔇 Chat silenciado", cp_unmuted: "🔔 Silencio quitado",
      cp_hide: "🟢 Mostrar cuando estoy en línea", cp_hideOn: "✅ Activado", cp_hideOff: "Oculto", cp_min: "hace {n} min", cp_hr: "hace {n} h", cp_now: "ahora", cp_voice: "🎤 Mensaje de voz" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  // [photo, invited to a live, {n} new, profile, notifications]
  for (const [l, a] of Object.entries({
    en: ["Photo", "Invite to a live", "{n} new", "Profile", "Notifications"],
    ckb: ["وێنە", "بانگهێشت بۆ لایڤ", "{n} نوێ", "پرۆفایل", "ئاگادارکردنەوە"],
    ar: ["صورة", "دعوة إلى بث", "{n} جديدة", "الملف الشخصي", "الإشعارات"],
    tr: ["Fotoğraf", "Canlı yayın daveti", "{n} yeni", "Profil", "Bildirimler"],
    fa: ["عکس", "دعوت به لایو", "{n} جدید", "پروفایل", "اعلان‌ها"],
    de: ["Foto", "Live-Einladung", "{n} neu", "Profil", "Mitteilungen"],
    fr: ["Photo", "Invitation à un live", "{n} non lus", "Profil", "Notifications"],
    es: ["Foto", "Invitación a un live", "{n} sin leer", "Perfil", "Notificaciones"],
  })) if (I18N[l]) ["cp_photo", "cp_live", "cp_new", "cp_profile", "cp_notif"].forEach((k, i) => { I18N[l][k] = a[i]; });

  const css = document.createElement("style");
  css.textContent = `
  .tk{font-weight:800;letter-spacing:-2px;padding-inline-end:2px}
  .dmsg .tk{margin-inline-start:5px}
  .dmsg:not(.mine) .tk{display:none}
  .dmsg .rq{position:relative;display:block;font-size:.8rem;padding:5px 14px;margin:1px -4px 6px;border-radius:10px;overflow:hidden;background:rgba(127,127,127,.13);max-width:260px}
  .dmsg .rq::before{content:"";position:absolute;inset-block:0;inset-inline-start:0;width:3px;background:var(--brand)}
  .dmsg.mine .rq{background:rgba(90,55,0,.12)}.dmsg.mine .rq::before{background:#8a5b12}
  .dmsg .rq > *{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:start}
  .dmsg .rq b{font-size:.72rem}
  .dmsg{flex-wrap:wrap}
  .dmsg .rx{flex-basis:100%;display:flex;gap:4px;margin-top:-7px;padding:0 10px;position:relative;z-index:1}
  .dmsg.mine .rx{justify-content:flex-end}
  .dmsg .rx span{background:color-mix(in srgb,var(--bg) 86%,#fff);border:1px solid var(--line);border-radius:999px;padding:1px 8px;font-size:.78rem;line-height:1.5;color:var(--ink)}
  .dmsg .rx span.me{border-color:var(--gold,var(--brand))}
  .dmsg.gone{opacity:0;transform:scale(.9);transition:.2s}
  .dm-wn{display:flex;flex-direction:column;min-width:0;line-height:1.15}
  .dm-wn > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .dm-st{font-size:.74rem;font-weight:600;color:var(--muted)}
  .dm-st.typing{color:var(--brand)}
  .dm-mute{flex:0 0 auto}
  .cp-rbar{display:flex;align-items:center;gap:8px;max-width:680px;margin:0 auto 6px;padding:6px 10px;border-radius:12px;background:var(--soft);font-size:.82rem}
  .cp-rbar .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cp-rbar button{border:0;background:none;cursor:pointer;font-size:1rem;color:var(--ink)}
  .cp-emo{display:flex;justify-content:space-between;gap:6px;margin:4px 0 12px}
  .cp-emo button{flex:1;border:0;background:var(--soft);border-radius:14px;font-size:1.5rem;padding:8px 0;cursor:pointer}
  .cp-emo button.on{outline:2px solid var(--brand)}

  .ico{display:block}

  /* ===== 💬 the list of chats: one quiet panel, thin lines, gold only where something is new ===== */
  .chat-head{display:flex;align-items:center;gap:10px;padding:4px 4px 12px}
  .chat-head h2{flex:1;margin:0;font-size:1.55rem;font-weight:900;line-height:1.25}
  .ch-new{border:1px solid var(--line);border-radius:999px;background:var(--soft);color:var(--brand);font-size:.76rem;font-weight:800;padding:3px 12px}
  html #tab-chats .chat-search{height:42px;margin-bottom:14px}
  .ch-list{background:var(--card);border:1px solid var(--line);border-radius:24px;overflow:hidden}
  .ch-row{position:relative;display:flex;align-items:center;gap:13px;padding:11px 14px;cursor:pointer}
  .ch-row:active{background:var(--soft-2)}
  .ch-row + .ch-row::before{content:"";position:absolute;top:0;inset-inline:77px 14px;height:1px;background:var(--line);opacity:.75}
  .ch-row .av{width:50px;height:50px;font-size:1.15rem}
  .ch-row .st-av.sm{margin:-2px}
  .ch-m{flex:1;min-width:0}
  .ch-a,.ch-b{display:flex;align-items:center;gap:5px;min-width:0}
  .ch-nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1rem;font-weight:700}
  .ch-fl{flex:none;font-size:.9rem;line-height:1}
  .ch-a .ico{flex:none;width:14px;height:14px;color:var(--muted)}
  .ch-a time{flex:none;margin-inline-start:auto;padding-inline-start:8px;font-size:.74rem;color:var(--muted);font-variant-numeric:tabular-nums}
  .ch-b{margin-top:1px;font-size:.87rem;color:var(--muted)}
  .ch-b .ico{flex:none;width:15px;height:15px}
  .ch-b .tk{flex:none;font-size:.78rem}
  .ch-b .tk.rd{color:var(--brand)}
  .ch-s{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ch-n{flex:none;display:grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--grad);color:#2a1a00;font-size:.72rem;font-weight:800;line-height:1}
  .ch-row.new .ch-nm{font-weight:900}
  .ch-row.new .ch-s{color:var(--ink);font-weight:600}
  .ch-row.new time{color:var(--brand);font-weight:700}

  /* ===== 💬 one chat: a clean header, groups of slim bubbles, one slim line to write in ===== */
  #screen-dm{--mine:linear-gradient(165deg,#fbeabd,#eecb7a 62%,#e2b660);color:var(--ink)}
  #screen-dm > .appbar{gap:6px;padding-inline:8px;padding-bottom:8px;box-shadow:none;border-bottom:1px solid var(--line)}
  #screen-dm > .appbar .icon-btn{width:38px;height:38px;flex:0 0 38px;border:0;border-radius:50%;background:none;color:var(--ink)}
  #screen-dm > .appbar .dm-mute{display:none}   /* (they work from the ⋯ list) */
  #screen-dm .dm-who{gap:11px;padding:2px;color:var(--ink);font-size:1rem}
  .dm-who .dm-nl{display:flex;align-items:center;gap:6px;min-width:0;max-width:100%}.dm-nl > *{flex:none}.dm-nl > bdi{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #screen-dm .dm-who .av{width:40px;height:40px;margin:3px;box-shadow:0 0 0 2px var(--bg),0 0 0 3px color-mix(in srgb,var(--gold,#f5c95a) 60%,transparent)}
  .dm-flags{display:flex;gap:7px;color:var(--muted)}
  .dm-flags .ico{width:16px;height:16px}
  .dm-st:empty{display:none}
  .dm-st.on{color:#2fbf85}
  .dm-st.on::before{content:"";display:inline-block;width:6px;height:6px;margin-inline-end:5px;border-radius:50%;background:currentColor;vertical-align:1px}
  #screen-dm #dm-list{gap:0;padding-bottom:4px}
  #screen-dm .day-sep{display:flex;align-items:center;gap:12px;margin:18px 2px 4px;color:var(--muted);font-size:.73rem;font-weight:600}
  #screen-dm .day-sep:first-child{margin-top:4px}
  .day-sep::before,.day-sep::after{content:"";flex:1;height:1px;background:var(--line)}
  #screen-dm .dmsg{margin-top:10px}
  #screen-dm .dmsg.cont{margin-top:3px}
  #screen-dm .dmsg .b{max-width:min(80%,460px);padding:8px 13px;border:1px solid var(--line);border-radius:19px;background:var(--card);color:var(--ink);box-shadow:none;font-size:.97rem;line-height:1.5}
  #screen-dm .dmsg.mine .b{border-color:transparent;background:var(--mine);background-origin:border-box;color:#2a1a00}
  #screen-dm .dmsg:not(.cont):not(.mine) .b{border-start-start-radius:6px}
  #screen-dm .dmsg.mine:not(.cont) .b{border-start-end-radius:6px}
  #screen-dm .dmsg .bi{white-space:pre-wrap;overflow-wrap:anywhere}
  #screen-dm .dmsg .tm{margin-top:3px;font-size:.67rem;line-height:1.35;opacity:.62;font-variant-numeric:tabular-nums;white-space:nowrap}
  #screen-dm .dmsg .bi .tm{float:inline-end;margin-top:8px;margin-bottom:-3px;margin-inline-start:12px}
  #screen-dm .dmsg .b.faces{padding:0 4px;border-color:transparent;background:none;color:var(--ink);font-size:2.6rem;line-height:1.3}
  #screen-dm .dmsg .faces .tm{float:none;margin:0}
  /* a card (a live, a gift) needs no bubble around it */
  #screen-dm .dmsg .b:has(> :is(.x-card,.x-gift)){padding:0;border-color:transparent;background:none;color:var(--ink)}
  /* 🎤 */
  #screen-dm .dmsg .b.vo{min-width:min(236px,68vw)}
  .vo audio{display:none}
  .vo-in{display:flex;align-items:center;gap:10px}
  .vo-p{flex:none;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:var(--mine);color:#2a1a00;cursor:pointer}
  .mine .vo-p{background:#33220a;color:#f7dc97}
  .vo-p .ico{width:21px;height:21px}
  .vo-w{flex:1;display:flex;align-items:center;justify-content:space-between;height:28px;cursor:pointer}
  .vo-w i{flex:none;width:2.5px;border-radius:3px;background:currentColor;opacity:.3}
  .vo-w i.f{opacity:1}
  .dmsg:not(.mine) .vo-w i.f{background:var(--brand)}
  .vo-t{flex:none;min-width:27px;text-align:end;font-size:.75rem;font-variant-numeric:tabular-nums;opacity:.75}
  /* 📷 */
  #screen-dm .dmsg .b.dm-pic{position:relative;padding:3px}
  #screen-dm .dm-pic-in{border-radius:16px}
  #screen-dm .dm-pic-in .sk .ico{width:34px;height:34px}
  #screen-dm .dmsg .b.dm-pic .tm{position:absolute;bottom:10px;inset-inline-end:10px;margin:0;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.45);color:#fff;opacity:1}
  #screen-dm .cp-dots{display:inline-flex;gap:4px;padding:12px 15px}
  #screen-dm .cp-dots i{width:6px;height:6px;border-radius:50%;background:var(--brand);animation:cpdot 1.2s infinite}
  #screen-dm .cp-dots i:nth-child(2){animation-delay:.2s}#screen-dm .cp-dots i:nth-child(3){animation-delay:.4s}
  @keyframes cpdot{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}
  /* nothing written yet: their photo and name */
  #screen-dm .dm-hi{display:grid;justify-items:center;gap:6px;padding:16vh 24px 0;border:0;background:none;box-shadow:none;color:var(--muted)}
  #screen-dm .dm-hi .av{margin-bottom:10px;box-shadow:0 0 0 3px var(--bg),0 0 0 4.5px var(--gold,#f5c95a)}
  #screen-dm .dm-hi b{color:var(--ink);font-size:1.15rem}
  /* the line to write in */
  #screen-dm .dm-bottom{padding-top:8px;border-top:1px solid var(--line)}
  .dm-pill{flex:1;min-width:0;display:flex;align-items:center;height:46px;padding-inline-end:7px;border:1px solid var(--line);border-radius:999px;background:var(--card);transition:border-color .15s}
  .dm-pill:focus-within{border-color:var(--gold,var(--brand))}
  #screen-dm .dm-pill input{flex:1;min-width:0;height:100%;padding:0 18px;border:0;background:none;box-shadow:none;color:var(--ink)}
  .dm-pill input::placeholder{color:var(--muted)}
  .dm-ic{flex:none;display:grid;place-items:center;width:37px;height:37px;padding:0;border:0;border-radius:50%;background:none;color:var(--brand);cursor:pointer}
  .dm-ic .ico,.dm-rec .ico{width:22px;height:22px}
  .dm-ic.busy .ico{animation:cpdot 1s infinite}
  #screen-dm :is(.dm-rec,.dm-send){background:var(--mine);color:#2a1a00}
  #screen-dm .dm-rec.rec{width:auto;padding:0 17px;background:#e5484d;color:#fff;font-size:.92rem;white-space:nowrap;font-variant-numeric:tabular-nums}
  #screen-dm .dm-form:has(.dm-rec.rec) .dm-ic{display:none}
  #screen-dm .dm-form:not(.has-text) .dm-send,#screen-dm .dm-form.has-text :is(.dm-rec:not(.rec),.dm-ic){display:none}
  #screen-dm .notice{margin:0;border:1px solid var(--line);border-radius:16px;background:var(--soft);color:var(--brand);text-align:center}
  #screen-dm .cp-rbar{background:var(--soft);color:var(--brand)}
  #screen-dm .cp-rbar button{color:var(--brand)}
  /* ⋯ */
  .dm-menu .ico{flex:none;width:21px;height:21px;color:var(--brand)}
  .dm-menu .danger .ico{color:inherit}
  .dm-sw{position:relative;flex:none;width:44px;height:26px;margin-inline-start:auto;border-radius:999px;background:var(--line);transition:background .2s}
  .dm-sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:inset-inline-start .2s}
  .dm-sw.on{background:var(--grad)}.dm-sw.on::after{inset-inline-start:21px}
  @media (prefers-reduced-motion:reduce){#screen-dm .cp-dots i,.dm-ic.busy .ico{animation:none}}`;
  document.head.appendChild(css);

  const EMO = ["❤️", "😂", "😮", "😢", "👍", "🔥"];
  const S = { other: null, chan: null, byId: new Map(), reacts: new Map(), replyTo: null, stTimer: 0, typingT: 0, lastTyping: 0, seenAt: null };
  let readChan = null;

  // 🔇 muted chats live on this phone (the service worker also reads them, so their notifications come silently)
  const muted = new Set((() => { try { return JSON.parse(localStorage.getItem("mutedChats") || "[]"); } catch { return []; } })());
  const saveMuted = () => {
    try { localStorage.setItem("mutedChats", JSON.stringify([...muted])); } catch {}
    try { caches.open("lt-prefs").then((c) => c.put("muted.json", new Response(JSON.stringify([...muted]), { headers: { "content-type": "application/json" } }))); } catch {}
  };

  const ago = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return t("cp_now");
    if (s < 3600) return t("cp_min", { n: Math.floor(s / 60) });
    if (s < 86400) return t("cp_hr", { n: Math.floor(s / 3600) });
    return shortTime(iso);
  };
  const snip = (m) => msgSnip(m)[1].slice(0, 80);
  const nameOf = (uid) => (uid === me.id ? t("cp_you") : profileCache.get(uid)?.name || dmWith?.name || t("guest"));

  // 😍 S.reacts: message id → { person: [emoji, emoji…] } — a person can now put several (update-53)
  const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter((e) => EMO.includes(e));
  function paintReacts(mid, row) {   // (row: a message that is not on the page yet)
    const div = row || document.querySelector(`#dm-list .dmsg[data-mid="${mid}"]`); if (!div) return;
    let rx = div.querySelector(".rx");
    const r = S.reacts.get(Number(mid)) || {};
    const count = new Map(), mineSet = new Set(asList(r[me.id]));
    Object.values(r).forEach((v) => asList(v).forEach((e) => count.set(e, (count.get(e) || 0) + 1)));
    if (!count.size) { rx?.remove(); return; }
    if (!rx) { rx = document.createElement("div"); rx.className = "rx"; div.appendChild(rx); }
    rx.innerHTML = [...count].map(([e, n]) => `<span class="${mineSet.has(e) ? "me" : ""}">${esc(e)}${n > 1 ? " " + n : ""}</span>`).join("");
  }
  function setTick(mid, read) {
    const tk = document.querySelector(`#dm-list .dmsg[data-mid="${mid}"] .tk`); if (!tk) return;
    tk.classList.toggle("rd", !!read); tk.textContent = read ? "✓✓" : "✓";
  }
  function paintStatus() {
    const st = document.getElementById("dm-st"); if (!st) return;
    const typing = Date.now() - S.typingT < 3500;
    // ● ● ● at the bottom of the chat while they type
    let dots = document.getElementById("cp-dots");
    if (typing && !dots) {
      dots = document.createElement("div"); dots.id = "cp-dots"; dots.className = "dmsg";
      dots.innerHTML = `<div class="b cp-dots"><i></i><i></i><i></i></div>`;
      document.getElementById("dm-list")?.appendChild(dots);
      const body = document.getElementById("dm-body"); if (body) body.scrollTop = body.scrollHeight;
    } else if (!typing && dots) dots.remove();
    const at = S.seenAt ? new Date(S.seenAt).getTime() : 0, on = Date.now() - at < 130e3;
    st.classList.toggle("typing", typing); st.classList.toggle("on", on && !typing);
    st.textContent = typing ? t("cp_typing") : !at ? "" : on ? t("cp_online").replace("🟢 ", "") : t("cp_seen", { t: ago(S.seenAt) });
  }
  async function loadSeen() {
    if (!S.other) return;
    const other = S.other;
    try { const { data, error } = await sb.rpc("last_seen_of", { p_user: other }); if (S.other !== other) return; if (!error) { S.seenAt = data || null; seenKept(other, S.seenAt); } } catch {}
    paintStatus();
  }
  // ⚡ "last seen" and the reactions as they were last time: they are there the moment a chat opens
  const rxKept = new Map();   // person → the reactions in our chat (only while the app is open)
  function seenKept(id, v) {
    const o = Keep.get("seen", 60) || {};
    if (v === undefined) return o[id] || null;
    if (o[id] === v) return;
    delete o[id]; o[id] = v; const k = Object.keys(o); if (k.length > 100) delete o[k[0]];
    Keep.set("seen", o);
  }
  // the answer of the server for these messages takes the place of what we knew about them
  function takeReacts(map, ids, rows) {
    const now = new Map();
    (rows || []).forEach((r) => { const o = now.get(r.message_id) || {}; o[r.user_id] = [...asList(o[r.user_id]), r.emoji]; now.set(r.message_id, o); });
    ids.forEach((id) => { if (now.has(id)) map.set(id, now.get(id)); else map.delete(id); });
  }
  function replyBar() {
    let bar = document.getElementById("cp-rbar");
    if (!S.replyTo) { bar?.remove(); return; }
    if (!bar) {
      bar = document.createElement("div"); bar.id = "cp-rbar"; bar.className = "cp-rbar";
      document.querySelector("#screen-dm .dm-bottom")?.prepend(bar);
    }
    bar.innerHTML = `<span>↩️</span><span class="t" dir="auto"><b>${esc(t("cp_replyTo", { name: nameOf(S.replyTo.sender) }))}</b> · ${esc(snip(S.replyTo))}</span><button type="button" aria-label="cancel">✕</button>`;
    bar.querySelector("button").onclick = () => { S.replyTo = null; replyBar(); };
    document.getElementById("dm-input")?.focus();
  }
  async function react(m, emoji) {
    const r = { ...(S.reacts.get(m.id) || {}) };
    let mine = asList(r[me.id]);
    let res;
    if (mine.includes(emoji)) {
      mine = mine.filter((e) => e !== emoji);
      res = await sb.from("message_reactions").delete().eq("message_id", m.id).eq("user_id", me.id).eq("emoji", emoji);
    } else {
      res = await sb.from("message_reactions").insert({ message_id: m.id, user_id: me.id, emoji });
      // an older database allows only one per person: change it instead
      if (res.error && res.error.code === "23505") { res = await sb.from("message_reactions").update({ emoji }).eq("message_id", m.id).eq("user_id", me.id); mine = []; }
      mine = [...mine, emoji];
    }
    if (res.error) return toast(t("error") + res.error.message);
    if (mine.length) r[me.id] = mine; else delete r[me.id];
    S.reacts.set(m.id, r); paintReacts(m.id);
    S.chan?.send({ type: "broadcast", event: "react", payload: { mid: m.id, user: me.id, list: mine, emoji: mine[mine.length - 1] || null } });
  }
  async function del(m) {
    if (!confirm(t("cp_delQ"))) return;
    const { error } = await sb.from("messages").delete().eq("id", m.id).eq("sender", me.id);
    if (error) return toast(t("error") + error.message);
    if (m.audio_path) sb.storage.from("voice-notes").remove([m.audio_path]).catch(() => {});
    const ph = typeof dmPhotoPath === "function" ? dmPhotoPath(m.body) : null;
    if (ph && ph.startsWith(me.id + "/")) sb.storage.from("dm-photos").remove([ph]).catch(() => {});
    removeMsg(m.id);
    S.chan?.send({ type: "broadcast", event: "del", payload: { mid: m.id } });
    toast(t("cp_deleted"));
  }
  function removeMsg(mid) {
    const div = document.querySelector(`#dm-list .dmsg[data-mid="${mid}"]`);
    if (div) { div.classList.add("gone"); setTimeout(() => div.remove(), 220); }
    S.byId.delete(Number(mid));
    if (typeof dmForget === "function") dmForget(mid);   // also out of the copy that opens the chat at once
  }
  function wireHeader() {
    const hd = document.querySelector("#screen-dm > .appbar"); if (!hd) return;
    let b = document.getElementById("dm-mute");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "dm-mute"; b.className = "icon-btn dm-mute"; hd.appendChild(b);
      b.addEventListener("click", () => {
        if (!S.other) return;
        if (muted.has(S.other)) { muted.delete(S.other); toast(t("cp_unmuted")); } else { muted.add(S.other); toast(t("cp_muted")); }
        saveMuted(); paintMute();
      });
    }
    paintMute();
  }
  function paintMute() { const b = document.getElementById("dm-mute"); if (b) { const m = S.other && muted.has(S.other); b.textContent = m ? "🔇" : "🔔"; b.title = m ? t("cp_unmute") : t("cp_mute"); b.setAttribute("aria-label", b.title); } dmFlags(); }

  // ✓✓ my messages turn blue as soon as they are read
  function listenRead() {
    if (readChan || !sb || !me) return;
    readChan = sb.channel("dmread-" + me.id)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages", filter: `sender=eq.${me.id}` }, (p) => {
        const m = p.new; if (!m) return;
        const old = S.byId.get(m.id); if (old) old.read_at = m.read_at;
        setTick(m.id, !!m.read_at);
      })
      .subscribe();
  }
  // 🟢 tell the server I'm here, about once a minute while the app is open
  let beat = 0;
  function heartbeat() {
    try { if (me && document.visibilityState === "visible") sb.rpc("touch_seen").then(() => {}, () => {}); } catch {}
  }
  function startBeat() {
    if (beat) return;
    beat = setInterval(() => { try { if (typeof me !== "undefined" && me) { heartbeat(); listenRead(); } } catch {} }, 60e3);
    setTimeout(() => { try { if (typeof me !== "undefined" && me) { heartbeat(); listenRead(); } } catch {} }, 4000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") heartbeat(); });
  }
  startBeat();

  window.ChatPlus = {
    isMuted: (id) => muted.has(id),
    // called by appendDm for every message bubble
    decorate(div, m, mine) {
      div.dataset.mid = m.id;
      S.byId.set(m.id, m);
      const b = div.querySelector(".b");
      if (b && m.reply_to) {
        const q = S.byId.get(m.reply_to);
        const rq = document.createElement("span"); rq.className = "rq";
        rq.innerHTML = q ? `<b dir="auto">${esc(nameOf(q.sender))}</b><span dir="auto">${esc(snip(q))}</span>` : "↩️ …";
        b.prepend(rq);
        rq.addEventListener("click", (e) => { e.stopPropagation(); document.querySelector(`#dm-list .dmsg[data-mid="${m.reply_to}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }); });
      }
      // hold a message (or right-click) for the menu — works for voice messages too
      let hold = 0;
      const start = () => { hold = setTimeout(() => { hold = 0; ChatPlus.menu(m); }, 480); };
      const stop = () => { if (hold) { clearTimeout(hold); hold = 0; } };
      div.addEventListener("touchstart", start, { passive: true });
      ["touchend", "touchmove", "touchcancel"].forEach((ev) => div.addEventListener(ev, stop, { passive: true }));
      div.addEventListener("contextmenu", (e) => { e.preventDefault(); ChatPlus.menu(m); });
      if (S.reacts.has(m.id)) paintReacts(m.id, div);
    },
    menu(m) {
      const myR = asList((S.reacts.get(m.id) || {})[me.id]);
      const mine = m.sender === me.id, [kind, words] = msgSnip(m), plain = !kind;   // (only words can be saved, not a photo or a card)
      openSheet(`<div class="muted small" dir="auto" style="margin-bottom:8px">${esc(words.slice(0, 300))}</div>
        <div class="cp-emo">${EMO.map((e) => `<button type="button" data-emo="${e}" class="${myR.includes(e) ? "on" : ""}">${e}</button>`).join("")}</div>
        <div class="menu" style="box-shadow:none">
          ${dmCanSend ? `<button type="button" id="cp-reply">${esc(t("cp_reply"))}</button>` : ""}
          ${m.body && window.Extras ? `<button type="button" id="cp-fwd">↪️ ${esc(uiLang === "ckb" ? "ناردن بۆ کەسێکی تر" : uiLang === "ar" ? "إعادة توجيه" : "Forward")}</button>` : ""}
          ${plain ? `<button type="button" id="cp-save">⭐ ${esc(t("saveWord"))}</button>` : ""}
          ${mine ? `<button type="button" id="cp-del" class="danger">${esc(t("cp_del"))}</button>` : ""}
          <button type="button" id="cp-close">${esc(t("close"))}</button></div>`);
      // tap several faces: the sheet stays open so you can add more than one
      document.querySelectorAll("#sheet [data-emo]").forEach((b) => b.addEventListener("click", async () => { b.classList.toggle("on"); await react(m, b.dataset.emo); }));
      document.getElementById("cp-reply")?.addEventListener("click", () => { closeSheet(); S.replyTo = m; replyBar(); });
      document.getElementById("cp-fwd")?.addEventListener("click", () => { closeSheet(); window.Extras?.forward(m); });
      document.getElementById("cp-save")?.addEventListener("click", () => { closeSheet(); saveWord(m.body); });
      document.getElementById("cp-del")?.addEventListener("click", () => { closeSheet(); del(m); });
      document.getElementById("cp-close")?.addEventListener("click", closeSheet);
    },
    // a chat opened (before its messages are drawn)
    open(otherId) {
      ChatPlus.close();
      if (!rxKept.has(otherId)) { rxKept.set(otherId, new Map()); if (rxKept.size > 30) rxKept.delete(rxKept.keys().next().value); }
      S.other = otherId; S.byId = new Map(); S.reacts = rxKept.get(otherId); S.replyTo = null; S.typingT = 0; S.seenAt = seenKept(otherId);
      // name + a small line under it (online / last seen / typing…)
      const who = document.getElementById("dm-who");
      const nm = who?.querySelector(":scope > span:last-child");
      if (who && nm && !who.querySelector(".dm-wn")) {
        const wn = document.createElement("div"); wn.className = "dm-wn";
        nm.replaceWith(wn); wn.appendChild(nm);
        const st = document.createElement("small"); st.className = "dm-st"; st.id = "dm-st"; wn.appendChild(st);
      }
      wireHeader();
      listenRead();
      const key = [me.id, otherId].sort().join(":");
      S.chan = sb.channel("dmx:" + key, { config: { broadcast: { self: false } } })
        .on("broadcast", { event: "typing" }, (p) => { if (p.payload?.user === S.other) { S.typingT = Date.now(); paintStatus(); setTimeout(paintStatus, 3600); } })
        .on("broadcast", { event: "react" }, (p) => {
          const { mid, user, emoji, list } = p.payload || {}; if (user !== S.other || !mid) return;
          const r = { ...(S.reacts.get(mid) || {}) };
          const l = Array.isArray(list) ? asList(list) : asList(emoji);
          if (l.length) r[user] = l; else delete r[user];
          S.reacts.set(mid, r); paintReacts(mid);
        })
        .on("broadcast", { event: "del" }, (p) => { const mid = Number(p.payload?.mid); if (mid && S.byId.get(mid)?.sender === S.other) removeMsg(mid); })
        .subscribe();
      paintStatus(); loadSeen();
      S.stTimer = setInterval(loadSeen, 30e3);
      const inp = document.getElementById("dm-input");
      if (inp && !inp._cpTyping) {
        inp._cpTyping = true;
        // 🎤 when the box is empty, ➤ when there is text
        const swap = inp._cpSwap = () => document.getElementById("dm-form")?.classList.toggle("has-text", !!inp.value.trim());
        inp.addEventListener("input", swap);
        document.getElementById("dm-form")?.addEventListener("submit", () => setTimeout(swap, 0));
        inp.addEventListener("input", () => {
          if (!S.chan || Date.now() - S.lastTyping < 2500 || !inp.value) return;
          S.lastTyping = Date.now();
          S.chan.send({ type: "broadcast", event: "typing", payload: { user: me.id } });
        });
      }
      inp?._cpSwap?.();   // (a half-written message of the chat before is gone: 🎤 again)
      replyBar();
    },
    // its messages are on the screen now: get the reactions
    async loaded(msgs) {
      const ids = (msgs || []).map((m) => m.id).slice(-300);
      if (!ids.length) return;
      const other = S.other;
      const { data, error } = await sb.from("message_reactions").select("message_id,user_id,emoji").in("message_id", ids);
      if (error || other !== S.other) return;
      const was = new Set(S.reacts.keys());
      takeReacts(S.reacts, ids, data);
      new Set([...was, ...S.reacts.keys()]).forEach((id) => paintReacts(id));
    },
    // the chat list was read: the reactions of its messages are got ready too, before any chat opens
    async seed(msgs) {
      const by = new Map(); (msgs || []).forEach((m) => { const o = m.sender === me.id ? m.receiver : m.sender; if (!by.has(o)) by.set(o, []); by.get(o).push(m.id); });
      const ids = [...by.values()].flat(); if (!ids.length) return;
      const { data, error } = await sb.from("message_reactions").select("message_id,user_id,emoji").in("message_id", ids); if (error) return;
      for (const [o, list] of [...by].slice(0, 30)) { if (o === S.other) continue; const map = rxKept.get(o) || new Map(); takeReacts(map, list, data); rxKept.set(o, map); }
    },
    close() {
      if (S.chan) { try { sb.removeChannel(S.chan); } catch {} S.chan = null; }
      clearInterval(S.stTimer); S.stTimer = 0; S.other = null; S.replyTo = null; replyBar();
    },
    // ↩️ reply to this message (used by swipe-to-reply in extras.js)
    reply(m) { if (!m) return; S.replyTo = m; replyBar(); },
    // what to add to a message I send now (the reply), then the reply bar goes away
    sendExtra() {
      if (!S.replyTo) return {};
      const r = { reply_to: S.replyTo.id }; S.replyTo = null; replyBar(); return r;
    },
    // ⚙️ Settings → 🟢 show when I'm online
    async wireHide() {
      const btn = document.getElementById("me-hide"), st = document.getElementById("me-hide-st");
      if (!btn || !st) return;
      let hide = false;
      const show = () => { st.textContent = hide ? t("cp_hideOff") : t("cp_hideOn"); };
      try { const { data, error } = await sb.rpc("my_hide_online"); if (!error) hide = data === true; } catch {}
      show();
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        const { data, error } = await sb.rpc("set_hide_online", { p_hide: !hide });
        btn.disabled = false;
        // 👻 hiding is Premium now (update-53): point to Premium in 📞 random call
        if (error && /premium_only/.test(error.message || "")) return toast(uiLang === "ckb" ? "👻 شاردنەوەی ئۆنلاین بوون لەگەڵ 📞 پەیوەندیی بێ سنوورە (لە 🛒 فرۆشگا)" : uiLang === "ar" ? "👻 إخفاء الاتصال يأتي مع 📞 المكالمات بلا حدود" : "👻 Hiding that you're online comes with 📞 Calls without a limit (in the 🛒 shop)");
        if (error) return toast(t("error") + error.message);
        hide = data === true; show();
      });
    },
  };
  saveMuted();
})();
