/* 🔊 iPhone / iPad only: the sound of the gifts (loaded right after gift-fx.js; does nothing on other phones).
   Android plays them without help. The iPhone has its own rules, and without this file the gift was seen but not heard:
   1) sound may only be switched on when a finger is LIFTED (a real tap). gift-fx.js asked once, when the finger came down,
      so the iPhone said no and it was never asked again
   2) the microphone, a phone call or leaving the app puts the sound in a state only the iPhone has ("interrupted"),
      and gift-fx.js wakes it up only from "suspended"
   3) after coming back to the app the sound can say "running" while its clock stands still: it needs off and on again
   4) with nobody talking in the live, the iPhone's silent switch also silences the gifts (videos and voices are not)
   There is ONE sound engine for the page: it is made inside a tap and given to whoever asks for one. */
(() => {
  "use strict";
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const Real = window.AudioContext || window.webkitAudioContext, G = window.GiftFX;
  if (!IOS || !Real || !G) return;

  let ctx = null, off = null, on = null;                       // the engine and its real switches
  let parked = false;                                          // switched off on purpose (left the live): only a new gift wakes it
  let hide = false, moved = false, broken = false, checking = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const quiet = (p) => { try { p?.catch?.(() => {}); } catch {} };
  const inLive = () => { const r = document.getElementById("screen-room"); return !!r && !r.hidden && !document.hidden; };

  function make() {
    const c = new Real(); ctx = c; parked = false; broken = false;
    off = c.suspend.bind(c); on = c.resume.bind(c);
    c.suspend = () => { parked = true; return off(); };
    c.resume = () => { parked = false; return on(); };
    c.close = () => Promise.resolve();                         // shared: nobody may close it for the others
    let tries = 0;
    c.addEventListener("statechange", () => {                  // the mic opened, a call ended…: ask for the sound again
      if (c.state === "running") { tries = 0; return; }
      if (c.state === "interrupted" && !parked && tries++ < 5) setTimeout(() => { if (!parked && !document.hidden && c.state !== "running") quiet(on()); }, 600);
    });
    return c;
  }
  // `new AudioContext()` gives the shared engine; with its own settings (LiveKit) it stays a separate one
  function Shared(options) { return options ? new Real(options) : ctx && ctx.state !== "closed" ? ctx : make(); }
  Shared.prototype = Real.prototype;
  for (const k of ["AudioContext", "webkitAudioContext"]) {
    try { Object.defineProperty(window, k, { configurable: true, get: () => (hide ? undefined : Shared), set() {} }); } catch {}
  }

  /* ---------- 4) a silent sound file that plays while gifts play: the silent switch then leaves the gifts alone ---------- */
  let still = null, stillOk = false, stillTimer = 0, stillUntil = 0;
  function stillEl() {
    if (still) return still;
    const n = 8000, d = new DataView(new ArrayBuffer(44 + n)), put = (o, s) => [...s].forEach((ch, i) => d.setUint8(o + i, ch.charCodeAt(0)));
    put(0, "RIFF"); d.setUint32(4, 36 + n, true); put(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); put(36, "data"); d.setUint32(40, n, true);
    for (let i = 0; i < n; i++) d.setUint8(44 + i, 128);
    still = document.createElement("audio"); still.loop = true; still.setAttribute("playsinline", ""); still.src = URL.createObjectURL(new Blob([d.buffer], { type: "audio/wav" }));
    return still;
  }
  function hold() {
    stillUntil = Date.now() + 20000; clearTimeout(stillTimer);
    stillTimer = setTimeout(() => still?.pause(), 20000);
    try { stillEl().play().then(() => { stillOk = true; }, () => {}); } catch {}
  }

  /* ---------- before every gift: is the sound really on? ---------- */
  async function wake() {
    if (!inLive()) return;
    hold();
    if (!ctx) return;                                          // gift-fx.js makes it now
    if (ctx.state !== "running" || parked) quiet(ctx.resume());
    if (checking) return; checking = true;
    try {
      for (let i = 0; i < 2; i++) {
        const t = ctx.currentTime; await sleep(400);
        if (parked || document.hidden) return;
        if (ctx.currentTime > t) { broken = false; return; }
        quiet(off()); await sleep(200); if (parked) return; quiet(on());      // its clock stands still: off and on again
      }
      broken = true;                                           // only a tap can help now
    } finally { checking = false; }
  }
  const play = G.play;
  G.play = (...a) => { wake(); return play(...a); };

  /* ---------- 1) taps ---------- */
  // finger down: gift-fx.js must not make its engine at this moment, it would be a mute one
  window.addEventListener("pointerdown", () => { moved = false; if (!ctx) { hide = true; setTimeout(() => { hide = false; }, 0); } }, { capture: true, passive: true });
  window.addEventListener("touchmove", () => { moved = true; }, { capture: true, passive: true });
  function tap(e) {
    if (e.type === "touchend" && moved) return;                // scrolling is not a tap
    hide = false;
    if (!ctx) {
      make(); quiet(on());
      try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch {}
    } else if (!parked) {
      if (broken) { broken = false; quiet(off()); quiet(on()); } else if (ctx.state !== "running") quiet(on());
    }
    if (!stillOk && inLive()) { try { stillEl().play().then(() => { stillOk = true; if (Date.now() > stillUntil) still.pause(); }, () => {}); } catch {} }
  }
  window.addEventListener("touchend", tap, { capture: true, passive: true });
  window.addEventListener("click", tap, { capture: true, passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearTimeout(stillTimer); still?.pause(); return; }
    setTimeout(() => { if (ctx && !parked && !document.hidden && ctx.state !== "running") quiet(on()); }, 500);
  });
})();
