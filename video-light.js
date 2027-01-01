/* 🎬 Three copies of every feed video (the third, "vt-", is 480p and about 0.4 Mbps, for very weak internet):
   - the ORIGINAL (videos/<user>/v-<id>.mp4): full quality, played on good internet (only one over 6 Mbps is made lighter first, see fit())
   - a LIGHT copy (videos/<user>/vs-<id>.mp4): 720p, about 1 Mbps, played on weak internet
   The light copy is made on the poster's phone after the post is already published. If a phone can't make it,
   or a video is older than this file, the original is simply played as before. */
(() => {
  const LIB = "https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/dist/bundles/mediabunny.min.mjs";
  const LIGHT_BPS = 1100000;          // picture of the light copy
  const WORTH_IT_BPS = 1600000;       // an original already lighter than this needs no light copy
  const STALL_MS = 2500;              // the picture stands still this long → switch to the light copy
  const WEAK_FOR = 10 * 60e3;         // after a stall, start with light copies for 10 minutes

  const lightPath = (uid, id) => `${uid}/vs-${id}.mp4`;
  const PATH = /^([0-9a-f-]{36})\/v-([A-Za-z0-9-]{6,64})\.(mp4|mov|webm)$/i;
  function lightOf(url) {
    const m = url && url.startsWith(VIDEO_PREFIX) ? url.slice(VIDEO_PREFIX.length).match(PATH) : null;
    return m ? VIDEO_PREFIX + lightPath(m[1], m[2]) : "";
  }
  // 🐢 for VERY weak internet: 480p, about 0.4 Mbps (videos/<user>/vt-<id>.mp4)
  const tinyOf = (url) => lightOf(url).replace(/\/vs-([^/]+)$/, "/vt-$1");
  const TINY = { side: 480, bps: 380000, fps: 24, worth: 650000, voice: 48000 };

  /* ---------- making the light copies ---------- */
  async function shrink(file, spec, on) {
    const S = spec || { side: 720, bps: LIGHT_BPS, fps: 30, worth: WORTH_IT_BPS };
    if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") return null;
    const M = await import(LIB);
    const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
    const vt = await input.getPrimaryVideoTrack(), at = await input.getPrimaryAudioTrack();
    if (!vt) return null;
    const secs = await input.computeDuration();
    if (!secs || (file.size * 8) / secs < S.worth) return null;
    const w = vt.displayWidth, h = vt.displayHeight, k = Math.min(1, S.side / Math.min(w, h));
    // a smaller picture needs less: 720×1280 → 1.1 Mbps, 480×850 → about 0.6 Mbps
    const bps = spec ? S.bps : Math.round(Math.max(400000, LIGHT_BPS * Math.min(1, Math.pow((w * k * h * k) / 921600, 0.75))));
    // a smaller sound too, when this phone can make one (otherwise the sound is copied as it is)
    let voice = false;
    if (S.voice && at) try { voice = await M.canEncodeAudio("aac", { numberOfChannels: at.numberOfChannels, sampleRate: at.sampleRate, bitrate: S.voice }); } catch {}
    const target = new M.BufferTarget();
    const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const job = await M.Conversion.init({
      input, output,
      video: { width: Math.round((w * k) / 2) * 2, height: Math.round((h * k) / 2) * 2, fit: "contain", codec: "avc", bitrate: bps, frameRate: S.fps, forceTranscode: true },
      audio: voice ? { codec: "aac", bitrate: S.voice, forceTranscode: true } : { codec: "aac" },
    });
    if (!job.isValid) return null;
    // never make a silent copy of a video that has sound
    if (at && job.discardedTracks.some((d) => d.track === at)) return null;
    if (on) job.onProgress = (k) => { try { on(k); } catch {} };
    const stop = setTimeout(() => { job.cancel().catch(() => {}); }, 5 * 60e3);
    try { await job.execute(); } finally { clearTimeout(stop); }
    const out = target.buffer;
    return out && out.byteLength < file.size * 0.75 ? new Blob([out], { type: "video/mp4" }) : null;
  }
  /* ⚖️ before a video is sent: one that is far too heavy (a phone's screen recording can be 17 Mbps, nobody's internet keeps up)
     becomes Full HD at 4.5 Mbps, the same as in the albums. A normal video, or a phone that can't do it: the file as it is. */
  async function fit(file, on) {
    try { const out = await shrink(file, { side: 1080, bps: 4500000, fps: 30, worth: 6000000 }, on); if (out) return out; } catch (e) { console.warn("heavy video", e); }
    return front(file);
  }
  /* ⏩ most phones write the list of a video ("moov") at its END. A player then has to ask for the beginning, the end and the beginning
     again before the first picture is there. Here the list goes to the front: the picture and the sound are not touched. */
  async function front(file) {
    try {
      const size = file.size, B = [], name = (d, a) => String.fromCharCode(d.getUint8(a), d.getUint8(a + 1), d.getUint8(a + 2), d.getUint8(a + 3));
      for (let at = 0; at < size;) {
        const d = new DataView(await file.slice(at, at + 16).arrayBuffer()); if (d.byteLength < 8 || B.length > 60) return file;
        let n = d.getUint32(0); if (n === 1 && d.byteLength === 16) n = Number(d.getBigUint64(8)); else if (n === 0) n = size - at;
        if (n < 8 || at + n > size) return file;
        B.push({ k: name(d, 4), at, n }); at += n;
      }
      const list = B.find((x) => x.k === "moov"), data = B.find((x) => x.k === "mdat");
      if (!list || !data || list.at < data.at || list.n > 30e6 || B.some((x) => x.k === "moof")) return file;
      const buf = await file.slice(list.at, list.at + list.n).arrayBuffer(), d = new DataView(buf); let tables = 0;
      // where each piece of picture and sound is: everything between the data's beginning and the old list moves by the list's size
      const moved = (o) => (o >= data.at && o < list.at ? o + list.n : o);
      const walk = (a, end) => {
        while (a < end) {
          const n = d.getUint32(a), k = name(d, a + 4); if (n < 8 || a + n > end) throw new Error("box " + k);
          if (k === "cmov") throw new Error("packed");
          if (["trak", "mdia", "minf", "stbl"].includes(k)) walk(a + 8, a + n);
          else if (k === "stco" || k === "co64") {
            const c = d.getUint32(a + 12), w = k === "stco" ? 4 : 8; if (16 + c * w > n) throw new Error("table"); tables++;
            for (let i = 0, p = a + 16; i < c; i++, p += w) { if (w === 4) { const o = moved(d.getUint32(p)); if (o > 0xffffffff) throw new Error("big"); d.setUint32(p, o); } else d.setBigUint64(p, BigInt(moved(Number(d.getBigUint64(p))))); }
          }
          a += n;
        }
      };
      walk(8, list.n); if (!tables) return file;
      return new Blob([file.slice(0, data.at), buf, file.slice(data.at, list.at), file.slice(list.at + list.n)], { type: file.type || "video/mp4" });
    } catch (e) { console.warn("video list", e); return file; }
  }
  let queue = Promise.resolve();
  function make(file, uid, id, only) {   // only = "tiny": the light copy is there already
    queue = queue.then(async () => {
      let ok = false, src = file;
      const put = async (path, blob) => !(await sb.storage.from("videos").upload(path, blob, { contentType: "video/mp4", cacheControl: "604800" })).error;
      if (!only) try {
        const blob = await shrink(file);
        if (blob) { src = blob; ok = await put(lightPath(uid, id), blob); }
      } catch (e) { console.warn("light video", e); }
      // the very light one is made from the light one (much quicker than from the original)
      try {
        const blob = await shrink(src, TINY);
        if (blob) ok = (await put(lightPath(uid, id).replace("/vs-", "/vt-"), blob)) || ok;
      } catch (e) { console.warn("very light video", e); }
      return ok;
    });
    return queue;
  }
  /* The app was closed too early, or the video was posted from an older version of the app: a little after opening,
     the poster's own phone makes the missing light copy (my newest 30 videos, also old ones, one per opening, good internet only). */
  const TRIED = "lt_light_tried3";
  async function heal() {
    try {
      if (typeof me === "undefined" || !me?.id || typeof VideoEncoder === "undefined") return;
      await afterFeed(true);   // 📶 never while the feed is open: it brings a whole original video and sends two copies
      if (weak() || document.hidden) return;
      const c = navigator.connection; if (c && c.type === "cellular") return;
      let tried = []; try { tried = JSON.parse(localStorage.getItem(TRIED) || "[]"); } catch {}
      const { data } = await sb.from("posts").select("id,video_url").eq("user_id", me.id).not("video_url", "is", null)
        .order("created_at", { ascending: false }).limit(30);
      for (const p of data || []) {
        const m = p.video_url.startsWith(VIDEO_PREFIX) && p.video_url.slice(VIDEO_PREFIX.length).match(PATH);
        if (!m || tried.includes(p.id)) continue;
        const light = lightOf(p.video_url), tiny = tinyOf(p.video_url);
        const [there, small] = await Promise.all([light, tiny].map((u) => fetch(u, { method: "HEAD", cache: "no-store" })));
        // written down BEFORE the download: if the app is closed or runs out of memory halfway, the next opening must not
        // download the whole original again (it would eat the free Supabase traffic)
        tried.push(p.id);
        localStorage.setItem(TRIED, JSON.stringify(tried.slice(-50)));
        if (there.ok && small.ok) continue;
        const file = await (await fetch(there.ok ? light : p.video_url)).blob();   // (the light copy is a much smaller download)
        if (await make(file, m[1], m[2], there.ok ? "tiny" : "")) { found(light); found(tiny); }
        return;
      }
    } catch (e) { console.warn("light video", e); }
  }
  setTimeout(heal, 25000);

  /* ---------- 💾 a video I watch again is kept on this phone (the ORIGINAL, full quality) ----------
     First time: it just plays from the internet. The second time it is also saved, and from then on it plays from the
     phone: no download, no waiting. Someone who sees a video only once never downloads it twice.
     sw.js must keep this box ("lt-videos-v1") on app updates. */
  const BOX = "lt-videos-v1", BOX_BYTES = 250e6, BOX_ONE = 60e6, SEEN = "lt_video_seen";
  const localUrl = new Map(), counted = new Set(), saving = new Set();
  async function savedCopy(url) {
    if (localUrl.has(url)) return localUrl.get(url);
    if (typeof caches === "undefined") return "";
    try {
      const hit = await (await caches.open(BOX)).match(url);
      if (!hit) return "";
      const blob = await hit.blob(); if (!blob.size) return "";
      if (!localUrl.has(url)) localUrl.set(url, URL.createObjectURL(blob));
      return localUrl.get(url);
    } catch { return ""; }
  }
  async function saveCopy(url, here) {   // here = it was got ready a moment ago (see "the next videos"): no second download
    if (typeof caches === "undefined" || saving.has(url) || (!here && (modest() || navigator.connection?.type === "cellular"))) return;
    saving.add(url);
    try {
      const box = await caches.open(BOX);
      if (await box.match(url)) return;
      let blob = here;
      if (!blob) {
        const res = await fetch(url);
        if (!res.ok || res.status !== 200 || Number(res.headers.get("content-length")) > BOX_ONE) { res.body?.cancel().catch(() => {}); return; }
        blob = await res.blob();
      }
      await box.put(url, new Response(blob, { headers: { "Content-Type": blob.type || "video/mp4", "x-size": String(blob.size) } }));
      // only the newest ones stay, 250 MB at most
      let sum = 0;
      for (const k of (await box.keys()).reverse()) { sum += Number((await box.match(k))?.headers.get("x-size")) || 0; if (sum > BOX_BYTES) await box.delete(k); }
    } catch (e) { console.warn("keep video", e); }
  }
  function watched(v) {
    const url = v.dataset.orig;
    if (counted.has(url) || v.dataset.saved === "1" || v.dataset.light || v.currentTime < 3) return;
    counted.add(url);                        // once per opening of the app
    let list = []; try { list = JSON.parse(localStorage.getItem(SEEN) || "[]"); } catch {}
    if (list.includes(url)) saveCopy(url, got.get(url)?.blob);
    else try { localStorage.setItem(SEEN, JSON.stringify([...list, url].slice(-150))); } catch {}
  }

  /* ---------- choosing which copy to play ---------- */
  let weakUntil = 0, tinyUntil = 0;
  // copies that don't exist (older videos): remembered on the phone for 1 day, so weak internet isn't spent on asking again
  const MISS = "lt_light_none", missing = new Set();
  let missAt = {};
  // (missAt: until when. An older post will hardly get a copy any more: 4 days, so nobody waits for the same "not there" every day;
  //  a new one is perhaps still being made: one hour)
  const born = new Map();
  try { missAt = JSON.parse(localStorage.getItem(MISS) || "{}"); for (const u in missAt) if (missAt[u] > Date.now()) missing.add(u); else delete missAt[u]; } catch { missAt = {}; }
  const saveMiss = () => { try { localStorage.setItem(MISS, JSON.stringify(Object.fromEntries(Object.entries(missAt).slice(-300)))); } catch {} };
  function gone(u) { if (!u || missing.has(u) || navigator.onLine === false) return; missing.add(u); const b = born.get(u); missAt[u] = Date.now() + (!b ? 864e5 : Date.now() - b > 864e5 ? 4 * 864e5 : 36e5); saveMiss(); }
  function found(u) { missing.delete(u); delete missAt[u]; saveMiss(); }
  /* 📶 how fast is this internet really? Measured on the videos that are brought to the phone (an iPhone never tells us),
     and kept for the next opening. The originals are 4–5 Mbps, so on a 3 Mbps line they stood still again and again:
     below FAST, and as long as nothing is known yet, the light copies are played; above it the originals, in full quality. */
  const RATE = "lt_mbps2", FAST = 8;
  let rates = [];
  try { localStorage.removeItem("lt_mbps"); const o = JSON.parse(localStorage.getItem(RATE) || "null"); if (o?.m > 0 && Date.now() - o.at < 12 * 36e5) rates = [o.m]; } catch {}
  const speed = () => (rates.length ? [...rates].sort((a, b) => a - b)[(rates.length - 1) >> 1] : navigator.connection?.downlink || 0);   // the middle one. Mbps, 0 = not known yet
  /* ⚠️ a video that was on this phone before comes out of the phone's own memory: thousands of "Mbps". That was taken for the speed of
     the internet, and for two days the heavy originals were played, on weak internet too. Such a video is not measured any more. */
  const HAD = "lt_had"; let hadList = []; try { hadList = JSON.parse(localStorage.getItem(HAD) || "[]"); } catch {}
  const tail = (u) => String(u).split("/").pop(), had = (u) => hadList.includes(tail(u));
  function have(u) { if (!/^https/.test(u || "") || had(u)) return; hadList = [...hadList, tail(u)].slice(-400); try { localStorage.setItem(HAD, JSON.stringify(hadList)); } catch {} }
  function measured(bytes, ms) {
    const m = (bytes * 8) / Math.max(1, ms) / 1000; if (bytes < 200000 || m > 150) return;
    rates = [...rates, m].slice(-3);
    try { localStorage.setItem(RATE, JSON.stringify({ m: speed(), at: Date.now() })); } catch {}
  }
  navigator.connection?.addEventListener?.("change", () => { rates = []; });   // (from Wi-Fi to the mobile internet: measured again)
  // 🐢 a weak Android phone can hardly play a 1080p original, however fast the internet is: always the light copies.
  // (not an iPhone: it says "4" for its processor although it is strong)
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const poor = !ios && document.documentElement.classList.contains("lowend"); document.documentElement.classList.toggle("poor", poor);
  // not measured yet → the light copies too: the first video is there at once, the originals come when the internet has shown it can
  const modest = () => poor || !rates.length || weak() || speed() < FAST;
  // very weak: 2G / 3G, "data saver", under 1 Mbps, or our own answers were slow (polish.js), or even the light copy stood still
  function veryWeak() {
    if (Date.now() < tinyUntil || slowNet || (rates.length && speed() < 1.5)) return true;
    try { if (localStorage.getItem("lt_slow") === "1") return true; } catch {}
    const c = navigator.connection;
    return !!(c && (c.saveData || (c.downlink && c.downlink < 1)));
  }
  function weak() {
    if (Date.now() < weakUntil || slowNet) return true;
    try { if (localStorage.getItem("lt_slow") === "1") return true; } catch {}
    return speed() > 0 && speed() < 3;
  }
  // put another file in the player and go on from the same second
  function swap(v, url) {
    if (v.dataset.fsrc) { v.dataset.fsrc = url; return; }   // its memory was given back (app.js farObserver)
    const at = v.currentTime || 0, playing = !v.paused;
    v.src = url;
    if (at > 0.3) v.addEventListener("loadedmetadata", () => { try { v.currentTime = at; } catch {} }, { once: true });
    if (playing) start(v);
  }
  // feed videos start the app's way (with sound if the phone allows it)
  const start = (v) => (v.classList.contains("reel-video") ? playReel(v) : v.play().catch(() => {}));
  // dataset.light: "1" = the light copy, "2" = the very light one. false = this video has no such copy
  function toLight(v, tiny) {
    const url = tiny ? tinyOf(v.dataset.orig) : lightOf(v.dataset.orig);
    if (!url || missing.has(url) || v.dataset.saved) return false;
    v.dataset.light = tiny ? "2" : "1"; v._go = !v.paused;
    swap(v, url);
    return true;
  }
  const best = (v) => (veryWeak() && toLight(v, true)) || toLight(v, false);
  // true = it is there, false = it is not (remembered), null = the internet didn't answer
  const known = new Set();
  async function ask(url) {
    if (!url || missing.has(url)) return false;
    if (known.has(url)) return true;
    try {
      const r = await fetch(url, { method: "HEAD" });
      if (r.ok) { known.add(url); return true; }
      if (r.status === 400 || r.status === 404) { gone(url); return false; }
    } catch {}
    return null;
  }
  const hasLight = async (url) => (await ask(url)) === true;
  // weak internet, the video is 1–2 screens away: ask now which copies exist, so no time is lost when it comes on screen
  async function near(v) {
    if (!modest() || !v.dataset.orig || v.dataset.saved) return;
    const sure = async (tiny) => {
      const url = tiny ? tinyOf(v.dataset.orig) : lightOf(v.dataset.orig), r = await ask(url);
      if (v.dataset.saved || !v.paused || v.readyState > 0) return true;     // it is playing already
      if (r === false) return false;
      if (v.dataset.light !== (tiny ? "2" : "1")) toLight(v, tiny);
      return true;
    };
    if (veryWeak() && await sure(true)) return;
    if (await sure(false)) return;
    if (v.dataset.light) { delete v.dataset.light; swap(v, v.dataset.orig); }
  }

  /* ---------- ⏭️ the next videos are ready before they are on the screen ----------
     When the video on the screen has enough, the next one is brought to the phone, then the one after it, then the third: one at a
     time, so the video that plays always goes first. Weak internet → their light copies. app.js calls ahead() once a second. */
  const AHEAD = poor ? 2 : 3, HEAVY = 10e6, got = new Map(), held = new Set();   // got: address → { src, blob, size } · held: players that use one of them
  let job = null, nowV = null, restTill = 0;
  const cell = () => navigator.connection?.type === "cellular";
  const room = () => (document.documentElement.classList.contains("lowend") ? 25e6 : weak() || cell() ? 30e6 : 70e6);
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  function calm(v) {   // it needs nothing more from the internet for now
    if (!v || v.dataset.saved || v.error || (v._held && v.paused)) return true;   // (stopped with a tap: the next ones may come meanwhile)
    if (v.readyState < 3) return false;
    for (let i = 0; i < v.buffered.length; i++) {
      const end = v.buffered.end(i);
      if (v.buffered.start(i) <= v.currentTime + 0.3 && end >= v.currentTime) return end >= (v.duration || 0) - 0.5 || end - v.currentTime >= (modest() ? 6 : 4);
    }
    return false;
  }
  async function copyFor(v) {
    const o = v.dataset.orig;
    if (modest()) { if (veryWeak() && await ask(tinyOf(o))) return tinyOf(o); if (await ask(lightOf(o))) return lightOf(o); }
    return o;
  }
  function letGo(v) {   // far away now: its place on the phone is free again
    held.delete(v);
    if (!v.isConnected || v.dataset.saved !== "2") return;
    delete v.dataset.saved; v.preload = "none";
    if (v.dataset.fsrc) v.dataset.fsrc = v._net; else v.src = v._net;
  }
  function put(v, net, g) {
    if (!v.isConnected || v.dataset.saved || (!v.paused && v.readyState >= 3)) return;   // (it plays from the internet already)
    const o = v.dataset.orig;
    if (net === o) delete v.dataset.light; else v.dataset.light = net === tinyOf(o) ? "2" : "1";
    v._net = net; v.dataset.saved = "2"; v._go = !v.paused; held.add(v);
    swap(v, g.src); v.preload = "auto";
  }
  async function bring(v, free) {
    const J = job = { v, n: 0, size: 0, at: 0, off: false, ab: new AbortController(), stop() { J.off = true; J.ab.abort(); if (job === J) job = null; } };
    try {
      let net = await copyFor(v); if (J.off) return;
      let g = got.get(net);
      if (!g) {
        let res = await fetch(net, { signal: J.ab.signal, priority: "low" });
        // a very heavy original (a phone's screen recording: 20 MB for 9 seconds) has a light copy? That one, on good internet too
        if (res.ok && net === v.dataset.orig && Number(res.headers.get("content-length")) > HEAVY && await ask(lightOf(net))) {
          res.body?.cancel().catch(() => {}); if (J.off) return; net = lightOf(net); res = await fetch(net, { signal: J.ab.signal, priority: "low" });
        }
        if (!res.ok || res.status !== 200) { v._skip = true; return; }
        J.size = Number(res.headers.get("content-length")) || 0; J.at = performance.now(); let n0 = 0, t0 = 0;
        const most = modest() && net === v.dataset.orig ? 8e6 : 30e6;
        if (J.size > Math.min(most, room())) { v._skip = true; J.stop(); if (!weak()) v.preload = "auto"; return; }   // too big to bring whole: the phone loads its beginning
        if (J.size > free) { J.stop(); restTill = Date.now() + 4000; return; }
        const parts = [], rd = res.body?.getReader?.(); let idle = 0;
        if (rd) for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          parts.push(value); J.n += value.length;
          if (J.n > most) { v._skip = true; J.stop(); return; }
          const at = performance.now(); if (!t0 && J.n > 300000) { t0 = at; n0 = J.n; }   // (every line starts slowly: measured after the first 300 KB)
          while (!J.off && nowV && nowV !== v && !nowV.paused && nowV.readyState < 3) await nap(200);   // the video on the screen waits: it goes first
          idle += performance.now() - at;
          if (J.off) return;
        } else parts.push(await res.blob());
        if (t0 && idle < 200 && !had(net)) measured(J.n - n0, performance.now() - t0);
        have(net);
        const blob = new Blob(parts, { type: res.headers.get("content-type") || "video/mp4" });
        if (J.off || !blob.size || (J.size && blob.size < J.size)) return;
        got.set(net, (g = { src: URL.createObjectURL(blob), blob, size: blob.size }));
      }
      for (let n = 0; n < 40 && v !== nowV && feedMoving(); n++) await nap(100);   // (a player is changed when the page stands still, never in the middle of a swipe)
      if (!J.off) put(v, net, g);
    } catch { if (!J.off) { restTill = Date.now() + 5000; if ((v._fail = (v._fail || 0) + 1) >= 3) v._skip = true; } }
    finally { if (job === J) job = null; }
  }
  // the person is at a video that is still on its way: nearly here → wait for it, otherwise it plays from the internet at once
  function meet(v) {
    if (job?.v !== v) return;
    const left = job.size - job.n, speed = job.n / Math.max(1, performance.now() - job.at);
    if (!(job.size && job.n > 2e5 && left / speed < 1500)) job.stop();
  }
  let hunger = false;   // does the feed still need the internet? (the video on the screen, or one of the next ones) — app.js afterFeed
  function ahead(els, i) {
    if (!els) { nowV = null; hunger = false; job?.stop(); return; }
    const cur = els[i]?.querySelector("video.reel-video") || null, near = new Set(), next = [];
    nowV = cur;
    for (let k = Math.max(0, i - 1); k < els.length && k <= i + 6; k++) {
      const v = els[k].querySelector("video.reel-video"); if (!v?.dataset.orig) continue;
      near.add(v); if (k > i && next.length < AHEAD) next.push(v);
    }
    const list = els[0].parentElement;
    for (const v of [...held]) if (!near.has(v) && (!v.isConnected || list.contains(v))) letGo(v);   // (the feed under an opened post keeps its own)
    const used = new Set([...held].map((v) => v._net));
    for (const [u, g] of [...got]) if (!used.has(u)) { URL.revokeObjectURL(g.src); got.delete(u); }
    if (job && job.v !== cur && !next.includes(job.v)) job.stop();
    hunger = !!job || !calm(cur);
    if (job || Date.now() < restTill || navigator.onLine === false || navigator.connection?.saveData || !calm(cur)) return;
    const v = next.find((x) => !x.dataset.saved && !x._skip); if (!v) return;
    let sum = 0; for (const g of got.values()) sum += g.size;
    if (sum < room()) { hunger = true; bring(v, room() - sum); }
  }
  async function stalled(v) {
    if (v.paused || v.readyState >= 3 || v.dataset.light === "2" || v.dataset.saved) return;
    const was = v.dataset.light;
    weakUntil = Date.now() + WEAK_FOR;
    if (rates.length) rates = [Math.min(speed(), 3)];   // (what was measured before is not true any more)
    if (was) tinyUntil = weakUntil;
    const still = () => !v.paused && v.readyState < 3 && v.dataset.light === was && !v.dataset.saved;
    // ask first: a video without a light copy must keep what it has already loaded
    if ((was || veryWeak()) && await hasLight(tinyOf(v.dataset.orig))) { if (still()) toLight(v, true); return; }
    if (!was && await hasLight(lightOf(v.dataset.orig)) && still()) toLight(v, false);
  }
  /* 🛟 the video on the screen should play, but for 9 seconds not one byte has come (a line that died quietly: nobody tells the player).
     Asked for again from the same second. app.js calls it once a second. */
  function rescue(v) {
    if (!v?.dataset.orig || v.paused || v.readyState >= 3 || v.error || v.dataset.saved || v.dataset.fsrc || navigator.onLine === false) return;
    if (Date.now() - (v._pg || (v._pg = Date.now())) < 9000) return;
    v._pg = Date.now(); swap(v, v.getAttribute("src"));
  }
  function wireOne(v) {
    if (v.dataset.orig) return;
    const src = v.getAttribute("src");
    if (!lightOf(src)) return;
    v.dataset.orig = src;
    const at = Date.parse(typeof feedCache !== "undefined" && feedCache.get(Number(v.dataset.rv))?.created_at || ""); if (at) { born.set(lightOf(src), at); born.set(tinyOf(src), at); }
    const alive = () => { v._pg = Date.now(); };
    ["loadstart", "progress", "timeupdate", "play", "playing"].forEach((e) => v.addEventListener(e, alive));
    let timer = 0;
    const watch = () => { clearTimeout(timer); timer = setTimeout(() => stalled(v), STALL_MS); };
    const calm = () => clearTimeout(timer);
    v.addEventListener("play", () => { if (v.readyState < 3) watch(); });
    v.addEventListener("waiting", watch);
    ["playing", "pause", "emptied"].forEach((e) => v.addEventListener(e, calm));
    v.addEventListener("timeupdate", () => watched(v));
    v.addEventListener("error", () => {
      if (v.dataset.saved === "2") {              // the one that was got ready can't be played: from the internet
        held.delete(v); v._skip = true; delete v.dataset.saved; delete v.dataset.light;
      } else if (v.dataset.saved) {               // the copy on the phone is broken: forget it, play from the internet
        delete v.dataset.saved; localUrl.delete(v.dataset.orig);
        caches.open(BOX).then((b) => b.delete(v.dataset.orig)).catch(() => {});
      } else if (v.dataset.light) {
        const was = v.dataset.light, tiny = was === "2", go = v._go || !v.paused, url = v.getAttribute("src"), bad = v.error?.code === 3;
        ask(url).then((there) => {
          if (v.dataset.light !== was || v.dataset.saved || v.getAttribute("src") !== url) return;
          if (there !== false && !bad && (v._tries = (v._tries || 0) + 1) <= 4) {   // only the line broke: the same light copy again
            setTimeout(() => { if (v.dataset.light === was && !v.dataset.saved && v.error && v.getAttribute("src") === url) { swap(v, url); goOn(v); } }, 1500 * v._tries);
            return;
          }
          delete v.dataset.light;
          if (!(tiny && toLight(v, false))) swap(v, v.dataset.orig);   // no very light copy: the light one; none at all: the original
          v._go = go; goOn(v);
        });
        return;
      } else {                                    // the original: the line broke, or this phone can't play it
        const url = v.getAttribute("src"), n = (v._tries = (v._tries || 0) + 1), bad = v.error?.code === 3; if (n > 5) return;
        ask(lightOf(v.dataset.orig)).then((there) => {
          const same = () => v.error && !v.dataset.light && !v.dataset.saved && v.getAttribute("src") === url;
          if (there && same() && toLight(v, false)) { v._go = true; return goOn(v); }
          if (!bad) setTimeout(() => { if (same()) { swap(v, url); goOn(v); } }, 1200 * n);
        });
        return;
      }
      swap(v, v.dataset.orig);                    // no light copy: back to the original
      goOn(v);
    });
    // a broken file also stops the player: go on if this video is still the one on screen
    const goOn = (v) => {
      const r = v.getBoundingClientRect(), mid = innerHeight / 2;
      if (v._go && v.paused && r.height && r.top < mid && r.bottom > mid) start(v);
    };
    v.addEventListener("play", () => { v._go = true; meet(v); });
    v.addEventListener("playing", () => { v._tries = 0; have(v.getAttribute("src")); });
    // not a fast internet: the light copy from the first second, without asking first (a video that has none goes back to its
    // original by itself, see "error" above). Before: 45 questions at once when the feed opened, and the big original started meanwhile.
    const light = modest() && best(v);
    savedCopy(src).then((mine) => {
      if (!mine) return;
      if (light && v.dataset.light && (poor || v.readyState > 0)) return;      // the light copy is already playing: leave it
      delete v.dataset.light; v.dataset.saved = "1"; v._go = !v.paused; swap(v, mine);   // already on this phone
    });
  }
  const wire = (root) => root.querySelectorAll("video.reel-video, video.post-video").forEach(wireOne);

  window.VideoLight = { make, fit, front, wire, rescue, poor, lightOf, tinyOf, veryWeak, modest, speed, hungry: () => hunger, near, ahead, ask, none: (u) => missing.has(u), TINY, shrink, weak, setWeak: (ms) => { weakUntil = Date.now() + ms; } };
})();
