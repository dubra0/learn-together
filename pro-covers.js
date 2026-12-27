/* 🎀 folded satin in 7 colours, painted on the phone itself (nothing to download): the backgrounds of text posts and photos.
   Loaded only when the post editor needs it (post-studio.js). ProCovers.paint("silk-gold", width, height) → a canvas */
(() => {
  const mix = (a, b, t) => a + (b - a) * t;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const newCv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const SILK = { gold: ["#2a1604", "#b98532", "#fff0c2"], ruby: ["#1f0410", "#a01c44", "#ffc2cc"], emerald: ["#02150f", "#0f7a5a", "#c9ffe6"], sapphire: ["#050a26", "#2a4cb8", "#d3e2ff"], amethyst: ["#120522", "#6e3bb0", "#ecd6ff"], pearl: ["#5d5148", "#cfc1b0", "#ffffff"], night: ["#07060d", "#2a2238", "#c9a86a"] };
  function silk(x, w, h, name) {
    const W = 180, H = Math.round(180 * h / w), c = newCv(W, H), q = c.getContext("2d"), d = q.createImageData(W, H), [a, b, e] = SILK[name].map(hex), sd = name.length * 1.7;
    const f = (i, j) => { const u = i / W * 3, v = j / W * 3; return Math.sin(u * 2.1 + v * 1.3 + 1.7 * Math.sin(v * 1.5 + sd + Math.sin(u * 1.2 + sd)) + .6 * Math.sin(u * 3.1 - v * 2.2)); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const dx = f(i + 1.2, j) - f(i - 1.2, j), dy = f(i, j + 1.2) - f(i, j - 1.2), l = Math.max(0, Math.min(1, .42 + dx * 2.6 + dy * 1.5)), s = Math.pow(l, 5), k = Math.min(1, l * 1.25); d.data.set([0, 1, 2].map((z) => mix(mix(a[z], b[z], k), e[z], s * .85)).concat(255), (j * W + i) * 4); }
    q.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h);
  }
  window.ProCovers = {
    names: Object.keys(SILK).map((k) => "silk-" + k),
    paint(name, w, h) { const c = newCv(w, h), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; silk(x, w, h, name.replace("silk-", "")); return c; },
  };
})();
