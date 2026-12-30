/* =====================================================================
   📢 Rooms: the wide pictures at the top (advertising). They move by themselves, a swipe moves them too,
   the dots show which one is seen, a tap opens what the picture is about.
   - The owner puts the pictures in admin-ads.html (table room_ads, update-83). They are kept on the phone,
     so they are there at once the next time.
   - As long as there is none, three pictures of our own are shown (frames, a room, a call).
   Uses globals: t, esc, sb, me, profile, Keep, CONFIG, SAFE_URL_CHARS, uiLang, currentTab, avHtml, srvNow, liveAlive, openRoomLink, openProfilePage, openPostById
   ===================================================================== */
(() => {
  const W = {
    en: { ra_f: "Your photo, framed in gold", ra_fs: "Lion, phoenix, eagle and more", ra_r: "Open a room of your own", ra_rs: "In Dubai, Paris or Erbil", ra_c: "Talk to someone new", ra_cs: "Learn a language by talking" },
    ckb: { ra_f: "وێنەکەت لەناو زێڕدا", ra_fs: "شێر، قەقنەس، هەڵۆ و زیاتر", ra_r: "ژووری خۆت بکەرەوە", ra_rs: "لە دوبەی، پاریس یان هەولێر", ra_c: "قسە لەگەڵ کەسێکی نوێ بکە", ra_cs: "بە قسەکردن فێری زمان ببە" },
    ar: { ra_f: "صورتك في إطار من ذهب", ra_fs: "أسد وعنقاء ونسر والمزيد", ra_r: "افتح غرفتك الخاصة", ra_rs: "في دبي أو باريس أو أربيل", ra_c: "تحدّث مع شخص جديد", ra_cs: "تعلّم اللغة بالكلام" },
    tr: { ra_f: "Fotoğrafın altın çerçevede", ra_fs: "Aslan, anka kuşu, kartal ve dahası", ra_r: "Kendi odanı aç", ra_rs: "Dubai'de, Paris'te ya da Erbil'de", ra_c: "Yeni biriyle konuş", ra_cs: "Dili konuşarak öğren" },
    fa: { ra_f: "عکس تو در قاب طلایی", ra_fs: "شیر، ققنوس، عقاب و بیشتر", ra_r: "اتاق خودت را باز کن", ra_rs: "در دبی، پاریس یا اربیل", ra_c: "با یک نفر جدید حرف بزن", ra_cs: "زبان را با حرف زدن یاد بگیر" },
    de: { ra_f: "Dein Foto in Gold gerahmt", ra_fs: "Löwe, Phönix, Adler und mehr", ra_r: "Öffne deinen eigenen Raum", ra_rs: "In Dubai, Paris oder Erbil", ra_c: "Sprich mit jemand Neuem", ra_cs: "Lerne eine Sprache beim Reden" },
    fr: { ra_f: "Ta photo dans un cadre en or", ra_fs: "Lion, phénix, aigle et plus", ra_r: "Ouvre ton propre salon", ra_rs: "À Dubaï, Paris ou Erbil", ra_c: "Parle à quelqu'un de nouveau", ra_cs: "Apprends une langue en parlant" },
    es: { ra_f: "Tu foto en un marco de oro", ra_fs: "León, fénix, águila y más", ra_r: "Abre tu propia sala", ra_rs: "En Dubái, París o Erbil", ra_c: "Habla con alguien nuevo", ra_cs: "Aprende un idioma hablando" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .ra{margin:0 0 4px}
  .ra-t{display:flex;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;aspect-ratio:2/1;width:100%;max-height:300px;border-radius:20px;background:#17110a}
  .ra-t::-webkit-scrollbar{display:none}
  .ra-s{flex:0 0 100%;min-width:0;height:100%;scroll-snap-align:start;scroll-snap-stop:always;position:relative;overflow:hidden;border:0;padding:0;background:none;color:#fff;font:inherit;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:filter .2s}
  .ra-s.flat{cursor:default}
  .ra-s.wait{filter:brightness(.7)}
  .ra-s:focus-visible{outline:3px solid #f5c95a;outline-offset:-3px}
  .ra-s>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
  .ra-s.own::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(8,5,2,.88),rgba(8,5,2,.55) 38%,rgba(8,5,2,.04) 78%)}
  .ra-s .tx{position:absolute;z-index:1;inset-inline:18px;bottom:16px;display:block;text-shadow:0 1px 10px rgba(0,0,0,.65)}
  .ra-s .tx b{display:block;font-size:1.28rem;font-weight:900;line-height:1.35;color:#ffe6a6}
  .ra-s .tx span{display:block;font-size:.9rem;font-weight:600;color:#fff}
  .ra-s.gold{background:radial-gradient(75% 110% at 78% 40%,#7a5012 0%,#3a2408 48%,#160d04 100%)}
  html[dir="rtl"] .ra-s.gold{background:radial-gradient(75% 110% at 22% 40%,#7a5012 0%,#3a2408 48%,#160d04 100%)}
  .ra-s.gold::after{content:none}
  .ra-s.gold .tx{inset-inline-end:46%}
  .ra-s .fr{position:absolute;top:50%;inset-inline-end:3%;height:92%;aspect-ratio:1;transform:translateY(-50%)}
  .ra-s .fr>img{position:absolute;inset:0;width:100%;height:100%;z-index:1}
  .ra-s .fr .av{position:absolute;left:50%;top:50%;width:54%;height:54%;transform:translate(-50%,-48%);font-size:2rem;box-shadow:none;border:0}
  .ra-d{display:flex;justify-content:center;gap:6px;height:6px;margin:10px 0 0}
  .ra-d i{width:6px;height:6px;border-radius:3px;background:var(--ink);opacity:.22;transition:width .25s,opacity .25s,background .25s}
  .ra-d i.on{width:20px;opacity:1;background:linear-gradient(90deg,#f5d27a,#c8963a)}
  @media (prefers-reduced-motion:reduce){.ra-d i{transition:none}}`;
  document.head.appendChild(css);

  const PICS = CONFIG.SUPABASE_URL + "/storage/v1/object/public/gift-images/ad-";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  // our own three, until the owner puts pictures of theirs
  const own = () => [
    { id: "f", kind: "shop", target: "frames", cls: "own gold", html: `<span class="fr">${avHtml(profile?.name, profile?.avatar_url, "xl")}<img src="frame-pics/xlion.webp" alt=""></span>`, a: "ra_f", b: "ra_fs" },
    { id: "r", kind: "create", cls: "own", html: `<img src="room-pics/c_dubai.webp" alt="" style="object-position:50% 43%">`, a: "ra_r", b: "ra_rs" },
    { id: "c", kind: "call", cls: "own", html: `<img src="room-pics/g_lake.webp" alt="" style="object-position:50% 45%">`, a: "ra_c", b: "ra_cs" },
  ];

  let el = null, rows = null, shown = [], sig = "", at = 0, moved = 0, asked = 0, settle = 0;
  const good = (a) => typeof a?.image_url === "string" && a.image_url.startsWith(PICS) && SAFE_URL_CHARS.test(a.image_url) &&
    (!a.starts_at || new Date(a.starts_at) <= srvNow()) && (!a.ends_at || new Date(a.ends_at) > srvNow());

  /* ---------- moving ---------- */
  const track = () => el.firstElementChild;
  const side = () => (getComputedStyle(track()).direction === "rtl" ? -1 : 1);
  const to = (i, soft) => track().scrollTo({ left: side() * i * track().clientWidth, behavior: soft ? "smooth" : "instant" });
  function see() {
    const w = track().clientWidth; if (!w) return;
    const i = Math.round(Math.abs(track().scrollLeft) / w), n = shown.length;
    at = i % n;
    [...el.lastElementChild.children].forEach((d, k) => d.classList.toggle("on", k === at));
    // the last one is a copy of the first: when it stands still, the real first one takes its place (so it goes round without end)
    clearTimeout(settle); if (i >= n) settle = setTimeout(() => { if (Math.abs(track().scrollLeft) > (n - 0.02) * w) to(0); }, 120);
  }
  setInterval(() => {
    if (!el?.isConnected || document.hidden || currentTab !== "rooms" || !el.offsetParent) return;
    if (Date.now() - asked > 5 * 60e3) load();
    if (shown.length < 2 || calm.matches || Date.now() - moved < 4500 || el.getBoundingClientRect().bottom < 60) return;
    to(at + 1, true);
  }, 5000);

  /* ---------- a tap ---------- */
  async function go(a, b) {
    const id = String(a.target || "");
    if (a.kind === "shop") return window.Shop?.open(id);
    if (a.kind === "call") return openRandomCall();
    if (a.kind === "create") return document.getElementById("new-room-btn").click();
    if (a.kind === "web") { if (/^https:\/\//i.test(id)) window.open(id, "_blank", "noopener"); return; }
    if (!/^\d+$/.test(id)) return;
    b.classList.add("wait");
    try {
      if (a.kind === "post") return await openPostById(Number(id));
      if (a.kind !== "profile" && a.kind !== "live") return;
      const { data: who } = await sb.rpc("user_by_public_id", { p_id: Number(id) }); if (!who) return;
      if (a.kind === "live") {   // the person's live when it is on now, else their profile
        const { data } = await sb.from("rooms").select("id,is_live,last_seen,starts_at").eq("host_id", who).eq("is_live", true).order("created_at", { ascending: false }).limit(3);
        const r = (data || []).find((x) => liveAlive(x) && (!x.starts_at || new Date(x.starts_at) <= srvNow()));
        if (r) return await openRoomLink(r.id);
      }
      openProfilePage(who);
    } catch {} finally { b.classList.remove("wait"); }
  }

  /* ---------- drawing ---------- */
  function paint() {
    if (!el) return;
    const mine = (rows || []).filter(good), list = mine.length ? mine : own();
    const s = JSON.stringify([uiLang, mine, mine.length ? 0 : [profile?.name, profile?.avatar_url]]);
    if (s === sig) return;
    sig = s; shown = list; at = 0;
    const one = (a, i, copy) => {
      const words = a.a ? `${t(a.a)}. ${t(a.b)}` : a.title || "";
      return `<button type="button" class="ra-s ${a.cls || ""}${a.kind === "none" ? " flat" : ""}" data-i="${i}" aria-label="${esc(words)}"${copy ? ' aria-hidden="true" tabindex="-1"' : ""}>${a.html || `<img src="${esc(a.image_url)}" alt="" decoding="async" draggable="false">`}${a.a ? `<span class="tx" dir="auto"><b>${esc(t(a.a))}</b><span>${esc(t(a.b))}</span></span>` : ""}</button>`;
    };
    el.innerHTML = `<div class="ra-t">${list.map((a, i) => one(a, i)).join("")}${list.length > 1 ? one(list[0], 0, true) : ""}</div><div class="ra-d" aria-hidden="true"${list.length > 1 ? "" : " hidden"}>${list.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`;
    const tr = track(), touch = () => { moved = Date.now(); };
    tr.addEventListener("scroll", see, { passive: true });
    for (const ev of ["pointerdown", "touchstart", "touchmove", "touchend", "wheel"]) tr.addEventListener(ev, touch, { passive: true });   // a finger on it: it waits
    tr.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) go(shown[b.dataset.i], b); });
    // a picture that can't be loaded (removed, no internet) is taken out, not shown as an empty box
    tr.querySelectorAll(":scope > .ra-s:not(.own) > img").forEach((im) => im.addEventListener("error", () => { const u = im.getAttribute("src"); if (rows?.some((r) => r.image_url === u)) { rows = rows.filter((r) => r.image_url !== u); paint(); } }));
  }
  async function load() {
    if (!sb || !me) return;
    asked = Date.now();
    try {
      const { data, error } = await sb.from("room_ads").select("id,title,image_url,kind,target,starts_at,ends_at").eq("active", true).order("pos").order("id").limit(12);
      if (error) return;   // update-83 isn't there yet, or no internet: what is shown stays
      rows = data || []; Keep.set("ads", rows); paint();
    } catch {}
  }
  // renderRoomsTab() draws the page again (another language of rooms …): the same pictures go back in, at the place where they were
  function mount(box) {
    const before = box.querySelector(".home-hello, .hero"); if (!before) return;
    if (!el) { el = document.createElement("section"); el.className = "ra"; }
    rows ??= Keep.get("ads", 60);
    before.after(el); paint(); if (at) to(at);
    if (Date.now() - asked > 60e3) load();
  }
  window.RoomAds = { mount };
})();
