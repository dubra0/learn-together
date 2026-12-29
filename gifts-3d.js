/* =====================================================================
   Learn Together — 🎁 11 gold 3D gifts + ✈️ the VIP jet entrance
   - Drawn live in 3D (three.js). three.js is downloaded only the first time a 3D gift,
     a gift picture or the jet is needed — never while the app is opening.
   - Every gift builds itself piece by piece (from below, left, right, front, above),
     then shines with gold dust and twinkles, and flies away. No name on screen: only the gift.
   - No sound, and no dark screen: the live stays visible behind the gift (v172).
   - window.Gifts3D = { list, has, emoji, play(id), entrance(name), thumb(id), stop(), ready() }
   ===================================================================== */
(() => {
  "use strict";
  // id → emoji (the price and the name live in the database: gift_catalog, update-64)
  const LIST = [
    ["g3_lt", "🌍"], ["g3_crown", "👑"], ["g3_diamond", "💎"], ["g3_rose", "🌹"], ["g3_trophy", "🏆"], ["g3_ring", "💍"],
    ["g3_chest", "🧰"], ["g3_castle", "🏰"], ["g3_watch", "⏱️"], ["g3_heart", "❤️"], ["g3_hourglass", "⏳"],
  ];
  const EMOJI = Object.fromEntries(LIST);
  const PACKS = [];   // more gifts from other files (gifts-show.js …): Gifts3D.extend(list, factory)
  const CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/";
  const THUMB_KEY = "lt_g3thumb_v1:";

  /* ---------- the layer over the app ---------- */
  const css = document.createElement("style");
  css.textContent = `
#g3fx{position:fixed;inset:0;z-index:96;pointer-events:none;opacity:0;transition:opacity .45s}
#g3fx.on{opacity:1}
/* only a soft warm shade right behind the gift: the live stays visible all around it (never a black screen) */
#g3fx .g3-stage{position:absolute;inset:0;background:radial-gradient(62% 34% at 50% 44%,rgba(255,206,110,.42),rgba(150,98,26,.24) 50%,rgba(120,76,16,0) 100%);transition:opacity .45s}
#g3fx.nostage .g3-stage{opacity:0}
#g3fx canvas{position:absolute;inset:0;width:100%;height:100%}
#g3fx .g3-ban{position:absolute;top:calc(18% + env(safe-area-inset-top,0px));left:50%;transform:translate(-50%,-30px);opacity:0;display:flex;align-items:center;gap:8px;
  padding:8px 18px;border-radius:999px;white-space:nowrap;max-width:86vw;font-weight:900;color:#2a1a00;
  background:linear-gradient(135deg,#fff7d1,#f5c95a 45%,#b47a1e);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 22px rgba(245,201,90,.45);transition:opacity .5s,transform .6s cubic-bezier(.2,1.4,.3,1)}
#g3fx .g3-ban.show{opacity:1;transform:translate(-50%,0)}
#g3fx .g3-ban b{overflow:hidden;text-overflow:ellipsis}
#g3fx .g3-ban .g3-qty{font-size:1.6rem;letter-spacing:.02em}
#g3fx .g3-ban.low{top:auto;bottom:calc(16% + env(safe-area-inset-bottom,0px));transform:translate(-50%,30px)}
#g3fx .g3-ban.low.show{transform:translate(-50%,0)}`;
  document.head.appendChild(css);
  let layer = null;
  function getLayer() {
    if (layer) return layer;
    layer = document.createElement("div"); layer.id = "g3fx"; layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = `<div class="g3-stage"></div><canvas></canvas><div class="g3-ban"><span>✈️</span><b dir="auto"></b><span>VIP</span></div>`;
    (document.getElementById("screen-room") || document.body).appendChild(layer);   // in a live: behind the seats and buttons (live-look.js)
    return layer;
  }

  /* ---------- three.js: loaded once, on first use ---------- */
  let engineP = null;
  function engine() {
    if (!engineP) {
      engineP = (async () => {
        const THREE = await import(CDN + "+esm");
        return build(THREE);
      })().catch((e) => { engineP = null; throw e; });
    }
    return engineP;
  }

  function build(THREE) {
    const L = getLayer(), canvas = L.querySelector("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    const DPR = Math.min(1.5, devicePixelRatio || 1);
    renderer.setPixelRatio(DPR);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.4; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    // ✨ a "jeweller's studio" for the reflections: bright soft-boxes in a warm room
    {
      const s = new THREE.Scene();
      s.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x4a3418, side: THREE.BackSide })));
      s.add(new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 4, 32, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd890).multiplyScalar(.75), side: THREE.BackSide })));
      const box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
      box(10, 3, 0, 12, 4, 0xffffff, 3.2); box(2, 12, 11, 2, 3, 0xfff0d0, 2.6); box(2, 12, -11, 2, 3, 0xffe0b0, 1.8);
      box(8, 2, 0, -3, 12, 0xffffff, 1.4); box(4, 4, -6, 6, -10, 0xffb050, 2); box(1, 1, 6, 9, 8, 0xffffff, 14);
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(s, 0.02).texture;
    }
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 300);
    const k1 = new THREE.DirectionalLight(0xfff1d0, 2.6); k1.position.set(4, 7, 9); scene.add(k1);
    const k2 = new THREE.DirectionalLight(0xffc070, 2.2); k2.position.set(-7, 3, -5); scene.add(k2);
    const k3 = new THREE.AmbientLight(0x403020, .5); scene.add(k3);
    // 💡 the light of the room. Gifts from other files may bring their own: userData.look = { env, lights, tone, exp }
    const ROOM = { env: scene.environment, lights: [k1, k2, k3], tone: renderer.toneMapping, exp: renderer.toneMappingExposure };
    let look = ROOM;
    function setLook(n) {
      n = n || ROOM; if (n === look) return;
      look.lights.forEach((l) => scene.remove(l)); n.lights.forEach((l) => scene.add(l));
      scene.environment = n.env; renderer.toneMapping = n.tone; renderer.toneMappingExposure = n.exp; look = n;
    }
    // ⚫ no bloom pass here: it paints the whole canvas solid black (it has no transparency). It ran only on phones
    //    with more than 4 cores, so Android showed a black screen over the live and iPhone did not (v172).
    let W = 0, H = 0;
    function size() {
      W = innerWidth; H = innerHeight;
      renderer.setSize(W, H, false);
      camera.aspect = W / H; camera.updateProjectionMatrix();
    }
    size(); addEventListener("resize", () => { if (!thumbing) size(); });
    const draw = () => renderer.render(scene, camera);
    // the phone took the graphics memory back: end the gift at once (no dead picture on the live), and the next
    // gift starts with a fresh canvas
    canvas.addEventListener("webglcontextlost", () => { finish(); L.remove(); if (layer === L) { layer = null; engineP = null; } });

    /* 💎 materials */
    const M = THREE.MeshPhysicalMaterial;
    const GOLD = new M({ color: 0xffc94d, metalness: 1, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.4 });
    const GOLD2 = new M({ color: 0xffcf5c, metalness: 1, roughness: .14, clearcoat: 1, side: THREE.DoubleSide, emissive: 0x4a3008, emissiveIntensity: .5, envMapIntensity: 1.4 });
    const GOLD_D = new M({ color: 0xc8922e, metalness: 1, roughness: .2, envMapIntensity: 1.3 });
    // see-through glass needs a second full-screen picture every frame: too heavy next to a live on many Android phones
    const CLEAR = /android/i.test(navigator.userAgent) ? 0 : 1;
    const gem = (c, e) => new M({ color: c, metalness: 0, roughness: 0, transmission: .5 * CLEAR,thickness: .6, ior: 1.77, clearcoat: 1, emissive: e, emissiveIntensity: 1.6, flatShading: true, envMapIntensity: 2 });
    const RUBY = gem(0xd0102a, 0x4a0010), SAPPH = gem(0x1d4fd8, 0x0a1a55), EMER = gem(0x0f9d58, 0x053a20);
    const DIAM = new M({ color: 0xeef4ff, metalness: .35, roughness: 0, clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessRange: [150, 900], flatShading: true, envMapIntensity: 4, emissive: 0x2a3a66, emissiveIntensity: .45 });
    const PEARL = new M({ color: 0xf4ecdc, metalness: .25, roughness: .25, clearcoat: 1 });
    const VELVET = new THREE.MeshStandardMaterial({ color: 0x5a0d1a, roughness: .95 });
    const GLASS = new M({ color: 0xffffff, metalness: 0, roughness: .03, transmission: .95 * CLEAR, thickness: .2, transparent: true, opacity: .35, side: THREE.DoubleSide });
    const LACQ = new M({ color: 0x6e0816, roughness: .35, metalness: 0, clearcoat: .6, clearcoatRoughness: .08, emissive: 0x250306, emissiveIntensity: .5, envMapIntensity: .45, side: THREE.DoubleSide });
    const HEART_GOLD = new M({ color: 0xf3c862, metalness: 1, roughness: .28, clearcoat: 1 });
    const RUBY_H = new M({ color: 0xb00a1e, metalness: 0, roughness: .04, clearcoat: 1, clearcoatRoughness: 0, emissive: 0x4a0010, emissiveIntensity: .9, envMapIntensity: 1.2 });
    const WIN = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffa830, emissiveIntensity: 2.4 });
    const FLAG = new THREE.MeshStandardMaterial({ color: 0x9a0f22, emissive: 0x3a0308, side: THREE.DoubleSide });
    const SAND = new THREE.MeshStandardMaterial({ color: 0xf2c160, emissive: 0x7a4e0c, emissiveIntensity: .8, metalness: .5, roughness: .45 });
    const HEAP = new M({ color: 0xf0c25a, metalness: 1, roughness: .3, emissive: 0x4a3008, emissiveIntensity: .5 });
    const JGLASS = new M({ color: 0x07070d, metalness: .4, roughness: .04, clearcoat: 1 });
    const ENGINE = new THREE.MeshBasicMaterial({ color: 0xff9a3c });
    const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
    const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
    const ext = (shape, depth, bevel = .06) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 32 });
    const brilliant = (r) => lathe([[0, -1.1 * r], [.55 * r, -.5 * r], [1.0 * r, .18 * r], [1.05 * r, .28 * r], [.85 * r, .5 * r], [.62 * r, .7 * r], [0, .7 * r]], 24);

    /* ---------- the 11 gifts ---------- */
    function crown() {
      const g = new THREE.Group();
      g.add(mesh(new THREE.CylinderGeometry(1.2, 1.12, .55, 64, 1, true), GOLD2));
      g.add(mesh(new THREE.TorusGeometry(1.13, .07, 16, 96), GOLD, 0, -.27).rotateX(Math.PI / 2));
      g.add(mesh(new THREE.TorusGeometry(1.2, .06, 16, 96), GOLD, 0, .28).rotateX(Math.PI / 2));
      const cap = mesh(new THREE.SphereGeometry(1.08, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), VELVET, 0, .2); cap.scale.y = .75; g.add(cap);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, x = Math.cos(a), z = Math.sin(a);
        g.add(mesh(new THREE.ConeGeometry(.2, .75, 24), GOLD, x * 1.18, .65, z * 1.18));
        g.add(mesh(new THREE.SphereGeometry(.1, 20, 14), PEARL, x * 1.18, 1.06, z * 1.18));
        const st = mesh(new THREE.OctahedronGeometry(.13, 0), i % 2 ? RUBY : SAPPH, x * 1.23, 0, z * 1.23); st.scale.set(1, 1.3, .6); st.lookAt(x * 3, 0, z * 3); g.add(st);
      }
      g.add(mesh(new THREE.SphereGeometry(.2, 32, 20), GOLD, 0, 1.12));
      g.add(mesh(new THREE.BoxGeometry(.08, .4, .08), GOLD, 0, 1.45)); g.add(mesh(new THREE.BoxGeometry(.3, .08, .08), GOLD, 0, 1.5));
      return g;
    }
    function diamond() {
      const g = new THREE.Group(), r = 1.25;
      // 8 slices like an orange: they fly in from all sides and close into one stone
      const prof = [[0, -1.1 * r], [.55 * r, -.5 * r], [1.0 * r, .18 * r], [1.05 * r, .28 * r], [.85 * r, .5 * r], [.62 * r, .7 * r], [0, .7 * r]];
      const dirs = ["right", "right", "up", "left", "left", "left", "down", "right"];
      for (let i = 0; i < 8; i++) {
        const m = mesh(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 3, i * Math.PI / 4, Math.PI / 4), DIAM, 0, .3);
        m.userData.dir = dirs[i]; g.add(m);
      }
      const top = mesh(new THREE.CylinderGeometry(.62 * r, .62 * r, .02, 8), DIAM, 0, .3 + .7 * r); top.userData.dir = "up"; g.add(top);
      return g;
    }
    function rose() {
      const g = new THREE.Group(), petals = [];
      [[.22, 3, 1.9, .95, .0], [.36, 4, 1.5, .9, .5], [.52, 5, 1.15, .82, .2], [.7, 6, .85, .72, .7], [.9, 7, .6, .62, .35]].forEach(([r, n, sy, y, off]) => {
        for (let k = 0; k < n; k++) {
          const p = mesh(new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2 / n * 1.35, Math.PI * .5, Math.PI * .42), GOLD2, 0, y);
          p.scale.y = sy; p.rotation.y = k * Math.PI * 2 / n + off; g.add(p); petals.push(p);
        }
      });
      g.add(mesh(new THREE.SphereGeometry(.16, 24, 16), GOLD, 0, .62));
      g.add(mesh(new THREE.OctahedronGeometry(.07, 0), RUBY, .55, .66, .35));
      g.add(mesh(new THREE.CylinderGeometry(.05, .06, 2.4, 12), GOLD_D, 0, -.85));
      [1, -1].forEach((s) => { const l = new THREE.Shape(); l.moveTo(0, 0); l.quadraticCurveTo(.35, .25, .7, 0); l.quadraticCurveTo(.35, -.25, 0, 0); const m = mesh(ext(l, .02, .02), GOLD, 0, -1 + s * .2, 0); m.rotation.z = s > 0 ? .5 : Math.PI - .5; g.add(m); });
      const head = new THREE.Group(); petals.forEach((p) => head.add(p)); g.add(head);
      g.children.filter((c) => c.position.y > .5 && c !== head).forEach((c) => head.add(c));
      head.rotation.x = .55; head.position.set(0, .1, .15);
      g.userData.petals = petals; g.scale.setScalar(1.25);
      return g;
    }
    function trophy() {
      const g = new THREE.Group();
      g.add(mesh(lathe([[0, -1.5], [.75, -1.5], [.78, -1.38], [.3, -1.22], [.16, -.7], [.32, -.45], [.92, .15], [1.02, 1.05], [.96, 1.08], [.86, .2], [0, -.3]]), GOLD2));
      [1, -1].forEach((s) => g.add(mesh(new THREE.TorusGeometry(.45, .07, 16, 48, Math.PI), GOLD, s * 1.0, .45).rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2)));
      g.add(mesh(new THREE.BoxGeometry(1.7, .35, 1.2), GOLD_D, 0, -1.72));
      const e = mesh(new THREE.OctahedronGeometry(.2, 0), EMER, 0, .45, .98); e.scale.set(1, 1.3, .5); g.add(e);
      return g;
    }
    function ring() {
      const g = new THREE.Group();
      g.add(mesh(new THREE.TorusGeometry(1.0, .15, 32, 120), GOLD));
      g.add(mesh(new THREE.CylinderGeometry(.32, .16, .3, 6), GOLD, 0, 1.18));
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(mesh(new THREE.CylinderGeometry(.03, .03, .45, 8), GOLD, Math.cos(a) * .38, 1.38, Math.sin(a) * .38)); }
      g.add(mesh(brilliant(.48), DIAM, 0, 1.62));
      g.children.forEach((c) => (c.position.y -= .5));
      g.rotation.x = .25; g.scale.setScalar(.95);
      return g;
    }
    function chest() {
      const g = new THREE.Group();
      g.add(mesh(new THREE.BoxGeometry(2.2, 1.1, 1.4), LACQ, 0, -.55));
      [-.95, 0, .95].forEach((x) => g.add(mesh(new THREE.BoxGeometry(.14, 1.14, 1.44), GOLD, x, -.55)));
      g.add(mesh(new THREE.BoxGeometry(2.24, .1, 1.44), GOLD, 0, -1.08));
      const pivot = new THREE.Group(); pivot.position.set(0, 0, -.7); g.add(pivot);
      const lid = mesh(new THREE.CylinderGeometry(.7, .7, 2.2, 32, 1, false, 0, Math.PI), LACQ, 0, 0, .7); lid.rotation.z = Math.PI / 2; pivot.add(lid);
      [-.95, .95].forEach((x) => pivot.add(mesh(new THREE.TorusGeometry(.71, .07, 12, 48, Math.PI), GOLD, x, 0, .7).rotateY(Math.PI / 2)));
      pivot.add(mesh(new THREE.BoxGeometry(.3, .4, .1), GOLD, 0, -.05, 1.42));
      const heap = mesh(new THREE.SphereGeometry(1, 48, 24), HEAP, 0, -.02, 0); heap.scale.set(1.0, .32, .6); g.add(heap);
      [[-.5, RUBY], [.1, SAPPH], [.6, EMER]].forEach(([x, m]) => g.add(mesh(new THREE.OctahedronGeometry(.17, 0), m, x, .3, .1)));
      const coins = [];
      for (let i = 0; i < 18; i++) { const c = mesh(new THREE.CylinderGeometry(.15, .15, .04, 24), GOLD); c.visible = false; g.add(c); coins.push({ c, v: new THREE.Vector3(), r: new THREE.Vector3() }); }
      g.userData = { pivot, coins };
      g.scale.setScalar(1.05);
      return g;
    }
    function castle() {
      const g = new THREE.Group();
      const add = (m) => (g.add(m), m);
      const crenels = (r, y, n, x0 = 0, z0 = 0) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const b = add(mesh(new THREE.BoxGeometry(.1, .13, .1), GOLD, x0 + Math.sin(a) * r, y, z0 + Math.cos(a) * r)); b.rotation.y = a; } };
      const win = (x, y, z, w = .12, h = .2) => { add(mesh(new THREE.BoxGeometry(w, h, .04), WIN, x, y, z)); add(mesh(new THREE.CylinderGeometry(w / 2, w / 2, .04, 16, 1, false, -Math.PI / 2, Math.PI), WIN, x, y + h / 2, z)).rotateX(-Math.PI / 2); };
      add(mesh(new THREE.BoxGeometry(2.7, .22, 1.9), GOLD_D, 0, -1.56));
      add(mesh(new THREE.BoxGeometry(2.4, .7, 1.6), GOLD, 0, -1.1));
      add(mesh(new THREE.BoxGeometry(2.46, .06, 1.66), GOLD_D, 0, -.76));
      add(mesh(new THREE.BoxGeometry(.5, .5, .06), VELVET, 0, -1.2, .8));
      add(mesh(new THREE.CylinderGeometry(.25, .25, .06, 24, 1, false, -Math.PI / 2, Math.PI), VELVET, 0, -.95, .8)).rotateX(-Math.PI / 2);
      add(mesh(new THREE.TorusGeometry(.28, .035, 10, 32, Math.PI), PEARL, 0, -.95, .83));
      add(mesh(new THREE.OctahedronGeometry(.07, 0), RUBY, 0, -.62, .84));
      [[-1.05, -.6], [1.05, -.6], [-1.05, .6], [1.05, .6]].forEach(([x, z]) => {
        add(mesh(new THREE.CylinderGeometry(.3, .34, 1.9, 40), GOLD, x, -.7, z));
        [-1.2, -.5, .12].forEach((y) => add(mesh(new THREE.TorusGeometry(.33, .03, 10, 40), GOLD_D, x, y, z)).rotateX(Math.PI / 2));
        add(mesh(new THREE.CylinderGeometry(.38, .38, .1, 40), GOLD_D, x, .26, z));
        crenels(.33, .37, 8, x, z);
        if (z > 0) win(x, -.25, z + .31);
        add(mesh(new THREE.ConeGeometry(.44, 1.05, 40), GOLD_D, x, .95, z));
        add(mesh(new THREE.SphereGeometry(.06, 16, 12), GOLD, x, 1.5, z));
        add(mesh(new THREE.OctahedronGeometry(.1, 0), SAPPH, x, 1.64, z));
      });
      add(mesh(new THREE.BoxGeometry(1.5, .9, .14), GOLD, 0, -.42, .6));
      add(mesh(new THREE.BoxGeometry(1.2, 1.5, 1.0), GOLD, 0, -.15));
      add(mesh(new THREE.BoxGeometry(1.28, .07, 1.08), GOLD_D, 0, .6));
      [-.3, 0, .3].forEach((x) => win(x, .2, .51));
      [-.3, .3].forEach((x) => win(x, -.35, .68, .1, .16));
      for (let i = 0; i < 6; i++) add(mesh(new THREE.BoxGeometry(.14, .16, .1), GOLD, -.5 + i * .2, .72, .5));
      add(mesh(new THREE.CylinderGeometry(.42, .46, 1.0, 48), GOLD, 0, 1.15));
      add(mesh(new THREE.TorusGeometry(.47, .035, 10, 48), GOLD_D, 0, .75, 0)).rotateX(Math.PI / 2);
      win(0, 1.2, .44, .14, .24);
      add(mesh(new THREE.CylinderGeometry(.52, .52, .1, 48), GOLD_D, 0, 1.68));
      crenels(.47, 1.79, 10);
      add(mesh(new THREE.ConeGeometry(.6, 1.4, 48), GOLD_D, 0, 2.5));
      add(mesh(new THREE.SphereGeometry(.09, 16, 12), GOLD, 0, 3.22));
      add(mesh(new THREE.OctahedronGeometry(.16, 0), RUBY, 0, 3.42));
      add(mesh(new THREE.CylinderGeometry(.015, .015, .5, 8), GOLD, 0, 3.8));
      g.userData.flag = add(mesh(new THREE.PlaneGeometry(.38, .22), FLAG, .2, 3.92));
      // the castle's own building plan: base ↑, left →, right ←, middle hall from the front, top ↓
      const parts = [];
      g.children.forEach((m) => {
        const p = m.position, home = p.clone();
        let from, step;
        if (p.y < -1.0) { from = new THREE.Vector3(0, -7, 0); step = 0; }
        else if (p.x < -.5) { from = new THREE.Vector3(-7, 0, 0); step = 1; }
        else if (p.x > .5) { from = new THREE.Vector3(7, 0, 0); step = 2; }
        else if (p.y < .7) { from = new THREE.Vector3(0, 0, 8); step = 3; }
        else { from = new THREE.Vector3(0, 8, 0); step = 4; }
        if (p.y > .5 && Math.abs(p.x) > .5) from.y += 3;
        parts.push({ m, home, ry: m.rotation.y, from: home.clone().add(from), step, spin: (Math.random() - .5) * 3, landed: false, late: Math.max(0, p.y + 1.6) * .006 });
      });
      g.userData.parts = parts;
      g.scale.setScalar(.6);
      return g;
    }
    function watch() {
      const g = new THREE.Group(), f = new THREE.Group(); f.rotation.x = Math.PI / 2; g.add(f);
      f.add(mesh(new THREE.CylinderGeometry(1.25, 1.25, .3, 96), GOLD));
      f.add(mesh(new THREE.TorusGeometry(1.25, .09, 16, 120), GOLD, 0, .15).rotateX(Math.PI / 2));
      f.add(mesh(new THREE.CylinderGeometry(1.1, 1.1, .02, 96), PEARL, 0, .16));
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const m = mesh(new THREE.BoxGeometry(.06, .03, i % 3 ? .14 : .26), GOLD, Math.sin(a) * .92, .18, -Math.cos(a) * .92); m.rotation.y = -a; f.add(m); }
      [3, 6, 9, 12].forEach((h) => { const a = h * Math.PI / 6; f.add(mesh(new THREE.OctahedronGeometry(.06, 0), SAPPH, Math.sin(a) * .72, .19, -Math.cos(a) * .72)); });
      const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.y = mh.position.y = .2; f.add(hh, mh);
      hh.add(mesh(new THREE.BoxGeometry(.07, .03, .55), GOLD_D, 0, 0, -.25)); mh.add(mesh(new THREE.BoxGeometry(.05, .03, .82), GOLD_D, 0, .02, -.38));
      f.add(mesh(new THREE.CylinderGeometry(.07, .07, .06, 20), RUBY, 0, .22));
      g.add(mesh(new THREE.CylinderGeometry(.13, .13, .25, 24), GOLD, 0, 1.38));
      g.add(mesh(new THREE.TorusGeometry(.26, .06, 16, 48), GOLD, 0, 1.72));
      const dome = mesh(new THREE.SphereGeometry(1.12, 64, 16, 0, Math.PI * 2, 0, .5), GLASS, 0, 0, -.82); dome.rotation.x = Math.PI / 2; g.add(dome);
      g.userData = { hh, mh };
      return g;
    }
    function heart() {
      const g = new THREE.Group();
      const s = new THREE.Shape(); s.moveTo(5, 5); s.bezierCurveTo(5, 5, 4, 0, 0, 0); s.bezierCurveTo(-6, 0, -6, 7, -6, 7); s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19); s.bezierCurveTo(12, 15.4, 16, 11, 16, 7); s.bezierCurveTo(16, 7, 16, 0, 10, 0); s.bezierCurveTo(7, 0, 5, 5, 5, 5);
      const geo = ext(s, 3, 1.4); geo.center();
      const h = mesh(geo, HEART_GOLD); h.scale.setScalar(.1); h.rotation.z = Math.PI; h.userData.dir = "down"; g.add(h);
      const geo2 = ext(s, 1.2, .9); geo2.center();
      const r = mesh(geo2, RUBY_H, 0, 0, .28); r.scale.setScalar(.065); r.rotation.z = Math.PI; r.userData.dir = "front"; g.add(r);
      s.getSpacedPoints(16).slice(0, 16).forEach(({ x, y }) => {
        const b = mesh(new THREE.SphereGeometry(.065, 12, 8), GOLD, -(x - 5) * .083, -(y - 9.5) * .083, .3);
        b.userData.dir = -(x - 5) < 0 ? "left" : "right"; g.add(b);
      });
      g.userData.beat = true; g.scale.setScalar(1.05);
      return g;
    }
    function hourglass() {
      const g = new THREE.Group();
      [1.45, -1.45].forEach((y) => { g.add(mesh(new THREE.CylinderGeometry(1.05, 1.05, .2, 64), GOLD, 0, y)); g.add(mesh(new THREE.TorusGeometry(1.05, .06, 12, 80), GOLD_D, 0, y).rotateX(Math.PI / 2)); });
      for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .3; g.add(mesh(new THREE.CylinderGeometry(.06, .06, 2.9, 16), GOLD, Math.cos(a) * .9, 0, Math.sin(a) * .9)); }
      g.add(mesh(lathe([[.06, 0], [.4, .25], [.72, .8], [.72, 1.35]], 48), GLASS));
      g.add(mesh(lathe([[.06, 0], [.4, -.25], [.72, -.8], [.72, -1.35]], 48), GLASS));
      const top = mesh(new THREE.ConeGeometry(.6, .9, 48), SAND, 0, .55); top.rotation.x = Math.PI; g.add(top);
      const bot = mesh(new THREE.ConeGeometry(.65, .8, 48), SAND, 0, -1.0); g.add(bot);
      g.add(mesh(new THREE.CylinderGeometry(.025, .025, 1.0, 8), SAND, 0, -.4));
      g.userData = { top, bot };
      return g;
    }
    function learnTogether() {
      const g = new THREE.Group();
      const core = mesh(new THREE.SphereGeometry(1.15, 64, 48), GOLD); core.userData.dir = "front"; g.add(core);
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1.16, .018, 8, 96), GOLD_D); m.rotation.y = i * Math.PI / 6; core.add(m); }
      [-.6, -.3, 0, .3, .6].forEach((y) => { const r = Math.sqrt(1.16 * 1.16 - y * y * 1.16 * 1.16); const p = new THREE.Mesh(new THREE.TorusGeometry(r, .018, 8, 96), GOLD_D); p.rotation.x = Math.PI / 2; p.position.y = y * 1.16; core.add(p); });
      const rings = [];
      [[1.95, .4, 0, SAPPH, "left"], [2.25, -.5, .8, EMER, "right"], [2.55, 1.2, -.4, SAPPH, "up"]].forEach(([R, rx, rz, gm, dir]) => {
        const holder = new THREE.Group(); holder.rotation.set(rx, 0, rz); holder.userData.dir = dir;
        const rr = new THREE.Mesh(new THREE.TorusGeometry(R, .05, 16, 160), GOLD); rr.rotation.x = Math.PI / 2; holder.add(rr);
        const spin = new THREE.Group(); holder.add(spin);
        for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), gm); const a = k * Math.PI * 2 / 3; s.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); spin.add(s); }
        g.add(holder); rings.push(spin);
      });
      const stem = mesh(new THREE.CylinderGeometry(.12, .22, .9, 32), GOLD_D, 0, -1.6); stem.userData.dir = "down"; g.add(stem);
      const base = mesh(new THREE.CylinderGeometry(.9, 1.1, .28, 64), GOLD, 0, -2.12); base.userData.dir = "down"; g.add(base);
      const lip = mesh(new THREE.TorusGeometry(1.0, .06, 12, 80), GOLD_D, 0, -1.98); lip.rotation.x = Math.PI / 2; lip.userData.dir = "down"; g.add(lip);
      g.userData.rings = rings;
      g.scale.setScalar(.62);
      return g;
    }
    /* ✈️ the private jet (VIP entrance) */
    function jet() {
      const g = new THREE.Group();
      const prof = [[0, -3.3], [.16, -3.15], [.4, -2.7], [.56, -2], [.62, -.6], [.62, 1.6], [.56, 2.35], [.42, 2.85], [.2, 3.18], [0, 3.28]];
      const body = new THREE.Mesh(lathe(prof), GOLD); body.rotation.z = -Math.PI / 2; g.add(body);
      const ws = new THREE.Shape(); ws.moveTo(.9, 0); ws.lineTo(-.5, 3.4); ws.lineTo(-1.05, 3.5); ws.lineTo(-.95, 0); ws.closePath();
      const wg = ext(ws, .06, .03);
      [Math.PI / 2, -Math.PI / 2].forEach((r) => { const w = new THREE.Mesh(wg, GOLD); w.rotation.x = r; w.position.y = -.22; g.add(w); });
      [1, -1].forEach((s) => { const tip = mesh(new THREE.BoxGeometry(.5, .5, .04), GOLD_D, -.85, .02, 3.47 * s); tip.rotation.z = .5; g.add(tip); });
      const fs = new THREE.Shape(); fs.moveTo(-2.2, .35); fs.lineTo(-3.25, 1.9); fs.lineTo(-3.7, 1.95); fs.lineTo(-3.25, .25); fs.closePath();
      const fin = new THREE.Mesh(ext(fs, .06, .03), GOLD); fin.position.z = -.03; g.add(fin);
      const hs = new THREE.Shape(); hs.moveTo(.3, 0); hs.lineTo(-.3, 1.2); hs.lineTo(-.6, 1.2); hs.lineTo(-.5, 0); hs.closePath();
      const hg = ext(hs, .04, .02);
      [Math.PI / 2, -Math.PI / 2].forEach((r) => { const m = new THREE.Mesh(hg, GOLD); m.rotation.x = r; m.position.set(-3.1, 1.9, 0); g.add(m); });
      [1, -1].forEach((s) => {
        const eng = mesh(new THREE.CylinderGeometry(.24, .2, 1.2, 32), GOLD_D, -2.2, .4, .78 * s); eng.rotation.z = Math.PI / 2; g.add(eng);
        const hole = mesh(new THREE.CircleGeometry(.17, 24), ENGINE, -2.81, .4, .78 * s); hole.rotation.y = -Math.PI / 2; g.add(hole);
        g.add(mesh(new THREE.BoxGeometry(.5, .08, .3), GOLD_D, -2.2, .3, .55 * s));
        for (let x = -1.4; x <= 1.8; x += .46) { const w = mesh(new THREE.SphereGeometry(.11, 16, 12), JGLASS, x, .22, .6 * s); w.scale.set(1, 1.25, .35); g.add(w); }
      });
      const ck = mesh(new THREE.SphereGeometry(.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), JGLASS, 2.55, .18, 0); ck.scale.set(1.4, .55, 1.15); g.add(ck);
      g.add(mesh(new THREE.TorusGeometry(.22, .04, 12, 40), GOLD_D, -3.15, 1.15, .07));
      g.scale.setScalar(.5);
      return g;
    }
    const MAKE = { g3_lt: learnTogether, g3_crown: crown, g3_diamond: diamond, g3_rose: rose, g3_trophy: trophy, g3_ring: ring, g3_chest: chest, g3_castle: castle, g3_watch: watch, g3_heart: heart, g3_hourglass: hourglass, jet };

    /* ✨ gold dust */
    const N = 700, pPos = new Float32Array(N * 3), pVel = new Float32Array(N * 3), pLife = new Float32Array(N);
    const dot = document.createElement("canvas"); dot.width = dot.height = 64;
    { const x = dot.getContext("2d"); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,248,220,1)"); gr.addColorStop(.25, "rgba(255,210,110,.9)"); gr.addColorStop(1, "rgba(255,180,60,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .16, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd47a }));
    scene.add(dust); let pi = 0; for (let i = 0; i < N; i++) pPos[i * 3 + 1] = -999;
    let dustLive = 0;
    function emit(p, n, spread, up, burst = 0) {
      for (let k = 0; k < n; k++) {
        const i = pi++ % N; pLife[i] = 1;
        pPos[i * 3] = p.x + (Math.random() - .5) * spread; pPos[i * 3 + 1] = p.y + (Math.random() - .5) * spread * .5; pPos[i * 3 + 2] = p.z + (Math.random() - .5) * spread;
        const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI;
        pVel[i * 3] = Math.cos(a) * Math.sin(b) * burst + (Math.random() - .5) * .02; pVel[i * 3 + 1] = Math.random() * up + Math.cos(b) * burst; pVel[i * 3 + 2] = Math.sin(a) * Math.sin(b) * burst;
      }
    }
    function stepDust() {
      dustLive = 0;
      for (let i = 0; i < N; i++) {
        if (pLife[i] <= 0) { pPos[i * 3 + 1] = -999; continue; }
        dustLive++; pLife[i] -= .012; pPos[i * 3] += pVel[i * 3]; pPos[i * 3 + 1] += pVel[i * 3 + 1]; pPos[i * 3 + 2] += pVel[i * 3 + 2]; pVel[i * 3 + 1] -= .0004;
      }
      pGeo.attributes.position.needsUpdate = true;
    }
    function clearDust() { for (let i = 0; i < N; i++) { pLife[i] = 0; pPos[i * 3 + 1] = -999; } pGeo.attributes.position.needsUpdate = true; }

    /* ✦ twinkling stars on the gold and the gems */
    const starTex = (() => {
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.12, "rgba(255,240,200,.9)"); g.addColorStop(.35, "rgba(255,200,100,.18)"); g.addColorStop(1, "rgba(255,180,60,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.globalCompositeOperation = "lighter";
      [[128, 5], [5, 128]].forEach(([w, h]) => { const l = x.createLinearGradient(64 - w / 2, 64 - h / 2, 64 + w / 2, 64 + h / 2); l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(.5, "rgba(255,255,255,1)"); l.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = l; x.fillRect(64 - w / 2, 64 - h / 2, w, h); });
      return new THREE.CanvasTexture(c);
    })();
    const starMat = new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff2cc });

    /* 🧩 every gift builds itself piece by piece */
    function assemble(obj) {
      if (obj.userData.parts) { obj.userData.parts.forEach((q) => q.m.position.copy(q.from)); return; }
      obj.updateMatrixWorld(true);
      const inv = obj.matrixWorld.clone().invert(), V = THREE.Vector3;
      let list = obj.children.filter((c) => c.visible && !c.isSprite);
      for (let d = 0; d < 2 && list.length < 3; d++) list = list.flatMap((c) => (c.isGroup && c.children.length ? c.children.filter((x) => x.visible) : [c]));
      const info = list.map((m) => ({ m, gp: m.getWorldPosition(new V()).applyMatrix4(inv) }));
      const box = new THREE.Box3(); info.forEach((i) => box.expandByPoint(i.gp));
      const c = box.getCenter(new V()), sz = box.getSize(new V());
      const hx = Math.max(sz.x, .2) / 2, hy = Math.max(sz.y, .2) / 2, far = 7 / obj.scale.x;
      obj.userData.parts = info.map(({ m, gp }) => {
        const dx = (gp.x - c.x) / hx, dy = (gp.y - c.y) / hy;
        let D, step;
        const forced = { down: [new V(0, -far, 0), 0], left: [new V(-far, 0, 0), 1], right: [new V(far, 0, 0), 2], front: [new V(0, 0, far), 3], up: [new V(0, far, 0), 4] }[m.userData.dir];
        if (forced) [D, step] = forced;
        else if (dy < -.45) { D = new V(0, -far, 0); step = 0; }
        else if (dx < -.35) { D = new V(-far, 0, 0); step = 1; }
        else if (dx > .35) { D = new V(far, 0, 0); step = 2; }
        else if (dy < .45) { D = new V(0, 0, far); step = 3; }
        else { D = new V(0, far, 0); step = 4; }
        const from = m.parent.worldToLocal(gp.clone().add(D).applyMatrix4(obj.matrixWorld));
        const home = m.position.clone();
        m.position.copy(from);
        return { m, home, ry: m.rotation.y, from, step, spin: (Math.random() - .5) * 3, landed: false, late: (gp.y - box.min.y) / Math.max(sz.y, .001) * .03 };
      });
    }
    function dispose(obj) { obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isSprite || o.material?.userData?.own) o.material.dispose(); }); }

    /* ➕ gifts from other files: each has its own show → userData = { dur (seconds), show(seconds, dt, now), still, core } */
    const kit = { THREE, renderer, scene, camera, GOLD, GOLD2, GOLD_D, RUBY, SAPPH, EMER, DIAM, PEARL, VELVET, LACQ, WIN, mesh, lathe, ext, brilliant,
      make: (id) => MAKE[id](), hw: () => Math.tan(camera.fov * Math.PI / 360) * 15 * (W / H), pxH: () => canvas.height };
    const packs = PACKS.map((f) => f(kit));
    packs.forEach((p) => Object.assign(MAKE, p.make));
    let lastNow = 0;

    /* 🎬 playing */
    const ease = (t) => 1 - Math.pow(1 - t, 3), easeIn = (t) => t * t * t, lerp = (a, b, t) => a + (b - a) * t;
    let cur = null, raf = 0, thumbing = false;
    function finish() {
      if (!cur) return;
      const c = cur; cur = null;
      scene.remove(c.obj); dispose(c.obj);
      L.classList.remove("on"); L.querySelector(".g3-ban").classList.remove("show");
      c.done();
    }
    function start(id, kind, name, opts = {}) {
      finish();
      const make = MAKE[id]; if (!make) return Promise.resolve();
      size();
      const obj = make(); scene.add(obj); setLook(obj.userData.look);
      return new Promise((done) => {
        const own = obj.userData.show;
        cur = { id, obj, kind, own, base: obj.scale.x, t0: performance.now(), dur: kind === "jet" ? 7000 : (own ? obj.userData.dur * 1000 : 8000) * (opts.fast ? .7 : 1), burst: false, done, tw: [] };
        if (own) own(0, 0, 0);
        else if (kind === "gift") {
          assemble(obj);
          cur.y0 = id === "g3_castle" ? .75 : .9; cur.r0 = id === "g3_castle" ? -.35 : id === "g3_ring" ? 0 : -.5;
          // twinkles over the finished shape
          obj.userData.parts.forEach((q) => q.m.position.copy(q.home));
          const box = new THREE.Box3().setFromObject(obj), sz = box.getSize(new THREE.Vector3()), s0 = obj.scale.x;
          obj.userData.parts.forEach((q) => q.m.position.copy(q.from));
          for (let i = 0; i < 14; i++) {
            const sp = new THREE.Sprite(starMat.clone());
            sp.position.set((box.min.x + Math.random() * sz.x) / s0, (box.min.y + Math.random() * sz.y) / s0, (box.max.z - Math.random() * sz.z * .3) / s0);
            sp.userData = { ph: Math.random() * 6.28, sp: 2 + Math.random() * 3, k: (.5 + Math.random() * .7) / s0 }; sp.scale.setScalar(0);
            obj.add(sp); cur.tw.push(sp);
          }
        }
        if (kind === "gift") {
          // × 10: the whole amount in one gold badge (one animation, never the same gift again and again)
          const qty = Math.floor(Number(opts.qty) || 1);
          L.classList.toggle("nostage", !!obj.userData.back);   // it brings its own light behind it
          // the shaders are made ready first (the slow part on a phone); the layer appears only with a finished picture
          const go = () => {
            if (cur?.obj !== obj) return;
            cur.t0 = performance.now();
            L.classList.add("on"); loop();
            setTimeout(() => cur?.obj === obj && finish(), cur.dur + 700);   // a phone that stops drawing can't leave the gift on the live
            if (qty > 1) {
              const b = L.querySelector(".g3-ban"), dur = cur.dur; b.classList.add("low");
              b.innerHTML = `<span>${EMOJI[id] || "🎁"}</span><b class="g3-qty">× ${qty.toLocaleString("en-US")}</b>`;
              setTimeout(() => cur?.obj === obj && b.classList.add("show"), dur * .36);
              setTimeout(() => cur?.obj === obj && b.classList.remove("show"), dur * .84);
            }
          };
          const made = renderer.compileAsync ? Promise.resolve().then(() => renderer.compileAsync(scene, camera)).catch(() => {}) : Promise.resolve();
          Promise.race([made, new Promise((r) => setTimeout(r, 2500))]).then(go);
          return;
        } else {
          const b = L.querySelector(".g3-ban"); b.classList.remove("low");
          b.innerHTML = `<span>✈️</span><b dir="auto"></b><span>VIP</span>`;
          b.querySelector("b").textContent = String(name || "").slice(0, 40);
          setTimeout(() => cur?.obj === obj && b.classList.add("show"), 900);
          setTimeout(() => b.classList.remove("show"), 5600);
        }
        L.classList.toggle("nostage", kind === "jet");
        L.classList.add("on");
        loop();
      });
    }
    function loop() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0;
      const dt = Math.min(.05, Math.max(0, (now - lastNow) / 1000)); lastNow = now;
      stepDust();
      camera.position.set(0, 1.6, 15); camera.lookAt(0, .2, 0);
      if (cur) {
        const t = Math.max(0, (now - cur.t0) / cur.dur), { obj, id } = cur, u = obj.userData;
        if (t >= 1) { finish(); }
        else if (cur.own) {
          if (t > .94) L.classList.remove("on");
          camera.position.z = 15 - Math.sin(Math.min(1, Math.max(0, (t - .15) / .75)) * Math.PI) * 1; camera.lookAt(0, .2, 0);
          cur.own(t * u.dur, dt, now / 1000);
        }
        else if (cur.kind === "jet") {
          const V = (x, y, z) => new THREE.Vector3(x, y, z);
          const a = V(-15, 6, -8), b = V(0, .3, 0), c = V(17, 5, -6);
          const p = t < .32 ? a.clone().lerp(b, ease(t / .32)) : t < .72 ? b.clone() : b.clone().lerp(c, easeIn((t - .72) / .28));
          if (t >= .32 && t < .72) p.y += Math.sin(now / 500) * .12;
          obj.position.copy(p);
          const hold = t >= .32 && t < .72 ? (t - .32) / .4 : t < .32 ? 0 : 1;
          obj.rotation.x = t < .32 ? .35 * (1 - t / .32) : t < .72 ? Math.sin(hold * Math.PI * 2) * .18 : -.3 * ((t - .72) / .28);
          obj.rotation.y = t < .32 ? .35 : t < .72 ? lerp(.35, -.55, Math.sin(hold * Math.PI / 2)) : lerp(-.55, .2, (t - .72) / .28);
          obj.rotation.z = t < .32 ? -.25 * (1 - t / .32) : t > .72 ? .25 * ((t - .72) / .28) : 0;
          emit(obj.localToWorld(V(-3.4, .4, .78)), 3, .3, .004); emit(obj.localToWorld(V(-3.4, .4, -.78)), 3, .3, .004);
          if (t > .3 && t < .74) emit(p, 2, 4, .03);
          camera.position.z = 15 - Math.sin(Math.min(1, Math.max(0, (t - .2) / .6)) * Math.PI) * 1.6;
          camera.lookAt(0, -.2, 0);
        } else {
          const ARR = .36;
          if (t > .9) L.classList.remove("on");
          cur.tw.forEach((s) => { const v = Math.max(0, Math.sin(now / 1000 * s.userData.sp + s.userData.ph)); s.scale.setScalar(s.userData.k * Math.pow(v, 6) * (t > ARR ? 1 : 0)); s.material.rotation = now / 900; });
          const back = (k) => { const s = 1.6; k -= 1; return k * k * ((s + 1) * k + s) + 1; };
          u.parts.forEach((q) => {
            const st = .02 + q.step * .055 + q.late, k = Math.min(1, Math.max(0, (t - st) / .07));
            q.m.position.lerpVectors(q.from, q.home, back(k));
            q.m.rotation.y = q.ry + q.spin * (1 - k);
            q.m.visible = k > 0;
            if (k >= 1 && !q.landed) { q.landed = true; emit(q.m.getWorldPosition(new THREE.Vector3()), 5, .25, 0, .05); }
          });
          obj.position.y = t < .86 ? cur.y0 + (t > ARR ? Math.sin(now / 650) * .08 : 0) : lerp(cur.y0, 10, easeIn((t - .86) / .14));
          obj.scale.setScalar(cur.base);
          obj.rotation.y = cur.r0 + Math.sin(now / 2200) * .18 + (t > ARR ? (t - ARR) * 2.6 : 0);
          if (!cur.burst && t > ARR) { cur.burst = true; emit(new THREE.Vector3(0, .9, 0), 80, .6, 0, .1); }
          if (t > ARR && t < .86) emit(new THREE.Vector3(0, .9, 0), 2, 4.5, .02);
          // each gift's own little moment
          if (u.flag) u.flag.rotation.y = Math.sin(now / 220) * .35;
          if (u.petals) u.petals.forEach((p) => p.scale.setScalar(lerp(.55, 1, Math.min(1, Math.max(0, (t - .3) / .3)))));
          if (u.beat) obj.scale.multiplyScalar(1 + Math.max(0, Math.sin(now / 160)) * .06);
          if (u.rings) u.rings.forEach((r, i) => (r.rotation.y = now / (900 + i * 400) * (i % 2 ? -1 : 1)));
          if (u.hh) { u.mh.rotation.y = -now / 300; u.hh.rotation.y = -now / 3600; }
          if (u.top) { const k = Math.min(1, Math.max(0, (t - .2) / .65)); u.top.scale.setScalar(lerp(1, .25, k)); u.bot.scale.setScalar(lerp(.25, 1, k)); }
          if (u.pivot) {
            const k = Math.min(1, Math.max(0, (t - .4) / .12));
            u.pivot.rotation.x = -lerp(0, 1.9, ease(k));
            u.coins.forEach((c) => {
              if (k > .5 && !c.c.visible && t < .62) { c.c.visible = true; c.c.position.set((Math.random() - .5) * 1.2, .2, (Math.random() - .5) * .6); c.v.set((Math.random() - .5) * .05, .08 + Math.random() * .06, (Math.random() - .5) * .04); c.r.set(Math.random() * .3, Math.random() * .3, Math.random() * .3); }
              if (c.c.visible) { c.c.position.add(c.v); c.v.y -= .004; c.c.rotation.x += c.r.x; c.c.rotation.z += c.r.z; if (c.c.position.y < -3) c.c.visible = false; }
            });
          }
          if (id === "g3_diamond" && Math.random() < .5) emit(new THREE.Vector3((Math.random() - .5) * 2, .9 + (Math.random() - .3) * 1.6, 1.2), 1, .1, 0);
          camera.position.z = 15 - Math.sin(Math.min(1, Math.max(0, (t - .18) / .7)) * Math.PI) * 2.2;
          camera.lookAt(0, .2, 0);
        }
      }
      let live = 0; packs.forEach((p) => (live += p.step?.(dt) || 0));
      if (cur || dustLive || live) { draw(); loop(); }
      else { clearDust(); renderer.clear(); }
    }

    // the size of what can really be seen: no light, no hidden parts, no unused copies
    function solidBox(root) {
      const box = new THREE.Box3(), one = new THREE.Box3(), m = new THREE.Matrix4();
      root.traverseVisible((n) => {
        if (!n.isMesh || n.material.isShaderMaterial || n.material.blending === THREE.AdditiveBlending) return;
        const g = n.geometry; if (!g.boundingBox) g.computeBoundingBox();
        if (!n.isInstancedMesh) return void box.union(one.copy(g.boundingBox).applyMatrix4(n.matrixWorld));
        for (let i = 0; i < n.count; i++) { n.getMatrixAt(i, m); if (m.getMaxScaleOnAxis() > .001) box.union(one.copy(g.boundingBox).applyMatrix4(m.premultiply(n.matrixWorld))); }
      });
      return box;
    }
    /* 🖼️ a still picture of a gift (for the gift list and the shop) */
    function thumb(id) {
      const make = MAKE[id]; if (!make || cur) return null;
      thumbing = true;
      try {
        renderer.setSize(220, 220, false); camera.aspect = 1; camera.updateProjectionMatrix();
        dust.visible = false;
        const o = make(), u = o.userData; setLook(u.look); if (u.back) u.back.visible = false; (u.parts || []).forEach((q) => q.m.position.copy(q.home));
        if (u.show) {   // a still from the middle of its show, fitted to the picture
          u.show(u.still || u.dur * .55, 0, 1); packs.forEach((p) => p.clear?.()); o.updateMatrixWorld(true);
          const b = solidBox(u.core || o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), k = 3.7 / Math.max(s.x, s.y, .1);
          o.scale.setScalar(k); o.position.set(-c.x * k, .15 - c.y * k, -c.z * k);
        } else o.rotation.y += -.5;
        if (id === "jet") { o.scale.setScalar(.36); o.rotation.set(.25, .5, 0); o.position.y = .3; }
        scene.add(o);
        camera.position.set(0, 1.1, 7.6); camera.lookAt(0, .15, 0);
        renderer.render(scene, camera);
        const url = canvas.toDataURL("image/png");
        scene.remove(o); dispose(o);
        return url;
      } finally {
        dust.visible = true; renderer.clear(); thumbing = false; size();
      }
    }

    return {
      play: (id, opts) => start(id, "gift", null, opts),
      entrance: (name) => start("jet", "jet", name),
      thumb,
      stop: () => { finish(); clearDust(); packs.forEach((p) => p.clear?.()); renderer.clear(); },
      frameAt(id, s) {   // one still moment of a show (for checking the gifts)
        finish(); size(); const o = MAKE[id](); scene.add(o); setLook(o.userData.look); packs.forEach((p) => p.clear?.());
        for (let x = 0; x <= s; x += 1 / 30) { o.userData.show(x, 1 / 30, x); packs.forEach((p) => p.step?.(1 / 30)); }
        camera.position.set(0, 1.6, 14.2); camera.lookAt(0, .2, 0); renderer.render(scene, camera); scene.remove(o); dispose(o); return canvas;
      },
      busy: () => !!cur,
    };
  }

  /* ---------- public ---------- */
  const thumbCache = {};
  function cachedThumb(id) {
    if (thumbCache[id]) return thumbCache[id];
    try { const s = localStorage.getItem(THUMB_KEY + id); if (s) return (thumbCache[id] = s); } catch {}
    return null;
  }
  let stopped = false;
  window.Gifts3D = {
    list: LIST.map(([id]) => id),
    // ➕ called by gifts-show.js … before gift-fx.js loads
    extend(list, factory) { list.forEach(([id, e]) => { EMOJI[id] = e; this.list.push(id); }); PACKS.push(factory); },
    frameAt: (id, s) => engine().then((e) => e.frameAt(id, s)),
    has: (id) => id in EMOJI,
    emoji: (id) => EMOJI[id] || "🎁",
    ready: () => engine().then(() => true).catch(() => false),
    // ▶️ a gift: resolves when it has finished (or right away if 3D can't run on this phone)
    async play(id, opts) {
      if (!(id in EMOJI)) return;
      stopped = false;
      try { const e = await engine(); if (stopped) return; await e.play(id, opts); } catch (e) { console.warn("3D gift", e); }
    },
    // ✈️ the VIP jet flies in with the person's name
    async entrance(name) {
      try { const e = await engine(); if (e.busy()) return; await e.entrance(name); } catch (e) { console.warn("3D jet", e); }
    },
    stop() { stopped = true; engineP?.then((e) => e.stop()).catch(() => {}); },
    cachedThumb,
    // 🖼️ fills every <img data-g3="id"> inside root with the gift's 3D picture (made once, then kept)
    async fillThumbs(root) {
      const imgs = [...(root || document).querySelectorAll("img[data-g3]")];
      if (!imgs.length) return;
      imgs.forEach((im) => { const s = cachedThumb(im.dataset.g3); if (s) im.src = s; });
      const need = imgs.filter((im) => !cachedThumb(im.dataset.g3));
      if (!need.length) return;
      let e; try { e = await engine(); } catch { return; }
      for (const im of need) {
        const id = im.dataset.g3;
        let s = cachedThumb(id);
        if (!s) { s = e.thumb(id); if (!s) continue; thumbCache[id] = s; try { localStorage.setItem(THUMB_KEY + id, s); } catch {} }
        document.querySelectorAll(`img[data-g3="${id}"]`).forEach((x) => (x.src = s));
        await new Promise((r) => setTimeout(r, 0));
      }
    },
  };
})();
