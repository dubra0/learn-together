/* =====================================================================
   🚀 A post is sent behind the page. "Publish" closes the page at once and the feed opens; a small gold ring says how much has gone.
   • the film starts to go while the person still writes the words (post-studio.js calls open() + add() when the last page opens)
   • everything that is not sent yet is kept on the phone (IndexedDB "lt-send"): after a closed app or a lost connection it goes on
   • a big film goes in parts of 6 MB (the "tus" way of Supabase), so a broken connection never starts it again from the beginning
   • in the phone apps (from build 1.6 on) the phone itself sends the files and writes the post (native/PostSendPlugin.swift,
     native-android/PostSendPlugin.java): it goes on outside the app, and the notification shade shows the percent.
     An older app or the website: this file does it all, and on Android's browsers a silent notification shows the percent.
   Uses globals: sb, me, CONFIG, I18N, t, esc, feedCache, profileCache, profile, VideoLight, openPostById
   ===================================================================== */
(() => {
  const K = "title gone done net bad again see ask yes no".split(" ");
  const W = {
    en: "Sending your post|{n}% sent|Your post is up|Waiting for the internet|Your post could not be sent|Try again|View|Stop sending?|Yes|No",
    ckb: "پۆستەکەت دەنێردرێت|{n}٪ ڕۆشتووە|پۆستەکەت دانرا|چاوەڕێی ئینتەرنێت|پۆستەکەت نەنێردرا|دووبارە|بینین|ناردنەکە ڕابگیرێت؟|بەڵێ|نەخێر",
    ar: "يتم إرسال منشورك|تم إرسال {n}٪|تم نشر منشورك|بانتظار الإنترنت|تعذر إرسال منشورك|إعادة|عرض|إيقاف الإرسال؟|نعم|لا",
    tr: "Gönderin yükleniyor|%{n} gönderildi|Gönderin yayında|İnternet bekleniyor|Gönderin yüklenemedi|Tekrar dene|Gör|Gönderme dursun mu?|Evet|Hayır",
    fa: "پست شما فرستاده می‌شود|{n}٪ فرستاده شد|پست شما منتشر شد|در انتظار اینترنت|پست شما فرستاده نشد|دوباره|دیدن|فرستادن متوقف شود؟|بله|نه",
    de: "Dein Beitrag wird gesendet|{n} % gesendet|Dein Beitrag ist online|Warten auf Internet|Dein Beitrag wurde nicht gesendet|Nochmal|Ansehen|Senden stoppen?|Ja|Nein",
    fr: "Envoi de ton post|{n} % envoyés|Ton post est en ligne|En attente d'internet|Ton post n'a pas été envoyé|Réessayer|Voir|Arrêter l'envoi ?|Oui|Non",
    es: "Enviando tu publicación|{n} % enviado|Tu publicación está en línea|Esperando internet|No se pudo enviar tu publicación|Otra vez|Ver|¿Parar el envío?|Sí|No",
  };
  for (const [l, a] of Object.entries(W)) { try { if (I18N[l]) a.split("|").forEach((x, i) => { I18N[l]["sd_" + K[i]] = x; }); } catch {} }
  const w = (k, v) => t("sd_" + k, v), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const C = window.Capacitor, N = (() => { try { return (C?.isNativePlatform?.() && C.Plugins?.PostSend) || null; } catch { return null; } })();
  const inApp = (() => { try { return !!C?.isNativePlatform?.(); } catch { return false; } })();
  const PART = 6 * 1024 * 1024, ONE_GO = 12e6, RATE = "lt_up_rate";
  const NET = () => Object.assign(new Error("internet"), { net: true }), STOP = () => Object.assign(new Error("stopped"), { stop: true }), DEAD = (m) => Object.assign(new Error(m || "error"), { dead: true });
  // the internet is away: try again after a moment, or at once when the phone says it is back
  const nap = (ms) => new Promise((r) => { const f = () => { clearTimeout(tm); removeEventListener("online", f); r(); }, tm = setTimeout(f, ms); addEventListener("online", f); });

  /* ---------- what is not sent yet stays on the phone ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open("lt-send", 1); r.onupgradeneeded = () => { r.result.createObjectStore("jobs", { keyPath: "id" }); r.result.createObjectStore("blobs"); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  async function box(name, mode, fn) { try { const d = await db(); return await new Promise((ok, no) => { const x = d.transaction(name, mode), q = fn(x.objectStore(name)); x.oncomplete = () => ok(q?.result); x.onerror = x.onabort = () => no(x.error); }); } catch (e) { console.warn("send box", e); return null; } }
  function keep(job) {
    if (job.gone) return; const files = {}; for (const [k, f] of Object.entries(job.files)) files[k] = { b: f.b, p: f.p, t: f.t, opt: f.opt, raw: f.raw, ok: f.ok, skip: f.skip, url: f.url, size: f.blob?.size || f.size || 0 };
    return box("jobs", "readwrite", (s) => s.put({ id: job.id, uid: job.uid, at: job.at, row: job.row, link: job.link, thumb: job.thumb, light: job.light, tried: job.tried, files }));
  }
  const keepBlob = (job, k) => (job.gone ? null : box("blobs", "readwrite", (s) => s.put(job.files[k].blob, job.id + "/" + k)));
  async function forget(job) { job.gone = true; jobs.delete(job.id); await box("jobs", "readwrite", (s) => s.delete(job.id)); await box("blobs", "readwrite", (s) => s.delete(IDBKeyRange.bound(job.id + "/", job.id + "/\uffff"))); }

  /* ---------- one file to Supabase, from this page ---------- */
  async function pass(min = 0) {
    let s = (await sb.auth.getSession()).data?.session; if (!s) throw NET();
    if (min && s.expires_at * 1000 - Date.now() < min) s = (await sb.auth.refreshSession()).data?.session || s;
    return s.access_token;
  }
  function ask(job, method, url, head, body, on) {
    return new Promise((ok, no) => {
      if (job.off) return no(STOP());
      const x = new XMLHttpRequest(); let tm = 0; const beat = () => { clearTimeout(tm); tm = setTimeout(() => x.abort(), 60e3); }, end = () => { clearTimeout(tm); job.live.delete(x); };
      x.open(method, url); for (const [k, v] of Object.entries(head)) x.setRequestHeader(k, v); beat();
      if (on) x.upload.onprogress = (p) => { beat(); job.net = false; on(p.loaded); };
      x.onload = () => { end(); ok({ s: x.status, text: x.responseText || "", h: (n) => x.getResponseHeader(n) }); }; x.onerror = x.onabort = () => { end(); no(job.off ? STOP() : NET()); };
      job.live.add(x); x.send(body || null);
    });
  }
  async function judge(r, f) {   // a refused answer: is it worth another try?
    if (r.s === 401 || /jwt|jws|claim timestamp|expired|invalid.{0,12}token/i.test(r.text)) { if ((f.auth = (f.auth || 0) + 1) > 3) throw DEAD("sign in"); await sb.auth.refreshSession().catch(() => {}); throw NET(); }
    if (!r.s || r.s === 408 || r.s === 429 || r.s >= 500) throw NET();
    let m = ""; try { m = JSON.parse(r.text).message; } catch {} throw DEAD(m || "error " + r.s);
  }
  const there = (r) => /already exists|duplicate/i.test(r.text);   // (the file arrived, only the answer was lost: its name is used once)
  const head = async () => ({ authorization: "Bearer " + (await pass()), apikey: CONFIG.SUPABASE_KEY });
  const DIRECT = CONFIG.SUPABASE_URL.replace(/^(https:\/\/[a-z0-9]+)\.supabase\.co/, "$1.storage.supabase.co"); let alt = false;
  const b64 = (s) => btoa(s), objUrl = (f) => `${CONFIG.SUPABASE_URL}/storage/v1/object/${f.b}/${f.p}`;
  async function whole(job, f) {
    const r = await ask(job, "POST", objUrl(f), { ...(await head()), "content-type": f.t, "cache-control": "max-age=604800", "x-upsert": "false" }, f.blob, (n) => gone(job, f, n));
    if ((r.s >= 200 && r.s < 300) || there(r)) return; await judge(r, f);
  }
  async function parts(job, f) {
    const T = { "tus-resumable": "1.0.0" }, size = f.blob.size; let at = 0;
    if (f.url) { const r = await ask(job, "HEAD", f.url, { ...(await head()), ...T }); if (r.s >= 200 && r.s < 300) at = Number(r.h("upload-offset")) || 0; else { f.url = ""; if (!r.s || r.s >= 500) throw NET(); } }
    if (!f.url) {
      const meta = Object.entries({ bucketName: f.b, objectName: f.p, contentType: f.t, cacheControl: "604800" }).map(([k, v]) => k + " " + b64(v)).join(","), base = (alt ? CONFIG.SUPABASE_URL : DIRECT) + "/storage/v1/upload/resumable";
      let r; try { r = await ask(job, "POST", base, { ...(await head()), ...T, "upload-length": String(size), "upload-metadata": meta, "x-upsert": "false" }); } catch (x) { if (x.net && navigator.onLine !== false) alt = !alt; throw x; }
      if (there(r)) return; if (r.s !== 201) await judge(r, f); const to = r.h("location"); if (!to) { f.whole = true; throw NET(); } f.url = new URL(to, base).href; keep(job);
    }
    while (at < size) {
      const from = at, r = await ask(job, "PATCH", f.url, { ...(await head()), ...T, "upload-offset": String(at), "content-type": "application/offset+octet-stream" }, f.blob.slice(at, at + PART), (n) => gone(job, f, from + n));
      if (r.s === 409 || r.s === 423) throw NET(); if (r.s === 404 || r.s === 410) { f.url = ""; throw NET(); } if (r.s < 200 || r.s >= 300) await judge(r, f);
      at = Number(r.h("upload-offset")) || Math.min(size, at + PART); gone(job, f, at);
    }
  }
  const rate = () => { try { return Number(localStorage.getItem(RATE)) || 0; } catch { return 0; } };
  async function line(job, f) {
    for (let n = 0; ; n++) {
      if (job.off) throw STOP(); const size = f.blob.size, t0 = performance.now();
      try {
        // a fast line, or a small file: in one go (the quickest way). After a broken try: in parts, so nothing is sent twice
        if (!f.url && (f.whole || size <= PART || (!n && (size <= ONE_GO || size / (rate() || 1) < 15)))) { await whole(job, f); if (size > 5e5) try { localStorage.setItem(RATE, String(Math.round((size * 1000) / (performance.now() - t0)))); } catch {} } else await parts(job, f);
        job.net = false; return;
      } catch (x) { if (x.stop || x.dead) throw x; if (!x.net) console.warn("send", x); job.net = true; paint(job); await nap(Math.min(20e3, 1000 * 2 ** Math.min(n, 5))); }
    }
  }

  /* ---------- the phone sends it (build 1.6 and newer) ---------- */
  const text64 = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => no(r.error); r.readAsDataURL(b); });
  const words = (job) => ({ title: w("title"), gone: w("gone", { n: "{n}" }), done: w("done"), net: w("net"), bad: w("bad"), thumb: (job.thumb || "").split(",")[1] || "" });
  const auth = async () => ({ key: await pass(25 * 60e3), apikey: CONFIG.SUPABASE_KEY });
  async function hand(job, k, f) {
    const STEP = 1536 * 1024;
    for (let at = 0; at < f.blob.size; at += STEP) { if (job.off) throw STOP(); await N.write({ job: job.id, key: k, first: at === 0, data: await text64(f.blob.slice(at, at + STEP)) }); }
    if (job.off) throw STOP();
    await N.go({ job: job.id, plan: JSON.stringify({ auth: await auth(), files: { [k]: { bucket: f.b, path: f.p, type: f.t, size: f.blob.size, opt: !!f.opt, url: objUrl(f), tus: DIRECT + "/storage/v1/upload/resumable" } } }) });
    listen(job);
  }
  async function listen(job) {
    if (job.ears) return; job.ears = true;
    while (!job.off && !job.gone && !job.web) {
      try { const s = (job.s = await N.state({ job: job.id })); for (const k of s.ok || []) if (job.files[k]) job.files[k].ok = true; for (const [k, v] of Object.entries(s.sent || {})) if (job.files[k]) job.files[k].sent = Math.max(job.files[k].sent || 0, Number(v) || 0); job.net = !!s.waiting; paint(job); if (s.posted || s.dead) break; } catch (e) { console.warn("send", e); }
      await wait(document.hidden ? 2000 : 450);
    }
    job.ears = false;
  }
  const rowPlan = (job) => { const row = fullRow(job), c = Object.keys(job.link)[0], R = CONFIG.SUPABASE_URL + "/rest/v1/posts"; return { url: R, check: `${R}?select=*&user_id=eq.${job.uid}&${c}=eq.${encodeURIComponent(row[c])}`, body: JSON.stringify(row) }; };
  async function byPhone(job) {
    await N.hold({ words: words(job) }).catch(() => {});
    await Promise.all(Object.keys(job.files).map((k) => begin(job, k)));
    await N.go({ job: job.id, plan: JSON.stringify({ auth: await auth(), words: words(job), row: rowPlan(job) }) }); job.s = null; listen(job);
    while (!job.s?.posted && !job.s?.dead) { if (job.off) throw STOP(); await wait(200); if (!job.ears) listen(job); }
    if (job.s.posted) { let r = null; try { r = JSON.parse(job.s.row); } catch {} r = Array.isArray(r) ? r[0] : r; N.cancel({ job: job.id }).catch(() => {}); return r || fullRow(job); }
    console.warn("the phone could not send it, the page does", job.s.dead); job.web = true; await N.cancel({ job: job.id }).catch(() => {}); for (const f of Object.values(job.files)) f.go = null; return byPage(job);
  }

  /* ---------- a job: its files, then its row in "posts" ---------- */
  const jobs = new Map();
  function gone(job, f, n) { f.sent = Math.min(1, n / (f.blob?.size || f.size || 1)); paint(job); }
  function pct(job) {
    let a = 0, b = 0; for (const f of Object.values(job.files)) { if (f.skip) continue; const z = f.blob?.size || f.size || 1, s = f.ok ? 1 : f.sent || 0; b += z; a += z * (f.heavy ? 0.25 * (f.fit || 0) + 0.75 * s : s); }
    return (job.pct = Math.max(job.pct || 0, job.state === "done" ? 100 : b ? Math.min(99, Math.floor((a / b) * 99)) : 0));
  }
  function begin(job, k) {
    const f = job.files[k]; if (f.ok || f.skip) return Promise.resolve();
    return f.go || (f.go = (async () => {
      if (f.raw) {   // ⚖️ a far too heavy film is made lighter first (a normal one is left as it is)
        const out = await window.VideoLight?.fit?.(f.blob, (n) => { f.heavy = true; f.fit = n; paint(job); }); if (job.off) throw STOP();
        if (out && out !== f.blob) { f.blob = out; f.t = "video/mp4"; f.p = f.p.replace(/\.\w+$/, ".mp4"); } f.fit = 1; f.raw = false; if (job.row) { await keepBlob(job, k); keep(job); }
      }
      if (N && !job.web) return hand(job, k, f);
      await line(job, f); f.ok = true; keep(job); paint(job);
    })().catch((x) => { f.go = null; if (f.opt && x.dead) { f.skip = true; return; } throw x; }));
  }
  const fullRow = (job) => { const row = { ...job.row }; for (const [c, k] of Object.entries(job.link)) { const f = job.files[k]; row[c] = sb.storage.from(f.b).getPublicUrl(f.p).data.publicUrl; } return row; };
  async function byPage(job) {
    await Promise.all(Object.keys(job.files).map((k) => begin(job, k)));
    const row = fullRow(job), c = Object.keys(job.link)[0];
    for (let n = 0, slow = 0, au = {}; ; n++) {
      if (job.off) throw STOP();
      if (job.tried) { const r = await sb.from("posts").select("*").eq("user_id", job.uid).eq(c, row[c]).limit(1); if (r.data?.[0]) return r.data[0]; if (r.error) { job.net = true; paint(job); await nap(Math.min(20e3, 1000 * 2 ** Math.min(n, 5))); continue; } }   // (written already, only the answer was lost)
      job.tried = true; await keep(job); const r = await sb.from("posts").insert(row).select("*").single(); if (!r.error) return r.data;
      const m = r.error.message || "";
      try { if (/slow_down/.test(m) && ++slow < 5) { await wait(15e3); continue; } await judge({ s: r.error.code && r.status === 0 ? 400 : r.status, text: m }, au); } catch (x) { if (x.dead) throw x; job.net = true; paint(job); await nap(Math.min(20e3, 1000 * 2 ** Math.min(n, 5))); }
    }
  }
  async function finish(job) {
    if (job.busy || job.off) return; job.busy = true; job.state = "up"; paint(job);
    try {
      const row = await (N && !job.web ? byPhone(job).catch((x) => { if (x.stop || x.dead) throw x; console.warn("send", x); job.web = true; N.cancel({ job: job.id }).catch(() => {}); for (const f of Object.values(job.files)) f.go = null; return byPage(job); }) : byPage(job));
      job.state = "done"; job.result = row; const film = job.light && job.files.film?.blob; await forget(job); paint(job); told(job);
      if (row?.id) { try { feedCache.set(row.id, row); profileCache.set(me.id, profile); } catch {} }
      if (film) window.VideoLight?.make?.(film, job.uid, job.id);   // 🎬 now its light copies, quietly (for weak internet)
    } catch (x) { if (x.stop || job.off) return; console.error(x); job.state = "bad"; job.err = x.message || ""; paint(job); told(job); } finally { job.busy = false; }
  }
  function make(id, o) { const job = Object.assign({ id, uid: me?.id, at: Date.now(), files: {}, live: new Set(), pct: 0, state: "early" }, o); jobs.set(id, job); return job; }
  async function drop(job) {
    job.off = true; for (const x of [...job.live]) x.abort(); for (const f of Object.values(job.files)) if (f.ok || f.url || f.sent) sb.storage.from(f.b).remove([f.p]).then(() => {}, () => {});
    N?.cancel({ job: job.id }).catch(() => {}); job.pill?.remove(); told(job, true); await forget(job);
  }
  /* open(id) → a job that may already send: add(key, { b: bucket, p: path, t: type, blob, raw: make it lighter first, opt: the post can live without it }) */
  function open(id) {
    const job = make(id);
    return {
      id, get off() { return job.off; }, drop: () => drop(job),
      add(k, f) { if (job.off) return; job.files[k] = { ...f }; if (job.row) keepBlob(job, k); begin(job, k).catch((x) => { if (!x.stop) console.warn("early", x); }); },
      // the ring is there from the first moment, also while the picture is still being painted
      show(thumb) { if (job.off) return; job.thumb = thumb; job.state = "up"; paint(job); },
      // row = what goes into "posts" · link = { column: key of the file whose address goes there } · thumb = a small picture (data:)
      commit(o) { if (job.off) return; Object.assign(job, o); Promise.all(Object.keys(job.files).map((k) => (job.files[k].ok ? 0 : keepBlob(job, k)))).then(() => keep(job)); finish(job); },
    };
  }

  /* ---------- the ring ---------- */
  const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', OK = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  function paint(job) {
    if (job.off || job.state === "early") return; shade(job); let p = job.pill;
    if (!p) {
      css(); let b = document.getElementById("lt-send"); if (!b) { b = document.createElement("div"); b.id = "lt-send"; b.setAttribute("aria-live", "polite"); document.body.append(b); }
      p = job.pill = document.createElement("div"); p.className = "sd"; p.innerHTML = `<span class="sd-r"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="21"/><circle cx="23" cy="23" r="21"/></svg>${job.thumb ? `<img alt="" src="${esc(job.thumb)}">` : ""}<i>${OK}</i></span><span class="sd-t"><b></b><small></small></span><span class="sd-b"></span>`; b.append(p); requestAnimationFrame(() => p.classList.add("on"));
    }
    if (job.thumb && !p.querySelector("img")) p.querySelector("i").insertAdjacentHTML("beforebegin", `<img alt="" src="${esc(job.thumb)}">`);
    const n = pct(job), st = job.ask && job.state !== "done" ? "ask" : job.state === "up" && (job.net || navigator.onLine === false) ? "net" : job.state; p.querySelector("circle:last-child").style.strokeDashoffset = 132 - (132 * n) / 100;
    const big = { ask: w("ask"), net: w("net"), bad: w("bad"), done: w("done"), up: w("gone", { n }) }[st], low = st === "net" ? w("gone", { n }) : st === "bad" ? (/slow_down/.test(job.err) ? "" : job.err) : "";
    const B = p.querySelector("b"), S = p.querySelector("small"); if (B.textContent !== big) B.textContent = big; if (S.textContent !== low) S.textContent = low; S.hidden = !low;
    if (p._st === st) return; p._st = st; p.dataset.s = st; const act = p.querySelector(".sd-b"); act.innerHTML = "";
    const put = (c, h, label, fn) => { const x = document.createElement("button"); x.type = "button"; x.className = c; x.innerHTML = h; x.setAttribute("aria-label", label); x.onclick = (e) => { e.stopPropagation(); fn(); }; act.append(x); };
    const shut = () => { p.classList.remove("on"); setTimeout(() => p.remove(), 350); };
    if (st === "ask") { put("g", esc(w("yes")), w("yes"), () => drop(job)); put("", esc(w("no")), w("no"), () => { job.ask = false; paint(job); }); }
    else if (st === "done") { if (job.result?.id) put("g", esc(w("see")), w("see"), () => { shut(); openPostById(job.result.id); }); setTimeout(shut, 7000); }
    else { if (st === "bad") put("g", esc(w("again")), w("again"), () => finish(job)); put("x", X, w("ask"), () => { job.ask = true; paint(job); }); }
  }
  addEventListener("online", () => jobs.forEach(paint)); addEventListener("offline", () => jobs.forEach(paint));

  /* ---------- the website on Android: the percent in the notification shade (silent). The phone apps do it themselves ---------- */
  const canTell = () => !inApp && /android/i.test(navigator.userAgent) && "serviceWorker" in navigator && typeof Notification !== "undefined" && Notification.permission === "granted";
  async function tell(job, title, body, quiet) { try { const r = await navigator.serviceWorker.ready; await r.showNotification(title, { body, tag: "lt-send-" + job.id, silent: quiet, icon: r.scope + "icons/icon-192.png", badge: r.scope + "icons/icon-192.png", data: { url: r.scope } }); } catch {} }
  async function shut(job) { try { const r = await navigator.serviceWorker.ready; (await r.getNotifications({ tag: "lt-send-" + job.id })).forEach((x) => x.close()); } catch {} }
  function shade(job) { if (job.state !== "up" || !document.hidden || !canTell()) return; const n = pct(job), at = Date.now(); if (job.told === n || at - (job.toldAt || 0) < 1500) return; job.told = n; job.toldAt = at; tell(job, w("title"), job.net ? w("net") : w("gone", { n }), true); }
  function told(job, off) { if (!canTell()) return; if (off || !document.hidden) shut(job); else tell(job, job.state === "done" ? w("done") : w("bad"), "", false); }
  document.addEventListener("visibilitychange", () => jobs.forEach((job) => { if (document.hidden) shade(job); else { shut(job); paint(job); } }));

  /* ---------- the app was closed in the middle: go on at the next opening ---------- */
  async function resume() {
    for (let i = 0; i < 60 && !(typeof me !== "undefined" && me?.id && sb); i++) await wait(1000); if (typeof me === "undefined" || !me?.id) return;
    for (const o of (await box("jobs", "readonly", (s) => s.getAll())) || []) {
      if (jobs.has(o.id) || (o.uid !== me.id && Date.now() - o.at < 3 * 864e5)) continue; const job = make(o.id, o);
      if (!o.row || o.uid !== me.id || Date.now() - o.at > 3 * 864e5) { await forget(job); N?.cancel({ job: o.id }).catch(() => {}); continue; }
      let s = null; if (N) { try { s = await N.state({ job: o.id }); } catch {} for (const k of s?.ok || []) if (job.files[k]) job.files[k].ok = true; }
      for (const [k, f] of Object.entries(job.files)) if (!f.ok && !f.skip) { f.blob = await box("blobs", "readonly", (b) => b.get(o.id + "/" + k)); if (!f.blob?.size) { if (f.opt) f.skip = true; else job.lost = true; } }
      if (s?.posted || (s?.found && s.row && !s.dead)) { for (const f of Object.values(job.files)) f.go = Promise.resolve(); job.s = s; }   // the phone is still at it, or has done it
      else { if (job.lost) { await forget(job); N?.cancel({ job: o.id }).catch(() => {}); continue; } if (s?.found) await N.cancel({ job: o.id }).catch(() => {}); }
      finish(job);
    }
  }
  setTimeout(resume, 2500);

  let styled = false;
  function css() {
    if (styled) return; styled = true; const s = document.createElement("style"); s.textContent = `
#lt-send{position:fixed;z-index:72;top:calc(env(safe-area-inset-top) + 64px);inset-inline-start:12px;max-width:calc(100vw - 24px);display:grid;gap:8px;justify-items:start;pointer-events:none}
.sd{display:flex;align-items:center;gap:11px;padding:6px 8px 6px 14px;border-radius:30px;background:rgba(14,11,8,.9);color:#f8f2e7;box-shadow:inset 0 0 0 1px rgba(233,195,106,.42),0 10px 26px -10px rgba(0,0,0,.75);opacity:0;transform:translateY(-14px) scale(.95);transition:opacity .3s,transform .35s cubic-bezier(.3,1.2,.5,1);pointer-events:auto;max-width:100%}
html[dir="rtl"] .sd{padding:6px 6px 6px 8px}html:not([dir="rtl"]) .sd{padding:6px 8px 6px 6px}
.sd.on{opacity:1;transform:none}
.sd-r{position:relative;width:44px;height:44px;flex:none}.sd-r>svg{position:absolute;inset:0;width:44px;height:44px;transform:rotate(-90deg);fill:none;stroke-width:3.2;stroke-linecap:round}
.sd-r circle{stroke:rgba(255,255,255,.17)}.sd-r circle:last-child{stroke:#e9c36a;stroke-dasharray:132;stroke-dashoffset:132;transition:stroke-dashoffset .3s linear}
.sd-r img{position:absolute;inset:5px;width:34px;height:34px;border-radius:50%;object-fit:cover}
.sd-r i{position:absolute;inset:5px;border-radius:50%;display:grid;place-items:center;background:rgba(20,15,8,.68);color:#f8dd93;opacity:0;transition:opacity .25s}.sd[data-s="done"] .sd-r i{opacity:1}
.sd svg{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.sd-r i svg,.sd-b svg{width:19px;height:19px;display:block}
.sd-t{min-width:0}.sd-t b{display:block;font-size:.92rem;font-weight:700;line-height:1.5;white-space:nowrap;font-variant-numeric:tabular-nums}.sd-t small{display:block;font-size:.74rem;line-height:1.45;color:#cbbd9f;overflow-wrap:anywhere}.sd-t small[hidden]{display:none}
.sd[data-s="net"] .sd-r circle:last-child{opacity:.5}.sd[data-s="bad"] .sd-r circle:last-child{stroke:#ff7b6b}
.sd-b{display:flex;gap:6px;flex:none}.sd-b button{border:0;background:rgba(255,255,255,.1);color:#f1e6cf;min-width:38px;min-height:38px;border-radius:19px;padding:0 12px;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;display:grid;place-items:center}
.sd-b .x{padding:0;background:none;color:#cbbd9f}.sd-b .g{background:linear-gradient(135deg,#f8dd93,#d9a441);color:#2a1800}
/* in a live or a call it must not cover anything: only the ring */
html:has(#screen-room:not([hidden])) #lt-send{top:calc(env(safe-area-inset-top) + 118px)}html:has(#screen-room:not([hidden])) .sd:is([data-s="up"],[data-s="net"]) :is(.sd-t,.sd-b){display:none}html:has(#screen-room:not([hidden])) .sd:is([data-s="up"],[data-s="net"]){padding:5px}
@media(prefers-reduced-motion:reduce){.sd,.sd *{transition:none}}`; document.head.append(s);
  }
  window.PostSend = { open, resume, jobs, _: { paint, make, pct, finish, native: !!N } };
})();
