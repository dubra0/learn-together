// Service worker: makes the app open fast even on weak internet. Never caches Supabase / LiveKit traffic.
//  - app files: always the saved copy; a new upload (new CACHE name below) brings the changed files
//  - libraries with a fixed version (jsdelivr) and fonts: never change, so always from the saved copy
const CACHE = "talk-together-v202";
// 📱 inside the Android app every file and gift video is already in the app: nothing to download or keep a second time
const IN_APP = self.location.hostname === "localhost";
// 🎁 gift videos + sounds come WITH the app: downloaded once when the app is installed/opened, then kept on the phone.
// They have their own box (not emptied on app updates). A new or changed gift video → add/rename it here and bump GIFTS.
const GIFTS = "learn-together-gifts-v1";
const GIFT_FILES = ["gifts/volcano.mov.MOV", "gifts/eagle.mp4", "gifts/horse.mp4", "gifts/elephant.mp4", "gifts/wolf.MOV", "gifts/lightning%20storm.mp4", "gifts/lion.MP4", "gifts/dragon.MP4",
  "gifts/water.mp4", "gifts/plain.mp4", "gifts/fire%20dragon.MP4", "sounds/lion-roar.mp3"];
const SHELL = ["./", "index.html", "theme.css", "new-look.css", "new-look.js","ui-plus.js", "safety.js", "push.js", "push-native.js", "random-call.js", "visitors.js", "people-search.js", "chat-plus.js", "feed-plus.js", "rooms-plus.js", "me-plus.js", "settings-plus.js", "wallet-plus.js", "live-look.js", "native-config.js", "apple-iap.js", "apple-login.js", "auth-plus.js", "support.js", "swipe-back.js", "post-editor.js", "stories.js", "room-looks.js", "room-scenes.js", "room-create.js", "save-post.js", "share-apps.js", "room-ads.js", "live-notice.js","level-marks.js", "level-tags.js","levels.js","level-shows.js", "vip-frames.js", "shop.js", "pro.js","gifts-3d.js","id-tags.js", "id-tags-draw.js", "id-tags-more.js", "polish.js", "extras.js", "live-host.js", "pro-pages.js", "post-send.js", "post-studio.js", "post-activity.js", "pro-covers.js", "vip-frames-3d.js", "talk-bg.js","app.js", "places.js", "places-cities.js","video-light.js", "i18n.js", "topics.js", "gifts-local.js", "gift-fx.js", "ios-sound.js", "wallet.js", "coin-prices.js", "video-stats.js", "face-lenses.js", "top-gifters.js",
  "privacy.html", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
// 🖼️ photos box (kept on app updates); only the newest ~600 photos are kept so the phone's storage stays small
const MEDIA = "lt-media-v1", MEDIA_MAX = 600;
let trimT = 0;
function trimMedia() {
  clearTimeout(trimT);
  trimT = setTimeout(async () => {
    try { const box = await caches.open(MEDIA); const keys = await box.keys(); for (const k of keys.slice(0, Math.max(0, keys.length - MEDIA_MAX))) await box.delete(k); } catch {}
  }, 5000);
}
// 🏙️ the photos behind rooms and chats: each one is kept after the first time it is shown. A changed photo → bump this name.
const ROOM_PICS = "room-pics-1";
const FOREVER = ["cdn.jsdelivr.net", "fonts.gstatic.com", "fonts.googleapis.com"];

self.addEventListener("install", (e) => {
  if (IN_APP) { e.waitUntil(self.skipWaiting()); return; }
  // "no-cache" = ask the server about every file, but download only the ones that changed (an unchanged file is a tiny answer).
  // Two at a time and with low priority, so on weak internet the posts and pictures of the open app come first.
  e.waitUntil((async () => {
    const box = await caches.open(CACHE), left = [...SHELL];
    const worker = async () => {
      for (let u; (u = left.shift()); ) {
        const res = await fetch(new Request(u, { cache: "no-cache", priority: "low" }));
        if (!res.ok) throw new Error(u + " " + res.status);
        await box.put(u, res);
      }
    };
    await Promise.all([worker(), worker()]);
    await self.skipWaiting();
  })());
});
// 📚 the voice / database libraries and the fonts never change: they have their own box, kept on every app update
const LIBS = "lt-libs-v1";
async function moveLibs() {
  try {
    const box = await caches.open(LIBS);
    for (const k of await caches.keys()) {
      if (!k.startsWith("talk-together-")) continue;
      const old = await caches.open(k);
      for (const r of await old.keys()) if (FOREVER.includes(new URL(r.url).hostname) && !(await box.match(r))) await box.put(r, await old.match(r));
    }
  } catch {}
}

self.addEventListener("activate", (e) => {
  e.waitUntil(
    moveLibs().then(() => caches.keys())
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== LIBS && k !== "lt-next-v1" &&k !== GIFTS && k !== MEDIA && k !== "lt-videos-v1" && k !== "lt-prefs" && !k.startsWith("vip-frames") && k !== ROOM_PICS && k !== "gift-media-v1").map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
  // ⚡ the big gift videos come when the app says the internet is free (see "free" below), never while somebody looks at the feed
});
// 📶 weak internet: the phone says so (Android), or the app measured it (polish.js tells us)
let slowNet = false;
const isSlow = () => { const c = self.navigator && navigator.connection; return slowNet || !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ""))); };
// fetch the gift files that are not saved yet, one by one (a missing file never stops the others).
// On weak internet they wait (a gift not saved yet still plays: it then loads when it is sent).
let free = false, giftJob = null;   // free = nobody looks at the feed now · giftJob = stops the download that runs
async function saveGifts() {
  if (IN_APP || giftJob || !free) return;
  const job = giftJob = new AbortController(), off = () => job.signal.aborted;
  try {
    try { const r = await (await caches.open("lt-prefs")).match("net.json"); if (r) slowNet = !!(await r.json()).slow; } catch {}
    const box = await caches.open(GIFTS);
    for (const f of GIFT_FILES) {
      try {
        if (off() || isSlow()) return;
        if (await box.match(f)) continue;
        await new Promise((r) => setTimeout(r, 1500));   // a breath between big files, so the app's own requests go first
        if (off()) return;
        const res = await fetch(f, { cache: "no-store", signal: job.signal });
        if (res.ok) await box.put(f, res);
      } catch {}
    }
  } finally { if (giftJob === job) giftJob = null; }
}

