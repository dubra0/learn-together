/* =====================================================================
   💎 The 37 jewel frames (approved demo) — the drawing engine.
   Loaded by vip-frames.js only when a frame has to be drawn for the first time on this phone.
   window.JewelFrames3D = { sheet(code, px), thumb(code), FRAMES, COLS, SECS }
   ===================================================================== */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
const TAU=Math.PI*2, RAD=Math.PI/180;

/* ---------- light studio: the same soft boxes light both metal and stones ---------- */
const ENV=`
uniform float t;
float box(vec3 d,vec3 c,vec3 up,vec2 s,float b){float k=dot(d,c);if(k<=0.02)return 0.;vec3 r=normalize(cross(up,c)),u=cross(c,r);vec2 p=vec2(dot(d,r),dot(d,u))/k;
  vec2 q=smoothstep(s+b,s-b,abs(p));return q.x*q.y;}
vec3 env(vec3 d,float b){
  float a=t*6.2831853;
  vec3 c=mix(vec3(.035,.03,.04),vec3(.30,.29,.32),smoothstep(-.7,1.,d.y));
  c*=.45+.55*smoothstep(-.4,.5,d.z);
  c+=vec3(3.4,3.25,3.05)*box(d,normalize(vec3(-.55,.75,.75)),vec3(0,1,0),vec2(.42,.26),.05+b);
  c+=vec3(2.3,2.35,2.5)*box(d,normalize(vec3(.95,.12,.55)),vec3(0,1,0),vec2(.14,.75),.04+b);
  c+=vec3(1.5,1.3,1.1)*box(d,normalize(vec3(-.3,-.95,.5)),vec3(0,0,1),vec2(.7,.13),.05+b);
  c+=vec3(1.1,1.1,1.2)*box(d,normalize(vec3(-1.,-.1,.35)),vec3(0,1,0),vec2(.1,.5),.05+b);
  c+=vec3(4.6,4.4,4.1)*box(d,normalize(vec3(cos(a)*.62,sin(a)*.62,.8)),vec3(-sin(a),cos(a),0),vec2(.09,.34),.04+b);
  c+=vec3(2.6,2.6,2.8)*box(d,normalize(vec3(cos(a+2.6)*.4,sin(a+2.6)*.4,.9)),vec3(0,1,0),vec2(.07,.07),.03+b);
  return c;}
vec3 film(vec3 x){return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
`;
const T={value:0};

const METALS={gold:[1.0,.70,.28],white:[.93,.94,.97],rose:[1.0,.62,.48],black:[.30,.27,.35]};
/* a = how strongly the stone swallows red, green and blue; c = colour of its glow */
const STONES={ruby:{a:[.16,3.4,2.3],c:'#ff2038'},emerald:{a:[3.4,.62,1.7],c:'#18e070'},sapphire:{a:[2.5,1.35,.13],c:'#2f62ff'},pink:{a:[.02,.62,.25],c:'#ff7fb0'},violet:{a:[.8,2.3,.12],c:'#a24bff'},diamond:{a:[.02,.01,0],c:'#bfe2ff'},
  yellow:{a:[.05,.42,3.0],c:'#ffd23c'},amber:{a:[.12,1.0,4.2],c:'#ff9d1e'},fire:{a:[.05,1.75,4.2],c:'#ff5a10'},aqua:{a:[.95,.2,.07],c:'#7fe4ff'},teal:{a:[3.0,.42,.62],c:'#12d8c0'},magenta:{a:[.2,2.7,.7],c:'#ff2fa8'},lilac:{a:[.42,.95,.1],c:'#c89bff'},
  garnet:{a:[.55,4.4,3.6],c:'#d8102a'},peridot:{a:[.95,.18,2.7],c:'#a8e83a'},coral:{a:[.04,1.15,1.0],c:'#ff7a64'},onyx:{a:[2.3,2.4,2.3],c:'#ffcf70'},rosered:{a:[.1,2.7,1.45],c:'#ff3560'},sky:{a:[1.7,.55,.09],c:'#3aa8ff'},indigo:{a:[1.7,1.9,.12],c:'#5a4bff'},mint:{a:[1.9,.22,.75],c:'#4af0b0'}};

const dye=(c,k=1.5)=>({a:[1,3,5].map(i=>-Math.log(Math.max(.012,Math.pow(parseInt(c.slice(i,i+2),16)/255,2.2)))*k),c});
Object.assign(STONES,{cognac:dye('#d9822b',.95),champagne:dye('#f3d9a4',1.2),plum:dye('#b13aa0',.75),navy:dye('#2743b8',1.3),steel:dye('#9db4cc',1.1),lime:dye('#9be01c'),jade:dye('#2fae74',1.3),periwinkle:dye('#8f9cff',1.2),sunset:dye('#ff5a3c'),flame:dye('#ff3a12'),blush:dye('#ffc2b4',1.2),noir:{a:[3.4,3.3,3.1],c:'#ffffff'},wine:dye('#c4123f',.8),leafy:dye('#6f8f2a',1.3)});

/* every frame has its own light (LM), its own way of moving (FM) and its own strength (LS, FA) */
const WAVE=`uniform float t,LS,FA;uniform int LM,FM;
 #define TA 6.2831853
 float hh(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
 float pk(float x,float k){return pow(max(cos(x),0.),k);}
 float beat(float x){x=fract(x);return exp(-pow((x-.12)/.07,2.))+.7*exp(-pow((x-.34)/.08,2.));}
 float wv(vec2 p){float a=atan(p.y,p.x),r=length(p);
  if(LM==0)return pk(a-t*TA*2.,14.);
  if(LM==1)return pk((r-1.)*2.6-t*TA*3.,10.);
  if(LM==2)return exp(-pow((p.y+p.x*.45-mix(3.4,-3.4,fract(t*2.)))/.26,2.))*1.3;
  if(LM==3)return pk(TA*(t*2.+hh(floor(p*9.))),26.)*1.5;
  if(LM==4){float d=abs(atan(p.x,-p.y))/3.14159;return exp(-pow((d-fract(t*2.)*1.4+.2)/.09,2.))*1.3;}
  if(LM==5)return beat(t*4.);
  if(LM==6)return pk(a*4.-t*TA*4.,5.);
  if(LM==7)return pk(a*2.+r*3.6-t*TA*3.,9.);
  if(LM==8)return .35+.35*cos(t*TA*2.);
  if(LM==9){float k=floor(t*12.),f=fract(t*12.),c=hh(vec2(k,3.))*TA;return step(.35,hh(vec2(k,8.)))*(1.-f)*(1.-f)*pk(a-c,5.)*1.8;}
  if(LM==10)return pk((a+t*TA)*3.,14.);
  return exp(-pow((r-1.05-fract(t*3.)*1.3)/.12,2.));}
 vec3 fld(vec3 p){float r=length(p.xy);if(FM==0||r<1.2)return p;float a=atan(p.y,p.x),w=smoothstep(1.2,1.7,r),o=r-1.2,k=0.;
  if(FM==1)k=o*(.42*sin(a*7.+t*TA*4.)+.3*sin(a*12.-t*TA*6.));
  if(FM==2)k=w*sin(a*6.-t*TA*2.);
  if(FM==3)k=o*2.6*pow(.5+.5*cos(a-t*TA*2.),7.);
  if(FM==4)k=o*1.3*sin(a*5.)*sin(t*TA*2.);
  if(FM==5)k=o*sin(t*TA*2.-r*2.4);
  if(FM==6)k=w*(.6*sin(a*9.-t*TA*3.)+.4*sin(a*15.+t*TA*5.));
  if(FM==7)k=o*1.6*beat(t*4.);
  if(FM==8)k=o*sin(a*8.)*sin(t*TA*3.);
  p.xy*=1.+FA*k/r;return p;}`;
