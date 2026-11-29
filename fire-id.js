/* 🪪 ID badges on profiles (under the photo), built on the owner's pictures.
   "fire": fire-and-ruby plate (men / default) — moving flames, ruby glints, embers, little flames on the letters.
   "pink": rose-gold & pink-diamond plate with butterflies (women) — flapping butterflies, diamond sparkles, petals.
   ⚡ Light on every phone: each badge is drawn ONCE (20 pictures of a 2-second loop), saved on the phone,
   and then simply played back by the browser (a CSS animation, no drawing work at all). Next time it shows instantly.
   API: FireId.render(element, id, design = "fire", { still }) */
(function () {
  const CSSW = 100;
  // always drawn at a high resolution (640 px wide) and shrunk by the browser, so it is razor-sharp at any size
  const OW = 640;
  const LOOP = 2, FR = 20, TAU = Math.PI * 2;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FAR = [-9999, -9999, 1];
  const BOX = "fid-sheets-v1", LRU_KEY = "fid_lru", LRU_MAX = 40;

  const DESIGNS = {
    fire: {
      src: "photo_2026-11-29_07-41-52.jpg", RW: 1280, RH: 698, crop: [150, 150, 1000, 400],
      patch: [482, 1046, 262, 432], text: { cx: 757, cy: 350, max: 530, fs: 104 },
      cap: [330, 955, 347, 140], med: [348, 345, 84], glow: [1, .22, .12], fire: 1, bf: [], fadeR: 58,
      metal: [[0, "#fff6cc"], [.35, "#ffd468"], [.62, "#c8780f"], [.8, "#ffdf8a"], [1, "#a85a08"]], shadow: "rgba(255,120,20,.95)", base: "#ffb040", stroke: "#4a1200", halo: ["rgba(255,110,20,.30)", "rgba(255,60,0,0)"],
      glints: (() => { const g = []; for (let x = 448; x <= 1068; x += 20.5) g.push([x, 231], [x, 463]); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; g.push([348 + Math.cos(a) * 112, 345 + Math.sin(a) * 112]); } return g; })(),
      glintCol: "rgba(255,200,220,.5)", fx: "embers"
    },
    pink: {
      src: "photo_2026-11-29_08-00-02.jpg", RW: 1280, RH: 714, crop: [140, 60, 1080, 550],
      patch: [458, 1032, 290, 420], text: { cx: 742, cy: 353, max: 550, fs: 100 },
      cap: [318, 955, 358, 150], med: [343, 330, 70], glow: [1, .45, .8], fire: 0, fadeR: 150,
      bf: [[1045, 170, 72], [1168, 300, 48], [1010, 495, 76], [280, 505, 80], [495, 130, 56], [340, 100, 36], [830, 100, 42], [515, 575, 44]],
      metal: [[0, "#fff3ea"], [.35, "#f7cbb2"], [.62, "#c4806a"], [.8, "#ffe2d2"], [1, "#94523c"]], shadow: "rgba(255,120,190,.75)", base: "#f0a0b8", stroke: "#4a1024", halo: ["rgba(255,120,190,.22)", "rgba(255,60,150,0)"],
      glints: (() => { const g = []; for (let x = 300; x <= 1060; x += 21.5) g.push([x, 222]); for (let x = 300; x <= 985; x += 21.5) g.push([x, 490]); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; g.push([343 + Math.cos(a) * 112, 333 + Math.sin(a) * 112]); } g.push([343, 330], [330, 315], [360, 345]); return g; })(),
      glintCol: "rgba(255,190,230,.55)", fx: "petals"
    }
  };
  // every moving thing repeats exactly every LOOP seconds, so the 20 pictures loop with no jump
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const d of Object.values(DESIGNS)) {
    d.OH = Math.round(OW * d.crop[3] / d.crop[2]);
    d.glints.forEach((g) => g.push(rnd() * TAU, 1 + Math.floor(rnd() * 2)));
    const [CX, CY, CW, CH] = d.crop;
    d.parts = Array.from({ length: d.fx === "embers" ? 70 : 18 }, () => ({ x: CX + rnd() * CW, off: rnd(), k: 1 + Math.floor(rnd() * 2), ph: rnd() * TAU, s: d.fx === "embers" ? 1.2 + rnd() * 2.6 : 3 + rnd() * 3, r: rnd() * TAU, dir: rnd() > .5 ? 1 : -1 }));
    d.dust = Array.from({ length: 40 }, () => ({ x: CX + rnd() * CW, off: rnd(), ph: rnd() * TAU, s: 1.5 + rnd() * 2.5 }));
  }
  const MAXOH = Math.max(...Object.values(DESIGNS).map((d) => d.OH));

  /* ---------- the one shared WebGL drawer (only used while making a badge) ---------- */
  let glReady = null, gl, gcv, prog, L = {};
  function initGL() {
    if (glReady !== null) return glReady;
    gcv = document.createElement("canvas"); gcv.width = OW; gcv.height = MAXOH;
    gl = gcv.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) return (glReady = false);
    const vs = `attribute vec2 a;uniform vec4 crop;varying vec2 P;void main(){vec2 v=vec2(a.x*.5+.5,.5-a.y*.5);P=crop.xy+v*crop.zw;gl_Position=vec4(a,0,1);}`;
    const fs = `precision highp float;uniform sampler2D img,pt;uniform float ph,uFire,fadeR;uniform vec2 R;uniform vec4 cap;uniform vec3 med,glow,uB[8];varying vec2 P;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 float d=length(P-vec2(clamp(P.x,cap.x,cap.y),cap.z));float outA=smoothstep(cap.w,cap.w+28.,d);
 float md=length(P-med.xy);float inM=(1.-smoothstep(med.z-8.,med.z+8.,md))*uFire;float area=max(outA*uFire,inM);
 vec2 c1=vec2(cos(ph),sin(ph))*1.6;
 float n1=n(P*vec2(.02,.012)+c1),n2=n(P*vec2(.035,.022)+vec2(7.,0.)+c1.yx);
 vec2 off=vec2((n1-.5)*7.,(n2-.5)*12.-3.)*area;
 for(int i=0;i<8;i++){vec3 b=uB[i];vec2 dl=P-b.xy;float w=(1.-smoothstep(b.z*.55,b.z,length(dl)))*smoothstep(cap.w-10.,cap.w+18.,d);
   float s=1.-.22*(.5+.5*sin(ph*2.+float(i)*1.9))*w;off.x+=dl.x/s-dl.x;}
 vec4 c=texture2D(img,(P+off)/R);
 float fm=smoothstep(.12,.45,c.r-c.b)*smoothstep(.12,.45,c.g)*area;c.rgb*=1.+fm*(.22*sin(ph*2.+n1*9.)+.12);
 c.rgb+=glow*.28*(.55+.45*sin(ph))*(1.-smoothstep(8.,med.z*.75,md));
 vec4 p=texture2D(pt,P/R);c.rgb=mix(c.rgb,p.rgb,p.a);
 float l=dot(c.rgb,vec3(.3,.59,.11));float gm=smoothstep(.42,.75,l)*step(c.b,c.g)*smoothstep(.05,.22,c.r-c.b)*(1.-outA);
 float bx=mix(-300.,1700.,fract(ph/6.2831853));c.rgb+=vec3(1.,.92,.75)*exp(-pow((P.x+P.y*.55-bx)/42.,2.))*gm*.6;
 // clean edges on any background: the plate stays solid; outside it, dark smoke is dropped and the flames fade out
 // softly before the edge of the picture (no hard cut, no dirty brown halo on a light page)
 float a=max(max(c.r,c.g),c.b),inside=1.-smoothstep(cap.w-6.,cap.w+6.,d);
 float fade=1.-smoothstep(cap.w+fadeR*.35,cap.w+fadeR,d);
 float al=mix(smoothstep(.16,.42,a)*fade,1.,inside);
 vec3 col=mix(min(c.rgb/max(a,.3),1.),c.rgb,inside);
 gl_FragColor=vec4(col,al);}`;
    const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return (glReady = false); }
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    ["ph", "uFire", "fadeR", "R", "cap", "med", "glow", "uB", "crop", "img", "pt"].forEach((k) => (L[k] = gl.getUniformLocation(prog, k === "uB" ? "uB[0]" : k)));
    gl.uniform1i(L.img, 0); gl.uniform1i(L.pt, 1);
    return (glReady = true);
  }
  function mkTex(unit, source) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); return t;
  }

  let fontP = null;
  function loadDesign(D) {
    if (D.ready) return D.ready;
    D.ready = (async () => {
      if (!fontP) fontP = document.fonts ? document.fonts.load("900 100px Cinzel").catch(() => {}) : Promise.resolve();
      const img = new Image(); img.src = D.src; await img.decode(); await fontP;
      D.img = img; D.W = img.naturalWidth; D.H = img.naturalHeight; D.sx = D.W / D.RW; D.sy = D.H / D.RH;
      const s = document.createElement("canvas"); s.width = D.W; s.height = D.H; const c = s.getContext("2d", { willReadFrequently: true }); c.drawImage(img, 0, 0);
      D.data = c.getImageData(0, 0, D.W, D.H).data;
      if (initGL()) D.tex = mkTex(0, s);
    })();
    D.ready.catch(() => { D.ready = null; });
    return D.ready;
  }

  // the plate behind the number is rebuilt from its own top/bottom edges, then the new number is drawn in metal
  function makePatch(D, num) {
    const { W, H, sx, sy, data } = D, [X0, X1, Y0, Y1] = D.patch, tx = D.text;
    const pc = document.createElement("canvas"); pc.width = W; pc.height = H; const px = pc.getContext("2d");
    const x0 = Math.round(X0 * sx), x1 = Math.round(X1 * sx), y0 = Math.round(Y0 * sy), y1 = Math.round(Y1 * sy), band = Math.max(4, Math.round(12 * sy)), pw = x1 - x0, ph = y1 - y0;
    const lum = (i) => data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11;
    const pick = (x, ya, yb) => { let bi = 0, bl = 1e9; for (let y = ya; y < yb; y++) { const i = (y * W + x) * 4, l = lum(i); if (l < bl) { bl = l; bi = i; } } return [data[bi], data[bi + 1], data[bi + 2]]; };
    const top = [], bot = []; for (let x = x0; x < x1; x++) { top.push(pick(x, y0, y0 + band)); bot.push(pick(x, y1 - band, y1)); }
    const sm = (a) => a.map((_, k) => { let r = 0, g = 0, b = 0, n = 0; for (let j = -8; j <= 8; j++) { const v = a[Math.min(a.length - 1, Math.max(0, k + j))]; r += v[0]; g += v[1]; b += v[2]; n++; } return [r / n, g / n, b / n]; });
    const T = sm(top), B = sm(bot), id = px.createImageData(pw, ph), fe = 12 * sx;
    for (let y = 0; y < ph; y++) { const v = y / (ph - 1); for (let x = 0; x < pw; x++) { const o = (y * pw + x) * 4, a = T[x], b = B[x];
      id.data[o] = a[0] + (b[0] - a[0]) * v; id.data[o + 1] = a[1] + (b[1] - a[1]) * v; id.data[o + 2] = a[2] + (b[2] - a[2]) * v;
      id.data[o + 3] = 255 * Math.min(1, Math.min(x, pw - 1 - x, y * 1.6, (ph - 1 - y) * 1.6) / fe); } }
    px.putImageData(id, x0, y0);
    px.save(); px.scale(sx, sy); px.beginPath(); px.rect(X0 + 4, Y0 + 4, X1 - X0 - 8, Y1 - Y0 - 8); px.clip();
    const label = "ID " + num; let fs = tx.fs; px.font = `900 ${fs}px Cinzel, Georgia, serif`; let w = px.measureText(label).width;
    if (w > tx.max) { fs *= tx.max / w; px.font = `900 ${fs}px Cinzel, Georgia, serif`; w = tx.max; }
    const cx = tx.cx, cy = tx.cy;
    const glow = px.createRadialGradient(cx, cy, 10, cx, cy, w * .62); glow.addColorStop(0, D.halo[0]); glow.addColorStop(1, D.halo[1]); px.fillStyle = glow; px.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    px.textAlign = "center"; px.textBaseline = "middle";
    px.shadowColor = D.shadow; px.shadowBlur = 24; px.fillStyle = D.base; px.fillText(label, cx, cy);
    px.shadowBlur = 0; px.lineWidth = 5; px.strokeStyle = D.stroke; px.lineJoin = "round"; px.strokeText(label, cx, cy);
    const gr = px.createLinearGradient(0, cy - fs * .4, 0, cy + fs * .4); D.metal.forEach(([o, c]) => gr.addColorStop(o, c));
    px.fillStyle = gr; px.fillText(label, cx, cy);
    px.globalAlpha = .55; px.lineWidth = 1.6; px.strokeStyle = "#fffbf2"; px.strokeText(label, cx, cy - 1.5); px.restore();
    return { pc, box: { x0: cx - w / 2, x1: cx + w / 2, top: cy - fs * .36 } };
  }

  // sparkles, embers / petals and the little letter flames — all repeat exactly every LOOP seconds
  function effects(c, D, box, t) {
    const [CX, CY, CW, CH] = D.crop, k = OW / CW, ph = t / LOOP * TAU, u = t / LOOP;
    // particles fade out the same way as the flames, so nothing floats at the cut edge of the picture
    const fadeAt = (x, y) => { const d = Math.hypot(x - Math.min(Math.max(x, D.cap[0]), D.cap[1]), y - D.cap[2]) - D.cap[3], a = D.fadeR * .35;
      return d <= a ? 1 : d >= D.fadeR ? 0 : 1 - (d - a) / (D.fadeR - a); };
    c.setTransform(k, 0, 0, D.OH / CH, -CX * k, -CY * D.OH / CH); c.globalCompositeOperation = "lighter";
    D.glints.forEach(([x, y, p0, kk]) => { const v = Math.pow(Math.max(0, Math.sin(ph * kk + p0)), 14); if (v < .02) return; const r = 3 + v * 9;
      c.globalAlpha = v; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(.3, D.glintCol); g.addColorStop(1, "rgba(255,0,120,0)");
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - r * 1.6, y); c.lineTo(x + r * 1.6, y); c.moveTo(x, y - r * 1.6); c.lineTo(x, y + r * 1.6); c.stroke(); });
    if (D.fx === "embers") {
      D.parts.forEach((e) => { const y = CY + CH - ((u * e.k + e.off) % 1) * CH, x = e.x + Math.sin(ph * e.k + e.ph) * 6;
        const fa = fadeAt(x, y); if (!fa) return;
        c.globalAlpha = (.5 + .5 * Math.sin(ph * 3 + e.ph)) * fa; c.fillStyle = "#ffa040"; c.beginPath(); c.arc(x, y, e.s, 0, 7); c.fill(); });
      for (let i = 0; i < 14; i++) { const x = box.x0 + (i + .5) / 14 * (box.x1 - box.x0), f = .5 + .5 * Math.sin(ph * 4 + i * 2.1) * Math.sin(ph * 3 + i), h = 14 + f * 16, y = box.top + 6;
        c.globalAlpha = .35 + f * .4; const g = c.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, "rgba(255,200,80,.9)"); g.addColorStop(.5, "rgba(255,110,20,.6)"); g.addColorStop(1, "rgba(255,40,0,0)"); c.fillStyle = g;
        c.beginPath(); c.moveTo(x - h * .22, y); c.quadraticCurveTo(x - h * .25, y - h * .5, x, y - h); c.quadraticCurveTo(x + h * .25, y - h * .5, x + h * .22, y); c.closePath(); c.fill(); }
    } else {
      c.globalCompositeOperation = "source-over";
      D.parts.forEach((e) => { const y = CY + ((u + e.off) % 1) * CH, x = e.x + Math.sin(ph + e.ph) * 20;
        const fa = fadeAt(x, y); if (!fa) return;
        c.globalAlpha = (.55 + .35 * Math.sin(ph * 2 + e.ph)) * fa; c.save(); c.translate(x, y); c.rotate(e.r + ph * e.dir); c.scale(1, .55 + .45 * Math.sin(ph * 2 + e.ph));
        const g = c.createLinearGradient(-e.s * 2, 0, e.s * 2, 0); g.addColorStop(0, "#ff7ab0"); g.addColorStop(1, "#ffd0e4"); c.fillStyle = g;
        c.beginPath(); c.ellipse(0, 0, e.s * 2.2, e.s * 1.3, 0, 0, 7); c.fill(); c.restore(); });
      c.globalCompositeOperation = "lighter";
      D.dust.forEach((e) => { const y = CY + CH - ((u + e.off) % 1) * CH, x = e.x + Math.sin(ph + e.ph) * 6;
        const fa = fadeAt(x, y); if (!fa) return;
        c.globalAlpha = Math.pow(Math.max(0, Math.sin(ph * 2 + e.ph)), 3) * fa; c.fillStyle = "#ffe0f0"; c.beginPath(); c.arc(x, y, e.s * .6, 0, 7); c.fill(); });
    }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
  }

  function drawFrame(c, D, pt, ptex, box, t) {
    const [CX, CY, CW, CH] = D.crop; c.clearRect(0, 0, OW, D.OH);
    if (gl && D.tex) {
      gl.viewport(0, 0, OW, D.OH);
      gl.uniform1f(L.ph, t / LOOP * TAU); gl.uniform1f(L.uFire, D.fire); gl.uniform1f(L.fadeR, D.fadeR); gl.uniform2f(L.R, D.RW, D.RH); gl.uniform4f(L.crop, CX, CY, CW, CH);
      gl.uniform4f(L.cap, ...D.cap); gl.uniform3f(L.med, ...D.med); gl.uniform3f(L.glow, ...D.glow);
      const bf = []; for (let i = 0; i < 8; i++) bf.push(...(D.bf[i] || FAR)); gl.uniform3fv(L.uB, bf);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, D.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ptex);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      c.drawImage(gcv, 0, MAXOH - D.OH, OW, D.OH, 0, 0, OW, D.OH);
    } else {
      c.drawImage(D.img, CX * D.sx, CY * D.sy, CW * D.sx, CH * D.sy, 0, 0, OW, D.OH); c.drawImage(pt, CX * D.sx, CY * D.sy, CW * D.sx, CH * D.sy, 0, 0, OW, D.OH);
    }
    effects(c, D, box, t);
  }

  /* ---------- saved badges ---------- */
  const mem = new Map();   // key → object URL of the finished 20-picture strip
  const keyOf = (design, num) => `/fid/v2/${design}/${num}/${OW}`;
  function touch(key) {
    try {
      const l = JSON.parse(localStorage.getItem(LRU_KEY) || "[]").filter((k) => k !== key); l.push(key);
      const drop = l.splice(0, Math.max(0, l.length - LRU_MAX)); localStorage.setItem(LRU_KEY, JSON.stringify(l));
      if (drop.length) caches.open(BOX).then((b) => drop.forEach((k) => b.delete(k))).catch(() => {});
    } catch {}
  }
  async function fromBox(key) {
    try { const b = await caches.open(BOX); const r = await b.match(key); if (r) return URL.createObjectURL(await r.blob()); } catch {}
    return null;
  }
  let makeQ = Promise.resolve();
  function make(D, design, num, firstFrame) {   // one badge at a time, so the phone never stutters
    const job = makeQ.then(async () => {
      await loadDesign(D);
      const { pc, box } = makePatch(D, num), ptex = gl && D.tex ? mkTex(1, pc) : null;
      const f = document.createElement("canvas"); f.width = OW; f.height = D.OH; const fc = f.getContext("2d");
      drawFrame(fc, D, pc, ptex, box, 0); firstFrame?.(f);
      const strip = document.createElement("canvas"); strip.width = OW; strip.height = D.OH * FR; const sc = strip.getContext("2d");
      for (let i = 0; i < FR; i++) { drawFrame(fc, D, pc, ptex, box, i / FR * LOOP); sc.drawImage(f, 0, i * D.OH); }
      if (ptex) gl.deleteTexture(ptex);
      const blob = await new Promise((r) => strip.toBlob(r, "image/webp", .9));
      const key = keyOf(design, num);
      try { const b = await caches.open(BOX); await b.put(key, new Response(blob, { headers: { "Content-Type": blob.type || "image/png" } })); touch(key); } catch {}
      const url = URL.createObjectURL(blob); mem.set(key, url); return url;
    });
    makeQ = job.catch(() => {});
    return job;
  }

  function show(el, url, D, num) {
    el.textContent = "";
    const box = document.createElement("div"); box.className = "fid-box"; box.style.aspectRatio = `${OW} / ${D.OH}`; box.setAttribute("role", "img"); box.setAttribute("aria-label", "ID " + num);
    const im = document.createElement("img"); im.className = "fid-strip"; im.alt = ""; im.decoding = "async"; im.src = url;
    if (still) im.style.animation = "none";
    box.appendChild(im); el.appendChild(box);
  }

  async function render(el, id, design, opts = {}) {
    const name = DESIGNS[design] ? design : "fire", D = DESIGNS[name], num = String(id);
    el.dataset.fid = name + "|" + num;
    if (opts.still) {   // shop tiles: one sharp picture, no animation
      await loadDesign(D);
      const { pc, box } = makePatch(D, num), ptex = gl && D.tex ? mkTex(1, pc) : null;
      let cv = el.querySelector("canvas.fid-cv"); if (!cv) { el.textContent = ""; cv = document.createElement("canvas"); cv.className = "fid-cv"; el.appendChild(cv); }
      cv.width = OW; cv.height = D.OH; drawFrame(cv.getContext("2d"), D, pc, ptex, box, .35);
      if (ptex) gl.deleteTexture(ptex); return;
    }
    const key = keyOf(name, num);
    let url = mem.get(key) || await fromBox(key);
    if (el.dataset.fid !== name + "|" + num) return;   // a newer request took this place
    if (url) { mem.set(key, url); touch(key); return show(el, url, D, num); }
    url = await make(D, name, num, (f) => {   // first picture at once while the rest is being made
      if (el.dataset.fid !== name + "|" + num) return;
      el.textContent = ""; const c = document.createElement("canvas"); c.className = "fid-cv"; c.width = OW; c.height = D.OH; c.getContext("2d").drawImage(f, 0, 0); el.appendChild(c);
    });
    if (el.dataset.fid === name + "|" + num && el.isConnected) show(el, url, D, num);
  }

  const css = document.createElement("style");
  css.textContent = `.pf2-idline.fire{display:block;margin:16px auto 0;padding:0;line-height:0;background:none;border:0;cursor:pointer}
  .pf2-idline.fire::after{content:none}
  .pf2-idline.fire .fid-cv,.pf2-idline.fire .fid-box{display:block;width:${CSSW}px;max-width:78vw;height:auto}
  .fid-box{overflow:hidden;contain:strict;position:relative}
  .fid-strip{display:block;width:100%;height:auto;image-rendering:auto;animation:fidplay ${LOOP}s steps(${FR}) infinite;will-change:transform}
  @keyframes fidplay{to{transform:translateY(-100%)}}
  @media (prefers-reduced-motion:reduce){.fid-strip{animation:none}}`;
  document.head.appendChild(css);
  const fl = document.createElement("link"); fl.rel = "stylesheet"; fl.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@900&display=swap"; document.head.appendChild(fl);
  window.FireId = { render };
})();
