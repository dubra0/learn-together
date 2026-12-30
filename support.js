/* 💬 Live support: a private chat between one person and the Learn Together team (update-46).
   Settings → Support (or the 🎧 button on my profile) opens the chat; under it the contacts from the admin panel (update-80). The team's answers arrive live, and a red number shows unread answers.
   Admins answer from admin-support.html. */
(() => {
  const W = {
    en: { sp_row: "Support", sp_title: "💬 Support", sp_team: "Learn Together Support",
      sp_ph: "Write your message…", sp_send: "Send", sp_hello: "👋 Hi! How can we help you? Tell us about any problem, question or idea.", sp_tooMany: "Too many messages. Please wait a few minutes.",
      sp_fail: "Couldn't send: ", sp_new: "💬 Support answered you", sp_open: "Open",
      sp_onl: "We're here for you", sp_hi: "Hi, how can we help?", sp_q1: "My coins didn't arrive", sp_q2: "Withdrawing money", sp_q3: "A problem in a live", sp_q4: "Report someone", sp_q5: "I have an idea" },
    ckb: { sp_row: "پشتگیری", sp_title: "💬 پشتگیری", sp_team: "پشتگیری Learn Together",
      sp_ph: "نامەکەت بنووسە…", sp_send: "ناردن", sp_hello: "👋 سڵاو! چۆن یارمەتیت بدەین؟ هەر کێشە، پرسیار یان بیرۆکەیەکت هەیە پێمان بڵێ.", sp_tooMany: "نامەی زۆرت نارد. تکایە چەند خولەکێک چاوەڕێ بکە.",
      sp_fail: "نەنێردرا: ", sp_new: "💬 پشتگیری وەڵامی دایتەوە", sp_open: "کردنەوە",
      sp_onl: "ئامادەین بۆ یارمەتیدانت", sp_hi: "سڵاو، چۆن یارمەتیت بدەین؟", sp_q1: "کۆینەکانم نەگەیشت", sp_q2: "ڕاکێشانی پارە", sp_q3: "کێشەیەک لە لایڤ", sp_q4: "ڕاپۆرتی کەسێک", sp_q5: "بیرۆکەیەکم هەیە" },
    ar: { sp_row: "الدعم", sp_title: "💬 الدعم", sp_team: "دعم Learn Together",
      sp_ph: "اكتب رسالتك…", sp_send: "إرسال", sp_hello: "👋 مرحباً! كيف نساعدك؟ أخبرنا بأي مشكلة أو سؤال أو فكرة.", sp_tooMany: "رسائل كثيرة. انتظر بضع دقائق.",
      sp_fail: "تعذّر الإرسال: ", sp_new: "💬 ردّ عليك الدعم", sp_open: "فتح",
      sp_onl: "نحن هنا لمساعدتك", sp_hi: "مرحباً، كيف نساعدك؟", sp_q1: "لم تصل عملاتي", sp_q2: "سحب الأموال", sp_q3: "مشكلة في البث", sp_q4: "الإبلاغ عن شخص", sp_q5: "لدي فكرة" },
  };
  // Settings → Support, in all languages
  const ROW = { en: ["Support", "Live chat with us", "Email"], ckb: ["پشتگیری", "چاتی ڕاستەوخۆ لەگەڵمان", "ئیمەیڵ"], ar: ["الدعم", "محادثة مباشرة معنا", "البريد"], tr: ["Destek", "Bizimle canlı sohbet", "E-posta"],
    fa: ["پشتیبانی", "گفتگوی زنده با ما", "ایمیل"], de: ["Support", "Live-Chat mit uns", "E-Mail"], fr: ["Assistance", "Discuter avec nous", "E-mail"], es: ["Ayuda", "Chat en vivo con nosotros", "Correo"] };
  try { for (const l of Object.keys(I18N)) { const r = ROW[l] || ROW.en; Object.assign(W[l] || (W[l] = {}), { sp_row: r[0], sp_chat: r[1], sp_mail: r[2] }); } } catch {}
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); for (const l of Object.keys(I18N)) for (const [k, v] of Object.entries(W.en)) if (!(k in I18N[l])) I18N[l][k] = v; } catch {}

  const css = document.createElement("style");
  css.textContent = `
  .sp-wrap{display:flex;flex-direction:column;height:min(72vh,620px)}
  .sp-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:10px 2px}
  .sp-msg{max-width:82%;padding:9px 12px;border-radius:16px;line-height:1.55;font-size:.93rem;white-space:pre-wrap;overflow-wrap:anywhere}
  .sp-msg small{display:block;font-size:.7rem;opacity:.7;margin-top:3px}
  .sp-me{align-self:flex-end;background:linear-gradient(180deg,#f7d98b,#e2b65a);color:#2a1a00;border-bottom-right-radius:5px}
  .sp-team{align-self:flex-start;background:rgba(127,127,127,.15);border-bottom-left-radius:5px}
  .sp-team b{display:block;font-size:.74rem;margin-bottom:2px}
  .sp-form{display:flex;gap:8px;align-items:flex-end;padding-top:8px;border-top:1px solid rgba(127,127,127,.2)}
  .sp-form textarea{flex:1;min-height:44px;max-height:120px;resize:none;border-radius:14px;padding:10px 12px;font:inherit;color:inherit;background:rgba(127,127,127,.1);border:1px solid rgba(127,127,127,.25)}
  .sp-form button{height:44px;padding:0 16px;border:0;border-radius:14px;font-weight:800;cursor:pointer;background:linear-gradient(180deg,#f7d98b,#e2b65a);color:#2a1a00}
  /* 🎧 the support page */
  #lt-sup{position:fixed;inset:0;z-index:58;display:flex;flex-direction:column;color:#f6efe0;
    background:radial-gradient(80% 45% at 85% 0%,rgba(245,201,90,.16),transparent 70%),radial-gradient(70% 45% at 0% 100%,rgba(245,201,90,.09),transparent 70%),#0b0814;animation:supIn .28s cubic-bezier(.2,.8,.2,1)}
  @keyframes supIn{from{opacity:0;transform:translateY(24px)}}
  .sup-top{display:flex;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;border-bottom:1px solid rgba(245,201,90,.2);background:rgba(11,8,20,.75);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
  .sup-back{width:44px;height:44px;flex:none;border-radius:50%;border:1px solid rgba(245,201,90,.3);background:rgba(255,255,255,.06);color:#f5c95a;display:grid;place-items:center;cursor:pointer}
  .sup-back svg{width:22px;height:22px}html[dir="rtl"] .sup-back svg{transform:scaleX(-1)}
  .sup-team{position:relative;flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#2a1a00;background:radial-gradient(circle at 35% 30%,#ffe9b0,#f5c95a 55%,#8a5b12);box-shadow:0 0 0 3px rgba(245,201,90,.22)}
  .sup-team svg{width:25px;height:25px}
  .sup-top .sup-team::after{content:"";position:absolute;bottom:1px;inset-inline-end:1px;width:12px;height:12px;border-radius:50%;background:#14c47a;border:2px solid #0b0814}
  .sup-team.big{width:64px;height:64px;margin:0 auto}.sup-team.big svg{width:32px;height:32px}
  .sup-who{flex:1;min-width:0;display:flex;flex-direction:column}.sup-who b{font-weight:900}.sup-who small{color:#5ee6a8;font-weight:700;font-size:.78rem}
  #lt-sup .sp-list{flex:1;padding:14px}
  .sup-hello{text-align:center;padding:18px 14px;margin-bottom:6px;border-radius:22px;background:rgba(255,255,255,.055);border:1px solid rgba(245,201,90,.2)}
  .sup-hello h2{margin:10px 0 4px;font-size:1.15rem;font-weight:900}
  .sup-quick{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}
  .sup-quick button{padding:8px 13px;border-radius:999px;border:1px solid rgba(245,201,90,.3);background:rgba(0,0,0,.3);color:#f6efe0;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}
  #lt-sup .sp-me{background:linear-gradient(135deg,#fff7d1 0%,#f5c95a 40%,#b47a1e 100%)}
  #lt-sup .sp-team{background:rgba(255,255,255,.06);border:1px solid rgba(245,201,90,.2);color:#f6efe0}
  #lt-sup .sp-team b{color:#f5c95a}
  #lt-sup .sp-form{padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(245,201,90,.2);background:rgba(11,8,20,.85)}
  #lt-sup .sp-form textarea{border-radius:22px;background:rgba(0,0,0,.35);border-color:rgba(245,201,90,.25);color:#f6efe0;font-size:16px}
  #lt-sup .sp-form button{width:46px;height:46px;padding:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#fff7d1 0%,#f5c95a 40%,#b47a1e 100%)}
  #lt-sup .sp-form button svg{width:21px;height:21px}
  @media (prefers-reduced-motion:reduce){#lt-sup{animation:none}}
  .sp-dot{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#e11d48;color:#fff;font-size:.72rem;font-weight:800;margin-inline-start:6px}`;
  document.head.appendChild(css);

  const when = (s) => { try { return new Date(s).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
  const bubble = (m) => m.from_admin
    ? `<div class="sp-msg sp-team" data-id="${m.id}"><b>🛡️ ${esc(t("sp_team"))}</b>${esc(m.body)}<small>${esc(when(m.created_at))}</small></div>`
    : `<div class="sp-msg sp-me" data-id="${m.id}">${esc(m.body)}<small>${esc(when(m.created_at))}</small></div>`;

  let chan = null, live = null, unread = 0;

  // the red number in settings
  async function refreshDot() {
    try { const { data } = await sb.rpc("support_unread"); unread = Number(data || 0); } catch { unread = 0; }
    document.querySelectorAll("#me-support-dot, .pf-sup-dot").forEach((d) => { d.textContent = unread || ""; d.hidden = !unread; });
  }

  // always listening (while signed in) so an answer pops up even when the chat is closed
  function listen() {
    if (live || !me?.id) return;
    live = sb.channel("support-live-" + me.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages", filter: `user_id=eq.${me.id}` }, (p) => {
        const m = p.new; if (!m) return;
        const list = document.getElementById("sp-list");
        if (list) { if (!list.querySelector(`[data-id="${m.id}"]`)) { list.insertAdjacentHTML("beforeend", bubble(m)); list.scrollTop = list.scrollHeight; } if (m.from_admin) sb.rpc("support_seen"); }
        else if (m.from_admin) { refreshDot(); toast(t("sp_new"), t("sp_open"), open); }
      })
      .subscribe();
  }

  // 🎧 the support page: its own full screen, opened from the 🎧 button on my profile and from Settings → Support
  const HEAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/><path d="M19 20a4 4 0 0 1-4 2h-2"/></svg>';
  let pageEl = null;
  function closePage() {
    if (!pageEl) return;
    pageEl.remove(); pageEl = null;
    if (history.state?.ltSup) { try { history.back(); } catch {} }
  }
  addEventListener("popstate", () => { if (pageEl && !history.state?.ltSup) { pageEl.remove(); pageEl = null; } });
  async function open() {
    closeSheet();
    pageEl?.remove();
    pageEl = document.createElement("div"); pageEl.id = "lt-sup"; pageEl.setAttribute("role", "dialog");
    pageEl.innerHTML = `<div class="sup-top"><button type="button" class="sup-back" aria-label="back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
        <span class="sup-team">${HEAD}</span><div class="sup-who"><b>${esc(t("sp_team"))}</b><small>${esc(t("sp_onl"))}</small></div></div>
      <div class="sp-list" id="sp-list"><div class="sup-hello"><span class="sup-team big">${HEAD}</span><h2>${esc(t("sp_hi"))}</h2>
        <div class="sup-quick">${["sp_q1", "sp_q2", "sp_q3", "sp_q4", "sp_q5"].map((k) => `<button type="button" data-q="${esc(t(k))}">${esc(t(k))}</button>`).join("")}</div></div></div>
      <form class="sp-form" id="sp-form"><textarea id="sp-in" rows="1" maxlength="2000" placeholder="${esc(t("sp_ph"))}" aria-label="${esc(t("sp_ph"))}"></textarea>
        <button type="submit" aria-label="${esc(t("sp_send"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 20 4l-6 16-3-7z"/></svg></button></form>`;
    document.body.appendChild(pageEl);
    try { history.pushState({ ltSup: 1, pv: 1 }, ""); } catch {}
    pageEl.querySelector(".sup-back").addEventListener("click", closePage);
    pageEl.querySelector(".sup-quick").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (!b) return; const i = document.getElementById("sp-in"); i.value = b.dataset.q + ": "; i.focus(); });
    listen();
    const list = document.getElementById("sp-list");
    // ⚡ the messages from last time are there at once
    const old = Keep.get("support", 60) || []; let shown = old.map(bubble).join("");
    if (shown) { list.querySelector(".sup-hello").insertAdjacentHTML("afterend", shown); list.scrollTop = list.scrollHeight; }
    const load = async () => {
      const { data, error } = await sb.from("support_messages").select("id,from_admin,body,created_at").eq("user_id", me.id).order("created_at", { ascending: true }).limit(300);
      if (!list.isConnected) return;
      list.querySelector(".sup-fail")?.remove();
      if (error) {   // the old messages could not come: say it, with "Try again" (writing still works)
        if (shown) return;
        const f = document.createElement("div"); f.className = "sup-fail"; list.appendChild(f);
        return showNetFail(f, error, load);
      }
      const all = data || [], html = all.map(bubble).join("");
      Keep.set("support", all.slice(-60));
      if (html !== shown) {
        const ids = new Set([...all, ...old].map((m) => String(m.id)));   // (one written meanwhile stays under them)
        list.querySelectorAll(".sp-msg").forEach((d) => { if (ids.has(d.dataset.id)) d.remove(); });
        list.querySelector(".sup-hello").insertAdjacentHTML("afterend", html); shown = html;
        list.scrollTop = list.scrollHeight;
      }
      sb.rpc("support_seen").then(refreshDot, () => {});
    };
    load();
    const inp = document.getElementById("sp-in");
    inp.addEventListener("input", () => { inp.style.height = "auto"; inp.style.height = Math.min(120, inp.scrollHeight) + "px"; });
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); document.getElementById("sp-form").requestSubmit(); } });
    document.getElementById("sp-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = inp.value.trim(); if (!body) return;
      const btn = e.target.querySelector("button"); btn.disabled = true;
      const { data: id, error } = await sb.rpc("support_send", { p_body: body });
      btn.disabled = false;
      if (error) return toast(/too_many/.test(error.message) ? t("sp_tooMany") : t("sp_fail") + error.message);
      inp.value = ""; inp.style.height = "auto";
      if (!list.querySelector(`[data-id="${id}"]`)) list.insertAdjacentHTML("beforeend", bubble({ id, from_admin: false, body, created_at: new Date().toISOString() }));
      list.scrollTop = list.scrollHeight;
    });
    setTimeout(() => inp.focus(), 100);
  }

  // ---------- Settings → Support: the live chat, then the contacts written in the admin panel (update-80). An empty one is not shown. ----------
  const KEEP = "support_links_v1";
  const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP) || "{}") || {}; } catch { return {}; } };
  // what the admin wrote (a link, a name or a number) → an address that opens; anything that is not clear gives ""
  const toUrl = {
    page: (v, base) => /^https?:\/\//i.test(v) ? v.replace(/^http:/i, "https:") : /^[\w-]+(\.[\w-]+)+\/\S+$/.test(v) ? "https://" + v : /^@?[\w.\-]{2,}$/.test(v) ? base + encodeURIComponent(v.replace(/^@/, "")) : "",
    facebook: (v) => toUrl.page(v, "https://www.facebook.com/"),
    instagram: (v) => toUrl.page(v, "https://www.instagram.com/"),
    tiktok: (v) => toUrl.page(v, "https://www.tiktok.com/@"),
    email: (v) => { v = v.replace(/^mailto:/i, ""); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "mailto:" + encodeURIComponent(v).replace("%40", "@") : ""; },
    whatsapp: (v) => {
      if (/^https?:\/\//i.test(v)) return v.replace(/^http:/i, "https:");
      const n = v.replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15).replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=7\d{9}$)/, "964");   // 0750… = an Iraqi number
      return n.length >= 8 ? "https://wa.me/" + n : "";
    },
  };
  const linksHtml = (o) => [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["email", t("sp_mail")], ["whatsapp", "WhatsApp"]].map(([k, name]) => {
    const url = toUrl[k](String(o[k] || "").trim());
    return url ? `<a class="sup-link" href="${esc(url)}" ${k === "email" ? "" : `target="_blank"`} rel="noopener noreferrer">${esc(name)}<span class="chev">↗</span></a>` : "";
  }).join("");
  const rowsHtml = () => `<button type="button" id="me-support">${esc(t("sp_chat"))}<span class="sp-dot" id="me-support-dot" hidden></span><span class="chev">›</span></button>${linksHtml(kept())}`;
  function settings() {
    listen(); refreshDot();
    document.getElementById("me-support")?.addEventListener("click", open);
    sb.from("support_links").select("key,value").then(({ data, error }) => {
      const chat = document.getElementById("me-support"); if (error || !data) return;
      const o = Object.fromEntries(data.map((r) => [r.key, r.value]));
      try { localStorage.setItem(KEEP, JSON.stringify(o)); } catch {}
      if (!chat) return;
      chat.parentElement.querySelectorAll(".sup-link").forEach((a) => a.remove());
      chat.insertAdjacentHTML("afterend", linksHtml(o));
    }, () => {});
  }

  window.Support = { settings, open, listen, refreshDot, rowsHtml, toUrl };
  // start listening once signed in (the red number on the 🎧 button works without opening Settings)
  (function wait(n) { if (typeof me !== "undefined" && me?.id && typeof sb !== "undefined" && sb) { listen(); refreshDot(); } else if (n < 120) setTimeout(() => wait(n + 1), 1000); })(0);
})();