const VMETAL=WAVE+`varying vec3 n,p;void main(){vec4 q=vec4(position,1.);vec3 m=normal;
   #ifdef USE_INSTANCING
   q.xyz*=1.+LS*wv((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xy);
   q=instanceMatrix*q;m=mat3(instanceMatrix)*m;
   #endif
   q=modelMatrix*q;q.xyz=fld(q.xyz);n=mat3(modelMatrix)*m;p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
const REST={LM:{value:8},LS:{value:0},FM:{value:0},FA:{value:0}};
function metalMat(F,U=REST){return new THREE.ShaderMaterial({uniforms:{t:T,...U,F:{value:new THREE.Vector3(...F)}},vertexShader:VMETAL,side:THREE.DoubleSide,
  fragmentShader:ENV+`varying vec3 n,p;uniform vec3 F;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);if(dot(N,V)<0.)N=-N;
   vec3 R=reflect(-V,N);vec3 e=env(R,.05)*.8+env(normalize(R+N*.6),.45)*.45;float l=dot(e,vec3(.33));
   vec3 f=mix(F,vec3(1.),pow(1.-max(dot(N,V),0.),5.)*.7);
   vec3 c=e*f*mix(f*f,vec3(1.),smoothstep(0.,1.5,l));c*=mix(.5,1.,smoothstep(-.2,.05,p.z));
   gl_FragColor=vec4(film(c*1.1),1.);}`})}
const pearlMat=U=>new THREE.ShaderMaterial({uniforms:{t:T,...U},vertexShader:VMETAL,fragmentShader:ENV+`varying vec3 n,p;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);float c=max(dot(N,V),0.);
   vec3 b=vec3(.52,.47,.46)*(.16+.84*smoothstep(-.5,1.,dot(N,normalize(vec3(-.4,.7,.6)))));b+=.10*vec3(sin(c*9.),sin(c*9.+2.),sin(c*9.+4.))*(1.-c);
   gl_FragColor=vec4(film(b+env(reflect(-V,N),.12)*(.07+.4*pow(1.-c,4.))),1.);}`});

/* ---------- real cuts: every stone is a set of polished planes, light is traced inside it ---------- */
const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*TAU));
function lens(w){const R=(w*w+1)/(2*w),m=Math.asin(1/R),o=[];for(const s of[1,-1])for(let i=0;i<24;i++){const a=-m+2*m*i/24;o.push([s*(R*Math.cos(a)-(R-w)),s*R*Math.sin(a)])}return o}
function pl(x,y,z,d){const l=Math.hypot(x,y,z);return[x/l,y/l,z/l,d/l]}
function brilliant(pts,n,fine){
  const h=a=>Math.max(...pts.map(p=>p[0]*Math.cos(a)+p[1]*Math.sin(a)));let w=9;for(let i=0;i<32;i++)w=Math.min(w,h(i/32*TAU));
  const zt=.32*w,D=.84*w,P=[[0,0,1,zt]];
  for(let i=0;i<n;i++){const a=i/n*TAU,H=h(a),s=zt/(.44*H);
    P.push(pl(s*Math.cos(a),s*Math.sin(a),1,s*H));P.push(pl(D/H*Math.cos(a),D/H*Math.sin(a),-1,D));
    if(fine){const b=a+Math.PI/n,Hb=h(b),r=.56*Hb*Math.cos(Math.PI/n),q=zt/(.44*Hb)*.6;P.push(pl(q*Math.cos(b),q*Math.sin(b),1,zt+q*r));
      for(const k of[-.25,.25]){const c=a+k*TAU/n,Hc=h(c),u=zt/(.44*Hc)*1.3,v=D/Hc*1.07;P.push(pl(u*Math.cos(c),u*Math.sin(c),1,u*Hc));P.push(pl(v*Math.cos(c),v*Math.sin(c),-1,v*Hc))}}}
  return{P,pts}}
function stepped(v){const E=v.map((p,i)=>{const q=v[(i+1)%v.length],x=q[1]-p[1],y=p[0]-q[0],l=Math.hypot(x,y);return[x/l,y/l,(x*p[0]+y*p[1])/l]}),m=Math.min(...E.map(e=>e[2])),P=[[0,0,1,.26*m]];
  E.forEach(([x,y,H])=>{[[0,0,1.5],[.13*m,.13*m,.75]].forEach(([i,z,s])=>P.push(pl(s*x,s*y,1,z+s*(H-i))));[[0,0,1.5],[.2*m,.27*m,1],[.5*m,.55*m,.62]].forEach(([i,z,s])=>P.push(pl(s*x,s*y,-1,z+s*(H-i))))});
  const pts=[];v.forEach((p,i)=>{const q=v[(i+1)%v.length];for(let k=0;k<6;k++)pts.push([p[0]+(q[0]-p[0])*k/6,p[1]+(q[1]-p[1])*k/6])});return{P,pts}}
const HC=[.45,.02];
const lobe=(()=>{const o=[];for(let k=0;k<5;k++)o.push([.87*k/5,-1+1.02*k/5]);for(let a=-34;a<=156;a+=10)o.push([.46+.5*Math.cos(a*RAD),.3+.5*Math.sin(a*RAD)]);for(let k=1;k<5;k++)o.push([0,.5-1.5*k/5]);return o})();
const CUTS={round:brilliant(ring(64,a=>[Math.cos(a),Math.sin(a)]),8,true),pave:brilliant(ring(64,a=>[Math.cos(a),Math.sin(a)]),8,false),oval:brilliant(ring(64,a=>[.74*Math.cos(a),Math.sin(a)]),8,true),
  pear:brilliant(ring(72,a=>[.98*Math.sin(a)*Math.pow(Math.sin(a/2),1.15),Math.cos(a)]).reverse(),8,true),marquise:brilliant(lens(.46),12,false),plume:brilliant(lens(.31),12,false),
  emerald:stepped([[.72,-.74],[.72,.74],[.46,1],[-.46,1],[-.72,.74],[-.72,-.74],[-.46,-1],[.46,-1]]),baguette:stepped([[.34,-1],[.34,1],[-.34,1],[-.34,-1]]),
  hex:stepped(ring(6,a=>[Math.cos(a),Math.sin(a)])),kite:stepped([[0,1],[-.27,-.25],[0,-.6],[.27,-.25]]),
  heartR:brilliant(lobe.map(p=>[p[0]-HC[0],p[1]-HC[1]]),10,true),heartL:brilliant(lobe.map(p=>[HC[0]-p[0],p[1]-HC[1]]).reverse(),10,true),
  heart:{pts:[...lobe.slice(0,-4),...lobe.slice(1,-4).reverse().map(p=>[-p[0],p[1]])]}};
function solid(P){const pos=[],nor=[];P.forEach((p,i)=>{const N=new THREE.Vector3(p[0],p[1],p[2]),A=Math.abs(N.z)<.9?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0),U=A.clone().cross(N).normalize(),V=N.clone().cross(U),c=N.clone().multiplyScalar(p[3]);
  let poly=[[-6,-6],[6,-6],[6,6],[-6,6]].map(([a,b])=>c.clone().addScaledVector(U,a).addScaledVector(V,b));
  P.forEach((q,j)=>{if(i===j||!poly.length)return;const o=[],f=v=>q[0]*v.x+q[1]*v.y+q[2]*v.z-q[3];poly.forEach((v,k)=>{const w=poly[(k+1)%poly.length],a=f(v),b=f(w);if(a<=1e-6)o.push(v);if((a<-1e-6&&b>1e-6)||(a>1e-6&&b<-1e-6))o.push(v.clone().lerp(w,a/(a-b)))});poly=o});
  for(let k=1;k<poly.length-1;k++)[poly[0],poly[k],poly[k+1]].forEach(v=>{pos.push(v.x,v.y,v.z);nor.push(N.x,N.y,N.z)})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g}
function tubeOf(pts,r,n=72,m=7){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0]*(1+r*.6),p[1]*(1+r*.6),0)),true,'centripetal');return new THREE.TubeGeometry(c,n,r,m,true)}
for(const k in CUTS){const c=CUTS[k];if(c.P){c.geo=solid(c.P);c.rim=k==='pave'?tubeOf(c.pts,.09,18,4):tubeOf(c.pts,k==='plume'||k==='kite'?.055:.075)}}
const DEEP={plume:1.9,marquise:1.4,kite:1.7,baguette:1.5,pave:1.2};
/* a stone may shade from its own colour into a neighbour colour: GM 1 = bottom to top, 2 = inside to outside, 3 = flowing round */
function gemMat(P,G,A,U=REST,A2=A,GM=0){return new THREE.ShaderMaterial({uniforms:{t:T,...U,A1:{value:new THREE.Vector3(...A)},A2:{value:new THREE.Vector3(...A2)},GM:{value:GM},G:{value:G},P:{value:P.map(p=>new THREE.Vector4(...p))}},defines:{N:P.length,B:P.length>30?6:5},
  vertexShader:WAVE+`varying vec3 o,n;flat varying float fl;flat varying vec3 cam,A;flat varying mat3 M;uniform vec3 A1,A2;uniform int GM;void main(){mat4 W=modelMatrix*instanceMatrix;fl=wv(W[3].xy);float k=1.+LS*fl;
   vec2 e=W[3].xy;A=mix(A1,A2,GM==0?0.:GM==1?smoothstep(-1.7,1.7,e.y):GM==2?smoothstep(1.2,2.05,length(e)):.5+.5*cos(atan(e.y,e.x)-t*TA));W[0]*=k;W[1]*=k;W[2]*=k;o=position;n=normal;cam=(inverse(W)*vec4(cameraPosition,1.)).xyz;M=mat3(normalize(W[0].xyz),normalize(W[1].xyz),normalize(W[2].xyz));gl_Position=projectionMatrix*viewMatrix*vec4(fld((W*vec4(position,1.)).xyz),1.);}`,
  fragmentShader:ENV+`varying vec3 o,n;flat varying float fl;flat varying vec3 cam,A;flat varying mat3 M;uniform vec4 P[N];uniform float G;
  float one(vec3 d,vec3 m,float i,int k){vec3 r=refract(d,-m,i);if(dot(r,r)<.1)return 0.;vec3 e=env(M*r,.01);return k==0?e.r:k==1?e.g:e.b;}
  void main(){vec3 V=normalize(o-cam),m=normalize(n);float c0=max(-dot(V,m),0.);float F=.17+.83*pow(1.-c0,5.);
   vec3 col=env(M*reflect(V,m),.015)*F*.7;vec3 d=refract(V,m,1./2.3),q=o,acc=vec3(0.);float w=1.-F,len=0.;
   for(int b=0;b<B;b++){float s=1e3;vec3 g=vec3(0,0,1);for(int i=0;i<N;i++){float k=dot(P[i].xyz,d);if(k>1e-4){float x=(P[i].w-dot(P[i].xyz,q))/k;if(x>1e-4&&x<s){s=x;g=P[i].xyz;}}}
     if(s>99.)break;q+=d*s;len+=s;float ci=dot(d,g),k=1.-5.3*(1.-ci*ci);vec3 T2=exp(-A*G*len);
     if(k>0.){float f=.17+.83*pow(1.-sqrt(k),5.);acc+=w*(1.-f)*T2*vec3(one(d,g,2.25,0),one(d,g,2.3,1),one(d,g,2.37,2));w*=f;}
     d=reflect(d,g);}
   acc+=w*exp(-A*G*len)*env(M*d,.1)*.6;
   float tint=clamp(dot(A,vec3(1.)),0.,1.);
   col+=(acc*mix(1.35,1.9,tint)+exp(-A*1.1)*mix(.05,.13,tint))*(1.+1.3*fl);
   gl_FragColor=vec4(film(col),1.);}`})}

/* ---------- jeweller's bench ---------- */
const sphere=new THREE.SphereGeometry(1,16,12),rod=new THREE.CylinderGeometry(1,1,1,8,1,true);
const hull=v=>{v=[...v].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=l=>{const o=[];for(const p of l){while(o.length>1){const[a,b]=o.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])<=1e-9)o.pop();else break}o.push(p)}o.pop();return o};return[...h(v),...h(v.reverse())]};
function bench(d){
  const mo=MO[d.id],U={LM:{value:mo.L},LS:{value:mo.ls??.09},FM:{value:mo.F||0},FA:{value:mo.a??1}};
  const root=new THREE.Group(),MA=metalMat(METALS[d.metal],U),PE=pearlMat(U),COL=[STONES.diamond.a,STONES[d.stone].a,STONES[d.second||d.stone].a],glints=[],moves=[],to=d.to&&STONES[d.to[0]].a;
  const gem=(P,G,m)=>m==1&&to?gemMat(P,G,COL[1],U,to,d.to[1]):gemMat(P,G,COL[m]||STONES[m].a,U);
  function part(parent=root,z=0){const g=new THREE.Group();g.position.z=z;parent.add(g);const S={},R={},L={},beads=[],pearls=[],rods=[],back=[];
    const mtx=(x,y,z,s,rot,tilt=0,turn=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,turn,rot,'ZYX')),new THREE.Vector3(s,s,s));
    const api={g,
      rod(p,q,r){const a=new THREE.Vector3(...p),e=new THREE.Vector3(...q).sub(a),l=e.length();rods.push(new THREE.Matrix4().compose(a.addScaledVector(e,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),e.divideScalar(l)),new THREE.Vector3(r,l,r)))},
      /* a stone cut to fit exactly between its neighbours, framed in a fine line of metal */
      plate(pts,m,r=.016){const v=pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]||0)),c=v.reduce((a,p)=>a.add(p),new THREE.Vector3()).divideScalar(v.length),n=new THREE.Vector3();v.forEach((p,i)=>n.add(p.clone().sub(c).cross(v[(i+1)%v.length].clone().sub(c))));if(n.z<0){n.negate();v.reverse()}n.normalize();
        for(let i=1;i<v.length-1;i++)[v[0],v[i],v[i+1]].forEach(p=>back.push([p.clone().addScaledVector(n,-.012),n]));
        v.forEach((p,i)=>{api.rod(p.toArray(),v[(i+1)%v.length].toArray(),r);api.bead(p.x,p.y,p.z,r*1.12)});if(m==null)return;
        const X=v[1].clone().sub(v[0]).normalize();X.addScaledVector(n,-X.dot(n)).normalize();const Y=n.clone().cross(X),f=hull(v.map(p=>{const q=p.clone().sub(c);return[q.dot(X),q.dot(Y)]}));
        const s=Math.max(...f.map(p=>Math.hypot(...p))),P=stepped(f.map(p=>p.map(k=>k/s*.985))).P,k=new THREE.InstancedMesh(solid(P),gem(P,1.15,m),1);k.setMatrixAt(0,new THREE.Matrix4().makeBasis(X.multiplyScalar(s),Y.multiplyScalar(s),n.clone().multiplyScalar(s)).setPosition(c));k.frustumCulled=false;g.add(k)},
      bead(x,y,z,s){beads.push(mtx(x,y,z,s,0))},
      pearl(x,y,z,s){pearls.push(mtx(x,y,z,s,0))},
      leaf(x,y,z,s,rot,cut='marquise',tilt=0){(L[cut]??=[]).push(mtx(x,y,z,s,rot*RAD,tilt))},
      stone(cut,m,x,y,s,o={}){const rot=(o.rot||0)*RAD,z=o.z??.1,M=mtx(x,y,z,s,rot,o.tilt||0,o.turn||0);(S[cut+'|'+m]??=[]).push(M);
        if(o.rim!==false)(R[cut]??=[]).push(mtx(x,y,z-.02*s,s,rot,o.tilt||0,o.turn||0));
        const n=o.claws??0,p=CUTS[cut].pts;for(let i=0;i<n;i++){const v=p[Math.floor((i+.5*(o.odd??1))/n*p.length)%p.length],q=new THREE.Vector3(v[0]*.99,v[1]*.99,.1).applyMatrix4(M);api.bead(q.x,q.y,q.z,Math.max(.011,s*.08))}
        if(s>.2||o.glint)glints.push({g,p:new THREE.Vector3(x,y,z+.14),s:Math.min(1,s*2+.25)});return api},
      set(cut,m,p,n,d,s,rim=true){const Z=new THREE.Vector3(...n).normalize(),Y=new THREE.Vector3(...d);Y.addScaledVector(Z,-Y.dot(Z)).normalize();const X=Y.clone().cross(Z),M=new THREE.Matrix4().makeBasis(X.multiplyScalar(s),Y.multiplyScalar(s),Z.multiplyScalar(s)).setPosition(...p);(S[cut+'|'+m]??=[]).push(M);if(rim)(R[cut]??=[]).push(M)},
      heart(x,y,s,rot,m,o={}){const a=rot*RAD;[['heartR',1],['heartL',-1]].forEach(([c,k],i)=>{const u=k*HC[0]*s,v=HC[1]*s;api.stone(c,m,x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),s,{rot,glint:!i&&s>.12,...o})})},
      halo(cut,x,y,s,rot,n,ps,z=.09,m=0){const p=CUTS[cut].pts.map(v=>new THREE.Vector2(v[0]*s,v[1]*s)),D=[0];p.forEach((v,i)=>D.push(D[i]+v.distanceTo(p[(i+1)%p.length])));const a=(rot||0)*RAD;
        for(let i=0;i<n;i++){const d=i/n*D[p.length];let k=0;while(D[k+1]<d)k++;const v=p[k],w=p[(k+1)%p.length],f=(d-D[k])/(D[k+1]-D[k]),e=w.clone().sub(v).normalize(),q=v.clone().lerp(w,f).add(new THREE.Vector2(e.y,-e.x).multiplyScalar(ps*1.35));
          api.stone('pave',m,x+q.x*Math.cos(a)-q.y*Math.sin(a),y+q.x*Math.sin(a)+q.y*Math.cos(a),ps,{z,rot:i*23})}return api},
      mesh(geo,z=0,mat=MA){const m=new THREE.Mesh(geo,mat);m.position.z=z;g.add(m);return m},
      torus(r,w,z=0){return api.mesh(new THREE.TorusGeometry(r,w,20,240),z)},
      band(r,w,h,z=0){const b=.016,pr=[[r-w,-h],[r-w,h-b],[r-w+b,h],[r+w-b,h],[r+w,h-b],[r+w,-h],[r-w,-h]].map(p=>new THREE.Vector2(...p));const G=new THREE.LatheGeometry(pr,220).toNonIndexed();G.rotateX(Math.PI/2);G.computeVertexNormals();return api.mesh(G,z)},
      grain(r,n,s,z){for(let i=0;i<n;i++){const[x,y]=at(i/n*360,r);api.bead(x,y,z,s)}},
      rope(r,w,z){for(let k=0;k<3;k++){const N=1000,p=[];for(let i=0;i<N;i++){const a=i/N*TAU,b=a*46+k*TAU/3;p.push(new THREE.Vector3((r+w*Math.cos(b))*Math.cos(a),(r+w*Math.cos(b))*Math.sin(a),z+w*Math.sin(b)))}api.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),1000,w*.92,6,true))}},
      wire(p,r0,r1=r0,n=60){const c=new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(v[0],v[1],v[2]??.03))),m=9,G=new THREE.TubeGeometry(c,n,1,m,false),A=G.attributes.position,C=new THREE.Vector3(),v=new THREE.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,C);const r=r0.call?r0(i/n):r0+(r1-r0)*i/n;for(let j=0;j<=m;j++){const k=i*(m+1)+j;v.fromBufferAttribute(A,k).sub(C).multiplyScalar(r).add(C);A.setXYZ(k,v.x,v.y,v.z)}}return api.mesh(G)},
      scroll(x,y,s,dir,ang,r=.02,z=.03){const p=[];for(let i=0;i<=40;i++){const u=i/40,a=ang*RAD+dir*u*u*7.5,q=s*(1-u*.86);p.push([x+q*Math.cos(a),y+q*Math.sin(a),z+u*.04])}api.wire(p,r*.6,r);api.bead(p[40][0],p[40][1],z+.05,r*1.9)},
      done(){const inst=(geo,mat,l)=>{const m=new THREE.InstancedMesh(geo,mat,l.length);l.forEach((x,i)=>m.setMatrixAt(i,x));m.frustumCulled=false;g.add(m);return m};api.inst=inst;api.cut=(c,m,l)=>[inst(CUTS[c].geo,gem(CUTS[c].P,DEEP[c]||1,m),l),inst(CUTS[c].rim,MA,l)];
        for(const k in S){const[c,m]=k.split('|');inst(CUTS[c].geo,gem(CUTS[c].P,DEEP[c]||1,m),S[k])}for(const k in R)inst(CUTS[k].rim,MA,R[k]);for(const k in L)inst(CUTS[k].geo,MA,L[k]);if(beads.length)inst(sphere,MA,beads);if(pearls.length)inst(sphere,PE,pearls);if(rods.length)inst(rod,MA,rods);
        if(back.length){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(back.flatMap(b=>b[0].toArray()),3));G.setAttribute('normal',new THREE.Float32BufferAttribute(back.flatMap(b=>b[1].toArray()),3));api.mesh(G)}return api}};
    return api}
  return{root,part,glints,moves,mo,d}}
const at=(d,r)=>[r*Math.cos(d*RAD),r*Math.sin(d*RAD)], both=f=>[-1,1].forEach(f), rnd=i=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
const around=(n,f,o=90)=>{for(let i=0;i<n;i++)f(i*360/n+o,i)}, up=d=>.5+.5*Math.sin(d*RAD), wave=u=>Math.sin(u*TAU);

/* the thick inner ring, in many styles */
const spin=(b,g,n,k)=>b.moves.push(u=>g.rotation.z=u*TAU*k/n); // k steps of an n-fold pattern per loop, so the loop has no jump
function base(top,kind,m=1){const b=top.b,p=b.part(),inn=b.part();
  inn.band(.935,.05,.06);around(62,(d,i)=>inn.stone('pave',0,...at(d,.935),.036,{z:.075,rim:false,rot:i*13}));inn.done();const turn=b.mo.s||0;if(turn)spin(b,inn.g,62,-14*turn);
  if(kind==='none')return;
  p.band(1.1,.105,.025);p.torus(.998,.017,.05);
  const c={round:()=>around(32,d=>p.stone('round',m,...at(d,1.1),.094,{z:.07,rot:d,claws:4})),
    baguette:()=>around(60,d=>p.stone('baguette',m,...at(d,1.1),.095,{z:.06,rot:d-90})),
    oval:()=>around(28,d=>{p.stone('oval',m,...at(d,1.1),.1,{z:.075,rot:d-90});const[x,y]=at(d+6.43,1.17),[u,v]=at(d+6.43,1.03);p.bead(x,y,.08,.02);p.bead(u,v,.08,.02)}),
    square:()=>around(30,d=>p.stone('emerald',m,...at(d,1.1),.092,{z:.07,rot:d-90,claws:4})),
    slant:()=>around(40,d=>p.stone('marquise',m,...at(d,1.1),.118,{z:.07,rot:d-90+38})),
    pave:()=>[1.035,1.1,1.165].forEach((r,j)=>around(80,(d,i)=>p.stone('pave',m,...at(d+j*2.3,r),.037,{z:.055,rot:i*17}))),
    pearl:()=>around(40,d=>p.pearl(...at(d,1.1),.075,.083)),
    heart:()=>around(24,d=>p.heart(...at(d,1.1),.098,d-90,m,{z:.07}))};
  c[kind]();
  p.done();const n={round:32,baguette:60,oval:28,square:30,slant:40,pave:80,pearl:40,heart:24}[kind];if(turn)spin(b,p.g,n,Math.round(n/5*turn));
  const e=b.part();kind==='pearl'||kind==='pave'?e.torus(1.215,.02,.04):e.rope(1.212,.018,.04)}
/* one more dense tier of metal and stones behind everything, turning slowly the other way */
const TIER={crown:['plume',44,1.58,.36],angel:['marquise',40,1.38,.24],fire:['plume',40,1.5,.42],peacock:['marquise',38,1.42,.26],sun:['marquise',42,1.4,.27],ice:['kite',48,1.46,.42],butterfly:['marquise',40,1.33,.17],lotus:['plume',48,1.6,.4],thorn:['plume',44,1.38,.23],laurel:['marquise',40,1.5,.36],ocean:['marquise',45,1.6,.34],heart:['plume',40,1.42,.26],moon:['marquise',40,1.34,.18],rose:['plume',48,1.62,.34],royal:['kite',40,1.55,.44],honey:['plume',48,1.6,.4],orbit:['kite',36,1.4,.36],night:['plume',40,1.36,.2],lights:['marquise',44,1.32,.15],baroque:['marquise',48,1.5,.32],braid:['plume',48,1.52,.36],pomegranate:['plume',56,1.6,.38],wheat:['plume',48,1.5,.36],north:['kite',48,1.34,.24],chain:['plume',44,1.52,.42]};
function tier(b,id){if(!TIER[id])return;const[cut,n,r,L]=TIER[id],f=b.part(b.root,-.34),g=b.part(b.root,-.27),s=360/n;
  around(n,(d,i)=>{const l=L*(i%2?.82:1);f.leaf(...at(d,r),0,l,d-90,cut);f.stone(cut,i%2?0:1,...at(d,r+.01),l*.66,{z:.05,rot:d-90,glint:i%9===0});g.stone('round',i%4?1:0,...at(d+s/2,r+L*.45),.045,{z:.05,claws:0});g.bead(...at(d,r+L*(i%2?.86:1.03)),.04,.026)});
  around(n,(d,i)=>g.stone('pave',i%2,...at(d,1.275),.044,{z:.24,rot:i*11}));f.done();g.done();const w=b.mo.t||0;if(w){spin(b,f.g,n,w*4);spin(b,g.g,n,-w*8)}}
/* a big centre stone with rows of small stones round it */
function crest(top,cut,X,Y,s,o={}){const b=top.b,p=b.part(),x=0,y=0,rot=o.rot||0,n=o.n||30,ps=o.ps||.034,z=.06;p.g.position.set(X,Y,(o.z||.2)-.02);
  if(b.d.id==='baroque')b.moves.push(u=>p.g.rotation.y=Math.sin(u*TAU*2+X*2+Y));if(b.mo.c0)b.moves.push(u=>{p.g.scale.setScalar(1+b.mo.c0*Math.sin(u*TAU*2+X*3))});cut==='heart'?p.heart(x,y,s,rot,1,{z}):p.stone(cut,1,x,y,s,{z,rot,claws:6});p.halo(cut,x,y,s,rot,n,ps,z-.04);
  if(o.two)p.halo(cut,x,y,s+ps*2.5,rot,Math.round(n*1.12),ps*1.1,z-.08,1);p.done()}
function star(p,x,y,s,rot,m,z=.12){for(let i=0;i<5;i++){const a=rot+i*72;p.stone('kite',m,x+Math.cos(a*RAD)*s*.6,y+Math.sin(a*RAD)*s*.6,s,{z,rot:a-90,glint:!i})}p.stone('round',0,x,y,s*.27,{z:z+.05,claws:5})}
const wing=(b,s,x,y,z,fn)=>{const w=b.part(b.root,z);w.g.position.set(s*x,y,z);w.g.scale.x=s;fn(w);w.done();return w.g};
const flap=(b,W,a=.06,t=.2,rest=0,late=0,n=2)=>b.moves.push(u=>W.forEach((g,i)=>{const s=i?1:-1,w=wave(u*n-late);g.rotation.z=s*(rest+a*2*w);g.rotation.y=-s*(t*2.2)*(.5+.5*w)}));
const pulse=(x,k=8)=>Math.pow(Math.max(0,Math.cos(x*TAU)),k), beat=x=>{x=((x%1)+1)%1;return Math.exp(-(((x-.12)/.07)**2))+.7*Math.exp(-(((x-.34)/.08)**2))};
/* L light, ls swelling, F movement of the outline, a its strength, P light behind, fx sparks, c comets, s ring turning, t back tier turning, c0 centre stones */
const MO={
  crown:{L:2,P:7,fx:'fall'},angel:{L:1,P:3,fx:'fall'},fire:{L:3,F:1,a:.5,P:0,fx:'rise'},peacock:{L:7,ls:.14,P:8,fx:'twinkle'},sun:{L:8,F:4,a:.5,P:1,fx:'burst'},
  ice:{L:3,ls:.16,F:8,a:.35,P:8,fx:'fall'},butterfly:{L:0,P:3,fx:'rise'},lotus:{L:1,P:2,fx:'bubble'},thorn:{L:0,ls:.05,F:3,a:.17,P:5,fx:'burst'},laurel:{L:4,ls:.42,P:4,fx:'rise'},
  ocean:{L:10,F:2,a:.09,P:2,fx:'bubble'},heart:{L:5,ls:.04,F:7,a:.16,P:9,fx:'none'},moon:{L:3,P:8,fx:'twinkle',c:2},rose:{L:8,P:4,fx:'petal'},royal:{L:6,ls:.3,P:6,fx:'orbit',c0:.08},
  honey:{L:3,ls:.12,P:4,fx:'drip'},orbit:{L:1,P:6,fx:'orbit'},night:{L:9,P:5,fx:'none'},lights:{L:6,ls:.16,P:7,fx:'burst'},baroque:{L:2,P:1,fx:'twinkle',t:1},
  braid:{L:10,P:6,fx:'none',s:-1},pomegranate:{L:5,F:0,P:4,fx:'burst'},wheat:{L:4,ls:.1,F:6,a:.05,P:3,fx:'rise'},north:{L:11,F:8,a:.55,P:1,fx:'twinkle'},chain:{L:0,P:8,fx:'spark',s:1},
  snake:{L:10,ls:.05,P:6,fx:'orbit'},dragon:{L:9,P:0,fx:'rise'},lion:{L:1,F:5,a:.08,P:2,fx:'fall'},butterflies:{L:3,P:3,fx:'petal'},eagle:{L:2,P:7,fx:'streak'},
  phoenix:{L:7,F:1,a:.3,P:0,fx:'burst'},wolf:{L:11,F:6,a:.05,P:3,fx:'snow'},panther:{L:3,P:5,fx:'twinkle',s:1},stag:{L:4,ls:.22,P:8,fx:'petal'},koi:{L:7,P:9,fx:'bubble'}};
/* a face made of cut plates: corner points for the right half, mirrored to the left */
const pts3=s=>Object.fromEntries(s.trim().split(/\s*;\s*/).map(l=>{const[n,...v]=l.split(' ');return[n,v.map(Number)]}));
function mask(h,V,F,r=.018,sides=[1,-1]){F.forEach(([l,m])=>sides.forEach(s=>h.plate(l.split(' ').map(n=>[V[n][0]*s,V[n][1],V[n][2]]),m,r)))}
const VOID=new THREE.MeshBasicMaterial({color:0x030605}),NOSE=(h,V,l,mat=NOIR)=>[1,-1].forEach(s=>{const v=l.split(' ').map(n=>new THREE.Vector3(V[n][0]*s,V[n][1],V[n][2]+.02)),G=new THREE.BufferGeometry(),q=[];for(let i=1;i<v.length-1;i++)q.push(...v[0].toArray(),...v[i].toArray(),...v[i+1].toArray());G.setAttribute('position',new THREE.Float32BufferAttribute(q,3));G.computeVertexNormals();h.mesh(G,0,mat)});
/* a glowing eye with a slit pupil under a heavy brow line */
function eye(b,h,V,e,o={}){[1,-1].forEach(s=>{const v=e.split(' ').map(n=>[V[n][0]*s,V[n][1],V[n][2]+.012]),c=v.reduce((a,p)=>a.map((x,i)=>x+p[i]/v.length),[0,0,0]);h.plate(v,2,o.r||.022);
  const k=h.mesh(sphere,0,NOIR);k.scale.set(o.w||.022,o.h||.075,.02);k.position.set(c[0]-s*.01,c[1],c[2]+.05);h.wire([v[0],v[1],v[2]].map(p=>[p[0],p[1]+.012,p[2]+.03]),o.brow||.034,.012,24);
  const q=new THREE.Sprite(glow(auraDot,STONES[o.c||'amber'].c,0));q.material.depthTest=false;q.position.set(c[0],c[1],c[2]+.15);h.g.add(q);b.moves.push(u=>{const f=.35+.65*Math.pow(.5+.5*Math.sin(u*TAU*(o.n||2)),3);q.material.opacity=.55*f;q.scale.set(.42*f+.12,.3*f+.1,1)})})}

/* ---------- the 25 pieces: one colour each, a different silhouette each ---------- */
const DESIGNS=[
{id:'crown',n:'تاجی پاشا',metal:'gold',stone:'ruby',make(b,p){base(p,'oval');
  const k=b.part(b.root,-.12);for(let i=0;i<27;i++){const d=132+i*276/26,L=i%2?.2:.27;k.leaf(...at(d,1.22+L*.8),-.02,L*1.12,d-90);k.stone('marquise',i%2?0:1,...at(d,1.22+L*.8),L*.8,{z:.05,rot:d-90,glint:i%5===0})}k.done();
  crest(p,'pear',0,-1.5,.2,{rot:180,n:26,ps:.028});
  const c=b.part();c.g.position.set(0,.99,.1);c.g.scale.setScalar(1.27);const arc=(x,h)=>h-.34*x*x,line=h=>Array.from({length:21},(_,i)=>{const x=-.66+i*.066;return[x,arc(x,h),.11]});
  c.wire(line(.13),.022);c.wire(line(.29),.022);c.wire(line(.21),.07);for(let i=0;i<11;i++){const x=-.58+i*.116;c.stone(i%2?'round':'oval',i%2?0:1,x,arc(x,.21),i%2?.045:.062,{z:.19,rot:i%2?0:90,claws:4})}
  [[0,.62,.17],[.27,.5,.135],[.51,.36,.11]].forEach(([x,h,s])=>(x?[-1,1]:[1]).forEach(j=>{const X=x*j,y0=arc(X,.3),y=h+.05,w=s*.95;
    both(e=>{c.wire([[X+e*w*1.05,y0,.1],[X+e*w*1.25,y0+(y-y0)*.35,.1],[X+e*w*.45,y0+(y-y0)*.7,.11],[X,y-s*.4,.12]],.022,.014);c.scroll(X+e*w*.55,y0+w*.45,w*.42,-e,90,.013)});
    const g=b.part(c.g);g.stone('pear',1,X,y+s*.35,s,{z:.15,claws:5,rot:-j*x*26}).halo('pear',X,y+s*.35,s,-j*x*26,x?18:24,s*.15,.13);g.done();b.moves.push(u=>g.g.position.y=.1*pulse(u*2-X*.45,4));c.stone('round',0,X,y0+(y-y0)*.38,s*.4,{z:.12,claws:4})}));c.done()}},
{id:'angel',n:'باڵی فریشتە',metal:'white',stone:'diamond',fx:'fall',make(b,p){base(p,'round');
  const low=[-1,1].map(s=>wing(b,s,1.0,-.62,-.2,w=>{[[9,.2,.42,0,'plume'],[7,.13,.27,.08,'plume'],[5,.09,.16,.15,'marquise']].forEach(([n,a0,a1,z,c])=>{for(let i=0;i<n;i++){const u=i/(n-1),L=a0+(a1-a0)*Math.sin(u*2.4+.4),a=-88+u*92;w.stone(c,0,Math.cos(a*RAD)*L,Math.sin(a*RAD)*L,L,{z:z+i*.005,rot:a-90,glint:i%3===0})}})}));flap(b,low,.05,.2,0,.18);
  flap(b,[-1,1].map(s=>wing(b,s,1.05,-.12,-.1,w=>{const row=(n,a0,a1,L0,L1,z,cut)=>{for(let i=0;i<n;i++){const u=i/(n-1),L=L0+(L1-L0)*Math.pow(u,.75),a=a0+(a1-a0)*u,x=.03*u+Math.cos(a*RAD)*L,y=.42*u+Math.sin(a*RAD)*L;w.stone(cut,0,x,y,L,{z:z+i*.005,rot:a-90,glint:i%3===0})}};
    row(11,-52,78,.24,.55,0,'plume');row(9,-40,84,.17,.36,.09,'plume');row(7,-26,90,.12,.22,.17,'marquise');for(let i=0;i<9;i++)w.stone('round',0,-.03+.02*i/8,-.12+i*.085,.05,{z:.25,claws:4})})));
  crest(p,'pear',0,1.55,.3,{two:1,n:32});both(s=>[[.36,1.36,.2,52],[.52,1.24,.15,66]].forEach(([x,y,z,r])=>p.stone('marquise',0,s*x,y,z,{rot:-s*r,claws:2,odd:0})));crest(p,'round',0,-1.4,.14,{n:18,ps:.028});both(s=>[14,23,31].forEach((d,i)=>p.stone('marquise',0,...at(-90+s*d,1.33),.13-.02*i,{rot:s*(d+72),claws:2,odd:0})))}},
{id:'fire',n:'گڕی ئاگر',metal:'gold',stone:'fire',second:'yellow',fx:'rise',make(b,p){base(p,'slant');
  [[34,1,.23,.24,-.16,0],[34,2,.16,.17,-.05,5],[34,0,.09,.09,.04,2.5]].forEach(([n,m,a,c,z,o],k)=>{const f=b.part(b.root,z);around(n,(d,i)=>{const L=(a+c*Math.pow(up(d),1.6))*(.72+.28*(i%2))*(.86+.28*rnd(i+k*50));const q=d-90+(i%2?1:-1)*(12+10*rnd(i+9))*(1-.4*up(d));f.stone('plume',m,...at(d,1.2+L*.86),L,{z:.02*(i%2),rot:q,glint:i%7===0})},90+o);f.done();b.moves.push(u=>{f.g.scale.set(1+.03*Math.sin(u*TAU*5+k*2.1),1+.06*Math.sin(u*TAU*4+k*1.7),1)})});
  crest(p,'pear',0,1.42,.3,{two:1,n:32,z:.32})}},
{id:'peacock',n:'کلکی تاوس',metal:'gold',stone:'teal',second:'emerald',make(b,p){base(p,'pave');
  [[15,1.86,-24,204,.15,-.18],[14,1.5,-16,196,.13,-.05]].forEach(([n,r,a0,a1,s,z],k)=>{const f=b.part(b.root,z);for(let i=0;i<n;i++){const d=a0+(a1-a0)*i/(n-1),e=d-90;f.wire([[...at(d,1.1),0],[...at(d,r),0]],.016);
      for(let j=0;j<4;j++)both(q=>f.leaf(...at(d+q*(3.4+j*.4),1.24+(r-1.36)*j/3.4),-.01,.12,e-q*32,'plume'));both(q=>f.leaf(...at(d+q*5.4,r-.06),-.02,.19,e-q*12));f.leaf(...at(d,r+.12),-.03,.2,e);
      f.stone('oval',1,...at(d,r),s,{z:.06,rot:e,glint:i%3===0});f.stone('pave',2,...at(d,r-.03),s*.52,{z:.13});f.stone('pave',0,...at(d,r-.03),s*.2,{z:.19,rim:false})}f.done();b.moves.push(u=>f.g.scale.setScalar(.96+.09*Math.sin(u*TAU*2+k*1.2)))});
  crest(p,'oval',0,-1.36,.18,{rot:90,n:24,ps:.03});both(s=>[[17,.2],[29,.17],[40,.14]].forEach(([d,z])=>p.stone('pear',1,...at(-90+s*d,1.36),z,{rot:s*(d+88)+180*0,claws:4})))}},
{id:'sun',n:'خۆری زێڕین',metal:'gold',stone:'yellow',fx:'rise',make(b,p){base(p,'round');const f=b.part(b.root,-.1),g=b.part(b.root,-.2);
  around(21,d=>{f.stone('kite',1,...at(d,1.47),.4,{z:.02,rot:d-90});g.leaf(...at(d+8.57,1.42),0,.46,d+8.57-90,'plume');f.stone('kite',0,...at(d+8.57,1.31),.2,{z:.05,rot:d+8.57-90})});f.done();g.done();spin(b,f.g,21,4);spin(b,g.g,21,-4);b.moves.push(u=>f.g.scale.setScalar(1+.035*wave(u*3)))}},
{id:'ice',n:'کریستاڵی سەهۆڵ',metal:'white',stone:'aqua',fx:'fall',make(b,p){base(p,'baguette');
  [[30,1,-.14],[30,0,-.03]].forEach(([n,m,z],k)=>{const f=b.part(b.root,z);around(n,(d,i)=>{const L=(k?.12:.2)+(k?.16:.27)*Math.pow(rnd(i*3+k*77),1.3)+.12*Math.pow(up(d),4);f.stone(i%3===1?'baguette':'kite',m,...at(d,1.2+L*.62),L*(i%3===1?.6:1.12),{z:.02*(i%3),rot:d-90+(rnd(i+20)-.5)*26,glint:i%5===0})},90+k*6);f.done();b.moves.push(u=>{f.g.scale.setScalar(1+.03*Math.sin(u*TAU*3+k*3))})});
  const s=b.part();s.g.position.set(0,1.52,.24);for(let i=0;i<6;i++){const a=i*60+90;s.stone('kite',0,...at(a,.24),.24,{rot:a-90});both(q=>s.stone('marquise',1,...at(a+q*27,.25),.1,{z:.06,rot:a-90+q*-38}))}s.stone('hex',1,0,0,.13,{z:.16,claws:6,glint:1});s.done();b.moves.push(u=>s.g.rotation.z=u*TAU/2)}},
{id:'butterfly',n:'باڵی پەپوولە',metal:'rose',stone:'magenta',fx:'rise',make(b,p){base(p,'round');
  flap(b,[-1,1].map(s=>wing(b,s,1.0,.05,-.12,w=>{const lobe=(list,L)=>{list.forEach(([a,q,r],i)=>{w.stone('pear',1,Math.cos(a*RAD)*r,Math.sin(a*RAD)*r,q,{rot:a+90,z:.02*i,glint:i%2===0});const[x,y]=[Math.cos(a*RAD)*(r+q*1.22),Math.sin(a*RAD)*(r+q*1.22)];w.stone('round',0,x,y,.075,{z:.06,claws:4})});
      for(let i=0;i<list.length-1;i++){const a=(list[i][0]+list[i+1][0])/2,r=(list[i][2]+list[i+1][2])/2;w.stone('marquise',0,Math.cos(a*RAD)*(r+.07),Math.sin(a*RAD)*(r+.07),.17,{rot:a-90,z:.1})}};
    lobe([[84,.32,.88],[60,.34,.92],[36,.32,.82],[13,.27,.66]]);lobe([[-22,.24,.6],[-46,.27,.72],[-70,.26,.8]])})),.02,.42,0,0,5);
  const c=b.part();c.g.position.z=.16;both(s=>{c.wire([[0,1.3],[s*.07,1.6],[s*.2,1.82],[s*.36,1.88]],.02,.013);c.stone('round',1,s*.38,1.88,.06,{claws:4})});c.stone('marquise',0,0,1.4,.24,{z:.12,claws:2,odd:0,glint:1});c.done();crest(p,'pear',0,-1.42,.17,{rot:180,n:24,ps:.028})}},
{id:'lotus',n:'گوڵی نیلۆفەر',metal:'white',stone:'lilac',make(b,p){base(p,'pave');[[16,1,.4,1.52,-.2],[16,0,.29,1.39,-.09],[16,1,.19,1.28,.03]].forEach(([n,m,s,r,z],k)=>{const f=b.part(b.root,z);around(n,(d,i)=>f.stone('pear',m,...at(d,r),s,{rot:d-90,tilt:.16,glint:i%4===0}),90+(k%2?11.25:0));f.done();b.moves.push(u=>f.g.scale.setScalar(.94+.12*Math.sin(u*TAU*2+k*1.3)))})}},
{id:'thorn',n:'دڕکی ڕەش',metal:'black',stone:'ruby',fx:'rise',make(b,p){base(p,'square');const f=b.part(b.root,-.1);
  [0,Math.PI].forEach(o=>f.wire(Array.from({length:97},(_,i)=>[...at(i*3.75,1.3+.07*Math.sin(i*3.75*RAD*9+o)),.05*Math.cos(i*3.75*RAD*9+o)]),.034,.034,360));
  around(30,(d,i)=>{const L=(i%2?.3:.5)*(.75+.4*up(d)+.2*rnd(i)),t=(i%2?1:-1)*7;f.wire([[...at(d,1.24)],[...at(d+t*.3,1.24+L*.5)],[...at(d+t,1.24+L)]],.05,.003,24);if(i%2===0&&i)f.stone('pear',1,...at(d+6,1.4),.115,{z:.1,rot:d+6-90,claws:3})});f.done();
  both(s=>[[.2,1.62,.34,16],[.38,1.46,.27,30]].forEach(([x,y,L,r])=>p.leaf(s*x,y,.06,L,-s*r,'plume')));p.stone('kite',1,0,1.56,.42,{z:.26,claws:4}).halo('kite',0,1.56,.42,0,30,.032,.2);crest(p,'pear',0,-1.45,.2,{rot:180,n:24,ps:.028})}},
{id:'laurel',n:'گەڵای زمرد',metal:'gold',stone:'emerald',make(b,p){base(p,'square');const f=b.part(b.root,-.06);both(s=>{f.wire(Array.from({length:52},(_,i)=>{const d=-88+i*3;return[...at(s>0?d:180-d,1.38),0]}),.028,.014);
  for(let i=0;i<12;i++){const d=-80+i*12.4,a=s>0?d:180-d,k=.28-.0055*i;[[1.55,34],[1.3,-36]].forEach(([r,t],j)=>{const[x,y]=at(a+s*(j?4:0),r),q=a-90+s*(90-t);f.leaf(x,y,-.05,k*(j?.85:1.12),q);f.stone('marquise',j?0:1,x,y,k*(j?.66:.92),{z:.06+j*.05,rot:q,glint:!j&&i%3===0})});f.stone('round',i%2?1:0,...at(a-s*5,1.41),.05,{z:.14,claws:4})}});f.done();
  crest(p,'emerald',0,1.6,.3,{n:36,two:1});crest(p,'emerald',0,-1.45,.16,{rot:90,n:26,ps:.028})}},
{id:'ocean',n:'شەپۆلی دەریا',metal:'white',stone:'sky',fx:'rise',make(b,p){base(p,'pearl');[[15,.32,1.52,.056,-.12],[15,.21,1.31,.04,0]].forEach(([n,s,r,w,z],k)=>{const f=b.part(b.root,z);around(n,(d,i)=>{f.scroll(...at(d,r),s,1,d-150,w);f.stone('pear',1,...at(d+9,r+(k?.04:.14)),k?.12:.23,{z:.06,rot:d-60,glint:i%4===0});f.pearl(...at(d-1.5,r-.01),.12,k?.045:.07)},90+k*12);f.done();spin(b,f.g,15,k?-3:3)});
  for(let i=-4;i<=4;i++){const a=90+i*17,L=.3-.012*Math.abs(i);p.leaf(Math.cos(a*RAD)*L*1.02,1.3+Math.sin(a*RAD)*L*1.02,.1,L*1.12,a-90,'plume');p.stone('plume',i%2?0:1,Math.cos(a*RAD)*L,1.3+Math.sin(a*RAD)*L,L,{z:.17,rot:a-90,glint:i%2===0})}p.pearl(0,1.33,.32,.13)}},
{id:'heart',n:'دڵی یاقووت',metal:'rose',stone:'rosered',fx:'rise',make(b,p){base(p,'heart',0);const f=b.part(b.root,-.05);for(let i=0;i<15;i++){const d=-33+i*17.6,s=.17+.07*up(d);if(i===7)continue;f.heart(...at(d,1.28+s),s,d-90,1,{z:.04});f.halo('heart',...at(d,1.28+s),s,d-90,20,.022,.02)}f.done();
  const h=b.part();h.g.position.set(0,1.62,.2);h.heart(0,0,.4,0,1,{z:.1});h.halo('heart',0,0,.4,0,38,.036,.06);h.halo('heart',0,0,.5,0,42,.036,.02,1);h.done();b.moves.push(u=>h.g.scale.setScalar(1+.05*Math.pow(Math.abs(Math.sin(u*TAU*2)),6)));
  p.heart(0,-1.42,.2,0,1,{z:.12});p.halo('heart',0,-1.42,.2,0,24,.028,.09)}},
{id:'moon',n:'مانگ و ئەستێرە',metal:'gold',stone:'sapphire',fx:'orbit',make(b,p){base(p,'round',0);const f=b.part(b.root,-.05),cx=-.27,cy=-.24,R=1.62,q=.122;const e=f.torus(R,.034,.03);e.position.x=cx;e.position.y=cy;
  for(let j=-16;j<=16;j++)for(let i=-16;i<=16;i++){const x=i*q+(j&1?q/2:0)-.2,y=j*q*.866-.2,r=Math.hypot(x,y),d=Math.hypot(x-cx,y-cy);if(r>1.265&&d<R-.075)f.stone('pave',(i*7+j*3)%6===0?0:1,x,y,.057,{z:.03,rot:i*31+j*17,glint:(i*5+j)%23===0})}
  const back=new THREE.Shape().absarc(cx,cy,R,0,TAU);back.holes.push(new THREE.Path().absarc(0,0,1.2,0,TAU,true));f.mesh(new THREE.ExtrudeGeometry(back,{depth:.02,bevelEnabled:false,curveSegments:90}),-.05);f.done();const st=b.part(b.root,.08);[[47,1.6,.34],[73,1.55,.2],[20,1.55,.22],[92,1.42,.13],[1,1.42,.13],[60,1.98,.11],[33,1.98,.12]].forEach(([d,r,s],i)=>{const g=b.part(st.g);g.g.position.set(...at(d,r),0);star(g,0,0,s,90,i%3?0:1);g.done();b.moves.push(u=>{g.g.rotation.z=(i%2?-1:1)*u*TAU*2/5;g.g.scale.setScalar(1+.16*Math.sin(u*TAU*3+i*1.7))})})}},
{id:'rose',n:'باخی گوڵ',metal:'rose',stone:'pink',make(b,p){base(p,'pave',0);const lv=b.part(b.root,-.2);around(36,(d,i)=>lv.leaf(...at(d,1.56+.05*(i%2)),0,.25,d-90+(i%2?20:-20)));lv.done();
  around(12,(d,i)=>{const s=i%2?.2:.265,f=b.part(b.root,i%2?.02:-.03);f.g.position.set(...at(d,1.36),f.g.position.z);for(let k=0;k<5;k++){const a=k*72+i*20,q=a+36;f.stone('pear',1,...at(a,s*.98),s*.72,{z:0,rot:a+90,glint:!k});f.stone('pear',0,...at(q,s*.52),s*.42,{z:.09,rot:q+90})}f.stone('round',1,0,0,s*.24,{z:.16,claws:5});f.done();b.moves.push(u=>{f.g.rotation.z=(i%2?-1:1)*u*TAU*2/5;f.g.scale.setScalar(.78+.34*pulse(u*2-i/12,2))})})}},
{id:'royal',n:'شکۆی بنەوشەیی',metal:'gold',stone:'violet',make(b,p){base(p,'oval');const f=b.part(b.root,-.08);around(20,(d,i)=>{if(!i)return;const s=.17+.13*Math.pow(up(d),2);f.stone('pear',1,...at(d,1.25+s),s,{z:.05,rot:d-90}).halo('pear',...at(d,1.25+s),s,d-90,Math.round(16+s*30),.027,.03);f.stone('marquise',0,...at(d+9,1.33),.13,{z:.09,rot:d+9-90});f.leaf(...at(d+9,1.5+s*.6),-.04,.17,d+9-90,'plume')});f.done();
  crest(p,'pear',0,1.68,.38,{n:38,two:1});both(s=>p.stone('marquise',0,s*.4,1.45,.2,{z:.12,rot:-s*24,claws:2,odd:0}))}},
{id:'honey',n:'هەنگوین',metal:'gold',stone:'amber',fx:'rise',make(b,p){base(p,'none');const q=.215;for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){const x=i*q*.866,y=(j+(i&1?.5:0))*q,r=Math.hypot(x,y);if(r<1.02||r>1.68)continue;const k=rnd(i*17+j*31+400),e=Math.round(Math.atan2(y,x)/RAD+360)%60;p.stone('hex',r>1.6&&(e<6||e>54)?0:1,x,y,.114,{z:.03+.16*(1.68-r)*(.6+k*.4),glint:k>.85})}
  crest(p,'hex',0,1.62,.34,{n:34,ps:.04,two:1,z:.32});both(s=>[30,-30].forEach(a=>crest(p,'hex',s*1.62*Math.cos(a*RAD),1.62*Math.sin(a*RAD),.2,{n:22,ps:.032,z:.26})));crest(p,'hex',0,-1.6,.24,{n:26,ps:.034,z:.28})}},
{id:'orbit',n:'گەردوون',metal:'white',stone:'indigo',fx:'orbit',make(b,p){base(p,'round');[[0,0,1.42,4],[20,-22,1.74,3],[20,22,1.74,3]].forEach(([tx,ty,R,n],k)=>{const o=new THREE.Group();o.rotation.set(tx*RAD,ty*RAD,0);b.root.add(o);const f=b.part(o);f.torus(R,.034);f.torus(R+.075,.014);const m=n*3;if(!k)around(72,(d,i)=>f.stone('pave',i%2,...at(d,R),.045,{z:.05,rot:i*9}));around(m,(d,i)=>{const s=[k?.23:.15,.09,k?.14:.1][i%3];f.stone('round',i%3===1?0:1,...at(d,R+.02),s,{z:.05,claws:s>.09?6:4,glint:1});if(i%3===0)f.halo('round',...at(d,R+.02),s,0,20,.026,.02)});f.done();b.moves.push(u=>{f.g.rotation.z=(k%2?-1:1)*u*TAU/n;if(k)o.rotation.set(20*RAD,(k%2?-1:1)*.8*Math.sin(u*TAU),0)})});
  }},
{id:'night',n:'باڵی شەو',metal:'black',stone:'violet',fx:'rise',make(b,p){base(p,'slant');flap(b,[-1,1].map(s=>wing(b,s,1.02,-.2,-.12,w=>{const A=[92,66,40,12,-18,-46],Q=[1.62,1.42,1.2,1.05,.92,.75];A.forEach((a,i)=>{const L=Q[i];w.wire([[0,0,.05],[Math.cos((a+7)*RAD)*L*.5,Math.sin((a+7)*RAD)*L*.5,.09],[Math.cos(a*RAD)*L,Math.sin(a*RAD)*L,.02]],.06,.006,40);w.leaf(Math.cos(a*RAD)*L*.62,Math.sin(a*RAD)*L*.62,-.06,L*.44,a-90,'plume');if(i<5){const m=(a+A[i+1])/2,l=(L+Q[i+1])/2;[[.74,.34,1],[.5,.3,1],[.27,.24,0]].forEach(([r,z,c],j)=>w.stone('plume',c,Math.cos(m*RAD)*l*r,Math.sin(m*RAD)*l*r,z*l,{z:.03+.06*j,rot:m-90,glint:!j}))}});w.stone('round',1,0,0,.12,{z:.15,claws:6})})),.05,.4,0,0,1);
  both(s=>p.wire([[s*.16,1.28,.1],[s*.34,1.5,.12],[s*.3,1.86,.1]],.055,.004));crest(p,'pear',0,1.5,.26,{n:30,two:1});p.stone('kite',1,0,-1.45,.3,{z:.12,rot:180,claws:4}).halo('kite',0,-1.45,.3,180,24,.028,.08)}},
{id:'lights',n:'چرای ئاهەنگ',metal:'rose',stone:'coral',make(b,p){base(p,'oval');for(let i=0;i<9;i++){const x=-1.36+i*.34,y=-Math.sqrt(Math.max(0,1.52-x*x*.83))+.02,f=b.part(b.root,.02),L=1-Math.abs(i-4)*.09;f.g.position.set(x,y,.04);f.torus(.028,.01);f.stone('round',0,0,-.07,.045,{claws:4});f.stone('marquise',1,0,-.2*L-.02,.11,{z:.08});f.stone('pear',1,0,-.33-.19*L,.17*L,{claws:4}).halo('pear',0,-.33-.19*L,.17*L,0,20,.022,.06);f.done();b.moves.push(u=>f.g.scale.y=.86+.26*Math.abs(Math.sin(u*TAU*(2+i%3)+i*1.9)))}
  for(let i=0;i<9;i++){const d=90+(i-4)*17,s=.24-.03*Math.abs(i-4);crest(p,'oval',...at(d,1.27+s),s,{rot:d-90,n:22,ps:.028,z:.1});if(i<8)p.stone('marquise',0,...at(d+8.5,1.36),.13,{rot:d+8.5-90,z:.12})}both(s=>[0,1].forEach(k=>p.stone('marquise',0,...at(s>0?-1-k*9:181+k*9,1.36-k*.02),.14,{rot:s>0?-91-k*9:91+k*9})))}},
{id:'baroque',n:'زێڕی کۆشک',metal:'gold',stone:'diamond',make(b,p){base(p,'pave');const f=b.part(b.root,-.05);around(12,(d,i)=>{const c=i%3===0,L=c?.36:.2;both(s=>{f.scroll(...at(d+s*11,1.4),.23,s,d-s*80,.036);f.scroll(...at(d+s*14.5,1.62),.13,-s,d+s*100,.024)});for(let k=-3;k<=3;k++){const a=d+k*(c?17:20);const[x,y]=at(d,1.28);f.leaf(x+Math.cos(a*RAD)*L,y+Math.sin(a*RAD)*L,.05-.012*Math.abs(k),L*(1.08-.1*Math.abs(k)),a-90,'plume')}});f.done();
  around(4,d=>crest(p,'oval',...at(d,1.36),d===90?.2:.15,{rot:d-90,n:22,ps:.03,z:.22}));around(8,(d,i)=>p.stone('round',0,...at(d+30+(i%2?30:0)*0,1.34),.075,{z:.16,claws:4}),0)}},
{id:'braid',n:'پەتی گەوهەر',metal:'white',stone:'mint',make(b,top){base(top,'none');const p=b.part();b.late=()=>p.done();spin(b,p.g,8,1);[0,Math.PI].forEach((o,k)=>{const rows=[-.085,0,.085];rows.forEach(w=>{for(let i=0;i<96;i++){const a=(i+(w?.5:0))/96*TAU,s=Math.sin(a*8+o),r=1.36+.24*s+w*1.05;p.stone('pave',k?0:1,r*Math.cos(a),r*Math.sin(a),.046,{z:.03+.13*Math.cos(a*8+o),rot:i*29,rim:true,glint:!w&&i%16===3})}});[-.15,.15].forEach(w=>p.wire(Array.from({length:193},(_,i)=>{const a=i/192*TAU,s=Math.sin(a*8+o),r=1.36+.24*s+w;return[r*Math.cos(a),r*Math.sin(a),.02+.13*Math.cos(a*8+o)]}),.022,.022,500))});around(16,d=>p.stone('round',d%45?0:1,...at(d,1.36),.085,{z:.2,claws:6,glint:1}),90)}},
{id:'pomegranate',n:'هەناری کوردی',metal:'gold',stone:'garnet',make(b,p){base(p,'slant');const lv=b.part(b.root,-.15);around(34,(d,i)=>{lv.leaf(...at(d,1.38+.06*(i%2)),0,.24,d-90+(i%2?26:-26));if(i%2)lv.stone('marquise',0,...at(d,1.35),.12,{z:.12,rot:d-90})});lv.done();
  const pom=(x,y,s,r)=>{const f=b.part(b.root,.05);f.g.position.set(x,y,.05);f.g.rotation.z=r*RAD;f.g.scale.setScalar(s);const m=f.mesh(new THREE.SphereGeometry(1,40,28));m.scale.set(1,.96,.6);for(let i=0;i<7;i++){const a=90+(i-3)*13;f.leaf(Math.cos(a*RAD)*.3*Math.sign(1),1.12+.1*Math.sin(a*RAD),.04-.02*Math.abs(i-3),.34,a-90,'plume')}
    const inside=(x,y)=>Math.hypot(x/.66,(y+.02)/.74)<.88,q=.235;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const X=i*q+(j&1?q/2:0),Y=j*q*.866-.02;if(inside(X,Y))f.stone('round',1,X,Y,.125,{z:.6*Math.sqrt(Math.max(0,1-X*X-Y*Y))+.02,rot:i*20,rim:false,glint:!i&&!j})}
    b.moves.push(u=>{f.g.scale.setScalar(s*(.96+.14*beat(u*4+r/720)))});
    f.wire(Array.from({length:41},(_,i)=>{const a=i/40*TAU,X=.7*Math.cos(a),Y=.78*Math.sin(a)-.02;return[X,Y,.6*Math.sqrt(Math.max(0,1-X*X-Y*Y))+.03]}),.055,.055,120);f.done()};
  pom(0,1.52,.44,0);both(s=>{pom(...at(90+s*47,1.5),.33,s*47);pom(...at(90+s*92,1.48),.29,s*92);pom(...at(90+s*135,1.48),.29,s*135)});pom(0,-1.5,.33,180)}},
{id:'wheat',n:'گوڵەگەنم',metal:'gold',stone:'peridot',make(b,p){base(p,'baguette');const f=b.part(b.root,-.08);both(s=>{[[1.36,-76,54,0],[1.62,-62,30,.6]].forEach(([r,d0,d1,o],k)=>{const n=k?10:14;f.wire(Array.from({length:30},(_,i)=>{const d=d0+(d1-d0)*i/29;return[...at(s>0?d:180-d,r),0]}),.02,.012);for(let i=0;i<n;i++){const d=d0+(d1-d0)*i/(n-1),a=s>0?d:180-d;both(j=>{const[x,y]=at(a,r+j*.068),q=a-90+s*(90-j*26);f.wire([[x,y,.02],[...at(a+s*13,r+j*(.068+.15)),.02]],.009,.003,12);f.leaf(x,y,0,.15,q);f.stone('marquise',j>0?1:0,x,y,.112,{z:.07,rot:q,glint:i%4===0&&j>0})})}})});f.done();
  crest(p,'oval',0,1.56,.27,{n:32,two:1});for(let i=-3;i<=3;i++)if(i)p.leaf(i*.13,1.32+.05*Math.abs(i),.02,.26,-i*24,'plume');const w=b.part();w.g.position.set(0,-1.42,.12);both(s=>{w.scroll(s*.17,0,.17,s,90,.034);w.wire([[0,0],[s*.12,-.2],[s*.26,-.34]],.034,.012)});w.stone('round',1,0,0,.11,{z:.12,claws:6}).halo('round',0,0,.11,0,16,.026,.09);w.done()}},
{id:'north',n:'ئەستێرەی باکوور',metal:'white',stone:'sapphire',second:'aqua',fx:'orbit',make(b,p){base(p,'square');const f=b.part(b.root,-.1),g=b.part(b.root,-.2);around(8,(d,i)=>{const L=i%2?.4:.5;f.stone('kite',1,...at(d,1.2+L*.56),L,{z:.06,rot:d-90});f.halo('kite',...at(d,1.2+L*.56),L,d-90,Math.round(L*62),.028,.02);both(s=>{f.stone('kite',0,...at(d+s*13,1.33),.2,{z:.03,rot:d+s*13-90});});g.leaf(...at(d+22.5,1.42),0,.36,d+22.5-90,'plume')});f.done();g.done();b.moves.push(u=>{f.g.scale.setScalar(1+.045*wave(u*3));g.g.rotation.z=u*TAU*2/8});crest(p,'round',0,1.2,.15,{n:20,ps:.03,z:.26})}},
{id:'chain',n:'زنجیری زێڕ',metal:'gold',stone:'onyx',make(b,p){base(p,'square');const G=new THREE.TorusGeometry(.17,.056,16,40);G.scale(1.35,.92,1);const c=b.part();around(22,(d,i)=>{const m=c.mesh(G,0);m.position.set(...at(d,1.45),-.02);b.moves.push(u=>{m.rotation.set(0,0,(d+90+14)*RAD);m.rotateX(.62+.6*Math.sin(u*TAU*2+i*Math.PI))})});around(22,(d,i)=>c.stone('round',i%2,...at(d,1.45),.07,{z:.12,claws:4}));c.done();spin(b,c.g,22,6);
  crest(p,'hex',0,1.52,.33,{n:32,two:1,ps:.04,z:.3});crest(p,'hex',0,-1.5,.22,{n:24,ps:.034,z:.24});both(s=>crest(p,'hex',s*1.48,0,.17,{n:20,ps:.03,z:.24}))}}
];

/* ---------- sculpting: soft-blended solids become one smooth metal surface that stones can be set into ---------- */
const el=(x,y,z,a,b,c)=>{const k=Math.hypot(x/a,y/b,z/c),m=Math.hypot(x/a/a,y/b/b,z/c/c);return m<1e-6?-Math.min(a,b,c):k*(k-1)/m};
const cap=(x,y,z,a,b,r,q=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],t=Math.min(1,Math.max(0,((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])));return Math.hypot(x-a[0]-d[0]*t,y-a[1]-d[1]*t,z-a[2]-d[2]*t)-(r+(q-r)*t)};
const sm=(k,...v)=>v.reduce((a,b)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}), carve=(k,a,b)=>-sm(k,-a,b);
const grad=(f,x,y,z,e=.012)=>new THREE.Vector3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize();
function sculpt(f,lo,hi,h=.034){const[X,Y,Z]=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),I=(i,j,k)=>i+X*(j+Y*k),v=new Float32Array(X*Y*Z),id=new Int32Array(X*Y*Z).fill(-1),pos=[],nor=[],ix=[];
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[I(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const E=[];for(let a=0;a<8;a++)for(let b=0;b<3;b++)if(!(a>>b&1))E.push([a,a|1<<b]);
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let n=0,x=0,y=0,z=0;for(const[a,b]of E){const p=v[I(i+(a&1),j+(a>>1&1),k+(a>>2))],q=v[I(i+(b&1),j+(b>>1&1),k+(b>>2))];if((p<0)===(q<0))continue;const t=p/(p-q);n++;x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t}
    if(!n)continue;const P=[lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h],N=grad(f,...P);id[I(i,j,k)]=pos.length/3;pos.push(...P);nor.push(N.x,N.y,N.z)}
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=v[I(i,j,k)]<0,q=(a,b,c,d)=>ix.push(id[a],id[b],id[c],id[a],id[c],id[d]);
    if(s!==v[I(i+1,j,k)]<0)q(I(i,j,k),I(i,j-1,k),I(i,j-1,k-1),I(i,j,k-1));if(s!==v[I(i,j+1,k)]<0)q(I(i,j,k),I(i-1,j,k),I(i-1,j,k-1),I(i,j,k-1));if(s!==v[I(i,j,k+1)]<0)q(I(i,j,k),I(i-1,j,k),I(i-1,j-1,k),I(i,j-1,k))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(ix);return g}
/* the point of a sculpture seen from the front at x,y, or null */
function hit(f,x,y,top=2){let z=top;for(let i=0;i<70&&z>-.6;i++){const d=f(x,y,z);if(d<.004)return[[x,y,z],grad(f,x,y,z)];z-=Math.max(d*.75,.006)}return null}
function pave(p,f,[x0,x1,y0,y1],q,pick,top){let j=0;for(let y=y0;y<=y1;y+=q*.88,j++){const n=Math.ceil(Math.max(x1,-x0)/q);for(let i=-n;i<=n;i++){const x=(i+(j&1?.5:0))*q;if(x<x0||x>x1)continue;const m=pick(x,y);if(m==null)continue;const h=hit(f,x,y,top);if(!h||h[1].z<.32)continue;p.set('pave',m,h[0],h[1].toArray(),[0,1,0],q*.45)}}}
const inlay=(p,f,cut,m,x,y,s,rot,o={})=>{const h=hit(f,x,y)||[[x,y,.2]];p.stone(cut,m,x,y,s,{z:h[0][2]+(o.up??.02),rot,glint:1,...o})};
/* a living body: a tube covered in rows of stones, like scales */
function skin(p,pts,rf,o={}){const c=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(v[0],v[1],v[2]??.03)));c.arcLengthDivisions=900;const L=c.getLength(),q=o.n||2;p.wire(pts,rf,0,320);let s=.02,row=0;
  while(s<L-.02){const u=s/L,r=rf(u),C=c.getPointAt(u),D=c.getTangentAt(u),N=new THREE.Vector3(D.y,-D.x,0).normalize();if(r>.03)for(let k=-q;k<=q;k++){const a=(k+(row&1?.5:0))*1.15/q;if(Math.abs(a)>1.3)continue;const n=N.clone().multiplyScalar(Math.sin(a)).add(new THREE.Vector3(0,0,Math.cos(a))),P=C.clone().addScaledVector(n,r*.98);p.set(o.cut||'pave',(o.pick||(()=>1))(k,row,u),P.toArray(),n.toArray(),D.toArray(),r*(o.s||.27)*2/q)}
    s+=Math.max(.02,r*(o.gap||.5)*2/q);row++}return c}
const arcp=(a0,a1,r,n=40,z=.03)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[...at(a0+(a1-a0)*t,r.call?r(t):r),z.call?z(t):z]});
const plumes=(w,n,a0,a1,L0,L1,z,cut,m,lx=0,ly=0,e=.75)=>{for(let i=0;i<n;i++){const u=i/(n-1),L=L0+(L1-L0)*Math.pow(u,e),a=a0+(a1-a0)*u;w.stone(cut,m,lx*u+Math.cos(a*RAD)*L,ly*u+Math.sin(a*RAD)*L,L,{z:z+i*.005,rot:a-90,glint:i%3===0})}};
const NOIR=metalMat([.05,.045,.06]),breathe=(b,g,s,k=.03,n=2,ph=0)=>b.moves.push(u=>g.scale.setScalar(s*(1+k*Math.sin(u*TAU*n+ph))));
/* fur that flows from the head down both sides of the ring */
const fur=(b,cuts,o)=>{[0,1,2].forEach(k=>{const f=b.part(b.root,-.24+k*.11);both(s=>{for(let i=0;i<o.n;i++){const t=i/(o.n-1),d=90-s*(o.from+(o.to-o.from)*t+k*3),L=(o.L0+(o.L1-o.L0)*t)*(1-.24*k)*(.88+.24*rnd(i+k*20)),q=d-s*(o.lean||48),[x,y]=at(d,1.2-k*.02);const X=x+Math.cos(q*RAD)*L,Y=y+Math.sin(q*RAD)*L;f.leaf(X,Y,-.02,L*1.12,q-90,'plume');f.stone(cuts[k],o.m[k],X,Y,L*.9,{z:.03+.01*(i%2),rot:q-90,glint:i%4===k})}});f.done();breathe(b,f.g,1,.022,3,k*1.7)})};
const headOf=(b,x,y,z,s)=>{const h=b.part();h.g.position.set(x,y,z);breathe(b,h.g,s);return h};

const RETIRED=[]; // first version of the animals, no longer shown
RETIRED.push(
{id:'snake',n:'ماری زمرد',metal:'gold',stone:'emerald',animal:1,make(b,p){base(p,'pave',0);const T1=1.52,rr=t=>1.37+.31*t*T1-(t>.93?(t-.93)*3.2:0),P=Array.from({length:91},(_,i)=>{const t=i/90;return[...at(-78+t*360*T1,rr(t)),.03+.34*Math.max(0,(t-.86)/.14)]});
  const s=b.part();skin(s,P,u=>.158*Math.pow(Math.min(1,u*3.2+.03),.7)*(1-.32*Math.max(0,(u-.9)/.1)),{n:2,s:.3,gap:.46,pick:(k,r)=>Math.abs(k+(r&1?.5:0))<1&&r%8<3?0:1});s.done();
  const e=P[90],q=P[88],h=headOf(b,e[0],e[1],.46,.62);h.g.rotation.z=Math.atan2(e[1]-q[1],e[0]-q[0])-Math.PI/2;
  const f=(x,y,z)=>{x=Math.abs(x);return sm(.14,el(x,y-.1,z,.4,.52,.25),el(x-.27,y+.1,z+.02,.27,.33,.2),el(x,y-.6,z,.27,.42,.17),cap(x,y,z,[.24,.2,.19],[.2,.62,.13],.075,.05),cap(x,y,z,[0,-.7,-.12],[0,0,0],.2,.26))};
  h.mesh(sculpt(f,[-.7,-1,-.5],[.7,1.15,.5],.03));pave(h,f,[-.6,.6,-.62,.98],.088,(x,y)=>{const a=Math.abs(x);if(Math.hypot((a-.27)/.15,(y-.4)/.19)<1)return null;return a<.05||Math.abs(a-(.34-.3*Math.abs(y+.05)))<.045?0:1});
  both(k=>{const H=hit(f,k*.27,.4);h.set('pear',2,[k*.29,.4,H[0][2]+.03],[k*.5,.1,.85],[-k*.25,1,0],.125);h.bead(k*.09,.9,.13,.02)});h.stone('kite',0,0,.16,.2,{z:.3,claws:4});h.done();
  const t=b.part(h.g,.02);both(k=>t.wire([[0,.9,0],[0,1.2,.02],[k*.03,1.3,.03],[k*.13,1.46,.02]],.024,.006,20));t.done();b.moves.push(u=>t.g.scale.y=.86+.15*Math.pow(Math.max(0,Math.sin(u*TAU*4)),.5))},second:'fire'},
{id:'dragon',n:'ئەژدیهای یاقووت',metal:'gold',stone:'ruby',second:'amber',fx:'rise',animal:1,make(b,p){base(p,'square');
  both(s=>{const f=b.part(b.root,.02),P=arcp(90-s*22,90-s*186,t=>1.37+.05*Math.sin(t*16),60,t=>.06+.05*Math.sin(t*16));skin(f,P,u=>.15*Math.pow(Math.max(0,1-u),.55)+.02,{n:3,pick:(k,r)=>k===0&&r%2?0:1});for(let i=0;i<15;i++){const d=90-s*(38+i*9.4);f.stone('kite',i%2?2:1,...at(d,1.62-.012*i),.17-.005*i,{z:.02,rot:d-90-s*24,glint:i%4===0})}f.done()});
  flap(b,[-1,1].map(s=>wing(b,s,1.02,.5,-.16,w=>{const A=[74,48,22,-6,-34],Q=[1.45,1.24,1.06,.95,.8];A.forEach((a,i)=>{const L=Q[i];w.wire([[0,0,.05],[Math.cos((a+8)*RAD)*L*.5,Math.sin((a+8)*RAD)*L*.5,.1],[Math.cos(a*RAD)*L,Math.sin(a*RAD)*L,.02]],.07,.008,40);if(i<4){const m=(a+A[i+1])/2,l=(L+Q[i+1])/2;[[.7,.33,1],[.5,.3,1],[.3,.24,2]].forEach(([r,z,c],j)=>{w.leaf(Math.cos(m*RAD)*l*r,Math.sin(m*RAD)*l*r,-.05,z*l*1.15,m-90,'marquise');w.stone('marquise',c,Math.cos(m*RAD)*l*r,Math.sin(m*RAD)*l*r,z*l,{z:.02+.05*j,rot:m-90,glint:!j})})}});w.stone('round',2,0,0,.13,{z:.16,claws:6})})),.05,.22);
  const h=headOf(b,0,1.36,.36,.68),f=(X,y,z)=>{const x=Math.abs(X);let d=sm(.16,el(x,y-.2,z,.46,.42,.42),cap(x,y,z,[0,.15,.32],[0,-.46,.86],.3,.2),cap(x,y,z,[.07,.34,.5],[.52,.62,.12],.12,.05),cap(x,y,z,[.36,.02,.14],[.86,.2,-.14],.17,.015),cap(x,y,z,[.33,-.18,.2],[.74,-.28,-.05],.13,.012),el(x-.14,y+.48,z-.98,.13,.11,.12),cap(x,y,z,[0,-.4,.2],[0,-.78,.62],.24,.13));
    d=carve(.05,d,el(x-.3,y-.22,z-.55,.17,.09,.16));d=carve(.03,d,el(x-.15,y+.5,z-1.11,.05,.035,.08));return carve(.03,d,cap(x,y,z,[0,-.64,.98],[.32,-.36,.55],.035))};
  h.mesh(sculpt(f,[-1,-1,-.5],[1,.95,1.25]));pave(h,f,[-.8,.8,-.6,.62],.085,(x,y)=>{const a=Math.abs(x);if(Math.hypot((a-.3)/.23,(y-.21)/.15)<1||y<-.36&&a<.32||a<.06)return null;return y>.36&&a<.4?2:1});
  both(s=>{inlay(h,f,'marquise',2,s*.3,.22,.17,90+s*24,{up:.05});h.wire([[s*.22,.46,.1],[s*.5,.74,.14],[s*.62,1.05,.06],[s*.98,1.3,0]],.14,.01,50);for(let i=0;i<6;i++)h.stone('round',i%2?1:0,...[[.3,.53],[.42,.65],[.52,.78],[.58,.93],[.66,1.07],[.79,1.19]].map(q=>[s*q[0],q[1]])[i],.075-.007*i,{z:.25-.025*i});h.stone('kite',0,s*.2,-.66,.14,{z:.92,rot:180});h.wire([[s*.2,-.42,1],[s*.5,-.5,.9],[s*.75,-.28,.7],[s*1.05,-.36,.5]],.028,.006,30)});
  [[.62,.24],[.4,.17],[.16,.13],[-.06,.11]].forEach(([y,s],i)=>inlay(h,f,'kite',i%2?0:1,0,y,s,0,{up:.03}));h.done();crest(p,'pear',0,-1.42,.2,{rot:180,n:24,ps:.03,z:.3})}},
{id:'lion',n:'شێری زێڕین',metal:'gold',stone:'yellow',second:'amber',fx:'rise',animal:1,make(b,p){base(p,'round',0);fur(b,['plume','plume','marquise'],{n:13,from:34,to:172,L0:.44,L1:.24,m:[2,1,0]});
  [[25,.5,.29,2,'plume'],[23,.47,.25,1,'plume'],[21,.43,.19,0,'plume'],[19,.41,.14,1,'marquise']].forEach(([n,r,L,m,c],k)=>{const f=b.part(b.root,-.1+k*.09);f.g.position.set(0,1.36,-.1+k*.09);for(let i=0;i<n;i++){const d=-42+264*i/(n-1),l=L*(.9+.2*rnd(i+k*30));f.leaf(...at(d,r+l*.55),-.02,l*1.1,d-90,'plume');f.stone(c,m,...at(d,r+l*.5),l*.9,{z:.02+.012*(i%2),rot:d-90+(i%2?7:-7),glint:i%4===k})}f.done();breathe(b,f.g,1,.035,3,k*1.3)});
  const h=headOf(b,0,1.33,.34,.68),f=(X,y,z)=>{const x=Math.abs(X);let d=sm(.14,el(x,y-.24,z,.62,.58,.48),cap(x,y,z,[.13,.4,.45],[.46,.42,.3],.13,.09),cap(x,y,z,[0,.36,.42],[0,-.06,.74],.17,.19),el(x-.18,y+.27,z-.62,.25,.2,.25),el(x-.42,y+.08,z-.26,.3,.34,.3),el(x,y+.56,z-.46,.2,.15,.2));
    d=sm(.06,d,carve(.05,el(x-.56,y-.78,z,.2,.21,.12),el(x-.55,y-.77,z-.14,.11,.12,.1)));d=carve(.05,d,el(x-.3,y-.2,z-.58,.17,.1,.15));d=carve(.03,d,cap(x,y,z,[0,-.34,.92],[.3,-.46,.72],.03));return carve(.02,d,cap(x,y,z,[0,-.12,.98],[0,-.34,.92],.02))};
  h.mesh(sculpt(f,[-.9,-.85,-.5],[.9,1.1,1]));h.mesh(sculpt((x,y,z)=>sm(.08,el(Math.abs(x)-.09,y+.07,z-.88,.12,.08,.09),el(x,y+.15,z-.9,.07,.09,.07)),[-.3,-.3,.7],[.3,.1,1.05],.02),0,NOIR);
  pave(h,f,[-.85,.85,-.7,.95],.088,(x,y)=>{const a=Math.abs(x);if(Math.hypot((a-.3)/.25,(y-.19)/.16)<1||a<.24&&y<.02&&y>-.2||y<-.27&&y>-.5&&a<.42||a<.05&&y<0)return null;return y>.38&&a<.14||y<-.05&&a<.42?0:1});
  both(s=>{inlay(h,f,'marquise',2,s*.3,.2,.16,90+s*16,{up:.05});for(let i=0;i<3;i++)h.bead(s*(.2+.08*i),-.26-.05*(i%2),.87-.05*i,.022)});inlay(h,f,'kite',1,0,.52,.2,0,{up:.04});h.done();crest(p,'emerald',0,-1.48,.2,{n:28,ps:.03,two:1,z:.3})}},
{id:'butterflies',n:'پەپوولەکان',metal:'white',stone:'sky',second:'lilac',fx:'rise',animal:1,make(b,p){base(p,'round',0);const v=b.part(b.root,-.12);both(o=>v.wire(arcp(0,360,t=>1.36+.06*Math.sin(t*TAU*7+(o>0?Math.PI:0)),120),.02,.02,300));around(42,(d,i)=>{v.leaf(...at(d,1.42+.12*(i%2)),-.02,.19,d-90+(i%2?34:-34));v.stone('marquise',i%3?0:2,...at(d,1.42+.12*(i%2)),.15,{z:.03,rot:d-90+(i%2?34:-34),glint:i%6===0})});v.done();
  [[90,1.5,.56,0],[39,1.62,.46,-16],[141,1.62,.46,16],[-6,1.6,.4,-30],[186,1.6,.4,30],[-50,1.6,.46,-150],[230,1.6,.46,150],[-90,1.55,.38,180]].forEach(([d,r,S,rot],j)=>{const g=b.part(b.root,.16),m=j%3===1?2:1;g.g.position.set(...at(d,r),.16);g.g.rotation.z=rot*RAD;
    const W=[-1,1].map(s=>{const w=b.part(g.g);w.g.scale.x=s;[[50,.5,.62,m],[18,.36,.5,m],[-22,.34,.44,0],[-54,.33,.5,m]].forEach(([a,q,R,c],i)=>{w.stone('pear',c,Math.cos(a*RAD)*R*S*1.05,Math.sin(a*RAD)*R*S*1.05,q*S*.92,{rot:a+90,z:.02*i,glint:i===0});w.stone('round',c?0:m,Math.cos(a*RAD)*(R+q)*S*1.08,Math.sin(a*RAD)*(R+q)*S*1.08,.1*S,{z:.06})});w.done();return w.g});
    b.moves.push(u=>W.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.36+.36*Math.sin(u*TAU*(4+j%3)+j*1.4))));g.stone('marquise',0,0,0,.4*S,{z:.1});g.stone('round',m,0,.36*S,.11*S,{z:.14});both(s=>g.wire([[0,.4*S,.1],[s*.1*S,.66*S,.1],[s*.26*S,.8*S,.1]],.02*S+.004,.006,14));g.done()})}},
{id:'eagle',n:'هەڵۆی شاهانە',metal:'gold',stone:'sapphire',second:'amber',fx:'fall',animal:1,make(b,p){base(p,'oval');
  flap(b,[-1,1].map(s=>wing(b,s,.98,.42,-.1,w=>{plumes(w,13,-74,46,.3,.58,0,'plume',1,.05,.3);plumes(w,11,-66,54,.21,.41,.09,'plume',0,.05,.32);plumes(w,9,-56,62,.15,.27,.17,'plume',1,.05,.34);for(let i=0;i<9;i++)w.stone('round',i%2?2:0,.05*i/8,-.06+i*.07,.055,{z:.25,claws:4})})),.045,.2);
  const t=b.part(b.root,-.12);[[13,.42,1,0],[11,.31,0,.07],[9,.2,1,.14]].forEach(([n,L,m,z])=>{for(let i=0;i<n;i++){const a=-90+(i/(n-1)-.5)*104,l=L*(1-.16*Math.abs(i/(n-1)-.5));t.leaf(...at(a,1.14+l),z-.03,l*1.12,a-90,'plume');t.stone('plume',m,...at(a,1.14+l),l,{z,rot:a-90,glint:i%3===0})}});t.done();breathe(b,t.g,1,.025,2);
  const n=b.part(b.root,.06);[[17,.44,1],[15,.35,0],[13,.27,1]].forEach(([k,L,m],j)=>{for(let i=0;i<k;i++){const a=i*360/k+j*9;n.stone('plume',m,.02+Math.cos(a*RAD)*L*.95,1.36+Math.sin(a*RAD)*L*.7,L*.62,{z:.05*j,rot:a-90,glint:i%5===0})}});n.done();
  const h=headOf(b,.04,1.6,.34,.74),f=(x,y,z)=>carve(.04,sm(.13,el(x,y,z,.42,.37,.36),cap(x,y,z,[.08,-.12,0],[.16,-.72,-.05],.33,.46),cap(x,y,z,[-.4,.17,.27],[.08,.24,.32],.075)),el(x+.18,y-.04,z-.36,.12,.1,.08)),k=(x,y,z)=>carve(.02,sm(.07,cap(x,y,z,[-.3,-.02,0],[-.62,-.02,0],.23,.15),cap(x,y,z,[-.62,-.02,0],[-.84,-.18,0],.15,.08),cap(x,y,z,[-.84,-.18,0],[-.86,-.42,0],.08,.008),cap(x,y,z,[-.3,-.17,0],[-.62,-.22,0],.12,.05)),cap(x,y,z,[-.2,-.14,.22],[-.7,-.16,.14],.018));
  h.mesh(sculpt(f,[-.7,-1.25,-.6],[.75,.5,.6]));h.mesh(sculpt(k,[-1.05,-.6,-.35],[0,.35,.35],.024));pave(h,f,[-.5,.7,-1.1,.44],.085,(x,y)=>Math.hypot((x+.18)/.19,(y-.05)/.17)<1||Math.hypot(x+.42,y+.05)<.17?null:y<-.42?1:0);inlay(h,f,'round',2,-.18,.05,.105,0,{up:.06,claws:6});h.done()}},
{id:'phoenix',n:'سیمورغی ئاگرین',metal:'rose',stone:'fire',second:'yellow',fx:'rise',animal:1,make(b,p){base(p,'slant');
  flap(b,[-1,1].map(s=>wing(b,s,.96,.12,-.12,w=>{plumes(w,12,8,112,.34,.74,0,'plume',1,-.08,.3);plumes(w,10,14,112,.24,.52,.09,'plume',2,-.08,.32);plumes(w,8,20,112,.16,.33,.17,'plume',1,-.08,.34);plumes(w,7,24,110,.1,.19,.24,'marquise',0,-.08,.36)})),.05,.22,0,0);
  both(s=>[[1.36,78,.13,1],[1.62,58,.16,2],[1.88,36,.17,1]].forEach(([r,a,e,m],k)=>{const f=b.part(b.root,.05-.06*k),P=arcp(-90+s*4,-90+s*a,t=>1.2+(r-1.2)*Math.pow(t,.6),30);f.wire(P,.034,.014);for(let i=3;i<30;i+=2){const[x,y]=P[i],q=Math.atan2(P[i+1][1]-y,P[i+1][0]-x)/RAD;both(j=>f.stone('plume',i%4===1?2:1,x+Math.cos((q+j*52)*RAD)*.1,y+Math.sin((q+j*52)*RAD)*.1,.13,{z:.04,rot:q+j*38-90,glint:i%8===1}))}const c=P[30],v=-90+s*a+s*90;f.leaf(c[0],c[1],-.03,e*2,v-90);f.stone('pear',m,c[0],c[1],e,{z:.06,rot:v+90,claws:5}).halo('pear',c[0],c[1],e,v+90,20,.026,.05);f.done();breathe(b,f.g,1,.03,2,k)}));
  const n=b.part();skin(n,[[0,1.05,.1],[.17,1.3,.2],[.12,1.55,.26],[-.02,1.74,.3]],u=>.2-.1*u,{n:3,pick:(k,r)=>r%3?1:2});n.done();
  const h=headOf(b,-.04,1.82,.34,.5),f=(x,y,z)=>sm(.1,el(x,y,z,.34,.29,.29),cap(x,y,z,[.05,0,0],[.12,-.4,0],.22,.2)),k=(x,y,z)=>sm(.05,cap(x,y,z,[-.22,0,0],[-.52,-.05,0],.15,.08),cap(x,y,z,[-.52,-.05,0],[-.66,-.26,0],.08,.008));h.mesh(sculpt(f,[-.5,-.75,-.45],[.55,.45,.45],.03));h.mesh(sculpt(k,[-.8,-.4,-.25],[0,.25,.25],.022));
  pave(h,f,[-.4,.5,-.55,.34],.09,(x,y)=>Math.hypot(x+.1,y-.05)<.14||x<-.24?null:1);inlay(h,f,'round',0,-.1,.05,.085,0,{up:.05,claws:4});[[62,.62],[40,.7],[16,.62]].forEach(([a,L],i)=>{h.wire([[.1,.2,0],[Math.cos(a*RAD)*L*.6,.12+Math.sin(a*RAD)*L*.7,0],[Math.cos(a*RAD)*L*1.25,.1+Math.sin(a*RAD)*L,0]],.03,.014,20);h.stone('pear',i%2?2:1,Math.cos(a*RAD)*L*1.4,.1+Math.sin(a*RAD)*L*1.12,.15,{rot:a+90,z:.02})});h.done()}},
{id:'wolf',n:'گورگی سەهۆڵ',metal:'white',stone:'sky',second:'amber',fx:'fall',animal:1,make(b,p){base(p,'baguette');fur(b,['kite','kite','plume'],{n:12,from:32,to:174,L0:.46,L1:.26,lean:36,m:[1,0,1]});
  [[23,.5,.33,1],[21,.45,.28,0],[19,.38,.24,1]].forEach(([n,r,L,m],k)=>{const f=b.part(b.root,0);f.g.position.set(0,1.32,-.08+k*.1);for(let i=0;i<n;i++){const d=-60+300*i/(n-1),l=L*(.85+.3*rnd(i+k*30));f.leaf(...at(d,r+l*.4),-.02,l*1.1,d-90,'plume');f.stone('plume',m,...at(d,r+l*.4),l*.92,{z:.02+.012*(i%2),rot:d-90+(d>90?10:-10),glint:i%4===k})}f.done();breathe(b,f.g,1,.03,3,k*1.3)});
  const h=headOf(b,0,1.32,.38,.74),f=(X,y,z)=>{const x=Math.abs(X);let d=sm(.13,el(x,y-.24,z,.5,.44,.42),el(x-.3,y+.02,z-.1,.26,.34,.26),cap(x,y,z,[0,.16,.36],[0,-.36,.92],.23,.15),cap(x,y,z,[.1,.36,.4],[.42,.52,.2],.1,.06),cap(x,y,z,[0,-.34,.36],[0,-.56,.74],.18,.1));
    d=sm(.08,d,carve(.05,cap(x,y,z,[.36,.58,0],[.5,1.12,-.04],.21,.025),cap(x,y,z,[.36,.58,.17],[.48,.98,.09],.12,.012)));d=carve(.04,d,el(x-.26,y-.22,z-.5,.16,.08,.14));return carve(.025,d,cap(x,y,z,[0,-.52,.98],[.26,-.3,.6],.026))};
  h.mesh(sculpt(f,[-.9,-.85,-.5],[.9,1.3,1.15]));h.mesh(sculpt((x,y,z)=>el(x,y+.3,z-1.04,.11,.08,.08),[-.2,-.45,.9],[.2,-.15,1.2],.02),0,NOIR);
  pave(h,f,[-.75,.75,-.6,.92],.085,(x,y)=>{const a=Math.abs(x);if(Math.hypot((a-.26)/.22,(y-.22)/.13)<1||a<.14&&y<-.2||y<-.36&&a<.26||y>.6&&Math.abs(a-.43)<.13)return null;return a<.13&&y<.1||y<.1&&a>.16?0:1});
  both(s=>inlay(h,f,'marquise',2,s*.26,.22,.15,90+s*26,{up:.05}));inlay(h,f,'kite',1,0,.46,.22,0,{up:.04});h.done();crest(p,'kite',0,-1.4,.42,{rot:180,n:30,ps:.03,z:.3})}},
{id:'stag',n:'ئاسکی دارستان',metal:'rose',stone:'mint',second:'peridot',fx:'rise',animal:1,make(b,p){base(p,'square',2);const v=b.part(b.root,-.1);both(s=>{for(let i=0;i<15;i++){const d=90-s*(40+i*9.4),t=i%2?1:-1,q=d-90-s*(90-t*38),L=.27-.004*i;v.leaf(...at(d,1.42+t*.1),-.03,L*1.12,q);v.stone('marquise',i%2?1:2,...at(d,1.42+t*.1),L*.92,{z:.03+.02*(i%2),rot:q,glint:i%3===0});v.stone('round',0,...at(d+4,1.62),.05,{z:.06,claws:4})}});v.done();breathe(b,v.g,1,.02,3);
  const a=b.part(b.root,.06);both(s=>{const B=[[.14,1.62],[.42,1.86],[.86,1.92],[1.22,1.7],[1.5,1.36]].map(q=>[s*q[0],1.5+(q[1]-1.62)*.84,.06]);a.wire(B,.11,.03,60);[[.34,1.8,.26,2.22],[.64,1.92,.66,2.3],[.98,1.87,1.12,2.2],[1.24,1.68,1.56,1.94],[1.4,1.5,1.76,1.56]].forEach(([x,o,X,O],i)=>{const y=1.5+(o-1.62)*.84,Y=1.5+(O-1.62)*.84;a.wire([[s*x,y,.06],[s*(x+X)/2+s*.05,(y+Y)/2,.1],[s*X,Y,.06]],.07,.01,24);a.stone('pear',i%2?2:1,s*(X+.02),Y-.03,.13,{z:.12,rot:180-s*(i*17),claws:3})});for(let i=0;i<9;i++){const t=i/8,k=Math.min(3,Math.floor(t*4)),u=t*4-k;a.stone('round',i%2?0:1,B[k][0]+(B[k+1][0]-B[k][0])*u,B[k][1]+(B[k+1][1]-B[k][1])*u,.062-.003*i,{z:.14})}});a.done();
  const h=headOf(b,0,1.42,.36,.6),f=(X,y,z)=>{const x=Math.abs(X);let d=sm(.13,el(x,y-.16,z,.36,.46,.36),cap(x,y,z,[0,.05,.25],[0,-.56,.62],.25,.17),cap(x,y,z,[.14,.26,.28],[.34,.24,.12],.1,.06),el(x-.11,y+.6,z-.62,.13,.12,.14));d=sm(.07,d,carve(.05,cap(x,y,z,[.34,.38,-.02],[.92,.5,-.05],.12,.02),cap(x,y,z,[.4,.4,.1],[.8,.48,.02],.07,.01)));return carve(.04,d,el(x-.26,y-.14,z-.32,.12,.09,.12))};
  h.mesh(sculpt(f,[-1.05,-.95,-.5],[1.05,.8,.95]));h.mesh(sculpt((x,y,z)=>sm(.05,el(Math.abs(x)-.07,y+.56,z-.78,.08,.06,.06),el(x,y+.6,z-.78,.06,.07,.06)),[-.25,-.75,.62],[.25,-.4,.95],.02),0,NOIR);
  pave(h,f,[-.5,.5,-.5,.62],.08,(x,y)=>{const a=Math.abs(x);if(Math.hypot((a-.26)/.17,(y-.14)/.15)<1||y<-.42&&a<.2)return null;return a<.1?0:1});both(s=>inlay(h,f,'oval',2,s*.26,.14,.1,s*18,{up:.05}));inlay(h,f,'pear',0,0,.36,.15,0,{up:.05,claws:5});h.done();crest(p,'oval',0,-1.46,.2,{n:26,ps:.03,two:1,z:.28})}},
{id:'swan',n:'دوو قازی سپی',metal:'white',stone:'pink',second:'rosered',fx:'orbit',animal:1,make(b,p){base(p,'pearl',0);
  flap(b,[-1,1].map(s=>wing(b,s,1.0,-.55,-.1,w=>{plumes(w,12,-66,84,.26,.56,0,'plume',0,.12,.32);plumes(w,10,-58,88,.19,.4,.09,'plume',1,.12,.34);plumes(w,8,-46,92,.13,.27,.17,'plume',0,.12,.36);plumes(w,6,-30,92,.09,.17,.24,'marquise',1,.12,.38)})),.04,.18);
  both(s=>{const n=b.part(b.root,.1);skin(n,[[1.12,.1,0],[1.42,.45,.04],[1.4,.92,.08],[1.0,1.24,.12],[.72,1.55,.16],[.72,1.92,.18],[.42,2.1,.18],[.17,1.92,.18],[.13,1.72,.18]].map(q=>[s*q[0],q[1],q[2]]),u=>.17-.085*Math.min(1,u*1.3),{n:3,pick:(k,r)=>r%7===0?1:0});
    const f=(x,y,z)=>sm(.07,el(x,y,z,.15,.19,.14),cap(x,y,z,[0,.14,0],[0,.3,0],.09)),q=n.mesh(sculpt(f,[-.25,-.28,-.22],[.25,.42,.22],.018));q.position.set(s*.13,1.6,.3);const k=n.mesh(sculpt((x,y,z)=>cap(x,y,z,[0,0,0],[-.03,-.24,0],.075,.03),[-.2,-.35,-.15],[.2,.15,.15],.016),0,NOIR);k.scale.x=s;k.position.set(s*.12,1.45,.32);n.stone('round',2,s*.15,1.62,.045,{z:.46,glint:1});n.done();breathe(b,n.g,1,.012,2)});
  const c=b.part();c.g.position.set(0,1.33,.24);c.heart(0,0,.2,0,2,{z:.08});c.halo('heart',0,0,.2,0,26,.028,.05);c.done();b.moves.push(u=>c.g.scale.setScalar(1+.1*Math.pow(Math.abs(Math.sin(u*TAU*2)),6)));
  const w=b.part(b.root,-.05);for(let i=0;i<9;i++){const d=-90+(i-4)*11;w.stone('pear',i%2?1:0,...at(d,1.42+(i%2?0:.05)),.18,{rot:d-90,z:.06,claws:4})}w.done();crest(p,'heart',0,-1.42,.2,{n:24,ps:.028,z:.3})}},
{id:'scorpion',n:'دووپشکی ڕەش',metal:'black',stone:'peridot',second:'amber',fx:'rise',animal:1,make(b,p){base(p,'slant');const g=b.part(b.root,-.08);
  both(s=>[8,-14,-36,-58].forEach((a,i)=>{const d=s>0?a:180-a,q=(r,o)=>[...at(d+s*o,r)];g.wire([[...q(1.15,0),.02],[...q(1.55,13),.16],[...q(1.72,4),.1],[...q(2.0,-10),0]],.062,.01,40);g.stone('marquise',1,...q(1.38,7),.17,{z:.16,rot:d-90+s*24,claws:2,odd:0});g.stone('round',0,...q(1.6,11.5),.07,{z:.22,claws:4});g.stone('marquise',1,...q(1.78,1),.12,{z:.13,rot:d-90-s*38})}));g.done();
  both(s=>{const f=b.part(b.root,.08),D=o=>s>0?o:180-o;[[74,.11],[63,.12],[52,.135],[41,.15]].forEach(([o,r])=>{f.stone('oval',1,...at(D(o),1.42),r,{rot:D(o),z:.08,claws:4}).halo('oval',...at(D(o),1.42),r,D(o),18,.026,.04)});f.done();
    const c=b.part(b.root,.16);c.g.position.set(...at(D(33),1.52),.16);c.g.rotation.z=s>0?-.36:.36;c.g.scale.set(1.2*s,1.2,1.2);const m=c.mesh(sculpt((x,y,z)=>sm(.1,el(x,y-.18,z,.24,.32,.17),cap(x,y,z,[.12,.35,0],[.2,.72,0],.12,.05),cap(x,y,z,[.2,.72,0],[.02,.98,0],.05,.008)),[-.4,-.25,-.25],[.45,1.1,.25],.028));c.stone('pear',1,0,.17,.2,{z:.17,claws:5}).halo('pear',0,.17,.2,0,20,.026,.14);c.stone('marquise',0,.17,.58,.13,{z:.1,rot:-10});c.done();
    const t=b.part(c.g);t.g.position.set(-.14,.32,.02);t.mesh(sculpt((x,y,z)=>sm(.06,cap(x,y,z,[0,0,0],[-.1,.34,0],.1,.05),cap(x,y,z,[-.1,.34,0],[.04,.6,0],.05,.008)),[-.3,-.2,-.2],[.25,.7,.2],.025));t.stone('marquise',2,-.05,.2,.12,{z:.08,rot:14});t.done();b.moves.push(u=>t.g.rotation.z=.12+.3*Math.pow(.5+.5*Math.sin(u*TAU*3+(s>0?0:1.2)),2))});
  const h=b.part(b.root,.14);h.g.position.set(0,1.3,.14);const F=(X,y,z)=>{const x=Math.abs(X);return sm(.07,el(x,y,z,.46,.3,.2),cap(x,y,z,[.1,.2,.05],[.17,.44,.08],.075,.045),cap(x,y,z,[.17,.44,.08],[.05,.6,.1],.045,.01))};h.mesh(sculpt(F,[-.6,-.45,-.35],[.6,.7,.35],.024));pave(h,F,[-.44,.44,-.28,.26],.08,(x,y)=>Math.hypot(x/.16,(y-.12)/.09)<1?null:Math.abs(x)<.05?0:1);both(s=>{h.stone('round',2,s*.075,.12,.045,{z:.23,glint:1});h.stone('round',2,s*.34,.13,.032,{z:.14})});h.done();breathe(b,h.g,1,.04,3);
  const t=b.part(b.root,.2),P=arcp(-86,-184,u=>1.36+.34*Math.pow(u,.8),9,u=>.05+.12*u);t.wire(P,.06,.05,80);P.forEach(([x,y,z],i)=>{const n=P[Math.min(9,i+1)],m=P[Math.max(0,i-1)],a=Math.atan2(n[1]-m[1],n[0]-m[0])/RAD,r=.215-.009*i;t.stone('oval',i%2?1:1,x,y,r,{z:z+.08,rot:a,claws:6}).halo('oval',x,y,r,a,24,.03,z+.03);t.leaf(...at(Math.atan2(y,x)/RAD,Math.hypot(x,y)+r*1.05),z,.14,Math.atan2(y,x)/RAD-90)});const e=P[9];
  t.stone('pear',2,e[0]+.1,e[1]+.36,.2,{z:e[2]+.1,rot:-28,claws:5}).halo('pear',e[0]+.1,e[1]+.36,.2,-28,22,.028,e[2]+.06);t.wire([[e[0]+.18,e[1]+.52,e[2]+.08],[e[0]+.36,e[1]+.68,e[2]+.1],[e[0]+.6,e[1]+.6,e[2]+.1]],.06,.004,30);t.done();breathe(b,t.g,1,.02,2)}}
);

/* ---------- ten animals, built from stones cut to fit ---------- */
/* scales that glide along a body: every row moves on by `per` rows in one loop, so it never jumps */
function glide(b,pts,rf,o){const f=b.part(b.root,o.z||0),c=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));c.arcLengthDivisions=900;f.wire(pts,rf,0,320);f.done();const N=700,L=c.getLength(),q=o.q||3,C=[],D=[],row=[0];
  for(let i=0;i<=N;i++){C.push(c.getPointAt(i/N));D.push(c.getTangentAt(i/N));if(i)row.push(row[i-1]+L/N/Math.max(.024,rf(i/N)*(o.gap||.33)))}const total=row[N],inv=[];for(let j=0,i=0;j<=total*10;j++){while(i<N-1&&row[i+1]<j/10)i++;inv.push(i+(j/10-row[i])/(row[i+1]-row[i]))}
  const G={};for(let j=-o.per;j<total;j++)for(let k=-q;k<=q;k++){const a=(k+(j&1?.5:0))*1.15/q;if(Math.abs(a)<1.32)(G[o.pick(k+(j&1?.5:0),((j%o.per)+o.per)%o.per)]??=[]).push([j,a])}
  const I=Object.entries(G).map(([m,l])=>[l,f.cut(o.cut||'hex',m,l.map(()=>new THREE.Matrix4()))]),M=new THREE.Matrix4(),P=new THREE.Vector3(),T1=new THREE.Vector3(),n=new THREE.Vector3(),X=new THREE.Vector3(),Z0=new THREE.Vector3(0,0,1);
  b.moves.push(u=>I.forEach(([l,ms])=>{l.forEach(([j,a],i)=>{const J=(j+o.per*u)*10;if(J<0||J>=inv.length-1){M.makeScale(0,0,0)}else{const v=inv[Math.floor(J)]+(inv[Math.floor(J)+1]-inv[Math.floor(J)])*(J%1),e=Math.min(N-1,Math.floor(v)),w=v-e,r=rf(v/N),s=Math.max(1e-4,r*.21*3/q);P.lerpVectors(C[e],C[e+1],w);T1.lerpVectors(D[e],D[e+1],w).normalize();n.set(T1.y,-T1.x,0).normalize().multiplyScalar(Math.sin(a)).addScaledVector(Z0,Math.cos(a)).normalize();P.addScaledVector(n,r*.99);const Y=T1.addScaledVector(n,-T1.dot(n)).normalize();X.crossVectors(Y,n);M.makeBasis(X.multiplyScalar(s),Y.multiplyScalar(s),n.multiplyScalar(s)).setPosition(P)}ms.forEach(m=>m.setMatrixAt(i,M))});ms.forEach(m=>m.instanceMatrix.needsUpdate=true)}));return f}
/* the side view of a bird of prey, looking left */
function bird(b,h,c){const Q=(s,m,r=.018)=>h.plate(s.split(' ').map(q=>q.split(',').map(Number)),m,r);
  Q('-.45,.16,.2 -.8,.13,.16 -.83,-.13,.16 -.48,-.17,.24',c.beak);Q('-.8,.13,.16 -1,-.03,.1 -1.06,-.42,.02 -.83,-.13,.16',c.beak);Q('-.48,-.2,.2 -.8,-.17,.12 -.76,-.27,.1 -.46,-.34,.16',c.beak);
  Q('-.45,.16,.2 -.4,.36,.14 -.12,.52,.12 -.1,.24,.34',c.top);Q('-.12,.52,.12 .22,.54,.1 .2,.22,.32 -.1,.24,.34',c.top);Q('.22,.54,.1 .5,.34,.02 .5,.04,.08 .2,.22,.32',c.top);
  Q('-.48,-.17,.24 -.46,-.34,.16 -.14,-.42,.2 -.14,-.16,.36',c.side);Q('-.14,-.16,.36 .18,-.12,.34 .2,.22,.32 .02,.1,.38',c.side);Q('-.14,-.16,.36 -.14,-.42,.2 .16,-.46,.2 .18,-.12,.34',c.top);Q('.18,-.12,.34 .16,-.46,.2 .5,-.3,.06 .5,.04,.08',c.side);Q('.18,-.12,.34 .5,.04,.08 .2,.22,.32',c.side);
  Q('-.45,.16,.21 -.1,.24,.35 .02,.1,.39 -.14,-.16,.37 -.48,-.17,.25',null);h.stone('round',2,-.2,.05,.13,{z:.36,claws:6,glint:1});const k=h.mesh(sphere,0,NOIR);k.scale.set(.05,.05,.03);k.position.set(-.21,.05,.42);
  h.wire([[-.52,.12,.3],[-.3,.23,.42],[.06,.22,.42]],.05,.016,24);
  [[14,.36,.42],[12,.26,.34]].forEach(([n,L,r],j)=>{for(let i=0;i<n;i++){const a=-150+i*190/(n-1);h.leaf(.12+Math.cos(a*RAD)*r,-.02+Math.sin(a*RAD)*r*1.05,-.06-.05*j,L,a-90-10,'plume');h.stone('plume',c.ruff??(j?c.top:c.side),.12+Math.cos(a*RAD)*r*1.12,-.02+Math.sin(a*RAD)*r*1.15,L*.94,{z:-.02-.05*j,rot:a-100,glint:i%4===j})}})}
const WINGS=['r a b c d','a A B b','b B h c','B C h','h C D','h D E c','c E G d','r d G'],LOW=['r P i','i P Q','i Q S k','k S U W','r i k W'];
const WP=pts3('r .05 .08 0;A .25 .78 .02;B .62 1.04 .04;C 1.06 1.08 .02;D 1.17 .74 0;E 1.02 .36 .02;G .72 .1 .02;a .2 .44 .06;b .47 .66 .09;c .62 .47 .1;d .46 .24 .08;h .84 .76 .08'),
  LP=pts3('r .05 .02 0;P .68 -.02 .02;Q .88 -.32 .02;S .72 -.7 .02;U .44 -1.0 0;W .18 -.62 .02;i .42 -.24 .08;k .36 -.52 .07');
/* one butterfly: two wings that open and close round its body */
function flutter(b,x,y,S,rot,n,ph,ms){const g=b.part(b.root,.2);g.g.position.set(x,y,.2);g.g.rotation.z=rot*RAD;g.g.scale.setScalar(S);
  const W=[-1,1].map(s=>{const w=b.part(g.g);w.g.scale.x=s;WINGS.forEach((l,i)=>w.plate(l.split(' ').map(k=>WP[k]),i===0||i===5||i===6?ms[1]:ms[0],.02));LOW.forEach((l,i)=>w.plate(l.split(' ').map(k=>LP[k]),i===2||i===4?ms[1]:ms[0],.02));
    const edge=(P,l)=>l.forEach((k,i)=>{const p=P[k],q=P[l[i+1]];if(!q)return;const e=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/.105);for(let j=0;j<=e;j++)w.stone('pave',0,p[0]+(q[0]-p[0])*j/e,p[1]+(q[1]-p[1])*j/e,.05,{z:.05,rot:j*20})});edge(WP,['A','B','C','D','E','G']);edge(LP,['P','Q','S','U','W']);w.done();return w.g});
  b.moves.push(u=>W.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.1+.95*Math.pow(.5+.5*Math.sin(u*TAU*n+ph),1.6))));
  [[.3,.1],[.12,.11],[-.06,.1],[-.22,.085],[-.36,.07],[-.48,.055]].forEach(([Y,r],i)=>g.stone('round',i%2?0:1,0,Y,r,{z:.1,claws:4}));g.pearl(0,.46,.1,.09);both(s=>{g.wire([[0,.5,.1],[s*.12,.82,.12],[s*.34,1.08,.1]],.022,.012,20);g.stone('round',1,s*.36,1.1,.05,{z:.1})});g.done();return g}
const LION=pts3(`T 0 .95 .15;F 0 .55 .45;B 0 .2 .58;N 0 -.24 1.0;N3 0 -.46 .98;M 0 -.64 .88;C 0 -.94 .62;t 0.42 .84 .08;f .27 .5 .44;b .15 .2 .6;e1 .17 .08 .56;e2 .36 .24 .47;e3 .58 .22 .32;e4 .38 .05 .45;s .74 .52 .06;s2 .88 .08 -.06;n .2 -.24 .92;c .54 -.24 .5;c2 .8 -.4 .02;m .44 -.5 .72;m2 .32 -.72 .68;h .2 -.93 .52;j .56 -.84 .1;a1 .5 .8 .04;a2 .56 1.1 0;a3 .84 1.08 -.04;a4 .86 .74 -.04;a5 .68 .86 .1`),
 LIONF=[['T t f F',1],['F f b B',0],['t s e3 e2 f',1],['f e2 e1 b',0],['B b n N',1],['b e1 n',0],['e1 e4 c n',0],['e4 e3 s2 c',1],['s s2 e3',1],['c s2 c2',1],['n c m',0],['N3 n m m2 M',0],['M m2 h C',0],['c c2 j m',1],['m j h m2',1],['a1 a2 a5',1],['a2 a3 a5',1],['a3 a4 a5',1],['a1 a5 a4 s',0]];
const DRAG=pts3(`T 0 .74 .2;F 0 .42 .5;B 0 .12 .66;S 0 -.4 1.0;S2 0 -.64 1.12;S3 0 -.8 1.02;C 0 -1.02 .74;t .3 .7 .12;f .22 .38 .5;b .15 .1 .64;e1 .19 -.02 .6;e2 .42 .2 .44;e3 .64 .28 .24;e4 .46 .04 .4;s .6 .54 .06;s2 .82 .16 -.08;x1 1.16 .44 -.22;c .5 -.24 .48;c2 .74 -.24 .02;x2 1.08 -.12 -.18;n .17 -.38 .92;n2 .28 -.62 .98;n3 .2 -.82 .9;m .46 -.52 .64;m2 .34 -.86 .6;h .16 -1.04 .62;j .58 -.62 .12;x3 .86 -.74 -.1`),
 DRAGF=[['T t f F',1],['F f b B',2],['t s e3 e2 f',1],['f e2 e1 b',2],['B b n S',1],['b e1 n',2],['e1 e4 c n',1],['e4 e3 s2 c',1],['s s2 e3',2],['s x1 s2',1],['c s2 c2',2],['s2 x2 c2',1],['n c m n2',1],['S n n2 S2',2],['S2 n2 n3 S3',1],['n2 m m2 n3',2],['S3 n3 m2 h C',1],['c c2 j m',1],['c2 x3 j',2],['m j m2',1]];
const WOLF=pts3(`T 0 .64 .3;F 0 .36 .52;B 0 .1 .64;N 0 -.4 1.12;N2 0 -.54 1.1;M 0 -.66 .96;C 0 -.84 .7;f .24 .36 .5;b .13 .1 .63;e1 .16 .03 .6;e2 .36 .24 .46;e3 .56 .27 .3;e4 .38 .07 .44;a1 .2 .66 .2;a2 .5 1.24 .04;a3 .66 .56 .06;a4 .42 .66 .24;s .7 .3 .06;s2 1.02 -.12 -.2;c .44 -.18 .5;c2 .86 -.44 -.14;c3 .6 -.62 -.02;n .12 -.36 1.0;n2 .13 -.5 1.03;m .28 -.5 .74;m2 .2 -.72 .7;h .14 -.85 .6`),
 WOLFF=[['T a1 f F',1],['F f b B',0],['a1 a2 a4',1],['a4 a2 a3',0],['a1 a4 f',0],['a4 a3 e2 f',1],['a3 s e3 e2',0],['f e2 e1 b',1],['B b n N',0],['b e1 n',1],['e1 e4 c n',0],['e4 e3 s c',1],['s s2 c',0],['s2 c2 c',1],['c c2 c3',0],['c c3 m',1],['n c m n2',0],['N2 n2 m m2 M',0],['M m2 h C',1],['m c3 h m2',0]];
const DEER=pts3(`T 0 .72 .24;F 0 .4 .46;B 0 .08 .58;N 0 -.54 .92;N2 0 -.72 .88;C 0 -.92 .62;t .2 .7 .18;f .22 .4 .4;b .13 .08 .56;e1 .2 .05 .48;e2 .33 .24 .34;e3 .46 .16 .18;e4 .34 -.02 .34;s .42 .46 .08;c .34 -.28 .4;c2 .44 -.12 .02;n .13 -.5 .84;n2 .19 -.68 .74;m .22 -.86 .56;a1 .36 .52 .08;a2 .72 .8 -.06;a3 1.14 .58 -.16;a4 .74 .4 -.04;a5 .7 .6 .06`),
 DEERF=[['T t f F',1],['F f b B',0],['t s e3 e2 f',1],['f e2 e1 b',1],['B b n N',2],['b e1 n',1],['e1 e4 c n',1],['e4 e3 c2 c',1],['n c m n2',0],['N2 n2 m C',0],['a1 a2 a5',1],['a2 a3 a5',1],['a3 a4 a5',2],['a4 a1 a5',2]];
const COBRA=pts3(`T 0 .98 .34;F 0 .7 .62;N 0 .42 .88;L 0 .27 .84;C 0 .1 .64;t .27 .9 .3;b .2 .68 .57;e1 .18 .55 .68;e2 .35 .68 .46;e3 .43 .54 .34;e4 .29 .46 .56;n .13 .39 .85;s .46 .76 .22;c .46 .34 .34;m .22 .25 .74;j .32 .1 .4`),
 COBRAF=[['T t b F',1],['F b e1 n N',2],['t s e2 b',1],['s e3 e2',2],['e4 e3 c',1],['e1 e4 c m n',1],['N n m L',2],['L m j C',0],['m c j',1]];

DESIGNS.push(
{id:'snake',n:'کۆبرای شاهانە',metal:'black',stone:'lime',second:'yellow',to:['emerald',1],animal:1,make(b,p){base(p,'pave',0);const rr=t=>1.36+.3*Math.min(1,t*1.15),P=Array.from({length:101},(_,i)=>{const t=i/100;return[...at(92-t*560,rr(t)+(t>.95?(t-.95)*2.4:0)),.16-.24*Math.min(1,t*1.6)]});
  glide(b,P,u=>.2*Math.pow(1-u,.4)+.006,{per:8,pick:(k,j)=>Math.abs(k)+Math.abs(j-4)*.8<2.1?0:Math.abs(k)+Math.abs(j-4)*.8<2.9?'noir':1});
  const h=headOf(b,0,1.5,.4,.8),W=[[-1.0,.3],[-.84,.42],[-.68,.56],[-.52,.7],[-.36,.83],[-.2,.93],[-.04,.99],[.12,1.0],[.28,.95],[.43,.83],[.56,.62]],w=y=>.19+.05*(y+1);
  const H=b.part(h.g);W.forEach(([y,x],i)=>{if(!i)return;const[y0,x0]=W[i-1],a=w(y0),c=w(y),lift=.05*(i%2),K=[.36,.7],q=(e,X,k)=>e+(X-e)*k;H.plate([[-a,y0,.12],[a,y0,.12],[c,y,.17],[-c,y,.17]],2,.013);both(s=>{const A=[a,q(a,x0,K[0]),q(a,x0,K[1]),x0],B=[c,q(c,x,K[0]),q(c,x,K[1]),x],zz=[.14,.18,.12,-.04];for(let j=0;j<3;j++)H.plate([[s*A[j],y0-.05*j,zz[j]],[s*A[j+1],y0-.05*(j+1),zz[j+1]],[s*B[j+1],y-.05*(j+1),zz[j+1]],[s*B[j],y-.05*j,zz[j]]],(i+j)%3===0?'lime':(i+j)%3===1?1:'emerald',.013);H.stone('pave',0,s*(x+.03),y-.15,.055,{z:.0});H.stone('pave',0,s*((x+x0)/2+.03),(y+y0)/2-.15,.05,{z:.0})})});H.done();
  b.moves.push(u=>{H.g.scale.x=1+.1*Math.sin(u*TAU*2)});mask(h,COBRA,COBRAF);eye(b,h,COBRA,'e1 e2 e3 e4',{c:'fire',w:.018,h:.07});both(s=>h.stone('kite',0,s*.15,.1,.15,{z:.76,rot:180}));h.done();
  const t=b.part(h.g,.86);t.g.position.y=.24;both(k=>t.wire([[0,0,0],[0,-.2,.04],[k*.03,-.28,.05],[k*.12,-.42,.04]],.028,.008,20));t.done();b.moves.push(u=>t.g.scale.y=.1+Math.pow(Math.max(0,Math.sin(u*TAU*3)),.6))}},
{id:'dragon',n:'ئەژدیهای ئاگر',metal:'black',stone:'flame',second:'amber',to:['fire',2],animal:1,make(b,p){base(p,'square');
  flap(b,[-1,1].map(s=>wing(b,s,.82,.3,-.16,w=>{const A=[100,72,45,18,-10,-40],Q=[1.2,1.5,1.46,1.3,1.08,.8],pt=(i,f)=>[Math.cos(A[i]*RAD)*Q[i]*f,Math.sin(A[i]*RAD)*Q[i]*f,.03+.16*Math.sin(f*3)];
    A.forEach((a,i)=>{w.wire([[0,0,.05],pt(i,.5),pt(i,1.06)],.06,.012,40);w.stone('kite',0,...pt(i,1.0).slice(0,2),.14,{z:.08,rot:a-90});if(i<5)[[.1,.4],[.42,.68],[.7,.93]].forEach(([f,g],j)=>w.plate([pt(i,f),pt(i,g),pt(i+1,g),pt(i+1,f)],j===1?2:1,.014))});w.stone('round',2,0,0,.13,{z:.16,claws:6})})),.03,.36,0,0,2);
  const k=b.part(b.root,-.04);both(s=>{for(let i=0;i<12;i++){const d=90-s*(62+i*10);k.leaf(...at(d,1.42),-.03,.3-.008*i,d-90-s*20,'plume');k.stone('kite',i%2?2:1,...at(d,1.4),.27-.007*i,{z:.04,rot:d-90-s*20,glint:i%4===0});k.stone('round',0,...at(d+5,1.3),.055,{z:.12,claws:4})}});k.done();
  const h=headOf(b,0,1.46,.4,.7);mask(h,DRAG,DRAGF);eye(b,h,DRAG,'e1 e2 e3 e4',{c:'fire',brow:.05,n:3});
  both(s=>{h.wire([[s*.24,.6,.2],[s*.56,.78,.2],[s*.78,1.0,.1],[s*1.16,1.12,0]],.13,.01,60);[[.37,.68],[.5,.75],[.62,.84],[.74,.96],[.88,1.05]].forEach(([x,y],i)=>h.stone('round',i%2?1:0,s*x,y,.075-.008*i,{z:.32-.04*i}));h.wire([[s*.2,-.6,1.1],[s*.5,-.62,.95],[s*.8,-.4,.7],[s*1.1,-.5,.5]],.026,.006,30);const n=h.mesh(sphere,0,NOIR);n.scale.set(.05,.03,.03);n.position.set(s*.13,-.67,1.1);h.stone('kite',0,s*.24,-.98,.12,{z:.72,rot:180})});h.done();crest(p,'pear',0,-1.44,.2,{rot:180,n:24,ps:.03,z:.3})}},
{id:'lion',n:'شێری پاشا',metal:'gold',stone:'cognac',second:'emerald',to:['yellow',1],animal:1,make(b,p){base(p,'round',0);fur(b,['plume','plume','marquise'],{n:13,from:34,to:172,L0:.44,L1:.24,m:[1,1,0]});
  [[27,.56,.31,1,'plume'],[25,.52,.27,1,'plume'],[23,.47,.2,0,'plume']].forEach(([n,r,L,m,c],k)=>{const f=b.part(b.root);f.g.position.set(0,1.27,-.12+k*.08);for(let i=0;i<n;i++){const d=-50+280*i/(n-1),l=L*(.88+.24*rnd(i+k*30));f.leaf(...at(d,r+l*.5),-.02,l*1.1,d-90,'plume');f.stone(c,m,...at(d,r+l*.45),l*.92,{z:.02+.012*(i%2),rot:d-90+(i%2?7:-7),glint:i%4===k})}f.done();breathe(b,f.g,1,.05,2,k*1.1)});
  const h=headOf(b,0,1.37,.34,.64);mask(h,LION,LIONF);NOSE(h,LION,'N n N3');eye(b,h,LION,'e1 e2 e3 e4',{c:'emerald',brow:.045});both(s=>{for(let i=0;i<3;i++)h.bead(s*(.2+.08*i),-.52-.05*(i%2),.9-.05*i,.022);h.wire([[0,-.46,.99],[s*.06,-.62,.95],[s*.3,-.72,.74]],.018,.008,16)});h.done();
  const c=b.part(b.root,.5);c.g.position.set(0,1.93,.5);[-2,-1,0,1,2].forEach(i=>{c.stone('kite',i%2?0:2,i*.13,.1-.02*i*i,.17-.02*Math.abs(i),{rot:-i*9,z:.05,glint:1})});for(let i=-3;i<=3;i++)c.stone('round',i%2?1:0,i*.095,-.05-.006*i*i,.05,{z:.08,claws:4});c.done();crest(p,'emerald',0,-1.48,.2,{n:28,ps:.03,two:1,z:.3})}},
{id:'butterflies',n:'پەپوولە شینەکان',metal:'white',stone:'periwinkle',second:'lilac',to:['sky',1],animal:1,make(b,p){base(p,'round',0);const v=b.part(b.root,-.12);both(o=>v.wire(arcp(0,360,t=>1.36+.06*Math.sin(t*TAU*7+(o>0?Math.PI:0)),120),.02,.02,300));around(42,(d,i)=>{v.leaf(...at(d,1.42+.12*(i%2)),-.02,.19,d-90+(i%2?34:-34));v.stone('marquise',i%3?0:2,...at(d,1.42+.12*(i%2)),.15,{z:.03,rot:d-90+(i%2?34:-34),glint:i%6===0})});v.done();
  flutter(b,0,1.5,.7,0,2,0,[1,2]);flutter(b,-1.5,.45,.44,34,3,1,[1,0]);flutter(b,1.5,.45,.44,-34,3,2.6,[1,0]);flutter(b,-1.32,-.85,.38,120,4,.6,[2,1]);flutter(b,1.32,-.85,.38,-120,4,3,[2,1]);flutter(b,0,-1.52,.4,180,2,4,[1,2])}},
{id:'eagle',n:'هەڵۆی ئاسمان',metal:'gold',stone:'navy',second:'amber',to:['sapphire',2],animal:1,make(b,p){base(p,'oval');
  flap(b,[-1,1].map(s=>wing(b,s,.86,.3,-.12,w=>{plumes(w,13,-58,74,.32,.7,0,'plume',1,.02,.34);plumes(w,12,-52,80,.24,.5,.09,'plume',0,.02,.36);plumes(w,10,-44,86,.16,.33,.17,'plume',1,.02,.38);plumes(w,8,-30,88,.1,.2,.24,'marquise',2,.02,.4)})),.07,.24,0,0,2);
  const t=b.part(b.root,-.12);[[13,.42,1,0],[11,.31,0,.07],[9,.2,1,.14]].forEach(([n,L,m,z])=>{for(let i=0;i<n;i++){const a=-90+(i/(n-1)-.5)*104,l=L*(1-.16*Math.abs(i/(n-1)-.5));t.leaf(...at(a,1.14+l),z-.03,l*1.12,a-90,'plume');t.stone('plume',m,...at(a,1.14+l),l,{z,rot:a-90,glint:i%3===0})}});t.done();
  const h=headOf(b,.12,1.55,.34,.92);bird(b,h,{beak:'amber',top:0,side:0});h.done()}},
{id:'phoenix',n:'سیمورغی زەردەپەڕ',metal:'rose',stone:'sunset',second:'yellow',to:['magenta',2],animal:1,make(b,p){base(p,'slant');
  flap(b,[-1,1].map(s=>wing(b,s,.96,.12,-.12,w=>{plumes(w,12,8,112,.34,.74,0,'plume',1,-.08,.3);plumes(w,10,14,112,.24,.52,.09,'plume',2,-.08,.32);plumes(w,8,20,112,.16,.33,.17,'plume',1,-.08,.34);plumes(w,7,24,110,.1,.19,.24,'marquise',0,-.08,.36)})),.05,.3,0,0,3);
  both(s=>[[1.36,78,.13,1],[1.62,58,.16,2],[1.88,36,.17,1]].forEach(([r,a,e,m],k)=>{const f=b.part(b.root,.05-.06*k),P=arcp(-90+s*4,-90+s*a,t=>1.2+(r-1.2)*Math.pow(t,.6),30);f.wire(P,.034,.014);for(let i=3;i<30;i+=2){const[x,y]=P[i],q=Math.atan2(P[i+1][1]-y,P[i+1][0]-x)/RAD;both(j=>f.stone('plume',i%4===1?2:1,x+Math.cos((q+j*52)*RAD)*.1,y+Math.sin((q+j*52)*RAD)*.1,.13,{z:.04,rot:q+j*38-90,glint:i%8===1}))}const c=P[30],v=-90+s*a+s*90;f.leaf(c[0],c[1],-.03,e*2,v-90);f.stone('pear',m,c[0],c[1],e,{z:.06,rot:v+90,claws:5}).halo('pear',c[0],c[1],e,v+90,20,.026,.05);f.done()}));
  const h=headOf(b,.08,1.44,.34,.68);bird(b,h,{beak:'yellow',top:'sunset',side:'fire',ruff:2});[[104,.46],[78,.58],[52,.64],[28,.6]].forEach(([a,L],i)=>{const X=.12+Math.cos(a*RAD)*L*1.2,Y=.4+Math.sin(a*RAD)*L;h.wire([[.1,.42,0],[.12+Math.cos(a*RAD)*L*.4,.4+Math.sin(a*RAD)*L*.6,.02],[X,Y,0]],.03,.014,20);h.stone('pear',i%2?2:1,X,Y,.15,{rot:a+90,z:.04,claws:4})});h.done()}},
{id:'wolf',n:'گورگی زیوین',metal:'white',stone:'steel',second:'sky',animal:1,make(b,p){base(p,'baguette');fur(b,['kite','kite','plume'],{n:12,from:32,to:174,L0:.46,L1:.26,lean:36,m:[1,0,1]});
  [[25,.52,.34,1],[23,.46,.29,0],[21,.4,.24,1]].forEach(([n,r,L,m],k)=>{const f=b.part(b.root);f.g.position.set(0,1.3,-.1+k*.08);for(let i=0;i<n;i++){const d=-66+312*i/(n-1),l=L*(.8+.36*rnd(i+k*30));f.leaf(...at(d,r+l*.4),-.02,l*1.1,d-90,'plume');f.stone('plume',m,...at(d,r+l*.4),l*.92,{z:.02+.012*(i%2),rot:d-90+(d>90?10:-10),glint:i%4===k})}f.done()});
  const h=headOf(b,0,1.42,.36,.7);mask(h,WOLF,WOLFF);NOSE(h,WOLF,'N n n2 N2');eye(b,h,WOLF,'e1 e2 e3 e4',{c:'sky',brow:.04,n:1});h.done();crest(p,'kite',0,-1.4,.42,{rot:180,n:30,ps:.03,z:.3})}},
{id:'panther',n:'پڵنگی ڕەش',metal:'black',stone:'noir',second:'mint',animal:1,make(b,p){base(p,'round',0);[[34,.34,1,-.2],[34,.27,0,-.12],[34,.19,1,-.04]].forEach(([n,L,m,z],k)=>{const f=b.part(b.root,z);around(n,(d,i)=>{f.leaf(...at(d,1.24+L*.8),-.02,L*1.12,d-90,'plume');f.stone('plume',m,...at(d,1.24+L*.8),L*.92,{z:.03,rot:d-90,glint:i%5===k})},90+k*5.3);f.done();spin(b,f.g,34,k===1?-3:3)});
  const h=headOf(b,0,1.46,.36,.74);mask(h,LION,LIONF.map(([l,m])=>[l,/^(F|n c|N3|M|b e1)/.test(l)?0:1]),.024);NOSE(h,LION,'N n N3');eye(b,h,LION,'e1 e2 e3 e4',{c:'mint',brow:.045,n:3});both(s=>{h.wire([[0,-.46,.99],[s*.06,-.62,.95],[s*.3,-.72,.74]],.018,.008,16);[0,1,2].forEach(i=>h.wire([[s*.32,-.5-.05*i,.84],[s*.7,-.46-.1*i,.7],[s*1.02,-.52-.16*i,.5]],.01,.004,16))});h.done();crest(p,'oval',0,-1.44,.2,{n:26,ps:.03,z:.28})}},
{id:'stag',n:'ئاسکی دارستان',metal:'rose',stone:'jade',second:'champagne',to:['lime',1],animal:1,make(b,p){base(p,'square',2);const v=b.part(b.root,-.1);both(s=>{for(let i=0;i<15;i++){const d=90-s*(40+i*9.4),t=i%2?1:-1,q=d-90-s*(90-t*38),L=.27-.004*i;v.leaf(...at(d,1.42+t*.1),-.03,L*1.12,q);v.stone('marquise',i%3?1:2,...at(d,1.42+t*.1),L*.92,{z:.03+.02*(i%2),rot:q,glint:i%3===0});v.stone('round',0,...at(d+4,1.62),.05,{z:.06,claws:4})}});v.done();
  const a=b.part(b.root,.06);both(s=>{const B=[[.14,1.62],[.42,1.86],[.86,1.92],[1.22,1.7],[1.5,1.36]].map(q=>[s*q[0],1.5+(q[1]-1.62)*.84,.06]);a.wire(B,.11,.03,60);[[.34,1.8,.26,2.22],[.64,1.92,.66,2.3],[.98,1.87,1.12,2.2],[1.24,1.68,1.56,1.94],[1.4,1.5,1.76,1.56]].forEach(([x,o,X,O],i)=>{const y=1.5+(o-1.62)*.84,Y=1.5+(O-1.62)*.84;a.wire([[s*x,y,.06],[s*(x+X)/2+s*.05,(y+Y)/2,.1],[s*X,Y,.06]],.07,.01,24);const g=b.part(b.root,.06);g.g.position.set(s*(X+.02),Y-.03,.06);g.stone('pear',1,0,0,.15,{z:.06,rot:180-s*(i*17),claws:3});g.done();b.moves.push(u=>g.g.scale.setScalar(.7+.55*pulse(u*2-i*.13,3)))});for(let i=0;i<9;i++){const t=i/8,k=Math.min(3,Math.floor(t*4)),u=t*4-k;a.stone('round',i%2?0:1,B[k][0]+(B[k+1][0]-B[k][0])*u,B[k][1]+(B[k+1][1]-B[k][1])*u,.062-.003*i,{z:.14})}});a.done();
  const h=headOf(b,0,1.44,.36,.8);mask(h,DEER,DEERF.map(([l,m],i)=>[l,i>13?0:m===1?(/^(T|t|e4)/.test(l)?'cognac':2):0]));NOSE(h,DEER,'N n n2 N2');eye(b,h,DEER,'e1 e2 e3 e4',{c:'champagne',w:.075,h:.07,brow:.026,n:1});h.stone('pear',0,0,.46,.13,{z:.5,claws:5,glint:1});h.done();crest(p,'oval',0,-1.46,.2,{n:26,ps:.03,two:1,z:.28})}},
{id:'koi',n:'دوو ماسی زێڕین',metal:'gold',stone:'coral',second:'fire',animal:1,make(b,p){base(p,'pearl');const G=new THREE.Group();b.root.add(G);b.moves.push(u=>G.rotation.z=-u*Math.PI);
  [0,180].forEach((o,j)=>{const R=1.6,f=b.part(G,.1),D=t=>o+52-t*112,P=arcp(D(1),D(0),R,40,.05);P.reverse();const rf=u=>.27*Math.pow(Math.sin(Math.PI*(.27+.69*Math.pow(u,.8))),.85)+.012,Q=P.slice().reverse();
    skin(f,Q.slice(0,41),rf,{n:3,cut:'hex',s:.28,gap:.46,pick:(k,r)=>rnd(Math.floor((k+3)/3)*7+Math.floor(r/5)*13)>.52?1:rnd(r*3+k)>.8?2:0});
    const on=(t,fn)=>{const g=b.part(f.g),d=D(t);g.g.position.set(...at(d,R),0);g.g.rotation.z=(d-180)*RAD;fn(g);g.done();return g.g};
    const e=pts3('t 0 .4 .1;a .14 .33 .06;b .235 .1 .04;c .25 -.16 .06;m 0 .26 .2;n 0 .02 .27;o 0 -.2 .29;i .13 .1 .24;l .15 -.18 .25');on(1,g=>{mask(g,e,[['t a m',2],['m a b i n',1],['n i l o',2],['i b c l',1]]);both(s=>{const k=g.mesh(sphere,0,NOIR);k.scale.setScalar(.045);k.position.set(s*.2,.12,.17);g.wire([[s*.1,.4,.1],[s*.22,.54,.1],[s*.34,.52,.08]],.018,.005,14)})});
    const fan=(g,s,A,L,m)=>{for(let i=0;i<A.length-1;i++){const q=(a,r)=>[s*Math.sin(a*RAD)*r,-Math.cos(a*RAD)*r,.02+.05*(i%2)];g.plate([q(A[i],.05),q(A[i],L[i]*.55),q(A[i+1],L[i+1]*.55),q(A[i+1],.05)],m,.012);g.plate([q(A[i],L[i]*.55),q(A[i],L[i]),q(A[i+1],L[i+1]),q(A[i+1],L[i+1]*.55)],0,.012)}};
    const tail=on(0,g=>both(s=>fan(g,s,[3,16,29,42,55],[.44,.62,.8,.86,.62],1)));b.moves.push(u=>tail.scale.x=.72+.34*Math.sin(u*TAU*4));
    const fin=on(.74,g=>both(s=>{const w=b.part(g.g);w.g.position.x=s*.16;fan(w,s,[24,42,60,78],[.5,.6,.56,.4],1);w.done()}));b.moves.push(u=>fin.scale.y=.85+.25*Math.sin(u*TAU*3));on(.36,g=>both(s=>{const w=b.part(g.g);w.g.position.x=s*.1;fan(w,s,[30,56],[.28,.24],2);w.done()}));f.done()})}}
);
/* ---------- two frightening ones; `hole` is smaller so claws and fangs reach over the edge of the photo ---------- */
Object.assign(STONES,{ghost:dye('#5dffb0',.8),blood:dye('#c00018',1.1),bone:dye('#ded2bc',1.25)});
/* slow opening with a tremble, then a sudden snap; twice in the loop */
const bite=u=>{const x=(u*2)%1;return x<.62?Math.sin(x/.62*Math.PI/2)**2+(x>.25?.05*Math.sin(u*TAU*24):0):Math.max(0,1-(x-.62)/.07)};
const ember=(b,g,c,x,y,z,w,h,ph=0)=>{const q=new THREE.Sprite(glow(auraDot,c,0));q.material.depthTest=false;g.add(q);b.moves.push(u=>{const f=.6+.2*Math.sin(u*TAU*7+ph)+.12*Math.sin(u*TAU*11)+.25*bite(u);q.material.opacity=Math.min(1,f);q.position.set(x,y+h*.18*f,z);q.scale.set(w*(.8+.25*f),h*(.6+.6*f),1)})};
/* a gem of blood that swells, falls and is gone */
const bleed=(b,g,x,y,z,s,fall,ph)=>{const q=b.part(g,z);q.stone('pear','blood',0,0,s,{claws:0});q.done();b.moves.push(u=>{const k=(u*2+ph)%1,d=Math.min(1,Math.max(0,(k-.45)/.45));q.g.position.set(x,y-fall*d*d,z);q.g.scale.setScalar(Math.max(.001,Math.min(1,k/.4)*(1-d**4)))})};
Object.assign(MO,{skull:{L:9,ls:.05,P:5,fx:'rise'},demon:{L:5,ls:.05,P:0,fx:'drip'}});
const SKULL=pts3(`T 0 1.02 .1;F 0 .72 .44;B 0 .3 .6;N 0 .1 .62;n0 0 -.2 .54;U 0 -.3 .6;L 0 -.48 .56;t .42 .95 .06;f .36 .66 .4;b .13 .24 .58;o1 .15 .12 .52;o2 .28 .3 .5;o3 .56 .46 .32;o4 .62 .12 .28;o5 .44 -.06 .4;o6 .2 -.04 .5;n1 .13 -.16 .56;s .76 .66 0;s2 .84 .26 -.08;z1 .76 .02 .18;z2 .66 -.22 .2;m .34 -.26 .5;m2 .36 -.46 .44;g 0 -.76 .54;g2 .34 -.72 .42;J 0 -1.02 .5;j1 .26 -1.04 .4;j2 .54 -.78 .14;j3 .66 -.34 .02`),
 SKULLF=['T t f F','F f o2 b B','t s f','f s o3 o2','s s2 o4 o3','B b o1 N','b o2 o1','N o1 o6 n1','n1 o6 o5 m','o5 o4 z1 z2','o5 z2 m','s2 z1 o4','n0 n1 m U','U m m2 L','m z2 m2'].map((l,i)=>[l,i%4===2?0:'bone']);
const DEMON=pts3(`T 0 2.24 .12;B 0 1.8 .55;N 0 1.36 .85;N2 0 1.08 .62;t .36 2.16 .08;f .27 1.7 .52;e1 .18 1.45 .6;e2 .46 1.7 .46;e3 .86 1.96 .24;e4 .56 1.48 .42;s .96 1.6 .06;n .19 1.31 .72;n2 .32 1.06 .5;c .64 1.12 .42;c2 .94 1.02 .12`),
 DEMONF=[['T t f B',1],['f e2 e1',2],['B f e1 n N',1],['t e3 e2 f','noir'],['e3 s e4',1],['e1 e4 c n2 n','noir'],['e4 s c2 c',1],['N n n2 N2','noir']];
DESIGNS.push(
{id:'skull',n:'پاشای مردووان',metal:'black',stone:'ghost',second:'ghost',hole:.36,animal:1,make(b,p){base(p,'square');
  [[30,.36,'noir',-.2,0],[30,.26,1,-.1,6]].forEach(([n,L,m,z,o])=>{const f=b.part(b.root,z);around(n,(d,i)=>{const y=Math.sin(d*RAD);if(y>-.56&&y<.4)return;const l=L*(.75+.5*rnd(i*3+o));f.leaf(...at(d,1.2+l*.8),-.02,l*1.14,d-90+(i%2?9:-9),'plume');f.stone('kite',m,...at(d,1.2+l*.8),l,{z:.03,rot:d-90+(i%2?9:-9),glint:i%6===0})},90+o);f.done()});
  {const f=b.part(b.root,.08);both(s=>{const q=(a,r,z)=>[s*Math.cos(a*RAD)*r,Math.sin(a*RAD)*r,z];[14,1,-12,-25].forEach((a,i)=>{const lo=a-6.5,hi=a+6.5,c=x=>-5.5+(x+5.5)*.62;f.plate([q(hi,1.7,.1),q(lo,1.7,.1),q(c(lo),2.08,-.02),q(c(hi),2.08,-.02)],i%2?'noir':'bone',.02);f.stone('kite',1,...q(a,1.84,0).slice(0,2),.17,{z:.12,rot:s>0?90:-90,glint:1})})});f.done()}
  const h=headOf(b,0,1.36,.42,.72);mask(h,SKULL,SKULLF,.014);NOSE(h,SKULL,'o1 o2 o3 o4 o5 o6',VOID);NOSE(h,SKULL,'N n1 n0',VOID);
  both(s=>{h.wire([[s*.1,.2,.64],[s*.28,.33,.6],[s*.6,.52,.36]],.05,.02,24);h.stone('round',1,s*.36,.14,.07,{z:.42,claws:0});[[.05,.15],[.13,.19],[.23,.36],[.33,.22]].forEach(([x,L],i)=>h.stone('kite','bone',s*x,-.47-L*.55,L,{z:.58-.03*i,rot:180,claws:0}));
    ember(b,h.g,STONES.ghost.c,s*.36,.14,.55,.26,.34,s);
    for(let i=0;i<7;i++)h.stone('round','blood',s*(.36+.03*Math.sin(i*1.3)),-.03-i*.062,.05-.0045*i,{z:.46+.012*i,claws:0});bleed(b,h.g,s*.37,-.46,.56,.09,.5,s>0?.5:0);
    {const C=[[.5,.5,-.05],[1.05,.42,-.1],[1.62,.68,-.08],[1.95,1.32,0]].map(q=>[s*q[0],q[1],q[2]]),R=t=>.25*Math.pow(1-t,.8)+.01,c=new THREE.CatmullRomCurve3(C.map(q=>new THREE.Vector3(...q)));h.wire(C,R,0,60);for(let i=1;i<11;i++){const t=i/12,q=c.getPointAt(t),g=c.getTangentAt(t),r=R(t);h.stone('kite',i%2?1:'noir',q.x,q.y,r*1.05,{z:q.z+r*.9,rot:Math.atan2(g.y,g.x)/RAD-90,claws:0})}}
    h.wire([[s*.2,.98,.26],[s*.32,.84,.42],[s*.27,.7,.45],[s*.38,.58,.44]],.014,.004,20)});
  for(let i=-3;i<=3;i++){const H=.25-.03*Math.abs(i)+(i%2?-.06:0);h.leaf(i*.2,.98-.035*i*i+H*.4,.16-.03*Math.abs(i),H,-i*11,'plume');h.stone('kite',i%2?0:1,i*.2,.98-.035*i*i+H*.3,H*.8,{z:.2-.03*Math.abs(i),rot:-i*11,glint:1});h.stone('round',i%2?1:0,i*.2,.88-.035*i*i,.07,{z:.32-.04*Math.abs(i),claws:4})}h.done();
  const J=b.part(h.g);mask(J,SKULL,[['g g2 j1 J','bone'],['g2 j2 j1',0],['g2 j3 j2','bone']],.014);both(s=>[[.05,.13],[.13,.16],[.22,.28],[.31,.18]].forEach(([x,L],i)=>J.stone('kite','bone',s*x,-.8+L*.55,L,{z:.5-.03*i,claws:0})));J.done();
  {const T=b.part(h.g);T.plate([[-.36,-.4,.3],[.36,-.4,.3],[.24,-.94,.3],[-.24,-.94,.3]],'noir',.01);T.done();ember(b,h.g,STONES.ghost.c,0,-.78,.36,.42,.3)}
  b.moves.push(u=>{const o=bite(u),k=1+.06*o;J.g.position.y=.04-.24*o;h.g.scale.setScalar(.72*k);h.g.position.y=1.44+(1-k)*.8});
  [[-58,1.62,.27,.1],[-122,1.62,.27,.6],[-90,1.58,.35,.35]].forEach(([d,r,s0,ph],i)=>{const m=headOf(b,...at(d,r),.16,s0);mask(m,SKULL,SKULLF,.02);NOSE(m,SKULL,'o1 o2 o3 o4 o5 o6',VOID);NOSE(m,SKULL,'N n1 n0',VOID);both(s=>{m.stone('round','blood',s*.36,.14,.1,{z:.45,claws:0});[[.08,.2],[.24,.3]].forEach(([x,L])=>m.stone('kite','bone',s*x,-.47-L*.5,L,{z:.56,rot:180,claws:0}));ember(b,m.g,'#ff1020',s*.36,.12,.55,.4,.4,i+s)});m.done();
    const j=b.part(m.g);mask(j,SKULL,[['g g2 j1 J','bone'],['g2 j3 j2','bone']],.02);j.done();b.moves.push(u=>j.g.position.y=.02-.2*bite((u+ph/2)%1))});
  both(s=>[14,1,-12,-25].forEach((a,i)=>{const d=s>0?a:180-a,F=b.part(b.root,.2),L=[1,1.1,1.06,.94][i];F.g.position.set(...at(d,1.72),.2);F.g.rotation.z=(d+180)*RAD;const P=[[0,0,0],[.3*L,0,.16],[.62*L,0,.14],[.86*L,0,.02]];
    P.slice(1).forEach((q,k)=>{const o=P[k],x=(o[0]+q[0])/2;F.wire([o,[x,0,(o[2]+q[2])/2+.01],q],t=>.06+.035*Math.pow(Math.abs(t*2-1),2),0,16);F.stone('marquise',k===1?1:'bone',x,0,.17*L,{z:(o[2]+q[2])/2+.06,rot:90,claws:0});F.bead(...q,.075)});F.bead(0,0,0,.09);F.leaf(1.02*L,0,-.02,.28,-90,'kite');F.stone('kite','blood',1.0*L,0,.25,{z:.04,rot:-90,glint:1});F.done();
    b.moves.push(u=>{const w=Math.pow(Math.max(0,Math.sin(u*TAU*2-i*.75)),3);F.g.rotation.order='ZYX';F.g.rotation.y=-.42*w})}))}},
{id:'demon',n:'دێوی خوێن',metal:'black',stone:'blood',second:'fire',hole:.36,animal:1,make(b,p){base(p,'none');p.band(1.08,.09,.03);around(46,d=>p.stone('baguette',1,...at(d,1.08),.09,{z:.05,rot:d-90}));
  const HD=new THREE.Group();b.root.add(HD);b.moves.push(u=>{const k=1+.07*bite(u);HD.scale.setScalar(k);HD.position.y=(1-k)*2.2});
  const h=b.part(HD,-.1);mask(h,DEMON,DEMONF,.022);both(s=>{h.stone('marquise','fire',s*.17,1.98,.1,{z:.42,rot:s*-58,claws:0});ember(b,HD,'#ff3000',s*.17,1.98,.5,.3,.22,s*2);[[.1,.2],[.27,.15]].forEach(([x,L])=>{h.leaf(s*x,2.18+L*.4,.05,L,-s*x*60,'kite');h.stone('kite',1,s*x,2.18+L*.4,L*.8,{z:.1,rot:-s*x*60})})});h.done();
  both(s=>[[25,.9],[10,1],[-5,.88]].forEach(([a,L],i)=>{const d=s>0?a:180-a,F=b.part(b.root,.12),C=[[0,0,-.12],[.28*L,.03,.2],[.6*L,.02,.24],[.98*L,-.02,.04]],R=t=>.14*Math.pow(1-t,.7)+.008,c=new THREE.CatmullRomCurve3(C.map(q=>new THREE.Vector3(...q)));F.g.position.set(...at(d,1.72),.12);F.g.rotation.order='ZYX';F.g.rotation.z=(d+180)*RAD;F.wire(C,R,0,40);F.leaf(-.12,0,-.16,.3,90,'plume');F.stone('kite',2,-.14,0,.24,{z:-.1,rot:90});
    for(let q=1;q<8;q++){const t=q/9,v=c.getPointAt(t),r=R(t);F.stone('kite',q>4?1:'noir',v.x,v.y,r*1.25,{z:v.z+r*.9,rot:-90,claws:0})}F.done();b.moves.push(u=>F.g.rotation.y=-.4*Math.max(0,Math.sin(u*TAU*2-i*.6))**3)}));
  const e=b.part(HD,-.1);eye(b,e,DEMON,'e1 e2 e3 e4',{c:'fire',brow:.075,w:.035,h:.13,r:.03,n:3});both(s=>{const n=e.mesh(sphere,0,NOIR);n.scale.set(.07,.045,.04);n.position.set(s*.13,1.24,.72);[[.0,1.95],[.0,1.78]].forEach(([x,y],i)=>e.wire([[s*.03,y,.42+.12*i],[s*.2,y+.05,.38+.12*i],[s*.4,y+.14,.26]],.03,.008,16))});e.done();
  both(s=>{const H=b.part(HD,-.06),C=[[.5,1.9,0],[.95,2.1,.02],[1.45,2.06,.04],[1.84,1.72,.06],[1.9,1.26,.12],[1.62,.92,.22],[1.3,.94,.36]].map(q=>[s*q[0],q[1],q[2]]),R=t=>.3*Math.pow(1-t,.75)+.012;H.wire(C,R,0,90);
    [[.98,1.74,.5,-62],[1.04,1.5,.4,-80],[1.02,1.28,.32,-98]].forEach(([x,y,L,a],i)=>{H.leaf(s*(x+.1),y,-.12,L,s*a,'plume');H.stone('kite',i%2?2:1,s*(x+.12),y,L*.85,{z:-.06,rot:s*a,glint:!i})});
    bleed(b,b.root,s*.33,.5,.3,.13,.5,s>0?.5:0);const c=new THREE.CatmullRomCurve3(C.map(q=>new THREE.Vector3(...q)));for(let i=1;i<17;i++){const t=i/18,q=c.getPointAt(t),g=c.getTangentAt(t),r=R(t);H.stone('kite',i%2?1:0,q.x,q.y,r*1.05,{z:q.z+r*.9,rot:Math.atan2(g.y,g.x)/RAD-90,glint:i%4===0,claws:0})}H.done();
    ember(b,HD,'#ff3000',s*.51,1.6,.6,1,.6,s);ember(b,HD,'#ffd040',s*.51,1.6,.62,.4,.3,s)});
  const fang=(P,d,s,m=0)=>{P.leaf(...at(d,1.03-.02*s),.1,s*1.12,d+90,'kite');P.stone('kite',m,...at(d,1.0),s,{z:.2,rot:d+90,glint:s>.3});P.stone('round',1,...at(d,1.07),.055+.05*s,{z:.2,claws:4})};
  const U=b.part();both(s=>[[7,.24],[18,.32],[32,.54],[46,.34],[58,.24],[68,.16]].forEach(([a,q])=>fang(U,90-s*a,q)));fang(U,90,.16);U.done();
  const J=b.part();for(let i=0;i<13;i++){const d=-168+i*13,a=d-6.5,z=d+6.5,m=i%2,r=1.52+.1*m;J.plate([[...at(a,1.17),.12],[...at(z,1.17),.12],[...at(z,1.42),.06],[...at(d,r),0],[...at(a,1.42),.06]],m?1:'noir',.02);J.leaf(...at(d,r+.05),-.04,.24+.06*m,d-90,'plume');J.stone('kite',m?2:1,...at(d,r+.04),.19+.05*m,{z:.0,rot:d-90,glint:i%3===0})}
  both(s=>[[6,.22],[17,.28],[31,.5],[45,.32],[57,.22],[67,.16]].forEach(([a,q])=>fang(J,-90+s*a,q)));J.done();
  b.moves.push(u=>{const o=bite(u);J.g.position.y=.12-.22*o;U.g.position.y=-.05+.06*o})}}
);
/* the colour that belongs to each of the older frames alone */
Object.entries({thorn:{stone:'wine',n:'دڕکی شەرابی'},night:{stone:'plum'},north:{stone:'navy',second:'steel'},baroque:{stone:'champagne'},ocean:{to:['aqua',2]},ice:{to:['diamond',2]},sun:{to:['amber',2]},fire:{to:['yellow',2]},peacock:{to:['sky',2]},lotus:{to:['pink',2]},butterfly:{to:['violet',2]},royal:{to:['magenta',3]},lights:{to:['pink',1]},braid:{to:['aqua',3]},honey:{to:['yellow',3]},orbit:{to:['sky',3]},wheat:{to:['yellow',1]},rose:{to:['blush',3]}}).forEach(([k,v])=>Object.assign(DESIGNS.find(d=>d.id===k),v));

/* ---------- renderer ---------- */
const V=2.3, PHOTO=.9/V, SHIFT=.2; // half height of the view, the photo's share of it, and how far the view looks up
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(0,0);R.setPixelRatio(1);
const cam=new THREE.PerspectiveCamera(16,1,1,40);cam.position.set(0,SHIFT,V/Math.tan(8*RAD));
function dot(draw,n=128){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
const starT=dot(x=>{const g=x.createRadialGradient(64,64,0,64,64,22);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128);
  [[0,62,2.2],[90,62,2.2],[45,28,1.4],[135,28,1.4]].forEach(([a,l,w])=>{x.save();x.translate(64,64);x.rotate(a*RAD);const h=x.createLinearGradient(-l,0,l,0);h.addColorStop(0,'#fff0');h.addColorStop(.5,'#fff');h.addColorStop(1,'#fff0');x.fillStyle=h;x.beginPath();x.moveTo(-l,0);x.lineTo(0,-w);x.lineTo(l,0);x.lineTo(0,w);x.fill();x.restore()})});
const auraT=dot(x=>{const g=x.createRadialGradient(128,128,50,128,128,128);[[0,0],[.12,.75],[.4,.34],[.7,.1],[1,0]].forEach(([p,a])=>g.addColorStop(p,`rgba(255,255,255,${a})`));x.fillStyle=g;x.fillRect(0,0,256,256)},256);
const glow=(map,c,o)=>new THREE.SpriteMaterial({map,color:c,opacity:o,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
/* moving light behind the jewels: tongues of glow flowing outwards and turning rays */
function plasma(c,k){const m=new THREE.ShaderMaterial({uniforms:{t:T,PM:{value:k},C:{value:new THREE.Color(c)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;uniform float t;uniform int PM;uniform vec3 C;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
   float n(vec3 q,float P){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float a=mod(i.z,P),b=mod(i.z+1.,P);
     #define L(z) mix(mix(h(vec3(i.xy,z)),h(vec3(i.xy+vec2(1,0),z)),f.x),mix(h(vec3(i.xy+vec2(0,1),z)),h(vec3(i.xy+vec2(1,1),z)),f.x),f.y)
     return mix(L(a),L(b),f.z);}
   void main(){float r=length(p),a=atan(p.y,p.x);vec2 d=p/r;float f=.65*n(vec3(d*3.4+9.,r*2.6-8.*t+16.),8.)+.35*n(vec3(d*7.+30.,r*5.2-16.*t+32.),16.);
     const float W=6.2831853;float I=0.,s=n(vec3(p*1.5+20.,t*8.),8.),e=smoothstep(2.25,1.35,r);
     if(PM==0)I=clamp(f*1.75-(r-1.12)/.72,0.,1.);                                             // flames
     if(PM==1)I=pow(.5+.5*sin(a*12.+t*W*2.),4.)*e*.75;                                          // turning rays
     if(PM==2){float k=fract(t*3.);I=.8*exp(-pow((r-1.15-k*1.1)/.07,2.))*(1.-k)+.55*exp(-pow((r-1.15-fract(k+.5)*1.1)/.05,2.))*(1.-fract(k+.5))+.22*e;}  // widening rings
     if(PM==3)I=smoothstep(.35,.8,s*.6+.4*n(vec3(a*0.+p.x*2.6+9.,p.y*.8+30.,t*8.),8.))*e*.9;    // soft drifting veil
     if(PM==4)I=e*(.42+.14*sin(t*W*2.));                                                         // calm glow
     if(PM==5){float k=floor(t*12.),z=fract(t*12.),c=h(vec3(k,1.,2.))*W,g=0.;for(int i=0;i<3;i++){float o=c+float(i)*2.1;float q=a-o-.5*(n(vec3(r*7.,k*3.+float(i)*9.,1.),64.)-.5);q=abs(mod(q+3.14159,W)-3.14159);g+=.02/(q*r+.012);}
       I=clamp(g*.5,0.,1.3)*(1.-z)*step(.3,h(vec3(k,5.,2.)))*e+.2*e;}                          // lightning
     if(PM==6)I=pow(.5+.5*sin(a*3.+r*6.-t*W*3.),3.)*e*.85;                                      // whirl
     if(PM==7){float q=0.;for(int i=0;i<4;i++){float o=.6+float(i)*.65+.0*t;q+=pow(max(cos(a-o),0.),60.)*(.5+.5*sin(t*W*2.+float(i)*1.57));}I=q*smoothstep(2.35,1.3,r)+.24*e;}  // spotlights
     if(PM==8)I=smoothstep(.45,.95,.5+.5*sin(a*5.+3.*s)*sin(r*5.-t*W*2.))*e*.6+.15*e;            // rippling silk
     if(PM==9){float k=fract(t*4.);I=.95*exp(-pow((r-1.1-k*1.2)/.09,2.))*(1.-k)+.26*e;}         // beating rings
     I*=smoothstep(.95,1.2,r)*smoothstep(2.28,1.9,r);gl_FragColor=vec4(mix(C,vec3(1.),I*I*.4),I*.8);}`});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(4.8,4.8),m);q.position.z=-.8;q.renderOrder=-1;return q}
