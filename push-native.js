/* =====================================================================
   🔔 Notifications inside the Android app (Firebase) and the iPhone app (Apple's own service, APNs)
   - the phone apps can't use Web Push (push.js), so here the phone gets a token from Google / Apple,
     the token is saved in Supabase (claim_push_device), and the server function "clever-task"
     sends the same notifications to it: follow, live, message, gift
   - tapping a notification opens the live / chat / profile INSIDE the app (never a browser)
   - does nothing on the website (push.js keeps working there)
   Uses globals from app.js / push.js: sb, me, uiLang, store, toast, t, esc, openDeepLink.
   ===================================================================== */
"use strict";
(function () {
  const C = window.Capacitor;
  const platform = (() => { try { return C?.isNativePlatform?.() ? C.getPlatform() : "web"; } catch { return "web"; } })();
  const isIOS = platform === "ios";
  if ((platform !== "android" && !isIOS) || !window.Push) return;
  if (isIOS && !C.Plugins?.PushNotifications) return;   // an older iPhone app without the plugin

  // the app has no bundled @capacitor/core, so talk to the native plugin straight through the bridge
  const native = (name) => {
    if (typeof C.registerPlugin === "function") return C.registerPlugin(name);
    if (C.Plugins && C.Plugins[name]) return C.Plugins[name];
    return new Proxy({}, { get: (_, m) => (opts) => C.nativePromise(name, String(m), opts || {}) });
  };
  const P = native("PushNotifications");
  const lang = () => (typeof uiLang === "string" ? uiLang : "en").slice(0, 8);
  const signedIn = () => typeof me !== "undefined" && !!me && typeof sb !== "undefined" && !!sb;
  const get = (k) => { try { return store.get(k); } catch { return null; } };
  const set = (k, v) => { try { store.set(k, v); } catch {} };

  let token = null, waitingLink = null;

  // a tapped notification: open its place inside the app (after sign-in, if the app was closed)
  function openLink(url) {
    let q = "";
    try { q = new URL(url).search; } catch { return; }
    if (signedIn() && typeof openDeepLink === "function") { try { openDeepLink(q); } catch {} }
    else waitingLink = q;
  }
  setInterval(() => {
    if (waitingLink && signedIn() && typeof openDeepLink === "function") { const q = waitingLink; waitingLink = null; try { openDeepLink(q); } catch {} }
  }, 700);

  async function saveToken() {
    if (!token || !signedIn()) return;
    try { await sb.rpc("claim_push_device", { p_token: token, p_platform: platform, p_lang: lang() }); } catch (e) { console.warn("push token", e); }
    if (quietReady) try { await sb.rpc("push_device_quiet", { p_token: token }); } catch {}   // this app can show the number and take it away again
  }

  /* 🔢 the number on the app's picture on the phone (new messages, likes, comments). The server raises it when something new comes;
     when I have read things here it must go down again: on the iPhone the server sends the new number, on Android the lines go away. */
  let quietReady = isIOS, last = null, numT = 0;
  function number(n) {
    const before = last; last = n;
    if (!signedIn() || (before !== null && n >= before)) return;
    if (before === null) {   // the app was just opened: only when nothing is new, a few times a day at most (it was perhaps read on another phone)
      if (n || Date.now() - Number(get("numAt") || 0) < 4 * 3600e3) return;
      set("numAt", String(Date.now()));
    }
    clearTimeout(numT);
    numT = setTimeout(() => {
      if (!last) try { P.removeAllDeliveredNotifications()?.catch?.(() => {}); } catch {}   // everything is read: the lines and the number go away at once
      else if (isIOS) sb.functions.invoke(PUSH_FN, { body: { action: "badge" } }).catch(() => {});
    }, 2500);
  }

  // listeners first: a tap that opened the app is kept by Android until we listen
  (async () => {
    try {
      await P.addListener("registration", (r) => { token = r?.value || null; saveToken(); });
      await P.addListener("registrationError", (e) => console.warn("push register", e));
      await P.addListener("pushNotificationActionPerformed", (a) => { const u = a?.notification?.data?.url; if (u) openLink(u); });
      // Android: one loud channel, so notifications pop up at the top of the screen with sound (iPhone has no channels)
      if (!isIOS) await P.createChannel({ id: "lt_default", name: "Learn Together", description: "Live, messages, gifts, follows", importance: 5, visibility: 1, vibration: true });
      // likes and comments: a quiet line without sound and without a pop-up (Android needs a line for the number on the app's picture)
      if (!isIOS) { await P.createChannel({ id: "lt_quiet", name: "Likes and comments", importance: 2, visibility: 1, vibration: false }); quietReady = true; if (token) saveToken(); }
    } catch (e) { console.warn("push setup", e); }
  })();

  async function permission(ask) {
    try {
      let p = await P.checkPermissions();
      if (ask && p?.receive !== "granted" && p?.receive !== "denied") p = await P.requestPermissions();
      return p?.receive || "denied";
    } catch { return "denied"; }
  }

  async function enable() {
    const p = await permission(true);
    if (p !== "granted") { toast(t("pn_blocked")); return false; }
    try { await P.register(); } catch (e) { toast(t("pn_fail") + (e?.message || e)); return false; }
    set("pushOn", "1");
    toast(t("pn_done"));
    return true;
  }
  async function disable() {
    try { if (token && signedIn()) await sb.rpc("remove_push_device", { p_token: token }); } catch {}
    try { await P.unregister(); } catch {}
    token = null;
    set("pushOn", "0");
    toast(t("pn_offDone"));
  }
  async function isOn() { return get("pushOn") !== "0" && (await permission(false)) === "granted"; }

  // the friendly "turn on?" card (same look as on the website)
  async function ask() {
    if ((await permission(false)) === "granted") return;
    if (get("pushOn") === "0" || Date.now() < Number(get("pushAskLater") || 0)) return;
    if (isIOS) {   // iPhone: Apple's own question straight away (Apple doesn't like a "not now" card in front of it); it shows only once
      if ((await permission(true)) === "granted") { set("pushOn", "1"); try { await P.register(); } catch {} }
      return;
    }
    if (document.getElementById("push-ask")) return;
    const card = document.createElement("div");
    card.id = "push-ask";
    card.innerHTML = `<div class="pa-ic">🔔</div><div class="pa-t"><b>${esc(t("pn_title"))}</b></div>
      <div class="pa-b"><button type="button" class="btn sm" id="pa-on">${esc(t("pn_on"))}</button><button type="button" class="btn sm line" id="pa-later">${esc(t("pn_later"))}</button></div>`;
    document.body.appendChild(card);
    card.querySelector("#pa-on").addEventListener("click", async () => { card.remove(); await enable(); });
    card.querySelector("#pa-later").addEventListener("click", () => { set("pushAskLater", String(Date.now() + 7 * 24 * 3600e3)); card.remove(); });
  }

  // after sign-in: notifications already allowed → refresh the token quietly; otherwise ask once
  const wait = setInterval(async () => {
    if (!signedIn()) return;
    clearInterval(wait);
    if (get("pushOn") !== "0" && (await permission(false)) === "granted") { try { await P.register(); } catch {} }
    else setTimeout(ask, 6000);
  }, 1500);
  // signed in as someone else on this phone → the token now belongs to them
  let lastMe = null;
  setInterval(() => { const id = signedIn() ? me.id : null; if (id && id !== lastMe) { lastMe = id; saveToken(); } }, 3000);

  window.Push = { ...window.Push, enable, disable, isOn, ask, number };
})();
