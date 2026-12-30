/* =====================================================================
   🛑 A word from the owner of the app inside a live (needs update-84)
   - a notice written in admin.html shows on top of the live for everybody in it, the host too, until they tap OK
   - a live closed in admin.html ends for everybody, the host too, and says why
   It comes with the live's own row (column admin_note), which every phone in the live already listens to.
   Uses globals: t, esc, uiLang, I18N, srvNow, addSystem, toast
   ===================================================================== */
(() => {
  const W = {
    en: { ln_t: "Notice from Learn Together", ln_c: "Learn Together closed this live", ln_end: "This live is over.", ln_ok: "OK",
      ln_rules: "Please follow the rules. If this goes on, the live will be closed.", ln_words: "No insults or bad words, please. If this goes on, the live will be closed.", ln_reports: "Many people reported this live. Please follow the rules, or it will be closed.",
      lc_rules: "The rules were not followed.", lc_words: "Because of insults and bad words.", lc_reports: "Many people reported it." },
    ckb: { ln_t: "ئاگاداری لە Learn Together", ln_c: "Learn Together ئەم لایڤەی داخست", ln_end: "ئەم لایڤە کۆتایی هات.", ln_ok: "باشە",
      ln_rules: "تکایە ڕێساکان بپارێزن. ئەگەر بەردەوام بێت، لایڤەکە دادەخرێت.", ln_words: "تکایە جنێو و قسەی ناشیرین مەکەن. ئەگەر بەردەوام بێت، لایڤەکە دادەخرێت.", ln_reports: "کەسانێکی زۆر ڕاپۆرتیان لەسەر ئەم لایڤە داوە. تکایە ڕێساکان بپارێزن، ئەگەرنا دادەخرێت.",
      lc_rules: "ڕێساکان نەپارێزران.", lc_words: "بەهۆی جنێو و قسەی ناشیرینەوە.", lc_reports: "کەسانێکی زۆر ڕاپۆرتیان لەسەری دا." },
    ar: { ln_t: "تنبيه من Learn Together", ln_c: "أغلق Learn Together هذا البث", ln_end: "انتهى هذا البث.", ln_ok: "حسناً",
      ln_rules: "يرجى الالتزام بالقواعد. إذا استمر الأمر فسيُغلق البث.", ln_words: "يرجى عدم الشتم أو استخدام كلام سيئ. إذا استمر الأمر فسيُغلق البث.", ln_reports: "أبلغ كثيرون عن هذا البث. يرجى الالتزام بالقواعد وإلا فسيُغلق.",
      lc_rules: "لم يتم الالتزام بالقواعد.", lc_words: "بسبب الشتائم والكلام السيئ.", lc_reports: "أبلغ عنه كثيرون." },
    tr: { ln_t: "Learn Together'dan uyarı", ln_c: "Learn Together bu yayını kapattı", ln_end: "Bu yayın sona erdi.", ln_ok: "Tamam",
      ln_rules: "Lütfen kurallara uyun. Böyle devam ederse yayın kapatılacak.", ln_words: "Lütfen hakaret ve kötü söz kullanmayın. Böyle devam ederse yayın kapatılacak.", ln_reports: "Bu yayını birçok kişi şikâyet etti. Lütfen kurallara uyun, yoksa kapatılacak.",
      lc_rules: "Kurallara uyulmadı.", lc_words: "Hakaret ve kötü sözler nedeniyle.", lc_reports: "Birçok kişi şikâyet etti." },
    fa: { ln_t: "هشدار از Learn Together", ln_c: "Learn Together این پخش زنده را بست", ln_end: "این پخش زنده تمام شد.", ln_ok: "باشه",
      ln_rules: "لطفاً قوانین را رعایت کنید. اگر ادامه پیدا کند، پخش بسته می‌شود.", ln_words: "لطفاً توهین نکنید و حرف زشت نزنید. اگر ادامه پیدا کند، پخش بسته می‌شود.", ln_reports: "افراد زیادی این پخش را گزارش کرده‌اند. لطفاً قوانین را رعایت کنید، وگرنه بسته می‌شود.",
      lc_rules: "قوانین رعایت نشد.", lc_words: "به دلیل توهین و حرف‌های زشت.", lc_reports: "افراد زیادی آن را گزارش کردند." },
    de: { ln_t: "Hinweis von Learn Together", ln_c: "Learn Together hat dieses Live beendet", ln_end: "Dieses Live ist zu Ende.", ln_ok: "OK",
      ln_rules: "Bitte haltet euch an die Regeln. Sonst wird das Live beendet.", ln_words: "Bitte keine Beleidigungen und Schimpfwörter. Sonst wird das Live beendet.", ln_reports: "Viele haben dieses Live gemeldet. Bitte haltet euch an die Regeln, sonst wird es beendet.",
      lc_rules: "Die Regeln wurden nicht eingehalten.", lc_words: "Wegen Beleidigungen und Schimpfwörtern.", lc_reports: "Viele haben es gemeldet." },
    fr: { ln_t: "Avis de Learn Together", ln_c: "Learn Together a fermé ce live", ln_end: "Ce live est terminé.", ln_ok: "OK",
      ln_rules: "Merci de respecter les règles. Sinon, le live sera fermé.", ln_words: "Pas d'insultes ni de gros mots, merci. Sinon, le live sera fermé.", ln_reports: "Beaucoup de personnes ont signalé ce live. Merci de respecter les règles, sinon il sera fermé.",
      lc_rules: "Les règles n'ont pas été respectées.", lc_words: "À cause d'insultes et de gros mots.", lc_reports: "Beaucoup de personnes l'ont signalé." },
    es: { ln_t: "Aviso de Learn Together", ln_c: "Learn Together cerró este directo", ln_end: "Este directo ha terminado.", ln_ok: "Vale",
      ln_rules: "Por favor, respeten las reglas. Si esto sigue, el directo se cerrará.", ln_words: "Sin insultos ni malas palabras, por favor. Si esto sigue, el directo se cerrará.", ln_reports: "Muchas personas denunciaron este directo. Respeten las reglas o se cerrará.",
      lc_rules: "No se respetaron las reglas.", lc_words: "Por insultos y malas palabras.", lc_reports: "Muchas personas lo denunciaron." },
  };
  try { for (const [l, o] of Object.entries(W)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  #ln{position:fixed;z-index:99990;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;right:12px;margin:0 auto;max-width:440px;display:flex;gap:12px;align-items:flex-start;
    padding:14px;border-radius:20px;background:#1b1407;color:#fff;border:1.5px solid #e2b04a;box-shadow:0 14px 40px rgba(0,0,0,.55);animation:lnIn .32s cubic-bezier(.2,.9,.3,1.15) both}
  #ln.closed{background:#240b0d;border-color:#ff6b6b}
  #ln .ic{flex:0 0 42px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#ffe39a,#c98f2b);color:#2a1a02}
  #ln.closed .ic{background:linear-gradient(145deg,#ff9a9a,#d92f3b);color:#fff}
  #ln .ic svg{width:24px;height:24px}
  #ln .tx{flex:1;min-width:0}
  #ln b{display:block;font-size:.92rem;font-weight:900;line-height:1.5;color:#ffdc8a}
  #ln.closed b{color:#ffc2c2}
  #ln p{margin:2px 0 0;font-size:1.02rem;font-weight:700;line-height:1.6;overflow-wrap:anywhere;white-space:pre-wrap}
  #ln button{display:block;margin:10px 0 0;min-height:44px;min-width:104px;padding:0 20px;border:0;border-radius:14px;font:inherit;font-weight:900;cursor:pointer;background:linear-gradient(180deg,#ffe08f,#dba63c);color:#2a1a02}
  #ln.closed button{background:#fff;color:#5c0f15}
  #ln button:focus-visible{outline:3px solid #fff;outline-offset:2px}
  @keyframes lnIn{from{transform:translateY(-130%);opacity:0}to{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){#ln{animation:none}}`;
  document.head.appendChild(css);

  const seen = new Map();   // live → the time of its newest notice this phone has shown
  const noteOf = (row) => { let n = row?.admin_note; if (typeof n === "string") { try { n = JSON.parse(n); } catch { n = null; } } return n && typeof n === "object" ? n : null; };
  const READY =["rules", "words", "reports"];
  const words = (n, pre) => (READY.includes(n?.r) ? t(pre + n.r) : String(n?.t || "").slice(0, 160).trim());

  function card(title, text, closed) {
    document.getElementById("ln")?.remove();
    const el = document.createElement("div");
    el.id = "ln"; el.className = closed ? "closed" : ""; el.setAttribute("role", "alert");
    el.innerHTML = `<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${closed
      ? `<circle cx="12" cy="12" r="9"/><path d="m8.5 8.5 7 7m0-7-7 7"/>` : `<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.4v.1"/>`}</svg></span>
      <div class="tx"><b dir="auto">${esc(title)}</b>${text ? `<p dir="auto">${esc(text)}</p>` : ""}<button type="button">${esc(t("ln_ok"))}</button></div>`;
    el.querySelector("button").onclick = () => el.remove();
    document.body.appendChild(el);
    try { navigator.vibrate?.(closed ? 200 : [60, 60, 60]); } catch {}
  }

  window.LiveNotice = {
    // the newest row of the live I am in: is there a notice I haven't seen yet?
    check(row) {
      const n = noteOf(row);
      if (n?.k !== "warn") return;
      const at = Number(n.at) || 0;
      if (!at || (seen.get(row.id) || 0) >= at || srvNow() - at > 30 * 60e3) return;   // (somebody who comes in much later doesn't need it)
      const text = words(n, "ln_"); if (!text) return;
      seen.set(row.id, at);
      card(t("ln_t"), text, false);
      try { addSystem(`⚠️ Learn Together: ${text}`); } catch {}
    },
    // the live was closed: by the owner of the app → say it (and why). true = said here
    closed(row, mine) {
      const n = noteOf(row);
      if (n?.k === "close") { card(t("ln_c"), words(n, "lc_"), true); return true; }
      document.getElementById("ln")?.remove();
      if (!mine) return false;
      toast(t("ln_end")); return true;   // my own live, but I didn't end it on this phone
    },
    // I left: a notice about that live has nothing to say any more (the "closed" card stays until OK)
    left() { const el = document.getElementById("ln"); if (el && !el.classList.contains("closed")) el.remove(); },
    // the note board: older versions of the app get the notice there; here it has its own card, so the host's note is shown instead
    board(row) { return typeof row?.board === "string" && /^⚠\uFE0F? Learn Together:/.test(row.board) ? (noteOf(row)?.b || null) : row?.board; },
  };
})();
