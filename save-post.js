/* =====================================================================
   ⬇️ Download a post (photo or video): hold a finger on it (share · download), or use its ⋯ menu (feed-plus.js).
   The Learn Together logo and the name of the person who posted it are drawn small INTO the saved picture / video.
   Everything happens on the phone of the person who saves it; nothing extra is stored on the server.
   What the poster changed in the editor counts here too: cut parts and removed sound are never in the saved file.
   Uses globals: feedCache, profileCache, getProfile, safeVideo, safeAvatar, posterOf, VideoLight, PostEditor, openSheet, pauseReels, t, esc, toast
   ===================================================================== */
(() => {
  const W = {
    en: { sp_dl: "Download", sp_wait: "Getting it ready…", sp_ready: "Ready to save", sp_save: "Save to phone", sp_done: "Saved ✓", sp_fail: "This phone couldn't prepare the video", sp_keep: "Keep the app open until it is ready" },
    ckb: { sp_dl: "داگرتن", sp_wait: "ئامادە دەکرێت…", sp_ready: "ئامادەیە بۆ پاشەکەوت", sp_save: "پاشەکەوتی بکە لە مۆبایل", sp_done: "پاشەکەوت کرا ✓", sp_fail: "ئەم مۆبایلە نەیتوانی ڤیدیۆکە ئامادە بکات", sp_keep: "ئەپەکە دامەخە تا ئامادە دەبێت" },
    ar: { sp_dl: "تنزيل", sp_wait: "جارٍ التجهيز…", sp_ready: "جاهز للحفظ", sp_save: "احفظ في الهاتف", sp_done: "تم الحفظ ✓", sp_fail: "لم يتمكن هذا الهاتف من تجهيز الفيديو", sp_keep: "أبقِ التطبيق مفتوحاً حتى يجهز" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  const LIB = "https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/dist/bundles/mediabunny.min.mjs";   // the same one video-light.js uses
  const platform = (() => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.getPlatform() : "web"; } catch { return "web"; } })();
  const isIOS = platform === "ios" || /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const canShareFile = (f) => { try { return !!navigator.canShare?.({ files: [f] }); } catch { return false; } };
  // the Android app cannot save files yet (its web view has no download): no button there
  const can = (post) => !window.PostStudio?.noDownload(post) && (platform !== "android" || canShareFile(new File(["x"], "x.jpg", { type: "image/jpeg" }))) &&
    !!(safeVideo(post.video_url) ? typeof VideoEncoder !== "undefined" : post.image_url && safeAvatar(post.image_url));

  /* ---------- the small mark: logo + Learn Together + @name ---------- */
  function drawLogo(g, cx, cy, r) {
    const gold = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gold.addColorStop(0, "#b8862b"); gold.addColorStop(.35, "#f5c95a"); gold.addColorStop(.55, "#fff6d6"); gold.addColorStop(1, "#d9a441");
    g.save();
    g.fillStyle = "rgba(10,8,6,.78)"; g.beginPath(); g.arc(cx, cy, r * .78, 0, 7); g.fill();
    g.shadowColor = "transparent"; g.strokeStyle = gold;
    g.lineWidth = r * .075; g.beginPath(); g.arc(cx, cy, r * .78, 0, 7); g.stroke();
    g.lineWidth = r * .045;
    for (const a of [-20, 25]) { g.beginPath(); g.ellipse(cx, cy, r, r * .36, a * Math.PI / 180, 0, 7); g.stroke(); }
    g.fillStyle = gold; g.font = `900 ${r * .74}px Cinzel,"Times New Roman",serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "ltr";
    g.fillText("LT", cx, cy + r * .04);
    g.restore();
  }
  function drawMark(g, w, h, name) {
    const f = Math.max(11, Math.min(w, h) * .032), r = f * 1.35, m = f * 1.1, x = m + r * 2 + f * .5, cy = h - m - r;
    const fam = getComputedStyle(document.body).fontFamily;
    let n = [...String(name || "").replace(/\s+/g, " ").trim()]; n = n.length > 26 ? n.slice(0, 25).join("") + "…" : n.join("");
    g.save();
    g.globalAlpha = .93; g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = f * .45; g.shadowOffsetY = f * .06;
    drawLogo(g, m + r, cy, r);
    g.textAlign = "left"; g.textBaseline = "middle"; g.direction = "ltr"; g.fillStyle = "#fff";
    g.font = `900 ${f * .82}px Cinzel,"Times New Roman",serif`; g.fillText("Learn Together", x, cy - f * .62);
    g.font = `700 ${f}px ${fam}`; if (n) g.fillText("@\u2068" + n + "\u2069", x, cy + f * .62, w - x - m);
    g.restore();
  }
  // the words the poster put on the picture (same places as post-editor.js shows them)
  function drawTexts(g, w, h, texts) {
    const fam = getComputedStyle(document.body).fontFamily;
    for (const x of texts || []) {
      const f = x.f * w, max = Math.min(.88 * w, w * (1 - x.x / 100)) - f, box = x.st === "boxed";
      g.save(); g.font = `900 ${f}px ${fam}`; g.textAlign = "center"; g.textBaseline = "middle";
      g.direction = /[\u0590-\u08ff]/.test(x.s) ? "rtl" : "ltr";
      const lines = [], wide = (s) => g.measureText(s).width > max;
      for (const par of x.s.split("\n")) {
        let line = "";
        for (let word of par.split(" ")) {
          if (line && wide(line + " " + word)) { lines.push(line); line = ""; }
          while (wide(word) && [...word].length > 1) { const c = [...word]; let k = c.length - 1; while (k > 1 && wide(c.slice(0, k).join(""))) k--; lines.push(c.slice(0, k).join("")); word = c.slice(k).join(""); }
          line = line ? line + " " + word : word;
        }
        lines.push(line);
      }
      const lh = f * 1.35, bw = Math.max(...lines.map((l) => g.measureText(l).width)) + f, bh = lh * lines.length + f * .4, cx = x.x / 100 * w, cy = x.y / 100 * h;
      if (box) { g.fillStyle = x.c; g.beginPath(); if (g.roundRect) g.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, f * .45); else g.rect(cx - bw / 2, cy - bh / 2, bw, bh); g.fill(); }
      else { g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = f * .15; g.shadowOffsetY = f * .05; }
      const c = parseInt(x.c.slice(1), 16), light = ((c >> 16) * 299 + ((c >> 8) & 255) * 587 + (c & 255) * 114) / 1000 > 150;
      g.fillStyle = box ? (light ? "#0b1512" : "#fff") : x.c;
      lines.forEach((l, i) => g.fillText(l, cx, cy - bh / 2 + f * .2 + lh * (i + .5)));
      g.restore();
    }
  }
  function overlay(w, h, name, texts) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    drawTexts(g, w, h, texts); drawMark(g, w, h, name); return c;
  }

  /* ---------- photo ---------- */
  async function photo(url, name, edit) {
    const res = await fetch(url); if (!res.ok) throw new Error("photo " + res.status);
    const src = URL.createObjectURL(await res.blob());
    try {
      const im = new Image(); im.src = src; await im.decode();
      const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0);
      g.drawImage(overlay(c.width, c.height, name, edit?.texts), 0, 0);
      const out = await new Promise((ok) => c.toBlob(ok, "image/jpeg", .93)); if (!out) throw new Error("photo");
      return out;
    } finally { URL.revokeObjectURL(src); }
  }

  /* ---------- video ---------- */
  // from this phone if it is already here, else the light copy (little internet), else the original
  async function getVideo(url, onPart, signal) {
    try { const hit = await (await caches.open("lt-videos-v1")).match(url); if (hit) return await hit.blob(); } catch {}
    let res = null; const light = window.VideoLight?.lightOf(url);
    if (light) { try { res = await fetch(light, { signal }); } catch (e) { if (signal.aborted) throw e; } }
    if (!res?.ok) res = await fetch(url, { signal });
    if (!res.ok) throw new Error("video " + res.status);
    const all = Number(res.headers.get("content-length")) || 0; if (!all || !res.body) return res.blob();
    const parts = [], rd = res.body.getReader(); let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onPart(got / all); }
    return new Blob(parts, { type: "video/mp4" });
  }
  async function video(file, name, edit, onPart, job, raw) {
    const M = await import(LIB);
    const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
    const vt = await input.getPrimaryVideoTrack(), at = await input.getPrimaryAudioTrack(); if (!vt) throw new Error("no picture");
    const even = (n) => Math.max(2, Math.round(n / 2) * 2), k = Math.min(1, 1080 / Math.min(vt.displayWidth, vt.displayHeight));
    const film = (await window.PostStudio?.film(raw, vt.displayWidth * k, vt.displayHeight * k)) || null;   // made in the new editor: drawn as in the feed
    const w = film?.w || even(vt.displayWidth * k), h = film?.h || even(vt.displayHeight * k), top = overlay(w, h, name, edit?.texts);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { alpha: false });
    const target = new M.BufferTarget(), output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const conv = await M.Conversion.init({
      input, output, ...(edit?.b ? { trim: { start: edit.a || 0, end: edit.b } } : {}),
      video: { ...(film ? { width: even(vt.displayWidth * k) } : { width: w, height: h, fit: "contain" }), codec: "avc", bitrate: Math.round(Math.min(6e6, Math.max(9e5, w * h * 3))), forceTranscode: true, allowRotationMetadata: false,
        processedWidth: w, processedHeight: h, process: async (s) => { if (film) await film.draw(g, s); else s.draw(g, 0, 0, w, h); g.drawImage(top, 0, 0); return c; } },
      audio: edit?.mute ? { discard: true } : { codec: "aac" },
    });
    if (!conv.isValid) throw new Error("not possible");
    if (at && !edit?.mute && conv.discardedTracks.some((d) => d.track === at)) throw new Error("no sound");   // never save it silent by mistake
    conv.onProgress = onPart; job.cancel = () => conv.cancel().catch(() => {});
    if (job.off) throw new Error("stopped");
    await conv.execute();
    return new Blob([target.buffer], { type: "video/mp4" });
  }

  /* ---------- the sheet ---------- */
  async function open(post) {
    const vid = safeVideo(post.video_url), edit = window.PostEditor?.clean(post.edit) || null, stop = new AbortController(), job = { off: false, cancel: null };
    try { pauseReels(); } catch {}
    openSheet(`<div id="sp"><h1>${esc(t("sp_dl"))}</h1><div class="sp-pic"></div><p class="sp-st" role="status">${esc(t("sp_wait"))}</p>
      <div class="sp-bar"><i></i></div><p class="sp-keep">${vid ? esc(t("sp_keep")) : ""}</p><button type="button" class="sp-go" hidden>${esc(t("sp_save"))}</button></div>`);
    const box = document.getElementById("sp"), sheet = document.getElementById("sheet"), $ = (s) => box.querySelector(s);
    let href = "";
    const end = () => { if (job.off) return; job.off = true; ob.disconnect(); stop.abort(); job.cancel?.(); if (href) setTimeout(() => URL.revokeObjectURL(href), 60e3); };
    const ob = new MutationObserver(() => { if (sheet.hidden || !box.isConnected) end(); });   // closed → stop working
    ob.observe(sheet, { attributes: true, attributeFilter: ["hidden"], childList: true, subtree: true });
    const bar = (p) => { $(".sp-bar i").style.width = Math.round(p * 100) + "%"; };
    try {
      const who = profileCache.get(post.user_id) || (await getProfile(post.user_id)) || {}, name = who.name || "";
      try { await Promise.race([document.fonts.load('900 20px Cinzel', "LT"), new Promise((r) => setTimeout(r, 2500))]); } catch {}
      bar(.05);
      const blob = vid ? await video(await getVideo(vid, (p) => bar(.05 + p * .3), stop.signal), name, edit, (p) => bar(.35 + p * .65), job, post.edit) : await photo(post.image_url, name, edit);
      if (job.off) return;
      const file = new File([blob], `learn-together-${post.id}.${vid ? "mp4" : "jpg"}`, { type: blob.type });
      href = URL.createObjectURL(blob);
      $(".sp-pic").innerHTML = vid ? `<video src="${href}" controls playsinline loop></video>` : `<img alt="" src="${href}">`;
      $(".sp-st").textContent = t("sp_ready"); $(".sp-bar").hidden = true; $(".sp-keep").hidden = true; $(".sp-go").hidden = false;
      // a tap is needed here: phones only allow saving right after a touch
      $(".sp-go").addEventListener("click", async () => {
        if ((isIOS || platform === "android") && canShareFile(file)) {   // iPhone: its own menu with "Save Image / Save Video"
          try { await navigator.share({ files: [file] }); } catch (e) { if (e?.name !== "AbortError") toast(t("error") + (e?.message || e)); }
          return;
        }
        const a = document.createElement("a"); a.href = href; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast(t("sp_done"));
      });
    } catch (e) {
      if (job.off) return;
      console.warn("save post", e); end();
      $(".sp-bar").hidden = true; $(".sp-keep").hidden = true; $(".sp-st").textContent = vid ? t("sp_fail") : t("photoFail") + (e?.message || e);
    }
  }

  /* ---------- hold a finger on a photo / video → share · download ---------- */
  const HOLD_MS = 450, HOLD_ON = ".reel[data-post], [data-post] .post-img, [data-post] .post-video, [data-post] .pz-in";
  let timer = 0, from = null, held = false;   // held: the menu came from this touch, so lifting the finger must not press anything
  function postAt(el) {
    if (!el?.closest || el.closest("button, a, input, textarea, .reel-rail, .reel-info") || !el.closest(HOLD_ON)) return null;
    return feedCache.get(Number(el.closest("[data-post]").dataset.post)) || null;
  }
  function holdMenu(post) {
    clearTimeout(timer); held = true; from = null;
    try { navigator.vibrate?.(15); } catch {}
    openSheet(`<div class="sp-hold"><button type="button" data-h="share"><span>↪️</span>${esc(t("share"))}</button>${can(post) ? `<button type="button" data-h="dl"><span>⬇️</span>${esc(t("sp_dl"))}</button>` : ""}</div>`);
    document.querySelector(".sp-hold").addEventListener("click", (e) => {
      const k = e.target.closest("[data-h]")?.dataset.h; if (!k) return;
      if (k === "share") sharePost(post.id); else open(post);
    });
  }
  document.addEventListener("pointerdown", (e) => {
    held = false; clearTimeout(timer); from = null;
    if (!e.isPrimary || e.button) return;
    const post = postAt(e.target); if (!post) return;
    from = { x: e.clientX, y: e.clientY }; timer = setTimeout(() => { if (from) holdMenu(post); }, HOLD_MS);
  }, true);
  const drop = () => { clearTimeout(timer); from = null; };
  document.addEventListener("pointermove", (e) => { if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) drop(); }, true);
  for (const ev of ["pointerup", "pointercancel", "scroll"]) document.addEventListener(ev, drop, true);
  document.addEventListener("click", (e) => { if (held) { held = false; e.preventDefault(); e.stopPropagation(); } }, true);
  // the phone's own "save image" menu would save it without the name: ours comes instead
  document.addEventListener("contextmenu", (e) => { const post = postAt(e.target); if (!post) { if (held) e.preventDefault(); return; } e.preventDefault(); if (!held) holdMenu(post); }, true);

  const css = document.createElement("style");
  css.textContent = `
.reel,.post-img,.post-video{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.sp-hold{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:12px;padding:6px 0 4px}
.sp-hold button{display:grid;justify-items:center;gap:8px;padding:20px 8px;border:1px solid var(--line);border-radius:20px;background:var(--soft);color:var(--ink);font:inherit;font-size:16px;font-weight:800;cursor:pointer}
.sp-hold span{font-size:30px;line-height:1.2}
#sp{display:grid;gap:10px;text-align:center}#sp h1{margin:0}#sp p{margin:0}
#sp .sp-pic img,#sp .sp-pic video{display:block;max-width:100%;max-height:52vh;margin:0 auto;border-radius:16px;background:#000}
#sp .sp-st{font-weight:800}#sp .sp-keep{font-size:14px;color:var(--muted)}
#sp .sp-bar{height:8px;border-radius:8px;background:var(--soft);overflow:hidden;margin:4px 0}
#sp .sp-bar i{display:block;height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#c08a2c,#f5c95a,#fff4c9);transition:width .25s}
#sp .sp-go{min-height:54px;border:0;border-radius:18px;background:linear-gradient(160deg,#fff4c9,#f5c95a 42%,#c08a2c);color:#2a1a00;font:inherit;font-weight:800;font-size:17px;cursor:pointer}`;
  document.head.appendChild(css);

  window.SavePost = { can, open, _photo: photo, _video: video };
})();
