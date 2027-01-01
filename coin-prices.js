/* =====================================================================
   🛍️ Coin prices from the admin page (admin-wallet.html → 🛍️, table coin_items, update-78).
   The other files keep their own first numbers; this file tells them the owner's numbers and what is hidden:
     CoinPrices.use(fn)               fn runs now and again after every change; inside it:
     CoinPrices.price(kind, id, def)  the price (def = the file's own number, when nothing is known)
     CoinPrices.on(kind, id)          for sale or hidden
     CoinPrices.has(kind, id)         the server's list knows it (so it can be bought)
     CoinPrices.seen(args, price)     what goes to the server with a purchase: the price the person saw, so nobody pays more
     CoinPrices.moved(status)         the server says the price changed meanwhile → new prices, a short message, true
   After a change "coin-prices" is sent on document: an open page draws itself again.
   Without update-78 nothing changes. Uses globals from app.js: sb, me, t, I18N, toast
   ===================================================================== */
(() => {
  const TXT = {
    en: { cx_moved: "The price has changed. Look at the new one.", cx_off: "This is not for sale any more", cx_free: "Free", cx_get: "Get it for free" },
    ckb: { cx_moved: "نرخەکە گۆڕا، سەیری نرخە نوێیەکە بکە", cx_off: "ئەمە چیتر نافرۆشرێت", cx_free: "بەخۆڕایی", cx_get: "بەخۆڕایی وەریبگرە" },
    ar: { cx_moved: "تغيّر السعر، انظر إلى السعر الجديد", cx_off: "لم يعد هذا معروضاً للبيع", cx_free: "مجاني", cx_get: "احصل عليه مجاناً" },
  };
  try { for (const [l, o] of Object.entries(TXT)) if (I18N[l]) Object.assign(I18N[l], o); } catch {}

  const KEY = "lt-coin-prices", REST = 5 * 60e3, subs = [];
  let map = null, at = 0, busy = null;   // map: "frame:xlion" → [price, 1 or 0]; null = update-78 is not there
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && typeof o === "object" && !Array.isArray(o)) map = o; } catch {}

  const row = (kind, id) => { const r = map?.[kind + ":" + id]; return Array.isArray(r) && Number.isFinite(r[0]) ? r : null; };
  const run = (fn) => { try { fn(api); } catch (e) { console.warn(e); } };
  function load(force) {
    if (busy) return busy;
    if (typeof sb === "undefined" || !sb || typeof me === "undefined" || !me || (!force && Date.now() - at < REST)) return Promise.resolve();
    busy = (async () => {
      const { data, error } = await sb.from("coin_items").select("kind,id,price,active");
      if (error) { if (/PGRST205|42P01/.test(error.code || "")) at = Date.now(); return; }   // no such list yet
      at = Date.now(); if (!data?.length) return;
      const next = Object.fromEntries(data.map((x) => [x.kind + ":" + x.id, [Number(x.price), x.active ? 1 : 0]]));
      const keys = Object.keys(next), same = map && Object.keys(map).length === keys.length && keys.every((k) => map[k]?.[0] === next[k][0] && map[k]?.[1] === next[k][1]);
      if (same) return;
      map = next; try { localStorage.setItem(KEY, JSON.stringify(map)); } catch {}
      subs.forEach(run); document.dispatchEvent(new Event("coin-prices"));
    })().catch((e) => console.warn(e)).finally(() => { busy = null; });
    return busy;
  }
  const num = (n) => Number(n || 0).toLocaleString("en-US");
  const api = {
    use(fn) { subs.push(fn); run(fn); },
    price: (kind, id, def) => row(kind, id)?.[0] ?? def,
    on: (kind, id) => row(kind, id)?.[1] !== 0,
    has: (kind, id) => !!row(kind, id),
    seen: (args, price) => (map ? { ...args, p_seen: price } : args),
    async moved(status) {
      if (status !== "price_changed" && status !== "off") return false;
      await load(true); toast(t(status === "off" ? "cx_off" : "cx_moved")); return true;
    },
    tag: (n) => (n ? "🪙 " + num(n) : t("cx_free")),
    load,
  };
  window.CoinPrices = api;
  // once after the start, when the first posts are already there
  let tries = 0;
  (function wait() { if (typeof me !== "undefined" && me && typeof sb !== "undefined" && sb) setTimeout(() => afterFeed().then(() => load()), 2500); else if (tries++ < 120) setTimeout(wait, 1000); })();
})();
