/* 🖼️ ready cover pictures, painted on the phone itself (no outside photos, nothing to download).
   Loaded only when the cover page opens (pro-pages.js). ProCovers.paint(name, width, height) → a canvas */
(() => {
  const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = (a, b, t) => a + (b - a) * t;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mixc = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
  const newCv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  function noise(seed) {
    const r = rng(seed), T = Array.from({ length: 512 }, r), s = (t) => t * t * (3 - 2 * t);
    const at = (x, y) => T[(((x & 255) * 57 + (y & 255) * 131 + ((x * y) & 63)) & 511)];
    const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v); };
    return (x, y = 0, o = 5) => { let v = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { v += a * n2(x * f + k * 17.3, y * f + k * 9.1); a *= .5; f *= 2.03; } return v; };
  }
  const grad = (x, h, stops, y0 = 0) => { const g = x.createLinearGradient(0, y0, 0, h); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  function glow(x, cx, cy, r, c, a = 1) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r), [p, q, s] = hex(c); g.addColorStop(0, `rgba(${p},${q},${s},${a})`); g.addColorStop(.35, `rgba(${p},${q},${s},${a * .38})`); g.addColorStop(1, `rgba(${p},${q},${s},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
  function stars(x, w, h, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { x.globalAlpha = .2 + r() * .8; x.fillStyle = r() > .8 ? "#ffe9c0" : "#fff"; const s = r() > .95 ? 1.7 : r() + .3; x.fillRect(r() * w, r() * h, s, s); } x.globalAlpha = 1; }
  // soft clouds: worked out small, drawn large, so they stay smooth
  function clouds(x, w, y0, y1, seed, color, sx, sy, cut, a) {
    const W = 110, H = 90, c = newCv(W, H), q = c.getContext("2d"), d = q.createImageData(W, H), n = noise(seed), [r, g, b] = hex(color);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = Math.max(0, n(i * sx, j * sy) - cut) * 3.2, k = (j * W + i) * 4, e = Math.sin(Math.PI * j / H); d.data.set([r, g, b, Math.min(1, v) * 255 * a * e], k); }
    q.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, y0, w, y1 - y0);
  }
  function ridge(x, w, h, base, amp, seed, freq, fill, trees) {
    const n = noise(seed), r = rng(seed); x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= w; i += 1.5) { let y = base - amp * (n(i / w * freq, seed) * 1.9 - .75); if (trees) y -= Math.abs(((i * .9 + r() * 3) % 9) - 4.5) * -1.2 + r() * 7; x.lineTo(i, y); }
    x.lineTo(w, h); x.closePath(); x.fillStyle = fill; x.fill();
  }
  function layers(x, w, h, o) {
    const N = o.n || 6; for (let i = 0; i < N; i++) {
      const t = i / (N - 1), base = h * mix(o.from, o.to, t);
      ridge(x, w, h, base, h * mix(.13, .1, t), o.seed + i * 7, mix(2.2, 3.4, t), grad(x, base + h * .22, [[0, mixc(o.far, o.near, t)], [1, mixc(o.haze, o.near, Math.pow(t, 1.4))]], base - h * .12), o.trees && i === N - 1);
    }
  }
  // water: the picture above, turned over, pulled long and broken into ripples
  function mirror(x, w, h, hz, dark, a) {
    const src = newCv(w, h); src.getContext("2d").drawImage(x.canvas, 0, 0);
    for (let y = hz; y < h; y += 2) { const k = (y - hz) / (h - hz), sy = Math.max(0, hz - (y - hz) * 1.05 - 1), j = Math.sin(y * .45 + Math.sin(y * .13) * 3) * mix(1, 13, k); x.drawImage(src, 0, sy, w, 2, j - 14, y, w + 28, 2.4); }
    x.fillStyle = grad(x, h, [[0, dark[0]], [1, dark[1]]], hz); x.globalAlpha = a; x.fillRect(0, hz, w, h - hz); x.globalAlpha = 1;
  }
  const PAINT = {
    peaks(x, w, h) {
      x.fillStyle = grad(x, h * .6, [[0, "#31456e"], [.45, "#b77f86"], [.8, "#f3b779"], [1, "#ffe2b0"]]); x.fillRect(0, 0, w, h);
      clouds(x, w, 0, h * .42, 5, "#ffd9b8", .05, .16, .5, .8); glow(x, w * .64, h * .42, w * .75, "#fff0c4", .95); glow(x, w * .64, h * .42, w * .1, "#ffffff", 1);
      layers(x, w, h, { from: .47, to: .88, seed: 21, far: "#cf9a8d", near: "#141a2c", haze: "#efc09a", trees: 1, n: 7 });
    },
    sea(x, w, h) {
      const hz = Math.round(h * .56); x.fillStyle = grad(x, hz, [[0, "#26355f"], [.4, "#8a5f86"], [.72, "#f08a5d"], [1, "#ffd58a"]]); x.fillRect(0, 0, w, hz + 2);
      clouds(x, w, h * .02, h * .5, 12, "#ffcfa6", .035, .2, .47, .85); clouds(x, w, h * .2, h * .56, 31, "#7a3f62", .04, .26, .54, .7);
      glow(x, w * .42, hz - h * .035, w * .8, "#ffe3a0", .95); x.fillStyle = "#fffbe8"; x.beginPath(); x.arc(w * .42, hz - h * .035, w * .062, 0, 7); x.fill();
      ridge(x, w, hz + 1, hz + h * .02, h * .06, 9, 2.4, "#6d3f5b"); mirror(x, w, h, hz, ["#40294f", "#0d1026"], .5);
      const r = rng(4); for (let i = 0; i < 420; i++) { const k = r() ** 1.6, y = hz + 3 + k * (h - hz), s = mix(5, 70, k), cx = w * .42 + (r() - .5) * mix(w * .16, w * .85, k); x.globalAlpha = .1 + r() * .5 * (1 - k * .6); x.fillStyle = r() > .4 ? "#ffd995" : "#ff9e6b"; x.fillRect(cx - s / 2, y, s, mix(.8, 2.6, k)); } x.globalAlpha = 1;
    },
    city(x, w, h) {
      const hz = Math.round(h * .6); x.fillStyle = grad(x, hz, [[0, "#070b1f"], [.5, "#16224a"], [.86, "#5a4166"], [1, "#d88f5e"]]); x.fillRect(0, 0, w, hz + 2); stars(x, w, h * .32, 90, 3);
      clouds(x, w, h * .1, h * .55, 8, "#8a6b95", .05, .2, .52, .5); const r = rng(77);
      [["#2c3158", .19, 26], ["#1a1d3c", .25, 34], ["#0d1026", .16, 40]].forEach(([c, top, bw], L) => { let i = -10; while (i < w) { const W = bw * (.5 + r()), H = h * top * (.25 + r() * r() * 1.1); x.fillStyle = c; x.fillRect(i, hz - H, W, H + 2); if (r() > .82) x.fillRect(i + W / 2 - 1, hz - H - 24, 2, 24);
        for (let yy = hz - H + 6; yy < hz - 4; yy += 6) for (let xx = i + 3; xx < i + W - 4; xx += 5) if (r() > (L ? .58 : .7)) { x.globalAlpha = .35 + r() * .65; x.fillStyle = r() > .85 ? "#bfe0ff" : r() > .4 ? "#ffd48a" : "#ffb35c"; x.fillRect(xx, yy, 2.4, 2.6); } x.globalAlpha = 1; i += W + r() * 5; } });
      for (let i = 0; i < 26; i++) glow(x, r() * w, hz - r() * h * .03, 10 + r() * 16, r() > .3 ? "#ffcf7d" : "#ff8b5c", .8); mirror(x, w, h, hz, ["#0a0d24", "#03040d"], .45);
    },
    aurora(x, w, h) {
      const hz = Math.round(h * .66); x.fillStyle = grad(x, hz, [[0, "#050a1c"], [.6, "#0c2a3f"], [1, "#2b5a5c"]]); x.fillRect(0, 0, w, hz + 2); stars(x, w, hz * .8, 220, 6);
      x.globalCompositeOperation = "screen"; const n = noise(14);
      [["70,255,190", 0], ["120,120,255", .07], ["230,110,220", -.05]].forEach(([c, o], k) => { for (let i = 0; i < w; i += 2) { const y = h * (.2 + o + .2 * n(i / w * 2.6 + k, 2)), H = h * (.16 + .26 * n(i / w * 9 + k * 5, 7)), g = x.createLinearGradient(0, y, 0, y + H), a = .5 * n(i / w * 24 + k, 3) + .12; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.75, `rgba(${c},${a * (k ? .5 : .9)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(i, y, 2.6, H); } });
      x.globalCompositeOperation = "source-over"; ridge(x, w, hz + 1, hz - h * .03, h * .15, 33, 2.8, "#12303a"); ridge(x, w, hz + 1, hz - h * .005, h * .09, 40, 3.6, "#081a22", 1); mirror(x, w, h, hz, ["#06202a", "#02070f"], .42);
    },
    dunes(x, w, h) {
      x.fillStyle = grad(x, h * .55, [[0, "#3c4a78"], [.5, "#c9868a"], [1, "#ffd3a0"]]); x.fillRect(0, 0, w, h); clouds(x, w, 0, h * .4, 19, "#ffe3cf", .04, .22, .5, .6); glow(x, w * .24, h * .4, w * .6, "#fff0cf", .8);
      const n = noise(3); for (let i = 0; i < 6; i++) { const t = i / 5, b = h * mix(.46, .9, t), A = h * mix(.05, .17, t), f = (u) => b - A * (Math.sin(u * mix(5, 2.6, t) + i * 1.9) * .5 + n(u * 2 + i * 9, i, 2));
        x.beginPath(); x.moveTo(0, h); for (let k = 0; k <= w; k += 3) x.lineTo(k, f(k / w)); x.lineTo(w, h); x.fillStyle = grad(x, b + h * .2, [[0, mixc("#f7c08d", "#d98149", t)], [.5, mixc("#dd9a78", "#8a4630", t)], [1, mixc("#c98672", "#38202c", t)]], b - A); x.fill();
        x.beginPath(); let on = 0; for (let k = 0; k <= w; k += 3) { const u = k / w, s = f(u + .02) - f(u); if (s > 0) { const y = f(u); x.moveTo(k, y); x.lineTo(k + 26 + s * 14, y + mix(16, 90, t)); on = 1; } } if (on) { x.strokeStyle = mixc("#a65f58", "#3a1c28", t); x.globalAlpha = .28; x.lineWidth = 5; x.stroke(); x.globalAlpha = 1; } }
    },
    bokeh(x, w, h) {
      x.fillStyle = grad(x, h, [[0, "#1c0f16"], [.55, "#4a2417"], [1, "#160b10"]]); x.fillRect(0, 0, w, h); const r = rng(28); x.globalCompositeOperation = "screen";
      for (let i = 0; i < 95; i++) { const s = 8 + r() ** 2 * 62, cx = r() * w, cy = h * (.04 + r() * .62), c = ["255,196,110", "255,150,80", "255,226,170", "255,120,110"][r() * 4 | 0], a = .1 + r() * .32, g = x.createRadialGradient(cx, cy, 0, cx, cy, s); g.addColorStop(0, `rgba(${c},${a * .6})`); g.addColorStop(.86, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, s, 0, 7); x.fill(); }
      x.globalCompositeOperation = "source-over"; x.fillStyle = grad(x, h, [[0, "rgba(30,14,14,0)"], [.4, "#2a1512"], [1, "#0e0709"]], h * .6); x.fillRect(0, h * .6, w, h); glow(x, w * .5, h * .74, w * .5, "#ffbe78", .4);
    },
    moon(x, w, h) {
      x.fillStyle = grad(x, h, [[0, "#0a0f2c"], [.6, "#31386f"], [1, "#8d6f98"]]); x.fillRect(0, 0, w, h); stars(x, w, h * .7, 260, 12); const cx = w * .6, cy = h * .3, R = w * .13; glow(x, cx, cy, w * .6, "#ffeccb", .7);
      const S = 200, m = newCv(S, S), q = m.getContext("2d"), d = q.createImageData(S, S), n = noise(41); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i - S / 2) / (S / 2 - 1), v = (j - S / 2) / (S / 2 - 1), k = u * u + v * v; if (k < 1) { const z = Math.sqrt(1 - k), s = (.72 + .5 * (n(u * 3 + 5, v * 3 + 5) - .3)) * (.55 + .5 * z); d.data.set([255 * s, 244 * s, 220 * s, Math.min(1, (1 - k) * 22) * 255], (j * S + i) * 4); } } q.putImageData(d, 0, 0); x.drawImage(m, cx - R, cy - R, R * 2, R * 2);
      clouds(x, w, h * .18, h * .62, 23, "#c4a9cd", .045, .17, .5, .75); layers(x, w, h, { from: .72, to: .93, seed: 60, far: "#6d6394", near: "#0a0c1e", haze: "#a285ab", trees: 1, n: 5 });
    },
    snow(x, w, h) {
      x.fillStyle = grad(x, h * .7, [[0, "#4f7fb8"], [.6, "#bcd4e8"], [1, "#fdeedd"]]); x.fillRect(0, 0, w, h); clouds(x, w, 0, h * .5, 27, "#ffffff", .045, .15, .46, .95); glow(x, w * .8, h * .22, w * .6, "#fff6dd", .8);
      layers(x, w, h, { from: .5, to: .9, seed: 104, far: "#dbe6f2", near: "#16263c", haze: "#f3f6fb", trees: 1, n: 6 });
    },
  };
  // folded satin
  const SILK = { gold: ["#2a1604", "#b98532", "#fff0c2"], ruby: ["#1f0410", "#a01c44", "#ffc2cc"], emerald: ["#02150f", "#0f7a5a", "#c9ffe6"], sapphire: ["#050a26", "#2a4cb8", "#d3e2ff"], amethyst: ["#120522", "#6e3bb0", "#ecd6ff"], pearl: ["#5d5148", "#cfc1b0", "#ffffff"], night: ["#07060d", "#2a2238", "#c9a86a"] };
  function silk(x, w, h, name) {
    const W = 180, H = Math.round(180 * h / w), c = newCv(W, H), q = c.getContext("2d"), d = q.createImageData(W, H), [a, b, e] = SILK[name].map(hex), sd = name.length * 1.7;
    const f = (i, j) => { const u = i / W * 3, v = j / W * 3; return Math.sin(u * 2.1 + v * 1.3 + 1.7 * Math.sin(v * 1.5 + sd + Math.sin(u * 1.2 + sd)) + .6 * Math.sin(u * 3.1 - v * 2.2)); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const dx = f(i + 1.2, j) - f(i - 1.2, j), dy = f(i, j + 1.2) - f(i, j - 1.2), l = Math.max(0, Math.min(1, .42 + dx * 2.6 + dy * 1.5)), s = Math.pow(l, 5), k = Math.min(1, l * 1.25); d.data.set([0, 1, 2].map((z) => mix(mix(a[z], b[z], k), e[z], s * .85)).concat(255), (j * W + i) * 4); }
    q.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h);
  }
  window.ProCovers = {
    names: ["peaks", "sea", "city", "aurora", "dunes", "bokeh", "moon", "snow", "silk-gold", "silk-ruby", "silk-emerald", "silk-sapphire", "silk-amethyst", "silk-pearl", "silk-night"],
    paint(name, w, h) { const c = newCv(w, h), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; if (name.startsWith("silk-")) silk(x, w, h, name.slice(5)); else PAINT[name](x, w, h); return c; },
  };
})();
