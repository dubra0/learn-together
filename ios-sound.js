/* 🔊 iPhone / iPad only: the sound of the gifts (loaded right after gift-fx.js; does nothing on other phones).
   Android plays them without help. The iPhone has its own rules, and without this file the gift was seen but not heard:
   1) sound may only be switched on when a finger is LIFTED (a real tap). gift-fx.js asked once, when the finger came down,
      so the iPhone said no and it was never asked again
   2) the microphone, a phone call or leaving the app puts the sound in a state only the iPhone has ("interrupted"),
      and gift-fx.js wakes it up only from "suspended"
   3) after coming back to the app the sound can say "running" while its clock stands still: it needs off and on again
   4) with nobody talking in the live, the iPhone's silent switch also silences the gifts (videos and voices are not)
   5) (v173) and even when it says "running", the iPhone may keep that sound engine silent while a live or the microphone is
      on. The voices are always heard, because they come out of an <audio> player. So the sound of a video gift now comes
      out of an <audio> player too; the old way is only used if the player refuses.
   6) (v176) inside the iPhone APP the gift videos are files of the app itself. The app gives such a file back without the
      "200 OK" of the internet, so gift-fx.js thought the reading had failed: picture yes, sound no (Safari was fine).
      In the app the file is not read at all any more: the player plays the very same file the picture comes from.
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

  /* ---------- 6) inside the app: the gift files of the app itself ---------- */
  const APP = !/^https?:$/.test(location.protocol);            // the app's own pages are capacitor://…
  const fetch0 = window.fetch.bind(window);
  const inside = new Map();                                    // size of the stand-in → the file in the app
  // gift-fx.js asks for the file: it gets a tiny stand-in, known again by its size (nothing else is ever that small)
  function standIn(file) {
    let n = 301; while (inside.has(n) && inside.get(n) !== file) n++;
    inside.set(n, file); return new Response(new Uint8Array(n));
  }
  if (APP) {
    window.fetch = (...a) => (typeof a[0] === "string" && /^gifts\/.+\.(mp4|mov|m4v)$/i.test(a[0]) ? Promise.resolve(standIn(a[0])) : fetch0(...a));
    const url0 = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (x) => (/^video\//.test(x?.type || "") && inside.get(x.size)) || url0(x);      // the picture: straight from the file, as before
  }
  async function readInside(file) {                            // only if the player refuses: the file itself, whatever "status" the app gives it
    for (const how of [undefined, { headers: { Range: "bytes=0-" } }]) {
      try { const d = await (await fetch0(file, how)).arrayBuffer(); if (d.byteLength > 5000) return d; } catch {}
    }
    return null;
  }

  /* ---------- small sound files made here ---------- */
  function wav(bytes, rate, ch, bits, data) {
    const d = new DataView(new ArrayBuffer(44)), put = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
    put(0, "RIFF"); d.setUint32(4, 36 + bytes, true); put(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, ch, true);
    d.setUint32(24, rate, true); d.setUint32(28, rate * ch * bits / 8, true); d.setUint16(32, ch * bits / 8, true); d.setUint16(34, bits, true); put(36, "data"); d.setUint32(40, bytes, true);
    if (APP && bytes < 20000) return "data:audio/wav;base64," + btoa(String.fromCharCode(...new Uint8Array(d.buffer), ...data));   // the app's player may not take a blob: address
    return URL.createObjectURL(new Blob([d.buffer, data], { type: "audio/wav" }));
  }
  let hush = "";
  const silence = () => hush || (hush = wav(8000, 8000, 1, 8, new Uint8Array(8000).fill(128)));      // one second of nothing
  function fileOf(b) {                                          // a decoded sound → a normal sound file
    const ch = Math.min(2, b.numberOfChannels), n = b.length, out = new Int16Array(n * ch);
    for (let c = 0; c < ch; c++) { const s = b.getChannelData(c); for (let i = 0, o = c; i < n; i++, o += ch) out[o] = Math.max(-1, Math.min(1, s[i])) * 32767; }
    return wav(out.byteLength, b.sampleRate, ch, 16, out);
  }
  // the sound track of an .mp4 / .mov video as a plain AAC file (null: not a video, or it has no sound)
  function trackOf(data) {
    try {
      const d = new DataView(data), B = new Uint8Array(data), name = (p) => String.fromCharCode(B[p], B[p + 1], B[p + 2], B[p + 3]);
      if (name(4) !== "ftyp") return null;
      const kids = ([s, e]) => {
        const o = {};
        while (s + 8 <= e) {
          let n = d.getUint32(s), h = 8; const k = name(s + 4);
          if (n === 1) { n = d.getUint32(s + 8) * 4294967296 + d.getUint32(s + 12); h = 16; } else if (!n) n = e - s;
          if (n < h) break;
          (o[k] = o[k] || []).push([s + h, Math.min(e, s + n)]); s += n;
        }
        return o;
      };
      let video = false, st = null;
      for (const t of kids(kids([0, B.length]).moov[0]).trak) {
        const m = kids(kids(t).mdia[0]), kind = name(m.hdlr[0][0] + 8);
        if (kind === "vide") video = true;
        if (kind === "soun" && !st) st = kids(kids(m.minf[0]).stbl[0]);
      }
      if (!video || !st) return null;
      // how it was made: type, speed, channels
      const [s0, e0] = st.stsd[0]; let p = s0; while (p < e0 && name(p) !== "esds") p++;
      if (p >= e0) return null;
      p += 8; const skip = () => { while (B[p++] & 128); };
      p++; skip(); p += 2; const f = B[p++]; if (f & 128) p += 2; if (f & 64) p += 1 + B[p]; if (f & 32) p += 2;
      p++; skip(); p += 13; p++; skip();
      let type = B[p] >> 3; const speed = ((B[p] & 7) << 1) | (B[p + 1] >> 7), ch = (B[p + 1] >> 3) & 15;
      if (type === 5 || type === 29) type = 2;
      if (type < 1 || type > 4 || speed > 12) return null;
      // where its pieces are
      const z = st.stsz[0][0], same = d.getUint32(z + 4), count = d.getUint32(z + 8), size = (i) => same || d.getUint32(z + 12 + i * 4);
      const c = st.stsc[0][0], runs = d.getUint32(c + 4), big = !st.stco, o = (big ? st.co64 : st.stco)[0][0], chunks = d.getUint32(o + 4);
      let all = 0; for (let i = 0; i < count; i++) all += size(i) + 7;
      const out = new Uint8Array(all); let w = 0, i = 0;
      for (let k = 0, r = 0; k < chunks && i < count; k++) {
        while (r + 1 < runs && d.getUint32(c + 8 + (r + 1) * 12) <= k + 1) r++;
        let at = big ? d.getUint32(o + 8 + k * 8) * 4294967296 + d.getUint32(o + 12 + k * 8) : d.getUint32(o + 8 + k * 4);
        for (let n = d.getUint32(c + 12 + r * 12); n > 0 && i < count; n--, i++) {
          const len = size(i), L = len + 7;
          out.set([255, 241, ((type - 1) << 6) | (speed << 2) | (ch >> 2), ((ch & 3) << 6) | (L >> 11), (L >> 3) & 255, ((L & 7) << 5) | 31, 252], w);
          out.set(B.subarray(at, at + len), w + 7); w += L; at += len;
        }
      }
      return { data: out.buffer.slice(0, w), secs: count * 1024 / [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350][speed] };
    } catch { return null; }
  }

  /* ---------- 5) the player for the sound of video gifts ---------- */
  const files = new WeakMap(), kept = [];                      // decoded sound → its file (the last 6 are kept)
  let player = null, playerOk = false, now = null;             // now = the gift sound that is playing
  function playerEl() {
    if (player) return player;
    player = document.createElement("audio"); player.setAttribute("playsinline", ""); player.preload = "auto";
    player.addEventListener("timeupdate", () => { if (now && (!inLive() || window.LiveLook?.isMinimized?.())) hushGift(); });
    player.addEventListener("ended", () => { now = null; });
    return player;
  }
  function hushGift() { const n = now; now = null; if (n) n.over = true; try { if (n) player.pause(); } catch {} }
  function fileFor(b) {
    let f = files.get(b); if (!f) files.set(b, f = { url: "" });
    if (!f.url) {
      f.url = fileOf(b); kept.push(f);
      if (kept.length > 6) { const i = kept.findIndex((x) => x !== f && x.url !== player?.src), [x] = kept.splice(i, 1); URL.revokeObjectURL(x.url); x.url = ""; }   // never the one that is playing
    }
    return f.url;
  }
  // at = the second to start from (the picture may already be playing); other = the old way, if the player refuses
  function playGift(b, at, other) {
    hushGift();
    const a = playerEl(), t0 = performance.now(), me = (now = { over: false, on: false });
    const where = () => at + (performance.now() - t0) / 1000;
    const refuse = () => { if (me.over || me.on || now !== me) return; hushGift(); me.other = true; other(where()); };
    let steps = 0, again = 0;
    a.onplaying = () => {
      if (now !== me) return; me.on = true; playerOk = true; info.via = "player";
      const w = where(); if (steps++ < 3 && Math.abs(a.currentTime - w) > 0.15 && w < b.duration - 0.2) { try { a.currentTime = w + 0.05; } catch {} }   // in step with the picture
    };
    // the iPhone itself stopped it (the microphone was switched on or off…): go on
    a.onpause = () => { if (now === me && !me.over && !a.ended && again++ < 2) setTimeout(() => { if (now === me && a.paused) quiet(a.play()); }, 300); };
    info.via = "none"; info.err = ""; info.at = Date.now();
    a.src = fileFor(b);
    if (at > 0.05) { try { a.currentTime = at; } catch {} }
    try { a.play().catch((e) => { info.err = e?.name || "refused"; refuse(); }); } catch { refuse(); }
    setTimeout(refuse, 1500);
    return me;
  }
  // 🔎 what happened with the last gift: hold the 🔊 button of a live for a moment to see it (to find a fault on a real iPhone)
  const info = { read: "-", via: "-", err: "", at: 0 };
  let holdT = 0, held = false;
  const onSound = (e) => e.target?.closest?.("#ll-sound");
  window.addEventListener("pointerdown", (e) => {
    clearTimeout(holdT); held = false; if (!onSound(e)) return;
    holdT = setTimeout(() => {
      held = true; document.getElementById("ios-sound-info")?.remove();
      const box = document.createElement("div"); box.id = "ios-sound-info"; box.dir = "ltr";
      box.style.cssText = "position:fixed;inset-inline:24px;top:30%;z-index:99999;padding:16px;border-radius:16px;background:#14100a;color:#f4d58a;border:1px solid #c9a24a;font:600 15px/1.7 ui-monospace,monospace;white-space:pre-wrap";
      box.textContent = `gift sound (v176${APP ? ", app" : ""})\nread: ${info.read}\nplayed: ${info.via} ${info.err}\nplayer: ${playerOk ? "ok" : "not yet"} ${player ? (player.paused ? "paused" : "playing") + " " + player.currentTime.toFixed(1) + (player.error ? " error " + player.error.code : "") : ""}\nengine: ${ctx ? ctx.state + " " + ctx.currentTime.toFixed(1) + (broken ? " broken" : "") : "none"}\nlast gift: ${info.at ? Math.round((Date.now() - info.at) / 1000) + " s ago" : "none"}`;
      box.addEventListener("click", () => box.remove()); document.body.appendChild(box);
    }, 1200);
  }, { capture: true, passive: true });
  for (const k of ["pointerup", "pointercancel"]) window.addEventListener(k, () => clearTimeout(holdT), { capture: true, passive: true });
  window.addEventListener("click", (e) => { if (held && onSound(e)) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // holding is not a press

  function make() {
    const c = new Real(); ctx = c; parked = false; broken = false;
    off = c.suspend.bind(c); on = c.resume.bind(c);
    c.suspend = () => { parked = true; hushGift(); return off(); };
    c.resume = () => { parked = false; return on(); };
    c.close = () => Promise.resolve();                         // shared: nobody may close it for the others
    // the sound of a video: read it (from the video itself, or else from its sound track alone) and make a file of it for the player
    const read = c.decodeAudioData.bind(c), ask = (x) => new Promise((ok, no) => { quiet(read(x, ok, no)); });
    const soon = (x) => Promise.race([ask(x), sleep(4000).then(() => { throw new Error("late"); })]);
    c.decodeAudioData = (data, ok, no) => {
      const file = inside.get(data.byteLength);
      if (file) {                                              // a file of the app: ready at once, the player opens it itself
        const b = c.createBuffer(1, 1, 22050); Object.defineProperty(b, "duration", { value: 60 });
        files.set(b, { url: file, file }); info.read = "app file"; if (ok) setTimeout(() => ok(b), 0);
        return Promise.resolve(b);
      }
      const track = trackOf(data);
      const p = !track ? ask(data) : soon(data).then((b) => { info.read = "video"; return b; })
        .catch(() => soon(track.data.slice(0)).then((b) => { info.read = "track"; return b; }))
        .then((b) => { fileFor(b); return b; })
        .catch(() => {                                         // the engine can read nothing: the player gets the sound track as it is
          const b = c.createBuffer(1, 1, 22050); Object.defineProperty(b, "duration", { value: track.secs });
          files.set(b, { url: URL.createObjectURL(new Blob([track.data], { type: "audio/aac" })) }); info.read = "raw"; return b;
        });
      if (ok || no) p.then(ok || (() => {}), no || (() => {}));
      return p;
    };
    const source = c.createBufferSource.bind(c);
    c.createBufferSource = () => {
      const s = source(), start = s.start.bind(s), stop = s.stop.bind(s); let mine = null, late = null, gone = false;
      // the player refused a file of the app: read it and give it to the engine
      const engine = async (file, t0) => {
        const t1 = performance.now(), data = await readInside(file); if (!data || gone) return;
        const b = await soon(data.slice(0)).catch(() => { const k = trackOf(data); return k && soon(k.data); }).catch(() => null);
        const t = t0 + (performance.now() - t1) / 1000; if (!b || gone || !inLive() || t > b.duration - 0.1) return;
        try { late = source(); late.buffer = b; late.connect(c.destination); late.start(0, t); info.via = "engine"; } catch {}
      };
      s.start = (...x) => {
        if (!files.has(s.buffer) || !inLive()) return start(...x);
        const b = s.buffer, { file } = files.get(b);
        mine = playGift(b, x[1] || 0, (t) => { if (file) return engine(file, t); if (t < b.duration - 0.1) { try { start(0, t); info.via = "engine"; } catch {} } });
      };
      s.stop = (...x) => {
        gone = true; try { late?.stop(); } catch {}
        if (!mine) return stop(...x); mine.over = true; if (now === mine) hushGift(); if (mine.other) { try { stop(...x); } catch {} }
      };
      return s;
    };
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
    still = document.createElement("audio"); still.loop = true; still.setAttribute("playsinline", ""); still.src = silence();
    return still;
  }
  function hold() {
    stillUntil = Date.now() + 20000; clearTimeout(stillTimer);
    stillTimer = setTimeout(() => still?.pause(), 20000);
    try { stillEl().play().then(() => { stillOk = true; }, () => {}); } catch {}
  }

  /* ---------- before every gift: is the sound really on? ---------- */
  async function wake(id) {
    if (!inLive()) return;
    hold();
    if (!ctx) return;                                          // gift-fx.js makes it now
    if (ctx.state !== "running" || parked) quiet(ctx.resume());
    if (playerOk && id !== "volcano") return;                  // the player works: only the volcano's made-up sound still needs the engine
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
  const play = G.play, stopAll = G.stopAll;
  G.play = (...a) => { wake(a[0]); return play(...a); };
  G.stopAll = (...a) => { hushGift(); return stopAll?.(...a); };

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
    if (!inLive()) return;
    if (!stillOk) { try { stillEl().play().then(() => { stillOk = true; if (Date.now() > stillUntil) still.pause(); }, () => {}); } catch {} }
    // Safari lets a player make sound by itself only after it was started once inside a tap
    if (!playerOk && !now) { try { const a = playerEl(); a.src = silence(); a.play().then(() => { playerOk = true; if (!now) a.pause(); }, () => {}); } catch {} }
  }
  window.addEventListener("touchend", tap, { capture: true, passive: true });
  window.addEventListener("click", tap, { capture: true, passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearTimeout(stillTimer); still?.pause(); hushGift(); return; }
    setTimeout(() => { if (ctx && !parked && !document.hidden && ctx.state !== "running") quiet(on()); }, 500);
  });
})();
