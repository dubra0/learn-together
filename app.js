/* =====================================================================
   Learn Together — app logic (v3 "Pro")
   ⚙️ Only CONFIG needs changing. Publishable/anon key ONLY — never a secret key.
   ===================================================================== */
"use strict";

const CONFIG = {
  SUPABASE_URL: "https://vjuqtzhefxpiqsmasfkb.supabase.co",
  SUPABASE_KEY: "sb_publishable_hs16UKvg16dApnabYQM9Cw_l2S-_XAU",
  FUNCTION: "smooth-worker", // the Supabase Edge Function that gives voice passes
};

/* ---------- languages people can practice (shown in their own name) ---------- */
const LANGS = {
  en: "🇬🇧 English", ar: "🇸🇦 العربية", es: "🇪🇸 Español", fr: "🇫🇷 Français", de: "🇩🇪 Deutsch",
  tr: "🇹🇷 Türkçe", fa: "🇮🇷 فارسی", ckb: "☀️ کوردی (سۆرانی)", kmr: "☀️ Kurdî (Kurmancî)",
  it: "🇮🇹 Italiano", pt: "🇵🇹 Português", ru: "🇷🇺 Русский", zh: "🇨🇳 中文", ja: "🇯🇵 日本語",
  ko: "🇰🇷 한국어", hi: "🇮🇳 हिन्दी", nl: "🇳🇱 Nederlands", sv: "🇸🇪 Svenska",
};
const LEVEL_CODES = { beginner: "A1–A2", intermediate: "B1–B2", advanced: "C1–C2" };

/* ---------- small helpers ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
// ⚡ what a page showed last time, kept on this phone for this account: it shows at once when the page opens again,
// and the fresh answer of the server takes its place quietly (only when something changed)
const Keep = {
  key: (k) => `keep1_${k}_${me?.id || ""}`,
  get(k, days = 14) { try { const o = JSON.parse(localStorage.getItem(Keep.key(k)) || "null"); return o && Date.now() - o.at < days * 864e5 ? o.v : null; } catch { return null; } },
  set(k, v) { if (me) try { localStorage.setItem(Keep.key(k), JSON.stringify({ at: Date.now(), v })); } catch {} },
  clear() { try { Object.keys(localStorage).filter((k) => k.startsWith("keep1_")).forEach((k) => localStorage.removeItem(k)); } catch {} },
};
// 🏳️ a country as its flag (goes into innerHTML). Kurdistan ("KD", our own code) has no emoji: it is drawn in places.js,
// and there Windows, which has no flags at all, gets a small font for them
const flag = (cc) => {
  if (!/^[A-Z]{2}$/.test(cc || "")) return "";
  if (cc === "KD") return `<lt-flag class="kd" role="img" aria-label="Kurdistan"></lt-flag>`;
  const f = String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  return /Windows/.test(navigator.userAgent) ? `<lt-flag>${f}</lt-flag>` : f;
};
const AVATAR_PREFIX = CONFIG.SUPABASE_URL + "/storage/v1/object/public/avatars/";
// only our own storage, and only plain URL letters (no quotes, spaces or brackets that could break out of HTML / CSS)
const SAFE_URL_CHARS = /^[A-Za-z0-9\-._~\/:%?=&+]+$/;
const safeAvatar = (u) => (typeof u === "string" && u.startsWith(AVATAR_PREFIX) && u.length < 500 && SAFE_URL_CHARS.test(u) && !u.includes("..") ? u : "");
function avHtml(name, url, size = "sm") {
  const inner = safeAvatar(url) ? `<img src="${esc(url)}" alt="" loading="lazy">` : esc([...(name || "?")][0] || "?");
  return `<span class="av ${size}">${inner}</span>`;
}
function partMeta(p) { try { return JSON.parse(p.metadata || "{}"); } catch { return {}; } }
// 🔒 the name and photo of somebody in a live: from their real profile when this phone knows it. (What their own phone
// says in the live can be changed by them, so another person's name could be shown there.)
const pKnown = (p) => (p?.identity ? (p.identity === me?.id ? profile : profileCache.get(p.identity)) : null) || null;
const pName = (p) => pKnown(p)?.name || p?.name || t("guest");
const pPhoto = (p) => { const k = pKnown(p); return k && "avatar_url" in k ? k.avatar_url : partMeta(p || {}).avatar; };

/* ---------- interface language ---------- */
function pickUiLang() {
  const saved = store.get("uiLang");
  if (saved && I18N[saved]) return saved;
  // 🌐 the app's main language is English; anyone can pick another one in ⚙️ Settings (that choice is kept)
  return "en";
}
let uiLang = pickUiLang();
const t = (key, vars) => {
  let s = (I18N[uiLang] && I18N[uiLang][key]) ?? I18N.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
};
const levelLabel = (lv) => `${t(lv)} (${LEVEL_CODES[lv] || ""})`;
const langOptions = (sel, withEmpty) =>
  (withEmpty ? `<option value="">${esc(t("choose"))}</option>` : "") +
  Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(v)}</option>`).join("");
const levelOptions = (sel) => Object.keys(LEVEL_CODES).map((k) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(levelLabel(k))}</option>`).join("");
const uiLangOptions = () => Object.entries(UI_LANGS).map(([k, v]) => `<option value="${k}" ${k === uiLang ? "selected" : ""}>🌐 ${esc(v)}</option>`).join("");

function setUiLang(l) {
  uiLang = l; store.set("uiLang", l);
  for (const k in tabShownAt) delete tabShownAt[k];   // the sections that were opened before are drawn again in the new language
  applyI18n();
}
function applyI18n() {
  document.documentElement.lang = uiLang;
  document.documentElement.dir = RTL.has(uiLang) ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  $("#ob-lang").innerHTML = uiLangOptions();
  const keepLang = $("#room-lang").value, keepLevel = $("#room-level").value;
  $("#room-lang").innerHTML = langOptions(keepLang || "en");
  $("#room-level").innerHTML = levelOptions(keepLevel || "beginner");
  if (!$("#screen-onboarding").hidden) renderOnboarding();
  if (!$("#screen-main").hidden) renderTab(true);
  if (currentRoom) { setRoomHeader(currentRoom); renderPeople(); renderTopic(); }
}

/* ---------- ✋ holding a finger on the screen never selects, copies or saves anything (the boxes you type in work normally).
   The app's own hold menus (a message, a post, my story) listen to the same event and still open. ---------- */
const isTyping = (el) => !!(el?.nodeType === 3 ? el.parentElement : el)?.closest?.("input, textarea, [contenteditable]");
for (const ev of ["contextmenu", "selectstart", "dragstart", "copy", "cut"]) document.addEventListener(ev, (e) => { if (!isTyping(e.target)) e.preventDefault(); }, true);

/* ---------- toast ---------- */
let toastTimer;
function toast(msg, actionLabel, action, who) {   // who: the person it is about → their photo stands beside the words
  const el = $("#toast");
  // 🔒 the server's spam brake (update-20): say it in people's words
  if (/slow_down/.test(String(msg))) msg = ({ ckb: "⏳ زۆر خێرایت، کەمێک چاوەڕێ بکە و دووبارە هەوڵ بدەرەوە.", ar: "⏳ أنت سريع جداً، انتظر قليلاً ثم حاول مجدداً." }[uiLang]) || "⏳ Too fast — wait a moment and try again.";
  el.classList.toggle("act", !!actionLabel || !!who);
  el.innerHTML = (who ? avHtml(who.name, who.avatar_url, "sm") : "") + `<span class="tx">${esc(msg)}</span>` + (actionLabel ? `<button type="button">${esc(actionLabel)}</button>` : "");
  if (actionLabel) el.querySelector("button").onclick = () => { el.classList.remove("show"); action(); };
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), actionLabel ? 7000 : 3500);
}
/* thin moving line at the top while something is loading (only shows if it takes longer than 0.3 s) */
(() => {
  const bar = document.createElement("div");
  bar.id = "net-bar";
  bar.style.cssText = "position:fixed;top:0;left:0;right:0;height:3px;z-index:100000;pointer-events:none;opacity:0;transition:opacity .2s;" +
    "background:linear-gradient(90deg,transparent,#8b5cf6,#3b82f6,transparent);background-size:50% 100%;background-repeat:no-repeat;animation:netbar 1s linear infinite";
  const st = document.createElement("style");
  st.textContent = "@keyframes netbar{from{background-position:-50% 0}to{background-position:150% 0}}";
  document.head.appendChild(st); document.body.appendChild(bar);
  let busy = 0, timer = 0;
  const upd = () => { clearTimeout(timer); if (busy > 0) timer = setTimeout(() => (bar.style.opacity = 1), 300); else bar.style.opacity = 0; };
  const f0 = window.fetch.bind(window);
  window.fetch = (...a) => {
    const url = String(a[0]?.url || a[0] || "");
    if (!/supabase\.co\/(rest|functions|storage)/.test(url)) return f0(...a); // only data requests, not the live itself
    busy++; upd();
    return f0(...a).finally(() => { busy--; upd(); });
  };
})();
// weak internet (2G/3G or "data saver" on): load videos in the feed only when they are about to play
// weak internet: what the phone says (Android), or what polish.js measured last time (iPhone doesn't say)
// (polish.js measures again while the app is open and changes it, so no restart is needed)
let slowNet = (() => { const c = navigator.connection; if (c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ""))) return true; try { return localStorage.getItem("lt_slow") === "1"; } catch { return false; } })();

function errText(code, fallback) { return code && I18N.en["e_" + code] ? t("e_" + code) : (code || fallback || ""); }

/* ---------- screens + bottom sheet ---------- */
function show(id) {
  if (window.Shop?.isTab()) Shop.close(true, true);   // 🛒 the shop section gives way to any page that opens
  if (window.callTab?.()) closeRandomCall(true);      // 📞 the call section too (never a call that is going on)
  if (id !== "screen-main") pauseReels();
  document.querySelectorAll("body > .screen").forEach((s) => (s.hidden = s.id !== id));
  wakeSoon();   // 🔆 does this page keep the screen on?
  document.getElementById("boot")?.remove();   // the loading look is no longer needed
  window.scrollTo(0, 0);
  // 🔄 remember the page, so a refresh opens it again
  try {
    if (typeof me !== "undefined" && me) {
      const tab = typeof currentTab !== "undefined" ? currentTab : "feed";
      if (id === "screen-dm" && typeof dmWith !== "undefined" && dmWith?.id) savePage({ tab, screen: "dm", id: dmWith.id });
      else if (id === "screen-profile" && typeof pfId !== "undefined" && pfId) savePage({ tab, screen: "profile", id: pfId });
      else if (id === "screen-room") savePage({ tab: "rooms" });
      else savePage({ tab });
    }
  } catch {}
}
function openSheet(html) {
  $("#sheet").classList.remove("compact", "cm-mode", "mo-mode");
  $("#sheet-body").innerHTML = html;
  $("#sheet").hidden = false; $("#sheet-backdrop").hidden = false;
}
function closeSheet() { $("#sheet").hidden = true; $("#sheet-backdrop").hidden = true; }
$("#sheet-backdrop").addEventListener("click", closeSheet);
document.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => goMain()));

/* ---------- state ---------- */
let sb = null, me = null, profile = null, isAdmin = false;
let lk = null, currentRoom = null, currentCode = null, listChannel = null, practiceTimer = null;
let currentTab = "feed", roomFilter = "", roomLevel = "";
let wayBack = [];   // ◀ the profiles and follower lists behind the page on the screen (see markWay)
const following = new Set(), blocked = new Set(), profileCache = new Map();
const myFollowers = new Set(); // people who follow me

/* =====================================================================
   Start
   ===================================================================== */
applyI18n();
const configured = !CONFIG.SUPABASE_URL.startsWith("PASTE") && !CONFIG.SUPABASE_KEY.startsWith("PASTE");
if (!configured) show("screen-setup"); else init();

// ⚡ who was signed in last time, read straight from the phone. (sb.auth.getSession() can't be used for this: when the app
// was closed for more than an hour it first asks the server for a new pass, and nothing showed until the answer came.)
const SESSION_KEY = "sb-" + new URL(CONFIG.SUPABASE_URL).hostname.split(".")[0] + "-auth-token";
function savedStart() {
  try {
    const q = new URLSearchParams(location.search);
    if ((q.get("code") && !q.get("room")) || q.get("error") || /access_token=|error=/.test(location.hash)) return null;   // coming back from a sign-in page
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"), o = JSON.parse(localStorage.getItem("me_profile_v1") || "null");
    return s?.user?.id && s.refresh_token && o?.p && o.id === s.user.id ? { user: s.user, p: o.p } : null;
  } catch { return null; }
}
// all app files are read (so the first page is drawn complete, and its design never changes a moment later)
const pageReady = new Promise((r) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => r(), { once: true }) : r()));

// 🚪 the sign-in on this phone really ended while the app is open (the password was changed on another phone, …).
// Before, the app went on looking normal, but the server answered it like a stranger: the lives, chats and follows were
// simply empty, with no error. Now it opens the sign-in page. In a live: only after the live, never in the middle of it.
let leavingApp = false;
function signInEnded() {
  if (leavingApp || !me || store.get(SESSION_KEY)) return;
  if (lk && currentRoom) return void setTimeout(signInEnded, 5000);
  leavingApp = true;
  try { localStorage.removeItem("me_profile_v1"); } catch {}
  location.reload();
}
// out on THIS phone only — before, logging out on one phone also threw the person out on all their other phones
const signOutHere = () => { leavingApp = true; Keep.clear(); return sb.auth.signOut({ scope: "local" }).catch(() => {}); };

async function init() {
  sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") setTimeout(signInEnded, 300); });   // not inside the callback: supabase waits for it
  await null;   // let the rest of this file be read first
  // ⚡ refresh / reopen: if this phone already knows me, open the app at once from what it saved,
  // and check with the server quietly behind it (before: a blank screen until 4–5 server answers came back)
  {
    const kept = savedStart();
    if (kept) {
      await Promise.all([pageReady, nextPicsLoad()]);
      me = kept.user; profile = kept.p; profileCache.set(profile.id, profile);
      enterApp();
      (async () => {
        const { data: { session: now } } = await sb.auth.getSession();
        if (!now) {
          // the sign-in really ended (supabase forgot it) → start fresh. Only no internet → stay in the app.
          if (!store.get(SESSION_KEY)) { try { localStorage.removeItem("me_profile_v1"); } catch {} location.reload(); }
          return;
        }
        const { data: u, error: ue } = await sb.auth.getUser();
        // only a real "this account is gone" answer signs out — no internet must never sign anyone out
        if (ue && (ue.status === 401 || ue.status === 403 || /not found|invalid|expired/i.test(ue.message || ""))) {
          try { localStorage.removeItem("me_profile_v1"); } catch {}
          await signOutHere(); location.reload(); return;
        }
        if (!u?.user) return;
        me = u.user;
        await loadMyProfile();
        if (!profile) return;
        renderTopbar();
        if (currentTab === "me" && !$("#screen-main").hidden) renderMeTab();
      })().catch(() => {});
      return;
    }
  }
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    // the phone may remember a sign-in for an account that was deleted: forget it and start fresh
    const { data: u, error: ue } = await sb.auth.getUser();
    if (ue || !u?.user) { await signOutHere(); leavingApp = false; }
    else { me = u.user; await loadMyProfile(); }
  }
  await pageReady;   // the sign-in page (auth-plus.js) is read first: the old registration form never shows for a moment
  if (me && profile) return enterApp();
  if (!store.get("onboarded")) { obIndex = 0; renderOnboarding(); show("screen-onboarding"); }
  else show("screen-name");
}

// create my profile row, or update it if it already exists
// (insert + update instead of upsert: the id column is locked against updates on purpose)
async function saveProfileRow(row) {
  let r = await sb.from("profiles").insert(row).select().single();
  if (r.error && r.error.code === "23505") {
    const { id, ...rest } = row;
    r = await sb.from("profiles").update(rest).eq("id", id).select().single();
  }
  return r;
}

async function loadMyProfile() {
  const { data } = await sb.from("profiles").select("*").eq("id", me.id).maybeSingle();
  profile = data;
  if (!profile && me.is_anonymous && me.user_metadata?.name) {
    // user from an older version (no email / Google / Apple): create the profile from what we know.
    // Not for Google: it also sends a name, and the person must first pick a name and give the date of birth (18+)
    const row = { id: me.id, name: String(me.user_metadata.name).slice(0, 40), avatar_url: safeAvatar(me.user_metadata.avatar_url) || null };
    let ins = await saveProfileRow(row);
    // that name belongs to someone else now: keep it, with a few numbers after it
    if (/name_taken/.test(ins.error?.message || "")) ins = await saveProfileRow({ ...row, name: row.name.slice(0, 34) + " " + Math.floor(1000 + Math.random() * 9000) });
    profile = ins.data || null;
  }
  if (profile) profileCache.set(profile.id, profile);
  // ⚡ kept on this phone so the next opening / refresh shows the app at once
  try { if (profile) localStorage.setItem("me_profile_v1", JSON.stringify({ id: me.id, at: Date.now(), p: profile })); } catch {}
}

/* =====================================================================
   Onboarding
   ===================================================================== */
const OB = [
  { art: "🎙️", title: "ob1Title" },
  { art: "✋", title: "ob2Title" },
  { art: "🔥", title: "ob3Title" },
];
let obIndex = 0;
function renderOnboarding() {
  const s = OB[obIndex];
  $("#ob-slide").innerHTML = `<div class="ob-art">${s.art}</div><h1>${esc(t(s.title))}</h1>`;
  $("#ob-dots").innerHTML = OB.map((_, i) => `<i class="${i === obIndex ? "on" : ""}"></i>`).join("");
  $("#ob-next").textContent = obIndex === OB.length - 1 ? t("getStarted") : t("next");
}
function finishOnboarding() { store.set("onboarded", "1"); show("screen-name"); }
$("#ob-next").addEventListener("click", () => { if (obIndex < OB.length - 1) { obIndex++; renderOnboarding(); } else finishOnboarding(); });
$("#ob-skip").addEventListener("click", finishOnboarding);
$("#ob-lang").addEventListener("change", (e) => setUiLang(e.target.value));

/* =====================================================================
   Profile photos
   ===================================================================== */
let photoTarget = null, pendingPhoto = null;
function pickPhoto(target) { photoTarget = target; $("#photo-input").value = ""; $("#photo-input").click(); }
$("#name-photo-btn").addEventListener("click", () => pickPhoto("name"));
$("#edit-photo-btn").addEventListener("click", () => pickPhoto("edit"));
$("#photo-input").addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  if (photoTarget === "gallery") return addGalleryPhoto(f);
  if (photoTarget === "avatar" || photoTarget === "cover") return saveProfileImage(f, photoTarget);
  if (photoTarget === "post") {
    clearComposeVideo();
    composePhoto = f;
    $("#compose-img").src = URL.createObjectURL(f);
    $("#compose-preview").hidden = false;
    composeEdit = null; showComposeEdit();
    editComposeMedia();   // ✂️ open the editor right away (texts on the photo)
    return;
  }
  pendingPhoto = f;
  const box = photoTarget === "edit" ? "#edit-photo-preview" : "#name-photo-preview";
  $(box).innerHTML = `<img src="${URL.createObjectURL(f)}" alt="">`;
});
// square = profile picture (256×256); otherwise keep the shape, longest side max px
function shrinkPhoto(file, max = 256, square = true) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      if (square) {
        const s = Math.min(img.width, img.height), d = Math.min(max, s);
        c.width = c.height = d;
        c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, d, d);
      } else {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      }
      URL.revokeObjectURL(img.src);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("image"))), "image/jpeg", square ? 0.85 : 0.8);
    };
    img.onerror = () => reject(new Error("image"));
    img.src = URL.createObjectURL(file);
  });
}
async function uploadPhoto(file) {
  const path = `${me.id}/avatar.jpg`, big = `${me.id}/avatar-big.jpg`, box = sb.storage.from("avatars");
  const put = async (to, max) => box.upload(to, await shrinkPhoto(file, max), { upsert: true, contentType: "image/jpeg", cacheControl: "604800" });
  // 🔍 a second, sharp copy: only opened when somebody taps the photo on the profile (viewFace)
  const [up, upBig] = await Promise.all([put(path, 256), put(big, 960).catch((error) => ({ error }))]);
  if (up.error) throw up.error;
  if (upBig.error) box.remove([big]).catch(() => {});   // never leave an older big photo behind the new small one
  return sb.storage.from("avatars").getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
}

/* =====================================================================
   Sign up (name + age)
   ===================================================================== */
$("#name-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#name-input").value.trim();
  if (name.length < 2) return toast(t("nameShort"));
  if (!$("#age-check").checked) return toast(t("ageRequired"));
  const btn = e.submitter; if (btn) btn.disabled = true;
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
      const res = await sb.auth.signInAnonymously({ options: { data: { name } } });
      if (res.error) throw res.error;
      me = res.data.user;
    } else me = session.user;
    const row = { id: me.id, name, ...window.Places?.row($("#name-place")) };   // male / female, flag, city: only what the person chose
    if (pendingPhoto) {
      try { row.avatar_url = await uploadPhoto(pendingPhoto); pendingPhoto = null; }
      catch (err) { console.error(err); toast(t("photoFail") + (err?.message || err)); }
    }
    const up = await saveProfileRow(row);
    if (up.error) throw up.error;
    profile = up.data; profileCache.set(profile.id, profile);
    store.set("onboarded", "1");
    enterApp();
  } catch (err) {
    console.error(err);
    toast(/name_taken/.test(err?.message || "") ? t("nameTaken") : /anonymous/i.test(err?.message || "") ? t("anonDisabled") : t("error") + (err?.message || err));
  } finally { if (btn) btn.disabled = false; }
});

/* =====================================================================
   Main app + tabs
   ===================================================================== */
async function enterApp() {
  if (profile?.banned) { toast(t("e_banned")); }
  else if (inAppBrowser()) {
    toast(t("inAppWarn"), t("copyLink"), async () => {
      try { await navigator.clipboard.writeText(location.href); toast(t("linkCopied")); } catch { prompt(t("copyLink"), location.href); }
    });
  }
  // people I follow / blocked: from the phone at once (when saved before), fresh from the server behind it
  const socialP = Promise.all([loadSocial(), checkAdmin()]).catch(() => {});
  if (!restoreSocial()) await socialP;
  restorePage();   // 🔄 a refresh opens the same page you were on (not always the feed)
  await sb.auth.getSession().catch(() => {});   // the live connections below need a valid pass (the page is already open)
  window.SettingsPlus?.cameBack?.();   // the account was going to be deleted, but the person is here again: it stays (update-80)
  subscribeRooms();
  subscribeMessages();
  refreshUnread().catch(() => {});
  subscribeFollows();
  subscribeBattles();
  subscribeGifts();
  checkNewFollowers().catch(() => {});
  // opened from a shared link?
  entered = true;
  const q = linkWaits || ourLink(window.LT_LINK) || location.search; linkWaits = ""; window.LT_LINK = "";
  openDeepLink(q);
}
/* 🔗 a link of ours (learntogetherlive.com/p/… a post, /u/… a person) was tapped somewhere on the phone: the iPhone / Android opens this
   app with it (from build 1.6 on; the address arrives in auth-plus.js, "appUrlOpen"). It waits until the person is inside the app. */
let linkWaits = "", entered = false;
function ourLink(url) {
  try {
    const u = new URL(url), m = u.pathname.match(/^\/(p|u)\/([A-Za-z0-9]{1,16})\/?$/);
    return !/^(www\.)?learntogetherlive\.com$/.test(u.hostname) ? "" : m ? `?${m[1]}=${m[2]}` : u.search;
  } catch { return ""; }
}
window.openAppLink = (url) => { const q = ourLink(url); if (!q) return; if (entered) openDeepLink(q); else linkWaits = q; };
// 🚫🔍 no zoom inside the app — iPhone ignores the viewport setting, so block its pinch gestures here
["gesturestart", "gesturechange", "gestureend"].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
// 🔔 a notification was tapped while the installed app was already open → open it inside the app
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type === "open" && typeof e.data.url === "string" && me) {
      try { openDeepLink(new URL(e.data.url).search); } catch {}
    }
  });
  // tell the service worker this window is the installed app (not a browser tab), so notifications open here
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone) navigator.serviceWorker.ready.then((r) => r.active?.postMessage({ type: "standalone" })).catch(() => {});
}
function openDeepLink(search) {
  const q = new URLSearchParams(search);
  const rid = q.get("room");
  const pid = Number(q.get("post"));
  const UUIDRE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const chatWith = q.get("chat"), userId = q.get("user"); // opened from a 🔔 notification
  if (rid) {
    history.replaceState(null, "", location.pathname);
    openRoomLink(rid, q.get("code"));
  } else if (pid || /^[A-Za-z0-9]{8,16}$/.test(q.get("p") || "")) {   // ?p=code (a shared link) or ?post=number (a notification, an older link)
    history.replaceState(null, "", location.pathname);
    openPostById(pid || q.get("p"));
  } else if (chatWith && UUIDRE.test(chatWith)) {
    history.replaceState(null, "", location.pathname);
    openDm(chatWith);
  } else if (userId && UUIDRE.test(userId)) {
    history.replaceState(null, "", location.pathname);
    openProfilePage(userId);
  } else if (/^\d{1,10}$/.test(q.get("u") || "") && window.MePlus) { // 🔗 a profile link with the short ID
    const u = q.get("u");
    history.replaceState(null, "", location.pathname);
    MePlus.openByPublic(u);
  }
}
async function loadSocial() {
  if (!(await sb.auth.getSession()).data.session) return;   // no internet: keep what the phone remembers
  const [f, b, fm] = await Promise.all([
    sb.from("follows").select("followee").eq("follower", me.id),
    sb.from("blocks").select("blocked").eq("blocker", me.id),
    sb.from("follows").select("follower").eq("followee", me.id).limit(1000),
  ]);
  if (!f.error) following.clear(); if (!b.error) blocked.clear(); if (!fm.error) myFollowers.clear();
  (f.data || []).forEach((r) => following.add(r.followee));
  (b.data || []).forEach((r) => blocked.add(r.blocked));
  (fm.data || []).forEach((r) => myFollowers.add(r.follower));
  if (!f.error && !b.error) { try { localStorage.setItem("social_v1_" + me.id, JSON.stringify({ f: [...following], b: [...blocked], m: [...myFollowers].slice(0, 1000) })); } catch {} }
}
function restoreSocial() {
  try {
    const o = JSON.parse(localStorage.getItem("social_v1_" + me.id) || "null");
    if (!o) return false;
    (o.f || []).forEach((x) => following.add(x)); (o.b || []).forEach((x) => blocked.add(x)); (o.m || []).forEach((x) => myFollowers.add(x));
    return true;
  } catch { return false; }
}
/* 🔄 which page is open — kept for this window only, so a refresh comes back to the same place */
const PAGE_KEY = "lt_page";
function savePage(o) { try { sessionStorage.setItem(PAGE_KEY, JSON.stringify(o)); } catch {} }
function restorePage() {
  let p = null;
  try { p = JSON.parse(sessionStorage.getItem(PAGE_KEY) || "null"); } catch {}
  const TABS = ["feed", "rooms", "chats", "partners", "ranking", "me"];
  goMain(p && TABS.includes(p.tab) ? p.tab : "feed");
  try {
    if (p?.screen === "dm" && p.id) openDm(p.id)?.catch?.(() => {});
    else if (p?.screen === "profile" && p.id && p.id !== me.id) openProfilePage(p.id)?.catch?.(() => {});
  } catch {}
}
async function checkAdmin() {
  const { data } = await sb.from("admins").select("user_id").eq("user_id", me.id).maybeSingle();
  isAdmin = !!data;
}
function goMain(tab, force) {
  if (tab) currentTab = tab;
  wayBack = [];   // ◀ the beginning again: nothing is behind this page
  show("screen-main");
  renderTopbar();
  renderTab(force);
  prewarmTabs();
}
// ⚡ a few seconds after the app opens, quietly get the lives and the chat list ready,
// so the first tap on those sections shows them at once instead of "…"
let prewarmed = false;
function prewarmTabs() {
  if (prewarmed || !sb || !me) return;
  prewarmed = true;
  // 🧹 my own live that stayed "on" after the app was closed (phone killed it, battery…): close it now,
  // so it no longer shows "Live now" on my profile or in the list (only when I'm not in a live, and not a planned one)
  setTimeout(async () => {
    await syncClock();
    if (currentRoom || !me) return;
    const old = new Date(srvNow() - LIVE_GONE).toISOString(), nowIso = new Date(srvNow()).toISOString();
    sb.from("rooms").update({ is_live: false }).eq("host_id", me.id).eq("is_live", true).lt("last_seen", old)
      .or(`starts_at.is.null,starts_at.lt."${nowIso}"`).then(() => {}, () => {});
  }, 4000);
  setTimeout(async () => {
    await afterFeed();   // 📶 the posts first
    try {
      if (!tabShownAt.rooms && !roomFilter && !roomLevel) fetchRoomRows().catch(() => {});
      if (!tabShownAt.chats) fillInbox(document.createElement("div"), true).catch(() => {});
      if (typeof walletWarm === "function") walletWarm().catch(() => {});
      window.Stories?.warm?.().catch(() => {});
    } catch {}
  }, 2500);
}
function renderTopbar() {
  $("#top-streak").textContent = `🔥 ${profile?.streak || 0}`;
  $("#top-me").innerHTML = avHtml(profile?.name, profile?.avatar_url, "sm").replace('class="av sm"', 'class="av sm" style="width:42px;height:42px"');
}
$("#top-me").addEventListener("click", () => goMain("me"));
$("#tabbar").addEventListener("click", (e) => {
  const inCall = !!window.callTab?.();
  if (e.target.closest("#tab-shop")) { if (inCall) closeRandomCall(true); window.Shop?.openTab(); return; } // 🛒 the shop, with this bar still under it
  const inShop = window.Shop?.isTab();
  if (inShop) Shop.close(!!e.target.closest("[data-tab]"));
  if (e.target.closest("#tab-call")) { if (typeof openRandomCall === "function") openRandomCall(); return; } // 📞 the calls, with this bar still under them
  const b = e.target.closest("[data-tab]"); if (!b) return;
  // 🔄 the feed is open and its button is pressed again: the circle turns at once and other posts come
  if (b.dataset.tab === "feed" && currentTab === "feed" && !inShop && !inCall) {
    if ($("#feed-list .reel[data-post]")) window.refreshPage?.(b);
    else if (!feedLoading) goMain("feed", true);   // (no post could be shown, for example no internet: try again)
    return;
  }
  goMain(b.dataset.tab);
});
// A section opened in the last minute is shown again instantly as it was (same place, no "…" wait);
// only its live parts refresh quietly in the background.
const tabShownAt = {};
function renderTab(force) {
  document.querySelectorAll("#tabbar [data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === currentTab));
  ["rooms", "feed", "chats", "partners", "ranking", "me"].forEach((k) => ($("#tab-" + k).hidden = k !== currentTab));
  if (currentTab !== "feed") pauseReels();
  wakeSoon();   // 🔆
  $("#screen-main").classList.toggle("feed-mode", currentTab === "feed");
  $("#screen-main").classList.toggle("me-mode", currentTab === "me"); // 👤 my profile: no top bar, the cover starts at the top
  $("#tab-feed").classList.toggle("reels", currentTab === "feed");
  $("#new-room-btn").hidden = currentTab !== "rooms";
  $("#new-post-btn").hidden = currentTab !== "feed";
  const at = tabShownAt[currentTab];
  // ⚡ a section seen before opens instantly, exactly as it was; only its live parts refresh quietly behind it
  if (!force && at && $("#tab-" + currentTab).childElementCount && currentTab !== "me") {
    if (currentTab === "rooms") { loadRooms(); warmVoice(); } // the live list changes often: refresh it in place
    else if (currentTab === "chats" && Date.now() - at > 20e3 && $("#inbox-list")) { tabShownAt.chats = Date.now(); fillInbox($("#inbox-list"), true); window.Stories?.fillRow($("#friends-strip")); }   // (the row: new stories, and 👁 who watched mine)
    else if (currentTab === "ranking" && rankMode === "xp" && Date.now() - at > 5 * 60e3) { tabShownAt.ranking = Date.now(); renderRankingTab(); }   // (before: the table stayed old until the app was closed)
    return;
  }
  tabShownAt[currentTab] = Date.now();
  if (currentTab === "rooms") renderRoomsTab();
  if (currentTab === "feed") renderFeedTab();
  if (currentTab === "chats") renderChatsTab();
  if (currentTab === "partners") renderPartnersTab();
  if (currentTab === "ranking") renderRankingTab();
  if (currentTab === "me") renderMeTab();
}

/* ---------------- Rooms tab ---------------- */
let roomsSeq = 0, liveShown = 0;
async function renderRoomsTab() {
  warmVoice(); // ⚡ get the voice server ready while the list shows
  const box = $("#tab-rooms");
  const name = profile?.name || t("guest");
  const hasGoal = typeof goalCardHtml === "function";
  box.innerHTML = (hasGoal ? `
    <div class="home-hello">
      <div class="hh-me"><div><div class="hh-lbl">${esc(helloWord())}</div><div class="hh-name" dir="auto">${esc(name)}</div></div></div>
      <span class="hh-streak">🔥 ${profile?.streak || 0}</span>
    </div>
    ${typeof rcCardHtml === "function" ? "" : goalCardHtml()}` : `
    <div class="hero">
      <div class="hello">${esc(t("hello", { name }))}</div>
      <div class="stats"><span class="stat">🔥 ${profile?.streak || 0} ${esc(t("dayStreak"))}</span><span class="stat">⭐ ${profile?.xp || 0} ${esc(t("xp"))}</span></div>
    </div>`) + `
    <div class="chips" id="lang-chips">
      <button class="chip ${roomFilter ? "" : "on"}" data-f="">${esc(t("allLangs"))}</button>
      ${Object.entries(LANGS).map(([k, v]) => `<button class="chip ${roomFilter === k ? "on" : ""}" data-f="${k}">${esc(v)}</button>`).join("")}
    </div>
    <div class="chips" id="level-chips">
      <button class="chip ${roomLevel ? "" : "on"}" data-lv="">${esc(t("rp_allLevels"))}</button>
      ${Object.keys(LEVEL_CODES).map((k) => `<button class="chip ${roomLevel === k ? "on" : ""}" data-lv="${k}">${esc(levelLabel(k))}</button>`).join("")}
    </div>
    <h2 class="section">${esc(t("liveNow"))}</h2><div id="live-list"><div class="empty">…</div></div>
    <div id="upcoming-wrap" hidden><h2 class="section">${esc(t("upcoming"))}</h2><div id="upcoming-list"></div></div>`;
  box.querySelector("#lang-chips").addEventListener("click", (e) => {
    const c = e.target.closest("[data-f]"); if (!c) return;
    roomFilter = c.dataset.f; renderRoomsTab();
  });
  // 🎯 only rooms of one level
  box.querySelector("#level-chips").addEventListener("click", (e) => {
    const c = e.target.closest("[data-lv]"); if (!c) return;
    roomLevel = c.dataset.lv; renderRoomsTab();
  });
  window.RoomAds?.mount(box);   // 📢 the wide pictures at the top (room-ads.js)
  if (hasGoal) startGoalWaves(box);
  // 📞 random call: the big card at the top of the rooms page
  box.querySelectorAll("#rc-open, #rc-open-go").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); openRandomCall(); }));
  if (typeof rcFillCard === "function") rcFillCard(box);
  // ⚡ show the lives from last time at once (no "…"), the fresh list replaces them a moment later
  if (!roomFilter && !roomLevel) { const c = roomsCacheGet(); if (c) paintRooms(c, true); }   // (also "no lives now": no grey shapes first)
  await loadRooms();
}
const ROOMS_CACHE = "rooms_cache_v1";
// 🕒 the server's clock: "last_seen" is now written by the server (update-57), so it is compared with the
// server's time too — a phone whose clock is a few minutes off no longer hides open lives (or keeps dead ones)
let clockSkew = 0, clockAsked = 0;
const srvNow = () => Date.now() + clockSkew;
async function syncClock() {
  if (!sb || Date.now() - clockAsked < 10 * 60e3) return;
  clockAsked = Date.now();
  try {
    const t0 = Date.now(), { data, error } = await sb.rpc("server_now"), t1 = Date.now();
    const s = data ? new Date(data).getTime() : NaN;
    if (!error && Number.isFinite(s)) clockSkew = Math.abs(s - (t0 + t1) / 2) > 15e3 ? s - (t0 + t1) / 2 : 0;
  } catch {}
}
// 💓 a live stays on (in the list, on the profile, openable) until its host ends it.
// Only a live whose host's app has been GONE for 10 minutes (closed the app without ending, phone switched off)
// is treated as closed. While the host is in the live the app says "I'm here" every 20 s, measured by the
// SERVER's clock (update-57), so an open live never vanishes.
const LIVE_GONE = 10 * 60e3;
const liveAlive = (r) => !r || (r.is_live !== false && (!r.last_seen || srvNow() - new Date(r.last_seen).getTime() < LIVE_GONE));
function roomsCacheGet() {
  try { const o = JSON.parse(localStorage.getItem(ROOMS_CACHE) || "null"); return o && Date.now() - o.at < 10 * 60e3 && Array.isArray(o.rows) ? o.rows : null; } catch { return null; }
}
// is there a valid sign-in to ask the server with? (renew = get a new one now)
async function hasPass(renew) {
  try { return !!(renew ? await sb.auth.refreshSession() : await sb.auth.getSession()).data?.session; } catch { return false; }
}
async function fetchRoomRows() {
  const f = roomFilter, lv = roomLevel;
  const ask = () => {
    // lives whose host's app is gone don't take one of the 100 places (planned lives stay)
    const old = new Date(srvNow() - LIVE_GONE).toISOString(), nowIso = new Date(srvNow()).toISOString();
    let q = sb.from("rooms").select("*").eq("is_live", true).or(`last_seen.is.null,last_seen.gt."${old}",starts_at.gt."${nowIso}"`)
      .order("created_at", { ascending: false }).limit(100);
    if (f) q = q.eq("language", f);
    if (lv) q = q.eq("level", lv);
    return q;
  };
  // ⚡ the list and the server's clock are asked for together; only a phone whose clock is wrong has to ask again
  const was = clockSkew;
  let [res] = await Promise.all([ask(), syncClock()]);
  if (Math.abs(clockSkew - was) > 60e3) res = await ask();
  // an EMPTY answer can also mean "the server doesn't know who you are" (weak internet while the sign-in was being
  // renewed): that is not "no lives". Look again once with a fresh sign-in; still nothing → say it as a net problem
  if (!res.error && !(res.data || []).length && !(await hasPass())) {
    if (await hasPass(true)) res = await ask(); else return { data: null, error: { message: "Failed to fetch" } };
  }
  if (!res.error && !f && !lv) { try { localStorage.setItem(ROOMS_CACHE, JSON.stringify({ at: Date.now(), rows: (res.data || []).slice(0, 40) })); } catch {} }
  return res;
}
async function loadRooms() {
  if (!sb || currentTab !== "rooms") return;
  const seq = ++roomsSeq;
  const { data, error } = await fetchRoomRows();
  if (seq !== roomsSeq || !$("#live-list")) return;
  if (error) { if (!$("#live-list [data-join]")) { $("#live-list")._h = ""; showNetFail($("#live-list"), error, () => { $("#live-list").innerHTML = `<div class="empty">…</div>`; loadRooms(); }); } return; }
  paintRooms(data, false);
  // hosts whose profile isn't on this phone yet: get them, then show their real photo and name
  const need = [...new Set((data || []).map((r) => r.host_id))].filter((id) => id && !profileCache.has(id));
  if (need.length) loadProfiles(need).then(() => { if (seq === roomsSeq && $("#live-list")) paintRooms(data, false); }).catch(() => {});
}
function paintRooms(data, cached) {
  if (!$("#live-list")) return;
  const now = srvNow(), H12 = 12 * 3600e3, D7 = 7 * 24 * 3600e3;
  const rows = (data || []).filter((r) => !blocked.has(r.host_id));
  const startOf = (r) => (r.starts_at ? new Date(r.starts_at).getTime() : new Date(r.created_at).getTime());
  // a live room must have heard from its host recently (rooms from before update 3 have no last_seen)
  // (the saved list from last time is checked the same way, so an ended live never shows again)
  // 4 minutes, not less: a phone that puts the app in the background stops the host's heartbeat for a while
  // (a minimised app, a phone call) — before, the live vanished from the list then. A live that was really closed is is_live = false.
  // 🔴 every live that has started shows until its host ends it (or the host's app is gone 10 min)
  // (a live without a planned time is on from its first second — it never has to wait for this phone's clock)
  const live = rows.filter((r) => (!r.starts_at || startOf(r) <= now) && liveAlive(r));
  const upcoming = rows.filter((r) => r.starts_at && startOf(r) > now && startOf(r) - now < D7).sort((a, b) => startOf(a) - startOf(b));
  liveShown = live.length;
  const all = [...live, ...upcoming], box = $("#live-list");
  roomsNow = all;
  if (!slowNet) window.RoomLooks?.warm?.(live.slice(0, 4));   // 🎨 their backgrounds are on the phone before anybody goes in
  const a = live.length ? live.map(roomCard).join("") : `<div class="empty"><span class="big">🎧</span>${t("noRooms")}</div>`, z = upcoming.map(roomCard).join("");
  if (box._h === a + z) return;   // ⚡ nothing changed: the list on the screen stays as it is (a tap takes the newest row from roomsNow)
  box._h = a + z; box.innerHTML = a;
  $("#upcoming-wrap").hidden = !upcoming.length;
  $("#upcoming-list").innerHTML = z;
  const now1 = (id) => roomsNow.find((x) => x.id === id);
  // ⚡ the entry ticket is asked for the moment a finger touches a live (see pointerdown below) — not for every
  // live on the list: with thousands of phones that was hundreds of needless server calls every second
  document.querySelectorAll("#tab-rooms [data-join]").forEach((b) => b.addEventListener("pointerdown", () => window.RoomLooks?.warm?.(now1(b.dataset.join)), { passive: true }));
  document.querySelectorAll("#tab-rooms [data-join]").forEach((b) =>
    b.addEventListener("click", async () => {
      liveMode = false;
      const r = now1(b.dataset.join); if (!r) return;
      if (r.locked && r.host_id !== me.id && window.RoomsPlus) { const code = await RoomsPlus.askCode(r); if (code) joinRoom(r, code); return; } // 🔒
      joinRoom(r);
    }));
  document.querySelectorAll("#tab-rooms [data-start]").forEach((b) =>
    b.addEventListener("click", () => startScheduled(now1(b.dataset.start))));
  document.querySelectorAll("#tab-rooms [data-share]").forEach((b) =>
    b.addEventListener("click", () => shareRoom(now1(b.dataset.share))));
}
let roomsNow = [];   // the rows of the lives on the screen, always the newest answer
const fmtTime = (iso) => {
  try { return new Intl.DateTimeFormat(uiLang, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)); }
  catch { return new Date(iso).toLocaleString(); }
};
// 👑 who opened the live: their profile now, the room row only when the profile isn't known yet
const hostName = (r) => profileCache.get(r.host_id)?.name || r.host_name || t("guest");
const hostPhoto = (r) => profileCache.get(r.host_id)?.avatar_url || r.host_avatar || null;
function roomCard(r) {
  const upcoming = r.starts_at && new Date(r.starts_at).getTime() > srvNow();
  const mine = r.host_id === me.id;
  const tags = `<span class="tag ${upcoming ? "blue" : "live"}">${esc(upcoming ? t("startsAt", { time: fmtTime(r.starts_at) }) : "LIVE")}</span>
    <span class="tag">${esc(LANGS[r.language] || r.language)}</span><span class="tag blue">${esc(levelLabel(r.level))}</span>
    ${r.video ? `<span class="tag">📹 ${esc(t("videoTag"))}</span>` : ""}
    ${r.is_private ? `<span class="tag">${esc(t("privateTag"))}</span>` : ""}
    ${r.locked ? `<span class="tag">🔒</span>` : ""}`;
  let actions;
  if (upcoming) {
    actions = mine
      ? `<span style="display:flex;gap:6px"><button class="btn ghost sm" data-share="${esc(r.id)}">${esc(t("share"))}</button><button class="btn sm" data-start="${esc(r.id)}">${esc(t("startNow"))}</button></span>`
      : `<button class="btn ghost sm" data-share="${esc(r.id)}">${esc(t("share"))}</button>`;
  } else actions = `<button class="btn sm" data-join="${esc(r.id)}">${esc(t("join"))}</button>`;
  // 🎙️ who is talking right now (sent by the host's app every 20 s)
  const fresh = !r.last_seen || srvNow() - new Date(r.last_seen).getTime() < 90e3;
  const sp = !upcoming && fresh && Array.isArray(r.speakers) ? r.speakers.filter((s) => s && s.on && !blocked.has(s.id)).slice(0, 3) : [];
  const spWord = { ckb: [" ئێستا قسە دەکات", " ئێستا قسە دەکەن", " و "], ar: [" يتحدث الآن", " يتحدثون الآن", " و"] }[uiLang] || [" is talking now", " are talking now", " and "];
  const spNames = sp.map((s) => s.n || t("guest"));
  const spText = spNames.length === 1 ? spNames[0] + spWord[0] : spNames.length === 2 ? spNames[0] + spWord[2] + spNames[1] + spWord[1] : spNames.length ? spNames.slice(0, 2).join("، ") + " +" + (spNames.length - 2) + spWord[1] : "";
  const spk = sp.length ? `<div class="rc-spk"><span class="who">${sp.map((s) => avHtml(s.n, s.a, "xs")).join("")}</span><span class="tx" dir="auto">${esc(spText)}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>` : "";
  return `<article class="room-card">
    <div class="rc-tags">${tags}</div>
    <h3 dir="auto">${esc(r.title)}</h3>${spk}
    <div class="rc-bottom"><span class="host">${avHtml(hostName(r), hostPhoto(r), "xs")}<span dir="auto">${esc(hostName(r))}</span>${vfId(r.host_id)}</span>${actions}</div>
  </article>`;
}
async function startScheduled(r) {
  if (!r) return;
  const nowIso = new Date().toISOString();
  const patch = { starts_at: nowIso };
  if ("last_seen" in r) patch.last_seen = nowIso;
  const { data, error } = await sb.from("rooms").update(patch).eq("id", r.id).select().single();
  if (error) return toast(t("error") + error.message);
  joinRoom(data);
  window.Push?.notify("live", { roomId: data.id }); // 🔔 tell my followers
}
function subscribeRooms() {
  if (listChannel) return;
  // ⚡ made for thousands of lives: before, EVERY change of EVERY live (each host's "I'm here" beat too) was sent to
  // EVERY phone. Now a phone only hears about new lives of people it follows; the open live has its own line (watchRoom)
  // and the list is asked for again every 20–30 s while it is on the screen.
  listChannel = true;
  const ids = [...following].slice(0, 100);   // the server allows 100 people in one filter
  if (ids.length) {
    listChannel = sb.channel("rooms-list")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "rooms", filter: `host_id=in.(${ids.join(",")})` }, (payload) => {
        const row = payload.new;
        if (row && following.has(row.host_id) && row.host_id !== me.id && !blocked.has(row.host_id) && !currentRoom) {
          toast(t("startedRoom", { name: row.host_name }), t("joinNow"), () => joinRoom(row));
        }
        if (!$("#screen-main").hidden && currentTab === "rooms") reloadRoomsSoon();
      })
      .subscribe();
  }
  // every phone asks at its own moment, so thousands of phones never ask in the same second.
  // Nothing on the list yet → every 7–10 s (an empty answer weighs nothing), so the first live shows almost at once
  const again = () => setTimeout(() => {
    if (!document.hidden && !$("#screen-main").hidden && currentTab === "rooms") loadRooms();
    again();
  }, liveShown ? 20000 + Math.random() * 10000 : 7000 + Math.random() * 3000);
  again();
}
/* 📡 the live I am in: its end and its note (only this one live, not all of them) */
let roomChannel = null;
function watchRoom(id) {
  unwatchRoom();
  roomChannel = sb.channel("room-" + id)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${id}` }, (payload) => {
      const row = payload.new;
      if (!row || !currentRoom || row.id !== currentRoom.id) return;
      if (row.is_live === false) return liveWasClosed(row);
      window.RoomsPlus?.update(row); // 📝 the host changed the note
      window.LiveNotice?.check(row); // ⚠️ a notice from the owner of the app (admin.html)
    })
    .subscribe();
}
/* 🛑 the live I am in is closed in the database: by its host, or by the owner of the app. Everybody goes out, the host too
   (before, the host stayed inside with an open microphone after the owner of the app had closed the live) */
let endingId = null;   // the live I am ending myself right now: its own steps take me out
async function liveWasClosed(row) {
  if (!currentRoom || row.id !== currentRoom.id || endingId === row.id) return;
  const mine = amHost(), room = lk;
  if (!window.LiveNotice?.closed(row, mine)) toast(t("roomEnded"));
  if (mine) {
    // my microphone is off at once; a moment later the people inside whose app didn't hear it by itself are told too
    endingId = row.id;
    try { await room?.localParticipant.setMicrophoneEnabled(false); } catch {}
    await new Promise((r) => setTimeout(r, 1200));
    try { await room?.localParticipant.publishData(enc({ type: "end" }), { reliable: true, topic: "control" }); } catch {}
    if (currentRoom?.id !== row.id) return;
  }
  leaveRoom();
}
function unwatchRoom() { const c = roomChannel; roomChannel = null; if (c) { try { sb.removeChannel(c); } catch {} } }
let reloadTimer = null;
function reloadRoomsSoon() { clearTimeout(reloadTimer); reloadTimer = setTimeout(loadRooms, 1500); }

/* ---------------- Create room ---------------- */
let createType = "public", createWhen = "now", createMedia = "voice";
// 📹 camera lives are closed for now ("Soon"): only voice can be picked
$("#room-media").addEventListener("click", (e) => { const c = e.target.closest("[data-v]"); if (c && !c.disabled && c.dataset.v !== "video") setSeg("#room-media", (createMedia = c.dataset.v)); });
$("#new-room-btn").addEventListener("click", () => {
  if (profile?.banned) return toast(t("e_banned"));
  $("#room-title").value = "";
  if (roomFilter) $("#room-lang").value = roomFilter;
  setSeg("#room-type", (createType = "public"));
  $("#room-pw-box").hidden = true; $("#room-pw").value = "";
  setSeg("#room-media", (createMedia = "voice"));
  setSeg("#room-when", (createWhen = "now"));
  $("#room-time-box").hidden = true;
  show("screen-create");
});
function setSeg(sel, v) { document.querySelectorAll(sel + " .chip").forEach((c) => c.classList.toggle("on", c.dataset.v === v)); }
$("#room-type").addEventListener("click", (e) => {
  const c = e.target.closest("[data-v]"); if (!c) return;
  setSeg("#room-type", (createType = c.dataset.v));
  $("#room-pw-box").hidden = createType !== "locked"; // 🔒 a room with a password
  if (createType === "locked") $("#room-pw").focus();
});
$("#room-when").addEventListener("click", (e) => {
  const c = e.target.closest("[data-v]"); if (!c) return;
  setSeg("#room-when", (createWhen = c.dataset.v));
  $("#room-time-box").hidden = createWhen !== "later";
  if (createWhen === "later" && !$("#room-time").value) {
    const d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0);
    $("#room-time").value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
});
$("#create-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = $("#room-title").value.trim();
  if (title.length < 2) return toast(t("titleShort"));
  let startsAt = null;
  if (createWhen === "later") {
    const d = new Date($("#room-time").value);
    if (isNaN(d) || d.getTime() < Date.now() + 60e3) return toast(t("timeInPast"));
    startsAt = d.toISOString();
  }
  const pw = createType === "locked" ? $("#room-pw").value.trim() : "";
  if (createType === "locked" && !window.RoomsPlus?.validCode(pw)) return toast(t("rp_pwBad"));
  const btn = $("#create-submit"); btn.disabled = true;
  const row = {
    title, language: $("#room-lang").value, level: $("#room-level").value,
    host_name: (profile?.name || t("guest")).slice(0, 40), host_avatar: safeAvatar(profile?.avatar_url) || null,
    is_private: createType === "private",
    join_code: createType === "private" ? String(Math.floor(100000 + Math.random() * 900000)) : null,
    starts_at: startsAt, max_people: 1000,   // 👥 nobody chooses a number: as many as come (1,000 is the most one live can hold)
    // (camera lives are closed for now — a room is always voice only)
  };
  const bg = window.RoomCreate?.scene?.();   // 🎨 the chosen background is in the live's row from its first second
  if (bg) row.speakers = [{ id: me.id, n: row.host_name.slice(0, 30), a: row.host_avatar, on: false, bg }];
  const put = () => sb.from("rooms").insert(row).select().single();
  let { data, error } = await put();
  // (1,000 needs update-87 in the database: without it the live still opens, for 100)
  if (error && row.max_people > 100 && /max_people/.test(error.message || "")) { row.max_people = 100; ({ data, error } = await put()); }
  if (error && row.speakers && !/slow_down/.test(error.message || "")) { delete row.speakers; ({ data, error } = await put()); }
  btn.disabled = false;
  if (error) { console.error(error); return toast(t("createFail") + error.message); }
  window.RoomCreate?.made(data);   // 🏙️ the scene chosen on the page goes with this room
  if (pw) { if (!(await RoomsPlus.lock(data.id, pw))) return; data.locked = true; } // 🔒
  if (startsAt) { goMain("rooms", true); toast(t("scheduled"), t("share"), () => shareRoom(data)); }
  else { joinRoom(data, data.join_code || pw || undefined); window.Push?.notify("live", { roomId: data.id }); } // 🔔 tell my followers
});

/* ---------------- Share ---------------- */
// our address for links we give to other people: always our own name, also from the phone apps (there the page's own address is
// "localhost") and from the old web address. Only a test copy gives its own address.
const OUR_SITE = "https://learntogetherlive.com/";
function siteUrl() {
  try { if (window.Capacitor?.isNativePlatform?.()) return OUR_SITE; } catch {}
  if (/^(www\.)?learntogetherlive\.com$|^dubra0\.github\.io$/.test(location.hostname)) return OUR_SITE;
  return location.href.split("?")[0].split("#")[0];
}
// a post ("p", its secret code) or a person ("u", the ID): …/p/x7Kq2MvB9d. With the app on the phone this opens the app, without it share.html
const shareUrl = (kind, id) => { const s = siteUrl(); return s === OUR_SITE ? `${s}${kind}/${id}` : `${s}?${kind}=${id}`; };
function roomLink(r) {
  const u = new URL(siteUrl());
  u.searchParams.set("room", r.id);
  if (r.join_code && !r.locked) u.searchParams.set("code", r.join_code); // 🔒 a password is never put in a link
  return u.toString();
}
async function shareRoom(r) {
  if (!r) return;
  const url = roomLink(r);
  const text = t("shareText", { lang: (LANGS[r.language] || r.language).replace(/^\S+\s/, ""), title: r.title });
  if (window.ShareApps?.needed) return ShareApps.sheet(text, url);
  if (navigator.share) { try { await navigator.share({ title: "Learn Together", text, url }); return; } catch (e) { if (e?.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(t("linkCopied")); }
  catch { prompt(t("share"), url); }
}
async function openRoomLink(id, code) {
  if (!lk) prefetchToken(id, code || null);   // ⚡ the entry ticket comes while the room is being checked (not after)
  const { data, error } = await sb.rpc("get_room", { p_id: id, p_code: code || null });
  const row = Array.isArray(data) ? data[0] : null;
  if (!error && !row && window.RoomsPlus && !code) { // 🔒 a room with a password, opened from a link: ask it
    const { data: lr } = await sb.from("rooms").select("*").eq("id", id).maybeSingle();
    if (lr?.locked && lr.is_live) { const c = await RoomsPlus.askCode(lr); if (c) return openRoomLink(id, c); return; }
  }
  if (error || !row || !row.is_live) return toast(t("e_room_closed"));
  // a live whose host is gone (closed the app without ending it): don't open an empty live
  if (row.host_id !== me.id && (!row.starts_at || new Date(row.starts_at).getTime() <= srvNow()) && !liveAlive(row)) return toast(t("e_room_closed"));
  if (row.starts_at && new Date(row.starts_at).getTime() > srvNow() && row.host_id !== me.id) {
    return toast(`${t("e_not_started")} ${t("startsAt", { time: fmtTime(row.starts_at) })}`);
  }
  joinRoom(row, code);
}

/* ---------------- Partners tab ---------------- */
async function renderPartnersTab() {
  const box = $("#tab-partners");
  const learning = (profile?.learning || []).map((l) => l.lang).filter(Boolean);
  let html = `<h1>${esc(t("partnersTitle"))}</h1>`;
  if (!profile?.native_lang || !learning.length) {
    html += `<div class="empty"><span class="big">🤝</span>${esc(t("setLangsFirst"))}<br><br><button class="btn sm" id="go-edit">${esc(t("editLangs"))}</button></div>`;
  } else html += `<div id="partner-list"><div class="empty">…</div></div>`;
  html += `<h2 class="section">${esc(t("followingTitle"))}</h2><div id="following-list"><div class="empty">…</div></div>`;
  box.innerHTML = html;
  box.querySelector("#go-edit")?.addEventListener("click", openEditProfile);

  // ⚡ the partners and the people I follow are asked for at the same time, and each list opens a person as soon as it shows
  box.onclick = (e) => { const el = e.target.closest("[data-person]"); if (el) openProfile(el.dataset.person); };
  const ids = [...following];
  const followP = ids.length ? sb.from("profiles").select(PROFILE_COLS).in("id", ids.slice(0, 100)).then((r) => r, () => ({})) : {};
  if (profile?.native_lang && learning.length) {
    const { data } = await sb.from("profiles")
      .select(PROFILE_COLS)
      .neq("id", me.id).eq("banned", false).in("native_lang", learning)
      .contains("learning", JSON.stringify([{ lang: profile.native_lang }]))
      .order("xp", { ascending: false }).limit(30);
    const list = (data || []).filter((p) => !blocked.has(p.id));
    list.forEach((p) => profileCache.set(p.id, p));
    list.sort((a, b) => (typeof fitScore === "function" ? fitScore(b) - fitScore(a) : 0));
    if ($("#partner-list")) $("#partner-list").innerHTML = list.length ? list.map(typeof partnerCard === "function" ? partnerCard : personRow).join("") : `<div class="empty"><span class="big">🌱</span>${esc(t("noPartners"))}</div>`;
  }
  const fl = (await followP).data || [];
  fl.forEach((p) => profileCache.set(p.id, p));
  if ($("#following-list")) $("#following-list").innerHTML = fl.length ? fl.map(personRow).join("") : `<div class="empty">${esc(t("noFollowing"))}</div>`;
}
function langsLine(p) {
  const native = p.native_lang ? `${t("speaks")}: ${(LANGS[p.native_lang] || p.native_lang)}` : "";
  const learn = (p.learning || []).map((l) => (LANGS[l.lang] || l.lang).replace(/^\S+\s/, "") + " " + (LEVEL_CODES[l.level] || "").split("–")[0]).join(", ");
  return [native, learn ? `${t("learns")}: ${learn}` : ""].filter(Boolean).join(" · ");
}
function personRow(p) {
  return `<div class="row-item" data-person="${esc(p.id)}">${avHtml(p.name, p.avatar_url, "sm")}
    <div class="info"><div class="name" dir="auto">${esc(p.name)} ${flag(p.country)} ${lvHtml(p)}</div><div class="meta">${esc(langsLine(p))}</div></div>
    <span class="pill">⭐ ${p.xp || 0}</span></div>`;
}

/* ---------------- Ranking tab ---------------- */
let rankMode = "xp"; // "xp" or "gifts" (👑 top gifters this week, top-gifters.js)
async function renderRankingTab() {
  const box = $("#tab-ranking");
  const seg = window.TopGifters ? `<div class="rank-seg"><button type="button" data-rm="xp" class="${rankMode === "xp" ? "on" : ""}">⭐ ${esc(t("tg_xp"))}</button>
    <button type="button" data-rm="gifts" class="${rankMode === "gifts" ? "on" : ""}">👑 ${esc(t("tg_gifts"))}</button></div>` : "";
  if (rankMode === "gifts" && window.TopGifters) {
    box.innerHTML = `<h1>${esc(t("rankingTitle"))}</h1>${seg}<h2 class="section">👑 ${esc(t("tg_week"))}</h2><div id="rank-gifts"></div>`;
    box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { rankMode = b.dataset.rm; renderRankingTab(); }));
    await window.TopGifters.weekly($("#rank-gifts"));
    return;
  }
  box.innerHTML = `<h1>${esc(t("rankingTitle"))}</h1>${seg}<div id="my-rank"></div><div id="rank-list"><div class="empty">…</div></div>`;
  box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { rankMode = b.dataset.rm; renderRankingTab(); }));
  // ⚡ the table from last time shows at once, the fresh one replaces it a moment later (only if something changed)
  const paint = (rows, myN) => {
  // top 3 on a podium, the rest in a list, and my own place pinned at the bottom
  $("#my-rank").innerHTML = typeof podiumHtml === "function" ? podiumHtml(rows.slice(0, 3), (p) => `⭐ ${p.xp || 0}`) : "";
  const rest = typeof podiumHtml === "function" ? rows.slice(3) : rows;
  const startN = typeof podiumHtml === "function" ? 4 : 1;
  $("#rank-list").innerHTML = (rest.length ? `<div class="rank-card">${rest.map((p, i) => `<div class="rk ${p.id === me.id ? "me" : ""}" data-person="${esc(p.id)}">
      <span class="n">${i + startN}</span>${avHtml(p.name, p.avatar_url, "sm")}
      <div class="t"><span dir="auto">${esc(p.name)} ${flag(p.country)}</span><small>🔥 ${p.streak || 0} · ${p.minutes || 0} ${esc(t("minutesLbl"))}</small></div>
      <span class="x">⭐ ${p.xp || 0}</span></div>`).join("")}</div>` : (rows.length ? "" : `<div class="empty">—</div>`)) +
    `<div class="rank-mine" data-person="${esc(me.id)}"><span class="n">${myN}</span>${avHtml(profile?.name, profile?.avatar_url, "sm")}
      <div class="t"><span dir="auto">${esc(t("you"))} · ${esc(profile?.name || "")}</span><small>🔥 ${profile?.streak || 0}</small></div><span class="x">⭐ ${profile?.xp || 0}</span></div>`;
  box.querySelectorAll("[data-person]").forEach((el) => el.addEventListener("click", () => openProfile(el.dataset.person)));
  };
  let old = null;
  try { const o = JSON.parse(localStorage.getItem(RANK_CACHE) || "null"); if (o && o.me === me.id && Date.now() - o.at < 7 * 864e5 && o.rows?.length) old = o; } catch {}
  if (old) paint(old.rows, old.n);
  const [top, above] = await Promise.all([
    sb.from("profiles").select(PROFILE_COLS).eq("banned", false).order("xp", { ascending: false }).limit(50),
    sb.from("profiles").select("id", { count: "exact", head: true }).eq("banned", false).gt("xp", profile?.xp || 0),
  ]);
  if (!$("#rank-list")) return;   // (the 👑 gifts table was opened meanwhile)
  if (top.error) { if (!old) showNetFail($("#rank-list"), top.error, renderRankingTab); return; }
  const rows = (top.data || []).map((p) => { profileCache.set(p.id, p); return { id: p.id, name: p.name, avatar_url: p.avatar_url, country: p.country, xp: p.xp, streak: p.streak, minutes: p.minutes }; });
  const myN = (above.count || 0) + 1;
  if (!old || old.n !== myN || JSON.stringify(old.rows) !== JSON.stringify(rows)) paint(rows, myN);
  try { localStorage.setItem(RANK_CACHE, JSON.stringify({ at: Date.now(), me: me.id, n: myN, rows })); } catch {}
}
const RANK_CACHE = "rank_cache_v1";
function badgesHtml(p) {
  const list = [
    { ic: "🌱", k: "b10", got: (p.minutes || 0) >= 10 },
    { ic: "⏱️", k: "b60", got: (p.minutes || 0) >= 60 },
    { ic: "🏆", k: "b600", got: (p.minutes || 0) >= 600 },
    { ic: "🔥", k: "bStreak7", got: (p.best_streak || 0) >= 7 },
  ];
  return `<div class="badges">${list.map((b) => `<div class="badge-item ${b.got ? "got" : ""}"><div class="ic">${b.ic}</div>${esc(t(b.k))}</div>`).join("")}</div>`;
}

/* ---------------- level from XP + followers ---------------- */
const levelOf = (xp) => Math.floor(Math.sqrt((xp || 0) / 10)) + 1;   // 0→Lv1, 10→Lv2, 40→Lv3, 90→Lv4, 160→Lv5 …
// level tiers: the higher the level, the more the badge stands out
// 1–4 beginner · 5–9 bronze · 10–19 silver · 20–29 gold · 30+ diamond
const TIERS = [
  { min: 30, cls: "t4", icon: "💎", key: "tierDiamond" },
  { min: 20, cls: "t3", icon: "👑", key: "tierGold" },
  { min: 10, cls: "t2", icon: "⭐", key: "tierSilver" },
  { min: 5,  cls: "t1", icon: "🔥", key: "tierBronze" },
  { min: 1,  cls: "t0", icon: "",   key: "tierRookie" },
];
const tierOf = (xp) => { const lv = levelOf(xp); return TIERS.find((x) => lv >= x.min); };

/* ---------------- 🪙 levels 1–100: only coins sent as gifts count (profiles.gift_coins) ----------------
   The app never shows the totals: people only see how many coins are left to their next level. */
// Total money for each level (1000 coins = $0.99), in three parts:
//   Lv 1 → 25 : easy, ≈ $1,000 in total
//   Lv 25 → 80: harder, ≈ $30,000 in total
//   Lv 80 → 100: very hard, ≈ $80,000 in total
const LV_NEED = (() => {
  const usd = [0, 0];                                       // usd[L] = total dollars needed for level L
  const g = (r, i, n) => (Math.pow(r, i) - 1) / (Math.pow(r, n) - 1);
  for (let L = 2; L <= 25; L++) usd[L] = 1000 * g(1.2, L - 1, 24);
  for (let L = 26; L <= 80; L++) usd[L] = 1000 + 29000 * g(1.035, L - 25, 55);
  for (let L = 81; L <= 100; L++) usd[L] = 30000 + 50000 * g(1.07, L - 80, 20);
  return usd.map((d) => Math.round((d / 0.99) * 1000 / 10) * 10); // dollars → coins
})();
const coinsOf = (x) => Number(typeof x === "object" && x ? x.gift_coins : x) || 0;
const coinLevel = (x) => { const c = coinsOf(x); let L = 1; while (L < 100 && c >= LV_NEED[L + 1]) L++; return L; };
// look of the badge: 1 plain · 10 bronze · 20 silver · 25 jade · 40 gold · 60 ruby · 80 diamond · 100 legend
const lvKind = (L) => (L >= 100 ? 8 : L >= 80 ? 7 : L >= 60 ? 6 : L >= 40 ? 5 : L >= 25 ? 4 : L >= 20 ? 3 : L >= 10 ? 2 : 1);
// ✔️ the blue verified badge (only people the admin verified — list comes from polish.js)
const VF_SVG = `<svg class="vf" viewBox="0 0 24 24" role="img" aria-label="verified"><path d="M12 1.6l2.5 1.9 3.1-.4 1.2 2.9 2.7 1.6-.5 3.1L22.4 12l-1.4 2.8.5 3.1-2.7 1.6-1.2 2.9-3.1-.4L12 22.4l-2.5-1.9-3.1.4-1.2-2.9-2.7-1.6.5-3.1L1.6 12 3 9.2l-.5-3.1 2.7-1.6 1.2-2.9 3.1.4z" fill="#1D9BF0"/><path d="M7.6 12.3l3 3 5.9-6.1" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// ✔️ the blue tick: given by the admin (VF_IDS) or bought in the shop (PRO_IDS, pro.js)
const vfHtml = (x) => (x && x.id && (window.VF_IDS?.has(x.id) || window.PRO_IDS?.has(x.id)) ? VF_SVG : "");
// ✔️ by person id — used next to every name: live seats / camera / listeners / live chat, comments, chats, room cards
const vfId = (id) => (id ? vfHtml({ id }) : "");
/* ✒️ thin line drawings for the chat (instead of emojis, which look different on every phone) */
const ICO = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  pic: '<rect x="3.500" y="4.500" width="17" height="15" rx="3.500"/><circle cx="9" cy="10" r="1.500"/><path d="m4.500 17.500 4.600-4.200 3 2.600 3.600-3.700 4.300 4.200"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="2.500"/><path d="M3 9h18M12 9v11M12 9S10.500 4 8 4a2.500 2.500 0 0 0 0 5M12 9s1.500-5 4-5a2.500 2.500 0 0 1 0 5"/>',
  post: '<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M9 8.500h6M9 12.500h6M9 16.500h3"/>',
  live: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
  story: '<circle cx="12" cy="12" r="8.500" stroke-dasharray="4 2.700"/><circle cx="12" cy="12" r="3.200"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 19.500a2.200 2.200 0 0 0 4 0"/>',
  bellOff: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 19.500a2.200 2.200 0 0 0 4 0M4 3.500l16 17"/>',
  clock: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 3h5"/>',
  paint: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.600 0 2-1 1.600-2.200-.500-1.400.300-2.600 1.900-2.600h1.600a3.400 3.400 0 0 0 3.400-3.600C20.200 7.300 16.500 3.500 12 3.500z"/><path d="M8 11.500h.010M11 7.800h.010M15.500 8.800h.010" stroke-width="2.600"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>',
  flag: '<path d="M5.500 21V4M5.500 4.500c4-2 7 2 13 0v9c-6 2-9-2-13 0"/>',
  ban: '<circle cx="12" cy="12" r="8.500"/><path d="m6 6 12 12"/>',
  play: '<path d="M8.500 6v12l9.500-6z" fill="currentColor"/>',
  pause: '<path d="M9 7v10M15 7v10" stroke-width="3"/>',
};
const ico = (k) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ""}</svg>`;
const lvHtml = (x, noVf) => {
  const L = coinLevel(x), vf = noVf ? "" : vfHtml(x);   // on a profile page the ✔️ sits next to the name instead
  return vf + lvTag(L);
};
// 🏷️ beside a name, everywhere (posts, lives, chats, lists): the small "LV 60" tag, every level its own (level-tags.js)
const lvTag = (L) => (window.LevelTags ? LevelTags.small(L) : `<span class="lvb k${lvKind(L)}">Lv ${L}</span>`);
// 🏷️ on a profile page (and big on the level page)
const lvPlate = (x, big) => (window.LevelTags ? LevelTags.html(coinLevel(x), big) : lvHtml(x, true));
const ringCls = (x) => "lr" + lvKind(coinLevel(x));
async function followCounts(id) {
  const [a, b] = await Promise.all([
    sb.from("follows").select("follower", { count: "exact", head: true }).eq("followee", id),
    sb.from("follows").select("followee", { count: "exact", head: true }).eq("follower", id),
  ]);
  return { followers: a.count || 0, following: b.count || 0 };
}
function countsHtml(c) {
  return `<div class="counts"><button type="button" data-fl="followers"><b>${c.followers}</b><span>${esc(t("followers"))}</span></button>
    <button type="button" data-fl="following"><b>${c.following}</b><span>${esc(t("followingTitle"))}</span></button></div>`;
}
/* ---------------- Profile, TikTok style (Me tab + other people's page) ---------------- */
const PROFILE_COLS = "id,name,avatar_url,country,native_lang,learning,bio,xp,streak,minutes,best_streak,gift_coins,cover_url,created_at";
// words of the new profile page (other languages fall back to English)
try {
  const PFW = {
    en: { pf_edit: "✏️ Edit", pf_cover: "📷 Change cover", pf_follow: "＋ Follow", pf_following: "Following ✓", pf_since: "Member since {d}",
      pf_native: "native", pf_live: "Live now", pf_goIn: "Go in", pf_posts: "Posts", pf_videos: "Videos", pf_noVideos: "Videos will show here",
      pf_lvLeft: "{n} coins to Lv {lv}", pf_newPost: "New post" },
    ckb: { pf_newPost: "پۆستی نوێ", pf_edit: "✏️ دەستکاری", pf_cover: "📷 گۆڕینی پشتەوە", pf_follow: "＋ فۆڵۆ", pf_following: "فۆڵۆ کراوە ✓", pf_since: "لە {d}ەوە ئەندامە",
      pf_native: "زمانی دایک", pf_live: "ئێستا لە لایڤە", pf_goIn: "بچۆ ژوورەوە", pf_posts: "پۆستەکان", pf_videos: "ڤیدیۆکان", pf_noVideos: "ڤیدیۆکان لێرە دەردەکەون",
      pf_lvLeft: "{n} کۆین ماوە بۆ لێڤڵ {lv}" },
    ar: { pf_newPost: "منشور جديد", pf_edit: "✏️ تعديل", pf_cover: "📷 تغيير الخلفية", pf_follow: "＋ متابعة", pf_following: "تتابعه ✓", pf_since: "عضو منذ {d}",
      pf_native: "لغة الأم", pf_live: "مباشر الآن", pf_goIn: "ادخل", pf_posts: "المنشورات", pf_videos: "الفيديوهات", pf_noVideos: "ستظهر الفيديوهات هنا",
      pf_lvLeft: "{n} عملة حتى Lv {lv}" },
  };
  for (const [l, o] of Object.entries(PFW)) if (I18N[l]) Object.assign(I18N[l], o);
} catch {}
function galleryHtml(p, isMe) {
  const photos = (Array.isArray(p.photos) ? p.photos : []).filter((u) => safeAvatar(u));
  const tiles = photos.map((u, i) => `<button type="button" data-photo="${i}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("");
  const add = isMe && photos.length < 6 ? `<button type="button" class="add" data-addphoto="1" aria-label="add">＋</button>` : "";
  if (!tiles && !add) return `<div class="empty"><span class="big">📷</span>${esc(t("noPhotos"))}</div>`;
  return `<div class="gallery">${tiles}${add}</div>`;
}
function statsHtml(c) {
  return `<div class="tt-stats">
    <button type="button" data-fl="following"><b>${c.following}</b><span>${esc(t("followingTitle"))}</span></button><span class="sep"></span>
    <button type="button" data-fl="followers"><b>${c.followers}</b><span>${esc(t("followers"))}</span></button><span class="sep"></span>
    <div><b>${c.likes}</b><span>${esc(t("likes"))}</span></div></div>`;
}
function relTag(id) {
  if (!me || id === me.id) return "";
  if (following.has(id) && myFollowers.has(id)) return `<span class="rel friend">${esc(t("friendsTag"))}</span>`;
  if (myFollowers.has(id)) return `<span class="rel fy">${esc(t("followsYou"))}</span>`;
  return "";
}
/* ---------------- 👤 profile page (same look as the approved demo) ----------------
   cover → photo with turning ring + level, buttons beside it → name, member since, bio, languages
   → (someone else, while hosting) live-now card → following / followers / likes → (me) coins to next level
   → Posts / Videos tabs → 3-column grid (mine starts with a "＋ new post" tile) */
function pfSince(p) {
  if (!p.created_at) return "";
  const d = new Date(p.created_at); if (isNaN(d)) return "";
  const CKB_MONTHS = ["کانوونی دووەم", "شوبات", "ئازار", "نیسان", "ئایار", "حوزەیران", "تەممووز", "ئاب", "ئەیلوول", "تشرینی یەکەم", "تشرینی دووەم", "کانوونی یەکەم"];
  let s;
  if (uiLang === "ckb") s = `${CKB_MONTHS[d.getMonth()]}ی ${d.getFullYear().toLocaleString("ar-IQ", { useGrouping: false })}`;
  else { try { s = new Intl.DateTimeFormat(uiLang, { month: "long", year: "numeric" }).format(d); }
  catch { s = d.toLocaleDateString("en", { month: "long", year: "numeric" }); } }
  return t("pf_since", { d: s });
}
const pfLangName = (code) => String(LANGS[code] || code || "").replace(/^\S+\s/, "");
function pfLevelBarHtml(p) {
  const coins = Number(p.gift_coins || 0), L = coinLevel(coins);
  const pct = L >= 100 ? 100 : Math.max(2, Math.min(100, ((coins - LV_NEED[L]) / (LV_NEED[L + 1] - LV_NEED[L])) * 100));
  const txt = L >= 100 ? t("lv_max") : t("pf_lvLeft", { n: (LV_NEED[L + 1] - coins).toLocaleString("en-US"), lv: L + 1 });
  return `<button type="button" class="pf2-lvbar" data-act="level"><span class="go">👑</span>
    <span class="t"><span class="tx">${esc(txt)}</span><span class="bar"><i style="width:${pct.toFixed(1)}%"></i></span></span><span class="go">‹</span></button>`;
}
function profileCardHtml(p, o) {
  const isMe = !!o.isMe;
  const top = isMe
    ? `<span class="pf2-tl"><button class="glass" type="button" data-act="settings" aria-label="settings">⚙️</button>
       ${window.Visitors ? `<button class="glass pf2-eye" type="button" data-act="visitors" aria-label="visitors">👁️<span class="n" hidden></span></button>` : ""}</span>
       <span class="pf2-tl">${window.Support ? `<button class="glass pf2-eye" type="button" data-act="support" aria-label="support">🎧<span class="n pf-sup-dot" hidden></span></button>` : ""}
       ${window.Shop ? `<button class="glass pf2-eye" type="button" data-act="shop" aria-label="shop">🛒</button>` : ""}
       ${typeof openWallet === "function" ? `<button class="glass" type="button" data-act="wallet" aria-label="wallet">💰 <span class="c pf2-coins">…</span></button>` : ""}</span>`
    : `<button class="glass" type="button" data-act="back" aria-label="back">${document.documentElement.dir === "rtl" ? "→" : "←"}</button>
       <button class="glass" type="button" data-act="more" aria-label="more">⋯</button>`;
  let acts;
  if (isMe) acts = `<button class="btn2 ghost" type="button" data-act="edit">${esc(t("pf_edit"))}</button>`;
  else {
    const f = following.has(p.id), fm = myFollowers.has(p.id);
    acts = `<button class="btn2 ${f ? "ghost" : "pri"}" type="button" data-act="follow">${esc(f ? t("pf_following") : fm ? "＋ " + t("followBack") : t("pf_follow"))}</button>` +
      (o.canMsg ? `<button class="btn2 ic" type="button" data-act="msg" aria-label="${esc(t("messageBtn"))}">💬</button>`
                : `<button class="btn2 ic" type="button" data-act="msg-locked" aria-label="${esc(t("messageBtn"))}">🔒</button>`) +
      `<button class="btn2 ic gift" type="button" data-act="gift" aria-label="${esc(t("gifts"))}">🎁</button>`;
  }
  const rel = !me || p.id === me.id ? "" : following.has(p.id) && myFollowers.has(p.id) ? t("friendsTag") : myFollowers.has(p.id) ? t("followsYou") : "";
  const learn = (Array.isArray(p.learning) ? p.learning : []).map((l) => l && l.lang).filter(Boolean);
  const langs = (p.native_lang ? `<span class="native">🗣️ ${esc(pfLangName(p.native_lang))} <small>${esc(t("pf_native"))}</small></span>` : "") +
    learn.map((l) => `<span>📚 ${esc(pfLangName(l))}</span>`).join("");
  const coverImg = safeAvatar(p.cover_url);
  const kind = lvKind(coinLevel(p));
  return `<div class="pf2${isMe ? " me" : ""}">
    <div class="pf2-cover${coverImg ? " has-img" : ""}"${coverImg ? ` style="background-image:url('${esc(coverImg)}')"` : ""}>
      <div class="pf2-top">${top}</div>
      ${isMe ? `<button class="glass pf2-cover-btn" type="button" data-act="cover">${esc(t("pf_cover"))}</button>` : ""}
    </div>
    <div class="pf2-head">
      <div class="pf2-avrow">
        <button type="button" class="pf2-av${kind >= 5 ? " tier" + kind : ""}" aria-label="photo">
          ${avHtml(p.name, p.avatar_url, "lg")}${isMe ? `<span class="pf2-cam">📷</span>` : ""}
          <span class="pf2-lv" data-act="level">${lvPlate(p)}</span>
        </button>
        <button type="button" class="pf2-idline" hidden></button>
        <div class="pf2-acts">${acts}</div>
      </div>
      <div class="pf2-name" dir="auto"><span>${esc(p.name || "")}</span>${vfHtml(p)} ${flag(p.country)} ${rel ? `<span class="tag">${esc(rel)}</span>` : ""}</div>
      ${pfSince(p) ? `<div class="pf2-since">${esc(pfSince(p))}</div>` : ""}
      ${p.bio ? `<p class="pf2-bio" dir="auto">${esc(p.bio)}</p>` : ""}
      ${langs ? `<div class="pf2-langs">${langs}</div>` : ""}
    </div>
    ${isMe ? "" : `<div class="pf2-livebox"></div>`}
    <div class="pf2-stats">
      <button type="button" data-fl="following"><b data-n="following">…</b><small>${esc(t("followingTitle"))}</small></button>
      <button type="button" data-fl="followers"><b data-n="followers">…</b><small>${esc(t("followers"))}</small></button>
      <button type="button" data-fl="likes"><b data-n="likes">…</b><small>${esc(t("likes"))}</small></button>
    </div>
    ${isMe ? pfLevelBarHtml(p) : ""}
    <div class="pf2-tabs" role="tablist">
      <button type="button" role="tab" data-pftab="posts" aria-selected="true">${esc(t("pf_posts"))}</button>
      <button type="button" role="tab" data-pftab="videos" aria-selected="false">${esc(t("pf_videos"))}</button>
      ${window.FeedPlus ? `<button type="button" role="tab" data-pftab="reposts" aria-selected="false">${esc(t("fp_reposts"))}</button>` : ""}
    </div>
    <div class="pf-content"><div class="empty">…</div></div>
  </div>`;
}
function tileHtml(post) {
  const vid = safeVideo(post.video_url);
  return `<button type="button" class="ptile" data-ptile="${post.id}">${post.pinned_at ? `<span class="pin">📌</span>` : ""}
    ${vid ? `${vidThumb(vid, (Number(post.edit?.a) || 0) + 0.5)}<span class="pl">▶ ${fmtNum(post.view_count)}</span>`
      : post.image_url && safeAvatar(post.image_url) ? `<img src="${esc(post.image_url)}" alt="" loading="lazy">`
      : `<div class="txt" dir="auto">${esc(post.body || "")}</div>`}
    <span class="lk">❤️ ${fmtNum(post.like_count)}</span></button>`;
}
/* the profile shows only posts (photos, badges and the rest live in ⚙️ Settings) */
function renderPfContent(root) {
  const isMe = root._isMe;
  const box = root.querySelector(".pf-content");
  if (!box) return;
  const all = root._posts;
  if (!all) return;
  // 🔁 the posts this person reposted
  if (root._pfTab === "reposts" && window.FeedPlus) {
    root.querySelectorAll("[data-pftab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pftab === "reposts")));
    box.innerHTML = `<div class="empty">…</div>`;
    const p = root._p;
    FeedPlus.reposts(p.id).then((list) => {
      if (root._p !== p || root._pfTab !== "reposts") return;
      box.innerHTML = list.length ? `<div class="pgrid">${list.map(tileHtml).join("")}</div>` : `<div class="empty"><span class="big">🔁</span>${esc(t("fp_noReposts"))}</div>`;
      box.querySelectorAll("[data-ptile]").forEach((b) => b.addEventListener("click", () => {
        const i = list.findIndex((x) => x.id === Number(b.dataset.ptile)); if (i >= 0) openPostViewer(list, i);
      }));
    });
    return;
  }
  const videos = root._pfTab === "videos";
  const posts = videos ? all.filter((x) => safeVideo(x.video_url)) : all;
  root.querySelectorAll("[data-pftab]").forEach((b) => {
    b.setAttribute("aria-selected", String(b.dataset.pftab === (videos ? "videos" : "posts")));
    if (b.dataset.pftab === "posts") b.textContent = `${t("pf_posts")} · ${all.length}`;
  });
  const newTile = isMe && !videos ? `<button type="button" class="ptile new" data-act="newpost"><span>＋</span>${esc(t("pf_newPost"))}</button>` : "";
  box.innerHTML = posts.length || newTile ? `<div class="pgrid">${newTile}${posts.map(tileHtml).join("")}</div>`
    : `<div class="empty">${videos ? `<span class="big">🎬</span>${esc(t("pf_noVideos"))}` : `<span class="big">📝</span>${esc(t("noPosts"))}`}</div>`;
  // tap a post: it opens full screen, the same as the feed, and you can swipe through all of them
  box.querySelectorAll("[data-ptile]").forEach((b) => b.addEventListener("click", () => {
    const i = posts.findIndex((x) => x.id === Number(b.dataset.ptile)); if (i >= 0) openPostViewer(posts, i);
  }));
  box.querySelectorAll('[data-act="newpost"]').forEach((b) => b.addEventListener("click", openCompose));
}
// ⚡ a profile opened before shows its numbers and posts at once (from memory / the phone), then updates quietly
const pfExtraCache = new Map();
try { const s = JSON.parse(localStorage.getItem("pf_me_cache") || "null"); if (s && s.id) pfExtraCache.set(s.id, s); } catch {}
const pfKey = (c, posts) => JSON.stringify([c?.following, c?.followers, (posts || []).map((x) => [x.id, x.like_count, x.comment_count, x.pinned])]);
async function loadPfExtras(root) {
  const p = root._p;
  const kept = !root._isMe && pfMemo.get(p.id), hit = pfExtraCache.get(p.id) || (kept && kept.c && kept.posts ? { c: kept.c, posts: kept.posts } : null);
  if (hit) paintPfExtras(root, p, hit.c, hit.posts, null);
  if (!root._isMe) { const on = roomsCacheGet()?.filter((r) => r.host_id === p.id); if (on?.length) paintPfLive(root, on); }   // 🔴 in a live now, known from the list of lives
  const [c, posts, live] = await Promise.all([
    followCounts(p.id),
    sb.from("posts").select("*").eq("user_id", p.id).order("created_at", { ascending: false }).limit(60),
    root._isMe ? Promise.resolve({ data: [] })
      : sb.from("rooms").select("id,title,language,starts_at,last_seen").eq("host_id", p.id).eq("is_live", true).order("created_at", { ascending: false }).limit(3),
  ]);
  if (root._p !== p) return;
  if (posts.error) {   // 📶 no internet: what is already on the screen stays (and stays saved); nothing there yet → say why
    const box = root.querySelector(".pf-content");
    if (!hit && box) { root.querySelectorAll(".pf2-stats [data-n]").forEach((b) => { b.textContent = "–"; }); showNetFail(box, posts.error, () => { box.innerHTML = `<div class="empty">…</div>`; loadPfExtras(root); }); }
    return;
  }
  const fresh = posts.data || [];
  const same = hit && pfKey(hit.c, hit.posts) === pfKey(c, fresh);
  const entry = { id: p.id, c, posts: fresh };
  pfExtraCache.set(p.id, entry);
  if (pfExtraCache.size > 40) pfExtraCache.delete(pfExtraCache.keys().next().value);
  if (root._isMe) { try { localStorage.setItem("pf_me_cache", JSON.stringify({ ...entry, posts: fresh.slice(0, 30) })); } catch {} }
  else pfMemo.put(p.id, { c, posts: fresh.slice(0, 24) });
  paintPfExtras(root, p, c, fresh, live.data || [], same);
}
function paintPfExtras(root, p, c, postsData, liveData, onlyLive) {
  if (root._p !== p) return;
  if (onlyLive) return paintPfLive(root, liveData);
  root._posts = (postsData || []).slice();
  if (window.FeedPlus) root._posts = FeedPlus.sortPinned(root._posts); // 📌 pinned posts first
  root._posts.forEach((x) => feedCache.set(x.id, x));
  const likes = root._posts.reduce((s, x) => s + (x.like_count || 0), 0);
  const n = { following: c.following, followers: c.followers, likes };
  root.querySelectorAll(".pf2-stats [data-n]").forEach((b) => { b.textContent = fmtNum(n[b.dataset.n] || 0); });
  paintPfLive(root, liveData);
  keepMedia(root.querySelector(".pf-content") || root, () => renderPfContent(root));
}
function paintPfLive(root, liveData) {
  if (!liveData) return;   // (from memory: the live box waits for the fresh answer)
  // 🔴 hosting a live right now? (scheduled rooms that haven't started don't count)
  // (and only if the host's app was heard from lately: a live whose host closed the app is not "live now")
  const room = liveData.find((r) => (!r.starts_at || new Date(r.starts_at).getTime() <= srvNow()) && liveAlive(r));
  const lb = root.querySelector(".pf2-livebox");
  if (lb) {
    lb.innerHTML = room ? `<button type="button" class="pf2-live"><span class="eq"><i></i><i></i><i></i></span>
      <span class="t"><b>${esc(t("pf_live"))}</b><span dir="auto">${esc(room.title)} · ${esc(pfLangName(room.language))}</span></span>
      <span class="go">${esc(t("pf_goIn"))}</span></button>` : "";
    const go = lb.querySelector(".pf2-live");
    go?.addEventListener("pointerdown", () => { if (!lk && !room.locked) prefetchToken(room.id, null); }, { passive: true });
    go?.addEventListener("click", () => openRoomLink(room.id));
  }
}
function wireProfileCard(root, p, isMe, rerender) {
  root._p = p; root._isMe = isMe; root._posts = null; root._pfTab = "posts";
  root.querySelectorAll('[data-act="edit"]').forEach((b) => b.addEventListener("click", openEditProfile));
  // 🔍 a tap on the photo makes it big (a story now? → choose: the story or the photo) · on my own page 📷 changes it
  root.querySelector(".pf2-av")?.addEventListener("click", (e) => {
    if (e.target.closest(".pf2-lv")) return;
    const pic = !!safeAvatar(p.avatar_url), story = !!window.Stories?.has(p.id);
    if (isMe && (!pic || e.target.closest(".pf2-cam"))) return pickPhoto("avatar");
    if (!story) return viewFace(p, isMe);
    if (!pic) return Stories.openViewer([p.id], 0);
    openSheet(`<div class="sp-hold"><button type="button" id="fc-story"><span>📸</span>${esc(t("st_watch"))}</button><button type="button" id="fc-photo"><span>🖼️</span>${esc(t("st_photoSee"))}</button></div>`);
    const go = (fn) => () => { closeSheet(); setTimeout(fn, 120); };   // (the sheet first leaves the phone's Back history)
    $("#fc-story").addEventListener("click", go(() => Stories.openViewer([p.id], 0)));
    $("#fc-photo").addEventListener("click", go(() => viewFace(p, isMe)));
  });
  root.querySelector('[data-act="cover"]')?.addEventListener("click", (e) => { e.stopPropagation(); pickPhoto("cover"); });
  // my own profile: tapping anywhere on the background area also changes it
  if (isMe) root.querySelector(".pf2-cover")?.addEventListener("click", (e) => { if (!e.target.closest("button")) pickPhoto("cover"); });
  root.querySelector('[data-act="back"]')?.addEventListener("click", () => $("#pf-back").click());
  root.querySelector('[data-act="more"]')?.addEventListener("click", () => $("#pf-more").click());
  // 💰 / 🛒 → the shop (coins tab) · 🎧 → the support page
  root.querySelector('[data-act="wallet"]')?.addEventListener("click", () => window.Shop ? Shop.open("coins") : openWallet());
  root.querySelector('[data-act="shop"]')?.addEventListener("click", () => Shop.open("coins"));
  root.querySelector('[data-act="support"]')?.addEventListener("click", () => Support.open());
  if (isMe) try { window.Support?.refreshDot?.(); } catch {}
  root.querySelectorAll('[data-act="level"]').forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); openLevelSheet(p, isMe); }));
  root.querySelectorAll(".pf2-stats [data-fl]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.fl !== "likes") openFollowsPage(p.id, b.dataset.fl);
  }));
  window.Extras?.profile(root, p, isMe);   // ✨ animated background · 💞 CP
  root.querySelectorAll("[data-pftab]").forEach((b) => b.addEventListener("click", () => { root._pfTab = b.dataset.pftab; renderPfContent(root); }));
  window.Stories?.decorateProfile(root, p, isMe);   // 📸 ring on the photo → watch their story (friends or not)
  // my coins on the 💰 button
  const coinEl = root.querySelector(".pf2-coins");
  if (coinEl) {
    const put = (w) => { if (w && coinEl.isConnected) coinEl.textContent = Number(w.coins || 0).toLocaleString("en-US"); };
    try { put(typeof W !== "undefined" ? W.wallet || Keep.get("wallet") : null); } catch {}
    if (typeof loadWallet === "function") loadWallet().then(put).catch(() => {});
  }
  root.querySelectorAll('[data-act="settings"]').forEach((b) => b.addEventListener("click", openSettings));
  window.PeopleSearch?.fillId(root, p.id); // 🪪 the 10-digit ID under the name
  window.MePlus?.decorateProfile(root, p, isMe); // 💎 VIP · 🎂 today · 🔗 link
  // 👁️ who visited my profile (the red number = new visitors)
  const eye = root.querySelector('[data-act="visitors"]');
  if (eye) { eye.addEventListener("click", (e) => { e.stopPropagation(); window.Visitors.open(); }); window.Visitors.badge(); }
  root.querySelectorAll('[data-act="newpost"]').forEach((b) => b.addEventListener("click", openCompose));
  wirePfActs(root, p, rerender);
  loadPfExtras(root);
}
// follow · message · gift
function wirePfActs(root, p, rerender) {
  root.querySelector('[data-act="follow"]')?.addEventListener("click", async () => { await toggleFollow(p.id); rerender(); });
  root.querySelector('[data-act="msg"]')?.addEventListener("click", () => openDm(p.id));
  root.querySelector('[data-act="msg-locked"]')?.addEventListener("click", () => toast(t("mutualOnly")));
  // all gifts cost coins now (no free gifts)
  root.querySelector('[data-act="gift"]')?.addEventListener("click", () => openPaidGifts([{ id: p.id, name: p.name || t("guest") }]));
}

/* ---------------- gift points: 100 free points a day to give to others ----------------
   received points are added to XP, so the receiver's level goes up */
const GIFT_AMOUNTS = [5, 10, 25, 50, 100];
async function openGivePoints(p, after) {
  if (profile?.banned) return toast(t("e_banned"));
  openSheet(`<h1>🎁 ${esc(t("givePoints"))}</h1>
    <div class="gp-who">${avHtml(p.name, p.avatar_url, "sm")}<div><div style="font-weight:800" dir="auto">${esc(p.name)} ${lvHtml(p)}</div>
      <div class="muted small">${esc(t("pointsHelp"))}</div></div></div>
    <div class="gp-left"><span>${esc(t("pointsLeftToday"))}</span><b id="gp-left">…</b></div>
    <div class="gp-grid">${GIFT_AMOUNTS.map((a) => `<button type="button" class="gp-amt" data-amt="${a}" disabled>⭐ ${a}</button>`).join("")}</div>
    <div class="muted small" style="text-align:center;margin-top:10px">${esc(t("pointsReset"))}</div>`);
  const paint = (left) => {
    $("#gp-left").textContent = `${left} / 100`;
    document.querySelectorAll("#sheet-body .gp-amt").forEach((b) => (b.disabled = Number(b.dataset.amt) > left));
  };
  const { data, error } = await sb.rpc("points_left");
  if (error) { $("#gp-left").textContent = "—"; return toast(t("error") + error.message); }
  paint(data ?? 0);
  document.querySelectorAll("#sheet-body .gp-amt").forEach((b) => b.addEventListener("click", async () => {
    const amt = Number(b.dataset.amt);
    document.querySelectorAll("#sheet-body .gp-amt").forEach((x) => (x.disabled = true));
    const r = await sb.rpc("give_points", { p_to: p.id, p_amount: amt });
    if (r.error) {
      const m = r.error.message || "";
      toast(/no_points_left/.test(m) ? t("noPointsLeft") : /blocked/.test(m) ? t("mutualOnly") : t("error") + m);
      const again = await sb.rpc("points_left"); return paint(again.data ?? 0);
    }
    const before = levelOf(p.xp);
    p.xp = (p.xp || 0) + amt;
    const cached = profileCache.get(p.id); if (cached && cached !== p) cached.xp = p.xp;
    paint(r.data ?? 0);
    giftBurst(`⭐ +${amt}`);
    toast(levelOf(p.xp) > before ? t("pointsSentLevelUp", { name: p.name, n: amt, lv: levelOf(p.xp) }) : t("pointsSent", { name: p.name, n: amt }));
    after?.();
  }));
}
function giftBurst(text) {
  const el = document.createElement("div");
  el.className = "gp-burst"; el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}
// someone gave me points → live notice, and my level updates
let giftsChannel = null;
function subscribeGifts() {
  if (giftsChannel) return;
  giftsChannel = sb.channel("gifts-" + me.id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "point_gifts", filter: `to_id=eq.${me.id}` }, async (payload) => {
      const g = payload.new; if (!g || blocked.has(g.from_id)) return;
      const before = levelOf(profile?.xp);
      if (profile) profile.xp = (profile.xp || 0) + g.amount;
      const from = await getProfile(g.from_id);
      giftBurst(`🎁 +${g.amount}`);
      toast(levelOf(profile?.xp) > before ? t("pointsGotLevelUp", { name: from?.name || t("guest"), n: g.amount, lv: levelOf(profile?.xp) })
        : t("pointsGot", { name: from?.name || t("guest"), n: g.amount }), t("open"), () => openProfile(g.from_id));
      if (!$("#screen-main").hidden && currentTab === "me") renderMeTab();
    })
    .subscribe();
}

/* ---------------- Me tab ---------------- */
function renderMeTab() {
  const box = $("#tab-me");
  calmRedraw(box, () => {
    box.innerHTML = profileCardHtml(profile || {}, { isMe: true });
    wireProfileCard(box, profile || {}, true, renderMeTab);
  });
}
/* 👀 something is drawn again (refresh, the Me button, a new follower …): the pictures that are still the same stay the very same ones,
   so nothing blinks */
function keepMedia(root, draw) {
  const key = (x) => x.tagName + (x.dataset.big || x.getAttribute("src") || ""), old = new Map();
  root.querySelectorAll("img,video").forEach((x) => { const k = key(x); if (old.has(k)) old.get(k).push(x); else old.set(k, [x]); });
  draw();
  root.querySelectorAll("img,video").forEach((x) => {
    const o = old.get(key(x))?.shift(); if (!o || o === x || (o.tagName === "IMG" ? !(o.complete && o.naturalWidth) : o.readyState < 2)) return;
    o.className = x.className; o.style.cssText = x.style.cssText; x.replaceWith(o);
  });
}
// a whole profile: also the ring of a story, and the 👑 frame goes on moving
function calmRedraw(root, draw) {
  const was = root.querySelector(".pf2-av"), id = root._p?.id;
  keepMedia(root, draw);
  const av = root.querySelector(".pf2-av");
  if (was && av && id && id === root._p?.id) { ["st-new", "st-seen"].forEach((c) => was.classList.contains(c) && av.classList.add(c)); window.VipFrames?.carry?.(was, av); }
  window.VipFrames?.paintNow?.();   // 👑 the frame comes with the photo, not a moment later
}

/* ---------------- ⚙️ Settings: everything that isn't the profile itself ---------------- */
function openSettings() {
  const p = profile || {};
  show("screen-settings");
  const SP = window.SettingsPlus;
  // each section is its own page: Settings first shows only their names (SettingsPlus.pages), a tap opens one.
  // Plain text, no pictures: the ones that are part of a word (t("pn_menu") …) are taken off by SettingsPlus.decorate()
  const sec = (key, title, inner) => `<section class="stc" data-page="${key}" data-title="${esc(title)}"><h3>${esc(title)}</h3><div class="menu">${inner}</div></section>`;
  const tgl = (id, label, stId) => `<button type="button" id="${id}" class="tgl">${label}<span class="end" id="${stId}">…</span><span class="sw" aria-hidden="true"></span></button>`;
  $("#settings-body").innerHTML =
    sec("account", t("st_account"), `${SP ? SP.accountHtml() : ""}
      <button type="button" id="me-edit">${esc(t("editProfile"))}<span class="chev">›</span></button>
      ${window.Places ? Places.settingsRow() : ""}
      ${typeof openWallet === "function" && !window.Shop ? `<button type="button" id="me-wallet">${esc(t("w_wallet"))}<span class="chev">›</span></button>` : ""}
      <button type="button" id="me-photos">${esc(t("photos"))}<span class="end">${(p.photos || []).length}/6</span></button>
      <button type="button" id="me-id">${esc(t("yourId"))}<span class="end" id="me-id-v">…</span></button>
      ${window.PeopleSearch && !window.Shop ? `<button type="button" id="me-nice">${esc(t("ps_niceTitle"))}<span class="chev">›</span></button>` : ""}
      ${window.MePlus ? `<button type="button" id="me-bday">${esc(t("mp_bday"))}<span class="end" id="me-bday-st">…</span></button>` : ""}`) +
    sec("prefs", t("st_prefs"), `
      ${window.Push ? tgl("me-push", esc(t("pn_menu")), "me-push-st") : ""}
      ${SP && !window.NewLook ? SP.themeHtml() : ""}
      ${window.ChatPlus ? tgl("me-hide", esc(t("cp_hide")), "me-hide-st") : ""}`) +
    sec("privacy", t("st_privacy"), `
      ${window.Visitors ? tgl("me-dm", esc(t("dm_menu")), "me-dm-st") : ""}
      ${SP ? SP.friendsHtml() + SP.blockedHtml() : ""}`) +
    sec("mine", t("st_things"), `
      <button type="button" id="me-inbox">${esc(t("messagesTitle"))}<span class="chev">›</span></button>
      <button type="button" id="me-saved">${esc(t("savedWords"))}<span class="chev">›</span></button>
      ${window.FeedPlus ? `<button type="button" id="me-savedposts">${esc(t("fp_savedTitle"))}<span class="chev">›</span></button>` : ""}`) +
    sec("lang", t("appLanguage"), `<label class="st-lang"><select id="me-lang">${uiLangOptions()}</select></label>`) +
    (window.Support ? sec("support", t("sp_row"), window.Support.rowsHtml()) : "") +   // live chat + Facebook, Instagram, TikTok, email, WhatsApp
    sec("legal", t("st_legal"), `<a href="privacy.html" target="_blank" rel="noopener">${esc(t("privacy"))}<span class="chev">↗</span></a>
      <button type="button" id="me-delete" class="danger">${esc(t("deleteAccount"))}<span class="chev">›</span></button>`) +
    (isAdmin ? sec("admin", t("st_admin"), `
      <a href="admin.html" target="_blank" rel="noopener">${esc(t("adminPanel"))}<span class="chev">↗</span></a>
      <a href="admin-wallet.html" target="_blank" rel="noopener">${esc(t("w_adminWallet"))}<span class="chev">↗</span></a>
      <a href="admin-support.html" target="_blank" rel="noopener">${esc(t("sp_row"))}<span class="chev">↗</span></a>`) : "");
  window.SettingsPlus?.decorate(); // 🌙 the night look + real on / off switches
  window.SettingsPlus?.pages?.();  // 📑 the list of sections (each one opens as its own page) + "Log out" at its end
  window.AppleLogin?.settings();   // 🍏 save my account with Apple (iPhone app only)
  window.Support?.settings();      // 💬 the red number + the newest contacts from the admin panel
  if (isAdmin) planWarn();         // 💡 a free plan is close to its limit → a warning in settings (update-48)
  $("#me-edit").addEventListener("click", openEditProfile);
  $("#me-wallet")?.addEventListener("click", openWallet);
  $("#me-photos").addEventListener("click", () => {
    openSheet(`<h1>${esc(t("photos"))}</h1>${galleryHtml(profile || {}, true)}`);
    document.querySelectorAll("#sheet [data-photo]").forEach((b) => b.addEventListener("click", () => viewPhoto(profile, Number(b.dataset.photo), true)));
    document.querySelectorAll("#sheet [data-addphoto]").forEach((b) => b.addEventListener("click", () => { closeSheet(); pickPhoto("gallery"); }));
  });
  if (window.Push && $("#me-push")) { // 🔔 on / off
    const paint = async () => { const on = await window.Push.isOn(); if ($("#me-push-st")) $("#me-push-st").textContent = on ? `✅ ${t("pn_onState")}` : t("pn_offState"); return on; };
    paint();
    $("#me-push").addEventListener("click", async () => { if (await window.Push.isOn()) await window.Push.disable(); else await window.Push.enable(); paint(); });
  }
  $("#me-saved").addEventListener("click", openSaved);
  $("#me-savedposts")?.addEventListener("click", () => FeedPlus.openSaved());
  $("#me-inbox").addEventListener("click", openInbox);
  window.Visitors?.wireDm();
  window.ChatPlus?.wireHide();
  $("#me-bday")?.addEventListener("click", () => MePlus.openBirthday());
  window.MePlus?.wireBirthday();
  window.SettingsPlus?.wire(); // 🌗 look · 📵 calls · 🚫 blocked
  $("#me-lang").addEventListener("change", (e) => { setUiLang(e.target.value); openSettings(); window.SettingsPlus?.openPage?.("lang", true); });   // stay on this page, now in the new language
  // 🪪 the short ID is the only ID people see (the long inside id stays hidden)
  let myPid = null;
  sb.rpc("public_id_of", { p_user: me.id }).then(({ data }) => { myPid = data ? String(data) : null; if ($("#me-id-v")) $("#me-id-v").textContent = myPid || "—"; }, () => {});
  $("#me-id").addEventListener("click", async () => { if (!myPid) return; try { await navigator.clipboard.writeText(myPid); toast(t("copied")); } catch { prompt(t("yourId"), myPid); } });
  $("#me-nice")?.addEventListener("click", () => PeopleSearch.openNiceIds());
  $("#me-logout")?.addEventListener("click", logOut);
  $("#me-delete").addEventListener("click", () => SettingsPlus.openDelete());   // why + 7 days (settings-plus.js)
}

/* followers / following of anyone, newest first */
async function followPeople(id, kind) {
  const col = kind === "followers" ? "follower" : "followee";
  const other = kind === "followers" ? "followee" : "follower";
  const { data, error } = await sb.from("follows").select(`${col}, created_at`).eq(other, id).order("created_at", { ascending: false }).limit(300);
  if (error) throw error;
  const links = (data || []).filter((r) => !blocked.has(r[col]));
  if (!links.length) return [];
  const r = await sb.from("profiles").select(PROFILE_COLS).in("id", links.map((l) => l[col]));
  if (r.error) throw r.error;
  const byId = new Map((r.data || []).map((p) => [p.id, p]));
  (r.data || []).forEach((p) => profileCache.set(p.id, p));
  return links.filter((l) => byId.has(l[col])).map((l) => ({ p: byId.get(l[col]), at: l.created_at }));
}

/* ---------------- Followers / Following / Friends page ---------------- */
let fwUser = null, fwKind = "followers", fwPrev = "screen-main";
const visibleScreen = () => [...document.querySelectorAll("body > .screen")].find((s) => !s.hidden)?.id || "screen-main";
/* ◀ the profiles and follower lists behind this page, in order: person → their followers → another person → their followers …
   Every Back goes exactly one step. (Before: only one "page before this one" was remembered for each kind, so after the second
   person Back went round between a profile and a list for ever, and there was no way out.) */
function markWay() {   // the profile / list I am leaving now
  const s = visibleScreen(), y = window.scrollY;
  if (s === "screen-profile") wayBack.push({ s, id: pfId, prev: pfPrev, y });
  else if (s === "screen-follows") wayBack.push({ s, id: fwUser, kind: fwKind, prev: fwPrev, y });
  if (wayBack.length > 40) wayBack.shift();
}
// one step back to the page "prev"; false = it is not a profile, a list or my live
function wayBackTo(prev) {
  if (prev === "screen-room" && lk && currentRoom) { show("screen-room"); renderPeople(); return true; }   // 🎙️ opened from a live: back into it
  if (prev !== "screen-profile" && prev !== "screen-follows") return false;
  const w = wayBack.pop();
  if (!w || w.s !== prev) { wayBack = []; return false; }
  if (w.s === "screen-profile") {
    if (pfId !== w.id) { $("#pf-title").textContent = ""; $("#pf-body").innerHTML = `<div class="empty">…</div>`; $("#pf-body")._kind = "posts"; }
    pfId = w.id; pfPrev = w.prev; show(w.s); renderProfilePage();
  } else {
    if (fwUser !== w.id) $("#fw-list").innerHTML = `<div class="empty">…</div>`;
    fwUser = w.id; fwKind = w.kind; fwPrev = w.prev; fwTitle(); show(w.s); renderFollowsPage();
  }
  window.scrollTo(0, w.y);   // (the same place in the list)
  return true;
}
function fwTitle() {
  const id = fwUser; $("#fw-title").textContent = (id === me.id ? profile : profileCache.get(id))?.name || "";
  if (id !== me.id && !profileCache.has(id)) getProfile(id).then((p) => { if (fwUser === id) $("#fw-title").textContent = p?.name || ""; }, () => {});
}
async function openFollowsPage(id, kind) {
  closeSheet();
  const cur = visibleScreen();
  if (cur !== "screen-follows") { markWay(); fwPrev = cur; }
  fwUser = id; fwKind = kind || "followers"; fwSeen = Number(store.get("followersSeen") || 0);
  fwTitle();
  $("#fw-list").innerHTML = `<div class="empty">…</div>`;
  show("screen-follows");
  renderFollowsPage();
}
// ⚡ lists opened before show at once; the fresh ones replace them quietly (asked again only after 15 s)
const fwSaved = new Map();
let fwSeen = 0;
function openFollowList(id, kind) { return openFollowsPage(id, kind); }
async function renderFollowsPage() {
  const id = fwUser, hit = fwSaved.get(id) || (id === me.id ? Keep.get("fw") : null);   // (my own lists: also after the app was closed)
  if (hit) { paintFollows(id, hit); if (Date.now() - hit.at < 15e3) return; }
  const key = (h) => JSON.stringify([h.fers, h.fing].map((l) => l.map((x) => [x.p.id, x.p.name, x.p.avatar_url, x.p.gift_coins, following.has(x.p.id)])));
  let fers, fing;
  try { [fers, fing] = await Promise.all([followPeople(id, "followers"), followPeople(id, "following")]); }
  catch (e) { if (!hit && fwUser === id) showNetFail($("#fw-list"), e, renderFollowsPage); return; }
  const now = { at: Date.now(), fers, fing };
  fwSaved.delete(id); fwSaved.set(id, now);
  if (fwSaved.size > 10) fwSaved.delete(fwSaved.keys().next().value);
  if (id === me.id) {
    const slim = (l) => l.map(({ p, at }) => ({ at, p: { id: p.id, name: p.name, avatar_url: p.avatar_url, country: p.country, native_lang: p.native_lang, learning: p.learning, xp: p.xp, gift_coins: p.gift_coins } }));
    Keep.set("fw", fers.length + fing.length <= 400 ? { at: now.at, fers: slim(fers), fing: slim(fing) } : null);
  }
  if (fwUser === id && (!hit || key(hit) !== key(now))) paintFollows(id, now);
}
function paintFollows(id, { fers, fing }) {
  const kind = fwKind;
  const ferIds = new Set(fers.map((x) => x.p.id));
  const friends = fing.filter((x) => ferIds.has(x.p.id));
  const labels = { following: `${t("followingTitle")} ${fing.length}`, followers: `${t("followers")} ${fers.length}`, friends: `${t("friendsTab")} ${friends.length}` };
  document.querySelectorAll("#fw-seg [data-k]").forEach((b) => { b.textContent = labels[b.dataset.k]; b.classList.toggle("on", b.dataset.k === kind); });
  const list = kind === "followers" ? fers : kind === "following" ? fing : friends;
  const seen = fwSeen;
  const mineFollowers = id === me.id && kind === "followers";
  $("#fw-list").innerHTML = list.length ? list.map((x) => fwRow(x, mineFollowers && new Date(x.at).getTime() > seen)).join("")
    : `<div class="empty"><span class="big">👥</span>—</div>`;
  if (mineFollowers) { store.set("followersSeen", String(Date.now())); newFollowers = 0; renderMeBadge(); window.PostActivity?.sawFollowers(); }
}
function fwRow({ p }, isNew) {
  const isMe = p.id === me.id, iFollow = following.has(p.id), followsMe = myFollowers.has(p.id);
  const btn = isMe ? "" : `<button type="button" class="btn sm ${iFollow ? "ghost" : ""}" data-fwf="${esc(p.id)}">${esc(iFollow ? t("unfollow") : followsMe ? t("followBack") : t("follow"))}</button>`;
  return `<div class="row-item" data-person="${esc(p.id)}">${avHtml(p.name, p.avatar_url, "sm")}
    <div class="info"><div class="name" dir="auto">${esc(p.name)} ${flag(p.country)} ${lvHtml(p)}${isNew ? `<span class="new-tag">${esc(t("newTag"))}</span>` : ""}</div>
      <div class="meta">${relTag(p.id)} ${esc(langsLine(p))}</div></div>${btn}</div>`;
}
$("#fw-seg").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) { fwKind = b.dataset.k; renderFollowsPage(); } });
$("#fw-list").addEventListener("click", async (e) => {
  const fb = e.target.closest("[data-fwf]");
  if (fb) { e.stopPropagation(); fb.disabled = true; await toggleFollow(fb.dataset.fwf); renderFollowsPage(); return; }
  const row = e.target.closest("[data-person]");
  if (row) openProfile(row.dataset.person);
});
$("#fw-back").addEventListener("click", () => { if (!wayBackTo(fwPrev)) goMain(); });

/* ---------------- Someone else's profile page ---------------- */
let pfPrev = "screen-main", pfId = null;
async function openProfilePage(id) {
  if (!id) return;
  closeSheet();
  if (id === me.id) return goMain("me");
  const cur = visibleScreen();
  if (cur !== "screen-profile") { markWay(); pfPrev = cur; }
  else if (pfId && pfId !== id) { markWay(); pfPrev = cur; }   // from one person straight to another (their partner, a visitor …)
  pfId = id;
  $("#pf-title").textContent = "";
  $("#pf-body").innerHTML = `<div class="empty">…</div>`;
  $("#pf-body")._kind = "posts";
  show("screen-profile");
  await renderProfilePage();
}
async function renderProfilePage() {
  const id = pfId, root = $("#pf-body");
  // ⚡ someone the phone already knows (from the feed, a list, a chat…) shows at once; it is drawn again only if something changed
  let shown = null;   // what is on the screen: { p, can }
  const paint = (p, can) => {
    const card = (q, c) => profileCardHtml(q, { isMe: false, canMsg: c }), html = card(p, can);
    if (shown) {
      // ⚡ the same person with the same words: nothing is drawn again (before: the whole page was, a moment after it opened)
      if (card(shown.p, shown.can) === html) return;
      if (card(shown.p, can) === html) {   // only "may I write to them" is different: only the row of buttons changes
        const box = document.createElement("template"); box.innerHTML = html;
        const neu = box.content.querySelector(".pf2-acts"), old = root.querySelector(".pf2-acts");
        if (neu && old) { old.replaceWith(neu); shown.can = can; return wirePfActs(root, p, renderProfilePage); }
      }
    }
    shown = { p, can };
    $("#pf-title").textContent = p.name;
    calmRedraw(root, () => { root.innerHTML = html; wireProfileCard(root, p, false, renderProfilePage); });
  };
  const memo = pfMemo.get(id), known = profileCache.get(id)?.created_at ? profileCache.get(id) : memo?.p;
  if (known?.created_at) paint(known, pfCanMsg.has(id) ? pfCanMsg.get(id) : memo && "can" in memo ? memo.can : following.has(id) && myFollowers.has(id));
  const [prof, canMsg] =navigator.onLine === false ? [{ error: { message: "offline" } }, false] : await Promise.all([
    sb.from("profiles").select(PROFILE_COLS + ",photos").eq("id", id).maybeSingle(),
    sb.rpc("can_message", { p_other: id }).then((r) => r.data === true, () => false),
  ]);
  if (pfId !== id) return;
  let p = prof.data;
  if (prof.error && isNetError(prof.error)) {   // 📶 no internet: the profile as seen last time, or a clear message
    if (shown) return;
    p = profileCache.get(id);
    if (!p) return showNetFail($("#pf-body"), prof.error, () => openProfilePage(id));
  } else if (prof.error) p = (await sb.from("profiles").select(PROFILE_COLS).eq("id", id).maybeSingle()).data;
  if (pfId !== id) return;
  if (!p && prof.error) { if (!shown) showNetFail($("#pf-body"), prof.error, () => openProfilePage(id)); return; }   // the server had a problem: say it, with "Try again"
  if (!p) { $("#pf-body").innerHTML = `<div class="empty">—</div>`; return; }
  profileCache.set(id, p); pfCanMsg.set(id, canMsg);
  const { photos, ...slim } = p; pfMemo.put(id, { p: slim, can: canMsg });
  paint(p, canMsg);
  window.Visitors?.log(id); // 👁️ they will see I visited
}
const pfCanMsg = new Map();   // may I write to this person? (the last answer)
// ⚡ the last 25 profiles I opened (the person, the numbers, the newest posts, the look, the couple), kept on the phone:
// they open complete at once, also after the app was closed
const pfMemo = (() => {
  let m = null, wait = 0;
  const all = () => { if (!m) { m = new Map(); try { m = new Map(Keep.get("pf") || []); } catch {} } return m; };
  return {
    get: (id) => (me && all().get(id)) || null,
    put(id, part) {
      if (!me || !id) return;
      const a = all(), v = { ...(a.get(id) || {}), ...part };
      a.delete(id); a.set(id, v); if (a.size > 25) a.delete(a.keys().next().value);
      clearTimeout(wait); wait = setTimeout(() => { if (!leavingApp) Keep.set("pf", [...a]); }, 900);
    },
  };
})();
$("#pf-back").addEventListener("click", () => {
  if (pfPrev === "screen-inbox") openInbox();
  else if (pfPrev === "screen-dm" && dmWith) show("screen-dm");
  else if (wayBackTo(pfPrev)) return;               // a list of followers, another person, or my live
  else if (window.ProPages?.back(pfPrev)) return;   // the search page, or a hashtag's page
  else goMain();
});
$("#pf-more").addEventListener("click", () => {
  const id = pfId; if (!id) return;
  openSheet(`<div class="menu" style="box-shadow:none">
    <button type="button" id="pm-report" class="danger">🚩 ${esc(t("report"))}</button>
    <button type="button" id="pm-block" class="danger">${esc(blocked.has(id) ? t("unblock") : "⛔ " + t("block"))}</button>
    <button type="button" id="pm-close">${esc(t("close"))}</button></div>`);
  $("#pm-report").addEventListener("click", () => openReport({ userId: id }));
  $("#pm-block").addEventListener("click", async () => { closeSheet(); await toggleBlock(id); renderProfilePage(); });
  $("#pm-close").addEventListener("click", closeSheet);
});

/* ---------------- 🔍 the profile photo, big: tap it on a profile (or on the card of somebody in a live) ---------------- */
let faceEl = null;
function viewFace(p, isMe) {
  const u = safeAvatar(p?.avatar_url); if (!u || faceEl) return;
  const v = faceEl = document.createElement("div"); v.className = "face-view";
  v.innerHTML = `<button type="button" class="fv-x" aria-label="${esc(t("close"))}">✕</button>
    <figure><span class="fv-pic"><img src="${esc(u)}" alt=""></span>
      <figcaption dir="auto">${esc(p.name || "")}${p.id ? vfId(p.id) : ""} ${flag(p.country)}</figcaption>
      ${isMe ? `<button type="button" class="fv-ch">📷 ${esc(t("st_photoNew"))}</button>` : ""}</figure>`;
  document.body.appendChild(v);
  // the small photo is there at once; the sharp one takes its place when it has arrived (photos put on from now have one)
  if (/\/avatar\.jpg(\?v=\d+)?$/.test(u)) { const im = new Image(); im.onload = () => { const e = v.querySelector(".fv-pic img"); if (e) e.src = im.src; }; im.src = u.replace("/avatar.jpg", "/avatar-big.jpg"); }
  history.pushState({ pv: 1, fv: 1 }, "");
  v.addEventListener("click", (e) => {
    if (e.target.closest(".fv-ch")) pickPhoto("avatar"); else if (e.target.closest(".fv-pic")) return;
    if (history.state?.fv) history.back(); else closeFace();
  });
}
function closeFace() { faceEl?.remove(); faceEl = null; }
window.addEventListener("popstate", (e) => { if (!e.state?.fv) closeFace(); });   // the phone's Back closes it too

/* ---------------- Profile photo gallery (up to 6) ---------------- */
async function addGalleryPhoto(file) {
  if ((profile?.photos || []).length >= 6) return toast(t("photosMax"));
  toast("📷 …");
  try {
    const blob = await shrinkPhoto(file, 1080, false);
    const id = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
    const path = `${me.id}/p-${id}.jpg`;
    const up = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg", cacheControl: "604800" });
    if (up.error) throw up.error;
    const url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    const photos = [...(profile.photos || []), url].slice(0, 6);
    const { data, error } = await sb.from("profiles").update({ photos }).eq("id", me.id).select().single();
    if (error) { sb.storage.from("avatars").remove([path]); throw error; }
    profile = data; profileCache.set(me.id, data);
    if (currentTab === "me") renderMeTab();
  } catch (err) { console.error(err); toast(t("photoFail") + (err?.message || err)); }
}
function viewPhoto(p, i, isMe) {
  const url = (p.photos || [])[i];
  if (!url) return;
  openSheet(`<div class="photo-view"><img src="${esc(url)}" alt=""></div>
    <div class="actions">${isMe ? `<button type="button" class="btn danger-ghost" id="ph-del">🗑️ ${esc(t("deletePhoto"))}</button>` : ""}
      <button type="button" class="btn line" id="ph-close">${esc(t("close"))}</button></div>`);
  $("#ph-close").addEventListener("click", closeSheet);
  $("#ph-del")?.addEventListener("click", async () => {
    if (!confirm(t("deletePhotoConfirm"))) return;
    const path = url.slice(AVATAR_PREFIX.length).split("?")[0];
    const photos = (profile.photos || []).filter((u) => u !== url);
    const { data, error } = await sb.from("profiles").update({ photos }).eq("id", me.id).select().single();
    if (error) return toast(t("error") + error.message);
    sb.storage.from("avatars").remove([path]);
    profile = data; profileCache.set(me.id, data);
    closeSheet(); renderMeTab();
  });
}

/* 👑 a new level shows everywhere in the same second: my/their profile badge + level bar, and the seats in a live */
function refreshLevel(userId, coins) {
  if (!userId || !Number.isFinite(Number(coins))) return;
  const c = profileCache.get(userId); if (c) c.gift_coins = Math.max(c.gift_coins || 0, Number(coins));
  const isMe = typeof me !== "undefined" && me && userId === me.id;
  if (isMe && profile) profile.gift_coins = Math.max(profile.gift_coins || 0, Number(coins));
  const p = isMe ? profile : c || { gift_coins: Number(coins) };
  const roots = [];
  if (isMe) roots.push(document.getElementById("tab-me"));
  if (typeof pfId !== "undefined" && pfId === userId) roots.push(document.getElementById("pf-body"));
  for (const root of roots) {
    if (!root) continue;
    const lv = root.querySelector(".pf2-lv"); if (lv) lv.innerHTML = lvPlate(p);
    const bar = root.querySelector(".pf2-lvbar");
    if (bar) { const tmp = document.createElement("div"); tmp.innerHTML = pfLevelBarHtml(p); bar.innerHTML = tmp.firstElementChild.innerHTML; }
  }
  window.LiveLook?.setLevel?.(userId, coinLevel(Number(p.gift_coins || coins)));
  if (lk && currentRoom) renderPeople();
}
window.refreshLevel = refreshLevel;

/* ---------------- "X followed you" notifications ---------------- */
let newFollowers = 0, followChannel = null;
function renderMeBadge() {
  const b = $("#me-badge");
  b.hidden = !newFollowers; b.textContent = newFollowers > 9 ? "9+" : String(newFollowers);
}
async function checkNewFollowers() {
  const seen = new Date(Number(store.get("followersSeen") || 0)).toISOString();
  const { count } = await sb.from("follows").select("follower", { count: "exact", head: true }).eq("followee", me.id).gt("created_at", seen);
  newFollowers = count || 0; renderMeBadge();
}
function subscribeFollows() {
  if (followChannel) return;
  followChannel = sb.channel("fl-" + me.id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "follows", filter: `followee=eq.${me.id}` }, async (payload) => {
      const f = payload.new;
      if (!f || blocked.has(f.follower)) return;
      newFollowers++; renderMeBadge(); myFollowers.add(f.follower); window.PostActivity?.check(true);   // 🔔 (also in the notifications)
      if (currentTab === "me" && !$("#screen-main").hidden) renderMeTab();
      if (lk) return; // don't interrupt a voice room
      const p = await getProfile(f.follower);
      const name = p?.name || t("guest");
      if (following.has(f.follower)) toast(t("nowFriends", { name }), t("messageBtn"), () => openDm(f.follower), p || { name });
      else toast(t("followedYou", { name }), t("followBack"), async () => {
        await toggleFollow(f.follower);
      }, p || { name });
    })
    .subscribe();
}

/* ---------------- Edit profile ---------------- */
let editLearning = [];
function openEditProfile() {
  const p = profile || {};
  pendingPhoto = null;
  $("#edit-photo-preview").innerHTML = safeAvatar(p.avatar_url) ? `<img src="${esc(p.avatar_url)}" alt="">` : "📷";
  $("#edit-name").value = p.name || "";
  window.Places?.mount($("#edit-place"), p);   // male / female, flag, city
  $("#edit-native").innerHTML = langOptions(p.native_lang || "", true);
  editLearning = (p.learning || []).map((l) => ({ ...l }));
  if (!editLearning.length) editLearning.push({ lang: "", level: "beginner" });
  renderLearningRows();
  $("#edit-bio").value = p.bio || "";
  show("screen-edit");
}
function renderLearningRows() {
  $("#edit-learning").innerHTML = editLearning.map((l, i) => `<div class="learn-row">
      <select data-i="${i}" data-k="lang">${langOptions(l.lang, true)}</select>
      <select data-i="${i}" data-k="level">${levelOptions(l.level)}</select>
      <button type="button" class="icon-btn" data-del="${i}" aria-label="remove">✕</button></div>`).join("");
  $("#edit-add-lang").hidden = editLearning.length >= 3;
}
$("#edit-learning").addEventListener("change", (e) => {
  const s = e.target.closest("select[data-i]"); if (!s) return;
  editLearning[Number(s.dataset.i)][s.dataset.k] = s.value;
});
$("#edit-learning").addEventListener("click", (e) => {
  const b = e.target.closest("[data-del]"); if (!b) return;
  editLearning.splice(Number(b.dataset.del), 1); renderLearningRows();
});
$("#edit-add-lang").addEventListener("click", () => { if (editLearning.length < 3) { editLearning.push({ lang: "", level: "beginner" }); renderLearningRows(); } });
$("#edit-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#edit-name").value.trim();
  if (name.length < 2) return toast(t("nameShort"));
  const btn = e.submitter; if (btn) btn.disabled = true;
  try {
    const seen = new Set();
    const learning = editLearning.filter((l) => l.lang && !seen.has(l.lang) && seen.add(l.lang)).map((l) => ({ lang: l.lang, level: l.level || "beginner" }));
    const row = { name, ...window.Places?.row($("#edit-place")), native_lang: $("#edit-native").value || null, learning, bio: $("#edit-bio").value.trim() || null };
    if (pendingPhoto) { row.avatar_url = await uploadPhoto(pendingPhoto); pendingPhoto = null; }
    const { data, error } = await sb.from("profiles").update(row).eq("id", me.id).select().single();
    if (error) throw error;
    profile = data; profileCache.set(profile.id, profile);
    toast(t("profileSaved"));
    goMain("me");
  } catch (err) { console.error(err); toast(/name_taken/.test(err?.message || "") ? t("nameTaken") : t("error") + (err?.message || err)); }
  finally { if (btn) btn.disabled = false; }
});

/* ---------------- Saved words ---------------- */
async function openSaved() {
  show("screen-saved");
  const box = $("#saved-list");
  box.innerHTML = `<div class="empty">…</div>`;
  const { data, error } = await sb.from("saved_words").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) return showNetFail(box, error, openSaved);
  const rows = data || [];
  box.innerHTML = rows.length ? rows.map((w) => `<div class="row-item" style="cursor:default">
      <div class="info"><div class="name" dir="auto" style="white-space:normal">${esc(w.text)}</div><div class="meta">${esc(new Date(w.created_at).toLocaleDateString(uiLang))}</div></div>
      <button class="icon-btn" data-delw="${w.id}" aria-label="delete">🗑️</button></div>`).join("")
    : `<div class="empty"><span class="big">⭐</span>${esc(t("noSaved"))}</div>`;
  box.querySelectorAll("[data-delw]").forEach((b) => b.addEventListener("click", async () => {
    await sb.from("saved_words").delete().eq("id", Number(b.dataset.delw));
    openSaved();
  }));
}
async function saveWord(text) {
  const { error } = await sb.from("saved_words").insert({ text: text.slice(0, 300) });
  toast(error ? t("error") + error.message : t("savedOk"));
}

/* ---------------- Delete account ---------------- */
// 💡 admins: warn in settings when a free plan (database, storage, users, emails, voice minutes) passes 70%
async function planWarn() {
  try {
    const { data: u, error } = await sb.rpc("admin_usage"); if (error || !u) return;
    const NAMES = { db_mb: "Database", storage_mb: "Storage", mau: "Users", emails_day: "Emails", voice_min_month: "Voice" };
    const near = Object.keys(NAMES).map((k) => ({ k, p: u.limits?.[k] ? (Number(u[k] || 0) / Number(u.limits[k])) * 100 : 0 })).filter((x) => x.p >= 70);
    if (!near.length || document.getElementById("me-planwarn")) return;
    const anchor = document.querySelector('a[href="admin.html"]'); if (!anchor) return;
    anchor.insertAdjacentHTML("beforebegin", `<a href="admin.html" target="_blank" rel="noopener" id="me-planwarn" style="color:#e11d48;font-weight:800">${near.map((x) => `${NAMES[x.k]} ${Math.round(x.p)}%`).join(" · ")}<span class="chev">↗</span></a>`);
    const row = document.querySelector('.st-hub [data-open="admin"] .sub'); if (row) { row.innerHTML = `<bdi>${near.map((x) => `${NAMES[x.k]} ${Math.round(x.p)}%`).join(" · ")}</bdi>`; row.style.color = "#e11d48"; row.style.opacity = 1; row.hidden = false; }
  } catch {}
}

// 🚪 log out: the account stays as it is; signing in again (same email / Google / Apple) brings everything back
async function logOut() {
  if (!confirm(t("logOutQ"))) return;
  await signOutHere();
  me = null; profile = null; following.clear(); blocked.clear();
  location.reload();   // back to the welcome screen
}

/* =====================================================================
   Profile sheet, follow, block, report
   ===================================================================== */
async function getProfile(id) {
  if (profileCache.has(id)) return profileCache.get(id);
  const { data } = await sb.from("profiles").select(PROFILE_COLS).eq("id", id).maybeSingle();
  if (data) profileCache.set(id, data);
  return data;
}
async function openProfile(id, participant) {
  if (!participant || !lk) return openProfilePage(id); // outside a voice room: open the full profile page
  const isMe = id === me.id;
  const inRoom = participant && lk && currentRoom;
  const hostHere = inRoom && amHost() && !isMe && id !== currentRoom.host_id;
  const speaker = inRoom && isSpeaker(participant);
  const [prof0, counts, canMsg] = await Promise.all([ // all at once, not one after another
    getProfile(id),
    followCounts(id),
    isMe ? Promise.resolve(false) : sb.rpc("can_message", { p_other: id }).then((r) => r.data === true).catch(() => false),
  ]);
  if (!isMe) window.Visitors?.log(id); // 👁️ a visit, also from inside a live room
  const p = prof0 || { id, name: participant?.name || t("guest"), avatar_url: partMeta(participant || {}).avatar };
  let actions = "";
  if (!isMe) {
    actions += `<button class="btn ${following.has(id) ? "ghost" : ""}" id="sh-follow">${esc(following.has(id) ? t("unfollow") : t("follow"))}</button>`;
    if (!inRoom) actions += canMsg
      ? `<button class="btn" id="sh-msg">💬 ${esc(t("messageBtn"))}</button>`
      : `<button class="btn line" id="sh-msg-locked" title="${esc(t("mutualOnly"))}">🔒 ${esc(t("messageBtn"))}</button>`;
    if (hostHere) {
      if (speaker) actions += `<button class="btn ghost" id="sh-speaker">${esc(t("toListener"))}</button>`;
      else {
        actions += `<button class="btn ghost" id="sh-invite">🎙️ ${esc(t("inviteToStage"))}</button>`;
        if (handUp(participant)) actions += `<button class="btn ghost" id="sh-speaker">${esc(t("allow"))}</button>`;
      }
      if (typeof safetyButtons === "function") actions += safetyButtons(participant); // 🛡️ mic off / stop chat
      actions += window.LiveHost?.hostButtons(id) || "";   // 🛡️ make admin / change the role
      actions += `<button class="btn danger-ghost" id="sh-kick">🚪 ${esc(t("removeFromRoom"))}</button>`;
    } else if (inRoom) actions += window.LiveHost?.modButtons(id, participant) || "";   // 🛡️ I am an admin here
    actions += `<button class="btn line" id="sh-report">🚩 ${esc(t("report"))}</button>`;
    actions += `<button class="btn danger-ghost" id="sh-block">${esc(blocked.has(id) ? t("unblock") : "⛔ " + t("block"))}</button>`;
  }
  openSheet(`
    <div class="profile-head">
      <span class="ring">${avHtml(p.name, p.avatar_url, "lg")}</span>
      <div class="nm" dir="auto">${esc(p.name)} ${flag(p.country)} ${lvHtml(p)}</div>
      ${inRoom ? window.LiveHost?.chip(id) || "" : ""}
      ${p.bio ? `<div class="muted" dir="auto">${esc(p.bio)}</div>` : ""}
      <div class="muted small">${esc(langsLine(p))}</div>
    </div>
    ${countsHtml(counts)}
    <div class="stats3"><div><b>${p.xp || 0}</b><span>${esc(t("xp"))}</span></div><div><b>🔥 ${p.streak || 0}</b><span>${esc(t("dayStreak"))}</span></div><div><b>${p.minutes || 0}</b><span>${esc(t("minutesLbl"))}</span></div></div>
    ${badgesHtml(p)}
    <div class="actions">${actions}</div>`);
  document.querySelectorAll("#sheet [data-fl]").forEach((b) => b.addEventListener("click", () => openFollowList(id, b.dataset.fl)));
  document.querySelector("#sheet .profile-head .ring")?.addEventListener("click", () => viewFace(p));   // 🔍
  $("#sh-msg")?.addEventListener("click", () => { closeSheet(); openDm(id); });
  $("#sh-msg-locked")?.addEventListener("click", () => toast(t("mutualOnly")));
  $("#sh-follow")?.addEventListener("click", () => toggleFollow(id).then(() => openProfile(id, participant)));
  $("#sh-block")?.addEventListener("click", () => toggleBlock(id).then(() => closeSheet()));
  $("#sh-report")?.addEventListener("click", () => openReport({ userId: id }));
  $("#sh-speaker")?.addEventListener("click", async () => { closeSheet(); await setSpeaker(id, !speaker); });
  $("#sh-invite")?.addEventListener("click", async () => { closeSheet(); await inviteToStage(id); });
  if (typeof wireSafetyButtons === "function") wireSafetyButtons(id);
  window.LiveHost?.wire(id, p.name || t("guest"));
  $("#sh-kick")?.addEventListener("click", async () => {
    if (!confirm(t("removeConfirm", { name: p.name }))) return;
    closeSheet(); await hostAction({ action: "kick", identity: id });
    window.LiveHost?.dropped(id);
  });
}
async function toggleFollow(id) {
  if (following.has(id)) { await sb.from("follows").delete().eq("follower", me.id).eq("followee", id); following.delete(id); }
  else {
    const { error } = await sb.from("follows").insert({ followee: id });
    if (error) toast(t("error") + error.message);
    else {
      following.add(id);
      window.Push?.notify("follow", { target: id }); // 🔔
      // they already follow me → we are friends now and can chat
      // (asked behind the button: it says "Following" as soon as the follow is saved)
      sb.from("follows").select("follower").eq("follower", id).eq("followee", me.id).maybeSingle().then(async (back) => {
        if (!back.data) return;
        const p = await getProfile(id), name = p?.name || t("guest");
        toast(t("nowFriends", { name }), lk ? null : t("messageBtn"), () => openDm(id), p || { name });
      }, () => {});
    }
  }
  fwSaved.forEach((v) => (v.at = 0)); pfCanMsg.delete(id);   // these lists changed: ask again next time
  if (currentTab === "partners" && !$("#screen-main").hidden) renderPartnersTab();
}
async function toggleBlock(id) {
  fwSaved.clear(); Keep.set("fw", null); pfCanMsg.delete(id);
  if (blocked.has(id)) { await sb.from("blocks").delete().eq("blocker", me.id).eq("blocked", id); blocked.delete(id); }
  else {
    const { error } = await sb.from("blocks").insert({ blocked: id });
    if (error) return toast(t("error") + error.message);
    blocked.add(id);
    if (following.has(id)) { await sb.from("follows").delete().eq("follower", me.id).eq("followee", id); following.delete(id); }
    toast(t("blockedOk"));
  }
  applyBlockToRoom();
}
function openReport({ userId, roomId, postId }) {
  const reasons = [["spam", "reasonSpam"], ["harassment", "reasonHarass"], ["inappropriate", "reasonInappropriate"], ["underage", "reasonUnderage"], ["other", "reasonOther"]];
  openSheet(`<h1>🚩 ${esc(t("reportTitle"))}</h1>
    <form id="report-form">
      ${reasons.map(([v, k], i) => `<label class="reason"><input type="radio" name="reason" value="${v}" ${i === 0 ? "checked" : ""}>${esc(t(k))}</label>`).join("")}
      <textarea id="report-details" maxlength="500" dir="auto" placeholder="${esc(t("detailsPh"))}"></textarea>
      <div class="actions"><button type="button" class="btn line" id="report-cancel">${esc(t("cancel"))}</button><button type="submit" class="btn">${esc(t("send"))}</button></div>
    </form>`);
  $("#report-cancel").addEventListener("click", closeSheet);
  $("#report-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const reason = e.target.querySelector("input[name=reason]:checked")?.value || "other";
    const { error } = await sb.from("reports").insert({
      reported_user: userId || null, room_id: roomId || currentRoom?.id || null, ...(postId ? { post_id: postId } : {}),
      reason, details: $("#report-details").value.trim() || null,
    });
    closeSheet();
    toast(error ? t("error") + error.message : t("reportSent"));
  });
}

/* =====================================================================
   Voice room (LiveKit) — stage with seats, audience, chat with replies
   ===================================================================== */
const MAX_STAGE = 10;              // seats on stage, host included (2 rows of 5)
let replyTo = null, heartbeatTimer = null, accessToken = null, rejoinTries = 0;
const pendingInvites = new Set();  // people the host invited to the stage
const enc = (o) => new TextEncoder().encode(JSON.stringify(o));

function amHost() { return !!(currentRoom && me && currentRoom.host_id === me.id); }
function isSpeaker(p) { return !!p && (p.identity === currentRoom?.host_id || !!p.permissions?.canPublish); }
function handUp(p) { return p?.attributes?.hand === "1"; }
function allParticipants() { return lk ? [lk.localParticipant, ...lk.remoteParticipants.values()] : []; }
function stageCount() { return allParticipants().filter(isSpeaker).length; }
function findParticipant(id) { return !lk ? null : id === lk.localParticipant.identity ? lk.localParticipant : lk.remoteParticipants.get(id); }
function hostParticipant() { return currentRoom ? findParticipant(currentRoom.host_id) : null; }

function setRoomHeader(row) {
  $("#room-title-view").textContent = row.title;
  $("#room-tags").innerHTML = `<span class="tg live">LIVE</span><span class="tg">${esc(LANGS[row.language] || row.language)}</span>
    <span class="tg lv">${esc(LEVEL_CODES[row.level] || "")}</span>${row.video ? `<span class="tg">📹</span>` : ""}${row.is_private ? `<span class="tg">🔒</span>` : ""}`;
  const f = $("#room-follow");
  f.hidden = !me || row.host_id === me.id;
  if (!f.hidden) { const on = following.has(row.host_id); f.textContent = on ? t("unfollow") : t("follow"); f.classList.toggle("on", on); }
  window.LiveLook?.header(); // host photo · Lv · ID
}
$("#room-follow").addEventListener("click", async () => { if (!currentRoom) return; await toggleFollow(currentRoom.host_id); setRoomHeader(currentRoom); });

/* ---------- 📱 iPhone / Android app: pages that open "in a new window" ----------
   The app can't open a new window, so these links did nothing. The admin pages are also NOT inside the
   app (kept out on purpose). So in the app they open the website's page in the phone's own browser
   (Safari / Chrome) — log in there once with the same admin account. */
document.addEventListener("click", (e) => {
  try { if (!window.Capacitor?.isNativePlatform?.()) return; } catch { return; }
  const a = e.target.closest?.('a[target="_blank"][href]');
  const href = a?.getAttribute("href") || "";
  if (!a || /^[a-z]+:/i.test(href) || !/\.html(\?|#|$)/i.test(href)) return;
  e.preventDefault();
  // an address outside the app → Capacitor hands it to the phone's browser
  location.href = OUR_SITE + href.replace(/^\.?\//, "");
}, true);

/* ---------- help when voice can't start on a phone ---------- */
function inAppBrowser() {
  // our own Android/iPhone app is a WebView too, but voice works there: never warn inside it
  try { if (window.Capacitor?.isNativePlatform?.()) return false; } catch {}
  const ua = navigator.userAgent || "";
  return /FBAN|FBAV|FB_IAB|Instagram|Snapchat|musical_ly|TikTok|Line\/|; wv\)/i.test(ua);
}
function showVoiceHelp(message, link) {
  const tips = [t("tip1"), t("tip2"), t("tip3")];
  openSheet(`<div class="invite-card"><div class="big">🎧</div><h1>${esc(t("joinFailTitle"))}</h1></div>
    ${message ? `<div class="notice" dir="auto">${esc(message)}</div>` : ""}
    <ul class="muted" style="padding-inline-start:20px;margin:8px 0">${tips.map((x) => `<li style="margin:6px 0">${esc(x)}</li>`).join("")}</ul>
    <div class="actions"><button type="button" class="btn line" id="vh-copy">🔗 ${esc(t("copyLink"))}</button><button type="button" class="btn" id="vh-ok">${esc(t("close"))}</button></div>`);
  $("#vh-copy").addEventListener("click", async () => {
    const url = link || location.href;
    try { await navigator.clipboard.writeText(url); toast(t("linkCopied")); } catch { prompt(t("copyLink"), url); }
  });
  $("#vh-ok").addEventListener("click", closeSheet);
}

async function joinRoom(row, code) {
  if (row && lk && window.LiveLook?.isMinimized()) { // a live is minimized: its own room → go back to it; another → exit first
    if (currentRoom && row.id === currentRoom.id) return LiveLook.restore();
    return toast(t("ll_inLive"));
  }
  if (!row || lk) return;
  if (profile?.banned) return toast(t("e_banned"));
  if (!window.LivekitClient) toast(t("connecting"));   // weak internet: the voice library is still on its way
  if (!window.LivekitClient && !(await voiceLib())) return showVoiceHelp(t("loadFail"), roomLink({ ...row, join_code: code || row.join_code }));
  if (lk) return;
  if (!LivekitClient.isBrowserSupported()) return showVoiceHelp(t("browserUnsupported"), roomLink({ ...row, join_code: code || row.join_code }));
  currentRoom = row; currentCode = code || row.join_code || null;
  const turn = ++joinTurn, left = () => turn !== joinTurn || currentRoom?.id !== row.id;   // the person went out while we were still connecting
  let inside = false;
  replyTo = null; $("#reply-bar").hidden = true; pendingInvites.clear();
  setRoomHeader(row);
  window.RoomsPlus?.paint(); // 📝 the note board
  $("#room-status").textContent = t("connecting");
  $("#seats").innerHTML = ""; $("#audience").innerHTML = ""; $("#topic-box").innerHTML = ""; $("#chat-list").innerHTML = "";
  $("#mic-btn").disabled = true; $("#mic-btn").hidden = true; $("#hand-btn").hidden = true; $("#topic-btn").hidden = true;
  if ($("#bg-btn")) $("#bg-btn").hidden = true;
  prePaintRoom(row);   // ⚡ the host's photo + name are there at once (not an empty screen while connecting)
  show("screen-room");
  window.RoomLooks?.open?.();   // 🏙️ the live's background is there at once
  keepAwake(true);   // 🔆 the screen never goes dark while in a live

  // ⚡ the entry ticket, the host's microphone and the line to the voice server all start at the same moment
  const tokP = roomToken(row.id, currentCode); // often already asked for when the finger touched the live
  try { const u = store.get("lkUrl"); if (u) new LivekitClient.Room().prepareConnection(u).catch(() => {}); } catch {}
  let preMic = null;
  if (row.host_id === me?.id) { try { preMic = LivekitClient.createLocalAudioTrack({ echoCancellation: true, noiseSuppression: true, autoGainControl: true }).catch(() => null); } catch {} }
  try {
    const { data: { session } } = await sb.auth.getSession();
    accessToken = session?.access_token || null;
    // 📶 weak internet: a ticket that got lost on the way is asked for again (an answer like "room full" is final)
    let tok = await tokP;
    for (let n = 1; n < 4 && tok.error && typeof tok.error.context?.json !== "function" && !left(); n++) {
      await new Promise((r) => setTimeout(r, 1000 * n));
      if (!left()) tok = await roomToken(row.id, currentCode);
    }
    if (left()) { (await preMic)?.stop(); return; }
    const { data, error } = tok;
    if (data?.url) { try { store.set("lkUrl", data.url); } catch {} }
    if (error) {
      let code2 = "";
      try { code2 = (await error.context.json()).error; } catch {}
      const e2 = new Error(errText(code2, error.message));
      e2.known = !!(code2 && I18N.en["e_" + code2]); // room full, removed, not started… — no browser tips needed
      throw e2;
    }
    const E = LivekitClient.RoomEvent;
    const V = LivekitClient.VideoPresets;
    const room = new LivekitClient.Room({
      // viewers receive the size they show, measured in real screen pixels (sharp on phone screens)
      adaptiveStream: { pixelDensity: "screen" }, dynacast: true,
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      ...(row.video ? {
        videoCaptureDefaults: { resolution: V.h1080.resolution, facingMode: "user" },
        publishDefaults: CAM_PUBLISH(),
      } : { publishDefaults: VOICE_PUBLISH() }),
    });
    lk = room;
    room
      .on(E.ConnectionQualityChanged, (q, p) => { if (lk === room && p === room.localParticipant) liveLine(q); })
      .on(E.Reconnecting, () => { if (lk === room) $("#room-status").textContent = t("connecting"); })
      .on(E.Reconnected, () => { if (lk === room) $("#room-status").textContent = ""; })
      .on(E.TrackSubscribed, (track, pub, p) => {
        if (track.kind === "video" && liveWeak) capVideo(pub);   // 📶 weak internet: the small picture first, so it moves at once
        if (track.kind === "audio") $("#audio-sink").appendChild(track.attach());
        if (blocked.has(p.identity)) p.setVolume?.(0);
        renderPeople();
      })
      .on(E.TrackUnsubscribed, (track, _pub, p) => {
        if (track.kind === "video") { dropVideoEl(p.identity); if (viewerTrack === track) closeVideoViewer(); }
        else track.detach().forEach((el) => el.remove());
        renderPeople();
      })
      .on(E.ParticipantConnected, (p) => {
        if (!blocked.has(p.identity)) noteJoin(p); // ⚡ in a big live: "Sara and 24 others joined", not 25 lines
        renderPeople();
        // the live we challenged has arrived: bring them on stage and start the battle
        if (amHost() && pendingBattleWith === p.identity) {
          pendingBattleWith = null;
          setSpeaker(p.identity, true).then(() => setTimeout(() => startBattle(p.identity), 2500));
        }
      })
      .on(E.ParticipantDisconnected, (p) => {
        pendingInvites.delete(p.identity); renderPeople();
        // the host is gone: check soon whether the live was ended (in case the "end" message didn't arrive)
        if (lk === room && currentRoom && p.identity === currentRoom.host_id && !amHost()) { setTimeout(() => liveStillOpen(room), 3000); setTimeout(() => liveStillOpen(room, true), 150000); }   // 2.5 min: time for a host who only minimised the app to come back
      })
      .on(E.ActiveSpeakersChanged, renderPeople)
      .on(E.TrackMuted, renderPeople)
      .on(E.TrackUnmuted, renderPeople)
      .on(E.LocalTrackPublished, renderPeople)
      .on(E.LocalTrackUnpublished, (pub) => {
        // moved back to listeners by the host: switch the camera light off too
        if (pub?.source === LivekitClient.Track.Source.Camera && !cam.busy && cam.stream) stopCamHardware();
        renderPeople();
      })
      .on(E.ParticipantMetadataChanged, renderPeople)
      .on(E.AudioPlaybackStatusChanged, updateAudioUnlock)
      .on(E.ParticipantPermissionsChanged, async (prev, p) => {
        const canSpeak = !!room.localParticipant.permissions?.canPublish;
        if (p === room.localParticipant && prev && !!prev.canPublish !== canSpeak) {
          if (canSpeak) {
            toast(t("youCanSpeak"));
            try { await room.localParticipant.setMicrophoneEnabled(true); } catch { toast(t("micDenied")); }
            if (currentRoom?.video) await cameraOn();
          }
          else toast(t("youAreListener"));
        }
        renderPeople();
      })
      .on(E.ParticipantAttributesChanged, (changed, p) => {
        // the host can accept straight from the alert
        if (amHost() && p !== room.localParticipant && changed.hand === "1") {
          toast(t("handRaisedBy", { name: pName(p) }), t("allow"), () => setSpeaker(p.identity, true));
        }
        if ("topic" in changed) renderTopic();
        if ("battle" in changed) renderBattle();
        if ("mods" in changed || "roles" in changed) window.LiveHost?.changed(p);   // 🛡️ the owner named or removed an admin
        // the battle score changes every second: no need to rebuild the whole stage for that
        if (Object.keys(changed).every((k) => k === "battle" || k === "topic")) return;
        renderPeople();
      })
      .on(E.DataReceived, (payload, p, _kind, topic) => {
        if (!p) return;
        let msg; try { msg = JSON.parse(new TextDecoder().decode(payload)); } catch { return; }
        if (topic === "chat" && msg?.type === "chat" && typeof msg.text === "string") addChat(p, msg.text.slice(0, 300), cleanReply(msg.reply));
        if (topic === "battle" && msg?.type === "vote" && amHost()) onBattleVote(p, msg.side);
        if (topic === "battle" && msg?.type === "gift" && amHost()) onGiftReceived(p, msg);
        if (topic === "battle" && msg?.type === "giftshow" && p.identity === currentRoom?.host_id) showGift(msg);
        // 🎁 a paid gift, told by the sender's phone the moment it is tapped → everyone sees it at the same time
        if (topic === "gift" && msg?.type === "pgift" && !blocked.has(p.identity)) window.PeerGift?.(p, msg);
        // 🎉 someone in the room went up a level (they tell the room after their gift went through)
        if (topic === "lv" && msg?.type === "levelup" && Number.isInteger(msg.lv) && msg.lv >= 2 && msg.lv <= 100 && !blocked.has(p.identity)) {
          // 🔒 the server is asked for their real level first, so nobody can only pretend to go up
          const id = p.identity, at = Date.now();
          if (at - (lvAsked.get(id) || 0) > 5000) {
            lvAsked.set(id, at);
            sb.from("profiles").select("gift_coins").eq("id", id).maybeSingle().then(({ data }) => {
              const coins = Number(data?.gift_coins || 0);
              if (lk !== room || coinLevel(coins) < msg.lv) return;
              window.LevelFX?.levelup(pName(p), msg.lv);
              addSystem(t("lx_sys", { name: pName(p), lv: msg.lv }));
              refreshLevel(id, coins);   // their new level on the seats + profile at once
            }, () => {});
          }
        }
        if (topic !== "control" || !msg) return;
        const fromHost = p.identity === currentRoom?.host_id;
        if (msg.type === "modact") window.LiveHost?.onModAct(p, msg);   // 🛡️ an admin asked the owner's phone to do something
        if (msg.type === "end" && fromHost) { toast(t("roomEnded")); leaveRoom(); }
        if (msg.type === "move" && fromHost && typeof msg.roomId === "string") followHostToBattle(msg.roomId);
        if (msg.type === "invite" && fromHost) showInvite(p);
        if (msg.type === "hand_down" && fromHost && handUp(room.localParticipant)) {
          room.localParticipant.setAttributes({ hand: "0" }).catch(() => {}); toast(window.LiveHost?.lowered() || t("lowerHand")); setTimeout(renderPeople, 300);
        }
        if (msg.type === "invite_accept" && amHost() && pendingInvites.has(p.identity)) {
          pendingInvites.delete(p.identity);
          if (stageCount() >= MAX_STAGE) toast(t("stageFull")); else setSpeaker(p.identity, true);
        }
        if (msg.type === "leave_stage" && amHost() && p.identity !== currentRoom.host_id && isSpeaker(p)) setSpeaker(p.identity, false);
        if (msg.type === "invite_decline" && amHost()) { pendingInvites.delete(p.identity); toast(t("inviteDeclined", { name: pName(p) })); }
      })
      .on(E.Disconnected, (reason) => {
        if (lk !== room || !inside) return;   // (not in yet: the tries below take care of it)
        // 📶 the line dropped by itself (the app was in the background, weak internet): go straight back into the
        // same live instead of throwing the person out (the host's live stays open for everyone)
        const R = LivekitClient.DisconnectReason || {};
        const meant = [R.CLIENT_INITIATED, R.PARTICIPANT_REMOVED, R.ROOM_DELETED, R.DUPLICATE_IDENTITY, R.ROOM_CLOSED].filter((x) => x !== undefined).includes(reason);
        const again = currentRoom, againCode = currentCode;
        if (!meant && again && rejoinTries < 5) {
          rejoinTries++;
          toast(t("connecting"));
          leaveRoom(true).then(() => setTimeout(() => joinRoom(again, againCode), 800 * rejoinTries));
          return;
        }
        // 🛑 the voice room itself was taken away: the owner of the app closed this live (its row says why)
        if (reason === R.ROOM_DELETED && again) {
          const mine = amHost();
          leaveRoom();
          sb.from("rooms").select("*").eq("id", again.id).maybeSingle().then(({ data }) => { if (!window.LiveNotice?.closed(data, mine)) toast(t("roomEnded")); }, () => toast(t("roomEnded")));
          return;
        }
        toast(reason === LivekitClient.DisconnectReason?.PARTICIPANT_REMOVED ? t("removedFromRoom") : t("disconnected"));
        leaveRoom();
      });

    liveWeak = slowNet || !!window.VideoLight?.veryWeak(); liveGoodAt = 0;
    // 📶 three patient tries (before: one try of 15 s, then the person was thrown out)
    for (let n = 1; ; n++) {
      try { await room.connect(data.url, data.token, LK_CONNECT); break; } catch (err) {
        if (left() || n >= 3 || err?.reason === LivekitClient.ConnectionErrorReason?.NotAllowed) throw err;
        await new Promise((r) => setTimeout(r, 1200 * n));
        if (left()) throw err;
      }
    }
    if (left()) { room.disconnect().catch(() => {}); (await preMic)?.stop(); return; }
    inside = true;
    setTimeout(() => { if (lk === room) rejoinTries = 0; }, 60000);   // stayed in for a minute: a later drop may reconnect again
    renderPeople(); $("#room-status").textContent = ""; // ⚡ show the seats as soon as we are in, before the mic is ready
    // ⚡ lives feed: the tickets for the lives above and below are fetched now, so a swipe opens them at once
    if (liveMode) [liveIdx + 1, liveIdx - 1].forEach((i) => { const r = liveQueue[i]; if (r && !r.locked) prefetchToken(r.id, null); });
    // ⚡ hearing the others and sending my voice start together (before: one after the other)
    const canPub = !!room.localParticipant.permissions?.canPublish;
    const micUp = async () => {
      if (!canPub) { (await preMic)?.stop(); return; }
      const tr = await preMic;
      if (tr && tr.mediaStreamTrack?.readyState === "live") { try { await room.localParticipant.publishTrack(tr); return; } catch {} }
      try { await room.localParticipant.setMicrophoneEnabled(true); } catch (err) { console.warn(err); toast(t("micDenied")); }
    };
    await Promise.all([room.startAudio().catch(() => {}), micUp()]);
    // camera room: the host starts on camera
    if (canPub && row.video) await cameraOn();
    $("#mic-btn").disabled = false;
    window.showEntranceFor?.(me.id); // 🎉 Lv 25+: my own name shows for 2 s too
    startHeartbeat();   // host: "I'm here"; viewer: now and then "is the live still open?"
    watchRoom(row.id);
    window.LiveNotice?.check(row);   // ⚠️ a notice sent a few minutes before I came in
    applyBlockToRoom(); updateAudioUnlock(); renderPeople(); renderTopic();
    startPractice();
    showLiveHint();
  } catch (err) {
    console.error(err);
    try { (await preMic)?.stop(); } catch {}
    if (left()) return;   // went out by themselves while it was connecting: nothing to explain
    const msg = err?.message || String(err);
    const link = roomLink({ ...row, join_code: currentCode || row.join_code });
    await leaveRoom();
    if (err?.known) toast(msg);
    else showVoiceHelp(`${t("joinFail")}${msg}`, link);
  }
}

/* 📶 a live on weak internet: the voice always comes first. The camera starts with its smallest copy, and gets sharp by itself
   when the line has been good for 12 seconds. A line that turns bad goes back to the small copy at once. */
const LK_CONNECT = { maxRetries: 3, websocketTimeout: 30000, peerConnectionTimeout: 30000 };
const lvAsked = new Map();   // person → when their level was last checked
let joinTurn = 0, liveWeak = false, liveGoodAt = 0;
function capVideo(pub) {
  const Q = LivekitClient.VideoQuality;
  try { pub.setVideoQuality(liveWeak ? Q.LOW : Q.HIGH); } catch {}
}
function capAllVideos() {
  lk?.remoteParticipants.forEach((p) => p.trackPublications.forEach((pub) => { if (pub.kind === "video" && pub.isSubscribed) capVideo(pub); }));
}
function liveLine(q) {
  const good = q === "excellent" || q === "good", room = lk;
  if (!good) { liveGoodAt = 0; if ((q === "poor" || q === "lost") && !liveWeak) { liveWeak = true; capAllVideos(); } return; }
  if (!liveWeak || liveGoodAt) return;
  const at = liveGoodAt = Date.now();
  setTimeout(() => { if (lk === room && liveGoodAt === at) { liveWeak = false; liveGoodAt = 0; capAllVideos(); } }, 12000);
}

/* ⚡ faster lives and calls
   - the voice server's door is "warmed up" while you look at Rooms / Call (the first join is no longer slow)
   - touching "Join" already asks for the entry ticket, so it is ready when the finger lifts */
// 🎙️ the voice library loads beside the app (index.html, "async"), so the app opens without waiting for it.
// Whoever needs it before it is here waits for it here (up to 45 s); a failed download is tried once more.
let voiceLibP = null;
function voiceLib() {
  if (window.LivekitClient) return Promise.resolve(true);
  if (voiceLibP) return voiceLibP;
  voiceLibP = new Promise((done) => {
    const t0 = Date.now(); let retried = false;
    const iv = setInterval(() => {
      const old = document.getElementById("lk-lib");
      if (window.LivekitClient || Date.now() - t0 > 45000) { clearInterval(iv); voiceLibP = null; done(!!window.LivekitClient); }
      else if (!retried && old?.dataset.failed) { retried = true; const s = document.createElement("script"); s.src = old.src; document.head.appendChild(s); }
    }, 50);
  });
  return voiceLibP;
}
let warmAt = 0;
function warmVoice() {
  if (!sb || !me || Date.now() - warmAt < 4 * 60e3) return;
  warmAt = Date.now();
  sb.functions.invoke(CONFIG.FUNCTION, { body: { warm: true } }).catch(() => {});
  try { const u = store.get("lkUrl"); if (u && LivekitClient?.Room) new LivekitClient.Room().prepareConnection(u).catch(() => {}); } catch {}
}
// a ticket is good for 4 hours; one fetched ahead is used for up to 90 s (the room-full / ban checks stay fresh)
const TOK_KEEP = 90e3;
const tokCache = new Map();   // "room|code" → { at, p }
function roomToken(roomId, code) {
  const k = roomId + "|" + (code || ""), c = tokCache.get(k);
  tokCache.delete(k);
  if (c && Date.now() - c.at < TOK_KEEP) return c.p.then((r) => (r?.error ? sb.functions.invoke(CONFIG.FUNCTION, { body: { roomId, code: code || null } }) : r));
  return sb.functions.invoke(CONFIG.FUNCTION, { body: { roomId, code: code || null } });
}
function prefetchToken(roomId, code) {
  if (!sb || !me || !roomId) return;
  const k = roomId + "|" + (code || "");
  if (tokCache.has(k) && Date.now() - tokCache.get(k).at < TOK_KEEP) return;
  const p = sb.functions.invoke(CONFIG.FUNCTION, { body: { roomId, code: code || null } });
  p.catch(() => {});
  tokCache.set(k, { at: Date.now(), p });
}
// ⚡ the moment a finger touches a live (Rooms list, a "Live now" profile, a live invite in chat…) its ticket is asked for
document.addEventListener("pointerdown", (e) => {
  if (!sb || !me || lk) return;
  const b = e.target.closest("[data-join]"); if (!b || !/^[0-9a-f-]{36}$/i.test(b.dataset.join || "")) return;
  const card = b.closest(".room-card");
  if (card && card.innerHTML.includes("🔒")) return;   // a password room: the ticket needs the password first
  prefetchToken(b.dataset.join, null);
}, { passive: true, capture: true });

/* 🔆 the screen stays on (the phone never dims or locks it): in a live, on the 📞 call pages, and while watching the feed, a story or
   a post. Everywhere else the phone may sleep normally.
   The apps ask the phone itself (KeepAwake plugin, see package.json of the two apps); a browser uses its own wake lock, which it drops when the
   page goes to the background — so it is asked for again on coming back. */
let wakeLive = false, wakeOn = false, wakeLock = null, wakeWeb = false;
function keepAwake(on) { wakeLive = on; wakeSoon(); }
const wakeWanted = () => !document.hidden && (wakeLive || !!document.querySelector("body > :is(#rcall, #post-viewer, #st-view)") || feedOnTop());
async function wakeSync() {
  const want = wakeWanted(), P = window.Capacitor?.Plugins?.KeepAwake;
  if (P?.keepAwake && !wakeWeb) {
    if (want === wakeOn) return;
    wakeOn = want;
    try { await (want ? P.keepAwake() : P.allowSleep()); return; } catch { wakeWeb = true; }   // no answer from the phone: the browser's way
  }
  wakeOn = want;
  if (!want) { const w = wakeLock; wakeLock = null; try { await w?.release(); } catch {} return; }
  if (wakeLock || !("wakeLock" in navigator)) return;
  try {
    const w = await navigator.wakeLock.request("screen");
    if (!wakeOn || wakeLock) { w.release().catch(() => {}); return; }
    wakeLock = w;
    w.addEventListener("release", () => { if (wakeLock === w) wakeLock = null; });
  } catch {}   // iPhone's browser says yes only after a touch: asked again at the next one
}
function wakeSoon() { if (!wakeSoon.t) wakeSoon.t = setTimeout(() => { wakeSoon.t = 0; wakeSync(); }, 80); }
document.addEventListener("visibilitychange", wakeSoon);
new MutationObserver(wakeSoon).observe(document.body, { childList: true });   // a page opened over the feed, or closed
["touchend", "click"].forEach((ev) => document.addEventListener(ev, () => { if (wakeOn && !wakeLock) wakeSoon(); }, { passive: true, capture: true }));

/* ⚡ the live screen is drawn at once with the host's photo and name, a soft gold pulse while it connects */
function prePaintRoom(row) {
  try {
    const mine = row.host_id === me?.id;
    const hp = (mine ? profile : profileCache.get(row.host_id)) || {};
    const name = hp.name || row.host_name || t("guest"), photo = hp.avatar_url || row.host_avatar || null;
    const vid = !!row.video;
    $("#screen-room").classList.toggle("video-mode", vid);
    $("#video-grid").hidden = !vid;
    if (vid) {
      $("#video-grid").dataset.n = "1";
      $("#video-grid").innerHTML = `<div class="vtile pre-live">${avHtml(name, photo, "lg")}<span class="vlabel" dir="auto">👑${esc(name)}</span></div>`;
    } else {
      $("#video-grid").innerHTML = "";
      let s = `<button type="button" class="seat pre-live"><span class="ring2">${avHtml(name, photo, "md")}<span class="host-b">👑</span></span><span class="nm" dir="auto">${esc(name)}</span></button>`;
      // 🎙️ and the others at the mic, as the host's phone told a moment ago
      const seen = row.last_seen ? srvNow() - new Date(row.last_seen).getTime() < 150e3 : false;
      const more = seen && Array.isArray(row.speakers) ? row.speakers.filter((x) => x?.id && x.id !== row.host_id && x.id !== me?.id && !blocked.has(x.id)).slice(0, MAX_STAGE - 1) : [];
      s += more.map((x) => { const p = profileCache.get(x.id), nm = p?.name || String(x.n || "") || t("guest");
        return `<button type="button" class="seat"><span class="ring2">${avHtml(nm, p?.avatar_url || x.a, "md")}${x.on ? "" : '<span class="muted-ic">🔇</span>'}</span><span class="nm" dir="auto">${esc(nm)}${vfId(x.id)}</span></button>`; }).join("");
      for (let i = 1 + more.length; i < MAX_STAGE; i++) s += `<button type="button" class="seat empty"><span class="ring2">${SEAT_SVG}</span><span class="nm">${i + 1}</span></button>`;
      $("#seats").innerHTML = s;
    }
  } catch {}
}
(() => {
  const st = document.createElement("style");
  st.textContent = `.pre-live .ring2,.vtile.pre-live .av{animation:preLive 1.2s ease-in-out infinite}
    .vtile.pre-live{display:grid;place-items:center}
    @keyframes preLive{50%{box-shadow:0 0 0 7px rgba(245,201,90,.28),0 0 26px rgba(245,201,90,.45)}}
    @media (prefers-reduced-motion:reduce){.pre-live .ring2,.vtile.pre-live .av{animation:none}}`;
  document.head.appendChild(st);
})();

/* the host's app tells the server every 30 s that the room is still alive */
function startHeartbeat() {
  clearInterval(heartbeatTimer);
  // 🎙️ also tell who is on the mic, so the live cards can show "Sara and Ali are talking"
  const micPeople = () => {
    try {
      return allParticipants().filter(isSpeaker).slice(0, 6).map((p) => {
        const pr = profileCache.get(p.identity) || (p.identity === me?.id ? profile : null) || {};
        const bg = p.identity === me?.id ? window.RoomLooks?.chosen?.() : "";   // 🎨 my live's background: known to everybody before they are in
        return { id: p.identity, n: String(pr.name || p.name || "").slice(0, 30), a: pr.avatar_url || null, on: !!p.isMicrophoneEnabled, ...(bg ? { bg } : {}) };
      });
    } catch { return []; }
  };
  let viewerBeats = 0, sentAt = 0, sentMics = "";
  const beat = () => {
    if (!currentRoom) return;
    // 👀 people watching: every 2 minutes a tiny check that the live is still open (its end also arrives by itself, at once)
    if (!amHost()) { if (++viewerBeats % (currentRoom.is_private ? 2 : 6) === 0) liveStillOpen(lk); return; }
    // written at least once a minute, or at once (≤ 20 s) when somebody's mic changed — a third of the writes of before
    const mics = window.__noSpeakersCol ? "" : JSON.stringify(micPeople());
    // (in a live of hundreds every write goes to every phone inside: there it is once a minute, whoever talks)
    if ((mics === sentMics || (sentAt && lk?.remoteParticipants.size > 200)) && Date.now() - sentAt < 55000) return;
    sentMics = mics; sentAt = Date.now();
    const row = { last_seen: new Date().toISOString() };
    if (!window.__noSpeakersCol) row.speakers = micPeople();
    const id = currentRoom.id;
    sb.from("rooms").update(row).eq("id", id).select("*").maybeSingle().then(({ data: now, error }) => {
      // the answer is my live as it is now: closed by the owner of the app, or a notice for us? (it also comes by itself, at once)
      if (!error) { if (now && currentRoom?.id === id) { if (now.is_live === false) liveWasClosed(now); else window.LiveNotice?.check(now); } return; }
      // the server refused the names (column missing, or not allowed: "permission denied for table rooms"), or the line was weak:
      // the "I'm still here" itself must never be lost — without it the live left everybody's list after 10 minutes
      if (row.speakers && /speakers|permission denied/i.test(error.message || "")) window.__noSpeakersCol = true;
      if (!row.speakers) { sentAt = 0; return; }   // weak line: again at the next beat
      sb.from("rooms").update({ last_seen: row.last_seen }).eq("id", id).then(({ error: e2 }) => { if (e2) sentAt = 0; });
    });
  };
  beat();
  heartbeatTimer = setInterval(beat, 20000);
}

function applyBlockToRoom() {
  if (!lk) return;
  lk.remoteParticipants.forEach((p) => p.setVolume?.(blocked.has(p.identity) ? 0 : 1));
}
function updateAudioUnlock() { $("#audio-unlock").hidden = !lk || lk.canPlaybackAudio; }
$("#audio-unlock").addEventListener("click", async () => { try { await lk?.startAudio(); } catch {} updateAudioUnlock(); });

/* ---------- stage + audience ---------- */
const SEAT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>`;
function seatHtml(p, i) {
  // 👑 the host's seat while their phone is reconnecting (screen off, a call, weak internet): keep their photo
  // and name there instead of an empty seat, so everyone still sees who opened the live
  if (!p && i === 0 && currentRoom) {
    const hp = profileCache.get(currentRoom.host_id) || {};
    const name = hp.name || currentRoom.host_name || t("guest");
    return `<button type="button" class="seat host-away" data-hostaway="1" style="opacity:.7">
      <span class="ring2">${avHtml(name, hp.avatar_url || currentRoom.host_avatar, "md")}<span class="host-b">👑</span><span class="muted-ic">💤</span></span>
      <span class="nm" dir="auto">${esc(name)}${vfId(currentRoom.host_id)}</span></button>`;
  }
  if (!p) return `<button type="button" class="seat empty" data-seat="${i}"><span class="ring2">${i === 0 ? "👑" : SEAT_SVG}</span><span class="nm">${i + 1}</span></button>`;
  const meta = partMeta(p), known = profileCache.get(p.identity);
  const name = pName(p);
  const isHost = p.identity === currentRoom.host_id, isMe = p === lk.localParticipant;
  const speaking = p.isSpeaking && p.isMicrophoneEnabled;
  const hasVideo = !blocked.has(p.identity) && !!videoTrackOf(p);
  // 📷 the photo from their profile when the live ticket doesn't carry one (or carries an old one)
  const photo = (isMe ? profile?.avatar_url : null) || known?.avatar_url || meta.avatar || (isHost ? currentRoom.host_avatar : null);
  return `<button type="button" class="seat ${speaking ? "speaking" : ""} ${hasVideo ? "has-video" : ""}" data-pid="${esc(p.identity)}" ${blocked.has(p.identity) ? 'style="opacity:.4"' : ""}>
    <span class="ring2">${hasVideo ? `<span class="vslot" data-vid="${esc(p.identity)}"></span>` : avHtml(name, photo, "md")}${!p.isMicrophoneEnabled ? '<span class="muted-ic">🔇</span>' : ""}
      ${meta.country ? `<span class="flag-b">${flag(meta.country)}</span>` : ""}${isHost ? '<span class="host-b">👑</span>' : ""}${!isHost && window.LiveHost?.isMod(p.identity) ? '<span class="mod-b"></span>' : ""}<span class="talk-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>
    <span class="nm" dir="auto">${esc(name)}${vfId(p.identity)}${isMe ? " " + esc(t("you")) : ""}</span></button>`;
}
function vtileHtml(p) {
  const name = pName(p), meta = { ...partMeta(p), avatar: pPhoto(p) };
  const isHost = p.identity === currentRoom.host_id, isMe = p === lk.localParticipant;
  const hasVideo = !blocked.has(p.identity) && !!videoTrackOf(p);
  const speaking = p.isSpeaking && p.isMicrophoneEnabled;
  const bt = battleInfo();
  const fighter = bt && !bt.done ? (p.identity === bt.a ? "fighter-a" : p.identity === bt.b ? "fighter-b" : "") : "";
  return `<div class="vtile ${speaking ? "speaking" : ""} ${hasVideo ? "has-video" : ""} ${fighter}" data-pid="${esc(p.identity)}">
    ${hasVideo ? `<span class="vslot2" data-vid="${esc(p.identity)}"></span>` : avHtml(name, meta.avatar, "lg")}
    <span class="vlabel" dir="auto">${isHost ? "👑" : ""}${esc(name)}${vfId(p.identity)}${window.LiveHost?.isMod(p.identity) ? ' <i class="adm-i"></i>' : ""} ${flag(meta.country)}${isMe ? " " + esc(t("you")) : ""}${!p.isMicrophoneEnabled ? " 🔇" : ""}</span></div>`;
}
function audHtml(p) {
  const name = pName(p), meta = { ...partMeta(p), avatar: pPhoto(p) };
  return `<button type="button" class="aud" data-pid="${esc(p.identity)}" ${blocked.has(p.identity) ? 'style="opacity:.4"' : ""}>
    ${avHtml(name, meta.avatar, "sm")}${meta.country ? `<span class="fl">${flag(meta.country)}</span>` : ""}
    <span class="nm" dir="auto">${esc(name)}${vfId(p.identity)}</span></button>`;
}
const AUD_SHOW = 12;
// 🎙️ who asked for the mic is only for the owner of the live (live-host.js): there those people come first
function listenersSorted() { const ls = allParticipants().filter((p) => !isSpeaker(p)); return amHost() ? ls.sort((a, b) => handUp(b) - handUp(a)) : ls; }
/* ⚡ big lives (thousands of people): the stage is redrawn at most ~3 times a second, not on every single event */
let rpTimer = 0, rpLast = 0;
function renderPeople() {
  const big = !!lk && lk.remoteParticipants.size > 60;
  if (rpTimer) return;
  if (!big) {
    // a small live: at once, but a burst of events (someone talking, joining, muting…) is drawn together, at most 8 times a second
    const rest = rpLast + 120 - performance.now();
    if (rest <= 0) { rpLast = performance.now(); return renderPeopleNow(); }
    rpTimer = setTimeout(() => { rpTimer = 0; rpLast = performance.now(); renderPeopleNow(); }, rest);
    return;
  }
  const wait = Math.max(0, rpLast + 300 - performance.now());
  rpTimer = setTimeout(() => requestAnimationFrame(() => { rpTimer = 0; rpLast = performance.now(); renderPeopleNow(); }), wait);
}
function renderPeopleNow() {
  if (!lk || !currentRoom) return;
  window.RoomLooks?.sync();   // 🎨 the background the host chose
  const all = allParticipants();
  window.LiveHost?.sync(all);   // 🛡️ the admins · 🎙️ the mic requests (owner only)
  const host = all.find((p) => p.identity === currentRoom.host_id) || null;
  const stage = [host, ...all.filter((p) => isSpeaker(p) && p !== host)].slice(0, MAX_STAGE);
  while (stage.length < MAX_STAGE) stage.push(null);
  const videoMode = !!currentRoom.video;
  $("#screen-room").classList.toggle("video-mode", videoMode);
  $("#video-grid").hidden = !videoMode;
  if (videoMode) {
    // camera room: speakers fill the screen (1 = full, 2 = halves, 3–4 = squares …)
    const tiles = stage.filter(Boolean);
    $("#video-grid").dataset.n = String(Math.max(1, tiles.length));
    $("#video-grid").innerHTML = tiles.map(vtileHtml).join("");
    $("#seats").innerHTML = "";
  } else {
    $("#video-grid").innerHTML = "";
    // 👑 seats are changed one by one, and only when something real changed (person, photo, mic on/off).
    // Before, all seats were drawn again every time someone started or stopped talking (many times a
    // second), which wiped the VIP frames on people at the mic — so frames flickered or didn't show.
    const box = $("#seats"), htmls = stage.map(seatHtml);
    const key = (h) => h.replace(/class="seat speaking /, 'class="seat ');
    if (box.children.length !== htmls.length) {
      box.innerHTML = htmls.join("");
      [...box.children].forEach((el, i) => (el._k = key(htmls[i])));
    } else {
      htmls.forEach((h, i) => {
        const old = box.children[i], k = key(h);
        if (old._k === k) return;
        const tmp = document.createElement("div"); tmp.innerHTML = h;
        const n = tmp.firstElementChild; if (!n) return;
        n._k = k; old.replaceWith(n);
      });
    }
    stage.forEach((p, i) => box.children[i]?.classList.toggle("speaking", !!(p && p.isSpeaking && p.isMicrophoneEnabled)));
    window.VipFrames?.paintNow?.();   // a changed seat gets its frame back at once
  }
  window.ProPass?.paint();   // ⏳ minutes each speaker has left (pro.js)
  // put the (kept-alive) video elements into their places
  document.querySelectorAll("#screen-room [data-vid]").forEach((slot) => {
    const el = videoElFor(findParticipant(slot.dataset.vid));
    if (el) { slot.appendChild(el); el.play().catch(() => {}); }
  });
  for (const [id] of videoEls) if (!findParticipant(id) || !videoTrackOf(findParticipant(id))) dropVideoEl(id);
  const listeners = listenersSorted();
  $("#audience").innerHTML = listeners.slice(0, AUD_SHOW).map(audHtml).join("") +
    (listeners.length > AUD_SHOW ? `<button type="button" class="aud more" id="aud-more"><span class="av">+${listeners.length - AUD_SHOW}</span><span class="nm">${esc(t("othersCount"))}</span></button>` : "");
  $("#audience").hidden = !listeners.length;
  $("#room-status").textContent = t("people", { n: all.length }) + (listeners.length ? ` · ${t("listeningCount", { n: listeners.length })}` : "");
  $("#room-eye").textContent = `👁 ${all.length >= 1000 ? (all.length / 1000).toFixed(1) + "K" : all.length}`;
  renderBattle();

  const local = lk.localParticipant, canSpeak = isSpeaker(local), micOn = local.isMicrophoneEnabled;
  $("#mic-btn").hidden = !canSpeak; $("#hand-btn").hidden = canSpeak; $("#topic-btn").hidden = !amHost();
  if ($("#bg-btn")) $("#bg-btn").hidden = !amHost() || !window.RoomLooks || !!currentRoom?.video;
  $("#stage-down-btn").hidden = !canSpeak || amHost();
  const camOn = local.isCameraEnabled;
  $("#cam-btn").hidden = !(currentRoom.video && canSpeak);
  $("#cam-btn").classList.toggle("cam-on", camOn);
  $("#cam-btn").textContent = camOn ? "📹" : "📷";
  $("#cam-btn").title = camOn ? t("camOff") : t("camOn");
  $("#flip-btn").hidden = !(currentRoom.video && canSpeak && camOn);
  $("#flip-btn").title = t("flipCam");
  $("#filter-btn").hidden = !(currentRoom.video && canSpeak && camOn);
  $("#filter-btn").title = t("filters");
  $("#gift-btn").hidden = giftTargets().length === 0;
  $("#gift-btn").title = t("gifts");
  $("#stage-down-btn").title = t("leaveStage");
  $("#mic-btn").textContent = micOn ? "🎙️" : "🔇";
  $("#mic-btn").classList.toggle("on", micOn); $("#mic-btn").classList.toggle("off", !micOn);
  $("#mic-btn").title = micOn ? t("micOn") : t("micOff");
  $("#hand-btn").classList.toggle("on", handUp(local));
  $("#hand-btn").title = handUp(local) ? t("lowerHand") : t("raiseHand");
}

/* taps inside the room */
document.addEventListener("click", (e) => {
  if (!lk || $("#screen-room").hidden) return;
  const seat = e.target.closest("[data-seat]");
  if (seat) { onEmptySeat(); return; }
  if (e.target.closest("#aud-more")) { openAudienceSheet(); return; }
  const inv = e.target.closest("[data-invite]");
  if (inv) { closeSheet(); inviteToStage(inv.dataset.invite); return; }
  const person = e.target.closest("[data-pid]");
  if (person) {
    // during a battle, tapping a fighter's half gives them a point
    const b = battleInfo();
    if (b && !b.done && person.classList.contains("vtile") && (person.dataset.pid === b.a || person.dataset.pid === b.b)) {
      sendVote(person.dataset.pid === b.a ? "a" : "b", person, e);
      return;
    }
    closeSheet();
    const p = findParticipant(person.dataset.pid);
    // a seat showing a camera opens the big full-quality video; otherwise the profile
    if (person.classList.contains("has-video") && p && videoTrackOf(p)) openVideoViewer(p);
    else openProfile(person.dataset.pid, p);
  }
});

/* ---------- camera (1080p, with smaller copies for the small seat bubbles) ---------- */
const videoEls = new Map(); // identity -> <video> kept alive between re-renders
let camFacing = "user";
function videoTrackOf(p) {
  if (!p) return null;
  const pub = p.getTrackPublication?.(LivekitClient.Track.Source.Camera);
  return pub && pub.track && !pub.isMuted ? pub.track : null;
}
function videoElFor(p) {
  const tr = videoTrackOf(p);
  if (!tr) return null;
  let el = videoEls.get(p.identity);
  if (!el) {
    el = document.createElement("video");
    el.autoplay = true; el.muted = true; el.playsInline = true; el.setAttribute("playsinline", "");
    el.className = "seat-video";
    videoEls.set(p.identity, el);
  }
  if (el._track !== tr) { el._track?.detach(el); tr.attach(el); el._track = tr; }
  el.classList.toggle("mirror", p === lk?.localParticipant && camFacing === "user");
  return el;
}
function dropVideoEl(id) {
  const el = videoEls.get(id);
  if (el) { try { el._track?.detach(el); } catch {} el.remove(); videoEls.delete(id); }
}
$("#cam-btn").addEventListener("click", async () => {
  if (!lk || !currentRoom?.video) return;
  const btn = $("#cam-btn"); btn.disabled = true;
  if (lk.localParticipant.isCameraEnabled) await cameraOff(); else await cameraOn();
  btn.disabled = false; renderPeople();
});
$("#flip-btn").addEventListener("click", async () => {
  if (!cam.raw || !lk) return;
  camFacing = camFacing === "user" ? "environment" : "user";
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: camConstraints() });
    const newRaw = s.getVideoTracks()[0];
    const oldStream = cam.stream;
    cam.stream = s; cam.raw = newRaw;
    if (cam.video) cam.video.srcObject = new MediaStream([newRaw]);       // a filter is on: the canvas just reads the new camera
    else lk.localParticipant.getTrackPublication(LivekitClient.Track.Source.Camera)?.track?.replaceTrack(newRaw);
    oldStream?.getTracks().forEach((tr) => tr.stop());
  } catch (err) { console.warn(err); toast(t("error") + (err?.message || err)); }
  renderPeople();
});

/* ---------- camera with ✨ filters ----------
   Original = the camera itself (full 1080p). With a filter, each frame is drawn on a canvas with the effect,
   and the canvas is what everyone sees. */
const cam = { stream: null, raw: null, video: null, canvas: null, ctx: null, small: null, raf: 0, out: null, pub: null, filterId: 0 };
// Full HD from the camera. (Asking for 4K made phones overload and send a very blurry picture.)
const camConstraints = () => ({ width: { ideal: 1920, max: 1920 }, height: { ideal: 1080, max: 1080 }, frameRate: { ideal: 30, max: 30 }, facingMode: camFacing });
// How the camera is sent:
//  - H.264: done by the phone's video chip on almost every phone (sharp, fast, cool); VP8 is software on most Androids
//  - up to 3.5 Mbps for Full HD, plus 540p and a tiny 180p copy (~0.15 Mbps): viewers with weak
//    internet automatically get a smaller copy instead of a frozen picture
//  - when my own upload is weak, lower size and frame rate a little together (keeps the live moving)
//  - voice: speech quality, silence costs nothing, and lost voice packets are re-sent (RED) — voice comes first
function CAM_PUBLISH() {
  const V = LivekitClient.VideoPresets;
  return {
    simulcast: true,
    videoCodec: "h264",
    videoEncoding: { maxBitrate: 3_500_000, maxFramerate: 30, priority: "high" },
    videoSimulcastLayers: [V.h216, V.h540],   // (216p: a little sharper than 180p for nearly the same internet)
    degradationPreference: "balanced",
    ...VOICE_PUBLISH(),
  };
}
function VOICE_PUBLISH() {
  return { audioPreset: LivekitClient.AudioPresets.speech, dtx: true, red: true };
}
async function cameraOn() {
  if (!lk || cam.starting || cam.stream) return; // already on, or starting right now
  cam.starting = true;
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: camConstraints() });
    cam.stream = s; cam.raw = s.getVideoTracks()[0];
    await publishCam();
  } catch (err) { console.warn(err); toast(t("cameraDenied")); stopCamHardware(); }
  finally { cam.starting = false; }
}
async function publishCam() {
  const V = LivekitClient.VideoPresets;
  const track = cam.filterId ? startFilterPipeline() : cam.raw;
  cam.busy = true; // our own switch, not "the host took my camera away"
  try {
    // take down every camera copy we are sending before sending the new one
    for (const p of [...lk.localParticipant.trackPublications.values()]) {
      if (p.source === LivekitClient.Track.Source.Camera && p.track) {
        try { await lk.localParticipant.unpublishTrack(p.track, p.track.mediaStreamTrack !== cam.raw && p.track.mediaStreamTrack !== cam.out); } catch {}
      }
    }
    cam.pub = track;
    try { track.contentHint = "detail"; } catch {} // tell the encoder sharpness matters more than smooth motion
    await lk.localParticipant.publishTrack(track, { source: LivekitClient.Track.Source.Camera, name: "camera", ...CAM_PUBLISH() });
  } finally { cam.busy = false; }
  if (!cam.filterId) stopFilterPipeline();
  renderPeople();
}
async function cameraOff() {
  if (lk) {
    cam.busy = true;
    for (const p of [...lk.localParticipant.trackPublications.values()]) {
      if (p.source === LivekitClient.Track.Source.Camera && p.track) { try { await lk.localParticipant.unpublishTrack(p.track, true); } catch {} }
    }
    cam.busy = false;
  }
  stopCamHardware();
}
function stopCamHardware() {
  stopFilterPipeline();
  cam.out?.stop();
  cam.stream?.getTracks().forEach((tr) => tr.stop());
  cam.stream = null; cam.raw = null; cam.pub = null; cam.out = null;
}
cam.filterId = Math.min(Math.max(Number(store.get("camFilter")) || 0, 0), 400); // unknown ids fall back to Original when drawing
function startFilterPipeline() {
  if (cam.out && cam.video) return cam.out;
  cam.video = document.createElement("video");
  cam.video.muted = true; cam.video.playsInline = true; cam.video.autoplay = true;
  cam.video.srcObject = new MediaStream([cam.raw]);
  cam.video.play().catch(() => {});
  cam.canvas = document.createElement("canvas");
  const st = cam.raw.getSettings();
  cam.canvas.width = Math.min(st.width || 1280, 1920); cam.canvas.height = Math.min(st.height || 720, 1080);
  cam.ctx = cam.canvas.getContext("2d");
  cam.small = document.createElement("canvas");
  cam.out = cam.canvas.captureStream(30).getVideoTracks()[0];
  // draw at most ~30 times a second (the camera's speed), not 60–120 like the screen — half the work for the phone
  let last = 0;
  const loop = (now) => { cam.raf = requestAnimationFrame(loop); if (now - last < 30) return; last = now; drawFiltered(); };
  loop(performance.now());
  return cam.out;
}
function stopFilterPipeline() {
  cancelAnimationFrame(cam.raf); cam.raf = 0;
  if (cam.out && cam.out !== cam.pub) cam.out.stop();
  if (cam.video) { cam.video.srcObject = null; }
  cam.video = null; cam.out = cam.out === cam.pub ? cam.out : null;
}
function drawFiltered() {
  const v = cam.video, c = cam.canvas, ctx = cam.ctx, f = FILTERS[cam.filterId] || FILTERS[0];
  if (!v || v.readyState < 2) return;
  const face = f.ar && window.FaceLens;
  const maxW = 1920; // keep Full HD with every filter (720p looked blurry)
  if (v.videoWidth && (c.width !== Math.min(v.videoWidth, maxW))) { c.width = Math.min(v.videoWidth, maxW); c.height = Math.round(c.width * v.videoHeight / v.videoWidth); }
  const w = c.width, h = c.height;
  if (!face) { // face filters draw the whole picture themselves
    ctx.filter = f.css || "none";
    ctx.drawImage(v, 0, 0, w, h);
    ctx.filter = "none";
  }
  if (f.beauty) { // soft skin: blend a blurred (small, cheap) copy over the picture
    const sm = cam.small; sm.width = Math.round(w / 6); sm.height = Math.round(h / 6);
    sm.getContext("2d").drawImage(v, 0, 0, sm.width, sm.height);
    ctx.globalAlpha = 0.12 + f.beauty * 0.06;
    ctx.filter = `blur(${f.beauty}px) brightness(1.08)`;
    ctx.drawImage(sm, 0, 0, w, h);
    ctx.filter = "none"; ctx.globalAlpha = 1;
  }
  if (f.tint) { ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = f.tintA || 0.55; ctx.fillStyle = f.tint; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
  if (f.vignette) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${f.vignette})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  if (face) window.FaceLens.render(ctx, v, w, h, f); // 💖 face beauty (face-lenses.js)
  if (f.frame) drawFrameDeco(ctx, w, h, f.frame);
  if (f.stickers) {
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const [e, x, y, s] of f.stickers) { ctx.font = `${Math.round(s * h)}px serif`; ctx.fillText(e, x * w, y * h); }
  }
}
function drawFrameDeco(ctx, w, h, frame) {
  const b = Math.round(Math.min(w, h) * 0.035);
  const [kind, arg] = frame.split(":");
  ctx.save();
  if (kind === "solid") { ctx.strokeStyle = arg; ctx.lineWidth = b * 2; ctx.strokeRect(0, 0, w, h); }
  if (kind === "polaroid") { ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, w, b * 1.5); ctx.fillRect(0, 0, b * 1.5, h); ctx.fillRect(w - b * 1.5, 0, b * 1.5, h); ctx.fillRect(0, h - b * 5, w, b * 5); }
  if (kind === "rainbow") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    ["#ef4444", "#f59e0b", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6"].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
    ctx.strokeStyle = g; ctx.lineWidth = b * 2; ctx.strokeRect(0, 0, w, h);
  }
  if (kind === "neon") { ctx.shadowColor = arg; ctx.shadowBlur = b * 3; ctx.strokeStyle = arg; ctx.lineWidth = b; ctx.strokeRect(b, b, w - b * 2, h - b * 2); }
  if (kind === "film") {
    ctx.fillStyle = "#111"; ctx.fillRect(0, 0, w, b * 2.2); ctx.fillRect(0, h - b * 2.2, w, b * 2.2);
    ctx.fillStyle = "#eee"; for (let x = b; x < w; x += b * 2.4) { ctx.fillRect(x, b * 0.6, b, b); ctx.fillRect(x, h - b * 1.6, b, b); }
  }
  if (kind === "tv") {
    ctx.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    ctx.strokeStyle = "#222"; ctx.lineWidth = b * 3; ctx.strokeRect(0, 0, w, h);
  }
  if (kind === "corners") {
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${Math.round(h * 0.11)}px serif`;
    [[0.08, 0.1], [0.92, 0.1], [0.08, 0.9], [0.92, 0.9]].forEach(([x, y]) => ctx.fillText(arg, x * w, y * h));
  }
  ctx.restore();
}
async function setFilter(id) {
  const was = cam.filterId;
  cam.filterId = id;
  store.set("camFilter", String(id));
  if (!lk || !cam.raw) return;
  if (!!was !== !!id) await swapCamSource(); // switching between "Original" and a filter changes what is sent
}
// Swap what the already-sent camera shows (camera ↔ filtered canvas) without switching the camera off:
// others keep seeing you, nothing restarts, and the camera keeps its full quality.
async function swapCamSource() {
  const lt = lk.localParticipant.getTrackPublication(LivekitClient.Track.Source.Camera)?.track;
  const next = cam.filterId ? startFilterPipeline() : cam.raw;
  if (!lt?.sender) return publishCam();
  if (lt.mediaStreamTrack !== next) {
    try { next.contentHint = "detail"; } catch {}
    try { await lt.replaceTrack(next, true); cam.pub = next; } // true = we stop old tracks ourselves
    catch (err) { console.warn("swap camera", err); return publishCam(); }
  }
  if (!cam.filterId) stopFilterPipeline();
  renderPeople();
}

/* 101 filters, built from a few ingredients */
const FILTERS = (() => {
  const L = [];
  const add = (name, cat, o = {}) => L.push({ id: L.length, name, cat, ...o });
  add("✨ Original", "look");
  [["☀️ Bright", "brightness(1.15) contrast(1.05)"], ["🔥 Warm", "sepia(.25) saturate(1.3) brightness(1.05)"], ["❄️ Cool", "hue-rotate(-12deg) saturate(1.1) brightness(1.05)"],
   ["🌈 Vivid", "saturate(1.6) contrast(1.1)"], ["☁️ Soft", "contrast(.9) brightness(1.08) saturate(.9)"], ["⚫ B&W", "grayscale(1) contrast(1.1)"],
   ["🎬 Noir", "grayscale(1) contrast(1.45) brightness(.9)"], ["📜 Sepia", "sepia(.85)"], ["📻 Vintage", "sepia(.4) contrast(.9) saturate(.8) brightness(1.05)"],
   ["🌸 Pink", "hue-rotate(-20deg) saturate(1.3) brightness(1.05)"], ["💜 Purple", "hue-rotate(25deg) saturate(1.2)"], ["⚡ Neon", "saturate(2) contrast(1.2) hue-rotate(10deg)"],
   ["🌅 Sunset", "sepia(.35) saturate(1.5) hue-rotate(-15deg)"], ["🌊 Ocean", "hue-rotate(-25deg) saturate(1.3) brightness(.98)"], ["🌲 Forest", "hue-rotate(35deg) saturate(1.1) contrast(1.05)"],
   ["🏆 Golden", "sepia(.5) saturate(1.6) brightness(1.08)"], ["🌹 Rose", "sepia(.2) hue-rotate(-30deg) saturate(1.4)"], ["🍃 Mint", "hue-rotate(60deg) saturate(.9) brightness(1.08)"],
   ["💭 Dream", "brightness(1.12) contrast(.85) saturate(1.2) blur(.4px)"], ["📼 Retro", "sepia(.3) hue-rotate(-10deg) contrast(1.2) saturate(1.3)"], ["🎞️ Film", "contrast(1.15) saturate(.85) sepia(.15)"],
   ["🧊 Matte", "contrast(.85) brightness(1.1) saturate(.85)"], ["🎨 Pop", "saturate(1.9) contrast(1.15) brightness(1.05)"], ["🌧️ Moody", "contrast(1.2) brightness(.85) saturate(.75)"],
   ["🏔️ Arctic", "hue-rotate(-30deg) brightness(1.15) saturate(.8)"], ["🏜️ Desert", "sepia(.45) saturate(1.2) contrast(1.05)"], ["🍬 Candy", "saturate(1.7) hue-rotate(-8deg) brightness(1.1)"],
   ["🌃 Night", "brightness(.8) contrast(1.25) hue-rotate(-20deg) saturate(1.2)"], ["🌫️ Fade", "contrast(.8) brightness(1.15) saturate(.7)"], ["💡 Clarity", "contrast(1.3) saturate(1.1)"],
  ].forEach(([n, css]) => add(n, "look", { css }));
  [1, 2, 3, 4, 5].forEach((l) => add(`💄 Beauty ${l}`, "beauty", { beauty: l, css: `brightness(${(1 + l * 0.03).toFixed(2)}) saturate(${(1 + l * 0.03).toFixed(2)})` }));
  [["💗 Pink tint", "#ff4fa3"], ["🧡 Peach", "#ff9a6b"], ["💛 Sunny", "#ffd23f"], ["💚 Lime", "#7ee081"], ["💙 Sky", "#4fb3ff"], ["💜 Lilac", "#b28dff"],
   ["🤎 Coffee", "#9c6b4e"], ["🩵 Aqua", "#4fe0d2"], ["❤️ Red", "#ff4040"], ["🟠 Orange", "#ff8c1a"], ["🫐 Berry", "#6b5bff"], ["🌺 Coral", "#ff6f61"],
   ["🍑 Apricot", "#ffb07c"], ["🌌 Galaxy", "#5b2a86"], ["🤍 Cream", "#fff1d6"],
  ].forEach(([n, tint]) => add(n, "tint", { tint }));
  [0.3, 0.45, 0.6, 0.75, 0.9].forEach((v, i) => add(`🌑 Vignette ${i + 1}`, "tint", { vignette: v }));
  [["🖼️ Polaroid", "polaroid"], ["🌈 Rainbow", "rainbow"], ["💜 Neon", "neon:#a855f7"], ["💙 Neon blue", "neon:#3b82f6"], ["💚 Neon green", "neon:#22c55e"],
   ["❤️ Neon red", "neon:#ef4444"], ["🟡 Gold", "solid:#f5c542"], ["⚪ White", "solid:#ffffff"], ["⚫ Black", "solid:#000000"], ["🎞️ Film strip", "film"],
   ["📺 Retro TV", "tv"], ["🌸 Blossom", "corners:🌸"], ["💖 Hearts", "corners:💖"], ["⭐ Stars", "corners:⭐"], ["🍀 Clover", "corners:🍀"],
  ].forEach(([n, frame]) => add(n, "frame", { frame }));
  [["👑 Crown", [["👑", 0.5, 0.09, 0.2]]], ["😎 Cool", [["😎", 0.86, 0.13, 0.16]]], ["🐱 Kitty", [["🐱", 0.5, 0.08, 0.17]]],
   ["✨ Sparkles", [["✨", 0.12, 0.1, 0.11], ["✨", 0.88, 0.15, 0.1], ["✨", 0.82, 0.85, 0.09]]], ["🎉 Party", [["🎉", 0.1, 0.12, 0.14], ["🎊", 0.9, 0.12, 0.14]]],
   ["🔥 Fire", [["🔥", 0.1, 0.87, 0.15], ["🔥", 0.9, 0.87, 0.15]]], ["👋 Hello", [["👋", 0.88, 0.85, 0.15]]], ["📚 Study", [["📚", 0.12, 0.86, 0.14]]],
   ["🌍 World", [["🌍", 0.88, 0.12, 0.13]]], ["🎧 Music", [["🎧", 0.12, 0.12, 0.13], ["🎵", 0.88, 0.14, 0.1]]], ["🌙 Night sky", [["🌙", 0.88, 0.1, 0.13], ["⭐", 0.12, 0.15, 0.08], ["⭐", 0.3, 0.07, 0.06]]],
   ["☁️ Clouds", [["☁️", 0.15, 0.08, 0.15], ["☁️", 0.8, 0.06, 0.13]]], ["🦋 Butterflies", [["🦋", 0.85, 0.2, 0.12], ["🦋", 0.15, 0.75, 0.1]]], ["🍕 Pizza", [["🍕", 0.88, 0.85, 0.14]]],
   ["⚽ Football", [["⚽", 0.12, 0.86, 0.14]]], ["🏆 Champion", [["🏆", 0.88, 0.84, 0.15], ["🥇", 0.12, 0.12, 0.12]]], ["🎂 Birthday", [["🎂", 0.12, 0.86, 0.15], ["🎈", 0.9, 0.15, 0.14]]],
   ["🐶 Puppy", [["🐶", 0.5, 0.08, 0.17]]], ["🌺 Flowers", [["🌺", 0.08, 0.1, 0.12], ["🌸", 0.92, 0.1, 0.12], ["🌼", 0.5, 0.06, 0.1]]], ["😂 LOL", [["😂", 0.86, 0.14, 0.15]]],
  ].forEach(([n, stickers]) => add(n, "sticker", { stickers }));
  [["💕 Love", { tint: "#ff4fa3", css: "brightness(1.08)", stickers: [["💕", 0.88, 0.12, 0.13], ["💗", 0.12, 0.85, 0.11]] }],
   ["🌅 Golden hour", { css: "sepia(.4) saturate(1.5) brightness(1.08)", vignette: 0.4 }], ["🎬 Cinema", { css: "contrast(1.2) saturate(.9)", frame: "film" }],
   ["🌌 Dreamy night", { tint: "#5b2a86", css: "brightness(.95) contrast(1.1)", stickers: [["⭐", 0.1, 0.1, 0.07], ["🌙", 0.9, 0.1, 0.12]] }],
   ["🍓 Sweet", { tint: "#ff6f91", css: "saturate(1.3) brightness(1.1)", frame: "corners:🍓" }], ["🧊 Ice", { css: "hue-rotate(-30deg) brightness(1.15) saturate(.8)", frame: "neon:#7dd3fc" }],
   ["🌻 Summer", { css: "saturate(1.4) brightness(1.1) sepia(.15)", stickers: [["🌻", 0.1, 0.12, 0.13], ["☀️", 0.88, 0.1, 0.14]] }],
   ["🎮 Gamer", { css: "saturate(1.6) contrast(1.2)", frame: "neon:#22c55e", stickers: [["🎮", 0.88, 0.86, 0.13]] }],
   ["📸 Classic", { css: "grayscale(1) contrast(1.2)", frame: "polaroid" }], ["🌈 Happy", { css: "saturate(1.5) brightness(1.08)", frame: "rainbow", stickers: [["😊", 0.88, 0.12, 0.13]] }],
  ].forEach(([n, o]) => add(n, "combo", o));
  return L;
})();

/* filter picker (a small sheet so you can still see yourself) */
const FILTER_CATS = [["look", "🎨"], ["beauty", "💄"], ["tint", "💗"], ["frame", "🖼️"], ["sticker", "👑"], ["combo", "🎁"]];
let filterCat = "look";
function filterSwatch(f) {
  const bg = f.tint || (f.frame && f.frame.includes("#") ? f.frame.split(":")[1] : null) || (f.vignette ? "#222" : f.cat === "beauty" ? "#ffd6e7" : "linear-gradient(135deg,#6d4aff,#3b82f6)");
  return `<span class="sw" style="background:${bg};filter:${f.css || "none"}">${esc([...f.name][0])}</span>`;
}
function openFilters() {
  if (!lk || !cam.raw) return toast(t("cameraFirst"));
  window.FaceLens?.load(); // start fetching the face finder now, so the first face filter starts quickly
  const render = () => {
    const list = FILTERS.filter((f) => f.cat === filterCat || (f.id === 0));
    openSheet(`<div class="fl-cats">${FILTER_CATS.map(([k, ic]) => `<button type="button" class="chip ${k === filterCat ? "on" : ""}" data-fc="${k}">${ic} ${esc(t("fc_" + k))}</button>`).join("")}</div>
      <div class="fl-grid">${list.map((f) => `<button type="button" class="fl-item ${f.id === cam.filterId ? "on" : ""}" data-fid="${f.id}">${filterSwatch(f)}<span>${esc(f.name.replace(/^\S+\s/, ""))}</span></button>`).join("")}</div>`);
    $("#sheet").classList.add("compact");
    document.querySelectorAll("#sheet [data-fc]").forEach((b) => b.addEventListener("click", () => { filterCat = b.dataset.fc; render(); }));
    document.querySelectorAll("#sheet [data-fid]").forEach((b) => b.addEventListener("click", async () => { await setFilter(Number(b.dataset.fid)); render(); }));
  };
  render();
}
$("#filter-btn").addEventListener("click", openFilters);
$("#sheet-backdrop").addEventListener("click", () => $("#sheet").classList.remove("compact"));

/* full screen: attach to a big element, so the best (1080p) copy is sent */
let viewerTrack = null, viewerId = null;
function openVideoViewer(p) {
  const tr = videoTrackOf(p); if (!tr) return;
  closeVideoViewer();
  viewerTrack = tr; viewerId = p.identity;
  const v = $("#vv-video");
  tr.attach(v);
  v.classList.toggle("mirror", p === lk.localParticipant && camFacing === "user");
  $("#vv-name").innerHTML = `${esc(pName(p))} ${flag(partMeta(p).country)}`;
  $("#video-viewer").hidden = false;
  v.play().catch(() => {});
}
function closeVideoViewer() {
  if (viewerTrack) { try { viewerTrack.detach($("#vv-video")); } catch {} }
  viewerTrack = null; viewerId = null;
  $("#video-viewer").hidden = true;
}
$("#vv-close").addEventListener("click", closeVideoViewer);
$("#vv-profile").addEventListener("click", () => { const id = viewerId; closeVideoViewer(); if (id) openProfile(id, findParticipant(id)); });
function onEmptySeat() {
  const local = lk.localParticipant;
  if (amHost()) return openInvitePicker();
  if (!isSpeaker(local) && !handUp(local)) $("#hand-btn").click();
}
function openInvitePicker() {
  const list = listenersSorted();
  openSheet(`<h1>🎙️ ${esc(t("inviteToStage"))}</h1><div id="inv-list">${list.length ? "" : `<div class="empty">—</div>`}</div>`);
  if (list.length) pagedRows($("#inv-list"), list, (p) => {
    const name = pName(p), meta = { ...partMeta(p), avatar: pPhoto(p) };
    return `<div class="row-item" style="cursor:default">${avHtml(name, meta.avatar, "sm")}
      <div class="info"><div class="name" dir="auto">${esc(name)} ${flag(meta.country)} ${handUp(p) ? "✋" : ""}</div></div>
      <button type="button" class="btn sm" data-invite="${esc(p.identity)}">${esc(t("inviteBtn"))}</button></div>`;
  });
}
function openAudienceSheet() {
  const list = listenersSorted();
  openSheet(`<h1>${esc(t("listeners"))} (${list.length})</h1><div id="aud-list"></div>`);   // (the word already has its 🎧)
  pagedRows($("#aud-list"), list, (p) => {
    const name = pName(p), meta = { ...partMeta(p), avatar: pPhoto(p) };
    return `<div class="row-item" data-pid="${esc(p.identity)}">${avHtml(name, meta.avatar, "sm")}
      <div class="info"><div class="name" dir="auto">${esc(name)}${window.LiveHost?.isMod(p.identity) ? ' <i class="adm-i"></i>' : ""} ${flag(meta.country)} ${amHost() && handUp(p) ? "✋" : ""}</div></div></div>`;
  });
}
// ⚡ a live of 1,000 people: 100 of them are drawn, the next 100 when the last one comes into view
function pagedRows(box, list, line) {
  let at = 0;
  const more = () => {
    box.insertAdjacentHTML("beforeend", list.slice(at, (at += 100)).map(line).join(""));
    if (at >= list.length) return;
    const io = new IntersectionObserver((en) => {
      if (!box.isConnected) return io.disconnect();
      if (en.some((x) => x.isIntersecting)) { io.disconnect(); more(); }
    });
    io.observe(box.lastElementChild);
  };
  more();
}

/* ---------- host actions ---------- */
async function hostAction(body) {
  const { error } = await sb.functions.invoke(CONFIG.FUNCTION, { body: { roomId: currentRoom.id, code: currentCode, ...body } });
  if (error) {
    let code = ""; try { code = (await error.context.json()).error; } catch {}
    toast(t("error") + errText(code, error.message));
  }
}
async function setSpeaker(identity, allow) {
  if (allow && stageCount() >= MAX_STAGE) return toast(t("stageFull"));
  await hostAction({ action: "set_speaker", identity, allow });
}
async function sendControl(obj, identities) {
  if (!lk) return;
  try { await lk.localParticipant.publishData(enc(obj), { reliable: true, topic: "control", destinationIdentities: identities }); }
  catch (err) { toast(t("error") + (err?.message || err)); }
}
async function inviteToStage(identity) {
  if (!amHost()) return;
  if (stageCount() >= MAX_STAGE) return toast(t("stageFull"));
  pendingInvites.add(identity);
  await sendControl({ type: "invite" }, [identity]);
  toast(t("inviteSent"));
}
function showInvite(hostP) {
  const name = pName(hostP);
  openSheet(`<div class="invite-card"><div class="big">🎙️</div><h1>${esc(t("invitedYou", { name }))}</h1></div>
    <div class="actions"><button type="button" class="btn line" id="inv-no">${esc(t("decline"))}</button><button type="button" class="btn" id="inv-yes">${esc(t("accept"))}</button></div>`);
  $("#inv-yes").addEventListener("click", () => { closeSheet(); sendControl({ type: "invite_accept" }, [hostP.identity]); });
  $("#inv-no").addEventListener("click", () => { closeSheet(); sendControl({ type: "invite_decline" }, [hostP.identity]); });
}

/* ---------- controls ---------- */
$("#mic-btn").addEventListener("click", async () => {
  if (!lk) return;
  const btn = $("#mic-btn"); btn.disabled = true;
  window._selfMuting = true; // my own button: not "the host muted me"
  try { await lk.localParticipant.setMicrophoneEnabled(!lk.localParticipant.isMicrophoneEnabled); }
  catch (err) { toast(t("micFail") + (err?.message || err)); }
  setTimeout(() => (window._selfMuting = false), 800);
  btn.disabled = false; renderPeople();
});
/* a speaker steps down from the stage by themself (the host's app makes the change) */
$("#stage-down-btn").addEventListener("click", async () => {
  if (!lk || amHost()) return;
  window._selfMuting = true;
  try { await lk.localParticipant.setMicrophoneEnabled(false); } catch {}
  setTimeout(() => (window._selfMuting = false), 800);
  await sendControl({ type: "leave_stage" }, [currentRoom.host_id]);
  toast(t("leftStage"));
  renderPeople();
});
$("#hand-btn").addEventListener("click", async () => {
  if (!lk) return;
  const up = !handUp(lk.localParticipant);
  try { await lk.localParticipant.setAttributes({ hand: up ? "1" : "0" }); if (up) toast(t("handSent")); }
  catch (err) { toast(t("error") + (err?.message || err)); }
  renderPeople();
});

/* topic cards (host draws, everyone sees — kept on the host's attributes) */
function renderTopic() {
  const topic = hostParticipant()?.attributes?.topic || "";
  $("#topic-box").innerHTML = topic ? `<div class="topic"><div class="lbl">🃏 ${esc(t("topicTitle"))}</div><div class="txt">${esc(topic)}</div></div>` : "";
}
$("#topic-btn").addEventListener("click", async () => {
  if (!lk || !amHost()) return;
  const list = TOPICS[currentRoom.level] || TOPICS.beginner;
  const cur = lk.localParticipant.attributes?.topic;
  let next = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1) while (next === cur) next = list[Math.floor(Math.random() * list.length)];
  try { await lk.localParticipant.setAttributes({ topic: next }); } catch (err) { toast(t("error") + (err?.message || err)); }
  renderTopic();
});

/* ---------- chat with replies ---------- */
function cleanReply(r) {
  return r && typeof r.name === "string" && typeof r.text === "string" ? { name: r.name.slice(0, 40), text: r.text.slice(0, 80) } : null;
}
/* 💬 live comments: the box shows about the newest 7; older ones float up and fade at the top.
   Every comment since you came into the live stays: swipe the comments down to read them all.
   While you read old ones, new ones don't pull you down — a "⬇ new comments" button appears instead. */
function chatAtBottom(list) { return list.scrollHeight - list.scrollTop - list.clientHeight < 60; }
function scrollChat(force) {
  const body = $(".stage-body");
  if (body.scrollHeight - body.scrollTop - body.clientHeight < 220) body.scrollTop = body.scrollHeight;
  const list = $("#chat-list");
  if (force === true || list._stick !== false) { list.scrollTop = list.scrollHeight; chatNewBtn(false); }
  else chatNewBtn(true);
}
function chatNewBtn(on) {
  let b = $("#chat-new");
  if (!b) {
    if (!on) return;
    b = document.createElement("button");
    b.type = "button"; b.id = "chat-new";
    b.addEventListener("click", () => { const l = $("#chat-list"); l._stick = true; l.scrollTo({ top: l.scrollHeight, behavior: "smooth" }); chatNewBtn(false); });
    $(".s-bottom").appendChild(b);
  }
  b.textContent = `⬇ ${t("newComments")}`;
  b.hidden = !on;
}
$("#chat-list").addEventListener("scroll", (e) => {
  const l = e.currentTarget; l._stick = chatAtBottom(l);
  if (l._stick) chatNewBtn(false);
}, { passive: true });
function trimChat() { const list = $("#chat-list"); while (list.children.length > 400) list.firstElementChild.remove(); }
try {
  for (const [l, s] of Object.entries({ en: "New comments", ckb: "کۆمێنتی نوێ", ar: "تعليقات جديدة", tr: "Yeni yorumlar", fa: "نظرات جدید", de: "Neue Kommentare", fr: "Nouveaux commentaires", es: "Comentarios nuevos" }))
    if (I18N[l]) I18N[l].newComments = s;
} catch {}
/* ⚡ new chat lines are put on the screen together, once per frame (a busy live sends dozens a second) */
let chatPending = [], chatForce = false, chatRaf = 0;
function chatPush(div, force) {
  chatPending.push(div); if (force) chatForce = true;
  if (chatPending.length > 80) chatPending = chatPending.slice(-80);   // more than fits on screen: keep the newest
  if (chatRaf) return;
  chatRaf = requestAnimationFrame(() => {
    chatRaf = 0;
    const frag = document.createDocumentFragment();
    chatPending.forEach((d) => frag.appendChild(d));
    chatPending = [];
    $("#chat-list").appendChild(frag); trimChat(); scrollChat(chatForce || undefined); chatForce = false;
  });
}
// people coming in: one line each in a small live; grouped every 2 s in a big one
let joinQueue = [], joinTimer = 0;
function noteJoin(p) {
  const small = !lk || lk.remoteParticipants.size <= 60;
  if (small || following.has(p.identity)) window.showEntranceFor?.(p.identity);   // entrance effects only where they can be seen
  if (small) return addSystem(t("joined", { name: pName(p) }));
  joinQueue.push(pName(p));
  if (joinTimer) return;
  joinTimer = setTimeout(() => {
    joinTimer = 0;
    const q = joinQueue; joinQueue = [];
    if (!q.length || !currentRoom) return;
    addSystem(q.length === 1 ? t("joined", { name: q[0] }) : t("joinedMany", { name: q[q.length - 1], n: q.length - 1 }));
  }, 2000);
}
try {
  for (const [l, s] of Object.entries({ en: "✨ {name} and {n} others joined", ckb: "✨ {name} و {n} کەسی تر هاتنە ژوورەوە", ar: "✨ انضم {name} و{n} آخرون", tr: "✨ {name} ve {n} kişi daha katıldı",
    fa: "✨ {name} و {n} نفر دیگر آمدند", de: "✨ {name} und {n} weitere sind da", fr: "✨ {name} et {n} autres sont arrivés", es: "✨ {name} y {n} más se unieron" }))
    if (I18N[l]) I18N[l].joinedMany = s;
} catch {}
// gift = { from, emoji, qty, to, note } (wallet.js): drawn as a gift line instead of plain text
function addSystem(text, gift) {
  const div = document.createElement("div");
  div.className = "smsg sys";
  div.innerHTML = `<div class="bub">${esc(text)}</div>`;
  window.LiveLook?.decorateSys(div, text, gift); // 🎁 gifts / 🧧 / 🛡️ / level up get their own look
  chatPush(div);
}
function addChat(p, text, reply) {
  if (blocked.has(p.identity)) return;
  if (typeof cleanText === "function") { // 🛡️ bad words → ***
    text = cleanText(text);
    if (reply) reply = { ...reply, text: cleanText(reply.text) };
  }
  const mine = lk && p === lk.localParticipant, isHost = p.identity === currentRoom?.host_id;
  const name = pName(p);
  const div = document.createElement("div");
  div.className = `smsg ${mine ? "mine" : ""} ${isHost ? "host" : ""} ${window.LiveHost?.isMod(p.identity) ? "adm" : ""}`;
  div.dataset.from = p.identity;   // 🛡️ becomes an admin later → the little shield appears on what they already wrote
  div.innerHTML = `${avHtml(name, pPhoto(p), "xs")}<div class="bub">
    ${reply ? `<div class="quote"><bdi>${esc(reply.name)}</bdi>: <bdi>${esc(reply.text)}</bdi></div>` : ""}
    <span class="who">${isHost ? '<i class="own-i"></i>' : ""}<span class="nm" dir="auto">${esc(name)}</span>${vfId(p.identity)}<i class="adm-b"></i></span><span class="tx" dir="auto">${esc(text)}</span></div>`;
  div.querySelector(".bub").addEventListener("click", () => msgActions(name, text, p));
  div.querySelector(".av").addEventListener("click", () => { const q = findParticipant(p.identity); if (q) openProfile(p.identity, q); });
  window.LiveLook?.decorateMsg(div, p); // Lv · 💎 VIP / nice ID
  chatPush(div, !!mine);
}
function msgActions(name, text, p) {
  openSheet(`<div class="muted small" dir="auto" style="margin-bottom:8px"><b>${esc(name)}:</b> ${esc(text)}</div>
    <div class="menu" style="box-shadow:none">
      <button type="button" id="ma-reply">↩️ ${esc(t("reply"))}</button>
      <button type="button" id="ma-save">⭐ ${esc(t("saveWord"))}</button>
      ${window.LiveHost?.msgRows(p) || ""}
      <button type="button" id="ma-close">${esc(t("close"))}</button></div>`);
  window.LiveHost?.wireMsg(p);
  $("#ma-reply").addEventListener("click", () => { closeSheet(); setReply(name, text); });
  $("#ma-save").addEventListener("click", () => { closeSheet(); saveWord(text); });
  $("#ma-close").addEventListener("click", closeSheet);
}
function setReply(name, text) {
  replyTo = cleanReply({ name, text });
  $("#reply-text").textContent = `↩️ ${t("replyingTo", { name })}: ${text}`;
  $("#reply-bar").hidden = false;
  $("#chat-input").focus();
}
$("#reply-cancel").addEventListener("click", () => { replyTo = null; $("#reply-bar").hidden = true; });
let lastChatAt = 0;
$("#chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("#chat-input");
  let text = input.value.trim().slice(0, 300);
  if (typeof cleanText === "function") text = cleanText(text); // 🛡️ never send bad words
  if (!text || !lk || Date.now() - lastChatAt < 700) return;
  if (lk.localParticipant.permissions?.canPublishData === false) return toast(t("sf_noChat"));
  lastChatAt = Date.now();
  const msg = { type: "chat", text };
  if (replyTo) msg.reply = replyTo;
  try {
    await lk.localParticipant.publishData(enc(msg), { reliable: true, topic: "chat" });
    addChat(lk.localParticipant, text, replyTo);
    input.value = ""; replyTo = null; $("#reply-bar").hidden = true;
    $(".stage-body").scrollTop = $(".stage-body").scrollHeight;
  } catch (err) { toast(t("error") + (err?.message || err)); }
});

/* XP: one point a minute (two while speaking) */
function startPractice() {
  clearInterval(practiceTimer);
  practiceTimer = setInterval(async () => {
    if (!lk) return;
    const local = lk.localParticipant;
    const speaking = isSpeaker(local) && local.isMicrophoneEnabled;
    const before = profile?.streak || 0;
    const { data } = await sb.rpc("add_practice_minute", { p_speaking: speaking });
    const r = Array.isArray(data) ? data[0] : null;
    if (r && profile) {
      if (typeof addTodayMinute === "function") addTodayMinute(); // 🎯 daily goal
      profile.xp = r.o_xp; profile.streak = r.o_streak; profile.minutes = r.o_minutes;
      profile.best_streak = Math.max(profile.best_streak || 0, r.o_streak);
      if (r.o_streak > before) toast(t("streakUp", { n: r.o_streak }));
    }
  }, 60000);
}

/* ---------- share / menu / leave / end ---------- */
$("#room-share").addEventListener("click", () => shareRoom({ ...currentRoom, join_code: currentCode || currentRoom?.join_code }));
$("#room-more").addEventListener("click", () => {
  openSheet(`<div class="menu" style="box-shadow:none">
    <button type="button" id="rm-share">🔗 ${esc(t("share"))}</button>
    ${amHost() ? `<button type="button" id="rm-invite">🎙️ ${esc(t("inviteToStage"))}</button>` : ""}
    ${amHost() && window.LiveHost ? `<button type="button" id="rm-admins">🛡️ ${esc(LiveHost.title())}</button>` : ""}
    ${amHost() && window.RoomLooks && !currentRoom?.video ? `<button type="button" id="rm-bg">${esc(t("rl_menu"))}</button>` : ""}
    ${amHost() && currentRoom?.video && !battleInfo() ? `<button type="button" id="rm-battle">⚔️ ${esc(t("battle"))}</button>` : ""}
    ${amHost() ? `<button type="button" id="rm-end" class="danger">⏹ ${esc(t("endRoom"))}</button>`
               : `<button type="button" id="rm-report" class="danger">🚩 ${esc(t("reportRoom"))}</button>`}
    ${currentRoom?.video && typeof openVideoStats === "function" ? `<button type="button" id="rm-vstats">📊 Video info</button>` : ""}
    <button type="button" id="rm-leave">🚪 ${esc(t("leave"))}</button>
    <button type="button" id="rm-close">${esc(t("close"))}</button></div>`);
  $("#rm-vstats")?.addEventListener("click", () => { closeSheet(); openVideoStats(); });
  $("#rm-share").addEventListener("click", () => { closeSheet(); $("#room-share").click(); });
  $("#rm-invite")?.addEventListener("click", openInvitePicker);
  $("#rm-admins")?.addEventListener("click", () => LiveHost.openAdmins());
  $("#rm-bg")?.addEventListener("click", () => { closeSheet(); RoomLooks.openPicker(); });
  $("#rm-battle")?.addEventListener("click", openBattlePicker);
  $("#rm-end")?.addEventListener("click", () => { closeSheet(); endRoom(true); });
  $("#rm-report")?.addEventListener("click", () => openReport({ roomId: currentRoom?.id }));
  $("#rm-leave").addEventListener("click", () => { closeSheet(); tryLeave(); });
  $("#rm-close").addEventListener("click", closeSheet);
});
async function leaveRoom(stay) {
  window.GiftFX?.stopAll?.();   // the live's gifts and their sounds stop the moment you leave
  hostAutoMuted = false;
  clearInterval(practiceTimer); practiceTimer = null;
  clearInterval(heartbeatTimer); heartbeatTimer = null;
  unwatchRoom();
  stopBattleState();
  stopCamHardware();
  closeVideoViewer();
  for (const [id] of videoEls) dropVideoEl(id);
  camFacing = "user";
  const room = lk; lk = null; currentRoom = null; currentCode = null; replyTo = null; pendingInvites.clear();
  if (!stay) window.RoomLooks?.reset();   // (going straight back in, or to the next live: joinRoom sets the right one)
  $("#chat-list")._stick = true; chatNewBtn(false);
  if (room) { try { await room.disconnect(); } catch {} }
  $("#audio-sink").innerHTML = ""; $("#chat-list").innerHTML = ""; $("#audio-unlock").hidden = true; $("#reply-bar").hidden = true;
  closeSheet();
  window.LiveNotice?.left();
  if (stay) return; // switching to the next live: don't go back to the lists
  keepAwake(false);  // 🔆 out of the live: the phone may sleep normally again
  const fromLive = liveMode;
  liveMode = false;
  if (me && profile) goMain(fromLive ? "feed" : "rooms");
  window.LiveHost?.left();   // 💵 what the gifts brought is shown now, when the live is over
}
/* when the host leaves, the room ends for everyone */
async function endRoom(ask) {
  if (!currentRoom) return;
  if (ask && !confirm(t("endConfirm"))) return;
  const id = endingId = currentRoom.id;
  // 1) the live is closed in the database first → it leaves everyone's list, and nobody can join it again
  const { error } = await sb.from("rooms").update({ is_live: false }).eq("id", id);
  if (error) toast(t("error") + error.message);
  try { const o = JSON.parse(localStorage.getItem(ROOMS_CACHE) || "null"); if (o?.rows) { o.rows = o.rows.filter((r) => r.id !== id); localStorage.setItem(ROOMS_CACHE, JSON.stringify(o)); } } catch {}
  // 2) everyone inside is told to leave (sent twice, in case one gets lost on a weak line)
  const bye = async () => { try { await lk?.localParticipant.publishData(enc({ type: "end" }), { reliable: true, topic: "control" }); } catch {} };
  await bye(); await new Promise((r) => setTimeout(r, 300)); await bye();
  leaveRoom();
}
/* 🚪 is the live I'm watching still open? If the host ended it (or left long ago), I leave too and it is gone.
   hostGone = the host left 45 s ago and hasn't come back */
async function liveStillOpen(room, hostGone) {
  if (!room || lk !== room || !currentRoom || amHost()) return;
  const id = currentRoom.id;
  let { data, error } = await sb.from("rooms").select("*").eq("id", id).maybeSingle();
  // 🔒 a private live can't be read from the table: it is asked for with its code
  if (!data && !error && currentRoom?.id === id && currentRoom.is_private) { ({ data, error } = await sb.rpc("get_room", { p_id: id, p_code: currentCode })); data = Array.isArray(data) ? data[0] : null; }
  if (lk !== room || !currentRoom || currentRoom.id !== id) return;
  if (error && !hostGone) return;   // no answer (weak internet): try again later
  if (data?.is_live === false) return liveWasClosed(data);
  window.LiveNotice?.check(data);
  // 🔴 the live ends for me when its host ended it — or the host's app has been gone 10 minutes and they aren't back
  const back = !!findParticipant(currentRoom.host_id);
  if (data && !back && !liveAlive(data)) {
    toast(t("roomEnded"));
    leaveRoom();
  }
}
function tryLeave() {
  if (amHost()) { if (confirm(t("leaveEndConfirm"))) endRoom(false); }
  else leaveRoom();
}
$("#room-back").addEventListener("click", tryLeave);

/* 🎙️ the host steps away without ending the live (minimised it, opened another app, a phone call came):
   their mic is only muted, and comes back on — with the live on screen — the moment they return.
   Closing the app completely still ends the live (below). */
let hostAutoMuted = false;
async function hostAway() {
  if (!lk || !currentRoom || !amHost() || hostAutoMuted) return;
  if (!lk.localParticipant.isMicrophoneEnabled) return;
  hostAutoMuted = true;
  try { await lk.localParticipant.setMicrophoneEnabled(false); } catch {}
  renderPeople();
}
async function hostBack() {
  if (!lk || !currentRoom || !amHost()) return;
  if (window.LiveLook?.isMinimized?.() && !document.hidden) window.LiveLook.restore();
  try { await lk.startAudio(); } catch {}
  if (!hostAutoMuted) return;
  hostAutoMuted = false;
  try { await lk.localParticipant.setMicrophoneEnabled(true); } catch {}
  renderPeople();
}
window.HostAway = { away: hostAway, back: hostBack };
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { window.GiftFX?.stopAll?.(); hostAway(); return; }
  hostBack();
  // back in the app: the host tells the server at once that the live is still open (the phone paused the heartbeat),
  // and the lives list is fetched fresh (it may be old after a while in the background)
  if (lk && currentRoom && amHost()) startHeartbeat();
  else if (!currentRoom && currentTab === "rooms" && $("#live-list")) loadRooms();
});

window.addEventListener("pagehide", (e) => {
  if (e.persisted) return;   // only put aside (can come back): not a real close
  // host closed the page: end the room right away (keepalive lets the request finish)
  if (currentRoom && amHost() && accessToken) {
    try {
      fetch(`${CONFIG.SUPABASE_URL}/rest/v1/rooms?id=eq.${encodeURIComponent(currentRoom.id)}`, {
        method: "PATCH", keepalive: true,
        headers: { apikey: CONFIG.SUPABASE_KEY, Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ is_live: false }),
      });
    } catch {}
  }
  try { lk?.disconnect(); } catch {}
});

/* =====================================================================
   Private messages (only between people who follow each other)
   ===================================================================== */
let dmWith = null, dmChannel = null, unread = 0, dmCanSend = false;

const upTo100 = (n) => (n > 100 ? "\u2066+100\u2069" : String(n));   // more than 100 new ones = "+100" (the two marks keep the + in front in Kurdish and Arabic too)
function renderBadge() {
  const n = unread + (window.PostActivity?.news() || 0);   // new messages + new likes, comments and followers
  ["#top-chat-badge", "#chats-badge"].forEach((s) => {
    const b = $(s); if (!b) return;
    b.hidden = !n; b.textContent = upTo100(n);
  });
  if (window.PostActivity?.known()) window.Push?.number?.(n - window.PostActivity.follows());   // 🔢 and on the app's picture on the phone (without followers: the server, badge_parts, doesn't count them either;a phone takes only a number there, no "+": 100 at most)
}
// I liked / commented: the other person's number goes up (nothing pops up on their phone)
const toldAt = new Map();
function tellActivity(userId, postId) {
  if (!me || !userId || userId === me.id || Date.now() - (toldAt.get(userId) || 0) < 12e3) return;
  toldAt.set(userId, Date.now()); window.Push?.notify("act", { target: userId, postId });
}
async function refreshUnread() {
  const { count } = await sb.from("messages").select("id", { count: "exact", head: true }).eq("receiver", me.id).is("read_at", null);
  unread = count || 0; renderBadge();
}
function subscribeMessages() {
  if (dmChannel) return;
  dmChannel = sb.channel("dm-" + me.id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `receiver=eq.${me.id}` }, async (payload) => {
      const m = payload.new;
      if (!m || blocked.has(m.sender)) return;
      if (dmWith && dmWith.id === m.sender && !$("#screen-dm").hidden) { appendDm(m); markRead(m.sender); return; }
      unread++; renderBadge();
      if (!$("#screen-main").hidden && currentTab === "chats") renderChatsTab();
      if (lk) return; // don't interrupt a voice room
      if (window.ChatPlus?.isMuted(m.sender)) return; // 🔇 a muted chat: no pop-up
      const p = await getProfile(m.sender);
      toast(t("newMessageFrom", { name: p?.name || t("guest") }), t("open"), () => openDm(m.sender), p || { name: t("guest") });
    })
    .subscribe();
}
$("#top-chat").addEventListener("click", openInbox);
$("#dm-back").addEventListener("click", () => { stopRecording(true); window.ChatPlus?.close(); openInbox(); });
$("#dm-who").addEventListener("click", () => { if (dmWith) openProfile(dmWith.id); });
/* ⋯ everything about this chat in one tidy list (the header itself keeps only the name) */
$("#dm-more").addEventListener("click", () => {
  if (!dmWith) return;
  const id = dmWith.id, mute = $("#dm-mute"), van = $("#x-van-btn"), bg = $("#x-bg-btn");
  const row = (k, ic, words, on) => `<button type="button" data-k="${k}"${k === "report" || k === "block" ? ' class="danger"' : ""}>${ico(ic)}<span>${esc(words)}</span>${on === undefined ? "" : `<i class="dm-sw${on ? " on" : ""}"></i>`}</button>`;
  openSheet(`<div class="menu dm-menu">${row("profile", "user", t("cp_profile"))}${mute ? row("mute", "bell", t("cp_notif"), !window.ChatPlus?.isMuted(id)) : ""}${van ? row("van", "clock", van.title, van.classList.contains("on")) : ""}${bg ? row("bg", "paint", bg.title) : ""}${row("report", "flag", t("report"))}${row("block", "ban", blocked.has(id) ? t("unblock") : t("block"))}</div>`);
  document.querySelector("#sheet .dm-menu").addEventListener("click", (e) => {
    const k = e.target.closest("[data-k]")?.dataset.k; if (!k) return;
    if (k === "bg") return bg.click();   // (these two open their own list in the same place)
    if (k === "report") return openReport({ userId: id });
    if (k === "mute" || k === "van") { (k === "mute" ? mute : van).click(); e.target.closest("[data-k]").querySelector(".dm-sw").classList.toggle("on"); return; }
    closeSheet();
    if (k === "profile") openProfile(id);
    else toggleBlock(id).then(() => { if (blocked.has(id)) $("#dm-back").click(); });
  });
});
// 🔕 ⏱️ small signs in the header: this chat is muted / its messages disappear
function dmFlags() { $("#dm-flags").innerHTML = (dmWith && window.ChatPlus?.isMuted(dmWith.id) ? ico("bellOff") : "") + ($("#x-van-btn")?.classList.contains("on") ? ico("clock") : ""); }

// ⚡ making a date writer is slow, so each one is made once and used for every message
const dateWriters = new Map();
function dateWriter(kind) {
  const k = uiLang + kind;
  if (!dateWriters.has(k)) dateWriters.set(k, new Intl.DateTimeFormat(uiLang, kind === "time" ? { hour: "2-digit", minute: "2-digit" }
    : kind === "weekday" ? { weekday: "long" } : { day: "numeric", month: "short" }));
  return dateWriters.get(k);
}
/* a day in people's words: Today · Yesterday · Monday · 12 Dec */
const CKB_DAYS = ["یەکشەممە", "دووشەممە", "سێشەممە", "چوارشەممە", "پێنجشەممە", "هەینی", "شەممە"];
function dayWords(iso) {
  const d = new Date(iso), now = new Date(), ckb = uiLang === "ckb";
  const n = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  try {
    if (n === 0 || n === 1) { if (ckb) return n ? "دوێنێ" : "ئەمڕۆ"; const s = new Intl.RelativeTimeFormat(uiLang, { numeric: "auto" }).format(-n, "day"); return s.charAt(0).toUpperCase() + s.slice(1); }
    if (n > 1 && n < 7) return ckb ? CKB_DAYS[d.getDay()] : dateWriter("weekday").format(d);
    if (ckb || d.getFullYear() !== now.getFullYear()) return `${d.getDate()}/${d.getMonth() + 1}${d.getFullYear() !== now.getFullYear() ? "/" + d.getFullYear() : ""}`;
    return dateWriter("date").format(d);
  } catch { return d.toDateString(); }
}
const shortTime = (iso) => {
  const d = new Date(iso), now = new Date();
  try { return dateWriter(d.toDateString() === now.toDateString() ? "time" : "date").format(d); } catch { return d.toLocaleString(); }
};
/* 📶 something could not be loaded: say why, with a "try again" button; it also tries again by itself when the internet is back */
const isNetError = (error) => navigator.onLine === false || /failed to fetch|load failed|networkerror|network request|fetch failed/i.test(error?.message || "");
function showNetFail(box, error, again) {
  const off = isNetError(error);
  box.innerHTML = `<div class="empty"><span class="big">${off ? "📶" : "⚠️"}</span>${esc(t(off ? "netOff" : "netErr"))}<br><br><button type="button" class="btn sm" data-netretry>${esc(t("netRetry"))}</button></div>`;
  box.querySelector("[data-netretry]").addEventListener("click", (e) => { e.stopPropagation(); again(); }, { once: true });
}
window.addEventListener("online", () => document.querySelectorAll("[data-netretry]").forEach((b) => { if (b.getClientRects().length) b.click(); }));

// all chats live in their own tab now
function openInbox() { goMain("chats"); }
// friends = people who follow each other (only they can chat)
function mutualFriends() { return [...following].filter((id) => myFollowers.has(id) && !blocked.has(id)); }
async function loadProfiles(ids) {
  const need = ids.filter((id) => !profileCache.has(id));
  if (need.length) {
    const r = await sb.from("profiles").select(PROFILE_COLS).in("id", need.slice(0, 200));
    (r.data || []).forEach((p) => profileCache.set(p.id, p));
  }
}
let chatsSeq = 0;
async function renderChatsTab() {
  const box = $("#tab-chats");
  const seq = ++chatsSeq;
  const friends = mutualFriends();
  box.innerHTML = `<div class="chat-head"><h2>${esc(t("tabChats"))}</h2><span class="ch-new" id="ch-new" hidden></span></div>
    <input class="chat-search" id="chat-search" type="search" placeholder="${esc(t("searchChats"))}" autocomplete="off">
    <div class="friends-strip" id="friends-strip"></div>
    <div id="inbox-list"><div class="empty">…</div></div>`;
  const inboxP = fillInbox($("#inbox-list")); // ⚡ the chat list loads at the same time as the friends row, not after it
  await loadProfiles(friends);
  if (seq !== chatsSeq) return;
  const strip = $("#friends-strip");
  if (window.Stories) {
    // 📸 stories row: my story ＋ then friends with new stories, then the other friends
    await Stories.fillRow(strip);
    if (seq !== chatsSeq) return;
  } else strip.innerHTML = friends.length ? friends.map((id) => {
    const p = profileCache.get(id) || { name: t("guest") };
    return `<button type="button" data-dm="${esc(id)}">${avHtml(p.name, p.avatar_url, "md")}<span class="fn" dir="auto">${esc(p.name)}</span></button>`;
  }).join("") : `<div class="muted small" style="padding:6px 2px">${esc(t("noFriendsYet"))}</div>`;
  if (!window.Stories) strip.querySelectorAll("[data-dm]").forEach((el) => el.addEventListener("click", () => openDm(el.dataset.dm)));
  $("#chat-search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    box.querySelectorAll("#inbox-list [data-dm], #friends-strip [data-dm]").forEach((el) => {
      const p = profileCache.get(el.dataset.dm);
      el.hidden = !!q && !(p?.name || "").toLowerCase().includes(q);
    });
  });
  await inboxP;
}
// ⚡ the chat list from last time (kept on this phone, per account) shows at once; the fresh one replaces it
const inboxKey = () => "inbox_cache_v1_" + (me?.id || "");
function inboxCacheGet() { try { const o = JSON.parse(localStorage.getItem(inboxKey()) || "null"); return o && Array.isArray(o.list) ? o.list : null; } catch { return null; } }
/* what a message is, in one line: [icon, words] — for the chat list, a reply and the message menu */
function msgSnip(m) {
  const b = m?.body ? String(m.body) : "";
  if (!b) return ["mic", t("voiceMsg")];
  if (dmPhotoPath(b)) return ["pic", t("cp_photo")];
  if (sharedPostId(b)) return ["post", sharedText(b) || t("sharedPost")];
  if (/^\[live:[0-9a-f-]{36}\]$/i.test(b)) return ["live", t("cp_live")];
  if (/^\[gift:[a-z0-9_]{1,40}:\d{1,4}\]$/i.test(b)) return ["gift", t("gifts").replace(/^🎁\s*/, "")];
  const st = window.Stories?.snippet(b);
  return st ? ["story", st.replace(/^📸\s*/, "")] : ["", b];
}
function paintInbox(box, list) {
  const news = list.filter((c) => c.unread).length, nb = $("#ch-new");
  if (nb) { nb.hidden = !news; nb.textContent = t("cp_new", { n: news }); }
  box.innerHTML = list.length ? `<div class="ch-list">${list.map((c) => {
    const p = profileCache.get(c.id) || c.p || { name: t("guest") }, [ic, words] = msgSnip(c.last);
    const today = new Date(c.last.created_at).toDateString() === new Date().toDateString();
    return `<div class="ch-row${c.unread ? " new" : ""}" data-dm="${esc(c.id)}">${avHtml(p.name, p.avatar_url, "sm")}
      <div class="ch-m"><div class="ch-a"><span class="ch-nm" dir="auto">${esc(p.name)}</span>${p.gift_coins == null ? "" : lvTag(coinLevel(p))}${vfId(c.id)}<span class="ch-fl">${flag(p.country)}</span>${window.ChatPlus?.isMuted(c.id) ? ico("bellOff") : ""}<time>${esc(today ? shortTime(c.last.created_at) : dayWords(c.last.created_at))}</time></div>
        <div class="ch-b">${c.last.sender === me.id ? `<span class="tk${c.last.read ? " rd" : ""}">${c.last.read ? "✓✓" : "✓"}</span>` : ""}${ic ? ico(ic) : ""}<span class="ch-s" dir="auto">${esc(words)}</span>${c.unread ? `<b class="ch-n">${upTo100(c.unread)}</b>` : ""}</div></div></div>`;
  }).join("")}</div>` : `<div class="empty"><span class="big">💬</span>${esc(t("noChats"))}</div>`;
  box.querySelectorAll("[data-dm]").forEach((el) => el.addEventListener("click", () => openDm(el.dataset.dm)));
  window.Stories?.ringList(box);   // 📸 ring on the photo of people with a story
}
async function fillInbox(box, quiet) {
  const same = (l) => JSON.stringify(l.map((c) => { const p = profileCache.get(c.id) || c.p; return [c.id, c.unread, c.last, p?.name, p?.avatar_url, p?.country, p?.gift_coins == null ? 0 : coinLevel(p)]; }));
  if (!quiet) { const c = inboxCacheGet(); if (c && c.length) { paintInbox(box, c); box._k = same(c); } else box.innerHTML = `<div class="empty">…</div>`; } // a quiet refresh keeps the old list on screen until the new one is ready
  const { data, error } = await sb.from("messages").select("*")
    .or(`sender.eq.${me.id},receiver.eq.${me.id}`).order("created_at", { ascending: false }).limit(300);
  if (error) { if (!quiet && !box.querySelector("[data-dm]")) box.innerHTML = `<div class="empty">${esc(t("loadFail"))}<br><small>${esc(error.message)}</small></div>`; return; }
  const convs = new Map();
  for (const m of data || []) {
    const other = m.sender === me.id ? m.receiver : m.sender;
    if (blocked.has(other)) continue;
    if (!convs.has(other)) convs.set(other, { last: m, unread: 0 });
    if (m.receiver === me.id && !m.read_at) convs.get(other).unread++;
  }
  const ids = [...convs.keys()];
  // ⚡ these are the messages of the chats themselves: each chat opens with them at once (openDm), its own answer comes behind
  ids.slice(0, 20).forEach((id) => {
    const got = data.filter((m) => (m.sender === id || m.receiver === id) && !m.vanish).reverse(), have = new Set(got.map((m) => m.id)), old = dmSaved.get(id);
    dmSaved.set(id, { can: old ? old.can : canMemo.get(id) ?? true, list: old ? [...old.list.filter((m) => !have.has(m.id)), ...got] : got });
  });
  while (dmSaved.size > 30) dmSaved.delete(dmSaved.keys().next().value);
  if (!quiet || !box.isConnected) window.ChatPlus?.seed?.(data);   // 😍 and their reactions
  if (ids.length) {
    const r = await sb.from("profiles").select(PROFILE_COLS).in("id", ids);
    (r.data || []).forEach((p) => profileCache.set(p.id, p));
  }
  const list = ids.map((id) => {
    const c = convs.get(id), p = profileCache.get(id);
    return { id, unread: c.unread, last: { sender: c.last.sender, body: c.last.body ? String(c.last.body).slice(0, 300) : "", created_at: c.last.created_at, read: !!c.last.read_at },
      p: p ? { name: p.name, avatar_url: p.avatar_url, country: p.country, gift_coins: p.gift_coins } : null };
  });
  try { localStorage.setItem(inboxKey(), JSON.stringify({ at: Date.now(), list: list.slice(0, 60) })); } catch {}
  if (!box.isConnected) return;
  const q = ($("#chat-search")?.value || "").trim().toLowerCase();
  const k = same(list); if (box._k === k && box.querySelector("[data-dm]")) return;   // nothing new: the list stays as it is
  paintInbox(box, list); box._k = k;
  if (q) box.querySelectorAll("[data-dm]").forEach((el) => { const p = profileCache.get(el.dataset.dm); el.hidden = !(p?.name || "").toLowerCase().includes(q); });
}

let dmOpenN = 0;   // which opening is the newest: a slow answer for the chat before must never land in this one
async function openDm(otherId) {
  if (lk) return toast(t("leave"));
  const n = ++dmOpenN;
  // a person already in the chat list opens at once, without asking for the profile first
  const known = profileCache.get(otherId) || inboxCacheGet()?.find((c) => c.id === otherId)?.p;
  const who = known ? { ...known, id: otherId } : (await getProfile(otherId)) || { id: otherId, name: t("guest") };
  if (n !== dmOpenN) return;
  dmWith = who;
  $("#dm-who").innerHTML = `${avHtml(dmWith.name, dmWith.avatar_url, "sm")}<span class="dm-nl" dir="auto"><bdi>${esc(dmWith.name)}</bdi>${dmWith.gift_coins == null ? "" : lvTag(coinLevel(dmWith))}${vfId(dmWith.id)} ${flag(dmWith.country)}</span>`;
  $("#dm-list").innerHTML = `<div class="empty">…</div>`;
  $("#dm-input").value = "";
  show("screen-dm");
  window.ChatPlus?.open(otherId); // 🟢 online / typing… / 🔇
  window.Extras?.dmOpen(otherId); // ⏱️ 🎨 🎁
  // ⚡ a chat opened before shows its messages at once; the newest ones come in quietly behind them
  dmFresh = [];
  const hit = dmSaved.get(otherId);
  const paint = (list) => {
    lastDay = ""; lastMsg = null;
    // all messages are made first and put on the screen together, with one scroll at the end (before: a scroll after each one)
    const all = document.createDocumentFragment();
    list.forEach((m) => all.append(...dmBubble(m)));
    $("#dm-list").replaceChildren(all);
    if (!list.length) $("#dm-list").innerHTML = `<div class="empty dm-hi">${avHtml(who.name, who.avatar_url, "lg")}<b dir="auto">${esc(who.name)}</b><span>${esc(t("noMessages"))}</span></div>`;
  };
  const form = (ok) => { dmCanSend = ok; $("#dm-form").hidden = !ok; };
  if (hit) { form(hit.can); $("#dm-locked").hidden = hit.can; $("#dm-locked").textContent = t("mutualOnly"); paint(hit.list); scrollDm(); window.ChatPlus?.loaded(hit.list); }
  const [can, msgs] = navigator.onLine === false ? [{}, { error: { message: "offline" } }] : await Promise.all([   // the phone knows there is no internet: say it at once
    sb.rpc("can_message", { p_other: otherId }),
    sb.from("messages").select("*")
      .or(`and(sender.eq.${me.id},receiver.eq.${otherId}),and(sender.eq.${otherId},receiver.eq.${me.id})`)
      .order("created_at", { ascending: false }).limit(300),   // the NEWEST 300 (before: the oldest 300, so a long chat hid its new messages)
  ]);
  if (n !== dmOpenN) return;   // another chat was opened meanwhile
  if (hit && (msgs.error || can.error)) return;   // 📶 no internet: the messages from before stay on the screen
  form(can.data === true);
  if (msgs.error) { $("#dm-locked").hidden = true; $("#dm-form").hidden = true; return showNetFail($("#dm-list"), msgs.error, () => openDm(otherId)); }
  msgs.data?.reverse();
  $("#dm-locked").hidden = dmCanSend; $("#dm-locked").textContent = can.error ? t(isNetError(can.error) ? "netOff" : "netErr") : t("mutualOnly");
  // a message sent or received while the answer was on its way is kept too
  const got = msgs.data || [], ids = new Set(got.map((m) => m.id)), list = [...got, ...dmFresh.filter((m) => !ids.has(m.id))];
  const key = (l) => JSON.stringify(l.map((m) => [m.id, m.sender === me.id && !!m.read_at, m.body]));
  const box = $("#dm-body"), low = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  if (!hit || key(hit.list) !== key(list)) {
    const at = box.scrollTop;
    paint(list);
    if (!hit || low) scrollDm(); else box.scrollTop = at;   // reading older messages: stay there
  }
  dmSaved.delete(otherId);
  dmSaved.set(otherId, { can: dmCanSend, list: list.filter((m) => !m.vanish) });   // (⏱️ disappearing messages are never kept)
  if (dmSaved.size > 30) dmSaved.delete(dmSaved.keys().next().value);
  if (!can.error) canMemo.set(otherId, dmCanSend);
  const had = new Set((hit?.list || []).map((m) => m.id));
  if (!hit || list.some((m) => !had.has(m.id))) window.ChatPlus?.loaded(list);   // (the others' reactions were asked for when the chat opened)
  markRead(otherId);
}
// may I write to this person? — the last answer, kept on the phone, so the line to write in is there at once
const canMemo = {
  get(id) { if (pfCanMsg.has(id)) return pfCanMsg.get(id); const v = (Keep.get("can", 60) || {})[id]; return v === undefined ? null : !!v; },
  set(id, v) { pfCanMsg.set(id, v); const o = Keep.get("can", 60) || {}; if (o[id] === +v) return; delete o[id]; o[id] = +v; const k = Object.keys(o); if (k.length > 200) delete o[k[0]]; Keep.set("can", o); },
};
// the chats opened since the app started — only in memory, nothing is written to the phone
const dmSaved = new Map();
let dmFresh = [];
function dmForget(mid) { for (const c of dmSaved.values()) c.list = c.list.filter((m) => m.id !== Number(mid)); dmFresh = dmFresh.filter((m) => m.id !== Number(mid)); }
async function markRead(otherId) {
  await sb.from("messages").update({ read_at: new Date().toISOString() }).eq("receiver", me.id).eq("sender", otherId).is("read_at", null);
  refreshUnread();
}
function scrollDm() { const b = $("#dm-body"); b.scrollTop = b.scrollHeight; dmLow = true; }
// am I at the bottom of the chat? then it stays at the bottom when a photo above gets its real size
let dmLow = true;
$("#dm-body").addEventListener("scroll", (e) => { const b = e.currentTarget; dmLow = b.scrollHeight - b.scrollTop - b.clientHeight < 60; }, { passive: true });
let lastDay = "", lastMsg = null;
function appendDm(m) {   // one new message at the bottom
  const list = $("#dm-list");
  list.querySelector(".empty")?.remove();
  list.append(...dmBubble(m));
  scrollDm();
  dmFresh.push(m);
  const c = dmWith && dmSaved.get(dmWith.id);
  if (c && !m.vanish && !c.list.some((x) => x.id === m.id)) c.list = [...c.list, m];
}
// the parts of one message: a day line (when a new day starts) + the bubble
function dmBubble(m) {
  const parts = [];
  const day = new Date(m.created_at).toDateString();
  if (day !== lastDay) {
    lastDay = day; lastMsg = null;
    const sep = document.createElement("div"); sep.className = "day-sep";
    sep.textContent = dayWords(m.created_at);
    parts.push(sep);
  }
  const mine = m.sender === me.id;
  const div = document.createElement("div");
  // messages of one person within 5 minutes sit close together, as one group
  const cont = lastMsg && lastMsg.sender === m.sender && new Date(m.created_at) - new Date(lastMsg.created_at) < 5 * 60e3;
  lastMsg = m;
  div.className = "dmsg" + (mine ? " mine" : "") + (cont ? " cont" : "");
  const tm = `<div class="tm">${esc(dateWriter("time").format(new Date(m.created_at)))}${mine ? (window.ChatPlus ? `<span class="tk${m.read_at ? " rd" : ""}">${m.read_at ? "✓✓" : "✓"}</span>` : m.read_at ? " ✓✓" : "") : ""}</div>`;
  if (m.audio_path) {
    voiceBubble(div, m, tm);
  } else if (dmPhotoPath(m.body)) {
    // 📷 a photo (private: only the two people in the chat can open it)
    // (its size from last time is kept: the place is ready before the photo comes, and the chat does not jump)
    const path = dmPhotoPath(m.body), size = dmSizes.css(path);
    div.innerHTML = `<div class="b dm-pic"><button type="button" class="dm-pic-in" aria-label="photo"${size ? ` style="${size}"` : ""}><span class="sk"${size ? ` style="width:100%;height:100%"` : ""}>${ico("pic")}</span></button>${tm}</div>`;
    const put = (u) => {
      const b = div.querySelector(".dm-pic-in"); if (!b || !u) { if (b) b.innerHTML = "📷 ✕"; return; }
      b.innerHTML = `<img src="${esc(u)}" alt="" decoding="async">`;
      b.querySelector("img").addEventListener("load", (e) => { dmSizes.put(path, e.target.naturalWidth, e.target.naturalHeight); if (dmLow) scrollDm(); }, { once: true });
      b.addEventListener("click", (e) => { e.stopPropagation(); openDmPhoto(u); });
    };
    const known = dmUrlKnown(path); if (known) put(known); else dmPhotoUrl(path).then(put);
    div.querySelector(".b").addEventListener("click", () => window.ChatPlus?.menu(m));
  } else if (window.Stories && Stories.chatCard(div, m, mine, tm)) {
    // 📸 a reply to a story: the story picture + the reply
  } else if (window.Extras && Extras.chatCard(div, m, mine, tm)) {
    // 🎙️ a live invite or 🎁 a gift sent in the chat (extras.js)
  } else if (sharedPostId(m.body)) {
    // 📌 a post (sent with "share", or a pasted link to one): its picture, big; a tap goes straight to the post
    const pid = sharedPostId(m.body), words = sharedText(m.body);
    div.innerHTML = `<div class="b dm-pic${words ? " has-t" : ""}"><button type="button" class="dm-sh"></button>${words ? `<div class="sh-t" dir="auto">${esc(words)}</div>` : ""}${tm}</div>`;
    const card = div.querySelector(".dm-sh");
    card.addEventListener("click", () => openPostById(pid));
    fillSharedCard(card, pid);
  } else {
    // the time sits at the end of the last line; one to three faces alone are shown big, without a bubble
    const faces = /^[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}\u{1f1e6}-\u{1f1ff}\s]+$/u.test(m.body || "") && !!Intl.Segmenter && [...new Intl.Segmenter().segment(m.body.replace(/\s/g, ""))].length <= 3;
    div.innerHTML = `<div class="b txt${faces ? " faces" : ""}"><div class="bi" dir="auto">${esc(m.body)}${tm}</div></div>`;
    div.querySelector(".b").addEventListener("click", () => (window.ChatPlus ? ChatPlus.menu(m) : dmActions(m.body)));
  }
  window.ChatPlus?.decorate(div, m, mine); // ↩️ reply quote, 😍 reactions, hold for the menu
  window.Extras?.decorate(div, m, mine);   // ↩️ swipe to reply, ⏱️ disappearing
  parts.push(div);
  return parts;
}
/* 🎤 a voice message: play / pause, slim gold bars that fill while it plays (tap them to jump), and its length */
let voiceNow = null;   // only one plays at a time
function voiceBubble(div, m, tm) {
  let s = Number(m.id) || 7;
  const N = 26, clock = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`, secs = Number(m.audio_secs) || 0;
  const bars = Array.from({ length: N }, (_, i) => { s = (s * 9301 + 49297) % 233280; return `<i style="height:${Math.round(18 + (s / 233280) * (34 + 44 * Math.sin(((i + 1) / (N + 1)) * Math.PI)))}%"></i>`; }).join("");
  div.innerHTML = `<div class="b vo"><div class="vo-in"><button type="button" class="vo-p" aria-label="${esc(t("voiceMsg"))}">${ico("play")}</button><span class="vo-w">${bars}</span><span class="vo-t">${clock(secs)}</span></div><audio preload="none"></audio>${tm}</div>`;
  const a = div.querySelector("audio"), btn = div.querySelector(".vo-p"), wave = div.querySelector(".vo-w"), lbl = div.querySelector(".vo-t"), bs = [...wave.children];
  const len = () => secs || (Number.isFinite(a.duration) ? a.duration : 0) || 1;
  const url = sb.storage.from("voice-notes").createSignedUrl(m.audio_path, 3600).then(({ data }) => { if (data?.signedUrl) a.src = data.signedUrl; }, () => {});
  const paint = () => { const p = a.currentTime / len(); bs.forEach((b, i) => b.classList.toggle("f", a.currentTime > 0 && i / N <= p)); lbl.textContent = clock(a.paused && !a.currentTime ? len() : a.currentTime); };
  a.addEventListener("timeupdate", paint);
  for (const ev of ["play", "pause", "ended"]) a.addEventListener(ev, () => { if (ev === "ended") a.currentTime = 0; btn.innerHTML = ico(a.paused ? "play" : "pause"); paint(); });
  btn.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (!a.paused) return a.pause();
    if (!a.src) await url;
    if (voiceNow && voiceNow !== a) voiceNow.pause();
    voiceNow = a;
    a.play().catch((err) => { if (err?.name !== "AbortError") toast(t("loadFail")); });
  });
  wave.addEventListener("click", (e) => {
    const r = wave.getBoundingClientRect(); let p = (e.clientX - r.left) / r.width;
    if (getComputedStyle(wave).direction === "rtl") p = 1 - p;
    if (a.currentTime || !a.paused) { try { a.currentTime = Math.max(0, Math.min(.98, p)) * len(); paint(); } catch {} } else btn.click();
  });
}
function dmActions(text) {
  openSheet(`<div class="muted small" dir="auto" style="margin-bottom:8px">${esc(text)}</div>
    <div class="menu" style="box-shadow:none">
      <button type="button" id="da-save">⭐ ${esc(t("saveWord"))}</button>
      <button type="button" id="da-close">${esc(t("close"))}</button></div>`);
  $("#da-save").addEventListener("click", () => { closeSheet(); saveWord(text); });
  $("#da-close").addEventListener("click", closeSheet);
}
$("#dm-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!dmWith || !dmCanSend) return toast(t("mutualOnly"));
  const text = $("#dm-input").value.trim().slice(0, 1000);
  if (!text) return;
  $("#dm-input").value = "";
  const to = dmWith.id;   // (another chat may be open when the answer comes)
  const { data, error } = await sb.from("messages").insert({ receiver: to, body: text, ...(window.ChatPlus?.sendExtra() || {}), ...(window.Extras?.sendExtra() || {}) }).select().single();
  if (error) { if (dmWith?.id === to) $("#dm-input").value = text; return toast(/row-level|policy/i.test(error.message) ? t("mutualOnly") : t("error") + error.message); }
  if (dmWith?.id === to) appendDm(data);
  window.Push?.notify("dm", { target: to }); // 🔔
});

/* ---- 📷 photos in the chat: made smaller on the phone (fast to send and to open), kept private ---- */
function dmPhotoPath(body) { const m = typeof body === "string" ? body.match(/^\[img:([0-9a-f-]{36}\/dm-[A-Za-z0-9-]{6,64}\.jpg)\]$/i) : null; return m ? m[1] : null; }
const dmPhotoUrls = new Map();   // path → link (valid 1 hour), so a photo isn't asked for twice
let dmUrlsRead = false, dmAsk = null;
function dmUrlKnown(path) {
  if (!dmUrlsRead && me) { dmUrlsRead = true; for (const [p, o] of Keep.get("dmurl", 1) || []) if (!dmPhotoUrls.has(p)) dmPhotoUrls.set(p, o); }
  const c = dmPhotoUrls.get(path); return c && Date.now() - c.at < 50 * 60e3 ? c.u : null;
}
// ⚡ all the photos of a chat are asked for in one question (before: one question to the server for every photo)
function dmPhotoUrl(path) {
  const u = dmUrlKnown(path); if (u) return Promise.resolve(u);
  if (!dmAsk) {
    const paths = new Set();
    dmAsk = { paths, done: new Promise((r) => setTimeout(r, 0)).then(async () => {
      dmAsk = null;
      const { data } = await sb.storage.from("dm-photos").createSignedUrls([...paths], 3600), at = Date.now();
      (data || []).forEach((x) => { if (x.signedUrl && x.path) dmPhotoUrls.set(x.path, { u: x.signedUrl, at }); });
      Keep.set("dmurl", [...dmPhotoUrls].filter(([, o]) => at - o.at < 50 * 60e3).slice(-60));
    }).catch(() => {}) };
  }
  dmAsk.paths.add(path);
  return dmAsk.done.then(() => dmUrlKnown(path));
}
// the size of each photo, kept on the phone (the same limits as .dm-pic-in img in theme.css)
const dmSizes = {
  m: null,
  all() { return this.m || (this.m = new Map(Keep.get("dmsize", 90) || [])); },
  css(path) { const s = this.all().get(path); if (!s) return ""; const k = Math.min(1, Math.min(innerWidth * .62, 260) / s[0], 320 / s[1]); return `width:${Math.round(s[0] * k)}px;height:${Math.round(s[1] * k)}px`; },
  put(path, w, h) { const a = this.all(), o = a.get(path); if (!w || !h || (o && o[0] === w && o[1] === h)) return; a.set(path, [w, h]); if (a.size > 200) a.delete(a.keys().next().value); clearTimeout(this.t); this.t = setTimeout(() => Keep.set("dmsize", [...a]), 600); },
};
function openDmPhoto(u) {
  const v = document.createElement("div"); v.className = "dm-photo-view";
  v.innerHTML = `<img src="${esc(u)}" alt=""><button type="button" aria-label="close">✕</button>`;
  v.addEventListener("click", () => v.remove());
  document.body.appendChild(v);
}
$("#dm-photo").addEventListener("click", () => {
  if (!dmWith || !dmCanSend) return toast(t("mutualOnly"));
  $("#dm-photo-file").click();
});
$("#dm-photo-file").addEventListener("change", async (e) => {
  const file = e.target.files?.[0]; e.target.value = "";
  if (!file || !dmWith || !dmCanSend) return;
  if (!/^image\//.test(file.type || "image/")) return toast(t("error"));
  const btn = $("#dm-photo"); btn.disabled = true; btn.classList.add("busy");
  let path = null;
  const to = dmWith.id;   // the photo goes to THIS person, also when another chat is opened while it uploads
  try {
    const blob = await shrinkPhoto(file, 1280, false);
    const id = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2, 10);
    path = `${me.id}/dm-${id}.jpg`;
    const up = await sb.storage.from("dm-photos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "86400" });
    if (up.error) throw up.error;
    const { data, error } = await sb.from("messages").insert({ receiver: to, body: `[img:${path}]`, ...(dmWith?.id === to ? { ...(window.ChatPlus?.sendExtra() || {}), ...(window.Extras?.sendExtra() || {}) } : {}) }).select().single();
    if (error) throw error;
    if (dmWith?.id === to) appendDm(data);
    window.Push?.notify("dm", { target: to }); // 🔔
  } catch (err) {
    if (path) sb.storage.from("dm-photos").remove([path]).catch(() => {});
    toast(/bucket|not found/i.test(err?.message || "") ? t("error") + "update-55" : t("error") + (err?.message || err));
  } finally { btn.disabled = false; btn.classList.remove("busy"); }
});

/* ---- voice messages: tap 🎤 to record, tap again to send (max 60 s) ---- */
let rec = null, recChunks = [], recStart = 0, recTimer = null, recStream = null, recCancel = false;
function recUi() {
  const b = $("#dm-rec");
  if (rec) { const s = Math.floor((Date.now() - recStart) / 1000); b.classList.add("rec"); b.textContent = `■ 0:${String(s).padStart(2, "0")}`; $("#dm-input").placeholder = t("recording"); }
  else { b.classList.remove("rec"); b.innerHTML = ico("mic"); $("#dm-input").placeholder = t("chatPh"); }
}
recUi(); $("#dm-photo").innerHTML = ico("pic");
function stopRecording(cancel) { if (rec) { recCancel = !!cancel; rec.stop(); } }
$("#dm-rec").addEventListener("click", async () => {
  if (rec) return stopRecording(false);
  if (!dmWith || !dmCanSend) return toast(t("mutualOnly"));
  if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) return toast(t("browserUnsupported"));
  const to = dmWith.id;   // the voice message goes to the person whose chat was open when recording began
  try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast(t("micDenied")); }
  const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((x) => MediaRecorder.isTypeSupported(x)) || "";
  rec = new MediaRecorder(recStream, type ? { mimeType: type } : undefined);
  recChunks = []; recCancel = false;
  rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) recChunks.push(ev.data); };
  rec.onstop = async () => {
    clearInterval(recTimer);
    recStream.getTracks().forEach((tr) => tr.stop());
    const secs = Math.round((Date.now() - recStart) / 1000);
    const mime = (rec.mimeType || type || "audio/webm").split(";")[0];
    rec = null; recUi();
    if (recCancel) return;
    if (secs < 1) return toast(t("recordTooShort"));
    await sendVoice(new Blob(recChunks, { type: mime }), mime, Math.min(secs, 120), to);
  };
  rec.start(); recStart = Date.now(); recUi();
  recTimer = setInterval(() => { recUi(); if (Date.now() - recStart > 60000) stopRecording(false); }, 500);
});
async function sendVoice(blob, mime, secs, to = dmWith.id) {
  const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : mime.includes("mpeg") ? "mp3" : "webm";
  const id = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
  const path = `${me.id}/${id}.${ext}`;
  const up = await sb.storage.from("voice-notes").upload(path, blob, { contentType: mime });
  if (up.error) return toast(t("error") + up.error.message);
  const { data, error } = await sb.from("messages").insert({ receiver: to, audio_path: path, audio_secs: secs, ...(dmWith?.id === to ? window.ChatPlus?.sendExtra() || {} : {}) }).select().single();
  if (error) { sb.storage.from("voice-notes").remove([path]); return toast(t("error") + error.message); }
  if (dmWith?.id === to) appendDm(data);
  window.Push?.notify("dm", { target: to }); // 🔔
}

/* =====================================================================
   Feed: posts with text and/or a photo, likes
   ===================================================================== */
let feedKind = "all";
const likedSet = new Set(), feedCache = new Map();
const FEED_CACHE = "feed_cache_v1";
let feedFromCache = false;

/* full-screen vertical feed: one post per screen, swipe up for the next one */
let feedLast = null, feedLoading = false, feedDone = false;
let feedEnd = false, feedSrv = true;   // feedEnd = every post has been shown once · feedSrv = the server gives the posts in order (feed_next)
async function renderFeedTab() {
  const box = $("#tab-feed");
  box.innerHTML = `<div class="feed-top">
      ${window.PeopleSearch ? `<button type="button" class="srch" id="feed-search" aria-label="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>` : ""}
      <button type="button" class="plus" id="feed-new" aria-label="post">＋</button>
    </div>
    <div id="feed-list"><section class="reel reel-empty">…</section></div>`;
  box.querySelectorAll(".feed-top [data-k]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.k === "live") return startLives();
    feedKind = b.dataset.k; box.scrollTop = 0; renderFeedTab();
  }));
  $("#feed-new").addEventListener("click", openCompose);
  $("#feed-search")?.addEventListener("click", () => window.PeopleSearch.open()); // 🔍 find someone by name or ID
  feedLast = null; feedDone = false; feedEnd = false; feedLoading = false; feedFromCache = false;
  box.onscroll = () => { if (box.scrollTop + box.clientHeight * 7 > box.scrollHeight) loadMoreFeed(); };   // (early: the last post on the page is never reached)
  // ⚡ posts saved last time that I have NOT seen yet show at once; the fresh posts come in behind them
  if (feedKind === "all") {
    try {
      const o = JSON.parse(localStorage.getItem(FEED_CACHE) || "null"), seen = feedSeen();
      // kept for a week; if I have already seen them all, they still show (never an empty screen while the internet answers)
      const kept = o && Date.now() - o.at < 7 * 864e5 && Array.isArray(o.posts) ? o.posts.filter((p) => !blocked.has(p.user_id)) : [];
      const news = kept.filter((p) => !seen[p.id]), posts = news.length ? news : kept;
      if (posts.length) {
        (o.profiles || []).forEach((p) => { if (p && !profileCache.has(p.id)) profileCache.set(p.id, p); });
        (o.liked || []).forEach((id) => likedSet.add(id));
        posts.forEach((p) => feedCache.set(p.id, p));
        const list = $("#feed-list"), tmp = document.createElement("div");
        tmp.innerHTML = posts.map(reelHtml).join("");
        usePics(tmp);
        wireReels(tmp);
        tmp.querySelectorAll(".reel[data-post]").forEach((el) => seenObserver().observe(el));
        list.innerHTML = ""; [...tmp.children].forEach((el) => list.appendChild(el));
        feedFromCache = true;
      }
    } catch {}
  }
  await loadMoreFeed(true);
}
/* ⚡ like TikTok: posts I have NOT seen yet are kept ready on the phone (with their pictures) for the next opening */
let stockT = 0;
function stockSoon() { clearTimeout(stockT); stockT = setTimeout(saveFeedStock, 2500); }
function saveFeedStock() {
  clearTimeout(stockT);
  if (feedKind !== "all" || !me) return;
  try {
    const seen = { ...feedSeen(), ...seenAdd };
    const all = [...new Set(feedEls().map((el) => el.dataset.post))].map((id) => feedCache.get(Number(id))).filter(Boolean);
    if (!all.length) return;
    const top = [...all.filter((p) => !seen[p.id]), ...all.filter((p) => seen[p.id]).reverse()].slice(0, 10);
    const people = [...new Set(top.map((p) => p.user_id))].map((id) => profileCache.get(id)).filter(Boolean);
    localStorage.setItem(FEED_CACHE, JSON.stringify({ at: Date.now(), posts: top, profiles: people, liked: top.filter((p) => likedSet.has(p.id)).map((p) => p.id) }));
    // the pictures of the first three, so they are on the phone too
    const pics = [];
    for (const p of top.slice(0, 3)) pics.push(safeVideo(p.video_url) ? posterOf(p.video_url) : safeAvatar(p.image_url), safeAvatar(profileCache.get(p.user_id)?.avatar_url));
    nextPicsSave([...new Set(pics.filter(Boolean))]).catch(() => {});
  } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.hidden) saveFeedStock(); });
// The website and the Android app keep pictures with sw.js. The iPhone app has no service worker, so it keeps these few itself.
const NEXT_BOX = "lt-next-v1", nextPics = new Map(), picsAsked = new Set();
const ownPicBox = () => !("serviceWorker" in navigator) && typeof caches !== "undefined";
async function nextPicsSave(urls) {
  if (!ownPicBox()) { urls.forEach((u) => { if (!picsAsked.has(u)) { picsAsked.add(u); new Image().src = u; } }); return; }
  const box = await caches.open(NEXT_BOX), have = new Set((await box.keys()).map((r) => r.url));
  for (const u of urls) if (!have.has(u)) { try { const r = await fetch(u); if (r.ok && r.status === 200) await box.put(u, r); } catch {} }
  for (const u of have) if (!urls.includes(u)) await box.delete(u);
}
// read them before the first page is drawn (a few milliseconds; never waits longer than 0.25 s)
function nextPicsLoad() {
  if (!ownPicBox()) return Promise.resolve();
  const read = (async () => {
    const box = await caches.open(NEXT_BOX);
    await Promise.all((await box.keys()).map(async (k) => { const b = await (await box.match(k)).blob(); if (b.size) nextPics.set(k.url, URL.createObjectURL(b)); }));
  })().catch(() => {});
  return Promise.race([read, new Promise((r) => setTimeout(r, 250))]);
}
function usePics(root) {
  if (!nextPics.size) return;
  root.querySelectorAll("img").forEach((im) => {
    const from = im.getAttribute("src"), mine = nextPics.get(from); if (!mine) return;
    im.addEventListener("error", () => { im.src = from; }, { once: true });
    im.removeAttribute("loading"); im.src = mine;
  });
  root.querySelectorAll("video[poster]").forEach((v) => { const mine = nextPics.get(v.getAttribute("poster")); if (mine) v.poster = mine; });
}
// the saved posts are on screen and the server has answered: newest numbers, and a post deleted meanwhile goes away
async function freshenSaved(rows) {
  const els = [...document.querySelectorAll("#feed-list .reel[data-post]")], got = new Map(rows.map((p) => [String(p.id), p]));
  const ask = els.map((el) => el.dataset.post).filter((id) => !got.has(id)).map(Number);
  let gone = new Set();
  if (ask.length) {
    const { data, error } = await sb.from("posts").select("*").in("id", ask);
    if (!error && data) { data.forEach((p) => { got.set(String(p.id), p); feedCache.set(p.id, p); }); gone = new Set(ask.filter((id) => !got.has(String(id))).map(String)); }
  }
  for (const el of els) {
    const id = el.dataset.post, p = got.get(id);
    if (gone.has(id)) { el.remove(); continue; }
    if (!p) continue;
    const like = el.querySelector("[data-like]"), n = el.querySelector("[data-likes]"), vw = el.querySelector("[data-views]");
    if (like) { like.classList.toggle("on", likedSet.has(p.id)); like.innerHTML = likeBtnInner(p); }
    if (n) n.textContent = fmtNum(p.like_count); if (vw) vw.textContent = fmtNum(p.view_count);
  }
}
// 🔄 pull-to-refresh on the feed: the posts on screen stay until the fresh ones are ready, then they swap at once
// (no black / white screen in between)
async function refreshFeedQuiet() {
  const box = $("#tab-feed"), nap = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 40 && feedLoading; i++) await nap(100);   // (the next posts are on their way just now: first they, then the fresh ones)
  const old = $("#feed-list"), kind = feedKind;
  if (!box || !old || feedLoading) return;
  const here = feedEls()[Math.round(box.scrollTop / (box.clientHeight || 1))]?.dataset.post;   // the post on the screen now
  if (here) seenAdd[here] = Date.now();
  old.id = "feed-list-old";
  const fresh = document.createElement("div");
  fresh.id = "feed-list"; fresh.style.display = "none";
  old.after(fresh);
  const keep = { feedLast, feedDone, feedEnd };
  feedLast = null; feedDone = false; feedEnd = false; feedFromCache = false;
  try { await loadMoreFeed(true); } catch {}
  if (!fresh.isConnected) return;
  if (!fresh.querySelector(".reel[data-post]")) {   // nothing came (no internet…): keep what is there
    fresh.remove(); old.id = "feed-list"; feedLast = keep.feedLast; feedDone = keep.feedDone; feedEnd = keep.feedEnd; return;
  }
  // never the same post again at the top, and its picture is on the phone before it is shown (no black moment; waits 1.2 s at most)
  if (fresh.children.length > 1 && fresh.firstElementChild.dataset.post === here) fresh.appendChild(fresh.firstElementChild);
  const one = fresh.firstElementChild, pic = one.querySelector("img.reel-img")?.getAttribute("src") || one.querySelector("video[poster]")?.getAttribute("poster") || one.querySelector("img.pz-cov")?.getAttribute("src");
  if (pic) { const im = new Image(); im.src = pic; await Promise.race([im.decode().catch(() => {}), nap(1200)]); }
  if (!fresh.isConnected || kind !== feedKind) return;
  old.querySelectorAll("video").forEach((v) => { try { v.pause(); v.removeAttribute("src"); v.load(); } catch {} });
  old.remove();
  fresh.style.display = "";
  box.scrollTop = 0;
  feedSoon();
}
// 👀 posts I have looked at (kept on the phone for 3 days, at most 400) — they are shown lower next time
const FEED_SEEN = "feed_seen";
function feedSeen() {
  try { const o = JSON.parse(localStorage.getItem(FEED_SEEN) || "{}"), now = Date.now(); for (const k in o) if (now - o[k] > 3 * 864e5) delete o[k]; return o; } catch { return {}; }
}
let _seenObs = null, seenSaveT = 0, seenAdd = {};
function seenObserver() {
  if (_seenObs) return _seenObs;
  _seenObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting || en.intersectionRatio < 0.6) return;
    const id = en.target.dataset.post; if (!id) return;
    seenAdd[id] = Date.now(); _seenObs.unobserve(en.target);
    clearTimeout(seenSaveT); seenSaveT = setTimeout(() => {
      try { const o = { ...feedSeen(), ...seenAdd }; seenAdd = {}; const keys = Object.keys(o).sort((a, b) => o[b] - o[a]).slice(0, 400); const out = {}; keys.forEach((k) => (out[k] = o[k])); localStorage.setItem(FEED_SEEN, JSON.stringify(out)); } catch {}
      stockSoon();
    }, 1000);
  }), { threshold: [0.6] });
  return _seenObs;
}
let feedAgainT = 0;
/* 🖼️ a post's photo has a small copy too (avatars/<user>/ps-<id>.jpg, about 40 KB instead of 250 KB). On weak internet that one is
   shown; an older photo without a small copy shows the big one, as before. */
const smallPhoto = (u) => (/\/post-[A-Za-z0-9-]+\.jpg$/.test(u || "") ? u.replace(/\/post-([A-Za-z0-9-]+\.jpg)$/, "/ps-$1") : "");
function photoFor(u) {
  if (nextPics.has(u)) return u;   // the big one is on this phone already
  const s = smallPhoto(u), V = window.VideoLight;
  return s && V?.veryWeak() && !V.none(s) ? s : u;
}
document.addEventListener("error", (e) => {
  const im = e.target;
  if (!(im instanceof HTMLImageElement) || !im.dataset.big) return;
  const big = im.dataset.big, small = im.getAttribute("src"); delete im.dataset.big;
  window.VideoLight?.ask(small);   // really not there → remembered, not asked again
  im.src = big;
  const bg = im.closest(".reel")?.querySelector(".reel-bg");
  if (bg?.dataset.bg) bg.dataset.bg = big; else if (bg) bg.style.backgroundImage = `url("${big}")`;
}, true);
const feedEls = () => [...document.querySelectorAll("#feed-list .reel[data-post]")];
// each number once, where it was last (the one that passed longest ago is first)
const lastOnce = (ids) => [...new Set(ids.reverse())].reverse();
// what I have looked at in the last days + what is on the page: the server gives other posts first
function feedHave() {
  const seen = { ...feedSeen(), ...seenAdd };
  return lastOnce([...Object.keys(seen).sort((a, b) => seen[a] - seen[b]), ...feedEls().map((el) => el.dataset.post)]).slice(-500).map(Number);
}
// 🔁 no other post is left: from the beginning again, never one that has just passed
function feedAgain() {
  const ids = lastOnce(feedEls().map((el) => el.dataset.post));
  if (ids.length < 3) { feedDone = true; return []; }
  return ids.slice(0, Math.min(24, Math.max(1, Math.floor(ids.length * 0.7)))).sort(() => Math.random() - 0.5).map((id) => feedCache.get(Number(id))).filter(Boolean);
}
// ⏳ an answer that never comes (a line that died quietly) must not stop the feed at its last post: after a while it counts as an error
function inTime(job, ms) {
  let tm; const late = new Promise((r) => { tm = setTimeout(() => r({ error: { message: "slow" } }), ms); });
  return Promise.race([Promise.resolve(job).finally(() => clearTimeout(tm)), late]);
}
async function loadMoreFeed(first) {
  if (feedLoading || feedDone) return;
  feedLoading = true;
  const kind = feedKind;
  // 📶 weak internet: try again by itself while the feed is open (no need to close and open the app)
  const again = () => {
    const box = $("#feed-list"); clearTimeout(feedAgainT);
    feedAgainT = setTimeout(() => { if (kind === feedKind && $("#feed-list") === box && !document.hidden) loadMoreFeed(first).catch(() => {}); }, 4000);
  };
  try {
    // 🔥 posts are ordered by how active they are (likes, comments, views, freshness) — a new post does not jump to the top
    const BATCH = 45;
    let ans = null, ready = false;   // ready = they come in their order already
    if (kind === "all" && feedSrv) {
      ans = await inTime(sb.rpc("feed_next", { p_have: feedHave(), p_limit: 24 }), 15e3); ready = true;
      if (ans.error && /PGRST202|42883/.test(ans.error.code || "")) { feedSrv = false; ans = null; ready = false; }
    }
    if (!ans && feedEnd) { ans = { data: feedAgain() }; ready = true; if (!ans.data.length) return; }
    if (!ans) {
      let q = sb.from("posts").select("*").order("created_at", { ascending: false }).limit(BATCH);
      if (feedLast) q = q.lt("created_at", feedLast);
      if (kind === "following") {
        const ids = [...following];
        if (!ids.length) { $("#feed-list").innerHTML = `<section class="reel reel-empty"><div><div style="font-size:3rem">👥</div>${esc(t("noFollowingPosts"))}</div></section>`; feedDone = true; return; }
        q = q.in("user_id", ids.slice(0, 200));
      }
      ans = await inTime(q, 15e3);
    }
    const { data, error } = ans;
    if (kind !== feedKind || !$("#feed-list")) return;
    if (error) {
      if (first && !feedFromCache) $("#feed-list").innerHTML = `<section class="reel reel-empty">${esc(t("loadFail"))}</section>`;
      return again();
    }
    const hot = (p) => {
      const hrs = Math.max(0, (Date.now() - new Date(p.created_at).getTime()) / 36e5);
      const act = 1 + (p.like_count || 0) * 2 + (p.comment_count || 0) * 4 + (p.view_count || 0) * 0.05 + (p.repost_count || 0) * 3;
      return act / Math.pow(hrs + 2, 1.2);
    };
    // 🔀 every refresh is different: posts you already saw go far down, and a little luck mixes the rest
    const seen = feedSeen();
    const score = (p) => hot(p) * (seen[p.id] ? 0.12 : 1) * (0.55 + Math.random() * 0.9);
    let posts = (data || []).filter((p) => !blocked.has(p.user_id));
    if (ready && !first && posts.length < 3) { feedDone = true; return; }   // (one or two posts in the whole app: not again and again)
    if ((await inTime(hydratePosts(posts), 15e3))?.error) return again();
    if (!ready) {
      posts = posts.map((p) => [score(p), p]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
      if ((data || []).length < BATCH) feedEnd = true;
      if (data && data.length) feedLast = data[data.length - 1].created_at;
    }
    if (kind !== feedKind || !$("#feed-list")) return;
    if (first && !feedFromCache) $("#feed-list").innerHTML = "";
    else {
      // posts are already on screen (saved ones, or earlier pages): add only those that are not shown yet
      if (first && data?.length) freshenSaved(data).catch(() => {});
      if (!ready) {
        const shown = new Set(feedEls().map((el) => el.dataset.post));
        for (let i = posts.length - 1; i >= 0; i--) if (shown.has(String(posts[i].id))) posts.splice(i, 1);
      }
    }
    if (first && !posts.length && !feedFromCache) {
      $("#feed-list").innerHTML = `<section class="reel reel-empty"><div><div style="font-size:3rem">📝</div>${esc(t("noPosts"))}<br><br>
        <button type="button" class="btn" id="feed-first">＋ ${esc(t("newPost"))}</button></div></section>`;
      $("#feed-first")?.addEventListener("click", openCompose);
      return;
    }
    const tmp = document.createElement("div"), list = $("#feed-list"), top = first && !feedFromCache;
    tmp.innerHTML = posts.map((p, i) => reelHtml(p, top ? i : 9)).join("");   // (further down: loaded when it comes near)
    wireReels(tmp);
    tmp.querySelectorAll(".reel[data-post]").forEach((el) => seenObserver().observe(el));
    // 📐 never under a moving page: on the iPhone, posts added in the middle of a swipe make it jump
    if (!top) { await feedRest(); if (kind !== feedKind || !list.isConnected) return; }
    // ⚡ saved posts from last time are on the page: the one I look at and the next one stay, then the fresh ones, then the other saved ones
    const old = ready && first && !top ? feedEls() : [], at = Math.round($("#tab-feed").scrollTop / (old[0]?.offsetHeight || 1));
    [...tmp.children, ...old.slice(at + 2)].forEach((el) => list.appendChild(el));
    stockSoon();   // 💾 keep the next posts (+ their people) for the next opening
  } finally { feedLoading = false; }
}
const VIDEO_PREFIX = CONFIG.SUPABASE_URL + "/storage/v1/object/public/videos/";
const safeVideo = (u) => (typeof u === "string" && u.startsWith(VIDEO_PREFIX) && u.length < 500 && SAFE_URL_CHARS.test(u) && !u.includes("..") ? u : "");
// ⚡ a small still picture of each video (made when it is posted), so lists show a ~30 KB picture instead of loading the video
const posterOf = (vid) => {
  const m = vid ? vid.slice(VIDEO_PREFIX.length).match(/^([0-9a-f-]{36})\/v-([A-Za-z0-9-]{6,64})\.(mp4|mov|webm)$/i) : null;
  return m ? AVATAR_PREFIX + m[1] + "/vp-" + m[2] + ".jpg" : "";
};
// a video tile: the still picture; older videos without one fall back to the video itself
function vidThumb(vid, at) {
  const p = posterOf(vid), src = esc(vid) + "#t=" + at;
  return p ? `<img src="${esc(p)}" alt="" loading="lazy" decoding="async" data-vfall="${src}">`
    : `<video src="${src}" poster="${BLANK}" muted playsinline preload="metadata"></video>`;
}
/* 🖼️ an old video without a still picture: this phone takes one out of the video itself (and when the video is mine, it is kept for
   everybody, so this happens only once). Never an empty <video> in a list: the Android app shows a grey "play" sign in it. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", madeStills = new Map();
let stillQueue = Promise.resolve();
function makeStill(vid, at) {   // → its address, "" when it can't be made now
  const kept = !madeStills.has(vid) && keptStills().find((x) => x[0] === vid)?.[1];
  if (kept && /^data:image\/jpeg;/.test(kept)) madeStills.set(vid, Promise.resolve(kept));
  if (!madeStills.has(vid)) {
    const one = stillQueue.then(async () => {
      const light = window.VideoLight?.lightOf(vid), b = await videoPoster(light && await VideoLight.ask(light) ? light : vid, at);
      if (!b) { madeStills.delete(vid); return ""; }
      const p = posterOf(vid); if (me && p.startsWith(`${AVATAR_PREFIX}${me.id}/`)) sb.storage.from("avatars").upload(p.slice(AVATAR_PREFIX.length), b, { contentType: "image/jpeg", cacheControl: "604800" }).catch(() => {});
      const u = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(""); r.readAsDataURL(b); });
      if (u && u.length < 90000) try { localStorage.setItem(STILLS, JSON.stringify([...keptStills().filter((x) => x[0] !== vid), [vid, u]].slice(-8))); } catch {}   // next time it is there at once
      return u;
    }).catch(() => "");
    madeStills.set(vid, one); stillQueue = one;
  }
  return madeStills.get(vid);
}
const STILLS = "lt_stills", keptStills = () => { try { const l = JSON.parse(localStorage.getItem(STILLS) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
document.addEventListener("error", (e) => {
  const im = e.target;
  if (!(im instanceof HTMLImageElement) || !im.dataset.vfall) return;
  const [vid, at] = im.dataset.vfall.split("#t="); delete im.dataset.vfall;
  im.src = BLANK; im.style.background = "linear-gradient(145deg,#4a3517,#1b1209)";   // (dark gold until the picture is there)
  const wait = im.animate?.([{ opacity: .6 }, { opacity: 1 }], { duration: 700, iterations: Infinity, direction: "alternate" });
  makeStill(vid, (Number(at) || 0.5) - 0.5).then((u) => { wait?.cancel(); if (u) im.src = u; });
}, true);
// take one picture out of a video: a file of this phone, or (a text) the address of one of our videos. Gives null if the phone can't
function videoPoster(file, at) {
  return new Promise((res) => {
    const net = typeof file === "string", v = document.createElement("video"), u = net ? file : URL.createObjectURL(file); let done = false;
    const end = (b) => { if (done) return; done = true; try { v.pause(); v.removeAttribute("src"); v.load(); } catch {} if (!net) URL.revokeObjectURL(u); res(b); };
    if (net) v.crossOrigin = "anonymous";
    setTimeout(() => end(null), net ? 20000 : 8000);
    v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto";
    v.onloadeddata = () => { try { v.pause(); v.currentTime = Math.min((Number(at) || 0) + 0.5, Math.max(0, (v.duration || 1) - 0.1)); } catch { end(null); } };
    v.onseeked = () => {
      try {
        const k = Math.min(1, 540 / Math.max(v.videoWidth || 1, v.videoHeight || 1)), c = document.createElement("canvas");
        c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
        if (!c.width || !c.height) return end(null);
        c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
        c.toBlob((b) => end(b), "image/jpeg", 0.72);
      } catch { end(null); }
    };
    v.onerror = () => end(null);
    v.src = u; v.play?.().catch(() => {});
  });
}
// 🔊 feed videos always play with sound (no sound button). Phones allow sound only after the person has touched the app once,
// so until then a video may start silent, and the first touch anywhere turns its sound on.
let feedMuted = false, soundAllowed = false;
function allowSound() {
  if (soundAllowed) return; soundAllowed = true;
  document.querySelectorAll("video.reel-video").forEach((v) => { if (!v.paused && v.muted && !v.dataset.nosound) { v.muted = false; v.play().catch(() => { v.muted = true; }); } });
}
["pointerdown", "touchend", "keydown"].forEach((ev) => document.addEventListener(ev, allowSound, { capture: true, passive: true }));
// play with sound if the phone lets us, otherwise silent (sound comes at the first touch)
function playReel(v) {
  if (v._held) return Promise.resolve();   // ⏸️ the person stopped it with a tap: nothing but another tap starts it again
  if (v.closest("#tab-feed") && !feedOnTop()) { v.pause(); return Promise.resolve(); }   // 🔇 another page is over the feed
  if (v.dataset.fsrc) { v.src = v.dataset.fsrc; delete v.dataset.fsrc; }   // its memory was given back while it was far away
  v.muted = !!v.dataset.nosound;
  // silent only when the phone refuses sound — not when the video was just paused or changed to its other copy
  return v.play().catch((e) => {
    if (e?.name !== "NotAllowedError" || v._held) return; v.muted = true;
    // (a phone that saves its battery may refuse even a silent video: then the ▶ sign says that it waits for a tap)
    v.play().catch((x) => { if (x?.name !== "NotAllowedError" || !v.paused) return; v._no = true; const s = v.closest(".reel")?.querySelector(".reel-paused"); if (s) s.hidden = false; });
  });
}
/* ⏸️ a video stopped with a tap (the ▶ sign and the line to go back and forward are seen), or going on again */
function holdReel(v, on) {
  const el = v.closest(".reel"), sign = el?.querySelector(".reel-paused");
  v._held = on; if (on) { v._go = false; v.pause(); }
  if (sign) sign.hidden = !on;
  if (on) seekLine(el, v); else el?.querySelector(".rl-seek")?.classList.remove("on");
}
const onScreen = (el) => { const r = el.getBoundingClientRect(), mid = innerHeight / 2; return r.height > 0 && r.top <= mid && r.bottom >= mid; };
// 🔇 never a sound from a video that was stopped, or from one that is not the post on the screen
function hushStray(v) { const el = v.closest?.(".reel[data-post]"); if (el && !v.paused && (v._held || !onScreen(el))) v.pause(); }
document.addEventListener("playing", (e) => {
  const v = e.target; if (!v.classList?.contains("reel-video")) return; hushStray(v);
  if (v._no && !v.paused) { v._no = false; const s = v.closest(".reel")?.querySelector(".reel-paused"); if (s) s.hidden = true; }
}, true);
/* ⏪ going back and forward in a video: a finger moved sideways on it, or the line that is there while it is stopped.
   While a video plays there is no line (the owner's choice, v195). */
const reelSpan = (v) => { const d = v.duration; if (!(d > 0) || !Number.isFinite(d)) return null; const [a, b] = v._cut || [0, 0]; return b > a ? [a, Math.min(b, d)] : [0, d]; };
function seekLine(el, v) {
  let s = el.querySelector(".rl-seek");
  if (!s) { s = document.createElement("div"); s.className = "rl-seek"; s.dir = "ltr"; s.innerHTML = `<b></b><div class="rl-bar"><i><u></u></i></div>`; el.appendChild(s); }
  const sp = reelSpan(v);
  s.classList.toggle("on", !!sp);
  if (sp) seekPaint(s, v.currentTime, sp);
}
const clockOf = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
function seekPaint(s, at, [a, b]) {
  s.querySelector("i").style.width = Math.max(0, Math.min(100, ((at - a) / (b - a)) * 100)) + "%";
  s.querySelector("b").textContent = `${clockOf(Math.max(0, at - a))} / ${clockOf(b - a)}`;
}
let scrub = null;
const scrubTo = (S, last) => {   // (not at every tiny move: the phone has to find the picture each time)
  const now = Date.now(); if (!last && (now - S.sent < 110 || S.v.seeking)) return;
  S.sent = now;
  const go = () => { try { S.v.currentTime = S.at; } catch {} };
  if (S.v.readyState) go(); else if (last) S.v.addEventListener("loadedmetadata", go, { once: true });
};
document.addEventListener("pointerdown", (e) => {
  if (scrub || !e.isPrimary || e.button > 0) return;
  const el = e.target.closest?.(".reel[data-post]"), v = el?.querySelector("video.reel-video"), line = e.target.closest?.(".rl-seek.on"); if (!v) return;
  if (!line && (e.target.closest("button, a, .reel-rail, .cap.open") || e.clientX < 22 || e.clientX > innerWidth - 22)) return;   // (the edge is the phone's own "back")
  scrub = { el, v, id: e.pointerId, x: e.clientX, y: e.clientY, line: !!line, on: false, sent: 0 };
  if (line) scrubStart(e);
}, { capture: true, passive: true });
function scrubStart(e) {
  const S = scrub, sp = reelSpan(S.v); if (!sp) return void (scrub = null);
  S.on = true; S.sp = sp; S.from = S.at = S.v.currentTime; S.x = e.clientX; S.was = !S.v.paused; S.v.pause();
  seekLine(S.el, S.v); S.s = S.el.querySelector(".rl-seek"); S.el.classList.add("rl-on"); clearTimeout(S.el._rl);
  if (S.line) scrubMove(e);
}
function scrubMove(e) {
  const S = scrub, [a, b] = S.sp, len = b - a;
  if (S.line) { const r = S.s.querySelector(".rl-bar").getBoundingClientRect(); S.at = a + ((e.clientX - r.left) / r.width) * len; }
  else S.at = S.from + ((e.clientX - S.x) / (innerWidth * .8)) * Math.min(len, 90);
  S.at = Math.max(a, Math.min(b - .2, S.at));
  seekPaint(S.s, S.at, S.sp); scrubTo(S);
}
document.addEventListener("pointermove", (e) => {
  const S = scrub; if (!S || e.pointerId !== S.id) return;
  if (!S.on) {
    const dx = Math.abs(e.clientX - S.x), dy = Math.abs(e.clientY - S.y);
    if (dy > 12 && dy > dx) return void (scrub = null);   // up or down: the next post
    if (dx < 14 || dx < dy * 1.5) return;
    scrubStart(e); return;
  }
  scrubMove(e);
}, { capture: true, passive: true });
for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, (e) => {
  const S = scrub; if (!S || e.pointerId !== S.id) return;
  scrub = null; if (!S.on) return;
  scrubTo(S, true); S.el._rlAt = Date.now(); S.el.classList.remove("rl-on");
  if (!S.el.isConnected || !onScreen(S.el)) return;
  if (ev === "pointercancel" && !S.was) return;   // (it was stopped, and stays so)
  S.v._held = false; const sign = S.el.querySelector(".reel-paused"); if (sign) sign.hidden = true;
  S.el._rl = setTimeout(() => { if (!S.v._held) S.s.classList.remove("on"); }, 900);
  playReel(S.v);
}, { capture: true, passive: true });
const viewedSet = new Set();
const fmtNum = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n || 0));
function reelHtml(post, i) {
  const u = profileCache.get(post.user_id) || { name: t("guest") };
  const vid = safeVideo(post.video_url);
  const big = !vid && post.image_url && safeAvatar(post.image_url) ? post.image_url : "", img = big && photoFor(big);
  const canFollow = post.user_id !== me.id && !following.has(post.user_id);
  // ⚡ only the first 3 posts load their picture/video at once; the rest load when they come close to the screen
  const lazy = Number.isInteger(i) && i >= 3;
  return `<section class="reel ${img || vid ? "" : "tg" + (post.id % 6)}" data-post="${post.id}">
    ${vid ? `<video class="reel-video" src="${esc(vid)}"${posterOf(vid) ? ` poster="${esc(posterOf(vid))}"` : ""} playsinline loop muted preload="${slowNet || i ? "none" : "metadata"}" data-rv="${post.id}"></video><div class="reel-paused" hidden>▶</div>`
      : img ? `<div class="reel-bg" ${lazy ? `data-bg="${esc(img)}"` : `style="background-image:url('${esc(img)}')"`}></div><img class="reel-img" src="${esc(img)}"${img !== big ? ` data-big="${esc(big)}"` : ""} alt="" loading="lazy">`
      : `<div class="reel-text" dir="auto">${esc(post.body || "")}</div>`}
    <div class="reel-shade"></div>
    <div class="reel-rail">
      <div class="rail-av" data-person="${esc(post.user_id)}">${avHtml(u.name, u.avatar_url, "sm")}
        ${canFollow ? `<button type="button" class="plus" data-rfollow="${esc(post.user_id)}" aria-label="follow">+</button>` : ""}</div>
      <button type="button" class="rail-btn ${likedSet.has(post.id) ? "on" : ""}" data-like="${post.id}">${likeBtnInner(post)}</button>
      <button type="button" class="rail-btn" data-cm="${post.id}"><span>💬</span><span>${post.comment_count || 0}</span></button>
      <button type="button" class="rail-btn" data-pshare="${post.id}"><span>↪️</span><span>${esc(t("share"))}</span></button>
      <button type="button" class="rail-btn" data-pmore="${post.id}"><span>⋯</span><span></span></button>
    </div>
    <div class="reel-info">
      <div class="nm" data-person="${esc(post.user_id)}" dir="auto">@${esc(u.name)} ${flag(u.country)} ${lvHtml(u)}</div>
      <div class="tm">${esc(shortTime(post.created_at))}<span class="reel-stats">${vid || window.FeedPlus ? `<span>👁 <span data-views="${post.id}">${fmtNum(post.view_count)}</span></span>` : ""}<span>❤️ <span data-likes="${post.id}">${fmtNum(post.like_count)}</span></span></span></div>
      ${(img || vid) && post.body ? `<div class="cap" dir="auto">${esc(post.body)}</div>` : ""}
    </div>
  </section>`;
}
function wireReels(root) {
  root.querySelectorAll("[data-like]").forEach((b) => b.addEventListener("click", () => toggleLike(Number(b.dataset.like))));
  root.querySelectorAll("[data-cm]").forEach((b) => b.addEventListener("click", () => openComments(Number(b.dataset.cm))));
  root.querySelectorAll("[data-pmore]").forEach((b) => b.addEventListener("click", () => postMenu(Number(b.dataset.pmore))));
  root.querySelectorAll("[data-pshare]").forEach((b) => b.addEventListener("click", () => sharePost(Number(b.dataset.pshare))));
  root.querySelectorAll("[data-rfollow]").forEach((b) => b.addEventListener("click", async (e) => {
    e.stopPropagation(); b.remove();
    const id = b.dataset.rfollow;
    await toggleFollow(id);
    document.querySelectorAll(`[data-rfollow="${CSS.escape(id)}"]`).forEach((x) => x.remove());
  }));
  root.querySelectorAll(".reel [data-person]").forEach((el) => el.addEventListener("click", (e) => { if (!e.target.closest("[data-rfollow]")) openProfile(el.dataset.person); }));
  // double-tap anywhere to like; a single tap on a video pauses / plays it (with sound)
  root.querySelectorAll(".reel[data-post]").forEach((el) => {
    let last = 0, timer = null;
    el.addEventListener("click", (e) => {
      if (e.target.closest("button, .reel-rail, .reel-info, .rl-seek.on")) return;
      const now = Date.now();
      if (now - (el._rlAt || 0) < 400) return;   // (the end of a move back or forward)
      if (now - last < 290) { last = 0; clearTimeout(timer); likeWithHeart(Number(el.dataset.post), el); return; }
      last = now;
      const v = el.querySelector("video.reel-video");
      timer = setTimeout(() => {
        if (!el.isConnected || !onScreen(el)) return;   // a tap and then quickly the next post: this one is gone, it must not start behind the page
        if (!v) return void el._quiet?.();              // (a photo with music: post-studio.js)
        if (v.paused) { holdReel(v, false); playReel(v); } else holdReel(v, true);
      }, 300);
    });
  });
  window.VideoLight?.wire(root);       // 🎬 weak internet → the light copy of the video, good internet → the original
  root.querySelectorAll("video.reel-video").forEach((v) => { reelObserver().observe(v); farObserver().observe(v); });
  root.querySelectorAll(".reel[data-post]").forEach((el) => { if (el.querySelector(".reel-bg[data-bg], video.reel-video[preload='none']")) nearObserver().observe(el); });
  window.PostEditor?.decorate(root);   // ✂️ texts on the post + play only the trimmed part
  // 🖼️ the still picture is behind the video too: the iPhone takes the poster away a moment before the first picture of the video is
  // there (also when the video changes to its copy that was got ready), and that moment was black
  root.querySelectorAll("video.reel-video[poster]").forEach((v) => { v.style.backgroundImage = `url("${v.getAttribute("poster")}")`; });
  window.FeedPlus?.wire(root);         // 🔖 save · 🔁 repost · 👁 views on photo/text posts
}
/* ⚡ a post's picture / video starts loading only when it is about 1–2 screens away (was: all 45 at once) */
let _nearObs = null;
// only on good internet do the next videos load a little at the same time; otherwise the one on the screen has the internet for itself,
// and the next ones come whole, one after the other, when it has enough (video-light.js ahead)
const easyNet = () => !slowNet && !window.VideoLight?.modest?.();
function nearObserver() {
  if (_nearObs) return _nearObs;
  _nearObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const r = en.target; _nearObs.unobserve(r);
    const bg = r.querySelector(".reel-bg[data-bg]");
    if (bg) { bg.style.backgroundImage = `url("${bg.dataset.bg}")`; bg.removeAttribute("data-bg"); }
    const v = r.querySelector("video.reel-video[preload='none']");
    if (v && easyNet()) v.preload = "metadata";
    if (v) window.VideoLight?.near(v);   // 📶 weak internet: find out now which copy it has, before it is on screen
  }), { root: $("#tab-feed"), rootMargin: "150% 0px" });
  return _nearObs;
}
/* 🧹 a video more than 5 screens away gives its memory back (its picture stays) and is loaded again when it comes near,
   so scrolling through hundreds or thousands of posts doesn't fill the phone */
let _farObs = null;
const farOff = new Set();
function farObserver() {
  if (_farObs) return _farObs;
  _farObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    const v = en.target;
    if (en.isIntersecting) { farOff.delete(v); if (v.dataset.fsrc) { v.src = v.dataset.fsrc; delete v.dataset.fsrc; } return; }
    // nothing loaded yet, or the whole feed is just hidden (another section is open): nothing to give back
    if (!v.getAttribute("src") || v.readyState === 0 || !en.boundingClientRect.height || $("#tab-feed").hidden || $("#screen-main").hidden) return;
    farOff.add(v);   // given back when the page stands still (feedTick): closing a video in the middle of a swipe makes a phone stumble
  }), { root: $("#tab-feed"), rootMargin: window.VideoLight?.poor ? "220% 0px" : "500% 0px" });   // (a weak phone can hold only a few videos open)
  return _farObs;
}
function farRelease() {
  for (const v of farOff) {
    farOff.delete(v);
    const src = v.getAttribute("src"); if (!v.isConnected || !src || v.readyState === 0) continue;
    v.dataset.fsrc = src; v.pause(); v.removeAttribute("src"); v.load();
  }
}
/* play the video that is on screen, pause the others; count a view after 1.5 s of watching */
let _reelObs = null;
function reelObserver() {
  if (_reelObs) return _reelObs;
  _reelObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    const v = en.target;
    if (en.isIntersecting && en.intersectionRatio >= 0.6) {
      playReel(v);
      clearTimeout(v._vt);
      v._vt = setTimeout(() => { if (!v.paused) registerView(Number(v.dataset.rv)); }, 1500);
    } else { reelLeft(v, en.intersectionRatio); clearTimeout(v._vt); }
  }), { root: $("#tab-feed"), threshold: [0, 0.05, 0.6] });
  return _reelObs;
}
// the post goes off the screen: quiet. Quite gone: a video that was stopped with a tap plays again when somebody comes back to it
function reelLeft(v, seen) { v.pause(); if (seen < 0.05 && v._held && v.closest("#tab-feed, #post-viewer")?.clientHeight) holdReel(v, false); }
function pauseReels() { document.querySelectorAll("#tab-feed video").forEach((v) => v.pause()); }
/* 🔇 pages that open OVER the feed (📞 call, 🛒 shop, 🎧 support, a story, the post viewer, the editor …): the feed's video and its
   sound stop the moment one opens, and go on when it closes (not a video the person paused with a tap) */
const OVER_FEED = "body > :is(#rcall, #lt-shop, #lt-sup, #post-viewer, #st-view, #st-make, #pe, #pz, #vf-shop, #pp-crop)";
const feedOnTop = () => !document.hidden && currentTab === "feed" && !$("#screen-main").hidden && !$("#tab-feed").hidden && !document.querySelector(OVER_FEED);
function resumeReel() {
  if (!feedOnTop()) return;
  const mid = innerHeight / 2;
  for (const v of document.querySelectorAll("#tab-feed video.reel-video")) {
    const r = v.getBoundingClientRect();
    if (!r.height || r.top > mid || r.bottom < mid) continue;
    if (v.paused) playReel(v);   // (not one that was stopped with a tap, see playReel)
    return;
  }
}
let feedWasOn = true;
function feedSoundCheck() {
  const on = !document.hidden && !document.querySelector(OVER_FEED);
  if (on === feedWasOn) return;
  feedWasOn = on;
  if (on) resumeReel(); else pauseReels();
}
new MutationObserver(feedSoundCheck).observe(document.body, { childList: true });
document.addEventListener("visibilitychange", feedSoundCheck);
async function registerView(id) {
  if (id) window.FeedPlus?.warmComments?.(id);   // 💬 looked at for a moment: its comments are got ready
  if (!id || viewedSet.has(id)) return;
  viewedSet.add(id);
  const { error } = await sb.from("post_views").insert({ post_id: id });
  if (error) return; // already counted before (same person)
  const p = feedCache.get(id);
  if (p) {
    p.view_count = (p.view_count || 0) + 1;
    document.querySelectorAll(`[data-views="${id}"]`).forEach((s) => (s.textContent = fmtNum(p.view_count)));
  }
}
/* ⏱️ once a second: the post on the screen. The next videos and pictures are got ready (video-light.js), and a post somebody
   really stays on (most of a video, or long enough to read it) is told to the server, a few together */
const stayFor = new Map(); let stayAsk = [], staySrv = true, stayT = 0;
function sendStays() {
  clearTimeout(stayT); stayT = 0;
  if (!stayAsk.length || !staySrv || !sb || !me) return;
  sb.rpc("feed_stayed", { p_ids: stayAsk.splice(0, 40) }).then(({ error }) => { if (error && /PGRST202|42883/.test(error.code || "")) staySrv = false; }, () => {});
}
/* 📐 is the page moving (a swipe, or a finger on it)? New posts, and changes of a video, wait until it stands still */
let feedMovedAt = 0, feedFinger = 0;
const feedMoving = () => Date.now() - feedMovedAt < 220 || Date.now() - feedFinger < 2500;
async function feedRest() { for (let i = 0; i < 30 && feedMoving(); i++) await new Promise((r) => setTimeout(r, 90)); }
document.addEventListener("touchstart", (e) => { if (e.target.closest?.("#tab-feed, #post-viewer")) feedFinger = Date.now(); }, { capture: true, passive: true });
for (const ev of ["touchend", "touchcancel"]) document.addEventListener(ev, (e) => { if (!e.touches.length) feedFinger = 0; }, { capture: true, passive: true });
/* ⏭️ the moment the next post is more than half on the screen, the pictures of the four after it are asked for and made ready to be
   drawn (before: once a second, so somebody quick was always ahead of them) */
let feedIn = null, feedIdx = -1, feedFrame = 0, feedNear = new Set();
const feedBox = () => (document.hidden ? null : document.querySelector("#post-viewer .pv-list") || (feedOnTop() ? $("#tab-feed") : null));
function feedSoon() {
  if (feedFrame) return;
  feedFrame = requestAnimationFrame(() => {
    feedFrame = 0;
    const box = feedBox(); if (!box?.clientHeight) return;
    const i = Math.round(box.scrollTop / box.clientHeight), first = box.querySelector(".reel[data-post]");
    if (first && (feedIn !== first || feedIdx !== i)) { feedIn = first; feedIdx = i; feedReady([...box.querySelectorAll(".reel[data-post]")], i); }
  });
}
document.addEventListener("scroll", (e) => { const b = e.target; if (b.id === "tab-feed" || b.classList?.contains("pv-list")) { feedMovedAt = Date.now(); feedSoon(); } }, { capture: true, passive: true });
function feedReady(els, i) {
  const now = new Set(els.slice(Math.max(0, i - 2), i + 4));   // (drawn before they come, see .reel.nr in theme.css)
  for (const x of feedNear) if (!now.has(x)) x.classList.remove("nr");
  for (const x of now) x.classList.add("nr");
  feedNear = now;
  for (let k = Math.max(0, i - 1); k <= i + 4 && k < els.length; k++) {
    const x = els[k], im = x.querySelector("img.reel-img"), bg = x.querySelector(".reel-bg[data-bg]"), pic = im || x.querySelector("img.pz-cov");
    if (pic?.loading === "lazy") pic.loading = "eager";
    if (bg) { bg.style.backgroundImage = `url("${bg.dataset.bg}")`; bg.removeAttribute("data-bg"); }
    if (k >= i && k <= i + 2 && pic?.decode && (pic._dec || 0) < 3) { const n = (pic._dec || 0) + 1; pic._dec = 9; pic.decode().catch(() => { pic._dec = n; }); }
    if (k >= i && k <= i + 1 && im && !im.complete) smallFirst(x, im);
    const v = k <= i + 2 && x.querySelector("video.reel-video[preload='none']");
    if (v && !v._nr) { v._nr = true; if (easyNet()) v.preload = "metadata"; window.VideoLight?.near(v); }
  }
}
// 🖼️ a photo that is still on its way: its small copy (about 40 KB) stands in its place until the real one is here
function smallFirst(x, im) {
  const s = im.dataset.big ? "" : smallPhoto(im.getAttribute("src"));
  if (!s || x._sm || window.VideoLight?.none(s)) return;
  x._sm = true;
  const p = new Image(), done = () => im.decode().catch(() => {}).then(() => p.remove());
  p.className = "reel-img lt-sm"; p.alt = "";
  p.onerror = () => { p.remove(); window.VideoLight?.ask(s); };   // (an older photo without a small copy: remembered, not asked again)
  p.src = s; im.after(p);
  im.addEventListener("load", done, { once: true });
  if (im.complete) done();
}
function feedTick() {
  const box = feedBox();
  const els = box?.clientHeight ? [...box.querySelectorAll(".reel[data-post]")] : [];
  document.querySelectorAll("video.reel-video").forEach(hushStray);
  if (!els.length) return void window.VideoLight?.ahead?.(null, 0);
  const i = Math.max(0, Math.min(els.length - 1, Math.round(box.scrollTop / (els[0].offsetHeight || 1)))), el = els[i];
  if (!feedMoving()) { window.VideoLight?.ahead?.(els, i); farRelease(); }
  feedReady(els, i);
  const id = Number(el.dataset.post), v = el.querySelector("video.reel-video"), p = feedCache.get(id), n = stayFor.get(id) || 0;
  // 🛟 the video on the screen stands still and nobody stopped it (the phone paused it, a start was lost while its file changed,
  // the line died): it goes on by itself. Not while something else is over it
  if (v && !feedMoving()) {
    if (!v.paused) window.VideoLight?.rescue?.(v);
    else if (!v._held && !v._no && !scrub && onScreen(el) && el.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) playReel(v);
  }
  if (n < 0 || !staySrv || p?.user_id === me?.id || (v && (v.paused || v.readyState < 3))) return;
  const need = v ? Math.min(15, Math.max(5, (v.duration || 15) * 0.8)) : Math.min(15, 5 + (p?.body || "").length / 25);
  if (n + 1 < need) return void stayFor.set(id, n + 1);
  stayFor.set(id, -1); stayAsk.push(id);
  if (stayAsk.length >= 6) sendStays(); else if (!stayT) stayT = setTimeout(sendStays, 20000);
}
setInterval(feedTick, 1000);
/* 📶 the feed first: while the feed is open, the internet is for its posts — and for notifications, messages and calls, which have
   their own open line. What the app gets ready by itself for the other sections waits: small answers until the feed has all it needs
   (the video on the screen and the next ones), big files until another section is open. */
const inFeed = () => !!me && currentTab === "feed" && !$("#screen-main").hidden && !document.querySelector(OVER_FEED) && !window.Shop?.isTab?.();
const feedHungry = () => inFeed() && (feedLoading || !!window.VideoLight?.hungry());
async function afterFeed(big) { do await new Promise((r) => setTimeout(r, 700)); while (big ? inFeed() : feedHungry()); }
// the service worker brings the big gift videos (website only): it is told when the internet is free, and when it must stop
let freeSince = 0, freeTold = null, freeAt = 0;
setInterval(() => {
  const c = navigator.serviceWorker?.controller; if (!c || !me) return;
  const now = Date.now(); if (inFeed() || lk || (typeof RC !== "undefined" && RC.room)) freeSince = 0; else freeSince = freeSince || now;   // (a live and a call need it too)
  const on = !!freeSince && now - freeSince > 5000;
  if (on === freeTold && !(on && now - freeAt > 4 * 60e3)) return;
  freeTold = on; freeAt = now; c.postMessage({ type: "free", on });
}, 1000);
document.addEventListener("visibilitychange", () => { if (document.hidden) sendStays(); });
/* ---- share a post: to friends inside the app (as a chat message) or to other apps ---- */
const SHARED_RE = /^\[post:(\d{1,12})\]$/;
const POST_LINK_RE = /(?:https?|capacitor):\/\/(?:(?:www\.)?learntogetherlive\.com|dubra0\.github\.io\/learn-together|localhost)\/(?:(?:index\.html)?\?(?:post=(\d{1,12})|p=([A-Za-z0-9]{8,16}))|p\/([A-Za-z0-9]{8,16}))(?![\w&=%-])/;   // a link to a post is shown as the post too
// which post: its number, or (from a link) its secret code. Both work in openPostById and fillSharedCard
function sharedPostId(body) { const m = SHARED_RE.exec(body || "") || POST_LINK_RE.exec(body || ""); return m ? Number(m[1]) || m[2] || m[3] || 0 : 0; }
const cachedPost = (k) => (typeof k === "number" ? feedCache.get(k) : [...feedCache.values()].find((p) => p.share_code === k));
const askPost = (k) => sb.from("posts").select("*").eq(typeof k === "number" ? "id" : "share_code", k).maybeSingle();
function sharedText(body) { return SHARED_RE.test(body || "") ? "" : String(body || "").replace(POST_LINK_RE, "").trim(); }   // what is written beside the link
// 🔒 the link has the post's secret code, never its number (update-89). A post the phone kept from before has no code yet: it is asked for once
async function postLink(id) {
  const post = feedCache.get(id);
  if (post && !post.share_code) { const { data } = await sb.from("posts").select("share_code").eq("id", id).maybeSingle(); if (data?.share_code) post.share_code = data.share_code; }
  return post?.share_code ? shareUrl("p", post.share_code) : siteUrl() + "?post=" + id;
}
async function sharePost(id) {
  const post = feedCache.get(id); if (!post) return;
  // everyone I follow; first the ones who follow me too (they can always get my message)
  const both = mutualFriends(), friends = [...both, ...[...following].filter((x) => !both.includes(x) && !blocked.has(x))].slice(0, 200);
  openSheet(`<h1>${esc(t("share"))}</h1>
    <div class="muted small">${esc(t("shareToFriends"))}</div>
    ${friends.length > 12 ? `<input class="chat-search" id="share-find" type="search" placeholder="${esc(t("searchChats"))}" aria-label="${esc(t("searchChats"))}" autocomplete="off" style="margin:8px 0 0">` : ""}
    <div class="share-friends" id="share-friends" style="max-height:44vh;overflow-y:auto">${friends.length ? "<div class='empty'>…</div>" : `<div class="muted small" style="grid-column:1/-1;padding:8px 0">${esc(t("shareNobody"))}</div>`}</div>
    <div id="sh-apps"></div>`);
  const apps = $("#sh-apps");
  // 📤 the phone's own apps, one row (share-apps.js). Only the link, no words beside it: then the other app shows the card alone (picture, "Learn Together Live · Sara")
  postLink(post.id).then((url) => window.ShareApps?.row(apps, "", url));
  if (!friends.length) return;
  await loadProfiles(friends);
  const box = $("#share-friends"); if (!box) return;
  box.innerHTML = friends.filter((fid) => profileCache.has(fid)).map((fid) => {
    const p = profileCache.get(fid);
    return `<button type="button" data-to="${esc(fid)}">${avHtml(p.name, p.avatar_url, "md")}<span class="fn" dir="auto">${esc(p.name)}</span></button>`;
  }).join("");
  $("#share-find")?.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    box.querySelectorAll("[data-to]").forEach((b) => { b.style.display = !q || b.querySelector(".fn").textContent.toLowerCase().includes(q) ? "" : "none"; });
  });
  box.querySelectorAll("[data-to]").forEach((b) => b.addEventListener("click", async () => {
    if (b.classList.contains("sent")) return;
    b.classList.add("sent");
    const { error } = await sb.from("messages").insert({ receiver: b.dataset.to, body: `[post:${post.id}]` });
    if (error) { b.classList.remove("sent"); return toast(/row-level|policy/i.test(error.message) ? t("mutualOnly") : t("error") + error.message); }
    toast(t("sentTo", { name: profileCache.get(b.dataset.to)?.name || "" }));
    window.Push?.notify("dm", { target: b.dataset.to }); // 🔔
  }));
}
// straight to the post, full screen like in the feed (its people and my ❤️ are usually here already: the card in the chat got them)
async function openPostById(id) {
  let post = cachedPost(id);
  if (!post || !profileCache.has(post.user_id)) {
    if (!post) {
      const { data, error } = await askPost(id);
      if (error) return toast(t("error") + error.message);   // (no internet is not "deleted")
      post = data;
    }
    if (post) await hydratePosts([post]);
  }
  if (!post || blocked.has(post.user_id)) return toast(t("postGone"));
  openPostViewer([post], 0);
}
// ⚡ a card that was seen before is there with the message; the post is only looked up again behind it
async function fillSharedCard(el, id) {
  const all = () => Keep.get("cards", 60) || {}, was = all()[id];
  const draw = (c) => {
    if (!c.name) { el.className = "dm-sh gone"; el.innerHTML = `<span class="cap">📌 ${esc(t("postGone"))}</span>`; return; }
    const vid = safeVideo(c.vid), img = !vid && c.img && safeAvatar(c.img), poster = vid && posterOf(vid);
    el.className = "dm-sh" + (vid || img ? "" : " words");
    el.innerHTML = (vid ? (poster ? `<img src="${esc(poster)}" alt="" decoding="async" data-vfall="${esc(vid)}#t=0.5">` : `<video src="${esc(vid)}#t=0.5" poster="${BLANK}" muted playsinline preload="metadata"></video>`) : img ? `<img src="${esc(img)}" alt="" decoding="async">` : "") +
      `<span class="who">${avHtml(c.name, c.av, "xs")}<b dir="auto">${esc(c.name)}</b></span>` +
      (vid ? `<span class="pl"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.860l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200Z"/></svg></span>` : "") +
      (c.body ? `<span class="cap" dir="auto">${esc(c.body)}</span>` : "");
  };
  if (was) draw(was);
  let post = cachedPost(id);
  if (!post) {
    const { data, error } = await askPost(id); if (error) return;   // (no internet is not "deleted")
    if (data) feedCache.set(data.id, post = data);
  }
  if (post) { await hydratePosts([post]).catch(() => {}); window.FeedPlus?.hydrate?.([post]); }   // (all that the post needs is here before it is tapped)
  const who = post && profileCache.get(post.user_id);
  const now = post ? { name: who?.name || t("guest"), av: who?.avatar_url || null, vid: post.video_url || null, img: post.image_url || null, body: String(post.body || "").slice(0, 200) } : {};
  if (was && JSON.stringify(was) === JSON.stringify(now)) return;
  draw(now); if (dmLow) scrollDm();
  const o = all(); delete o[id]; o["" + id] = now; const k = Object.keys(o); if (k.length > 80) delete o[k[0]]; Keep.set("cards", o);
}

/* ---- LIVE: open camera lives one after another, swipe up/down to switch ---- */
let liveQueue = [], liveIdx = -1, liveMode = false, liveHintShown = false;
async function startLives() {
  const box = $("#feed-list");
  if (box) box.innerHTML = `<section class="reel reel-empty">…</section>`;
  const { data } = await sb.from("rooms").select("*").eq("is_live", true).eq("video", true).eq("is_private", false)
    .neq("host_id", me.id).order("created_at", { ascending: false }).limit(40);
  await syncClock();
  const now = srvNow();
  liveQueue = (data || []).filter((r) => !blocked.has(r.host_id)
    && liveAlive(r) && (!r.starts_at || new Date(r.starts_at).getTime() <= now));
  if (!liveQueue.length) {
    if ($("#feed-list")) {
      $("#feed-list").innerHTML = `<section class="reel reel-empty"><div><div style="font-size:3rem">📹</div>${esc(t("noLives"))}<br><br>
        <button type="button" class="btn" id="go-live">🔴 ${esc(t("startLive"))}</button></div></section>`;
      $("#go-live").addEventListener("click", () => {
        currentTab = "rooms"; renderTab(); $("#new-room-btn").click();
        setSeg("#room-media", (createMedia = "voice"));   // camera lives: soon
      });
    }
    return;
  }
  liveMode = true; liveIdx = 0;
  joinRoom(liveQueue[0]);
}
async function switchLive(dir) {
  if (!liveMode || !liveQueue.length || !lk || switchingLive) return;
  const next = liveIdx + dir;
  if (next < 0 || next >= liveQueue.length) return toast(t("noMoreLives"));
  switchingLive = true;
  liveIdx = next;
  try { await leaveRoom(true); await joinRoom(liveQueue[next]); }
  finally { switchingLive = false; }
}
let switchingLive = false, wheelAt = 0;
(() => {
  const el = $("#screen-room");
  let y0 = null, t0 = 0;
  const skip = (e) => e.target.closest(".s-bottom, .stage-head, #sheet, .s-chat, button, input, #video-viewer");
  el.addEventListener("touchstart", (e) => { if (!liveMode || skip(e)) { y0 = null; return; } y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
  el.addEventListener("touchend", (e) => {
    if (y0 === null) return;
    const dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (Date.now() - t0 < 700 && Math.abs(dy) > 70) switchLive(dy < 0 ? 1 : -1);
  }, { passive: true });
  el.addEventListener("wheel", (e) => {
    if (!liveMode || Math.abs(e.deltaY) < 40 || Date.now() - wheelAt < 1200 || skip(e)) return;
    wheelAt = Date.now(); switchLive(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });
})();
function showLiveHint() {
  if (!liveMode || liveHintShown || liveQueue.length < 2) return;
  liveHintShown = true;
  const h = document.createElement("div");
  h.className = "live-hint"; h.textContent = "⌃"; h.setAttribute("role", "img"); h.setAttribute("aria-label", t("swipeHint"));
  $("#screen-room").appendChild(h);
  setTimeout(() => h.remove(), 3100);
}
async function hydratePosts(posts) {
  const uids = [...new Set(posts.map((p) => p.user_id))].filter((id) => !profileCache.has(id));
  const ids = posts.map((p) => p.id);
  // ⚡ the people and my likes are asked for at the same time (before: one after the other)
  const [who, liked] = await Promise.all([
    uids.length ? sb.from("profiles").select(PROFILE_COLS).in("id", uids) : {},
    ids.length ? sb.from("post_likes").select("post_id").eq("user_id", me.id).in("post_id", ids) : {},
  ]);
  (who.data || []).forEach((p) => profileCache.set(p.id, p));
  (liked.data || []).forEach((x) => likedSet.add(x.post_id));
  posts.forEach((p) => feedCache.set(p.id, p));
}
function likeBtnInner(post) { const on = likedSet.has(post.id); return `<span>${on ? "❤️" : "🤍"}</span><span>${post.like_count || 0}</span>`; }
function likeWithHeart(id, el) {
  const h = document.createElement("span");
  h.className = "big-heart"; h.textContent = "❤️";
  el.appendChild(h);
  setTimeout(() => h.remove(), 950);
  if (!likedSet.has(id)) toggleLike(id);
}

/* ---- comments ---- */
async function openComments(postId) {
  if (window.FeedPlus) return FeedPlus.openComments(postId); // 💬 with replies and ❤️ on comments
  const post = feedCache.get(postId); if (!post) return;
  openSheet(`<h1>💬 ${esc(t("comments"))} <span class="muted" id="cm-count">${post.comment_count || 0}</span></h1>
    <div id="cm-list"><div class="empty">…</div></div>
    <form class="cm-form" id="cm-form"><input id="cm-input" maxlength="300" autocomplete="off" dir="auto" placeholder="${esc(t("commentPh"))}">
      <button class="btn" type="submit">${esc(t("send"))}</button></form>`);
  $("#cm-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = $("#cm-input").value.trim().slice(0, 300);
    if (!body) return;
    $("#cm-input").value = "";
    const { data, error } = await sb.from("post_comments").insert({ post_id: postId, body }).select().single();
    if (error) { $("#cm-input").value = body; return toast(t("error") + error.message); }
    $("#cm-list .empty")?.remove();
    $("#cm-list").insertAdjacentHTML("beforeend", cmRow(data, post));
    setCommentCount(post, (post.comment_count || 0) + 1);
    const list = $("#sheet"); list.scrollTop = list.scrollHeight;
  });
  $("#cm-list").addEventListener("click", async (e) => {
    const del = e.target.closest("[data-cmdel]");
    if (del) {
      if (!confirm(t("deleteComment") + "?")) return;
      const { error } = await sb.from("post_comments").delete().eq("id", Number(del.dataset.cmdel));
      if (error) return toast(t("error") + error.message);
      del.closest(".cm").remove();
      setCommentCount(post, Math.max(0, (post.comment_count || 0) - 1));
      return;
    }
    const who = e.target.closest("[data-person]");
    if (who) openProfile(who.dataset.person);
  });
  const { data } = await sb.from("post_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true }).limit(300);
  const rows = (data || []).filter((c) => !blocked.has(c.user_id));
  const missing = [...new Set(rows.map((c) => c.user_id))].filter((id) => !profileCache.has(id));
  if (missing.length) { const r = await sb.from("profiles").select(PROFILE_COLS).in("id", missing); (r.data || []).forEach((p) => profileCache.set(p.id, p)); }
  if (!$("#cm-list")) return;
  $("#cm-list").innerHTML = rows.length ? rows.map((c) => cmRow(c, post)).join("") : `<div class="empty">${esc(t("noComments"))}</div>`;
}
function cmRow(c, post) {
  const u = c.user_id === me.id ? profile : profileCache.get(c.user_id) || { name: t("guest") };
  const canDel = c.user_id === me.id || isAdmin;   // only the person who wrote it (or an admin)
  return `<div class="cm"><span data-person="${esc(c.user_id)}" style="cursor:pointer">${avHtml(u.name, u.avatar_url, "xs")}</span>
    <div class="cm-b"><b dir="auto" data-person="${esc(c.user_id)}">${esc(u.name)}${vfId(c.user_id)}</b> <span dir="auto">${esc(c.body)}</span>
      <div class="tm"><span>${esc(shortTime(c.created_at))}</span>${canDel ? `<button type="button" data-cmdel="${c.id}">${esc(t("deleteComment"))}</button>` : ""}</div></div></div>`;
}
function setCommentCount(post, n) {
  post.comment_count = n;
  if ($("#cm-count")) $("#cm-count").textContent = n;
  document.querySelectorAll(`[data-cm="${post.id}"] span:last-child`).forEach((s) => (s.textContent = n));
}
async function toggleLike(id) {
  const post = feedCache.get(id); if (!post) return;
  const was = likedSet.has(id);
  const paint = () => document.querySelectorAll(`[data-like="${id}"]`).forEach((b) => {
    b.innerHTML = likeBtnInner(post); b.classList.toggle("on", likedSet.has(id));
    b.classList.remove("pop"); void b.offsetWidth; if (likedSet.has(id)) b.classList.add("pop");
  }) || document.querySelectorAll(`[data-likes="${id}"]`).forEach((s) => (s.textContent = fmtNum(post.like_count)));
  if (was) { likedSet.delete(id); post.like_count = Math.max(0, (post.like_count || 0) - 1); }
  else { likedSet.add(id); post.like_count = (post.like_count || 0) + 1; }
  paint();
  const { error } = was
    ? await sb.from("post_likes").delete().eq("post_id", id).eq("user_id", me.id)
    : await sb.from("post_likes").insert({ post_id: id });
  if (error && error.code !== "23505") {
    if (was) { likedSet.add(id); post.like_count++; } else { likedSet.delete(id); post.like_count--; }
    paint(); toast(t("error") + error.message);
  } else if (!was && !error) tellActivity(post.user_id, id);
}
function postMenu(id) {
  if (window.FeedPlus?.openMenu) return FeedPlus.openMenu(id); // ⋯ a grid of everything (save, repost, translate…)
  const post = feedCache.get(id); if (!post) return;
  const mine = post.user_id === me.id;
  openSheet(`<div class="menu" style="box-shadow:none">
    ${window.FeedPlus ? FeedPlus.menuHtml(post) : ""}
    ${mine || isAdmin ? `<button type="button" id="po-del" class="danger">🗑️ ${esc(t("deletePost"))}</button>` : ""}
    ${mine ? "" : `<button type="button" id="po-report" class="danger">🚩 ${esc(t("reportPost"))}</button>`}
    <button type="button" id="po-close">${esc(t("close"))}</button></div>`);
  $("#po-del")?.addEventListener("click", () => deletePost(id));
  $("#po-report")?.addEventListener("click", () => openReport({ userId: post.user_id, postId: id }));
  $("#po-close").addEventListener("click", closeSheet);
  window.FeedPlus?.wireMenu(post);
}
async function deletePost(id) {
  const post = feedCache.get(id); if (!post) return;
  if (!confirm(t("deletePostConfirm"))) return;
  const { error } = await sb.from("posts").delete().eq("id", id);
  if (error) return toast(t("error") + error.message);
  if (post.user_id === me.id && post.image_url && safeAvatar(post.image_url)) {
    sb.storage.from("avatars").remove([post.image_url, smallPhoto(post.image_url)].filter(Boolean).map((u) => u.slice(AVATAR_PREFIX.length).split("?")[0]));
  }
  if (post.user_id === me.id && safeVideo(post.video_url)) {
    const light = window.VideoLight?.lightOf(post.video_url), tiny = window.VideoLight?.tinyOf(post.video_url);
    sb.storage.from("videos").remove([post.video_url, light, tiny].filter(Boolean).map((u) => u.slice(VIDEO_PREFIX.length).split("?")[0]));
    const p = posterOf(post.video_url); if (p) sb.storage.from("avatars").remove([p.slice(AVATAR_PREFIX.length)]);
  }
  const voice = post.user_id === me.id && window.PostStudio?.voiceFile(post); if (voice) sb.storage.from("videos").remove([voice]);
  feedCache.delete(id);
  closeSheet();
  if (!$("#screen-main").hidden) renderTab(true);
  if (!$("#screen-profile").hidden) renderProfilePage();
}

/* ---- new post ---- */
let composePhoto = null, composeEdit = null;
// ✂️ the editor: trim / sound / texts for the chosen video or photo (see post-editor.js)
async function editComposeMedia() {
  if (!window.PostEditor) return;
  const isVid = !!composeVideo;
  const src = isVid ? $("#compose-video").src : $("#compose-img").src;
  if (!src || (!isVid && !composePhoto)) return;
  if (isVid) $("#compose-video").pause();
  const e = await PostEditor.open({ kind: isVid ? "video" : "image", src, edit: composeEdit });
  if (e === null) return;               // ✕ = keep what was there before
  composeEdit = Object.keys(e).length ? e : null;
  showComposeEdit();
}
// the small preview in the new-post form shows the texts and plays the trimmed part
function showComposeEdit() {
  for (const id of ["#compose-preview", "#compose-vpreview"]) {
    const box = $(id); if (!box) continue;
    box.querySelector(".pe-ov")?.remove();
    if (!box.querySelector(".pe-editbtn") && window.PostEditor) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pe-editbtn"; b.textContent = t("pe_editBtn");
      b.addEventListener("click", editComposeMedia);
      box.appendChild(b);
    }
    const isThis = id === "#compose-vpreview" ? !!composeVideo : !!composePhoto;
    if (isThis && composeEdit?.texts && window.PostEditor) {
      const ov = document.createElement("div"); ov.className = "pe-ov";
      ov.innerHTML = PostEditor.textsHtml(PostEditor.clean(composeEdit)?.texts || []);
      box.insertBefore(ov, box.querySelector(".pe-editbtn"));
    }
  }
  const v = $("#compose-video");
  v.muted = true;
  if (composeEdit?.a != null && v.readyState >= 1) { try { v.currentTime = composeEdit.a; } catch {} }
}
$("#compose-video").addEventListener("timeupdate", () => {
  const v = $("#compose-video"), e = composeEdit;
  if (e && e.b && (v.currentTime >= e.b || v.currentTime < (e.a || 0) - 0.3)) { try { v.currentTime = e.a || 0; } catch {} }
});
function openCompose() {
  closeSheet();
  if (profile?.banned) return toast(t("e_banned"));
  composePhoto = null; composeEdit = null; clearComposeVideo(); showComposeEdit();
  $("#compose-text").value = ""; $("#compose-count").textContent = "0 / 500";
  $("#compose-preview").hidden = true;
  show("screen-compose");
  setTimeout(() => $("#compose-text").focus(), 50);
}
$("#new-post-btn").addEventListener("click", openCompose);
$("#compose-text").addEventListener("input", () => { $("#compose-count").textContent = `${$("#compose-text").value.length} / 500`; });
$("#compose-photo").addEventListener("click", () => pickPhoto("post"));
$("#compose-remove").addEventListener("click", () => { composePhoto = null; composeEdit = null; showComposeEdit(); $("#compose-preview").hidden = true; });

/* ---- video in a post (one video, max 50 MB and 3 minutes) ---- */
let composeVideo = null;
const VIDEO_MAX_MB = 50, VIDEO_MAX_SEC = 180;
function clearComposeVideo() {
  if (composeVideo) composeEdit = null;
  composeVideo = null;
  const v = $("#compose-video");
  if (v.src) { URL.revokeObjectURL(v.src); v.removeAttribute("src"); v.load(); }
  $("#compose-vpreview").hidden = true;
}
$("#compose-vbtn").addEventListener("click", () => { $("#video-input").value = ""; $("#video-input").click(); });
$("#compose-vremove").addEventListener("click", clearComposeVideo);
$("#video-input").addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  if (f.size > VIDEO_MAX_MB * 1024 * 1024) return toast(t("videoTooBig"));
  const url = URL.createObjectURL(f);
  const probe = document.createElement("video");
  probe.preload = "metadata"; probe.muted = true;
  probe.onloadedmetadata = () => {
    if (probe.duration && probe.duration > VIDEO_MAX_SEC + 1) { URL.revokeObjectURL(url); return toast(t("videoTooLong")); }
    clearComposeVideo();
    composeVideo = f;
    composePhoto = null; $("#compose-preview").hidden = true;   // a post has a photo OR a video
    $("#compose-video").src = url;
    $("#compose-vpreview").hidden = false;
    composeEdit = null; showComposeEdit();
    editComposeMedia();   // ✂️ open the editor right away (trim, sound, texts)
  };
  probe.onerror = () => { URL.revokeObjectURL(url); toast(t("error") + "video"); };
  probe.src = url;
});
$("#compose-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = $("#compose-text").value.trim().slice(0, 500);
  if (!body && !composePhoto && !composeVideo) return toast(t("postEmpty"));
  const btn = $("#compose-submit"); btn.disabled = true;
  let path = null, vpath = null;
  try {
    let image_url = null, video_url = null;
    if (composeVideo) {
      toast(t("uploading"));
      composeVideo = (await window.VideoLight?.fit?.(composeVideo)) || composeVideo;   // ⚖️ far too heavy → lighter first
      const type = composeVideo.type || "video/mp4";
      const ext = type.includes("webm") ? "webm" : type.includes("quicktime") ? "mov" : "mp4";
      const id = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
      vpath = `${me.id}/v-${id}.${ext}`;
      const up = await sb.storage.from("videos").upload(vpath, composeVideo, { contentType: type, cacheControl: "604800" });
      if (up.error) throw up.error;
      video_url = sb.storage.from("videos").getPublicUrl(vpath).data.publicUrl;
      // its still picture for lists (if the phone can't make one, lists simply use the video)
      try {
        const pic = await videoPoster(composeVideo, composeEdit?.a);
        if (pic) await sb.storage.from("avatars").upload(`${me.id}/vp-${id}.jpg`, pic, { contentType: "image/jpeg", cacheControl: "604800" });
      } catch {}
    }
    if (composePhoto) {
      const blob = await shrinkPhoto(composePhoto, 1080, false);
      const id = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
      path = `${me.id}/post-${id}.jpg`;
      const up = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg", cacheControl: "604800" });
      if (up.error) throw up.error;
      // its small copy for people with weak internet (if it fails, they get the big one)
      shrinkPhoto(composePhoto, 640, false).then((b) => sb.storage.from("avatars").upload(smallPhoto("/" + path).slice(1), b, { contentType: "image/jpeg", cacheControl: "604800" })).catch(() => {});
      image_url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }
    const row = { body: body || null, image_url };
    if (video_url) row.video_url = video_url;
    const edit = window.PostEditor ? PostEditor.clean(composeEdit) : null;
    if (edit) row.edit = edit;
    let { error } = await sb.from("posts").insert(row);
    // the database doesn't know the "edit" column yet (update-17 not run) → post without the edits
    if (error && edit && /edit/i.test(error.message || "") && /column|schema/i.test(error.message || "")) {
      delete row.edit; ({ error } = await sb.from("posts").insert(row));
    }
    if (error) throw error;
    // 🎬 the post is already published; now make its light copy quietly (for people with weak internet)
    if (vpath && composeVideo) window.VideoLight?.make(composeVideo, me.id, vpath.replace(/^.*\/v-([^/.]+)\.\w+$/, "$1"));
    composeEdit = null;
    clearComposeVideo();
    toast(t("posted"));
    feedKind = "all";
    goMain("feed", true);
  } catch (err) {
    if (path) sb.storage.from("avatars").remove([path]);
    if (vpath) { sb.storage.from("videos").remove([vpath]); sb.storage.from("avatars").remove([vpath.replace(/\/v-([^/.]+)\.\w+$/, "/vp-$1.jpg")]); }
    console.error(err); toast(t("error") + (err?.message || err));
  } finally { btn.disabled = false; }
});

/* =====================================================================
   ⚔️ Live battle: two lives face each other for 3 minutes, viewers tap to give points
   The host of the room keeps the score and shares it through their LiveKit attributes.
   ===================================================================== */
const BATTLE_MS = 4 * 60 * 1000;
let hostBattle = null, battleLoop = null, battleLastPub = "", battleUiTimer = null, pendingBattleWith = null, battleChannel = null;
const voteRate = new Map();

function battleInfo() {
  const raw = hostParticipant()?.attributes?.battle;
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function nameOf(id) { return pName(findParticipant(id) || { identity: id }); }

/* --- host side --- */
async function startBattle(opponentId) {
  if (!amHost() || !lk) return;
  if (!isSpeaker(findParticipant(opponentId))) await setSpeaker(opponentId, true);
  hostBattle = { a: me.id, b: opponentId, ends: Date.now() + BATTLE_MS, sa: 0, sb: 0 };
  battleLastPub = "";
  await publishBattle();
  clearInterval(battleLoop);
  battleLoop = setInterval(battleTick, 1000);
  closeSheet();
}
async function publishBattle(extra) {
  if (!lk || !hostBattle) return;
  const s = JSON.stringify({ ...hostBattle, ...(extra || {}) });
  if (s === battleLastPub) return;
  battleLastPub = s;
  try { await lk.localParticipant.setAttributes({ battle: s }); } catch (err) { console.warn(err); }
  renderBattle();
}
async function battleTick() {
  if (!hostBattle || !lk) { clearInterval(battleLoop); return; }
  if (!findParticipant(hostBattle.b)) hostBattle.ends = Math.min(hostBattle.ends, Date.now()); // opponent left
  if (Date.now() >= hostBattle.ends) {
    clearInterval(battleLoop);
    const winner = hostBattle.sa > hostBattle.sb ? "a" : hostBattle.sb > hostBattle.sa ? "b" : "tie";
    await publishBattle({ done: true, winner });
    setTimeout(async () => {
      hostBattle = null; battleLastPub = "";
      if (lk && amHost()) { try { await lk.localParticipant.setAttributes({ battle: "" }); } catch {} }
      renderBattle(); renderPeople();
    }, 8000);
    return;
  }
  await publishBattle();
}
function onBattleVote(p, side) {
  if (!hostBattle || (side !== "a" && side !== "b")) return;
  if (p.identity === hostBattle.a || p.identity === hostBattle.b) return; // fighters can't vote
  const now = Date.now();
  const r = voteRate.get(p.identity) || { t: now, c: 0 };
  if (now - r.t > 1000) { r.t = now; r.c = 0; }
  if (++r.c > 8) return; // max 8 points a second per viewer
  voteRate.set(p.identity, r);
  if (side === "a") hostBattle.sa++; else hostBattle.sb++;
}
function stopBattleState() {
  clearInterval(battleLoop); battleLoop = null; hostBattle = null; battleLastPub = "";
  clearInterval(battleUiTimer); battleUiTimer = null; pendingBattleWith = null;
  $("#battle-bar").hidden = true; $("#battle-result").hidden = true;
}

/* --- everyone: score bar, timer, tapping --- */
function renderBattle() {
  const b = battleInfo();
  const bar = $("#battle-bar"), res = $("#battle-result");
  if (!b || !currentRoom) {
    bar.hidden = true; res.hidden = true;
    clearInterval(battleUiTimer); battleUiTimer = null;
    document.querySelectorAll(".vtile.fighter-a,.vtile.fighter-b").forEach((x) => x.classList.remove("fighter-a", "fighter-b"));
    return;
  }
  const total = (b.sa || 0) + (b.sb || 0);
  const pa = total ? Math.round(((b.sa || 0) * 100) / total) : 50;
  const iFight = me && (me.id === b.a || me.id === b.b);
  bar.hidden = false;
  bar.innerHTML = `<div class="bb-row"><span dir="auto">❤️ ${esc(nameOf(b.a))} ${b.sa || 0}</span><span class="bb-t" id="bb-time">⚔️</span><span dir="auto">${b.sb || 0} ${esc(nameOf(b.b))} 💙</span></div>
    <div class="bb-track"><div class="bb-fill" style="width:${pa}%"></div></div>
    ${b.done || iFight ? "" : `<div class="bb-hint" role="img" aria-label="${esc(t("tapToVote"))}">❤️ 👆 💙</div>`}`;
  document.querySelectorAll("#video-grid .vtile").forEach((x) => {
    x.classList.toggle("fighter-a", !b.done && x.dataset.pid === b.a);
    x.classList.toggle("fighter-b", !b.done && x.dataset.pid === b.b);
  });
  const tick = () => {
    const el = $("#bb-time"); if (!el) return;
    const left = Math.max(0, (b.ends || 0) - Date.now());
    const s = Math.ceil(left / 1000);
    el.textContent = b.done ? "🏁" : `⚔️ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  tick();
  clearInterval(battleUiTimer);
  if (!b.done) battleUiTimer = setInterval(tick, 500);
  if (b.done) {
    const txt = b.winner === "tie" ? t("tie") : t("wins", { name: nameOf(b.winner === "a" ? b.a : b.b) });
    res.innerHTML = `<div><div class="big">${b.winner === "tie" ? "🤝" : "🏆"}</div><h2 dir="auto">${esc(txt)}</h2><div>❤️ ${b.sa || 0} : ${b.sb || 0} 💙</div></div>`;
    res.hidden = false;
  } else res.hidden = true;
}
let lastVoteAt = 0;
function sendVote(side, tile, ev) {
  if (!lk || !currentRoom) return;
  const b = battleInfo();
  if (!b || b.done || (me && (me.id === b.a || me.id === b.b))) return;
  const now = Date.now();
  if (now - lastVoteAt < 120) return;
  lastVoteAt = now;
  lk.localParticipant.publishData(enc({ type: "vote", side }), { reliable: true, topic: "battle", destinationIdentities: [currentRoom.host_id] }).catch(() => {});
  const r = tile.getBoundingClientRect();
  const pop = document.createElement("span");
  pop.className = "vote-pop"; pop.textContent = side === "a" ? "❤️+1" : "💙+1";
  pop.style.left = `${(ev?.clientX ?? r.left + r.width / 2) - r.left}px`;
  pop.style.top = `${(ev?.clientY ?? r.top + r.height / 2) - r.top}px`;
  tile.appendChild(pop);
  setTimeout(() => pop.remove(), 900);
}

/* --- choosing an opponent: someone on my stage, or another live --- */
async function openBattlePicker() {
  if (!amHost() || !currentRoom?.video) return toast(t("battleOnlyLive"));
  const onStage = allParticipants().filter((p) => isSpeaker(p) && p.identity !== me.id);
  openSheet(`<h1>⚔️ ${esc(t("battleTitle"))}</h1>
    <div class="group-title" style="margin-top:4px">${esc(t("onStage"))}</div>
    ${onStage.length ? onStage.map((p) => `<div class="row-item" style="cursor:default">${avHtml(pName(p), pPhoto(p), "sm")}
      <div class="info"><div class="name" dir="auto">${esc(pName(p))} ${flag(partMeta(p).country)}</div></div>
      <button type="button" class="btn sm" data-bstart="${esc(p.identity)}">⚔️ ${esc(t("startBattle"))}</button></div>`).join("") : `<div class="muted small">—</div>`}
    <div class="group-title">${esc(t("otherLives"))}</div>
    <div id="bp-lives"><div class="empty">…</div></div>`);
  document.querySelectorAll("#sheet [data-bstart]").forEach((b) => b.addEventListener("click", () => startBattle(b.dataset.bstart)));
  const { data } = await sb.from("rooms").select("*").eq("is_live", true).eq("video", true).neq("host_id", me.id).order("created_at", { ascending: false }).limit(30);
  const now = srvNow();
  const lives = (data || []).filter((r) => !blocked.has(r.host_id) && (!("last_seen" in r) || now - new Date(r.last_seen).getTime() < 90e3)
    && (!r.starts_at || new Date(r.starts_at).getTime() <= now));
  if (!$("#bp-lives")) return;
  $("#bp-lives").innerHTML = lives.length ? lives.map((r) => `<div class="row-item" style="cursor:default">${avHtml(r.host_name, r.host_avatar, "sm")}
      <div class="info"><div class="name" dir="auto">${esc(r.host_name)}</div><div class="meta" dir="auto">📹 ${esc(r.title)}</div></div>
      <button type="button" class="btn sm" data-bchallenge="${esc(r.host_id)}">${esc(t("challenge"))}</button></div>`).join("")
    : `<div class="muted small">${esc(t("noOtherLives"))}</div>`;
  document.querySelectorAll("#sheet [data-bchallenge]").forEach((b) => b.addEventListener("click", async () => {
    b.disabled = true;
    const { error } = await sb.from("battle_invites").insert({ to_user: b.dataset.bchallenge, room_id: currentRoom.id });
    if (error) { b.disabled = false; return toast(t("error") + error.message); }
    toast(t("inviteSent"));
  }));
}

/* --- invitations between two lives (database + live updates) --- */
function subscribeBattles() {
  if (battleChannel) return;
  battleChannel = sb.channel("bt-" + me.id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "battle_invites", filter: `to_user=eq.${me.id}` }, (payload) => onBattleChallenge(payload.new))
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "battle_invites", filter: `from_user=eq.${me.id}` }, async (payload) => {
      const inv = payload.new; if (!inv) return;
      const p = await getProfile(inv.to_user); const name = p?.name || t("guest");
      if (inv.status === "accepted" && currentRoom && amHost() && inv.room_id === currentRoom.id) {
        pendingBattleWith = inv.to_user;
        toast(t("battleAccepted", { name }));
        if (findParticipant(inv.to_user)) { pendingBattleWith = null; startBattle(inv.to_user); }
      }
      if (inv.status === "declined") toast(t("battleDeclined", { name }));
    })
    .subscribe();
}
async function onBattleChallenge(inv) {
  if (!inv || blocked.has(inv.from_user)) return;
  const p = await getProfile(inv.from_user); const name = p?.name || t("guest");
  if (!(lk && currentRoom && amHost() && currentRoom.video)) {
    toast(t("challengedYou", { name }) + " " + t("battleOnlyLive"));
    return;
  }
  openSheet(`<div class="invite-card"><div class="big">⚔️</div><h1 dir="auto">${esc(t("challengedYou", { name }))}</h1></div>
    <div class="actions"><button type="button" class="btn line" id="bc-no">${esc(t("decline"))}</button><button type="button" class="btn" id="bc-yes">${esc(t("accept"))}</button></div>`);
  $("#bc-no").addEventListener("click", async () => { closeSheet(); await sb.from("battle_invites").update({ status: "declined" }).eq("id", inv.id); });
  $("#bc-yes").addEventListener("click", async () => {
    closeSheet();
    const { data } = await sb.rpc("get_room", { p_id: inv.room_id, p_code: null });
    const row = Array.isArray(data) ? data[0] : null;
    if (!row || !row.is_live) return toast(t("e_room_closed"));
    await sb.from("battle_invites").update({ status: "accepted" }).eq("id", inv.id);
    // take my viewers with me, close my live, and join the challenger's live
    await sendControl({ type: "move", roomId: row.id });
    const mine = endingId = currentRoom.id;
    await sb.from("rooms").update({ is_live: false }).eq("id", mine);
    await leaveRoom();
    joinRoom(row);
  });
}
async function followHostToBattle(roomId) {
  toast(t("movingToBattle"));
  await leaveRoom();
  setTimeout(() => openRoomLink(roomId), 1200);
}

/* =====================================================================
   🎁 Gifts: free for now. In a battle they add big points; everyone sees a 2-second animation.
   The host checks every gift (cooldowns), counts the points, and tells everyone to play the animation.
   ===================================================================== */
const GIFTS = [
  { id: "rose", e: "🌹", pts: 1, cd: 0, anim: "pop" },
  { id: "heart", e: "💖", pts: 5, cd: 1, anim: "burst" },
  { id: "choco", e: "🍫", pts: 10, cd: 3, anim: "pop" },
  { id: "star", e: "⭐", pts: 20, cd: 5, anim: "spin" },
  { id: "crown", e: "👑", pts: 50, cd: 10, anim: "drop" },
  { id: "rocket", e: "🚀", pts: 100, cd: 20, anim: "fly" },
  { id: "castle", e: "🏰", pts: 200, cd: 30, anim: "rise" },
  { id: "lion", e: "🦁", pts: 500, cd: 60, anim: "roar" },
];
const giftById = (id) => GIFTS.find((g) => g.id === id);
const giftSent = new Map();     // my own cooldowns
const giftSeen = new Map();     // host: cooldowns per sender
let giftTarget = null, giftFxCount = 0;

/* who can receive a gift from me right now */
function giftTargets() {
  if (!lk || !currentRoom) return [];
  const b = battleInfo();
  if (b && !b.done) {
    if (me.id === b.a || me.id === b.b) return [];
    return [{ id: b.a, side: "a", name: nameOf(b.a) }, { id: b.b, side: "b", name: nameOf(b.b) }];
  }
  return allParticipants().filter((p) => isSpeaker(p) && p.identity !== me.id).map((p) => ({ id: p.identity, name: pName(p) }));
}
function openGifts() {
  if (typeof openPaidGifts === "function") return openPaidGifts(); // only paid gifts now; the free list below is no longer shown
  const targets = giftTargets();
  if (!targets.length) return toast(t("giftNoTarget"));
  if (!giftTarget || !targets.some((x) => x.id === giftTarget)) giftTarget = targets[0].id;
  const render = () => {
    const now = Date.now();
    openSheet(`<h1>🎁 ${esc(t("gifts"))}</h1>
      ${typeof openPaidGifts === "function" ? `<button type="button" class="btn sm" id="to-paid" style="margin-bottom:8px">🪙 ${esc(t("w_paidGifts"))}</button>` : ""}
      <div class="muted small">${esc(t("sendTo"))}</div>
      <div class="gift-targets">${targets.map((x) => `<button type="button" class="btn sm ${x.id === giftTarget ? "" : "ghost"}" data-gt="${esc(x.id)}">${x.side === "a" ? "❤️ " : x.side === "b" ? "💙 " : ""}${esc(x.name)}</button>`).join("")}</div>
      <div class="gift-grid">${GIFTS.map((g) => {
        const wait = Math.ceil(((giftSent.get(g.id) || 0) + g.cd * 1000 - now) / 1000);
        return `<button type="button" class="gift-item" data-gift="${g.id}" ${wait > 0 ? "disabled" : ""}>
          <span class="ge">${g.e}</span><span class="gn">${esc(t("g_" + g.id))}</span>
          <span class="gp">${wait > 0 ? esc(t("giftWait", { s: wait })) : `+${g.pts} ${esc(t("pts"))}`}</span></button>`;
      }).join("")}</div>`);
    $("#to-paid")?.addEventListener("click", () => { closeSheet(); openPaidGifts(); });
    document.querySelectorAll("#sheet [data-gt]").forEach((b) => b.addEventListener("click", () => { giftTarget = b.dataset.gt; render(); }));
    document.querySelectorAll("#sheet [data-gift]").forEach((b) => b.addEventListener("click", () => { sendGift(b.dataset.gift); render(); }));
  };
  render();
}
$("#gift-btn").addEventListener("click", openGifts);
function sendGift(id) {
  const g = giftById(id); if (!g || !lk || !giftTarget) return;
  const last = giftSent.get(id) || 0;
  if (Date.now() - last < g.cd * 1000) return;
  giftSent.set(id, Date.now());
  // show it to me straight away; everyone else sees it when the host passes it on
  showGift({ g: id, from: me.id, fromName: profile?.name || t("guest"), fromAvatar: safeAvatar(profile?.avatar_url), to: giftTarget });
  if (amHost()) { onGiftReceived(lk.localParticipant, { g: id, to: giftTarget }, true); return; }
  lk.localParticipant.publishData(enc({ type: "gift", g: id, to: giftTarget }), { reliable: true, topic: "battle", destinationIdentities: [currentRoom.host_id] }).catch(() => {});
}
/* host: check, count, and tell everyone to show it */
function onGiftReceived(p, msg, alreadyShown) {
  const g = giftById(msg.g);
  const target = typeof msg.to === "string" ? findParticipant(msg.to) : null;
  if (!g || !target || target.identity === p.identity || !isSpeaker(target)) return;
  const key = `${p.identity}:${g.id}`, now = Date.now();
  if (now - (giftSeen.get(key) || 0) < Math.max(g.cd * 1000 - 300, 150)) return; // too fast
  giftSeen.set(key, now);
  if (hostBattle && !(hostBattle.done)) {
    if (target.identity === hostBattle.a) hostBattle.sa += g.pts;
    else if (target.identity === hostBattle.b) hostBattle.sb += g.pts;
  }
  const show = { type: "giftshow", g: g.id, from: p.identity, fromName: pName(p).slice(0, 40), fromAvatar: safeAvatar(pPhoto(p)), to: target.identity };
  lk.localParticipant.publishData(enc(show), { reliable: true, topic: "battle" }).catch(() => {});
  if (!alreadyShown) showGift(show);
}
/* everyone: the 2-second animation + a line in the chat */
function showGift(m) {
  const g = giftById(m.g); if (!g) return;
  if (m.type === "giftshow" && m.from === me?.id) return; // I already saw my own gift when I sent it
  const fromName = m.fromName || nameOf(m.from), toName = nameOf(m.to);
  addSystem(t("giftShow", { from: fromName, gift: `${g.e} ${t("g_" + g.id)}`, to: toName }), { from: fromName, emoji: g.e, qty: 1, to: toName });
  if (giftFxCount >= 3) return; // don't stack too many at once
  giftFxCount++;
  const box = document.createElement("div");
  box.className = `gfx gfx-${g.anim === "burst" ? "pop" : g.anim}`;
  box.innerHTML = `<div class="ge">${g.e}</div>
    <div class="gl" dir="auto">${avHtml(fromName, m.fromAvatar, "xs")}<b>${esc(fromName)}</b> ${g.e} → ${esc(toName)} <span class="gp2">+${g.pts}</span></div>`;
  if (g.anim === "burst" || g.anim === "roar" || g.anim === "rise") {
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span");
      s.className = "bit"; s.textContent = g.anim === "burst" ? "💖" : g.anim === "roar" ? "✨" : "🎆";
      const a = (i / 12) * Math.PI * 2;
      s.style.setProperty("--dx", `${Math.cos(a) * 42}vw`); s.style.setProperty("--dy", `${Math.sin(a) * 36}vh`);
      s.style.animationDelay = `${0.15 + (i % 3) * 0.08}s`;
      box.appendChild(s);
    }
  }
  $("#gift-fx").appendChild(box);
  setTimeout(() => { box.remove(); giftFxCount--; }, 2000);
}

/* ---------- PWA ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  // 🔄 a new version was uploaded: the new service worker took over — reload once so all new files are used together.
  // Only right after opening the app, and never during a live / call.
  const hadSw = !!navigator.serviceWorker.controller, swOpenedAt = Date.now();
  let swReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (location.hostname === "localhost") return;   // the phone app: its files are inside the app, no second opening needed
    if (!hadSw || swReloaded || Date.now() - swOpenedAt > 20000) return;
    if (typeof currentRoom !== "undefined" && currentRoom) return;
    if (typeof RC !== "undefined" && RC && (RC.poll || RC.timer)) return;
    swReloaded = true; location.reload();
  });
}
