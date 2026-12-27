/* =====================================================================
   🏙️ The living backgrounds of rooms and chats: real photos with real motion (same as the approved demo).
   Water moves, clouds drift, city lights twinkle, blossom sways and falls. Loaded only when a room or a chat shows one.
     window.RoomScenes = { ids, start(layer, id), stop(), free() }
   The photos are in room-pics/<id>.webp (794×1280). room-pics/masks.webp has one small map per photo (6 in a row, in the
   order of SC below): red = the sky that drifts, green = water, blue = flowing lights or fountains.
   The page that calls start() already shows the still photo as a normal <img>; the moving one is drawn over it. So on a
   phone that can't draw it (or is too slow), simply the photo stays.
   ===================================================================== */
(() => {
"use strict";
/* px, py: which part of the photo stays when the screen is narrower or lower than the photo (0..1) · hz: the far edge of the
   water · amp: how high the waves are · li: twinkling lights · sp: speed of the clouds (0 = the sky stands still) */
const SC = {
  c_erbil: { hz: .62, amp: .35, sp: 1, jet: 1 }, c_istanbul: { hz: .84, amp: 1.3, sp: 1 }, c_dubai: { hz: .54, amp: 1, li: 1 },
  c_paris: { sp: 1 }, c_london: { hz: .6, amp: .8, li: .4, sp: 1 }, c_newyork: { hz: .575, amp: .8, li: 1, sp: 1 },
  c_cairo: { sp: 1 }, c_japan: { hz: .575, amp: .7, sp: 1 }, c_rome: { li: .8, sp: 1 },
  c_sydney: { hz: .81, amp: 1.2, sp: 1 }, n_sunset: { px: 1, hz: .728, amp: 1.2, sp: 1 }, n_north: { hz: .85, amp: .8, sp: 2 },
  n_dawn: { hz: .49, amp: .8, sp: 1 }, n_village: { hz: .475, amp: 1, sp: 1 }, n_galaxy: { hz: .58, amp: .5, li: 1.5 },
  g_sakura: { wind: 1, petals: 1 }, g_sea: { hz: .61, amp: 1, sp: 1 }, g_lake: { hz: .55, amp: 1, sp: 1 },
};
const IDS = Object.keys(SC), PIC = (id) => `room-pics/${id}.webp`, calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

const FS = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D I,M;uniform vec2 R;uniform float T,A;uniform vec4 V,W,X;
// V: the part of the photo that is seen · W: hz, amp, lights, cloud speed · X: wind, petals, fountains · A: width / height of the photo
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
mat2 ro(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec2 waves(vec2 p,float t){vec2 g=vec2(0);float a=1.,f=1.;for(int i=0;i<6;i++){float n=float(i),an=n*2.4+.6;vec2 d=vec2(sin(an)*.55,cos(an));g+=d*cos(dot(d,p)*f+t*(1.+.28*n)+3.*vn(p*f*.17+n*7.))*a;f*=1.62;a*=.74;}return g;}
// two copies of the clouds slide and take turns, so there is never a jump
vec3 drift(vec2 u,vec3 c,float m){float k=.35+.65*clamp((.75-u.y)*1.4,0.,1.),s=.011*W.w;vec2 d=vec2(.17,-.0084)*k;float p=fract(T*s),q=fract(T*s+.5);vec2 a=u+d*(p-.5),b=u+d*(q-.5);
 vec3 x=mix(c,texture(I,a).rgb,smoothstep(.55,.95,texture(M,a).r)),y=mix(c,texture(I,b).rgb,smoothstep(.55,.95,texture(M,b).r));return mix(c,mix(x,y,abs(p*2.-1.)),m);}
void main(){vec2 s=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);
 vec2 z=(s-.5)*(.975-.022*cos(T*.09))+.5+vec2(.009*sin(T*.067),0.);vec2 u=V.xy+z*V.zw;
 if(X.x>0.){vec2 e=u*vec2(A,1.);float w=vn(e*3.+vec2(T*.16,0.))-.5,w2=vn(e*7.-vec2(T*.3,4.))-.5;u+=vec2((w*.016+w2*.004)/A,w*.007+w2*.003)*X.x*sin(T*.4+e.x*2.+u.y)*1.2;}
 vec3 m=smoothstep(.05,.97,texture(M,u).rgb),c=texture(I,u).rgb;
 if(m.r>.004&&W.w>0.)c=drift(u,c,m.r);
 if(m.g>.004){float d=max(u.y-W.x,0.);vec2 p=vec2((u.x-.5)*A,.75)/(d+.028)*5.;vec2 g=waves(p,T*1.15);float fa=smoothstep(0.,.05,d);vec2 q=u+g*vec2(.0019/A,.0036)*W.y*(.3+d*4.)*fa;q.y=min(q.y,.999);
  vec3 w=mix(c,texture(I,q).rgb,smoothstep(.5,.95,texture(M,q).g));float l=lu(w),r=g.y*.34;w*=1.+r*.2*W.y*fa;w+=w*smoothstep(.3,.85,l)*pow(max(r,0.),2.)*1.1*W.y*fa;c=mix(c,w,m.g);}
 if(W.z>0.){vec3 b=textureLod(I,u,3.6).rgb;float hi=smoothstep(.08,.5,lu(c)-lu(b)),t=vn(u*vec2(230.*A,230.)+vec2(0.,T*.9))-.45;c+=c*hi*t*1.3*W.z;vec3 g=textureLod(I,u,5.2).rgb;c+=g*g*.3*W.z*(.85+.15*sin(T*.6+u.x*6.));}
 if(m.b>.004&&X.z>.5){float n=vn(vec2(u.x*150.*A,u.y*46.+T*3.2)),k=vn(vec2(u.x*60.*A+9.,u.y*20.+T*2.));c*=1.+m.b*(n*.6+k*.4-.45)*1.1*smoothstep(.38,.72,lu(c));}
 else if(m.b>.004){float n=vn(vec2((u.x*2.4+u.y*3.)*1.6-T*2.2,floor(u.y*96.+u.x*8.)*.37));c*=1.+m.b*(n-.42)*1.9*smoothstep(.2,.5,max(c.r,c.b));}
 if(X.y>0.){for(int l=0;l<3;l++){float n=float(l),k=4.+n*2.6;vec2 g=vec2(s.x*R.x/R.y,s.y)*k;g.y-=T*(.17+.06*n);g.x-=T*.1+sin(T*.4+g.y*.8+n*2.)*.4;vec2 i=floor(g),r=h2(i+n*19.);if(r.x>.62){vec2 d=fract(g)-.5-(r-.5)*.5;float a=T*(.5+r.y)+r.x*40.,q=.35+.65*abs(cos(T*(.7+r.x)+r.y*20.));d=ro(a)*d;float f=.05+.035*r.y,e=length(d*vec2(1.,1.7/q))/f;c=mix(c,vec3(1.,.72,.8)*(.78+.3*r.y-.25*d.x/f),smoothstep(1.,n<1.?.4:.7,e)*(n<1.?.6:.92));}}}
 o=vec4(clamp(c,0.,1.)+(h1(gl_FragCoord.xy+fract(T))-.5)/200.,1.);}`;

function Engine() {
  const cv = document.createElement("canvas"); cv.className = "rl-canvas";
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x) || "shader"); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "link");
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {}; for (const k of ["I", "M", "R", "T", "A", "V", "W", "X"]) u[k] = gl.getUniformLocation(p, k); gl.uniform1i(u.I, 0); gl.uniform1i(u.M, 1);
  const tex = [gl.createTexture(), gl.createTexture()];
  const put = (i, src) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (!i) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [["WRAP_S", "MIRRORED_REPEAT"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MAG_FILTER", "LINEAR"], ["MIN_FILTER", i ? "LINEAR" : "LINEAR_MIPMAP_LINEAR"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]);
  };
  let a = .62;
  const load = async (id, still) => {
    const [im, ms] = await Promise.all([picture(PIC(id)), maskSheet()]); if (!still()) return false;
    const n = IDS.indexOf(id), w = ms.naturalWidth / 6, h = ms.naturalHeight / 3, c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(ms, n % 6 * w, (n / 6 | 0) * h, w, h, 0, 0, w, h);
    put(0, im); put(1, c); c.width = c.height = 0; a = im.naturalWidth / im.naturalHeight; return true;
  };
  const draw = (id, w, h, t) => {
    const s = SC[id], as = w / h; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    let vw = as / a, vh = 1; if (vw > 1) { vw = 1; vh = a / as; }   // like "object-fit: cover"
    gl.viewport(0, 0, w, h); gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, t); gl.uniform1f(u.A, a); gl.uniform4f(u.V, (1 - vw) * (s.px ?? .5), (1 - vh) * (s.py ?? .6), vw, vh);
    gl.uniform4f(u.W, s.hz || 0, s.amp || 0, s.li || 0, s.sp || 0); gl.uniform4f(u.X, s.wind || 0, s.petals || 0, s.jet || 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { cv, gl, load, draw };
}
const picture = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(u)); i.src = u; });
let sheet = null; const maskSheet = () => (sheet ||= picture("room-pics/masks.webp").catch((e) => { sheet = null; throw e; }));

let E = null, now = null, ready = false, turn = 0, raf = 0, last = 0, avg = 34, cnt = 0, q = 1, still = false; const t0 = performance.now(), WANT = 32;
const time = () => 20 + (performance.now() - t0) / 1000;
const eng = () => {
  if (E && E.gl.isContextLost()) E = null;
  if (!E) { E = Engine(); const mine = E; if (E) E.cv.addEventListener("webglcontextlost", () => { if (E !== mine) return; const h = E.cv.parentNode, id = now; free(); if (h && id) setTimeout(() => { if (h.isConnected && !now) start(h, id); }, 1500); }); }
  return E;
};
const paint = () => { const h = E?.cv.parentNode; if (!h || !now || !ready || !h.clientWidth) return; const k = Math.min(q, 1500 / h.clientHeight); E.draw(now, Math.max(2, Math.round(h.clientWidth * k)), Math.max(2, Math.round(h.clientHeight * k)), time()); };
function loop(ms) {
  if (!now || !ready) return; raf = requestAnimationFrame(loop);
  if (document.hidden || ms - last < WANT - 4 || !E?.cv.parentNode?.clientWidth) return;
  const d = ms - last; last = ms;
  // a slow phone: first a little less sharp; if that is still not enough the picture simply stands still (the room and its sound always come first)
  if (d < 600) { avg = avg * .94 + d * .06; if (++cnt > 40 && avg > WANT + 26) { cnt = 0; if (q > .56) { q = Math.max(.55, q * .82); avg = WANT; } else if (avg > 170) still = true; } }
  try { paint(); } catch { stop(); }
  if (still) cancelAnimationFrame(raf);
}
/* show scene `id` moving inside `host`; false when this phone can't (the still photo stays) */
function start(host, id) {
  try {
    if (!SC[id] || calm() || !eng()) return false;
    cancelAnimationFrame(raf); const me = ++turn, cv = E.cv; now = id; ready = false; cnt = 0; avg = WANT; still = false; last = 0;
    q = Math.max(1, Math.min(devicePixelRatio || 1, 2) * .7);
    cv.style.transition = "none"; cv.style.opacity = 0; host.appendChild(cv);
    E.load(id, () => me === turn && now === id).then((ok) => {
      if (!ok || me !== turn || now !== id) return;
      ready = true; paint(); void cv.offsetWidth; cv.style.transition = "opacity .5s"; cv.style.opacity = 1; raf = requestAnimationFrame(loop);
    }).catch((e) => { console.warn("room scene", id, e?.message); if (me === turn) stop(); });
    return true;
  } catch (e) { console.warn("room scene", id, e?.message); stop(); return false; }
}
function stop() { cancelAnimationFrame(raf); turn++; now = null; ready = false; E?.cv.remove(); }
function free() { stop(); try { E?.gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch {} E = null; }
addEventListener("resize", () => { if (now && still) try { paint(); } catch {} });
window.RoomScenes = { ids: IDS, start, stop, free };
})();
