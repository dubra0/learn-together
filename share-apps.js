/* =====================================================================
   📤 Share: one row of the phone's own apps. Four are seen, a swipe shows the others.
   - Android app: every app on this phone that takes a text, with its real picture (a small part of the app
     itself, "ShareApps", made in codemagic.yaml).
   - iPhone app: an iPhone does not give a list of its apps, it only answers "is this one here?"
     (AppLauncher + LSApplicationQueriesSchemes in codemagic.yaml). The ones that are not here are not shown.
   - website: a web page can't ask at all, so the best known ones, and "More" opens the phone's own list.
   The marks of the apps are from Simple Icons (CC0).
   Uses globals: t, esc, toast, openSheet, closeSheet, I18N
   ===================================================================== */
(() => {
  const W = {
    en: { sa_more: "More", sa_mail: "Email", sa_sms: "Message", sa_none: "This app isn't on this phone" },
    ckb: { sa_more: "زیاتر", sa_mail: "ئیمەیڵ", sa_sms: "نامە", sa_none: "ئەم ئەپە لەسەر ئەم مۆبایلە نییە" },
    ar: { sa_more: "المزيد", sa_mail: "البريد", sa_sms: "رسالة", sa_none: "هذا التطبيق غير موجود على هذا الهاتف" },
    tr: { sa_more: "Daha fazla", sa_mail: "E-posta", sa_sms: "Mesaj", sa_none: "Bu uygulama bu telefonda yok" },
    fa: { sa_more: "بیشتر", sa_mail: "ایمیل", sa_sms: "پیامک", sa_none: "این برنامه روی این گوشی نیست" },
    de: { sa_more: "Mehr", sa_mail: "E-Mail", sa_sms: "Nachricht", sa_none: "Diese App ist nicht auf diesem Handy" },
    fr: { sa_more: "Plus", sa_mail: "E-mail", sa_sms: "Message", sa_none: "Cette app n'est pas sur ce téléphone" },
    es: { sa_more: "Más", sa_mail: "Correo", sa_sms: "Mensaje", sa_none: "Esta app no está en este teléfono" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .sa{display:flex;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;min-height:86px;margin:6px 0 0;padding:14px 0 2px;border-top:1px solid rgba(232,180,74,.22)}
  .sa::-webkit-scrollbar{display:none}
  .sa>*{flex:0 0 25%;min-width:0;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0 3px;border:0;background:none;color:var(--ink);font:inherit;font-size:.76rem;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .sa .i{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;overflow:hidden;transition:transform .15s}
  .sa>*:active .i{transform:scale(.9)}
  .sa .i svg{width:29px;height:29px;display:block}.sa .i.full svg{width:100%;height:100%}
  .sa .i img{width:100%;height:100%;object-fit:contain;display:block}
  .sa .i.pic{border-radius:0;overflow:visible}
  .sa .n{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .sa-dots{display:flex;justify-content:center;gap:6px;height:6px;margin:10px 0 4px}
  .sa-dots i{width:6px;height:6px;border-radius:3px;background:currentColor;opacity:.22;transition:width .2s,opacity .2s,background .2s}
  .sa-dots i.on{width:16px;opacity:1;background:#e9c36a}`;
  document.head.appendChild(css);

  const C = window.Capacitor;
  const P = (() => { try { return C?.isNativePlatform?.() ? C.getPlatform() : "web"; } catch { return "web"; } })();
  const phone = P !== "web" || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const E = encodeURIComponent;
  const M = {
    whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
    telegram: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
    messenger: "M.001 11.639C.001 4.949 5.241 0 12.001 0S24 4.95 24 11.639c0 6.689-5.24 11.638-12 11.638-1.21 0-2.38-.16-3.47-.46a.96.96 0 00-.64.05l-2.39 1.05a.96.96 0 01-1.35-.85l-.07-2.14a.97.97 0 00-.32-.68A11.39 11.389 0 01.002 11.64zm8.32-2.19l-3.52 5.6c-.35.53.32 1.139.82.75l3.79-2.87c.26-.2.6-.2.87 0l2.8 2.1c.84.63 2.04.4 2.6-.48l3.52-5.6c.35-.53-.32-1.13-.82-.75l-3.79 2.87c-.25.2-.6.2-.86 0l-2.8-2.1a1.8 1.8 0 00-2.61.48z",
    facebook: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
    instagram: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
    viber: "M11.4 0C9.473.028 5.333.344 3.02 2.467 1.302 4.187.696 6.7.633 9.817.57 12.933.488 18.776 6.12 20.36h.003l-.004 2.416s-.037.977.61 1.177c.777.242 1.234-.5 1.98-1.302.407-.44.972-1.084 1.397-1.58 3.85.326 6.812-.416 7.15-.525.776-.252 5.176-.816 5.892-6.657.74-6.02-.36-9.83-2.34-11.546-.596-.55-3.006-2.3-8.375-2.323 0 0-.395-.025-1.037-.017zm.058 1.693c.545-.004.88.017.88.017 4.542.02 6.717 1.388 7.222 1.846 1.675 1.435 2.53 4.868 1.906 9.897v.002c-.604 4.878-4.174 5.184-4.832 5.395-.28.09-2.882.737-6.153.524 0 0-2.436 2.94-3.197 3.704-.12.12-.26.167-.352.144-.13-.033-.166-.188-.165-.414l.02-4.018c-4.762-1.32-4.485-6.292-4.43-8.895.054-2.604.543-4.738 1.996-6.173 1.96-1.773 5.474-2.018 7.11-2.03zm.38 2.602c-.167 0-.303.135-.304.302 0 .167.133.303.3.305 1.624.01 2.946.537 4.028 1.592 1.073 1.046 1.62 2.468 1.633 4.334.002.167.14.3.307.3.166-.002.3-.138.3-.304-.014-1.984-.618-3.596-1.816-4.764-1.19-1.16-2.692-1.753-4.447-1.765zm-3.96.695c-.19-.032-.4.005-.616.117l-.01.002c-.43.247-.816.562-1.146.932-.002.004-.006.004-.008.008-.267.323-.42.638-.46.948-.008.046-.01.093-.007.14 0 .136.022.27.065.4l.013.01c.135.48.473 1.276 1.205 2.604.42.768.903 1.5 1.446 2.186.27.344.56.673.87.984l.132.132c.31.308.64.6.984.87.686.543 1.418 1.027 2.186 1.447 1.328.733 2.126 1.07 2.604 1.206l.01.014c.13.042.265.064.402.063.046.002.092 0 .138-.008.31-.036.627-.19.948-.46.004 0 .003-.002.008-.005.37-.33.683-.72.93-1.148l.003-.01c.225-.432.15-.842-.18-1.12-.004 0-.698-.58-1.037-.83-.36-.255-.73-.492-1.113-.71-.51-.285-1.032-.106-1.248.174l-.447.564c-.23.283-.657.246-.657.246-3.12-.796-3.955-3.955-3.955-3.955s-.037-.426.248-.656l.563-.448c.277-.215.456-.737.17-1.248-.217-.383-.454-.756-.71-1.115-.25-.34-.826-1.033-.83-1.035-.137-.165-.31-.265-.502-.297zm4.49.88c-.158.002-.29.124-.3.282-.01.167.115.312.282.324 1.16.085 2.017.466 2.645 1.15.63.688.93 1.524.906 2.57-.002.168.13.306.3.31.166.003.305-.13.31-.297.025-1.175-.334-2.193-1.067-2.994-.74-.81-1.777-1.253-3.05-1.346h-.024zm.463 1.63c-.16.002-.29.127-.3.287-.008.167.12.31.288.32.523.028.875.175 1.113.422.24.245.388.62.416 1.164.01.167.15.295.318.287.167-.008.295-.15.287-.317-.03-.644-.215-1.178-.58-1.557-.367-.378-.893-.574-1.52-.607h-.018z",
    snapchat: "M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z",
    x: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
    sms: "M12 2.500C6.200 2.500 1.500 6.300 1.500 11c0 2.700 1.600 5.100 4 6.700-.1 1.200-.6 2.400-1.500 3.400-.2.300 0 .700.400.700 2 0 3.900-.8 5.300-2.100.7.100 1.500.200 2.300.200 5.800 0 10.500-3.900 10.500-8.900S17.800 2.500 12 2.500Z",
    mail: "M3.500 4.500h17c.9 0 1.700.6 1.900 1.500L12 13 1.600 6c.2-.9 1-1.500 1.900-1.500ZM1.500 8.300v9.200c0 1.100.9 2 2 2h17c1.100 0 2-.9 2-2V8.300L12.600 15c-.4.200-.8.200-1.200 0L1.500 8.300Z",
    more: "M5 9.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Zm7 0a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Zm7 0a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600Z",
  };
  /* k: its mark · bg / fg: its colours · full: the mark is itself the whole circle · q: what an iPhone is asked for
     web(s): the address on the website · app(s): the address inside the iPhone app (where it is another one) · p: only on a phone
     s = { text, url, all: text and link together } */
  const APPS = [
    { k: "whatsapp", n: "WhatsApp", bg: "#25d366", q: "whatsapp", web: (s) => `https://wa.me/?text=${E(s.all)}`, app: (s) => `whatsapp://send?text=${E(s.all)}` },
    { k: "telegram", n: "Telegram", bg: "#fff", fg: "#26a5e4", full: 1, q: "tg", web: (s) => `https://t.me/share/url?url=${E(s.url)}&text=${E(s.text)}`, app: (s) => `tg://msg_url?url=${E(s.url)}&text=${E(s.text)}` },
    { k: "messenger", n: "Messenger", bg: "linear-gradient(160deg,#00b2ff,#006aff)", q: "fb-messenger", p: 1, web: (s) => `fb-messenger://share/?link=${E(s.url)}` },
    { k: "instagram", n: "Instagram", bg: "linear-gradient(45deg,#f9ce34,#ee2a7b 50%,#6228d7)", q: "instagram", app: (s) => `instagram://sharesheet?text=${E(s.all)}` },
    { k: "snapchat", n: "Snapchat", bg: "#fffc00", fg: "#111", q: "snapchat", web: (s) => `https://www.snapchat.com/share?link=${E(s.url)}` },
    { k: "facebook", n: "Facebook", bg: "#fff", fg: "#0866ff", full: 1, q: "fb", web: (s) => `https://www.facebook.com/sharer/sharer.php?u=${E(s.url)}` },
    { k: "viber", n: "Viber", bg: "#7360f2", q: "viber", p: 1, web: (s) => `viber://forward?text=${E(s.all)}` },
    { k: "x", n: "X", bg: "#000", q: "twitter", web: (s) => `https://x.com/intent/post?text=${E(s.text)}&url=${E(s.url)}` },
    { k: "sms", w: "sa_sms", bg: "linear-gradient(180deg,#5ff36f,#0bbd2a)", p: 1, web: (s) => `sms:?&body=${E(s.all)}` },
    { k: "mail", w: "sa_mail", bg: "linear-gradient(180deg,#3fb4ff,#1a6ef5)", web: (s) => `mailto:?subject=${E("Learn Together")}&body=${E(s.all)}` },
  ];
  const mark = (a) => `<span class="i${a.full ? " full" : ""}" style="background:${a.bg};color:${a.fg || "#fff"}${a.k === "x" ? ";box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)" : ""}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${M[a.k]}"/></svg></span>`;

  /* ---------- which apps are on this phone (asked once, before it is needed) ---------- */
  // the ones people send things with come first, then the rest in the phone's own order
  const FIRST = ["com.whatsapp", "org.telegram.messenger", "com.facebook.orca", "com.instagram.android", "com.snapchat.android", "com.viber.voip", "com.facebook.katana", "com.zhiliaoapp.musically", "com.ss.android.ugc.trill", "com.whatsapp.w4b", "com.imo.android.imoim", "com.twitter.android", "com.discord", "com.google.android.apps.messaging", "com.samsung.android.messaging", "com.google.android.gm"];
  let asked = null;
  function ask() {
    if (P === "android" && C.Plugins?.ShareApps) return (asked ||= C.Plugins.ShareApps.list().then((r) => {
      const at = (a) => { const i = FIRST.indexOf(a.pkg); return i < 0 ? 99 : i; };
      return (r.apps || []).map((a, i) => ({ ...a, i })).sort((a, b) => at(a) - at(b) || a.i - b.i);
    }).catch(() => { asked = null; return null; }));
    if (P === "ios" && C.Plugins?.AppLauncher) return (asked ||= Promise.all(APPS.map((a) => !a.q || C.Plugins.AppLauncher.canOpenUrl({ url: a.q + "://" }).then((r) => !!r.value, () => false))).then((on) => APPS.filter((_, i) => on[i])));
    return null;
  }
  if (P !== "web") setTimeout(ask, 5000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && asked) { asked = null; setTimeout(ask, 1500); } });   // (a new app may have been put on the phone meanwhile)

  /* ---------- the row ---------- */
  async function row(box, text, url) {
    const s = { text, url, all: text ? `${text}\n${url}` : url };   // (a post or a person goes without words: only its card)
    box.className = "sa";
    const list = await ask(); if (!box.isConnected) return;
    const real = P === "android" && Array.isArray(list) && list.length;   // the phone's own list
    const apps = real ? list : (list || APPS.filter((a) => a.web && (phone || !a.p)));
    box.innerHTML = apps.map((a, i) => real
      ? `<button type="button" data-i="${i}"><span class="i pic"><img src="${/^data:image\/png;base64,[\w+/=]+$/.test(a.icon) ? a.icon : ""}" alt=""></span><span class="n" dir="auto">${esc(a.name)}</span></button>`
      : `<a href="${esc((P === "ios" && a.app || a.web || a.app)(s))}" data-i="${i}"${/^https:/.test(a.web?.(s) || "") ? ` target="_blank" rel="noopener"` : ""}>${mark(a)}<span class="n" dir="auto">${esc(a.w ? t(a.w) : a.n)}</span></a>`).join("") +
      (!real && navigator.share ? `<button type="button" data-more>${mark({ k: "more", bg: "linear-gradient(160deg,#f5d27a,#c8963a)", fg: "#2a1a00" })}<span class="n">${esc(t("sa_more"))}</span></button>` : "");
    const gone = () => setTimeout(() => { if (box.isConnected) closeSheet(); }, 500), none = () => toast(t("sa_none"));
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-i],[data-more]"); if (!b) return;
      if (b.hasAttribute("data-more")) { try { await navigator.share(text ? { title: "Learn Together", text, url } : { url }); gone(); } catch {} return; }
      const a = apps[b.dataset.i];
      if (real) { try { await C.Plugins.ShareApps.send({ pkg: a.pkg, text: s.all }); gone(); } catch { none(); } return; }
      if (P !== "web") {   // inside the app: the phone opens the other app, our page stays where it is
        e.preventDefault(); const to = b.getAttribute("href");
        if (C.Plugins?.AppLauncher) { try { const r = await C.Plugins.AppLauncher.openUrl({ url: to }); if (r?.completed === false) none(); else gone(); } catch { none(); } } else { location.href = to; gone(); }
        return;
      }
      if (/^(fb-messenger|viber):/.test(b.getAttribute("href"))) setTimeout(() => { if (!document.hidden && document.hasFocus()) none(); }, 2200);   // nothing opened
      else gone();
    });
    // small dots: how many pages of four there are, and which one is seen
    const pages = Math.ceil(box.children.length / 4), dots = document.createElement("div"); if (pages < 2) return;
    dots.className = "sa-dots"; dots.innerHTML = "<i></i>".repeat(pages); box.after(dots);
    const see = () => { const far = box.scrollWidth - box.clientWidth, k = far > 0 ? Math.round(Math.abs(box.scrollLeft) / far * (pages - 1)) : 0; [...dots.children].forEach((d, i) => d.classList.toggle("on", i === k)); };
    box.addEventListener("scroll", see, { passive: true }); see();
  }
  // only the row, in a sheet of its own (a room or a profile, in the Android app: its web view has no share menu)
  function sheet(text, url) { openSheet(`<h1>${esc(t("share"))}</h1><div id="sa-box"></div>`); row(document.getElementById("sa-box"), text, url); }

  window.ShareApps = { row, sheet, needed: P === "android" && !navigator.share };
})();