function save(req, res, name = CACHE) {
  if (res && res.status !== 206 && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(name).then((c) => c.put(req, copy)).catch(() => {}); }
  return res;
}

// 🔔 a notification arrived from our server (send-push)
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  const scope = self.registration.scope;
  // the server may write our new or our old address in its links: the part after it is opened here, at the address this app runs on
  const here = (u) => { for (const s of [scope, "https://learntogetherlive.com/", "https://dubra0.github.io/learn-together/"]) if (typeof u === "string" && u.startsWith(s)) return scope + u.slice(s.length); return scope; };
  e.waitUntil((async () => {
    // 🔇 a chat I muted: the notification still comes, but silently (no sound, no buzz)
    let quiet = false;
    try {
      const r = await (await caches.open("lt-prefs")).match("muted.json");
      const list = r ? await r.json() : [];
      quiet = typeof d.tag === "string" && d.tag.startsWith("dm-") && Array.isArray(list) && list.includes(d.tag.slice(3));
    } catch {}
    try { if (Number.isFinite(d.count)) await (d.count ? self.navigator.setAppBadge?.(d.count) : self.navigator.clearAppBadge?.()); } catch {}   // 🔢 the number on the app's picture
    await self.registration.showNotification(d.title || "Learn Together", {
      body: d.body || "",
      icon: d.icon || scope + "icons/icon-192.png",
      badge: scope + "icons/icon-192.png",
      tag: d.tag || undefined,
      renotify: !!d.tag && !quiet,
      silent: quiet,
      data: { url: here(d.url) },
    });
  })());
});
// windows that told us they are the installed app (home-screen icon), not a browser tab
const appWindows = new Set();
self.addEventListener("message", (e) => {
  if (e.data?.type === "standalone" && e.source?.id) appWindows.add(e.source.id);
  if (e.data?.type === "net") { const was = slowNet; slowNet = !!e.data.slow; if (was && !slowNet) e.waitUntil(saveGifts()); }
  // 📶 the app: the feed is open (stop, the internet is for the posts) / another section is open (the gift videos may come)
  if (e.data?.type === "free") { free = !!e.data.on; if (free) e.waitUntil(saveGifts()); else { giftJob?.abort(); giftJob = null; } }
});

