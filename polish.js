/* =====================================================================
   Learn Together — polish
   1) ⬜ grey shimmering shapes while a list loads (instead of "…")
   2) ↔️ pages slide in smoothly (the CSS is in theme.css)
   7) 🔄 pull down at the top of a section to refresh it
   17) ✔️ the list of verified people (the badge itself is drawn by lvHtml in app.js)
   Uses globals from app.js: sb, currentTab, renderTab.
   ===================================================================== */
"use strict";
(() => {
  /* ---------- 1) skeletons ---------- */
  const ROW = '<div class="skr"><i class="sk c"></i><span><i class="sk l1"></i><i class="sk l2"></i></span></div>';
  const CARD = '<div class="skc"><i class="sk t1"></i><i class="sk t2"></i><i class="sk t3"></i></div>';
  const REEL = '<div class="skreel"><span class="rail"><i class="sk c"></i><i class="sk c"></i><i class="sk c"></i></span><span class="info"><i class="sk l1"></i><i class="sk l2"></i></span></div>';
  function skel(el) {
    if (el.__sk || el.textContent.trim() !== "…" || el.children.length) return;
    el.__sk = 1;
    if (el.classList.contains("reel-empty")) { el.classList.add("sk-reel"); el.innerHTML = REEL; return; }
    const cards = el.closest("#live-list, #upcoming-list, #partner-list, #rank-gifts");
    el.classList.add("sk-wrap");
    el.innerHTML = cards ? CARD.repeat(3) : ROW.repeat(4);
  }
  const scan = (n) => {
    if (n.nodeType !== 1) return;
    if (n.matches(".empty, .reel-empty")) skel(n);
    n.querySelectorAll?.(".empty, .reel-empty").forEach(skel);
  };
  new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(scan); }).observe(document.body, { childList: true, subtree: true });
  scan(document.body);

  /* ---------- 7) pull to refresh — on every section, you stay on the same page,
     and what you see stays on screen until the fresh version is ready (never a white screen) ---------- */
  const ptr = document.createElement("div");
  ptr.id = "ptr"; ptr.setAttribute("aria-hidden", "true");
  ptr.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(ptr);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const $id = (id) => document.getElementById(id);
  const open = (id) => { const el = $id(id); return el && !el.hidden; };

  // a frozen copy of the page sits exactly on top while the real page reloads behind it
  async function behindGlass(el, job) {
    const g = el.cloneNode(true);
    g.classList.add("pt-ghost"); g.removeAttribute("hidden"); g.setAttribute("aria-hidden", "true");
    const fixed = getComputedStyle(el).position === "fixed";
    if (!fixed) Object.assign(g.style, { position: "absolute", top: el.offsetTop + "px", left: el.offsetLeft + "px", width: el.offsetWidth + "px", margin: "0" });
    g.style.zIndex = "30"; g.style.pointerEvents = "none";
    el.after(g);                       // after the real one, so the app still finds its own parts first
    el.style.visibility = "hidden";
    try {
      await Promise.race([Promise.resolve().then(job), wait(7000)]);
      for (let i = 0; i < 30 && el.querySelector(".sk-wrap, .sk-reel"); i++) await wait(100);   // parts still loading: wait a little
    } catch {} finally { el.style.visibility = ""; g.remove(); }
  }

  // what "refresh" means on the page you are on (null = this page has nothing to refresh)
  function plan() {
    if (open("screen-profile") && typeof renderProfilePage === "function") return { quiet: () => renderProfilePage(), scroller: null };   // (calmRedraw in app.js: what is the same stays, nothing blinks)
    if (!open("screen-main") || typeof currentTab === "undefined") return null;
    const tab = $id("tab-" + currentTab); if (!tab) return null;
    switch (currentTab) {
      case "feed": return typeof refreshFeedQuiet === "function" ? { quiet: () => refreshFeedQuiet(), scroller: tab } : null;
      case "rooms": return { quiet: () => loadRooms(), scroller: null };                 // the list stays until the new one is ready
      case "chats": return { quiet: () => Promise.all([fillInbox($id("inbox-list"), true), window.PostActivity?.check(true), window.Stories?.load(true).then(() => Stories.fillRow($id("friends-strip")))]), scroller: null };
      case "me": return { quiet: () => { renderMeTab(); return wait(350); }, scroller: null };
      case "ranking": return { el: tab, job: () => renderRankingTab(), scroller: null };
      case "partners": return { el: tab, job: () => renderPartnersTab(), scroller: null };
      default: return null;
    }
  }

  let y0 = null, x0 = 0, dist = 0, busy = false, cur = null;
  const atTop = (p) => (p.scroller ? p.scroller.scrollTop <= 0 : (window.scrollY || 0) <= 0);
  const reset = () => { ptr.style.transition = "transform .3s, opacity .3s"; ptr.style.opacity = "0"; ptr.style.transform = "translateY(-70px)"; };
  document.addEventListener("touchstart", (e) => {
    y0 = null; cur = null;
    if (busy || e.touches.length !== 1) return;
    if ($id("sheet")?.hidden === false || e.target.closest("input, textarea, select, #sheet, .chips, .friends-strip, .rank-seg")) return;
    const p = plan(); if (!p || !atTop(p)) return;
    cur = p; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dist = 0;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (y0 == null) return;
    const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (dx > Math.abs(dy) || !atTop(cur) || dy < -4) { y0 = null; reset(); return; }   // sideways swipe or scrolling down: not a pull
    dist = Math.max(0, Math.min(150, dy * 0.5));
    ptr.style.transition = "none";
    ptr.style.opacity = String(Math.min(1, dist / 60));
    ptr.style.transform = `translateY(${dist - 60}px) rotate(${dist * 3}deg)`;
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (y0 == null) return;
    y0 = null;
    if (dist < 70 || !cur) return reset();
    refresh(cur);
  });
  function refresh(p, btn) {
    busy = true;
    ptr.style.transition = "transform .25s, opacity .2s"; ptr.style.opacity = "1"; ptr.style.transform = "translateY(18px)"; ptr.classList.add("spin");
    btn?.classList.add("turn");
    try { navigator.vibrate?.(10); } catch {}
    const run = p.quiet ? Promise.race([Promise.resolve().then(p.quiet), wait(7000)]) : behindGlass(p.el, p.job);
    Promise.all([Promise.resolve(run).catch(() => {}), btn && wait(500)]).finally(() => setTimeout(() => { ptr.classList.remove("spin"); btn?.classList.remove("turn"); reset(); busy = false; }, 250));
  }
  // the same from a button: pressing Feed while the feed is open (app.js, the bar at the bottom)
  window.refreshPage = (btn) => { const p = busy ? null : plan(); if (p) refresh(p, btn); };

  /* ---------- 18) 📐 iPhone: a post always fills the whole screen. Sometimes the iPhone leaves the feed standing between two posts
     (a tap that stops the movement, a second finger, another page opened while it still moves). When nothing moves and no finger is
     on it, the nearest post slides into its place. ---------- */
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) {
    let fingers = 0, touchAt = 0, t = 0, tries = 0;
    const list = () => document.querySelector("#post-viewer .pv-list") || (typeof currentTab !== "undefined" && currentTab === "feed" ? $id("tab-feed") : null);
    // how far the nearest post is from its place (0 = right; null = nothing to do now)
    const off = (box) => {
      const h = box?.clientHeight, first = h && box.querySelector(".reel"); if (!first) return null;
      const y = box.scrollTop, max = box.scrollHeight - h, top = box.getBoundingClientRect().top, kids = first.parentElement.children;
      if (y <= 0 || y >= max) return null;   // the first / last post, or the bounce at the end
      const i = Math.round(y / (first.offsetHeight || h)); let d = null;
      for (const k of [i - 1, i, i + 1]) { const r = kids[k]?.getBoundingClientRect(); if (r?.height && (d === null || Math.abs(r.top - top) < Math.abs(d))) d = r.top - top; }
      return d === null ? null : Math.max(-y, Math.min(max - y, d));
    };
    const held = () => fingers > 0 && Date.now() - touchAt < 8000;
    const soon = (ms) => { clearTimeout(t); t = setTimeout(look, ms); };
    function look() {
      const box = list(); if (!box || document.hidden || held()) return;
      const d = off(box), y = box.scrollTop;
      if (d === null || Math.abs(d) < 2) { tries = 0; return; }
      clearTimeout(t);
      t = setTimeout(() => {   // still at the same place a moment later: it really stands there (it is not just moving slowly)
        if (list() !== box || held()) return;
        if (Math.abs(box.scrollTop - y) > 0.5) return soon(160);
        if (++tries > 4) return;   // never an endless fight with the phone
        const to = Math.round(y + (off(box) || 0));
        if (tries === 1) box.scrollTo({ top: to, behavior: "smooth" });
        else { box.style.scrollSnapType = "none"; box.scrollTop = to; void box.offsetHeight; box.style.scrollSnapType = ""; }
        soon(650);
      }, Math.abs(d) < 24 ? 700 : 320);   // (the end of a swipe is very slow: the last few points looked like standing still after 0.13 s, and this pushed the post while the iPhone was still moving it)
    }
    const finger = (e) => { fingers = e.touches.length; touchAt = Date.now(); if (e.type === "touchstart") tries = 0; if (!fingers) soon(180); };
    for (const ev of ["touchstart", "touchend", "touchcancel"]) document.addEventListener(ev, finger, { capture: true, passive: true });
    document.addEventListener("scroll", (e) => { if (e.target.id === "tab-feed" || e.target.classList?.contains("pv-list")) soon(160); }, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { fingers = 0; tries = 0; soon(300); } });
    setInterval(() => { if (!document.hidden && !held()) look(); }, 1500);   // whatever the reason was
  }

  /* ---------- 17) ✔️ verified people ---------- */
  try { window.VF_IDS = new Set(JSON.parse(localStorage.getItem("vf_ids") || "[]")); } catch { window.VF_IDS = new Set(); }
  async function loadVerified() {
    if (typeof sb === "undefined" || !sb) return void setTimeout(loadVerified, 1000);
    try {
      const { data, error } = await sb.rpc("verified_ids");
      if (error || !Array.isArray(data)) return;   // update-52 not run yet: no badges, nothing breaks
      const ids = data.map((x) => (typeof x === "string" ? x : x && (x.verified_ids || x.id))).filter(Boolean);
      window.VF_IDS = new Set(ids);
      try { localStorage.setItem("vf_ids", JSON.stringify(ids.slice(0, 3000))); } catch {}
    } catch {}
  }
  loadVerified();
  setInterval(loadVerified, 10 * 60e3);

  // 📶 measure the internet (iPhones don't tell us): the time our database answers took.
  // Slow → next time videos wait until they are on screen and nothing big is downloaded early (app.js slowNet).
  function measureNet() {
    try {
      const host = typeof CONFIG !== "undefined" ? new URL(CONFIG.SUPABASE_URL).host : "";
      const list = performance.getEntriesByType("resource").filter((r) => host && r.name.includes(host) && r.name.includes("/rest/v1/") && r.duration > 0).slice(-12);
      if (list.length < 3) return;
      const ms = list.map((r) => r.duration).sort((a, b) => a - b)[Math.floor(list.length / 2)];   // the middle one, not one unlucky request
      localStorage.setItem("lt_slow", ms > 1800 ? "1" : "0");
      document.documentElement.classList.toggle("slow-net", ms > 1800);
      const c = navigator.connection;   // the running app changes too, at once (before: only at the next opening)
      slowNet = ms > 1800 || !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || "")));
      tellSw();
    } catch {}
  }
  [5000, 15000, 40000].forEach((ms) => setTimeout(measureNet, ms));
  setInterval(measureNet, 60e3);
  try { if (localStorage.getItem("lt_slow") === "1") document.documentElement.classList.add("slow-net"); } catch {}
  // tell the service worker too, so it doesn't download the big gift videos on weak internet
  const tellSw = () => {
    try {
      const slow = localStorage.getItem("lt_slow") === "1";
      caches.open("lt-prefs").then((c) => c.put("net.json", new Response(JSON.stringify({ slow }), { headers: { "Content-Type": "application/json" } }))).catch(() => {});
      navigator.serviceWorker?.controller?.postMessage({ type: "net", slow });
    } catch {}
  };
})();
