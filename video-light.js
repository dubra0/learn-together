/* 🎬 Two copies of every feed video:
   - the ORIGINAL (videos/<user>/v-<id>.mp4): never touched, full quality, played on good internet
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

  /* ---------- making the light copy ---------- */
  async function shrink(file) {
    if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") return null;
    const M = await import(LIB);
    const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
    const vt = await input.getPrimaryVideoTrack(), at = await input.getPrimaryAudioTrack();
    if (!vt) return null;
    const secs = await input.computeDuration();
    if (!secs || (file.size * 8) / secs < WORTH_IT_BPS) return null;
    const w = vt.displayWidth, h = vt.displayHeight, k = Math.min(1, 720 / Math.min(w, h));
    // a smaller picture needs less: 720×1280 → 1.1 Mbps, 480×850 → about 0.6 Mbps
    const bps = Math.round(Math.max(400000, LIGHT_BPS * Math.min(1, Math.pow((w * k * h * k) / 921600, 0.75))));
    const target = new M.BufferTarget();
    const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const job = await M.Conversion.init({
      input, output,
      video: { width: Math.round((w * k) / 2) * 2, height: Math.round((h * k) / 2) * 2, fit: "contain", codec: "avc", bitrate: bps, frameRate: 30, forceTranscode: true },
      audio: { codec: "aac" },
    });
    if (!job.isValid) return null;
    // never make a silent copy of a video that has sound
    if (at && job.discardedTracks.some((d) => d.track === at)) return null;
    const stop = setTimeout(() => { job.cancel().catch(() => {}); }, 5 * 60e3);
    try { await job.execute(); } finally { clearTimeout(stop); }
    const out = target.buffer;
    return out && out.byteLength < file.size * 0.75 ? new Blob([out], { type: "video/mp4" }) : null;
  }
  let queue = Promise.resolve();
  function make(file, uid, id) {
    queue = queue.then(async () => {
      try {
        const blob = await shrink(file);
        if (!blob) return false;
        const up = await sb.storage.from("videos").upload(lightPath(uid, id), blob, { contentType: "video/mp4", cacheControl: "604800" });
        return !up.error;
      } catch (e) { console.warn("light video", e); return false; }
    });
    return queue;
  }
  /* The app was closed too early, or the video was posted from an older version of the app: a little after opening,
     the poster's own phone makes the missing light copy (my newest videos only, one per opening, good internet only). */
  const TRIED = "lt_light_tried";
  async function heal() {
    try {
      if (typeof me === "undefined" || !me?.id || typeof VideoEncoder === "undefined" || weak() || document.hidden) return;
      const c = navigator.connection; if (c && c.type === "cellular") return;
      let tried = []; try { tried = JSON.parse(localStorage.getItem(TRIED) || "[]"); } catch {}
      const since = new Date(Date.now() - 14 * 864e5).toISOString();
      const { data } = await sb.from("posts").select("id,video_url").eq("user_id", me.id).not("video_url", "is", null)
        .gt("created_at", since).order("created_at", { ascending: false }).limit(5);
      for (const p of data || []) {
        const m = p.video_url.startsWith(VIDEO_PREFIX) && p.video_url.slice(VIDEO_PREFIX.length).match(PATH);
        if (!m || tried.includes(p.id)) continue;
        const light = lightOf(p.video_url);
        const there = await fetch(light, { method: "HEAD", cache: "no-store" });
        // written down BEFORE the download: if the app is closed or runs out of memory halfway, the next opening must not
        // download the whole original again (it would eat the free Supabase traffic)
        tried.push(p.id);
        localStorage.setItem(TRIED, JSON.stringify(tried.slice(-50)));
        if (!there.ok) {
          const file = await (await fetch(p.video_url)).blob();
          if (await make(file, m[1], m[2])) missing.delete(light);
        }
        if (!there.ok) return;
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
  async function saveCopy(url) {
    if (typeof caches === "undefined" || saving.has(url) || weak() || navigator.connection?.type === "cellular") return;
    saving.add(url);
    try {
      const box = await caches.open(BOX);
      if (await box.match(url)) return;
      const res = await fetch(url);
      if (!res.ok || res.status !== 200 || Number(res.headers.get("content-length")) > BOX_ONE) { res.body?.cancel().catch(() => {}); return; }
      const blob = await res.blob();
      await box.put(url, new Response(blob, { headers: { "Content-Type": blob.type || "video/mp4", "x-size": String(blob.size) } }));
      // only the newest ones stay, 250 MB at most
      let sum = 0;
      for (const k of (await box.keys()).reverse()) { sum += Number((await box.match(k))?.headers.get("x-size")) || 0; if (sum > BOX_BYTES) await box.delete(k); }
    } catch (e) { console.warn("keep video", e); }
  }
  function watched(v) {
    const url = v.dataset.orig;
    if (counted.has(url) || v.dataset.saved || v.dataset.light || v.currentTime < 3) return;
    counted.add(url);                        // once per opening of the app
    let list = []; try { list = JSON.parse(localStorage.getItem(SEEN) || "[]"); } catch {}
    if (list.includes(url)) saveCopy(url);
    else try { localStorage.setItem(SEEN, JSON.stringify([...list, url].slice(-150))); } catch {}
  }

  /* ---------- choosing which copy to play ---------- */
  let weakUntil = 0;
  const missing = new Set();          // videos that have no light copy
  function weak() {
    if (Date.now() < weakUntil || slowNet) return true;
    try { if (localStorage.getItem("lt_slow") === "1") return true; } catch {}
    const c = navigator.connection;
    return !!(c && c.downlink && c.downlink < 3);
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
  function toLight(v) {
    const light = lightOf(v.dataset.orig);
    if (!light || missing.has(light) || v.dataset.light || v.dataset.saved) return;
    v.dataset.light = "1"; v._go = !v.paused;
    swap(v, light);
  }
  async function hasLight(url) {
    if (!url || missing.has(url)) return false;
    try {
      const r = await fetch(url, { method: "HEAD" });
      if (!r.ok) missing.add(url);
      return r.ok;
    } catch { return false; }
  }
  async function stalled(v) {
    if (v.paused || v.readyState >= 3 || v.dataset.light || v.dataset.saved) return;
    weakUntil = Date.now() + WEAK_FOR;
    // ask first: a video without a light copy must keep what it has already loaded
    if (await hasLight(lightOf(v.dataset.orig)) && !v.paused && v.readyState < 3) toLight(v);
  }
  function wireOne(v) {
    if (v.dataset.orig) return;
    const src = v.getAttribute("src");
    if (!lightOf(src)) return;
    v.dataset.orig = src;
    let timer = 0;
    const watch = () => { clearTimeout(timer); timer = setTimeout(() => stalled(v), STALL_MS); };
    const calm = () => clearTimeout(timer);
    v.addEventListener("play", () => { if (v.readyState < 3) watch(); });
    v.addEventListener("waiting", watch);
    ["playing", "pause", "emptied"].forEach((e) => v.addEventListener(e, calm));
    v.addEventListener("timeupdate", () => watched(v));
    v.addEventListener("error", () => {
      if (v.dataset.saved) {                      // the copy on the phone is broken: forget it, play from the internet
        delete v.dataset.saved; localUrl.delete(v.dataset.orig);
        caches.open(BOX).then((b) => b.delete(v.dataset.orig)).catch(() => {});
      } else if (v.dataset.light) {
        missing.add(lightOf(v.dataset.orig));     // no light copy: back to the original
        delete v.dataset.light;
      } else return;
      swap(v, v.dataset.orig);
      // a broken file also stops the player: go on if this video is still the one on screen
      const r = v.getBoundingClientRect(), mid = innerHeight / 2;
      if (v._go && v.paused && r.height && r.top < mid && r.bottom > mid) start(v);
    });
    savedCopy(src).then((mine) => {
      if (mine) { if (v.dataset.light) return; v.dataset.saved = "1"; v._go = !v.paused; swap(v, mine); return; }   // already on this phone
      // weak internet: use the light copy if this video has one (asked first, so an old video simply plays its original)
      if (weak()) hasLight(lightOf(src)).then((ok) => { if (ok) toLight(v); });
    });
  }
  const wire = (root) => root.querySelectorAll("video.reel-video, video.post-video").forEach(wireOne);

  window.VideoLight = { make, wire, lightOf, shrink, weak, setWeak: (ms) => { weakUntil = Date.now() + ms; } };
})();
