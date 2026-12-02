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

  /* ---------- 7) pull to refresh ---------- */
  const CAN = new Set(["rooms", "chats", "me", "ranking", "partners"]);
  const ptr = document.createElement("div");
  ptr.id = "ptr"; ptr.setAttribute("aria-hidden", "true");
  ptr.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(ptr);
  let y0 = null, x0 = 0, dist = 0, busy = false;
  const mainOpen = () => { const m = document.getElementById("screen-main"); return m && !m.hidden; };
  const okHere = (target) =>
    !busy && mainOpen() && typeof currentTab !== "undefined" && CAN.has(currentTab) && (window.scrollY || 0) <= 0 &&
    document.getElementById("sheet")?.hidden !== false && !target.closest("input, textarea, select, #sheet, .chips, .friends-strip");
  const reset = () => { ptr.style.transition = "transform .3s, opacity .3s"; ptr.style.opacity = "0"; ptr.style.transform = "translateY(-70px)"; };
  document.addEventListener("touchstart", (e) => {
    y0 = null;
    if (e.touches.length !== 1 || !okHere(e.target)) return;
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dist = 0;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (y0 == null) return;
    const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (dx > Math.abs(dy) || (window.scrollY || 0) > 0) { y0 = null; reset(); return; }   // sideways swipe or scrolling: not a pull
    dist = Math.max(0, Math.min(150, dy * 0.5));
    ptr.style.transition = "none";
    ptr.style.opacity = String(Math.min(1, dist / 60));
    ptr.style.transform = `translateY(${dist - 60}px) rotate(${dist * 3}deg)`;
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (y0 == null) return;
    y0 = null;
    if (dist < 70) return reset();
    busy = true;
    ptr.style.transition = "transform .25s"; ptr.style.transform = "translateY(18px)"; ptr.classList.add("spin");
    try { navigator.vibrate?.(10); } catch {}
    Promise.resolve().then(() => (typeof renderTab === "function" ? renderTab(true) : null)).catch(() => {})
      .finally(() => setTimeout(() => { ptr.classList.remove("spin"); reset(); busy = false; }, 500));
  });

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
})();
