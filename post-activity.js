/* 🔔 Everything about me in one list: who liked my posts, who commented, who answered my comment, who followed me
   (likes and comments need supabase/update-86)
   - the number on the chat icon counts them together with the new messages (nothing pops up on the screen)
   - Chats: one row that lives among the chats like a chat of its own: something new → it stands at the top with its time and number;
     newer messages push it down
   - tap it → one list, the newest first; a comment can be answered or given a ❤️ right there; a tap on the rest opens the post / the person
   Uses globals: sb, me, t, esc, toast, avHtml, flag, shortTime, dayWords, profileCache, feedCache, blocked, hydratePosts, PROFILE_COLS, posterOf,
   safeVideo, safeAvatar, openSheet, closeSheet, openPostById, openComments, openProfile, setCommentCount, showNetFail, renderBadge,
   following, toggleFollow, newFollowers, renderMeBadge, store, slowNet, paintInbox */
(() => {
  const W = {
    en: { pa_title: "Notifications", pa_sub: "Likes, comments, replies and new followers", pa_likes: "Likes", pa_liked: "liked your post", pa_fol: "started following you", pa_reply: "Reply", pa_ph: "Write a reply…", pa_more: "Show more", pa_none: "Nothing here yet.", pa_replied: "answered your comment" },
    ckb: { pa_title: "ئاگادارییەکان", pa_sub: "لایک، کۆمێنت، وەڵام و فۆڵۆوەری نوێ", pa_likes: "لایک", pa_liked: "پۆستەکەتی لایک کرد", pa_fol: "فۆڵۆوی کردیت", pa_reply: "وەڵام", pa_ph: "وەڵامێک بنووسە…", pa_more: "زیاتر", pa_none: "هێشتا هیچ نییە.", pa_replied: "وەڵامی کۆمێنتەکەتی دایەوە" },
    ar: { pa_title: "الإشعارات", pa_sub: "الإعجابات والتعليقات والردود والمتابعون الجدد", pa_likes: "الإعجابات", pa_liked: "أعجبه منشورك", pa_fol: "بدأ بمتابعتك", pa_reply: "رد", pa_ph: "اكتب رداً…", pa_more: "المزيد", pa_none: "لا شيء هنا بعد.", pa_replied: "رد على تعليقك" },
    tr: { pa_title: "Bildirimler", pa_sub: "Beğeniler, yorumlar, yanıtlar ve yeni takipçiler", pa_likes: "Beğeniler", pa_liked: "gönderini beğendi", pa_fol: "seni takip etmeye başladı", pa_reply: "Yanıtla", pa_ph: "Yanıt yaz…", pa_more: "Daha fazla", pa_none: "Henüz bir şey yok.", pa_replied: "yorumunu yanıtladı" },
    fa: { pa_title: "اعلان‌ها", pa_sub: "پسندها، نظرها، پاسخ‌ها و دنبال‌کننده‌های تازه", pa_likes: "پسندها", pa_liked: "پستت را پسندید", pa_fol: "تو را دنبال کرد", pa_reply: "پاسخ", pa_ph: "پاسخی بنویس…", pa_more: "بیشتر", pa_none: "هنوز چیزی نیست.", pa_replied: "به نظرت پاسخ داد" },
    de: { pa_title: "Mitteilungen", pa_sub: "Likes, Kommentare, Antworten und neue Follower", pa_likes: "Likes", pa_liked: "gefällt dein Beitrag", pa_fol: "folgt dir jetzt", pa_reply: "Antworten", pa_ph: "Antwort schreiben…", pa_more: "Mehr", pa_none: "Hier ist noch nichts.", pa_replied: "hat dir geantwortet" },
    fr: { pa_title: "Notifications", pa_sub: "J'aime, commentaires, réponses et nouveaux abonnés", pa_likes: "J'aime", pa_liked: "a aimé ta publication", pa_fol: "te suit maintenant", pa_reply: "Répondre", pa_ph: "Écris une réponse…", pa_more: "Plus", pa_none: "Rien pour le moment.", pa_replied: "a répondu à ton commentaire" },
    es: { pa_title: "Notificaciones", pa_sub: "Me gusta, comentarios, respuestas y nuevos seguidores", pa_likes: "Me gusta", pa_liked: "le gustó tu publicación", pa_fol: "empezó a seguirte", pa_reply: "Responder", pa_ph: "Escribe una respuesta…", pa_more: "Más", pa_none: "Aún no hay nada.", pa_replied: "respondió a tu comentario" },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}
  const HEART = "M12 20.3S3.5 15.4 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6.1-8.5 11-8.5 11Z", BELL = "M6 16.5V11a6 6 0 1 1 12 0v5.500l1.500 2h-15zM10 21h4", BACK = "M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6",
    TALK = "M4 5.500h16v11H11l-4.500 3.500v-3.500H4z", WHO = "M10 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM3.500 20c0-3.600 2.900-5.800 6.500-5.800s6.500 2.200 6.500 5.800M19 8v6M16 11h6";
  const ico = (d, c = "") => `<svg class="pa-i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  const css = document.createElement("style");
  css.textContent = `
  .pa-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #pa-row .pa-c{display:grid;place-items:center;width:54px;height:54px;flex:none;border-radius:50%;background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05}
  #pa-row .pa-c .pa-i{width:26px;height:26px}
  .pa-it{display:flex;align-items:flex-start;gap:12px;padding:11px 0;cursor:pointer}.pa-it+.pa-it{border-top:1px solid var(--line)}
  .pa-it .pa-av{position:relative;flex:none}
  .pa-it .pa-k{position:absolute;inset-inline-end:-5px;bottom:-4px;display:grid;place-items:center;width:21px;height:21px;border-radius:50%;background:linear-gradient(135deg,#f8e8bd,#d9b05f);color:#2b1c05;box-shadow:0 0 0 2px var(--card)}
  .pa-it .pa-k .pa-i{width:13px;height:13px;stroke-width:2}.pa-it .pa-k.like{background:#ff4d68;color:#fff}.pa-it .pa-k.like .pa-i{fill:currentColor}
  .pa-it .pa-b{flex:1;min-width:0}
  .pa-it .pa-w{display:flex;align-items:center;gap:6px;min-width:0;font-size:14.500px;font-weight:700}.pa-it .pa-w span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pa-it .pa-w i{flex:none;width:8px;height:8px;border-radius:50%;background:#ff4d68}
  .pa-it .pa-s{color:var(--muted);font-size:13px}.pa-it .pa-s span{white-space:nowrap}
  .pa-it .pa-x{margin:3px 0 2px;font-size:15px;line-height:1.6;overflow-wrap:anywhere;white-space:pre-wrap}
  .pa-it .pa-a{display:flex;align-items:center;gap:8px;margin-top:6px}
  .pa-it .pa-a button,.pa-it .pa-f{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 13px;border:0;border-radius:12px;background:var(--soft);color:var(--ink);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
  .pa-it .pa-f{flex:none;align-self:center;background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05}.pa-it .pa-f:disabled{opacity:.55}
  .pa-it .pa-a .pa-i{width:18px;height:18px}.pa-it .pa-a .on .pa-i{fill:#ff4d68;stroke:#ff4d68}
  .pa-it .pa-t{flex:none;width:44px;height:58px;border-radius:10px;background:var(--soft) center/cover;overflow:hidden;padding:5px;color:var(--muted);font-size:8.5px;line-height:1.35}
  .pa-it form{display:flex;align-items:flex-end;gap:8px;margin-top:8px}
  .pa-it textarea{flex:1;min-width:0;height:44px;resize:none;padding:10px 14px;border:1.5px solid var(--line);border-radius:16px;background:none;color:inherit;font:inherit;font-size:16px;line-height:1.4}
  .pa-it textarea:focus{outline:none;border-color:#d9b05f}
  .pa-it form button{height:44px;padding:0 16px;border:0;border-radius:14px;background:linear-gradient(105deg,#f8e8bd,#e4c27a 55%,#cfa250);color:#2b1c05;font:inherit;font-weight:700;cursor:pointer}.pa-it form button:disabled{opacity:.55}
  .pa-it .pa-me{margin-top:7px;padding:7px 12px;border-radius:14px;background:var(--soft);font-size:14px;line-height:1.55;overflow-wrap:anywhere}
  .pa-i.bk{width:15px;height:15px;margin-inline-end:5px;vertical-align:-2px}
  .pa-more{display:block;width:100%;height:44px;margin-top:8px;border:0;border-radius:14px;background:var(--soft);color:inherit;font:inherit;font-weight:700;cursor:pointer}`;
  document.head.appendChild(css);

  const KINDS = ["like", "comment", "follow"];
  let off = false, ready = false, fresh = { likes: 0, comments: 0, follows: 0 }, asked = 0, readyFor = -1;
  let have = null;   // { like, comment, follow }: the rows I have (only in memory)
  const total = () => fresh.likes + fresh.comments + fresh.follows, noRpc = (e) => /PGRST202|42883/.test(e?.code || "");
  const ms = (x) => Date.parse(x) || 0;
  const followsFrom = () => Math.max(Number(store.get("followersSeen") || 0), Date.now() - 7 * 864e5);   // new followers: since I last looked (a week at most)

  /* ---------- how many are new ---------- */
  async function check(now) {
    if (off || !sb || !me || (!now && Date.now() - asked < 20e3)) return;
    asked = Date.now();
    const [{ data, error }, fol] = await Promise.all([
      sb.rpc("my_activity_new").then((r) => r, (error) => ({ error })),
      newFollowers || !ready ? sb.from("follows").select("follower", { count: "exact", head: true }).eq("followee", me.id).gt("created_at", new Date(followsFrom()).toISOString()).then((r) => r.count || 0, () => 0) : 0,
    ]);
    if (error) { if (noRpc(error)) { off = true; row(); } return; }
    fresh = { likes: Number(data?.likes) || 0, comments: Number(data?.comments) || 0, follows: fol }; ready = true;
    renderBadge(); row();
    if (total() === readyFor || opened() || (slowNet && currentTab !== "chats")) return;
    readyFor = total();   // ⚡ something changed: the list is there before it is opened, and the row knows its time
    const { n } = await loadAll(); if (n && !opened()) keep(n);
  }
  const opened = () => !!document.getElementById("pa-list") && !document.getElementById("sheet").hidden;   // (a closed sheet keeps its words)

  /* ---------- the newest one, kept on the phone: the row stands in its place at once ---------- */
  let last = null, lastOf = "";
  const lastKey = () => "pa_last_v1_" + me.id;
  function newest() {
    if (me && lastOf !== me.id) { lastOf = me.id; try { last = JSON.parse(localStorage.getItem(lastKey()) || "null"); } catch { last = null; } }
    return last;
  }
  function keep(n) {
    have = n; newest();
    const x = merged(n)[0];
    last = x ? { at: x.o_at, k: x.k, name: profileCache.get(x.o_user)?.name || "", text: String(x.o_text || "").slice(0, 120) } : null;
    try { localStorage.setItem(lastKey(), JSON.stringify(last)); } catch {}
    row();
  }

  /* ---------- the row in Chats: placed by its time, like a chat ---------- */
  let rowEl = null;
  function row() {
    const list = document.querySelector("#tab-chats #inbox-list"); if (!list || !me) return;
    if (off) return void rowEl?.remove();
    const x = newest(), n = total(), name = `<bdi>${esc(x?.name || t("guest"))}</bdi>`;
    const words = !x ? esc(t("pa_sub")) : x.k === "comment" ? `${name}: <bdi>${esc(x.text)}</bdi>` : `${name} ${esc(t(x.k === "follow" ? "pa_fol" : "pa_liked"))}`;
    const html = `<span class="pa-c">${ico(BELL)}</span><div class="ch-m"><div class="ch-a"><span class="ch-nm">${esc(t("pa_title"))}</span>${x ? `<time>${esc(when(x.at))}</time>` : ""}</div><div class="ch-b"><span class="ch-s">${words}</span>${n ? `<b class="ch-n">${upTo100(n)}</b>` : ""}</div></div>`;
    if (!rowEl) { rowEl = document.createElement("div"); rowEl.id = "pa-row"; rowEl.setAttribute("role", "button"); rowEl.tabIndex = 0; rowEl.addEventListener("click", () => open()); }
    rowEl.className = "ch-row" + (n ? " new" : "");
    if (rowEl._h !== html) { rowEl._h = html; rowEl.innerHTML = html; }
    rowEl.hidden = !!document.getElementById("chat-search")?.value.trim();   // (somebody looks for a person)
    const wrap = list.querySelector(".ch-list"), at = x ? ms(x.at) : 0;
    if (!wrap) { if (list.firstElementChild !== rowEl) list.prepend(rowEl); return; }   // no chats yet
    const next = [...wrap.children].find((r) => r !== rowEl && (list._at?.get(r.dataset.dm) || 0) < at) || null;
    if (rowEl.parentNode !== wrap || rowEl.nextElementSibling !== next) wrap.insertBefore(rowEl, next);
  }
  const oldPaint = window.paintInbox;
  window.paintInbox = function (box, list) {
    oldPaint(box, list);
    box._at = new Map(list.map((c) => [String(c.id), ms(c.last.created_at)])); row();
  };

  /* ---------- reading ---------- */
  async function read(kind, before) {
    let data, error;
    if (kind === "follow") {
      let q = sb.from("follows").select("follower, created_at").eq("followee", me.id); if (before) q = q.lt("created_at", before);
      ({ data, error } = await q.order("created_at", { ascending: false }).limit(40)); const from = followsFrom();
      data = data?.map((f) => ({ o_user: f.follower, o_post: null, o_id: null, o_at: f.created_at, o_new: ms(f.created_at) > from }));
    } else ({ data, error } = await sb.rpc("my_activity", before ? { p_kind: kind, p_before: before } : { p_kind: kind }));
    if (error) return { error };
    const rows = (data || []).filter((x) => !blocked.has(x.o_user)).map((x) => ({ ...x, k: kind }));
    const who = [...new Set(rows.map((x) => x.o_user))].filter((id) => !profileCache.has(id)), what = [...new Set(rows.map((x) => x.o_post))].filter((id) => id && !feedCache.has(id));
    const [a, b] = await Promise.all([who.length ? sb.from("profiles").select(PROFILE_COLS).in("id", who) : {}, what.length ? sb.from("posts").select("*").in("id", what) : {}]);
    (a.data || []).forEach((p) => profileCache.set(p.id, p));
    if (b.data?.length) await hydratePosts(b.data);
    rows.end = (data || []).length < 40; rows.last = data?.length ? data[data.length - 1].o_at : null;
    return { rows };
  }
  async function loadAll() {
    const r = await Promise.all(KINDS.map((k) => read(k).catch((error) => ({ error })))), n = {}, got = [];
    KINDS.forEach((k, i) => { if (r[i].rows) { n[k] = r[i].rows; got.push(k); } else n[k] = have?.[k] || Object.assign([], { end: true, last: null }); });
    return got.length ? { n, got } : { error: r[0].error };
  }
  // one list out of the three, the newest first. Nothing is shown that is older than the end of a list that still goes on (it would jump in between later)
  const openKind = (n) => KINDS.filter((k) => !n[k].end && n[k].last).sort((a, b) => ms(n[b].last) - ms(n[a].last))[0];
  function merged(n) {
    const o = openKind(n), cut = o ? ms(n[o].last) : 0;
    return KINDS.flatMap((k) => n[k]).filter((x) => ms(x.o_at) >= cut).sort((a, b) => ms(b.o_at) - ms(a.o_at));
  }

  const when = (iso) => (new Date(iso).toDateString() === new Date().toDateString() ? shortTime(iso) : dayWords(iso));
  function thumb(id) {
    const p = feedCache.get(id), vid = p && safeVideo(p.video_url), pic = vid ? posterOf(vid) : p && safeAvatar(p.image_url);
    return pic ? `<span class="pa-t" style="background-image:url('${esc(pic)}')"></span>` : `<span class="pa-t" dir="auto">${esc((p?.body || "").slice(0, 40))}</span>`;
  }
  function item(x) {
    const p = profileCache.get(x.o_user) || { name: t("guest") }, cm = x.k === "comment", fol = x.k === "follow";
    const did = cm ? (x.o_reply ? `${ico(BACK, "bk")}${esc(t("pa_replied"))} · ` : "") : esc(t(fol ? "pa_fol" : "pa_liked")) + " · ";
    return `<div class="pa-it"${fol ? "" : ` data-post="${x.o_post}"`}${cm ? ` data-cid="${x.o_id}"` : ""}${fol ? ` data-who="${esc(x.o_user)}"` : ""}><span class="pa-av" data-who="${esc(x.o_user)}">${avHtml(p.name, p.avatar_url, "sm")}<span class="pa-k ${x.k}">${ico(cm ? TALK : fol ? WHO : HEART)}</span></span>
      <div class="pa-b"><div class="pa-w" data-who="${esc(x.o_user)}"><span dir="auto">${esc(p.name)}</span>${flag(p.country)}${x.o_new ? "<i></i>" : ""}</div>
        ${cm ? `<div class="pa-x" dir="auto">${esc(x.o_text)}</div>` : ""}<div class="pa-s">${did}<span>${esc(when(x.o_at))}</span></div>
        ${cm ? `<div class="pa-a"><button type="button" data-a="like" class="${x.o_liked ? "on" : ""}" aria-pressed="${!!x.o_liked}">${ico(HEART)}<span>${esc(t("pa_likes"))}</span></button><button type="button" data-a="reply">${esc(t("pa_reply"))}</button></div><div data-box></div>${(x.mine || []).map(said).join("")}` : ""}</div>${fol ? (following.has(x.o_user) ? "" : `<button type="button" class="pa-f" data-a="follow">${esc(t("followBack"))}</button>`) : thumb(x.o_post)}</div>`;
  }
  const said = (w) => `<div class="pa-me" dir="auto">${ico(BACK, "bk")}${esc(w)}</div>`;

  function sawFollowers() { if (!fresh.follows) return; fresh.follows = 0; readyFor = total(); renderBadge(); row(); }
  function seen(got) {   // I have looked at them now
    if (got.includes("like") && fresh.likes) { sb.rpc("mark_activity_seen", { p_kind: "like" }).then(() => {}, () => {}); fresh.likes = 0; }
    if (got.includes("comment") && fresh.comments) { sb.rpc("mark_activity_seen", { p_kind: "comment" }).then(() => {}, () => {}); fresh.comments = 0; }
    if (got.includes("follow") && (fresh.follows || newFollowers)) { store.set("followersSeen", String(Date.now())); newFollowers = 0; fresh.follows = 0; renderMeBadge(); }
    readyFor = total(); renderBadge(); row();
  }

  /* ---------- the list ---------- */
  function open() {
    openSheet(`<h1>${esc(t("pa_title"))}</h1><div id="pa-list"></div>`);
    const box = document.getElementById("pa-list");
    const draw = () => {
      const l = have && merged(have);
      box.innerHTML = !l ? `<div class="empty">…</div>` : l.length ? l.map(item).join("") + (openKind(have) ? `<button type="button" class="pa-more">${esc(t("pa_more"))}</button>` : "")
        : `<div class="empty"><span class="big">🔔</span>${esc(t("pa_none"))}</div>`;
    };
    const load = async () => {
      draw();
      const { n, got, error } = await loadAll();
      if (!box.isConnected || !opened()) return;
      if (error) { if (!have) showNetFail(box, error, load); return; }
      const busy = box.querySelector("textarea");   // (somebody is writing: the page is not drawn again under the finger)
      const same = have && JSON.stringify(merged(n)) === JSON.stringify(merged(have));
      if (!same && !busy) { keep(n); draw(); }
      seen(got);
    };
    box.addEventListener("click", async (e) => {
      const more = e.target.closest(".pa-more");
      if (more) {
        const k = openKind(have), l = have[k]; more.disabled = true;
        const { rows, error } = await read(k, l.last).catch((error) => ({ error }));
        if (error) { more.disabled = false; return toast(t("error") + (error.message || "")); }
        const all = [...l, ...rows]; all.end = rows.end; all.last = rows.last || l.last; have = { ...have, [k]: all }; if (box.isConnected) draw();
        return;
      }
      const it = e.target.closest(".pa-it"); if (!it || e.target.closest("form")) return;
      const who = e.target.closest("[data-who]"), act = e.target.closest("[data-a]"), post = Number(it.dataset.post), x = it.dataset.cid && have.comment.find((c) => String(c.o_id) === it.dataset.cid);
      if (act?.dataset.a === "follow") {
        const id = it.dataset.who; if (following.has(id)) return act.remove();
        act.disabled = true; await toggleFollow(id); act.disabled = false; if (following.has(id)) act.remove();
        return;
      }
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

  window.PostActivity = { news: total, follows: () => fresh.follows, known: () => ready || off, check, open, sawFollowers };
  const old = window.renderChatsTab;
  window.renderChatsTab = function () {
    const done = old.apply(this, arguments); row(); check();   // (the page is drawn at once)
    document.getElementById("chat-search")?.addEventListener("input", row);
    return done;
  };
  const first = setInterval(() => { if (typeof sb === "undefined" || !sb || !me) return; clearInterval(first); check(); }, 1500);
  setInterval(() => { if (!document.hidden) check(); }, 90e3);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
})();
