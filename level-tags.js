/* =====================================================================
   🏷️ The level of a person, the same everywhere: a small tag with only "LV" and the number. Engraved enamel in a metal edge, raised metal letters.
   Lv 25–100: every level has its own outline + engraving + colour. Lv 1–24: one simple tag, a new colour every 5 levels.
   ⚡ The phone draws a level once (WebGL 2, only when somebody with it is seen); after that it is only a small picture kept on the phone.
   Used through app.js: lvTag / lvHtml (beside names: posts, live comments, chats, lists) and lvPlate (profile, level page).
   The level-up shows and gift banners keep their own numbers (levels.js, level-marks.js).
   ===================================================================== */
window.LevelTags = (() => {
  const W = 2.96, H = 1.16;   // the picture in "tag" units: the tag is about 2.5 × 0.92
  const HUES = "gold emerald sky rose amber violet aqua ruby lime lilac citrine sapphire pink mint flame magenta amethyst azure ruby amber emerald gold sapphire pink teal rose crimson azure violet lime orange aqua fuchsia indigo gold pearl crimson emerald sky amber pearl violet rose teal gold azure ruby emerald sapphire amethyst pink gold cyan fuchsia orange ruby sapphire emerald violet aqua rose gold pearl crimson indigo orange ruby cobalt emerald amethyst rose pearl gold cyan violet ruby".split(" ");
  const HUE = { gold: "54301a", emerald: "0a9a50", sky: "2f8ef0", rose: "f0527f", amber: "f07010", violet: "7a48f5", aqua: "10b4c4", ruby: "dd1238", lime: "58b010", lilac: "a26cf0", citrine: "e0a800", sapphire: "2050e0", pink: "f53c98", mint: "14bc80", flame: "f04a10", magenta: "d426a4", amethyst: "9030dc", teal: "0a9690", crimson: "b80c2c", azure: "1478ea", orange: "f06408", fuchsia: "e61c80", indigo: "4236e0", pearl: "343c5c", cyan: "0aa4dc", cobalt: "1a40d0", e0: "7a5a46", e1: "b8562a", e2: "4a6aa8", e3: "1f8f96", e4: "b9670a" };
  const COOL = /^(sky|azure|sapphire|cobalt|indigo|aqua|cyan|pearl|e2|e3)$/, PINK = /^(rose|pink|fuchsia|e0|e1)$/, METAL = { g: [1, .74, .34], s: [.88, .92, .98], r: [1, .70, .56] };
  const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
  /* outline 0–12 · engraving 1–11 · edge 0–4: no two levels share outline + engraving */
  const early = (L) => Math.min(4, Math.floor(L / 5));
  const look = (L) => { if (L < 25) return { s: 0, e: [10, 2, 8, 1, 7][early(L)], m: 0, inlay: 0 }; const i = L - 25; return { s: (i * 5) % 13, e: 1 + ((i * 3) % 11), m: L < 40 ? i % 2 : L < 60 ? [1, 4, 3][i % 3] : L < 80 ? [3, 4, 2][i % 3] : [2, 3][i % 2], inlay: L >= 76 ? 1 : 0 }; };

  const FS = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform int S,E,M;uniform float inlay;uniform vec3 hue,met,ink;uniform sampler2D X;
const float A=1.24,B=.46;
float tri(float v){return abs(fract(v)-.5)*2.;}
float box(vec2 a,vec2 b){vec2 q=a-b;return min(max(q.x,q.y),0.)+length(max(q,0.));}
float shp(vec2 p){vec2 a=abs(p);
  if(S==1)return max(a.y-B,(a.x-A-.13+a.y*.62)*.85);
  if(S==2)return max(max(a.y-B,a.x-A),(a.x-A+a.y-B+.19)*.707);
  if(S==3)return box(a,vec2(A,B)-.15)-.15;
  if(S==4)return max(box(a,vec2(A,B)-.02)-.02,.19-length(a-vec2(A,B)-.02));
  if(S==5)return max(a.y-B,(a.x-A-.10+(B-a.y)*.55)*.88);
  if(S==6){float k=length(vec2(max(a.x-(A-B-.10),0.),a.y))-B,t=(a.x-A-.12+a.y*1.5)*.555;return min(k,max(t,a.y-.22));}
  if(S==7){float w=.52,l=1.43,r=(l*l+w*w)/(2.*w);return length(vec2(p.x,a.y+r-w))-r;}
  if(S==8){vec2 q=vec2(max(a.x-(A-B),0.),a.y);float t=atan(q.x,q.y);return length(q)-B+.03-.075*abs(sin(3.*t));}
  if(S==9)return min(box(a,vec2(A-.15,B)-.03)-.03,box(a,vec2(A+.02,B-.14)-.03)-.03);
  if(S==10)return max(a.y-(B+.03-.13*p.x*p.x/(A*A)),box(a,vec2(A,B)-.10)-.10);
  if(S==11)return max(a.y-(B-.07+.10*p.x*p.x/(A*A)),a.x-(A-.06+.12*a.y*a.y/(B*B)));
  if(S==12)return box(abs(vec2(p.x-p.y*.30,p.y)),vec2(A-.06,B)-.11)-.11;
  return length(vec2(max(a.x-(A-B),0.),a.y))-B;}
float cut(vec2 p){
  if(E==1)return tri(atan(p.x,p.y+.80)*7.)*.055;
  if(E==2)return tri((p.y+.06*sin(p.x*6.5))*7.)*.045;
  if(E==3)return (tri((p.x+p.y)*4.)+tri((p.x-p.y)*4.))*.035;
  if(E==4){vec2 q=p*vec2(5.,8.);float h=0.;for(int i=0;i<3;i++){float r=floor(q.y)+float(i)-1.;vec2 c=vec2((floor(q.x-.5*mod(r,2.))+.5+.5*mod(r,2.)),r);float l=length((q-c)*vec2(1.,.62));if(l<.68){h=(.68-l)*.10+.02*float(2-i);}}return h;}
  if(E==5)return tri(length(p-vec2(-1.25,-.1))*6.)*.045;
  if(E==6)return abs(cos(p.x*22.))*.05;
  if(E==7){float r=length(p*vec2(1.,1.25));return tri(r*5.5+.32*sin(atan(p.y,p.x)*18.))*.05;}
  if(E==8)return tri((p.x+p.y*.8)*5.5)*.05;
  if(E==9)return tri(atan(p.y-.02,abs(p.x)+.12)*4.5+.5)*.07*smoothstep(0.,.5,length(p));
  if(E==10)return .055*sin(5.*p.x+2.6*sin(3.2*p.y+1.7*p.x)+2.*sin(1.6*p.x-4.*p.y));
  return tri((p.x+abs(p.y)*1.1)*5.)*.05;}
vec3 env(vec3 d){float t=.5+.5*d.y;vec3 c=mix(vec3(.10,.07,.07),vec3(.50,.53,.62),t*t);
  c+=2.3*smoothstep(.62,.86,dot(d,normalize(vec3(-.45,.72,.55))));c+=1.1*smoothstep(.16,.03,abs(d.x-.62))*smoothstep(-.5,.3,d.y);
  c+=vec3(.55,.42,.34)*smoothstep(.75,.95,dot(d,normalize(vec3(.2,-.8,.5))));c-=.32*smoothstep(.25,.0,abs(d.y+.08));return max(c,.02);}
vec3 metal(vec3 n,vec3 m){vec3 r=reflect(vec3(0,0,-1),n);vec3 e=env(r)*.75+env(normalize(r+n*.6))*.45+.42*smoothstep(.6,1.,r.z)+.13;return e*m*1.1+m*m*.10;}
float msk(vec2 p){return texture(X,p/vec2(${W.toFixed(2)},${H.toFixed(2)})+.5).r;}
vec3 tone(vec3 c){c=c*(1.+c*.12)/(1.+c*.62);return pow(clamp(c*1.22,0.,1.),vec3(.4545*1.28));}
void main(){
  vec2 p=(gl_FragCoord.xy/R-.5)*vec2(${W.toFixed(2)},${H.toFixed(2)});const vec2 e=vec2(.004,0);
  float f=shp(p);vec2 g=vec2(shp(p+e.xy)-shp(p-e.xy),shp(p+e.yx)-shp(p-e.yx))/.008;float gl=max(length(g),.35),d=f/gl;vec2 u=g/max(length(g),1e-4),tn=vec2(-u.y,u.x);
  float px=${W.toFixed(2)}/R.x,al=smoothstep(px*.9,-px*.9,d),sh=.36*smoothstep(.065,-.03,shp(p+vec2(0,.04)));
  if(al<=0.&&sh<.01){O=vec4(0);return;}
  vec2 a=abs(p);float s=a.x<A-B?a.x:A-B+B*atan(a.x-(A-B),a.y),z=-d;
  /* the engraved enamel */
  float h=cut(p);vec2 dh=vec2(cut(p+e.xy)-cut(p-e.xy),cut(p+e.yx)-cut(p-e.yx))/.008;vec3 n=normalize(vec3(-dh*1.5,1));
  float v=clamp((p.y+B)/(2.*B),0.,1.),lum=.30+.50*v+.95*(dot(n,normalize(vec3(-.45,.62,.65)))-.65)+.34*exp(-6.*pow(p.x*.55+.35-p.y*.5,2.));
  vec3 h2=mix(hue,hue.yzx,.10),c=mix(hue*hue*.35,mix(hue,h2,p.x*.3+.5),clamp(lum,0.,1.2));c+=hue*.35*max(lum-.75,0.)+.10*max(lum-.95,0.);
  if(inlay>.5){float w=smoothstep(.034,.052,h);c=mix(c,metal(normalize(vec3(-dh*1.2,1)),met),.20*w);}
  c+=.20*smoothstep(.02,.30,p.y)*smoothstep(B,B-.12,p.y)*(1.-.4*a.x/A);c*=mix(.45,1.,smoothstep(.06,.20,z));
  /* the raised letters */
  vec2 G=vec2(0);float bl=0.,o=0.;for(int i=0;i<16;i++){float t=float(i)*.3927;vec2 k=vec2(cos(t),sin(t));for(int j=1;j<4;j++){float r=float(j)*.014;float m=msk(p+k*r);G+=k*m;bl+=m;}o=max(o,msk(p+k*.030));o=max(o,.75*msk(p+k*.028+vec2(-.008,.030)));}
  bl/=48.;G/=48.;c=mix(c,hue*hue*.10+vec3(.010,.004,.012),.86*o);
  vec3 ln=normalize(vec3(-G*3.4,1.));vec3 lc=metal(ln,ink)*.62+ink*(.55+.45*smoothstep(-.22,.24,p.y))*.95;lc=mix(lc,vec3(1.35),.35*smoothstep(.02,.22,p.y));float mm=msk(p);c=mix(c,lc,mm);
  /* the edge */
  vec3 q=vec3(0);float on=0.;
  if(M==4){float w=.125;on=smoothstep(w+px,w-px,z);float k=z<w*.52?1.:-1.;q=metal(normalize(vec3(u*k*.62,1.)),met);q*=.75+.25*smoothstep(0.,.012,abs(z-w*.52));}
  else if(M==2){float w=.115;on=smoothstep(w+px,w-px,z);float t=z/w*2.-1.;float r=sin(s*46.+t*1.7);q=metal(normalize(vec3(-u*t*.95+tn*sign(p.x*p.y+1e-6)*r*.75,.75)),met);q*=.55+.45*smoothstep(-1.,-.55,-abs(r)*0.+cos((s*46.+t*1.7)*2.)*.5+.2);}
  else if(M==3){float w=.045;on=smoothstep(w+px,w-px,z);float t=z/w*2.-1.;q=metal(normalize(vec3(-u*t*1.,.7)),met);
    float gp=.082;vec2 b=vec2((fract(s/gp)-.5)*gp,z-.088);float r=length(b)/.040;float bd=smoothstep(1.+px*20.,1.-px*20.,r);vec2 w2=tn*b.x*sign(dot(tn,vec2(sign(p.x),0))+1e-4)-u*b.y;vec3 bn=normalize(vec3(w2/.040,sqrt(max(1.-r*r,.02))));vec3 bc=metal(bn,met);
    float bk=smoothstep(.14+px,.14-px,z);q=mix(mix(met*met*.16,q,on),bc,bd);on=max(on,bk);}
  else if(M==1){float w=.062;float k=smoothstep(w+px,w-px,z);float t=z/w*2.-1.;q=metal(normalize(vec3(-u*t*1.05,.7)),met);float y=(z-.116)/.018;float k2=smoothstep(1.+px*40.,1.-px*40.,abs(y));q=mix(metal(normalize(vec3(-u*y*.9,.8)),met),q,k);on=max(k,k2);}
  else{float w=.092;on=smoothstep(w+px,w-px,z);float t=z/w*2.-1.;q=metal(normalize(vec3(-u*t*1.05,.7)),met);}
  c=mix(c,q,on*(1.-mm));c=tone(c);
  O=vec4(c*al,al);O+=vec4(vec3(.05,.02,.05)*sh,sh)*(1.-al);}`;
  let gl = null, cv, U, tx, dead = false, starting = null, idle = 0; const tc = document.createElement("canvas"), rest = (ms) => new Promise((r) => setTimeout(r, ms));
  // ⚡ the drawing program is prepared in the background (the page never waits for it) and thrown away 10 seconds after the last use
  const boot = () => starting || (starting = start().catch((e) => { console.warn("level tag", e); dead = true; gl = null; }));
  function sleepSoon() { clearTimeout(idle); idle = setTimeout(() => { gl?.getExtension("WEBGL_lose_context")?.loseContext(); gl = null; starting = null; }, 10000); }
  async function start() {
    cv = document.createElement("canvas"); gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error("no WebGL 2");
    const p = gl.createProgram(), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); };
    sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}"); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(p);
    const par = gl.getExtension("KHR_parallel_shader_compile"); if (par) for (let i = 0; i < 240 && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR); i++) await rest(25);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p); U = (n) => gl.getUniformLocation(p, n); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  }
  /* the picture of level L, w pixels wide */
  function paint(to, L, w) {
    const k = look(L), name = L < 25 ? "e" + early(L) : HUES[L - 25], ss = 2, h = Math.round((w * H) / W), CW = w * ss, CH = h * ss, u = CW / W;
    /* the letters: a small LV, then the number */
    tc.width = CW; tc.height = CH; const x = tc.getContext("2d"), num = String(L), F = (s) => `900 ${s * u}px LVnum,Cinzel,Georgia,serif`; x.fillStyle = "#000"; x.fillRect(0, 0, CW, CH); x.fillStyle = "#fff"; x.direction = "ltr"; x.textAlign = "left"; x.textBaseline = "alphabetic";
    let a = .40, b = .70, gap = .13; const wide = () => { x.font = F(a); const p = x.measureText("LV").width; x.font = F(b); return [p, x.measureText(num).width]; };
    let [p, q] = wide(); const room = 1.82 * u, all = p + q + gap * u; if (all > room) { const z = room / all; a *= z; b *= z; gap *= z; [p, q] = wide(); }
    const l = (CW - p - q - gap * u) / 2, base = CH / 2 + b * u * .345; x.font = F(a); x.fillText("LV", l, base); x.font = F(b); x.fillText(num, l + p + gap * u, base);
    cv.width = CW; cv.height = CH; gl.viewport(0, 0, CW, CH); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
    const met = (COOL.test(name) ? METAL.s : PINK.test(name) ? METAL.r : METAL.g), ink = COOL.test(name) ? [.95, .97, 1] : [1, .87, .58], lin = (c, e) => c.map((v) => Math.pow(v, e));
    gl.uniform2f(U("R"), CW, CH); gl.uniform1i(U("S"), k.s); gl.uniform1i(U("E"), k.e); gl.uniform1i(U("M"), k.m); gl.uniform1f(U("inlay"), k.inlay); gl.uniform3fv(U("hue"), lin(rgb(HUE[name]), 1.7)); gl.uniform3fv(U("met"), lin(met, 1.9)); gl.uniform3fv(U("ink"), lin(ink, 1.6));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    to.width = w; to.height = h; const o = to.getContext("2d"); o.imageSmoothingQuality = "high"; o.drawImage(cv, 0, 0, w, h);
  }

  /* ---------- level → picture: a small one for every place beside a name, a big one ("60b") for the level page ----------
     ⚡ a finished small picture is kept on the phone (Cache Storage): every level is drawn only once ever */
  const BOX = "level-tags-1", SMALL = 204, BIG = 420, pics = new Map(), making = new Map();
  let line = Promise.resolve();   // drawn one after the other with a short rest between them: a list with many levels never stops the page
  let letters = null;   // the app's own Cinzel (index.html); on weak internet it may come a little later
  const font = () => letters || (letters = (async () => { for (let i = 0; i < 40; i++) { try { if ((await document.fonts.load("900 40px Cinzel", "LV0123456789")).length) return true; } catch {} await rest(100); } letters = null; return false; })());
  async function draw(id) {
    const L = parseInt(id), big = id !== String(L); let box = null;
    if (!big) try { box = await caches.open(BOX); const r = await box.match("/lt/" + L); if (r) { const src = URL.createObjectURL(await r.blob()); pics.set(id, src); return src; } } catch {}
    const good = await font(), before = line; let done; line = new Promise((r) => (done = r)); await before;
    try {
      for (let again = 0; again < 2; again++) {
        await boot(); if (dead) return null;
        if (!gl || gl.isContextLost()) { starting = null; continue; }
        const c = document.createElement("canvas"); paint(c, L, big ? BIG : SMALL); sleepSoon();
        if (gl.isContextLost()) { starting = null; continue; }
        // (not toBlob: a busy page may let it wait a whole second for every picture)
        const file = new Blob([Uint8Array.from(atob(c.toDataURL().split(",")[1]), (x) => x.charCodeAt(0))], { type: "image/png" });
        const src = URL.createObjectURL(file);
        if (good) { pics.set(id, src); box?.put("/lt/" + L, new Response(file, { headers: { "Content-Type": "image/png" } })).catch(() => {}); }
        return src;
      }
      return null;
    } finally { setTimeout(done, 16); }
  }
  const picture = (id) => { if (pics.has(id)) return Promise.resolve(pics.get(id)); if (!making.has(id)) making.set(id, draw(id).catch((e) => (console.warn("level tag", e), null)).finally(() => making.delete(id))); return making.get(id); };
  // an <img> that is on the page asks for its picture
  async function fill(img) {
    if (img.classList.contains("on")) return; img.onload = null;
    const L = parseInt(img.dataset.l), src = await picture(img.dataset.l);
    if (src) { img.src = src; img.classList.add("on"); }
    else if (img.parentElement) img.parentElement.outerHTML = `<span class="lvb k${typeof lvKind === "function" ? lvKind(L) : 1}">Lv ${L}</span>`;   // a very old phone
  }
  const EMPTY = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='296' height='116'/%3E";
  function tag(level, big, cls, star) {
    const L = Math.min(100, Math.max(1, Math.floor(level) || 1)), id = L + (big ? "b" : ""), src = pics.get(id);
    return `<span class="lvtag${cls}" role="img" aria-label="Level ${L}"><img alt="" data-l="${id}" width="296" height="116" ${src ? `class="on" src="${src}"` : `src="${EMPTY}" onload="LevelTags.fill(this)"`}>${star}</span>`;
  }
  const html = (level, big) => tag(level, big, "", "<i></i>");   // the profile (and big: the level page), with a small sparkle
  const small = (level) => tag(level, false, " sm", "");        // beside a name; it stands still (a list or a live has many of them)

  const st = document.createElement("style"); st.textContent = `
.lvtag{position:relative;display:inline-block;flex:none;direction:ltr;width:var(--lw,58px);line-height:0;vertical-align:middle}
.lvtag.sm{--lw:54px}.smsg .lvtag.sm,.ll-lv .lvtag.sm{--lw:46px}
.lvtag img{display:block;width:100%;max-width:none;height:auto;aspect-ratio:2.96/1.16;margin:0;border:0;border-radius:0;background:none;opacity:0;transition:opacity .25s}.lvtag img.on{opacity:1}
.lvtag i{position:absolute;left:12%;top:-4%;width:15%;aspect-ratio:1;background:#fff;clip-path:polygon(50% 0,56% 44%,100% 50%,56% 56%,50% 100%,44% 56%,0 50%,44% 44%);opacity:0;pointer-events:none}
.lvtag img.on+i{animation:lvtagTw 4.2s ease-in-out .6s infinite}
@keyframes lvtagTw{0%,62%,100%{opacity:0;transform:scale(.2) rotate(0)}76%{opacity:1;transform:scale(1.25) rotate(45deg)}88%{opacity:0;transform:scale(.4) rotate(80deg)}}
.lv-big .lvtag{--lw:min(210px,56vw)}
@media (prefers-reduced-motion:reduce){.lvtag img.on+i{animation:none}}`; document.head.appendChild(st);
  return { html, small, fill, picture, look };
})();
