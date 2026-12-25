/* 👑 New look (new-look.css): gold dust that drifts slowly behind the pages, and the look picker in ⚙️ Settings.
   The choice is kept on the phone (localStorage "lt_look"): "old" = the old look, 0–4 = the new look with that gem colour. */
(() => {
  const GEMS = [
    { n: { en: "Gold", ckb: "زێڕ", ar: "ذهب" }, a: "#f5c95a", d: "#8a5b12" },
    { n: { en: "Ruby", ckb: "یاقووت", ar: "ياقوت" }, a: "#ff2d55", d: "#7a0020" },
    { n: { en: "Emerald", ckb: "زمرووت", ar: "زمرد" }, a: "#14c47a", d: "#05502e" },
    { n: { en: "Sapphire", ckb: "یاقووتی شین", ar: "ياقوت أزرق" }, a: "#2f6bff", d: "#0a1f6e" },
    { n: { en: "Amethyst", ckb: "ئەمێتیست", ar: "جمشت" }, a: "#a855f7", d: "#3b0a6e" },
  ];
  const W = {
    en: { nl_look: "👑 Look", nl_old: "Old look", nl_on: "New look is on", nl_off: "Old look is back" },
    ckb: { nl_look: "👑 شێواز", nl_old: "شێوازی کۆن", nl_on: "شێوازی نوێ چالاک کرا", nl_off: "شێوازی کۆن گەڕایەوە" },
    ar: { nl_look: "👑 المظهر", nl_old: "المظهر القديم", nl_on: "تم تفعيل المظهر الجديد", nl_off: "عاد المظهر القديم" },
  };
  try { for (const [l, o] of Object.entries(W)) if (typeof I18N !== "undefined" && I18N[l]) Object.assign(I18N[l], o); } catch {}
  const tr = (k) => { try { return t(k); } catch { return W.en[k]; } };
  const lang = () => { try { return uiLang; } catch { return "en"; } };

  const get = () => { try { return localStorage.getItem("lt_look"); } catch { return null; } };
  const root = document.documentElement;
  function apply(v) {
    const old = v === "old";
    root.classList.toggle("nl", !old);
    const g = GEMS[Number(v) || 0] || GEMS[0];
    root.style.setProperty("--nlgem", g.a); root.style.setProperty("--nlgemd", g.d);
    if (old) stopDust(); else startDust();
  }

  // ✨ gold dust (not on weaker phones, not with "reduce motion", paused when the app is in the background or a live / the feed is open)
  let cv = null, cx = null, P = [], raf = 0, w = 0, h = 0;
  const quiet = () => root.classList.contains("lowend") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() {
    if (!cv) return;
    const r = Math.min(2, devicePixelRatio || 1);
    w = cv.width = innerWidth * r; h = cv.height = innerHeight * r;
    P = Array.from({ length: innerWidth < 500 ? 34 : 54 }, () => ({ x: Math.random() * w, y: Math.random() * h, s: (Math.random() * 1.5 + .4) * r, v: (Math.random() * .22 + .06) * r, a: Math.random() * 6.3 }));
  }
  function busy() {
    const room = document.getElementById("screen-room");
    return document.hidden || (room && !room.hidden) || document.getElementById("screen-main")?.classList.contains("feed-mode");
  }
  // 🔋 the dust drifts very slowly, so 15 pictures a second look the same as 60–120 and spare the battery
  // (each one also made the phone blur every glass card again); while it is not seen it only looks twice a second
  const next = (ms) => { raf = setTimeout(() => requestAnimationFrame(frame), ms); };
  let last = 0;
  function frame(tm) {
    if (!raf) return;   // stopped meanwhile
    if (busy()) { if (cv.style.visibility !== "hidden") { cx.clearRect(0, 0, w, h); cv.style.visibility = "hidden"; } last = 0; return next(500); }
    next(60);
    const k = last ? Math.min(8, (tm - last) / 16.7) : 1; last = tm;   // the same speed on every phone
    cv.style.visibility = "";
    cx.clearRect(0, 0, w, h);
    const light = root.getAttribute("data-theme") === "light" || (!root.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: light)").matches);
    cx.fillStyle = light ? "#c48a2a" : "#f5c95a";
    for (const p of P) {
      p.y -= p.v * k; p.x += Math.sin(tm / 2200 + p.a) * .18 * k;
      if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
      cx.globalAlpha = (light ? .25 : .3) + .3 * Math.sin(tm / 800 + p.a);
      cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.3); cx.fill();
    }
  }
  function startDust() {
    if (quiet() || raf) return;
    if (!cv) { cv = document.createElement("canvas"); cv.id = "nl-dust"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv); cx = cv.getContext("2d"); addEventListener("resize", size); }
    size(); next(0);
  }
  function stopDust() { clearTimeout(raf); raf = 0; if (cx) cx.clearRect(0, 0, w, h); }

  function set(v) {
    try { localStorage.setItem("lt_look", v); } catch {}
    apply(v);
    document.querySelectorAll("#nl-pick button").forEach((b) => b.classList.toggle("on", b.dataset.look === v));
    try { navigator.vibrate?.(8); } catch {}
    try { toast(tr(v === "old" ? "nl_off" : "nl_on")); } catch {}
  }

  window.NewLook = {
    // the row in ⚙️ Settings: 5 gems + "Old look"
    rowHtml() {
      const cur = get() || "0", L = lang();
      return `<div class="sp-row"><span>${tr("nl_look")}</span><span class="nl-pick" id="nl-pick">
        ${GEMS.map((g, i) => `<button type="button" data-look="${i}" class="${cur === String(i) ? "on" : ""}" title="${g.n[L] || g.n.en}" aria-label="${g.n[L] || g.n.en}"
          style="background:radial-gradient(circle at 35% 30%,#fff,${g.a} 45%,${g.d})"></button>`).join("")}
        <button type="button" data-look="old" class="old ${cur === "old" ? "on" : ""}">${tr("nl_old")}</button></span></div>`;
    },
    wire() { document.getElementById("nl-pick")?.addEventListener("click", (e) => { const b = e.target.closest("[data-look]"); if (b) set(b.dataset.look); }); },
    set,
  };
  apply("0");   // 👑 one look for everyone: gold (the old look and the other gem colours are gone)
})();
