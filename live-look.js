/* 🎙️ The new look of a live room
   - top: host photo · room name · Lv · ID · ＋follow · share · ⏻
   - under it: 🏆 coins gifted in this live (tap → top gifters) · photos of the people here + 👤 count (tap → list)
   - seats in rows of 5, the note board, chat
   - bottom: 🔊 sound · 💬 write · (🎙️ / ✋) · 🎁 · ⌘ more tools
   - ⏻ → "Minimize" (keep listening while you use the app; a bubble brings you back) or "Exit"
   - 💬 comments: Lv on every name, gold rows for 💎 VIP / nice IDs, gift lines */
(() => {
  const W = {
    en: { ll_min: "Minimize", ll_exit: "Exit", ll_tools: "More", ll_back: "Back to the live", ll_soundOff: "🔈 Room sound off", ll_soundOn: "🔊 Room sound on",
      ll_inLive: "You're in a live — exit it first", stageFull: "The stage is full (10 seats)." },
    ckb: { ll_min: "بچووککردنەوە", ll_exit: "دەرچوون", ll_tools: "زیاتر", ll_back: "گەڕانەوە بۆ لایڤ", ll_soundOff: "🔈 دەنگی ژوورەکە کوژایەوە", ll_soundOn: "🔊 دەنگی ژوورەکە هەڵکرا",
      ll_inLive: "تۆ لە لایڤێکدایت — سەرەتا لێی دەربچۆ", stageFull: "شانۆکە پڕە (١٠ کورسی)." },
    ar: { ll_min: "تصغير", ll_exit: "خروج", ll_tools: "المزيد", ll_back: "العودة إلى البث", ll_soundOff: "🔈 صوت الغرفة مغلق", ll_soundOn: "🔊 صوت الغرفة مفتوح",
      ll_inLive: "أنت في بث — اخرج منه أولاً", stageFull: "المنصة ممتلئة (10 مقاعد)." },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  /* a dark, golden room (a background the host picks still wins) */
  #screen-room.stage-screen{background:
    radial-gradient(120% 60% at 110% 20%,rgba(212,160,60,.20),transparent 55%),
    radial-gradient(90% 50% at -20% 75%,rgba(212,160,60,.14),transparent 60%),
    linear-gradient(160deg,#0b0b0e 0%,#121218 45%,#08080a 100%)}
  #screen-room.stage-screen{isolation:isolate}
  #screen-room.stage-screen::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.55;z-index:-1;
    background:
      radial-gradient(140% 90% at 120% 10%,transparent 58%,rgba(232,186,90,.55) 58.3%,transparent 58.9%),
      radial-gradient(150% 100% at -30% 95%,transparent 60%,rgba(232,186,90,.45) 60.3%,transparent 60.8%),
      radial-gradient(120% 80% at 130% 70%,transparent 62%,rgba(255,215,140,.35) 62.2%,transparent 62.6%)}
  #screen-room.video-mode::before,#screen-room.rl-on::before{display:none}

  /* top bar */
  #screen-room .stage-head{gap:8px}
  #screen-room .stage-head #room-back{display:none}
  .ll-card{flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:5px 6px 5px 5px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  .ll-card .ll-av .av{width:44px;height:44px;border-radius:12px;font-size:1rem}
  .ll-card .s-title .t{font-size:.98rem}
  .ll-card .s-sub .tg{background:rgba(255,255,255,.14)}
  .ll-card .s-sub .tg.ll-lv{background:none;padding:0;line-height:0}
  .ll-card .s-sub .tg.ll-id{background:none;padding:0;font-weight:800;opacity:.9}
  .ll-card .s-sub .tg.live{display:none}
  #screen-room .s-follow{border-radius:12px;padding:0;width:44px;height:38px;display:grid;place-items:center;font-size:0;background:#3b82f6;color:#fff;flex:0 0 auto}
  #screen-room .s-follow::before{content:"";width:22px;height:22px;background:currentColor;
    -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M15 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-9 0V9H4v3H1v2h3v3h2v-3h3v-2zm9 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z'/%3E%3C/svg%3E") center/contain no-repeat;
            mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M15 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-9 0V9H4v3H1v2h3v3h2v-3h3v-2zm9 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z'/%3E%3C/svg%3E") center/contain no-repeat}
  #screen-room .s-follow.on{background:rgba(255,255,255,.16)}
  #screen-room .s-follow.on::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z'/%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z'/%3E%3C/svg%3E")}
  #screen-room .stage-head .s-btn{background:none}
  #screen-room .stage-head .s-btn svg{width:24px;height:24px}
  #screen-room #room-eye{display:none}

  /* 🏆 + people row */
  #screen-room.video-mode > .ll-row{position:relative;z-index:3}   /* above the cameras (the number of people was behind them) */
  .ll-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 12px 6px}
  .ll-trophy{display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;color:#ffd77a;font:inherit;font-weight:900;font-size:.9rem;
    padding:6px 22px 6px 12px;background:linear-gradient(90deg,rgba(90,70,40,.9),rgba(60,50,35,.55));clip-path:polygon(0 0,100% 0,88% 50%,100% 100%,0 100%);font-variant-numeric:tabular-nums}
  .ll-trophy .i{font-size:1.15rem}
  .ll-ppl{display:flex;align-items:center;gap:6px;border:0;background:none;cursor:pointer;color:#fff;font:inherit;padding:0}
  .ll-ppl .stk{display:flex}.ll-ppl .stk .av{width:28px;height:28px;font-size:.7rem;border:2px solid #15151a}.ll-ppl .stk .av+.av{margin-inline-start:-10px}
  .ll-ppl .n{background:rgba(255,255,255,.9);color:#111;border-radius:999px;padding:3px 10px;font-weight:900;font-size:.82rem;font-variant-numeric:tabular-nums}
  #screen-room #top-gifters{display:none}

  /* seats: rows of 5 */
  #screen-room .seats{grid-template-columns:repeat(5,1fr);gap:14px 4px}
  #screen-room .seat .ring2{width:60px;height:60px;padding:2px}
  #screen-room .seat .ring2 .av{width:56px;height:56px;font-size:1.15rem}
  #screen-room .seat.empty .ring2{width:60px;height:60px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,215,140,.25)}
  #screen-room .seat .nm{font-size:.74rem;max-width:66px;font-weight:700}
  #screen-room .seat .flag-b,#screen-room .seat .muted-ic{width:18px;height:18px;font-size:.6rem}
  #screen-room #audience{display:none}
  #screen-room #room-board{background:rgba(20,20,24,.72);border:1px solid rgba(255,255,255,.14);border-radius:14px}

  /* bottom bar */
  #screen-room .s-bottom{background:linear-gradient(180deg,transparent,rgba(0,0,0,.55) 35%)}
  #screen-room .s-form{flex-wrap:wrap}
  #screen-room .s-form input,#screen-room .s-form .send{display:none}
  #screen-room.ll-typing .s-form input{display:block;order:-2;flex:1 1 calc(100% - 56px)}
  #screen-room.ll-typing .s-form .send{display:grid;order:-1}
  #screen-room .s-round{background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
  #screen-room .s-round.ll-gift{background:radial-gradient(circle at 50% 40%,#5a4320,#2a2010);border-color:#c9a24a;width:52px;height:52px;flex-basis:52px;font-size:1.4rem}
  #screen-room .ll-spacer{flex:1}
  #screen-room .s-round.ll-off{background:rgba(239,68,68,.75)}
  .ll-tools{position:absolute;bottom:calc(100% + 6px);inset-inline-end:12px;display:none;grid-template-columns:repeat(4,52px);gap:10px;padding:12px;border-radius:20px;
    background:rgba(20,20,26,.92);border:1px solid rgba(255,255,255,.12);box-shadow:0 12px 34px rgba(0,0,0,.5);z-index:20}
  .ll-tools.on{display:grid}
  .ll-tools .s-round{width:52px;height:52px;flex:none}
  .ll-tools .s-round[hidden]{display:none}

  /* 💬 live comments: small photo with a fine ring, a calm dark glass bubble, the name in champagne gold and white writing.
     --cb = how solid the bubble is (over a room picture nearly solid, so every word stays easy to read — room-looks.js).
     No blur here: it is heavy, and some phones then don't draw the bubble at all */
  #screen-room{--cb:.62}
  #screen-room.video-mode{--cb:.6}
  #screen-room .s-chat{gap:8px}
  #screen-room .smsg{gap:8px;max-width:88%}
  #screen-room .smsg > .av{flex:none;width:28px;height:28px;font-size:.72rem;margin:1px 1px 0;box-shadow:0 0 0 1px rgba(255,255,255,.3);cursor:pointer}
  #screen-room .smsg:is(.host,.vip,.adm) > .av{box-shadow:0 0 0 1.5px #e3bb62}
  #screen-room .smsg .bub{min-width:0;background:linear-gradient(180deg,rgba(32,25,40,var(--cb)),rgba(15,11,21,var(--cb)));border:1px solid rgba(255,255,255,.1);border-radius:16px;border-start-start-radius:5px;padding:5px 12px 7px;
    color:#fff;font-size:.9rem;word-break:normal;overflow-wrap:anywhere}
  #screen-room .smsg .who{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:0;color:#ecd5a0;font-size:.75rem;font-weight:800;line-height:1.6}
  #screen-room .smsg .who .nm{min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #screen-room .smsg .who .vf{width:13px;height:13px;margin:0}
  #screen-room .smsg .who .lvb{font-size:.6rem;line-height:1.55;padding:0 6px;border-radius:999px;box-shadow:none}
  #screen-room .smsg .who .nid{font-size:.64rem;padding:0 7px;letter-spacing:.6px}
  #screen-room .smsg .tx{display:block;line-height:1.5}
  /* every line starts on the same side, whatever language it is written in */
  html[dir="ltr"] #screen-room .smsg .tx{text-align:left}html[dir="rtl"] #screen-room .smsg .tx{text-align:right}
  #screen-room .smsg .quote{max-width:100%;margin:3px 0 4px;padding:2px 8px;border-inline-start:2px solid #e3bb62;border-radius:4px;background:rgba(255,255,255,.07);color:rgba(255,255,255,.78);font-size:.76rem;line-height:1.6}
  #screen-room .smsg.mine .bub{background:linear-gradient(rgba(226,182,90,.2),rgba(226,182,90,.12)),rgba(18,13,22,var(--cb));border-color:rgba(236,205,140,.34)}
  #screen-room .smsg.vip .bub{background:linear-gradient(100deg,rgba(214,160,58,.4),rgba(214,160,58,.04) 72%),rgba(18,13,22,var(--cb));border-color:rgba(243,206,120,.55)}
  #screen-room .smsg.host .bub{border-color:rgba(243,206,120,.62)}
  #screen-room .smsg.host .who{color:#ffe0a0}

  /* lines of the live itself: who came, gifts, levels, admins */
  #screen-room .smsg.sys .bub{background:rgba(12,8,18,calc(var(--cb) - .2));border:0;border-radius:999px;padding:2px 11px;color:rgba(255,255,255,.8);font-size:.74rem;font-weight:600;line-height:1.7}
  #screen-room .smsg.sys:is(.gift,.lvup,.red,.adml) .bub{display:flex;align-items:center;gap:6px;border:1px solid rgba(243,206,120,.42);font-weight:700;font-size:.78rem}
  #screen-room .smsg.sys.gift .bub{flex-wrap:wrap;gap:3px 7px;padding:3px 13px 3px 4px;border-radius:18px;color:#fbeccb;background:linear-gradient(100deg,rgba(92,30,78,.92),rgba(40,18,58,.88))}
  html[dir="rtl"] #screen-room .smsg.sys.gift .bub{padding:3px 4px 3px 13px}
  #screen-room .smsg.sys.gift .ge{flex:none;width:28px;height:28px;display:grid;place-items:center;border-radius:50%;font-size:1rem;line-height:1;background:radial-gradient(circle at 50% 35%,rgba(255,226,150,.42),rgba(255,226,150,.08));box-shadow:inset 0 0 0 1px rgba(243,206,120,.5)}
  #screen-room .smsg.sys.gift .ge img{width:22px;height:22px;object-fit:contain}
  #screen-room .smsg.sys.gift b{min-width:0;max-width:112px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:800}
  #screen-room .smsg.sys.gift .ga{flex:none;width:13px;height:13px;color:#f3ce78}
  html[dir="rtl"] #screen-room .smsg.sys.gift .ga{transform:scaleX(-1)}
  #screen-room .smsg.sys.gift .gx{direction:ltr;font-size:1rem;font-weight:900;line-height:1.3;font-variant-numeric:tabular-nums;color:#ffd97a}
  #screen-room .smsg.sys.gift .gn{flex:1 1 100%;padding-inline-start:35px;color:#fff;font-weight:600;overflow-wrap:anywhere}
  #screen-room .smsg.sys.red .bub{color:#ffe7c2;background:linear-gradient(100deg,rgba(140,20,28,.92),rgba(70,10,20,.88))}
  #screen-room .smsg.sys.lvup .bub{color:#ffe9b5;background:linear-gradient(100deg,rgba(104,72,18,.92),rgba(38,27,14,.88))}
  #screen-room .smsg.sys.adml .bub{color:#ffe9b5;background:rgba(20,15,24,.8)}
  #screen-room #chat-new{top:-40px;padding:5px 15px;font-size:12px;background:linear-gradient(180deg,#ffeab3,#e2b65a);color:#2a1a00;font-weight:900}

  /* 🎁 a gift plays BEHIND the seats, the comments, the buttons and the sender's name: it never hides them (v175) */
  #screen-room > #tgfx,#screen-room > #g3fx{position:absolute;z-index:1}
  #screen-room.stage-screen.gf > .stage-head,#screen-room.stage-screen.gf > .ll-row,#screen-room.stage-screen.gf > .stage-body,#screen-room.stage-screen.gf > .s-bottom{position:relative;z-index:2}
  #screen-room > #tgfx .tg-banner{visibility:hidden}   /* the sender's own strip (levels.js) says it, above the gift */
  /* a sheet is open (choosing a gift): the gift plays in the free part above it */
  #screen-room > #tgfx,#screen-room > #g3fx{transform-origin:50% 100%;transition:transform .3s,opacity .45s}
  #screen-room.gf-sheet > #tgfx,#screen-room.gf-sheet > #g3fx{transform:translateY(calc(var(--gf-h,0px) * -1)) scale(var(--gf-s,1))}
  #sheet-backdrop.gf-clear{background:rgba(10,8,25,.12)}
  /* while it plays: a little darker behind the buttons (easy to see), and no blur (heavy over a moving picture) */
  #screen-room.gf-on .ll-card{background:rgba(14,10,22,.5);backdrop-filter:none;-webkit-backdrop-filter:none}
  #screen-room.gf-on .s-round{backdrop-filter:none;-webkit-backdrop-filter:none}
  #screen-room.gf-on .s-round:not(.ll-gift):not(.ll-off):not(.on):not(.send){background:rgba(24,20,32,.62)}
  #screen-room.gf-on .seat.empty .ring2{background:rgba(14,8,24,.5)}
  #screen-room.gf-on .seat .nm{text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.6)}

  /* ⏻ minimize / exit */
  .ll-exit{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;justify-content:center;gap:44px;
    padding-top:calc(90px + env(safe-area-inset-top));align-items:flex-start}
  .ll-exit button{border:0;background:none;color:#fff;font:inherit;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:10px;cursor:pointer}
  .ll-exit .c{width:88px;height:88px;border-radius:50%;background:rgba(255,255,255,.78);color:#222;display:grid;place-items:center}
  .ll-exit .c svg{width:36px;height:36px}
  /* the bubble while the live is minimized */
  #ll-mini{position:fixed;inset-inline-end:14px;bottom:calc(var(--tabbar,68px) + 26px + env(safe-area-inset-bottom));z-index:45;width:62px;height:62px;border-radius:50%;border:0;padding:0;cursor:pointer;
    box-shadow:0 0 0 3px #e8ba5a,0 10px 26px rgba(0,0,0,.45);background:#111;overflow:visible}
  #ll-mini .av{width:62px;height:62px;border-radius:50%}
  #ll-mini::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:2px solid rgba(232,186,90,.7);animation:llpulse 1.6s ease-out infinite}
  #ll-mini .eq{position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);background:#e8ba5a;color:#2a1c00;border-radius:999px;padding:1px 7px;font-size:.62rem;font-weight:900}
  @keyframes llpulse{from{transform:scale(.9);opacity:1}to{transform:scale(1.25);opacity:0}}
  @media (prefers-reduced-motion:reduce){#ll-mini::after{animation:none}}`;
  document.head.appendChild(css);

  const ICON_POWER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v9"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/></svg>`;
  const ICON_MIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>`;
  const ICON_SOUND = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>`;
  const ICON_CHAT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/></svg>`;
  const ICON_TOOLS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6a3 3 0 1 0-3 3h3zM15 6a3 3 0 1 1 3 3h-3zM9 18a3 3 0 1 1-3-3h3zM15 18a3 3 0 1 0 3-3h-3zM9 9h6v6H9z"/></svg>`;

  const $r = (s) => document.querySelector("#screen-room " + s);
  let built = false, soundOff = false, minimized = false;

  function build() {
    if (built) return;
    const head = $r(".stage-head"), title = $r(".s-title"), form = document.getElementById("chat-form");
    if (!head || !title || !form) return;
    built = true;
    // top: [photo · name · Lv · ID] [＋] [share] [⏻]
    const card = document.createElement("div"); card.className = "ll-card";
    card.innerHTML = `<span class="ll-av" id="ll-av"></span>`;
    title.before(card); card.appendChild(title);
    const follow = document.getElementById("room-follow"); if (follow) card.appendChild(follow);
    const pw = document.createElement("button"); pw.type = "button"; pw.className = "s-btn"; pw.id = "ll-power"; pw.setAttribute("aria-label", t("ll_exit")); pw.innerHTML = ICON_POWER;
    head.appendChild(pw);
    pw.addEventListener("click", openExit);
    card.querySelector("#ll-av").addEventListener("click", () => { if (currentRoom) openProfile(currentRoom.host_id); });
    // 🏆 + people
    const row = document.createElement("div"); row.className = "ll-row";
    row.innerHTML = `<button type="button" class="ll-trophy" id="ll-trophy"><span class="i">🏆</span><span id="ll-coins">0</span><span>›</span></button>
      <button type="button" class="ll-ppl" id="ll-ppl"><span class="stk" id="ll-stk"></span><span class="n" id="ll-n">👤 0</span></button>`;
    head.after(row);
    row.querySelector("#ll-trophy").addEventListener("click", () => window.TopGifters?.openRoom());
    row.querySelector("#ll-ppl").addEventListener("click", () => { if (typeof openAudienceSheet === "function") openAudienceSheet(); });
    // bottom: [🔊] [💬] ……… [🎙️/✋] [🎁] [⌘]
    const sound = mk("ll-sound", ICON_SOUND), chat = mk("ll-chat", ICON_CHAT), tools = mk("ll-toolsbtn", ICON_TOOLS), spacer = document.createElement("span");
    spacer.className = "ll-spacer";
    const panel = document.createElement("div"); panel.className = "ll-tools"; panel.id = "ll-tools";
    form.prepend(sound, chat, spacer);
    const gift = document.getElementById("gift-btn");
    if (gift) { gift.classList.add("ll-gift"); form.appendChild(gift); }
    form.appendChild(tools);
    $r(".s-bottom").appendChild(panel);
    ["topic-btn", "bg-btn", "stage-down-btn", "filter-btn", "flip-btn", "cam-btn", "room-share", "room-more"].forEach((id) => {
      const el = document.getElementById(id); if (!el) return;
      if (id === "room-share" || id === "room-more") { el.classList.remove("s-btn"); el.classList.add("s-round"); }
      panel.appendChild(el);
    });
    // keep mic / hand next to the gift
    ["hand-btn", "mic-btn"].forEach((id) => { const el = document.getElementById(id); if (el && gift) gift.before(el); });
    sound.addEventListener("click", () => {
      soundOff = !soundOff; applySound();
      sound.classList.toggle("ll-off", soundOff); toast(soundOff ? t("ll_soundOff") : t("ll_soundOn"));
    });
    chat.addEventListener("click", () => {
      const on = !document.getElementById("screen-room").classList.contains("ll-typing");
      document.getElementById("screen-room").classList.toggle("ll-typing", on);
      if (on) document.getElementById("chat-input")?.focus();
    });
    tools.addEventListener("click", (e) => { e.stopPropagation(); grabLate(); panel.classList.toggle("on"); });
    document.addEventListener("click", (e) => { if (!e.target.closest("#ll-tools, #ll-toolsbtn")) panel.classList.remove("on"); });
    panel.addEventListener("click", (e) => { if (e.target.closest("button")) setTimeout(() => panel.classList.remove("on"), 50); });
    form.addEventListener("submit", () => setTimeout(() => document.getElementById("screen-room").classList.remove("ll-typing"), 0));
  }
  function mk(id, svg) { const b = document.createElement("button"); b.type = "button"; b.className = "s-round"; b.id = id; b.innerHTML = svg; return b; }
  // buttons other parts add later (🧧) go into ⌘ too
  function grabLate() { const rp = document.getElementById("rp-btn"), panel = document.getElementById("ll-tools"); if (rp && panel && rp.parentElement !== panel) panel.appendChild(rp); }
  function applySound() {
    try { if (lk) lk.remoteParticipants.forEach((p) => p.setVolume?.(soundOff || blocked.has(p.identity) ? 0 : 1)); } catch {}
    document.querySelectorAll("#audio-sink audio").forEach((a) => (a.muted = soundOff));
  }

  // the host's photo, level and 10-digit ID in the top card (called again each time the header is redrawn)
  let headFor = null, headInfo = null;
  function putTags() {
    const tags = document.getElementById("room-tags"); if (!tags || !headInfo) return;
    tags.querySelectorAll(".ll-lv,.ll-id").forEach((x) => x.remove());
    const { lv, pid } = headInfo;
    const nice = pid && window.PeopleSearch?.niceTier(pid);
    tags.insertAdjacentHTML("afterbegin", `${lv ? `<span class="tg ll-lv">${lvTag(lv)}</span>` : ""}${pid ? `<span class="tg ll-id">${nice ? PeopleSearch.idBadge(pid) : `ID:${esc(String(pid))}`}</span>` : ""}`);
  }
  async function header() {
    build();
    const r = typeof currentRoom !== "undefined" ? currentRoom : null; if (!r) return;
    const av = document.getElementById("ll-av");
    // 📷 the host's photo: their profile now (the room row keeps the photo from when the live opened,
    // which may be an old or deleted file — that's why the photo sometimes didn't show)
    const known = typeof profileCache !== "undefined" ? profileCache.get(r.host_id) : null;
    if (av) av.innerHTML = avHtml(known?.name || r.host_name, known?.avatar_url || r.host_avatar, "sm");
    if (headFor === r.id) return putTags();
    headFor = r.id; headInfo = null;
    let host = null, pid = null;
    try { [host, pid] = await Promise.all([getProfile(r.host_id), sb.rpc("public_id_of", { p_user: r.host_id }).then((x) => x.data, () => null)]); } catch {}
    if (!currentRoom || currentRoom.id !== r.id) return;
    if (host && av) av.innerHTML = avHtml(host.name || r.host_name, host.avatar_url || r.host_avatar, "sm");
    headInfo = { lv: host && typeof coinLevel === "function" ? coinLevel(host) : null, pid };
    putTags();
  }
  // 🏆 coins gifted in this live
  let coinsSeq = 0, coinsSum = 0, coinsAt = 0;
  const crowd = () => (typeof lk !== "undefined" && lk ? lk.remoteParticipants.size : 0);
  const putCoins = (el) => { const sum = coinsSum; el.textContent = sum >= 1e6 ? (sum / 1e6).toFixed(1) + "M" : sum >= 1e3 ? (sum / 1e3).toFixed(1) + "K" : String(sum); };
  async function trophy() {
    const r = typeof currentRoom !== "undefined" ? currentRoom : null, el = document.getElementById("ll-coins");
    if (!r || !el) return;
    const my = ++coinsSeq; coinsAt = Date.now();
    const since = r.starts_at && new Date(r.starts_at) < new Date() ? r.starts_at : r.created_at;
    try {
      const { data } = await sb.rpc("top_gifters", { p_room: r.id, p_since: since, p_limit: 200 });
      if (my !== coinsSeq || !data) return;   // (no answer: the number from before stays)
      coinsSum = data.reduce((s, x) => s + Number(x.coins || 0), 0);
      putCoins(el);
    } catch {}
  }
  // the photos of people here + how many
  function people() {
    if (typeof lk === "undefined" || !lk) return;
    const all = [lk.localParticipant, ...lk.remoteParticipants.values()];
    const n = document.getElementById("ll-n"), stk = document.getElementById("ll-stk");
    // ⚡ only touch the page when something really changed (it ran every second and reloaded the little photos each time)
    const nt = `👤 ${all.length}`; if (n && n.textContent !== nt) n.textContent = nt;
    if (stk) {
      const ls = all.filter((p) => !(typeof isSpeaker === "function" && isSpeaker(p))).slice(0, 3);
      const html = ls.map((p) => avHtml(p.name, (typeof partMeta === "function" ? partMeta(p) : {}).avatar, "xs")).join("");
      if (stk._h !== html) { stk._h = html; stk.innerHTML = html; }
    }
  }

  /* 💬 live comments: Lv on every name, gold rows for 💎 VIP / nice IDs, gift banners */
  // ⚡ asked together: everyone new who wrote in the last second → 2 requests in total (not 3 per person)
  const who = new Map();   // identity → promise of { lv, vip, pid } (asked once per person)
  let ask = new Map(), askTimer = 0;
  function infoOf(id) {
    if (who.has(id)) return who.get(id);
    let res; const pr = new Promise((r) => (res = r));
    who.set(id, pr); ask.set(id, res);
    if (!askTimer) askTimer = setTimeout(flushAsk, 900);
    return pr;
  }
  async function flushAsk() {
    askTimer = 0;
    const batch = ask; ask = new Map();
    const ids = [...batch.keys()].slice(0, 200);
    [...batch.keys()].slice(200).forEach((id) => { ask.set(id, batch.get(id)); });   // the rest next time
    if (ask.size && !askTimer) askTimer = setTimeout(flushAsk, 900);
    let profs = [], vips = [];
    try {
      [profs, vips] = await Promise.all([
        sb.from("profiles").select("id,gift_coins,public_id").in("id", ids).then((r) => r.data || [], () => []),
        sb.rpc("vip_of", { p_ids: ids }).then((r) => r.data || [], () => []),
      ]);
    } catch {}
    const byId = new Map(profs.map((p) => [p.id, p]));
    const vipSet = new Set(vips.map((v) => (typeof v === "string" ? v : Object.values(v)[0])));
    ids.forEach((id) => {
      const p = byId.get(id);
      batch.get(id)({ lv: p && typeof coinLevel === "function" ? coinLevel(p) : null, vip: vipSet.has(id), pid: p?.public_id || null });
    });
  }
  // 👑 someone reached a new level: their next chat lines and (if they host) the top card show it at once
  async function setLevel(id, lv) {
    if (!id || !lv) return;
    let old = {}; try { old = (await (who.get(id) || Promise.resolve({}))) || {}; } catch {}
    who.set(id, Promise.resolve({ ...old, lv }));
    const r = typeof currentRoom !== "undefined" ? currentRoom : null;
    if (r && r.host_id === id && headInfo) { headInfo.lv = lv; putTags(); }
  }
  async function decorateMsg(div, p) {
    if (!p?.identity) return;
    let i; try { i = await infoOf(p.identity); } catch { return; }
    const nm = div.querySelector(".who"); if (!nm) return;
    // the same small level tag as everywhere in the app (level-tags.js)
    if (i.lv && !nm.querySelector(".lvtag,.lvb")) nm.insertAdjacentHTML("afterbegin", lvTag(i.lv));
    const nice = i.pid && window.PeopleSearch?.niceTier(i.pid);
    if (nice) nm.insertAdjacentHTML("beforeend", ` ${PeopleSearch.idBadge(i.pid)}`);
    if (i.vip || nice) div.classList.add("vip");
  }
  const ARROW = `<svg class="ga" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
  // gift = { from, emoji, img, qty, to, note }
  function decorateSys(div, text, gift) {
    const s = String(text || ""), bub = div.querySelector(".bub");
    if (gift) {          // [🌹] Ahmed → Lana ×10 · 💌 “…”
      div.classList.add("gift");
      bub.innerHTML = `<span class="ge">${gift.img ? `<img alt="" src="${esc(gift.img)}">` : esc(gift.emoji || "🎁")}</span><b dir="auto">${esc(gift.from)}</b>${ARROW}<b dir="auto">${esc(gift.to)}</b>${gift.qty > 1 ? `<span class="gx">×${Number(gift.qty).toLocaleString("en-US")}</span>` : ""}${gift.note ? `<span class="gn" dir="auto">💌 ${esc(gift.note)}</span>` : ""}`;
    } else if (s.startsWith("🧧")) div.classList.add("red");
    else if (s.startsWith("🎉")) div.classList.add("lvup");
    else if (s.startsWith("🛡️")) { div.classList.add("adml"); bub.innerHTML = `<i class="adm-i"></i>${esc(s.replace("🛡️", "").trim())}`; }
  }

  /* ⏻ */
  function openExit() {
    const o = document.createElement("div"); o.className = "ll-exit";
    o.innerHTML = `<button type="button" data-x="min"><span class="c">${ICON_MIN}</span>${esc(t("ll_min"))}</button>
      <button type="button" data-x="exit"><span class="c">${ICON_POWER}</span>${esc(t("ll_exit"))}</button>`;
    document.body.appendChild(o);
    o.addEventListener("click", (e) => {
      const b = e.target.closest("[data-x]");
      o.remove();
      if (!b) return;
      if (b.dataset.x === "min") minimize();
      else if (typeof tryLeave === "function") tryLeave();
    });
  }
  function minimize() {
    if (typeof lk === "undefined" || !lk || !currentRoom) return;
    minimized = true;
    window.GiftFX?.stopAll?.();   // no gift picture or sound follows you out of the live
    window.HostAway?.away();       // the host stepped out: mic muted (back on when they return)
    closeSheet();
    goMain();
    let m = document.getElementById("ll-mini");
    if (!m) {
      m = document.createElement("button"); m.type = "button"; m.id = "ll-mini"; m.setAttribute("aria-label", t("ll_back"));
      document.body.appendChild(m);
      m.addEventListener("click", restore);
    }
    const hp = typeof profileCache !== "undefined" ? profileCache.get(currentRoom.host_id) : null;
    m.innerHTML = `${avHtml(hp?.name || currentRoom.host_name, hp?.avatar_url || currentRoom.host_avatar, "md")}<span class="eq">LIVE</span>`;
    m.hidden = false;
  }
  function restore() {
    const m = document.getElementById("ll-mini"); if (m) m.hidden = true;
    minimized = false;
    if (typeof lk !== "undefined" && lk && currentRoom) { show("screen-room"); if (typeof renderPeople === "function") renderPeople(); window.HostAway?.back(); }
  }

  /* 🎁 the gift pictures live inside the room, between its background and everything you use there */
  function giftsBehind() {
    const room = document.getElementById("screen-room"), fx = document.getElementById("tgfx"), sh = document.getElementById("sheet"), bd = document.getElementById("sheet-backdrop");
    if (!room) return;
    room.classList.add("gf");
    if (fx) room.appendChild(fx);
    const playing = () => {
      const g3 = document.getElementById("g3fx");
      room.classList.toggle("gf-on", !!(fx && fx.children.length > 2) || !!g3?.classList.contains("on"));
    };
    const mo = new MutationObserver(playing);
    if (fx) mo.observe(fx, { childList: true });
    // the gold 3D gifts make their layer the first time one is needed
    let g3on = false;
    const find3d = () => { const g3 = document.getElementById("g3fx"); if (!g3 || g3on) return; g3on = true; if (g3.parentElement !== room) room.appendChild(g3); mo.observe(g3, { attributes: true, attributeFilter: ["class"] }); playing(); };
    find3d();
    new MutationObserver(find3d).observe(room, { childList: true });
    // choosing a gift: the sheet covers the lower part, so the gift moves up above it
    if (!sh) return;
    const place = () => {
      const h = room.hidden || sh.hidden ? 0 : sh.offsetHeight, H = innerHeight;
      room.classList.toggle("gf-sheet", h > 0); bd?.classList.toggle("gf-clear", h > 0 && !!sh.querySelector(".pg-head"));
      if (h) { room.style.setProperty("--gf-h", h + "px"); room.style.setProperty("--gf-s", Math.min(1, Math.max(.45, (H - h) / H * 1.65)).toFixed(3)); }
    };
    new MutationObserver(place).observe(sh, { attributes: true, attributeFilter: ["hidden"] });
    if (typeof ResizeObserver === "function") new ResizeObserver(place).observe(sh);
  }
  giftsBehind();

  window.LiveLook = { header, isMinimized: () => minimized, restore, decorateMsg, decorateSys, setLevel };

  // keep everything up to date while a live is open (cheap checks)
  setInterval(() => {
    const inLive = typeof lk !== "undefined" && !!lk && typeof currentRoom !== "undefined" && !!currentRoom;
    const m = document.getElementById("ll-mini");
    if (!inLive) { minimized = false; headFor = null; if (m) m.hidden = true; document.getElementById("screen-room")?.classList.remove("ll-typing"); return; }
    // back on the live screen some other way → no bubble
    if (minimized && !document.getElementById("screen-room").hidden) { minimized = false; if (m) m.hidden = true; }
    people(); grabLate();
    if (soundOff) applySound();
  }, 1000);
  // (a live of hundreds: each phone asks once a minute, and counts the gifts it sees itself in between)
  setInterval(() => { if (Date.now() - coinsAt < Math.min(55000, crowd() * 110)) return; trophy(); }, 15000);
  const boot = setInterval(() => { if (document.getElementById("chat-form")) { clearInterval(boot); build(); } }, 300);
  // a gift in this live → the 🏆 number soon
  const _soon = window.TopGifters?.soon;
  if (window.TopGifters && _soon) window.TopGifters.soon = function (row) {
    _soon.apply(this, arguments);
    const el = document.getElementById("ll-coins");
    if (crowd() > 60 && el && row) { coinsSum += Number(row.price) || 0; putCoins(el); return; }
    clearTimeout(trophy._t); trophy._t = setTimeout(trophy, 1500);
  };
  // the first number when a live opens
  let lastId = null;
  setInterval(() => { const id = typeof currentRoom !== "undefined" && currentRoom ? currentRoom.id : null; if (id !== lastId) { lastId = id; coinsSum = 0; const el = document.getElementById("ll-coins"); if (el) el.textContent = "0"; if (id) { header(); trophy(); } } }, 700);
})();
