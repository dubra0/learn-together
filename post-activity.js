/* 🔔 Who liked my posts and who commented on them (needs supabase/update-86)
   - the number on the chat icon counts them together with the new messages (nothing pops up on the screen)
   - Chats: one row above the chats; tap it → two lists, ❤️ likes and 💬 comments
   - a comment can be answered or given a ❤️ right there; a tap on the rest opens the post
   Uses globals: sb, me, t, esc, toast, avHtml, flag, shortTime, dayWords, profileCache, feedCache, blocked, hydratePosts, PROFILE_COLS, posterOf,
   safeVideo, safeAvatar, openSheet, closeSheet, openPostById, openComments, openProfile, setCommentCount, showNetFail, renderBadge */
(() => {
  const W = {
    en: { pa_title: "Notifications", pa_sub: "Who liked and commented on your posts", pa_likes: "Likes", pa_cms: "Comments", pa_newL: "{n} new likes", pa_newC: "{n} new comments", pa_liked: "liked your post", pa_reply: "Reply", pa_ph: "Write a reply…", pa_more: "Show more", pa_noL: "No likes yet.", pa_noC: "No comments yet." },
    ckb: { pa_title: "ئاگادارییەکان", pa_sub: "کێ لایک و کۆمێنتی بۆ پۆستەکانت کردووە", pa_likes: "لایک", pa_cms: "کۆمێنت", pa_newL: "{n} لایکی نوێ", pa_newC: "{n} کۆمێنتی نوێ", pa_liked: "پۆستەکەتی لایک کرد", pa_reply: "وەڵام", pa_ph: "وەڵامێک بنووسە…", pa_more: "زیاتر", pa_noL: "هێشتا هیچ لایکێک نییە.", pa_noC: "هێشتا هیچ کۆمێنتێک نییە." },
    ar: { pa_title: "الإشعارات", pa_sub: "من أعجب بمنشوراتك ومن علّق عليها", pa_likes: "الإعجابات", pa_cms: "التعليقات", pa_newL: "{n} إعجاب جديد", pa_newC: "{n} تعليق جديد", pa_liked: "أعجبه منشورك", pa_reply: "رد", pa_ph: "اكتب رداً…", pa_more: "المزيد", pa_noL: "لا إعجابات بعد.", pa_noC: "لا تعليقات بعد." },
    tr: { pa_title: "Bildirimler", pa_sub: "Gönderilerini kim beğendi, kim yorum yaptı", pa_likes: "Beğeniler", pa_cms: "Yorumlar", pa_newL: "{n} yeni beğeni", pa_newC: "{n} yeni yorum", pa_liked: "gönderini beğendi", pa_reply: "Yanıtla", pa_ph: "Yanıt yaz…", pa_more: "Daha fazla", pa_noL: "Henüz beğeni yok.", pa_noC: "Henüz yorum yok." },
    fa: { pa_title: "اعلان‌ها", pa_sub: "چه کسی پست‌هایت را پسندیده و نظر داده", pa_likes: "پسندها", pa_cms: "نظرها", pa_newL: "{n} پسند تازه", pa_newC: "{n} نظر تازه", pa_liked: "پستت را پسندید", pa_reply: "پاسخ", pa_ph: "پاسخی بنویس…", pa_more: "بیشتر", pa_noL: "هنوز پسندی نیست.", pa_noC: "هنوز نظری نیست." },
    de: { pa_title: "Mitteilungen", pa_sub: "Wer deine Beiträge mag und kommentiert", pa_likes: "Likes", pa_cms: "Kommentare", pa_newL: "{n} neue Likes", pa_newC: "{n} neue Kommentare", pa_liked: "gefällt dein Beitrag", pa_reply: "Antworten", pa_ph: "Antwort schreiben…", pa_more: "Mehr", pa_noL: "Noch keine Likes.", pa_noC: "Noch keine Kommentare." },
    fr: { pa_title: "Notifications", pa_sub: "Qui a aimé et commenté tes publications", pa_likes: "J'aime", pa_cms: "Commentaires", pa_newL: "{n} nouveaux j'aime", pa_newC: "{n} nouveaux commentaires", pa_liked: "a aimé ta publication", pa_reply: "Répondre", pa_ph: "Écris une réponse…", pa_more: "Plus", pa_noL: "Pas encore de j'aime.", pa_noC: "Pas encore de commentaires." },
    es: { pa_title: "Notificaciones", pa_sub: "Quién dio me gusta y comentó tus publicaciones", pa_likes: "Me gusta", pa_cms: "Comentarios", pa_newL: "{n} me gusta nuevos", pa_newC: "{n} comentarios nuevos", pa_liked: "le gustó tu publicación", pa_reply: "Responder", pa_ph: "Escribe una respuesta…", pa_more: "Más", pa_noL: "Aún no hay me gusta.", pa_noC: "Aún no hay comentarios." },
  };
  const R = { en: "answered your comment", ckb: "وەڵامی کۆمێنتەکەتی دایەوە", ar: "رد على تعليقك", tr: "yorumunu yanıtladı", fa: "به نظرت پاسخ داد", de: "hat dir geantwortet", fr: "a répondu à ton commentaire", es: "respondió a tu comentario" };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o, { pa_replied: R[l] }); } catch {}
  const HEART = "M12 20.3S3.5 15.4 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6.1-8.5 11-8.5 11Z", BELL = "M6 16.5V11a6 6 0 1 1 12 0v5.500l1.500 2h-15zM10 21h4", BACK = "M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6";
  const ico = (d, c = "") => `<svg class="pa-i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  const css = document.createElement("style");
  css.textContent = `
  .pa-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .pa-i.bk{width:15px;height:15px;margin-inline-end:5px;vertical-align:-2px}
  .pa-row{display:flex;align-items:center;gap:13px;width:100%;margin:0 0 6px;padding:10px 2px;border:0;border-radius:16px;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}
  .pa-row:active{background:var(--psf,var(--soft))}
  .pa-row .pa-c{display:grid;place-items:center;width:54px;height:54px;flex:none;border-radius:50%;background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05}
  .pa-row .pa-c .pa-i{width:26px;height:26px}
  .pa-row .pa-m{flex:1;min-width:0}.pa-row b{display:block;color:var(--pink,var(--ink));font-size:15.5px;font-weight:700}
  .pa-row small{display:block;margin-top:2px;overflow:hidden;color:var(--pmu,var(--muted));font-size:13.5px;text-overflow:ellipsis;white-space:nowrap}
  .pa-row.new small{color:var(--pg,var(--brand));font-weight:600}
  .pa-row .pa-n{display:grid;place-items:center;min-width:24px;height:24px;padding:0 7px;border-radius:999px;background:#ff4d68;color:#fff;font-size:12.5px;font-weight:800}
  .pa-seg{display:flex;gap:8px;margin:4px 0 8px}
  .pa-seg button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--muted);font:inherit;font-size:15px;font-weight:700;cursor:pointer}
  .pa-seg button.on{background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05}
  .pa-seg i{min-width:21px;height:21px;padding:0 6px;border-radius:999px;background:#ff4d68;color:#fff;font:800 12px/21px inherit;font-style:normal;text-align:center}
  .pa-it{display:flex;align-items:flex-start;gap:11px;padding:11px 0;cursor:pointer}.pa-it+.pa-it{border-top:1px solid var(--line)}
  .pa-it .pa-b{flex:1;min-width:0}
  .pa-it .pa-w{display:flex;align-items:center;gap:6px;min-width:0;font-size:14.500px;font-weight:700}.pa-it .pa-w span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pa-it .pa-w i{flex:none;width:8px;height:8px;border-radius:50%;background:#ff4d68}
  .pa-it .pa-s{color:var(--muted);font-size:13px}
  .pa-it .pa-x{margin:3px 0 2px;font-size:15px;line-height:1.6;overflow-wrap:anywhere;white-space:pre-wrap}
  .pa-it .pa-a{display:flex;align-items:center;gap:8px;margin-top:6px}
  .pa-it .pa-a button{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 13px;border:0;border-radius:12px;background:var(--soft);color:var(--ink);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
  .pa-it .pa-a .pa-i{width:18px;height:18px}.pa-it .pa-a .on .pa-i{fill:#ff4d68;stroke:#ff4d68}
  .pa-it .pa-t{flex:none;width:44px;height:58px;border-radius:10px;background:var(--soft) center/cover;overflow:hidden;padding:5px;color:var(--muted);font-size:8.5px;line-height:1.35}
  .pa-it form{display:flex;align-items:flex-end;gap:8px;margin-top:8px}
  .pa-it textarea{flex:1;min-width:0;height:44px;resize:none;padding:10px 14px;border:1.5px solid var(--line);border-radius:16px;background:none;color:inherit;font:inherit;font-size:16px;line-height:1.4}
  .pa-it textarea:focus{outline:none;border-color:#d9b05f}
  .pa-it form button{height:44px;padding:0 16px;border:0;border-radius:14px;background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05;font:inherit;font-weight:700;cursor:pointer}.pa-it form button:disabled{opacity:.55}
  .pa-it .pa-me{margin-top:7px;padding:7px 12px;border-radius:14px;background:var(--soft);font-size:14px;line-height:1.55;overflow-wrap:anywhere}
  .pa-more{display:block;width:100%;height:44px;margin-top:8px;border:0;border-radius:14px;background:var(--soft);color:inherit;font:inherit;font-weight:700;cursor:pointer}`;
  document.head.appendChild(css);

  let off = false, ready = false, fresh = { likes: 0, comments: 0 }, asked = 0, readyFor = 0;
  const lists = { like: null, comment: null };   // the rows I have (only in memory)
  const total = () => fresh.likes + fresh.comments, noRpc = (e) => /PGRST202|42883/.test(e?.code || "");

  /* ---------- how many are new ---------- */
  async function check(now) {
    if (off || !sb || !me || (!now && Date.now() - asked < 20e3)) return;
    asked = Date.now();
    const { data, error } = await sb.rpc("my_activity_new").then((r) => r, (error) => ({ error }));
    if (error) { if (noRpc(error)) { off = true; row(); } return; }
    fresh = { likes: Number(data?.likes) || 0, comments: Number(data?.comments) || 0 }; ready = true;
    renderBadge(); row();
    if (total() && total() !== readyFor && !slowNet) { readyFor = total(); for (const k of ["like", "comment"]) if (fresh[k + "s"]) read(k).then((r) => { if (r.rows) lists[k] = r.rows; }, () => {}); }   // ⚡ there before it is opened
  }

  /* ---------- the row in Chats ---------- */
  function row() {
    const list = document.querySelector("#tab-chats #inbox-list"); if (!list) return;
    let b = document.getElementById("pa-row");
    if (off) return void b?.remove();
    const words = [fresh.likes && t("pa_newL", { n: fresh.likes }), fresh.comments && t("pa_newC", { n: fresh.comments })].filter(Boolean).join(" · ");
    const html = `<span class="pa-c">${ico(BELL)}</span><span class="pa-m"><b>${esc(t("pa_title"))}</b><small>${esc(words || t("pa_sub"))}</small></span>${total() ? `<span class="pa-n">${total() > 99 ? "99+" : total()}</span>` : ""}`;
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "pa-row"; b.addEventListener("click", () => open()); list.before(b); }
    b.className = "pa-row" + (total() ? " new" : "");
    if (b._h !== html) { b._h = html; b.innerHTML = html; }
  }

  /* ---------- the two lists ---------- */
  async function read(kind, before) {
    const { data, error } = await sb.rpc("my_activity", before ? { p_kind: kind, p_before: before } : { p_kind: kind });
    if (error) return { error };
    const rows = (data || []).filter((x) => !blocked.has(x.o_user));
    const who = [...new Set(rows.map((x) => x.o_user))].filter((id) => !profileCache.has(id)), what = [...new Set(rows.map((x) => x.o_post))].filter((id) => !feedCache.has(id));
    const [a, b] = await Promise.all([who.length ? sb.from("profiles").select(PROFILE_COLS).in("id", who) : {}, what.length ? sb.from("posts").select("*").in("id", what) : {}]);
    (a.data || []).forEach((p) => profileCache.set(p.id, p));
    if (b.data?.length) await hydratePosts(b.data);
    rows.end = (data || []).length < 40; rows.last = data?.length ? data[data.length - 1].o_at : null;
    return { rows };
  }
  const when = (iso) => (new Date(iso).toDateString() === new Date().toDateString() ? shortTime(iso) : dayWords(iso));
  function thumb(id) {
    const p = feedCache.get(id), vid = p && safeVideo(p.video_url), pic = vid ? posterOf(vid) : p && safeAvatar(p.image_url);
    return pic ? `<span class="pa-t" style="background-image:url('${esc(pic)}')"></span>` : `<span class="pa-t" dir="auto">${esc((p?.body || "").slice(0, 40))}</span>`;
  }
  function item(x, kind) {
    const p = profileCache.get(x.o_user) || { name: t("guest") }, cm = kind === "comment";
    return `<div class="pa-it" data-post="${x.o_post}"${cm ? ` data-cid="${x.o_id}"` : ""}><span data-who="${esc(x.o_user)}">${avHtml(p.name, p.avatar_url, "sm")}</span>
      <div class="pa-b"><div class="pa-w" data-who="${esc(x.o_user)}"><span dir="auto">${esc(p.name)}</span>${flag(p.country)}${x.o_new ? "<i></i>" : ""}</div>
        ${cm ? `<div class="pa-x" dir="auto">${esc(x.o_text)}</div>` : ""}<div class="pa-s">${cm ? (x.o_reply ? `${ico(BACK, "bk")}${esc(t("pa_replied"))} · ` : "") : esc(t("pa_liked")) + " · "}${esc(when(x.o_at))}</div>
        ${cm ? `<div class="pa-a"><button type="button" data-a="like" class="${x.o_liked ? "on" : ""}" aria-pressed="${!!x.o_liked}">${ico(HEART)}<span>${esc(t("pa_likes"))}</span></button><button type="button" data-a="reply">${esc(t("pa_reply"))}</button></div><div data-box></div>${(x.mine || []).map(said).join("")}` : ""}</div>${thumb(x.o_post)}</div>`;
  }
  const said = (w) => `<div class="pa-me" dir="auto">${ico(BACK, "bk")}${esc(w)}</div>`;

  function open() {
    let kind = fresh.likes || !fresh.comments ? "like" : "comment";
    const start = { ...fresh };   // (the numbers stay on the two buttons while the page is open)
    openSheet(`<h1>${esc(t("pa_title"))}</h1><div class="pa-seg">${[["like", "pa_likes"], ["comment", "pa_cms"]].map(([k, w]) => `<button type="button" data-k="${k}">${esc(t(w))}<i ${start[k + "s"] ? "" : "hidden"}>${start[k + "s"] > 99 ? "99+" : start[k + "s"]}</i></button>`).join("")}</div><div id="pa-list"></div>`);
    const seg = document.querySelector("#sheet .pa-seg"), box = document.getElementById("pa-list");
    const draw = () => {
      const l = lists[kind];
      seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.k === kind));
      box.innerHTML = !l ? `<div class="empty">…</div>` : l.length ? l.map((x) => item(x, kind)).join("") + (l.end ? "" : `<button type="button" class="pa-more">${esc(t("pa_more"))}</button>`)
        : `<div class="empty"><span class="big">${kind === "like" ? "❤️" : "💬"}</span>${esc(t(kind === "like" ? "pa_noL" : "pa_noC"))}</div>`;
    };
    const load = async () => {
      const k = kind; draw();
      const { rows, error } = await read(k).catch((error) => ({ error }));
      if (!box.isConnected) return;
      if (error) { if (!lists[k] && kind === k) showNetFail(box, error, load); return; }
      const busy = box.querySelector("textarea");   // (somebody is writing: the page is not drawn again under the finger)
      const same = JSON.stringify(rows) === JSON.stringify(lists[k]);
      if (!same && !(busy && kind === k)) { lists[k] = rows; if (kind === k) draw(); }
      if (fresh[k + "s"]) { sb.rpc("mark_activity_seen", { p_kind: k }).then(() => {}, () => {}); fresh[k + "s"] = 0; renderBadge(); row(); }   // I have seen them now
    };
    seg.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b && b.dataset.k !== kind) { kind = b.dataset.k; load(); } });
    box.addEventListener("click", async (e) => {
      const more = e.target.closest(".pa-more");
      if (more) {
        const l = lists[kind], k = kind; more.disabled = true;
        const { rows, error } = await read(k, l.last).catch((error) => ({ error }));
        if (error) { more.disabled = false; return toast(t("error") + (error.message || "")); }
        const all = [...l, ...rows]; all.end = rows.end; all.last = rows.last; lists[k] = all; if (box.isConnected && kind === k) draw();
        return;
      }
      const it = e.target.closest(".pa-it"); if (!it || e.target.closest("form")) return;
      const who = e.target.closest("[data-who]"), act = e.target.closest("[data-a]"), post = Number(it.dataset.post), x = it.dataset.cid && lists.comment.find((c) => String(c.o_id) === it.dataset.cid);
      if (who) { closeSheet(); openProfile(who.dataset.who); return; }
      if (act?.dataset.a === "like") {
        const paint = () => { act.classList.toggle("on", x.o_liked); act.setAttribute("aria-pressed", String(x.o_liked)); };
        const was = x.o_liked; x.o_liked = !was; paint();
        const { error } = was ? await sb.from("comment_likes").delete().eq("comment_id", x.o_id).eq("user_id", me.id) : await sb.from("comment_likes").insert({ comment_id: x.o_id });
        if (error && error.code !== "23505") { x.o_liked = was; paint(); toast(t("error") + error.message); }
        return;
      }
      if (act?.dataset.a === "reply") {
        const place = it.querySelector("[data-box]"); if (place.firstChild) { place.innerHTML = ""; return; }
        box.querySelectorAll("[data-box]").forEach((b) => (b.innerHTML = ""));
        place.innerHTML = `<form><textarea rows="1" maxlength="300" dir="auto" placeholder="${esc(t("pa_ph"))}"></textarea><button type="submit">${esc(t("send"))}</button></form>`;
        const f = place.firstChild, inp = f.querySelector("textarea"), go = f.querySelector("button"); inp.focus();
        inp.addEventListener("input", () => { inp.style.height = "44px"; inp.style.height = Math.min(110, inp.scrollHeight + 3) + "px"; });
        f.addEventListener("submit", async (ev) => {
          ev.preventDefault(); const body = inp.value.trim().slice(0, 300); if (!body || go.disabled) return;
          go.disabled = true;
          const { error } = await sb.from("post_comments").insert({ post_id: post, body, parent_id: x.o_id });
          if (error) { go.disabled = false; return toast(t("error") + error.message); }
          tellActivity(x.o_user, post);
          (x.mine = x.mine || []).push(body); place.innerHTML = ""; it.querySelector(".pa-b").insertAdjacentHTML("beforeend", said(body));
          const p = feedCache.get(post); if (p) setCommentCount(p, (p.comment_count || 0) + 1);
        });
        return;
      }
      closeSheet(); await openPostById(post); if (x && document.getElementById("post-viewer")) openComments(post);
    });
    load();
  }

  window.PostActivity = { news: total, known: () => ready || off, check, open };
  const old = window.renderChatsTab;
  window.renderChatsTab = function () { const done = old.apply(this, arguments); row(); check(); return done; };   // (the page is drawn at once; the row stands above the chats)
  const first = setInterval(() => { if (typeof sb === "undefined" || !sb || !me) return; clearInterval(first); check(); }, 1500);
  setInterval(() => { if (!document.hidden) check(); }, 90e3);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
})();
