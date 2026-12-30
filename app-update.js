/* 🔄 The iPhone / Android app must be up to date.
   When the App Store / Google Play has a newer version than the one on this phone, the app goes to update.html
   ("a new version is here") and nobody gets in until the app is updated. After the update it opens as always.
   The app asks the store itself:
     iPhone   → Apple's public list of apps (its version number, 1.3, 1.4 …)
     Android  → Google Play itself, through the plugin "AppUpdate" (native-android/package.json). It knows only apps that
                came from Google Play, and Google Play may tell it late. So that nobody waits: when a version is live in
                Google Play, write its build number into app-version.json → "android_build": 24. Every older app asks at once.
   The app's own version is written into native-config.js at build time (codemagic.yaml).
   Switch it off for everybody at once: app-version.json on GitHub → "ios": false or "android": false.
   It asks at once, from the first minute of a new version (the owner's wish; until 1.5 (26) it waited 3 hours).
   It never locks anybody out by mistake: a store that doesn't answer, an app from TestFlight that is as new as the store,
   an iPhone too old for the new version → the app opens. The App Store needs some time to show a new version everywhere:
   in its first 6 hours, somebody who tapped "Update now" and came back without an update can go in for one hour ("later").
   On Android the same, as long as only app-version.json knows the new version and Google Play itself doesn't offer it yet.
   On the website this file does nothing. */
window.AppUpdate = (() => {
  const C = window.Capacitor;
  const P = (() => { try { return C && C.isNativePlatform() ? C.getPlatform() : "web"; } catch { return "web"; } })();
  const PAGE = /\/update\.html$/.test(location.pathname);
  const MINE = window.LT_NATIVE || {};
  if (P === "web" || !MINE.version || !MINE.build) { if (PAGE) location.replace("./"); return null; }

  const APPLE_ID = "6838831294", PACKAGE = "com.learntogether.live", SITE = "https://dubra0.github.io/learn-together/";
  const KEY = "lt_must_update", LATER = "lt_update_later", MIN = 60e3, HOUR = 60 * MIN;
  const plug = (n) => (C.Plugins && C.Plugins[n]) || C.registerPlugin(n);
  const limit = (p, ms = 8000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("too slow")), ms))]);
  const newer = (a, b) => {                       // "1.10" is newer than "1.9"
    const x = String(a).split("."), y = String(b).split(".");
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0); if (d) return d > 0; }
    return false;
  };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const write = (w) => { try { if (w) localStorage.setItem(KEY, JSON.stringify({ v: w.v, r: w.r, m: w.m, at: Date.now() })); else localStorage.removeItem(KEY); } catch {} };
  // is the app on this phone still older than what the store has? (after the update: no → straight in, no internet needed)
  const older = (w) => !!w && (P === "ios" ? newer(w.v, MINE.version) : Number(w.v) > Number(MINE.build));
  // "not in my store yet" → in for one hour, then asked again. iPhone: the first 6 hours of a version (w.r = when it came out);
  // Android: Google Play itself doesn't offer it on this phone yet, only app-version.json says so (w.m)
  const canLater = (w) => !!w && (P === "ios" ? !!w.r && Date.now() - w.r < 6 * HOUR : !!w.m);
  const putLater = (w) => { try { localStorage.setItem(LATER, JSON.stringify({ v: w.v, until: Date.now() + HOUR })); } catch {} };
  const isLater = (w) => { try { const x = JSON.parse(localStorage.getItem(LATER)); return !!x && canLater(w) && x.v === w.v && Date.now() < x.until && x.until - Date.now() <= HOUR; } catch { return false; } };
  const must = (w) => older(w) && !isLater(w);

  async function json(url) {
    try { const r = await limit(fetch(url, { cache: "no-store" })); if (!r.ok) throw new Error(r.status); return await r.json(); }
    catch { const r = await limit(plug("CapacitorHttp").get({ url })); return typeof r.data === "string" ? JSON.parse(r.data) : r.data; }
  }
  async function askStore() {
    const hour = Math.floor(Date.now() / HOUR);
    const sw = await json(SITE + "app-version.json?h=" + hour).catch(() => ({}));
    if (sw && sw[P] === false) return null;
    if (P === "ios") {
      // Apple's answer is kept for a day by the servers on the way: a new number every 5 minutes asks again
      const s = (await json(`https://itunes.apple.com/lookup?id=${APPLE_ID}&country=us&t=${Math.floor(Date.now() / (5 * MIN))}`)).results[0];
      if (!newer(s.version, MINE.version)) return null;
      const os = /OS (\d+)_(\d+)/.exec(navigator.userAgent);
      if (os && s.minimumOsVersion && newer(s.minimumOsVersion, os[1] + "." + os[2])) return null;
      return { v: s.version, r: Date.parse(s.currentVersionReleaseDate) || 0 };
    }
    const mine = Number(MINE.build), told = Number(sw && sw.android_build) || 0;
    let i = null, bad = null;
    try { i = await limit(plug("AppUpdate").getAppUpdateInfo()); } catch (e) { bad = e; }
    if (i && [2, 3].includes(Number(i.updateAvailability))) return { v: Number(i.availableVersionCode) || mine + 1 };
    if (told > mine) return { v: told, m: 1 };
    if (bad) throw bad;                               // Google Play didn't answer → what we knew the last time
    return null;
  }
  // the answer: { v } = must update, null = up to date. No internet → what we knew the last time.
  async function check() {
    let w; try { w = await askStore(); write(older(w) ? w : null); } catch { w = read(); }
    return older(w) ? w : null;
  }

  // the button. Android: Google's own update screen inside the app (it opens the app again by itself); iPhone: the App Store page
  async function update() {
    if (P === "ios") { location.href = "https://apps.apple.com/app/id" + APPLE_ID; return; }
    const U = plug("AppUpdate");
    try {
      await limit(U.getAppUpdateInfo());
      const r = await U.performImmediateUpdate();
      if (r.code === 0 || r.code === 1) return;   // done, or the person closed it: the page stays
    } catch {}
    try { await U.openAppStore(); } catch { location.href = "https://play.google.com/store/apps/details?id=" + PACKAGE; }
  }

  if (!PAGE) {
    const lock = () => location.replace("update.html");
    if (must(read())) { lock(); return null; }
    // never in the middle of a live or a call: it waits until the person is out of it
    const busy = () => { try { if (lk) return true; } catch {} try { if (RC.room) return true; } catch {} return false; };
    const lockWhenFree = () => (busy() ? setTimeout(lockWhenFree, 3000) : lock());
    let away = 0, found = false;
    const look = async () => { if (!found && must(await check())) { found = true; lockWhenFree(); } };
    look();
    // the app was in the background for a while and is opened again (choosing a photo for a post doesn't count)
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 3 * MIN) look();
    });
    window.addEventListener("pageshow", (e) => { if (e.persisted && must(read())) lock(); });
  }
  return { check, update, read, older, must, canLater, putLater, mine: MINE, platform: P };
})();