// tapping it opens the INSTALLED app at the right place (a chat, a live, a profile) — never a browser tab with the link on top
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data?.url || self.registration.scope;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const app = wins.find((w) => appWindows.has(w.id));
    if (app) {
      try { await app.focus(); } catch {}
      app.postMessage({ type: "open", url }); // open the chat/live inside the running app, no reload
      return;
    }
    // app not open: openWindow launches the installed app (Android opens in-scope links in the app)
    await self.clients.openWindow(url);
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // fixed-version libraries + fonts: saved copy first (instant), internet only the first time
  if (FOREVER.includes(url.hostname) && !url.pathname.endsWith(".task")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => save(req, res, LIBS))));
    return;
  }
  // 🎬 gift videos the admin added (stored on Supabase): saved on the phone after the first time,
  // so each phone downloads each video only once (saves internet and the Supabase free quota)
  if (url.pathname.includes("/storage/v1/object/public/gift-videos/")) {
    if (req.headers.has("range")) return;
    e.respondWith(caches.open(GIFTS).then(async (box) => {
      const hit = await box.match(url.href);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.status === 200) box.put(url.href, res.clone()).catch(() => {});
      return res;
    }));
    return;
  }
  // 🖼️ profile photos, post photos, video pictures, story photos and gift pictures: kept on the phone, so each one is
  // downloaded only once (a new profile photo gets a new address ?v=…, so a change still shows at once)
  if (/\/storage\/v1\/object\/public\/(avatars|gift-images)\//.test(url.pathname) && !req.headers.has("range")) {
    e.respondWith(caches.open(MEDIA).then(async (box) => {
      const hit = await box.match(url.href);
      if (hit) return hit;
      // asked as "cors" so the saved copy is small (a "no-cors" copy counts as ~7 MB of the phone's storage)
      let res;
      try { res = await fetch(url.href, { mode: "cors", credentials: "omit" }); } catch { return fetch(req); }
      if (res.ok && res.status === 200) { box.put(url.href, res.clone()).then(trimMedia).catch(() => {}); }
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin || IN_APP) return;
  if (/^\/(p|u)\//.test(url.pathname)) return;   // 🔗 the page of a shared link (share.html, made by the Cloudflare Worker): always straight from the internet

  // 💎 frames: the videos are kept by vip-frames.js itself; the still pictures are kept here after the first time
  if (/\/frames\//.test(url.pathname)) return;
  if (/\/(frame|room)-pics\//.test(url.pathname)) {
    e.respondWith(caches.open(/\/room-pics\//.test(url.pathname) ? ROOM_PICS : "vip-frames-pics-1").then(async (box) => {
      const hit = await box.match(url.href); if (hit) return hit;
      const res = await fetch(req); if (res.ok && res.status === 200) box.put(url.href, res.clone()).catch(() => {});
      return res;
    }));
    return;
  }

  // 🎁 gift videos / sounds: the saved copy first (instant, no internet), the internet only if it isn't saved yet.
  // A video asking for just a part of the file (Range) goes straight to the internet — a saved whole file can't answer that.
  if (/\/(gifts|sounds)\//.test(url.pathname)) {
    if (req.headers.has("range")) return;
    e.respondWith(caches.open(GIFTS).then(async (box) => {
      const key = url.pathname.slice(url.pathname.indexOf(/\/gifts\//.test(url.pathname) ? "gifts/" : "sounds/"));
      const hit = await box.match(key);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.status === 200) box.put(key, res.clone()).catch(() => {});
      return res;
    }));
    return;
  }

  // ⚡ app files (js / css / icons): the saved copy, with NO question to the internet. (Before, every opening asked the
  // server about all ~50 files again; on weak internet that stood in front of the posts.) A new version still arrives:
  // every upload changes CACHE above, so the new service worker brings the changed files and the app reloads itself once.
  // The admin pages are not part of the app: for them the newest file, as before.
  if (req.mode !== "navigate" && /\.(js|css|png|svg|json)$/i.test(url.pathname)) {
    const admin = /\/admin[^/]*\.html/.test(req.referrer || "");
    e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => {
      if (hit && !admin) return hit;
      return fetch(new Request(req, { cache: "no-cache" })).then((res) => save(req, res)).catch(() => hit || Response.error());
    }));
    return;
  }

  // ⚡ opening the app: the saved page at once, no waiting for the internet. A new upload changes CACHE above, and the
  // new service worker brings the new page together with all its files (app.js then reloads once).
  if (req.mode === "navigate" && /\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then((c) => c.match("index.html")).then((hit) => hit || fetch(req).catch(() => Response.error())));
    return;
  }

  // other pages (privacy, admin…): newest from the internet, but don't wait more than 1.5 s for it
  e.respondWith(new Promise((resolve) => {
    let done = false;
    const fallback = () => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html"));
    const timer = setTimeout(() => fallback().then((r) => { if (r && !done) { done = true; resolve(r); } }), 1500);
    // "no-cache" = always ask the server if the file changed (a tiny check), so an update shows at once
    // (a page opening can't carry extra options, so for pages we ask by address)
    fetch(req.mode === "navigate" ? new Request(req.url, { cache: "no-cache", credentials: "same-origin" }) : new Request(req, { cache: "no-cache" })).then((res) => {
      save(req, res);
      if (!done) { done = true; clearTimeout(timer); resolve(res); }
    }).catch(() => {
      clearTimeout(timer);
      if (!done) fallback().then((r) => { done = true; resolve(r || Response.error()); });
    });
  }));
});