/* comets of light racing round the frame */
function comets(c){const n=150,s=new Float32Array(n*3);for(let i=0;i<n;i++){s[i*3]=i%5;s[i*3+1]=Math.floor(i/5)/30;s[i*3+2]=rnd(i)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(s,3));
  const m=new THREE.ShaderMaterial({uniforms:{t:T,C:{value:new THREE.Color(c)},M:{value:auraDot},H:{value:500}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`uniform float t,H;varying float a;void main(){float k=position.x,b=position.y,o=step(2.5,k);float w=(mix(1.,-1.,o))*(t*6.2831853*mix(2.,1.,o)-b*mix(.75,.55,o))+k*mix(2.0944,3.14159,o);
      float r=mix(1.225,1.86+.12*sin(w*4.),o);a=pow(1.-b,1.6);gl_Position=projectionMatrix*viewMatrix*vec4(cos(w)*r,sin(w)*r,.42,1.);gl_PointSize=H*mix(.05,.012,b);}`,
    fragmentShader:`uniform sampler2D M;uniform vec3 C;varying float a;void main(){float q=texture2D(M,gl_PointCoord).a*a;gl_FragColor=vec4(mix(C,vec3(1.),q*.8),q*.7);}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.userData.m=m;return p}
const auraDot=dot(x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fffa');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});
function dust(kind,c){const n=170,s=new Float32Array(n*3);for(let i=0;i<n*3;i++)s[i]=rnd(i+3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(s,3));
  const m=new THREE.ShaderMaterial({uniforms:{t:T,C:{value:new THREE.Color(c)},M:{value:starT},K:{value:['rise','fall','orbit','burst','twinkle','bubble','petal','drip','snow','streak','spark','none'].indexOf(kind)},H:{value:500}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`uniform float t,H;uniform int K;varying float a,R;void main(){vec3 s=position;float f=fract(s.y+t*(s.z>.6?2.:1.)),A=s.x*6.2831853,r=1.2+.8*s.z;vec3 p;
      if(K==2){A+=t*6.2831853;p=vec3(cos(A)*r,sin(A)*r,.3);a=.5+.5*sin(t*12.566+s.y*30.);}
      else if(K==3||K==10){float g=fract(s.y+t*(K==3?3.:5.));r=1.15+1.1*(1.-(1.-g)*(1.-g));if(K==10&&s.z>.35)A=1.5708+(s.x-.5)*1.4;p=vec3(cos(A)*r,sin(A)*r,.4);a=(1.-g)*1.2;}
      else if(K==4){p=vec3(cos(A)*r,sin(A)*r,.4);a=pow(max(0.,cos(6.2831853*(t*2.+s.y))),6.)*1.3;}
      else if(K==11){p=vec3(9.);a=0.;}
      else if(K==9){p=vec3(-2.3+4.6*fract(s.y+t*3.),(s.x*2.-1.)*2.1+.3*s.z,-.3);a=.7*smoothstep(1.05,1.25,length(p.xy));}
      else{float y=(K==0||K==5)?f:1.-f;if(K==7)y=1.-f*f;p=vec3((s.x*2.-1.)*1.9+(K==6?.2:K==7?0.:.08)*sin(t*12.566+s.z*20.),-1.9+4.*y,.35);float q=length(p.xy);a=sin(f*3.14159)*smoothstep(1.05,1.25,q);}
      if((K==5||K==6)&&s.z>.35)a=0.;R=s.x*6.28+t*12.566*(s.y>.5?1.:-1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=H*((K==5||K==6)?.02+.04*s.y:K==8?.01+.018*s.y:(.014+.034*s.y*s.y));}`,
    fragmentShader:`uniform sampler2D M;uniform vec3 C;uniform int K;varying float a,R;void main(){vec2 g=gl_PointCoord*2.-1.;float l=length(g);
      if(K==5){float b=smoothstep(1.,.85,l)*(.12+.9*smoothstep(.6,.95,l))+smoothstep(.25,.05,length(g+vec2(.35,.35)));gl_FragColor=vec4(mix(C,vec3(1.),.5)*b*a,b*a);return;}
      if(K==6){g=mat2(cos(R),-sin(R),sin(R),cos(R))*g;g.y*=1.9;float b=smoothstep(.95,.7,length(g)+.25*g.x);b*=.6+.4*g.x;gl_FragColor=vec4(mix(C,vec3(1.),.35)*b*a,b*a);return;}
      if(K==8){float b=exp(-l*l*4.);gl_FragColor=vec4(vec3(1.)*b*a,b*a);return;}
      if(K==9){float b=smoothstep(1.,0.,abs(g.x))*smoothstep(.1,0.,abs(g.y));gl_FragColor=vec4(mix(C,vec3(1.),.6)*b*a,b*a);return;}
      vec4 q=texture2D(M,gl_PointCoord);gl_FragColor=vec4(mix(C,vec3(1.),q.a*.55)*q.a*a,q.a*a);}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.userData.m=m;return p}
const made={};
function piece(d){if(made[d.id])return made[d.id];const b=bench(d),p=b.part();p.b=b;tier(b,d.id);d.make(b,p);b.late?.();p.done();const scene=new THREE.Scene(),c=STONES[d.stone].c;scene.add(b.root);
  const aura=new THREE.Sprite(glow(auraT,c,.5));aura.scale.setScalar(5.2);aura.position.z=-1;aura.renderOrder=-2;scene.add(aura);
  const pts=[dust(b.mo.fx,c),...(b.mo.c?[comets(c)]:[])];scene.add(plasma(c,b.mo.P),...pts);
  const sp=b.glints.map((g,i)=>{const s=new THREE.Sprite(glow(starT,0xffffff,0));s.material.depthTest=false;s.position.copy(g.p);g.g.add(s);return{s,ph:(i*.381966)%1,k:g.s/g.g.scale.y}});
  return made[d.id]={b,scene,sp,aura,pts}}
let hole=.885;
function render(m,u,size){hole=m.b.d.hole||.885;if(R.domElement.width!==size)R.setSize(size,size,false);T.value=u;m.b.moves.forEach(f=>f(u));m.aura.material.opacity=.42+.14*Math.sin(u*TAU*3);m.pts.forEach(p=>p.userData.m.uniforms.H.value=size);
  m.sp.forEach(({s,ph,k})=>{const f=Math.pow(Math.max(0,Math.cos((u-ph)*TAU)),26);s.scale.setScalar(.001+.55*k*f);s.material.opacity=f;s.material.rotation=f*.3});
  R.render(m.scene,cam)}
const lo=document.createElement('canvas'),lx=lo.getContext('2d');lo.width=lo.height=48;
function put(cv,size){if(cv.height!==size||cv.width!==size)cv.width=cv.height=size;const x=cv.getContext('2d');x.clearRect(0,0,size,size);x.imageSmoothingQuality='high';x.drawImage(R.domElement,0,0,size,size);
  lx.clearRect(0,0,48,48);lx.drawImage(R.domElement,0,0,48,48);x.globalCompositeOperation='lighter';x.globalAlpha=.2;x.drawImage(lo,0,0,size,size);x.globalCompositeOperation='destination-out';x.globalAlpha=1;
  x.beginPath();x.arc(size/2,size/2*(1+SHIFT/V),size/2*hole/V,0,TAU);x.fill();x.globalCompositeOperation='source-over'}

/* ---------- for the app: the whole movement as one picture of 9 × 9 small pictures ---------- */
const FRAMES=81,COLS=9,SECS=4.5,tmp=document.createElement('canvas');
const NAMES={xpome:'pomegranate',xbutters:'butterflies'};   // the saved name has at most 10 letters
function find(code){const k=String(code).split(':')[0],d=k[0]==='x'&&DESIGNS.find(d=>d.id===(NAMES[k]||k.slice(1)));if(!d)throw new Error('bad frame');return d}
// only the last few built frames stay in memory
function tidy(){const k=Object.keys(made);while(k.length>4){const m=made[k[0]];delete made[k.shift()];m.scene.traverse(o=>{if(!o.isSprite)o.geometry?.dispose()})}}
const breath=()=>new Promise(r=>setTimeout(r,0)), toBlob=cv=>new Promise((r,j)=>cv.toBlob(b=>b?r(b):j(new Error('no picture')),'image/webp',.9));
// one job at a time: first the quick still pictures (0), then the large frame the person looks at (1), then the small ones in lists (2)
const jobs=[];let busy=false;
const inTurn=(fn,rank)=>new Promise((res,rej)=>{jobs.push({fn,rank,res,rej});pump()});
async function pump(){if(busy||!jobs.length)return;busy=true;const j=jobs.splice(jobs.reduce((b,x,i)=>x.rank<jobs[b].rank?i:b,0),1)[0];try{j.res(await j.fn())}catch(e){j.rej(e)}await breath();busy=false;pump()}
async function ready(d){const m=piece(d);await breath();try{await Promise.race([R.compileAsync(m.scene,cam),new Promise(r=>setTimeout(r,6000))])}catch{}return m}
const sheet=(code,px,wanted=()=>true)=>inTurn(async()=>{if(!wanted())throw new Error('closed');const m=await ready(find(code)),out=document.createElement('canvas'),x=out.getContext('2d');out.width=out.height=px*COLS;
  for(let i=0;i<FRAMES;i++){render(m,i/FRAMES,px<240?px*2:px);put(tmp,px);x.drawImage(tmp,(i%COLS)*px,Math.floor(i/COLS)*px);await breath();if(!wanted()){out.width=out.height=0;throw new Error('closed')}}
  const blob=await toBlob(out);out.width=out.height=0;tidy();return{blob}},px<240?2:1);
const thumb=code=>inTurn(async()=>{render(await ready(find(code)),.12,480);const c=document.createElement('canvas');put(c,240);const blob=await toBlob(c);tidy();return{blob,url:URL.createObjectURL(blob)}},0);
window.JewelFrames3D={sheet,thumb,FRAMES,COLS,SECS};
