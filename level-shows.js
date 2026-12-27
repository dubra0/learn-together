/* =====================================================================
   🎆 Lv 25–100: coming into a live. Three seconds in which the number of the level performs; every level has its own show.
   - levels.js loads this file the first time it is needed and calls LevelShows.play(room, level, name, words)
   - drawn with WebGL 2 over the room; play() answers false when the phone can't draw it (levels.js then shows the slim banner)
   - the colours, letters and moves of each level are the table in level-marks.js
   - ⚡ a slow phone gets a smaller picture and fewer lights; 25 s after the last show the graphics memory is given back
   ===================================================================== */
window.LevelShows = (() => {
const {sin,cos,abs,sqrt,min,max,exp,PI,floor,ceil,round,hypot}=Math,TAU=PI*2,{D,FROM,fnt,fonts,hx,mixc,css}=window.LevelMark;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},eo=v=>1-(1-v)**3,hash=i=>{const s=sin(i*127.1+11.7)*43758.5453;return s-floor(s)},mixH=(c,t)=>'#'+mixc(hx(c),[1,1,1],t).map(v=>round(v*255).toString(16).padStart(2,'0')).join('');
{const s=document.createElement('style');s.textContent='.lv-show{position:absolute;inset:0;z-index:55;pointer-events:none;overflow:hidden}.lv-show>*{position:absolute;left:0;top:0;width:100%;height:100%}';document.head.appendChild(s)}
let LOD=document.documentElement.classList.contains('lowend')?1:0,ONE=null,idle=0,none=false;
function engine(){
let DIR='rtl',SUB='';
/* what the solid number is made of, in the shader's order; below 6 it is only light, from 6 on it is a body */
const MAT={pen:0,dbl:1,dash:2,dust:3,scan:4,neon:5,soft:6,gel:7,cut:8,pave:9,bead:10,gem:11,frame:12,set:13},METAL={gold:['#331002','#f29a1c','#fff0a8'],plat:['#141a30','#93a6cc','#ffffff'],rose:['#380e0c','#f08a6c','#ffe8dc']};
/* ---------- the shape of the number: how far every place lies from its edge, and its outline walked in even steps ---------- */
const gc=document.createElement('canvas'),gx=gc.getContext('2d',{willReadFrequently:true}),NW=512,NH=320,U=216,shapes={},INF=1e20,ef=new Float64Array(NW),ez=new Float64Array(NW+1),ev=new Uint16Array(NW);
function edt(g){const one=(o,st,n)=>{ev[0]=0;ez[0]=-INF;ez[1]=INF;ef[0]=g[o];for(let q=1,k=0,s=0;q<n;q++){ef[q]=g[o+q*st];do{const r=ev[k];s=(ef[q]-ef[r]+q*q-r*r)/(q-r)/2}while(s<=ez[k]&&--k>-1);k++;ev[k]=q;ez[k]=s;ez[k+1]=INF}for(let q=0,k=0;q<n;q++){while(ez[k+1]<q)k++;const d=q-ev[k];g[o+q*st]=ef[ev[k]]+d*d}};for(let x=0;x<NW;x++)one(x,NW,NH);for(let y=0;y<NH;y++)one(y*NW,1,NW);return g}
function contour(f,e){const w=NW+1,m=new Map(),I=(x,y)=>f[y*NW+x]>e,add=(a,b,c,d)=>{const k=b*w+a,l=m.get(k);l?l.push(d*w+c):m.set(k,[d*w+c])},out=[];
  for(let y=1;y<NH-1;y++)for(let x=1;x<NW-1;x++)if(I(x,y)){if(!I(x,y-1))add(x,y,x+1,y);if(!I(x+1,y))add(x+1,y,x+1,y+1);if(!I(x,y+1))add(x+1,y+1,x,y+1);if(!I(x-1,y))add(x,y+1,x,y)}
  while(m.size){let k=m.keys().next().value;const l=[];for(;;){const v=m.get(k);if(!v)break;l.push([k%w,k/w|0]);const q=v.pop();if(!v.length)m.delete(k);k=q}const n=l.length;if(n<30)continue;
    const s=l.map((_,i)=>{let a=0,b=0;for(let j=-3;j<4;j++){const p=l[(i+j+n)%n];a+=p[0];b+=p[1]}return[a/7,b/7]});let t=0;for(let i=0;i<n;i++){const p=s[i],q=s[(i+1)%n];p[2]=t;t+=hypot(q[0]-p[0],q[1]-p[1])}s.t=t;out.push(s)}return out}
const walk=(L,st,fn)=>{for(const l of L){const n=max(6,round(l.t/st)),N=l.length;let i=0;for(let k=0;k<n;k++){const g=k/n*l.t;while(i<N-1&&l[i+1][2]<=g)i++;fn(l[i][0],l[i][1],k/n,k)}}};
function shape(s,fo){const key=fo+s;if(shapes[key])return shapes[key];const old=Object.keys(shapes);if(old.length>5)delete shapes[old[0]];gc.width=NW;gc.height=NH;const x=gx;x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#000';
  const go=px=>{x.font=fnt(fo,px);let w=0;const g=[...s].map(c=>{const m=x.measureText(c),l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight,o={c,x:w+l,l,r,u:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent};w+=l+r+px*.055;return o});return{g,w:w-px*.055,u:max(...g.map(o=>o.u)),d:max(...g.map(o=>o.d))}};
  const a=go(200),b=go(200*min(432/a.w,256/(a.u+a.d))),x0=(NW-b.w)/2,y0=(NH+b.u-b.d)/2;b.g.forEach(o=>x.fillText(o.c,x0+o.x,y0));
  const d=x.getImageData(0,0,NW,NH).data,n=NW*NH,I=new Float64Array(n),O=new Float64Array(n),f=new Float32Array(n),T=new Float32Array(n*2);let mx=1;
  for(let i=0;i<n;i++){const v=d[i*4+3]/255,q=.5-v;O[i]=v>=1?0:v<=0?INF:q>0?q*q:0;I[i]=v>=1?INF:v<=0?0:q<0?q*q:0}edt(I);edt(O);for(let i=0;i<n;i++){f[i]=sqrt(I[i])-sqrt(O[i]);if(f[i]>mx)mx=f[i]}
  /* a softened copy gives the round, blown-glass bodies */
  let g=f.map(v=>max(0,v));const box=(st,m,k,r=4)=>{const h=new Float32Array(n);for(let j=0;j<m;j++){const o=st===1?j*NW:j;let a=0;for(let i=0;i<k+r;i++){if(i<k)a+=g[o+i*st];if(i>2*r)a-=g[o+(i-2*r-1)*st];if(i>=r)h[o+(i-r)*st]=a/(2*r+1)}}g=h};box(1,NH,NW);box(NW,NW,NH);box(1,NH,NW);box(NW,NW,NH);
  for(let i=0;i<n;i++){T[i*2]=f[i]/U;T[i*2+1]=g[i]/U}const c={};return shapes[key]={f,T,mx,/* where one digit ends and the next begins */sp:b.g.slice(1).map((o,i)=>UX(x0+(o.x-o.l+b.g[i].x+b.g[i].r)/2)),hh:(b.u+b.d)/2/U,hw:b.w/2/U,at:e=>c[e=round(e)]||(c[e]=contour(f,e))}}
const UX=x=>(x-NW/2)/U,UY=y=>(y-NH/2)/U;
/* the lights that gather into it */
function mNum(sh,z,full){const a=[];walk(sh.at(0),4.2,(x,y,s)=>{const p=[UX(x),UY(y),z,null,1.25,1];p.s=s;a.push(p)});if(full){let r=0;for(let y=20;y<NH-20;y+=7,r++)for(let x=20+(r%2)*4;x<NW-20;x+=8){const f=sh.f[(y|0)*NW+(x|0)];if(f>3)a.push([UX(x+hash(x+y*3)*3-1.5),UY(y+hash(x*3+y)*3-1.5),z,null,.7+.6*hash(x*7+y),.9])}}return a}
/* where the stones sit: [x, y, radius, number]; every place within a stone knows its stone */
const sbuf=new Float32Array(NW*NH*4);function stones(sh,m,L){sbuf.fill(0);const put=(cx,cy,r,id)=>{const R=r+1.5;for(let y=max(0,cy-R|0);y<=min(NH-1,cy+R);y++)for(let x=max(0,cx-R|0);x<=min(NW-1,cx+R);x++){const d=hypot(x+.5-cx,y+.5-cy);if(d>R)continue;const o=(y*NW+x)*4;if(sbuf[o+2]&&hypot(x+.5-sbuf[o+4*0]*U-NW/2,y+.5-sbuf[o+1]*U-NH/2)<d)continue;sbuf[o]=UX(cx);sbuf[o+1]=UY(cy);sbuf[o+2]=r/U;sbuf[o+3]=id}},e=sh.mx*.42,at=(x,y)=>sh.f[(y|0)*NW+(x|0)];
  if(m==='dash')walk(sh.at(0),10.5,(x,y,s,k)=>put(x,y,3.3,k));
  if(m==='bead')walk(sh.at(6),15.2,(x,y,s,k)=>put(x,y,7.4,k));
  if(m==='pave'||L===100){const g=L===100?10:12.6,r=g*.49,q=L===100?e+r*.75:4;let k=0,n=0;for(let y=14;y<NH-14;y+=g*.87,k++)for(let x=14+(k%2)*g/2;x<NW-14;x+=g)if(at(x,y)>q)put(x,y,min(r,L===100?r:at(x,y)*.9),100+n++)}
  if(m==='set')walk(sh.at(e*.5),min(17,e*1.15),(x,y,s,k)=>put(x,y,min(5.2,e*.40),k))}
/* ---------- only light around it: rings, rays, stars ---------- */
function mRings(m=3){const a=[];for(let k=0;k<m;k++)for(let i=0;i<170;i++){const q=i/170*TAU,t=k*1.05+.4,x=cos(q)*1.08,z=sin(q)*1.08;a.push([x*cos(t*.3),z*sin(t)*.9+x*sin(t*.3),z*cos(t),i%10?.6:'#ffffff',i%10?.65:1.6,i%10?.9:2])}return a}
function mRays(n=44){const a=[];for(let k=0;k<n;k++){const g=k/n*TAU,L=[1.22,.90,1.06,.90][k%4];for(const s of[-1,1])for(let i=0;i<22;i++){const u=i/21,r=.40+(L-.40)*u,q=g+s*.052*(1-u);a.push([cos(q)*r,sin(q)*r,-.2,.2+.6*(k%2),.9,1])}if(!(k%2))a.push([cos(g)*(L+.05),sin(g)*(L+.05),-.2,'#ffffff',1.6,1.7])}return a}
function mGalaxy(){const a=[];for(let i=0;i<2300;i++){const t=hash(i)**.62,m=i%4,g=m*PI/2+t*4.3+(hash(i+7000)-.5)*(.75-.35*t),r=.09+1.0*t;a.push([cos(g)*r,(hash(i+3000)-.5)*.09*(1.2-t),sin(g)*r,t<.25?'#ffe8c0':hash(i+500)<.12?'#ffffff':['#b088ff','#ff90dc','#78c0ff','#ffc8a0'][(m+floor(t*3))%4],.65+.5*hash(i+40),hash(i+90)<.06?1.8:.95])}return a}
/* a lace of light behind the number, woven differently for every level */
const mLace=(n,d,N=720)=>Array.from({length:N},(_,i)=>{const g=i/N*TAU*d,r=.80+.23*cos(g*(n%d?n:n+1)/d);return[cos(g)*r,sin(g)*r,-.22,.15+.7*(i/N*d%1),.8,i%12?.9:1.8]});
/* a flower of light with n petals */
const mFlower=(n,N=760)=>Array.from({length:N},(_,i)=>{const l=i%3,g=i/N*TAU*3,r=(.30+.80*abs(cos(n/2*g+l*.35)))*(1-.17*l);return[cos(g)*r,sin(g)*r,-.22,.15+.35*l,.85,i%14?.95:1.9]});
const mStars=n=>Array.from({length:n},(_,i)=>[(hash(i)-.5)*2.5,(hash(i+300)-.5)*3,0,hash(i)>.6?'#ffe0a0':'#ffffff',.8,1+hash(i+7)]);
/* ---------- how a thing stands: turn (a), nod (b), lean (g) as a 3 × 3 turn; then a shift and a size ---------- */
const rot=(a,b,g)=>{const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cg=cos(g),sg=sin(g);return[cg*ca-sg*sa*sb,-sg*cb,-cg*sa-sg*ca*sb,sg*ca+cg*sa*sb,cg*cb,-sg*sa+cg*ca*sb,sa*cb,-sb,ca*cb]};
const mul=(A,B)=>[0,3,6].flatMap(i=>[0,1,2].map(j=>A[i]*B[j]+A[i+1]*B[j+3]+A[i+2]*B[j+6]));
let PH=0,AC=0,busy=false;const restY=t=>.02*sin(t*2.2),rest=t=>rot(.30*sin(t*1.5+PH),.06*sin(t*1.2),0);
const pose=(mo,t)=>mo==='rest'?[...rest(t),0,restY(t),0,1]:[...(mo==='wheel'?rot(.30*sin(t*1.7+.5),0,t*.5):mo==='disc'?rot(-t,.6,0):rot(.16*sin(t*1.5),0,0)),0,0,0,1];
/* ---------- what the number itself does. Nineteen acts; each has an entrance (u: 0 → 1, ends at rest) and a middle piece (starts and ends at rest), each in four versions (o).
   First comes what it is cut into (or how many copies play), then the two moves for piece i of n with its centre c; w swells and fades, e runs smoothly from 0 to 1 ---------- */
const bnc=v=>{const n=7.5625,d=2.75;return v<1/d?n*v*v:v<2/d?n*(v-=1.5/d)*v+.75:v<2.5/d?n*(v-=2.25/d)*v+.9375:n*(v-=2.625/d)*v+.984375},bk=v=>1+2.7*(v-1)**3+1.7*(v-1)**2,ss=v=>v*v*(3-2*v),par=i=>i%2?1:-1,flat=u=>sm(0,.32,u)*(1-sm(.68,1,u));
const KIND=[
/* 0 falls in and bounces · leaps over itself */[1,(u,o)=>{const q=1-bnc(u);return o===0?{y:-2.7*q}:o===3?{y:2.9*(1-bk(u)),sea:1}:{x:(o===1?-3:3)*q,g:(o===1?-4:4)*q}},(u,o,i,n,c,w,e)=>({y:-.8*w,[o===1?'a':o===2?'g':'b']:TAU*e*(o===1?2:o===3?-1:1)})],
/* 1 its digits crash together · circle one another */['digits',(u,o,i)=>{const s=i?1:-1,d=1-min(1,u/.6)**3,r=d*2.8+.26*sin(PI*clamp((u-.6)/.4));return o===1?{y:s*r}:o===3?{x:s*r*.7,y:-s*r*.7,g:s*d*3}:{x:s*r,a:o?s*d*6:0}},(u,o,i,n,c,w,e)=>{const h=TAU*e*(o%2?-1:1);return o<2?{x:c[0]*(cos(h)-1),y:c[0]*sin(h)*1.3}:{x:c[0]*(cos(h)-1),k:1+.45*sin(h)*(c[0]<0?-1:1)}}],
/* 2 a puzzle flies together · comes apart */['tiles',(u,o,i,n)=>{const e=1-eo(clamp(u*1.9-i/n*.9)),h=i/n*TAU*2+e*4;return o===0?{x:(hash(i)-.5)*7*e,y:(hash(i+9)-.5)*6*e,a:5*e,g:3*e}:o===1?{y:-3*e,b:4*e}:o===2?{x:cos(h)*3*e,y:sin(h)*3*e,g:5*e}:{x:(hash(i)-.5)*2*e,y:(hash(i+5)-.5)*2*e,k:1+6*e,al:1-e}},(u,o,i,n,c,w,e)=>{const d=ss(clamp(u*1.7-i/n*.7));return o===0?{x:c[0]*1.3*w,y:c[1]*1.7*w,a:TAU*e*par(i),g:w*par(i)}:o===1?{[i%2?'a':'b']:TAU*d}:o===2?{x:c[0]*.8*w,y:c[1]*1.2*w,g:TAU*e}:{y:-.6*sin(PI*d),a:TAU*d}}],
/* 3 slices slide in from both sides · the slices turn like a tower */['bands',(u,o,i,n,c)=>{const e=1-eo(clamp(u*1.6-i*.12));return o===2?{a:9*e,k:1-.6*e,al:1-e}:o===3?{y:c[1]*7*e,al:1-.9*e}:{x:(o?-1:1)*par(i)*3*e}},(u,o,i,n,c,w,e)=>{const d=ss(clamp((u-i*.1)/.6));return o===1?{x:par(i)*.6*sin(TAU*u)*w}:o===3?{a:par(i)*TAU*e}:{a:(o?-1:1)*TAU*d}}],
/* 4 strips flip open like a departure board · ripple */['strips',(u,o,i,n)=>{const v=clamp(u*2-i/n*1.1),e=1-eo(v);return o===0?{a:4.7*e,al:v>0?1:0}:o===1?{y:par(i)*2.9*e}:o===2?{b:4.7*e,al:v>0?1:0}:{y:-2.9*(1-bnc(v))}},(u,o,i,n,c,w,e)=>{const d=ss(clamp(u*1.7-i/n*.8));return o===0?{a:TAU*d}:o===1?{y:.4*sin(TAU*u*2-i*.9)*w}:o===2?{b:TAU*d}:{x:c[0]*.6*w,a:TAU*e*par(i)}}],
/* 5 a spinning coin · tossed again */[1,(u,o)=>{const v=1-u;return{[o>1?'b':'a']:(o%2?-1:1)*v*v*22,k:.15+.85*eo(u),y:-1.1*v*v}},(u,o,i,n,c,w,e)=>o>1?{y:-.85*w,b:3*TAU*e}:{a:(o?-3:3)*TAU*e,g:.35*w*(o?-1:1)}],
/* 6 rolls in like a wheel · rolls right round */[1,(u,o)=>{const x=(o%2?1:-1)*3.3*(1-eo(u));return{x,g:x*1.9,y:o>1?-1.6*(1-eo(u)):0}},(u,o,i,n,c,w,e)=>{const s=o%2?-1:1;return o<2?{x:s*(u<.5?13*u*u:-13*(1-u)**2),g:s*2*TAU*e}:{x:s*.55*sin(TAU*u),y:-.3*(1-cos(TAU*u)),g:s*TAU*e}}],
/* 7 rises out of the sea · dives and comes back */[1,(u,o)=>{const v=1-eo(u);return{y:2.7*v,sea:1,a:o<2?(o?-4:4)*v:0,g:o===2?.8*v:0,b:o===3?3*v:0}},(u,o,i,n,c,w,e)=>({y:2.6*w**1.4,sea:1,a:(o%2?-1:1)*TAU*e})],
/* 8 comes from the depth or past the eye · flies through the eye and returns */[1,(u,o)=>{const v=1-u;return o%2?{k:1+8*v**3,al:sm(0,.35,u),a:o>1?v*4:0}:{k:.02+.98*bk(u),g:o>1?9*v*v:0}},(u,o)=>o%2?(u<.5?{k:1-.98*ss(2*u),g:6*u*u}:{k:.02+.98*bk(2*u-1),g:1.5*(1-ss(2*u-1))}):u<.5?{k:1+64*u**3,al:1-sm(.26,.48,u)}:{k:.02+.98*eo(2*u-1),a:TAU*(1-ss(2*u-1))}],
/* 9 swings from a height · loops over */[1,(u,o)=>{const v=1-u;return{pv:[0,-3.1],al:sm(0,.12,u),g:(o%2?-1:1)*(o>1?TAU*v**1.6:1.7*v*cos(u*PI*2.5))}},(u,o,i,n,c,w,e)=>o>1?{pv:[0,-1.7],g:(o%2?-1:1)*TAU*e}:{pv:[0,-3.1],g:(o?-.75:.75)*sin(TAU*1.5*u)*w}],
/* 10 a loop through the air with echoes behind it */[4,(u,o,i,n)=>{const j=n-1-i,v=1-clamp(u-.06*j*(1-u)),h=v*TAU*1.25+o*PI/2;return{x:cos(h)*2.4*v,y:sin(h)*1.9*v,a:6*v,k:1-.06*j,al:j?(.55-.13*j)*min(1,v*4):1}},(u,o,i,n,c,w,e)=>{const j=n-1-i,h=TAU*clamp(e-.055*j*w),s=o%2?-1:1;return{x:s*.62*sin(h),y:-.5*(1-cos(h)),a:o<2?h:0,g:o<2?0:s*h,al:j?(.55-.13*j)*w:1}}],
/* 11 three of them come and become one · two more step out and back */[3,(u,o,i)=>{const s=[-1,1,0][i],e=1-ss(clamp(u*2-1));return{x:s*.95*e,y:(o%2?2.7:-2.7)*(1-bnc(clamp(u*2-abs(s)*.25))),k:1-.62*e,a:o>1?s*e*3:0,sea:o%2,al:s?1-sm(.88,1,u):1}},(u,o,i,n,c,w,e)=>{const s=[-1,1,0][i],f=flat(u);return{x:o===1?0:s*.95*f,y:o===1?s*.92*f:o===2?s*.55*f:0,k:1-.6*f,a:s?s*TAU*e:o===3?TAU*e:0,al:s?sm(0,.12,u)*(1-sm(.88,1,u)):1}}],
/* 12 lights gather into it · it bursts into lights and comes back (the points do this one) */[1,()=>({}),()=>({})],
/* 13 a ride on a carousel */[1,(u,o)=>{const h=(o%2?-1:1)*(1-ss(u))*TAU*1.25;return{x:1.1*sin(h),k:.62+.38*cos(h),a:h,y:(1-cos(h))*(o>1?-.45:.12),al:sm(0,.12,u)}},(u,o,i,n,c,w,e)=>{const h=(o%2?-1:1)*TAU*e;return{x:.95*sin(h),k:.62+.38*cos(h),a:o>1?h:0,y:(1-cos(h))*(o%2?-.3:.08)}}],
/* 14 its digits hop in · dance in turn */['digits',(u,o,i,n)=>{const s=o%2?1:-1,j=s<0?n-1-i:i,v=clamp(u*(1+.35*(n-1))-j*.35);return o>1?{y:-3*(1-bnc(v)),g:s*(1-v)*3}:{x:s*3*(1-v),y:-abs(sin(v*PI*3))*.85*(1-v*.4),g:s*TAU*(1-v)}},(u,o,i,n,c,w)=>({y:-.6*abs(sin(PI*(u*3+i*.5)))*sqrt(w),[o%2?'b':'a']:o>1?TAU*ss(clamp(u*1.6-i*.3)):0})],
/* 15 closes from above and below · opens again */['jaws',(u,o,i)=>{const s=par(i),e=1-min(1,u/.7)**3,r=2.7*e+.14*sin(PI*clamp((u-.7)/.3));return o===0?{y:s*r}:o===1?{x:s*r*1.1}:o===2?{y:s*r*.6,a:s*e*6}:{x:s*r,b:s*e*3}},(u,o,i,n,c,w,e)=>{const s=par(i);return o===0?{y:s*.5*w}:o===1?{x:s*.85*sin(TAU*u)}:o===2?{a:s*TAU*e}:{y:s*.35*w,a:s*2*TAU*e}}],
/* 16 stands up from the ground, or swings open like a door */[1,(u,o)=>{const q=1.57*(1-bk(u)),al=sm(0,.12,u);return o<2?{pv:[0,o?-1:1],b:(o?-1:1)*q,al}:{pv:[o===2?-1:1,0],a:(o===2?1:-1)*q,al}},(u,o,i,n,c,w,e)=>o<2?{pv:[0,o?-1:1],b:(o?-1.4:1.4)*sqrt(w)*sqrt(w)}:{pv:[(o===2?-1:1)*.9,0],a:(o===2?1:-1)*TAU*e,k:1-.3*w}],
/* 17 four of them melt into one · it becomes four */[4,(u,o,i)=>{const e=1-ss(clamp(u*1.7-.7)),h=o>1?e*TAU:0,x=o%2?[-.72,.72,0,0][i]:par(i)*.6,y=o%2?[0,0,-.7,.7][i]:(i>1?1:-1)*.42;return{x:(x*cos(h)-y*sin(h))*e,y:(x*sin(h)+y*cos(h))*e,k:1-.56*e,a:o===1?e*TAU:0,al:sm(i*.08,i*.08+.14,u)}},(u,o,i,n,c,w,e)=>{const f=flat(u),h=o>1?TAU*e:0,x=par(i)*.6,y=(i>1?1:-1)*.42;return{x:(x*cos(h)-y*sin(h))*f,y:(x*sin(h)+y*cos(h))*f,k:1-.56*f,[o%2?'b':'a']:o<2?TAU*e*par(i):0}}],
/* 18 climbs a spiral out of the sea · leaps in a spiral */[1,(u,o)=>{const v=1-u,h=(o%2?-1:1)*v*TAU*1.5;return{x:.9*sin(h)*sqrt(v),y:(o>1?-2.5:2.5)*v**1.3,a:h,k:1-.4*v,sea:1}},(u,o,i,n,c,w,e)=>{const s=o%2?-1:1;return{x:s*.65*sin(TAU*e),y:-.75*w,a:s*2*TAU*e,k:1-.25*w}}]];
/* it leaves as lights, past the eye, into the sea, or up into the sky */
const OUT=[null,u=>({k:1+9*u*u,al:1-sm(.2,.85,u)}),u=>({y:3.2*u*u,sea:1,a:4*u*u}),u=>({y:-3.4*u*u,a:7*u*u})];
/* between the acts it stands still, so everyone can read it */
const IN=[.08,1.6],M1=[2.05,3.3];
/* the pieces on the stage at this moment */
function cast(S,t){const all=S.cuts.one[0],still=[{cut:all,c:[0,0],s:{}}];busy=false;if(t>S.th){if(!S.out)return still;busy=true;return[{cut:all,c:[0,0],s:OUT[S.out](clamp((t-S.th)/1.3))}]}
  const q=t<IN[1]?0:t>M1[0]&&t<M1[1]?1:-1;if(q<0||S.k[q]===12)return still;busy=true;if(t<IN[0])return[];const[A,B]=[IN,M1][q],u=clamp((t-A)/(B-A)),K=KIND[S.k[q]],o=(S.o+q)%4,cuts=typeof K[0]==='string'?S.cuts[K[0]]:null,n=cuts?cuts.length:K[0],w=sin(PI*u),e=ss(u);
  return Array.from({length:n},(_,i)=>{const cut=cuts?cuts[i]:all;let c=cuts?[(cut[0]+cut[2])/2,(cut[1]+cut[3])/2]:[0,0];const s=q?K[2](u,o,i,n,c,w,e):K[1](u,o,i,n,c);if(s.pv)c=[s.pv[0]*S.hw,s.pv[1]*S.hh];return{cut,c,s}})}
/* ---------- the stage: every light is a point and the number is a solid; then trails, glow, light shafts and the mirror of the sea ---------- */
const mk0=n=>document.createElement(n),veil=mk0('div'),cv=mk0('canvas'),c2=mk0('canvas'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false}),x2=c2.getContext('2d'),SEA=.268;let W=0,H=0,dp=1;
if(!gl)return null;const g2=gl;veil.style.opacity=0;
const MAXN=45000,buf=new Float32Array(MAXN*7);let bn=0,K=null,F=null,form=0;
const NUM=`varying vec2 u;uniform sampler2D t0,t1;uniform vec2 R,C,wob;uniform vec4 cut;uniform float sc,dz,mx,mat,inn,t,form,w,al,ez;uniform mat3 M;uniform vec3 O,c1,c2,g1,dk,md,lt;vec3 V;
const vec2 SZ=vec2(${NW}.,${NH}.)/${U}.;const float TAU=6.28318;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+19.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
vec2 sdf(vec2 p){return texture2D(t0,p/SZ+.5).rg;}vec2 wp(vec2 p){p.y-=wob.x*sin(p.x*4.-t*5.);p.x-=wob.y*(.7-p.y)*.5*sin(p.y*6.+t*8.);return p;}
/* the room the number stands in, as it mirrors it: a bright panel above, two moving windows, a thin horizon, warm light from the sea */
float env(vec3 d){float y=-d.y,a=atan(d.x,d.z);float e=.06+.50*smoothstep(-.1,.9,y);e+=1.25*smoothstep(.55,.95,sin(a*2.+y*1.6+t*1.9))*smoothstep(-.55,.25,y);e+=.75*exp(-pow((y-.12)*7.,2.));e+=.42*smoothstep(-.1,-.8,y)*(.55+.45*sin(a*3.-t));return e;}
vec3 rf(vec3 n){return reflect(-V,n);}
vec3 metal(float e){return e<.5?mix(dk,md,smoothstep(0.,.5,e)):mix(md,lt,smoothstep(.5,1.15,e))+lt*max(0.,e-1.05)*.8;}
vec3 fire(vec3 r){return vec3(env(r),env(r+vec3(.06,.03,0.)),env(r+vec3(.12,.06,0.)));}
vec3 rainbow(vec2 p){return .55+.45*cos(TAU*(p.x*.42-p.y*.24-vec3(0.,.33,.67)+.1));}
/* a cut stone seen through its face: three-cornered facets below, each mirroring its own piece of the room */
vec3 gem(vec2 p,vec3 n,vec3 c){vec2 q=p*8.5+n.xy*1.1+(M*vec3(0.,0.,1.)).xy*1.6;vec3 b=vec3(0.);for(int k=0;k<2;k++){vec2 s=vec2(q.x+q.y*.577,q.y*1.1547),i=floor(s),f=fract(s);i+=step(1.,f.x+f.y)*.5;vec2 h=h2(i+float(k)*7.)-.5;b+=pow(fire(rf(M*normalize(vec3(n.xy*.75+h*1.7,.8)))),vec3(1.7))*(k==0?.75:.45);q=mat2(.8,-.6,.6,.8)*q*1.9+3.1;}
  vec3 s=pow(fire(rf(M*n)),vec3(2.4));return c*c*.16+c*(.12+1.05*b)+vec3(1.)*(pow(b,vec3(3.))*.16+s*.32);}
/* a small round brilliant */
vec3 stone(vec2 l,float id,vec3 c){float d=length(l),a=atan(l.y,l.x)/TAU,k=d<.72?floor(a*8.+.5)/8.:(floor(a*16.)+.5)/16.;vec2 z=vec2(cos(k*TAU),sin(k*TAU)),j=(h2(vec2(id,3.))-.5)*.55;vec3 n=d<.42?normalize(vec3(j,1.)):normalize(vec3(z*(d<.72?.7:1.15)+j*.4,1.));
  vec3 e=pow(fire(rf(M*n)),vec3(1.6));float s=env(rf(M*normalize(vec3(-z*.7+j*2.,1.))));float fl=pow(max(0.,sin(id*2.4+t*4.)),18.);return c*(.20+.85*e+.45*s*s)*(1.-.45*smoothstep(.78,1.,d))+fl*.8*(1.-d);}
float Hh(vec2 p){vec2 s=sdf(p);float e=.42*mx;if(mat<7.5)return .16*sqrt(clamp(s.g/mx*1.5,0.,1.));if(mat<8.5)return max(0.,s.r)*.66;if(mat<9.5)return .015;if(mat<10.5)return .08*sqrt(clamp(s.g/mx*1.5,0.,1.));if(mat<11.5)return min(max(0.,s.r)*.8,.36*mx);float x=clamp(1.-2.*s.r/e,-1.,1.);return s.r<e?.02+.07*sqrt(max(0.,1.-x*x)):.01+min((s.r-e)*.55,.20*mx);}
vec4 ov(vec4 a,vec4 b){return a*(1.-b.a)+b;}
vec4 tube(float x,float r,vec3 c){x=abs(x);float a=1.-smoothstep(r-w,r+w,x);return vec4(mix(c,vec3(1.),.85*pow(max(0.,1.-x/r),1.2))*a,a);}
void main(){gl_FragColor=vec4(0.);vec2 q=(vec2(u.x,1.-u.y)*R-C)/sc;vec3 E=vec3(0.,0.,ez),ro=(E-O)*M,rd=(vec3(q,0.)-E)*M,p,col=vec3(0.);float A=1.;V=normalize(E-vec3(q,0.));
  if(mat<5.5){/* drawn with light only */float k=-ro.z/rd.z;if(k<.3||k>3.)return;p=ro+rd*k;if(p.x<cut.x||p.y<cut.y||p.x>cut.z||p.y>cut.w)return;p.xy=wp(p.xy);float s=sdf(p.xy).r;if(s<-.16)return;vec3 g=mix(c1,c2,clamp(.42-p.y*.8,0.,.75));float sw=exp(-pow((p.x*.8+p.y*.45-(mod(t*.85,2.6)-1.3))*3.6,2.)),r=mat<1.5?.0135:.0115;vec4 o=vec4(g*exp(-abs(s)/.030)*.42,0.);o.a=o.r*.2;
    if(mat>2.5&&s>0.){o=ov(o,vec4(c1*.10,.30));if(mat<3.5){for(int j=0;j<2;j++){vec2 z=p.xy*(26.+15.*float(j)),i=floor(z);vec2 f=fract(z)-.5-(h2(i)-.5)*.5;float b=pow(max(0.,.5+.5*sin(h1(i+5.)*TAU+t*(2.+5.*h1(i+9.)))),5.);o.rgb+=mix(g,vec3(1.),b*.7)*(.12+1.3*b)*exp(-dot(f,f)*(30.-14.*b));}}
      else if(mat<4.5){float y=p.y*62.;o.rgb+=g*(.12+.75*smoothstep(.25,.95,.5+.5*cos(y*TAU*.5)))*(.45+.55*smoothstep(.2,1.,sin(p.y*5.-t*4.)));}
      else{o=ov(o,tube(s-.30*mx,.0095,mix(g,c2,.4))*.95);o=ov(o,tube(s-.60*mx,.0085,mix(c2,vec3(1.),.5))*.9);}}
    if(mat>.5&&mat<1.5)o=ov(o,tube(s-.40*mx,.0075,g)*.75);
    if(mat>1.5&&mat<2.5){vec4 z=texture2D(t1,p.xy/SZ+.5);o=ov(o,tube(s,.0055,g)*.45);if(z.b>0.){float d=length(p.xy-z.xy)/z.b,b=.55+.45*sin(z.a*.9-t*7.);o=ov(o,vec4(mix(g,vec3(1.),(1.-d)*b),1.)*(1.-smoothstep(.75,1.05,d))*(.55+.45*b));}}
    else o=ov(o,tube(s,r,mix(g,vec3(1.),sw*.6)));
    o.rgb*=1.+sw*.5;col=o.rgb;A=min(1.,o.a);float th=.2+.35*vn(p.xy*7.)+.28*(p.x+.5),fv=form*1.5-.2;float vis=smoothstep(th-.05,th+.05,fv);gl_FragColor=vec4(col*vis,A*vis)*al;return;}
  /* a body: walk along the ray, as far as the distance to the edge allows */
  vec3 ir=1./rd,a1=(vec3(cut.xy,-dz-.18)-ro)*ir,a2=(vec3(cut.zw,dz+.18)-ro)*ir,mn=min(a1,a2),mm=max(a1,a2);float k0=max(max(mn.x,mn.y),mn.z),k1=min(min(mm.x,mm.y),mm.z);if(k1<k0)return;
  float k=k0,best=-9.,kb=k0,lx=length(rd.xy)+1e-4,lz=abs(rd.z)+1e-4,sh=0.,sd=0.;bool hit=false;for(int i=0;i<30;i++){p=ro+rd*k;vec2 b=wp(p.xy);sd=sdf(b).r;sd=min(sd,min(min(p.x-cut.x,cut.z-p.x),min(p.y-cut.y,cut.w-p.y)));sh=dz+Hh(b)-abs(p.z);float f=min(sd,sh);if(f>best){best=f;kb=k;}if(f>0.){hit=true;break;}k+=max(sd<0.?-sd/lx*.97:-sh/lz*.72,.0042/ez);if(k>k1)break;}
  if(!hit){A=smoothstep(-1.3*w,0.,best);if(A<.02)return;p=ro+rd*kb;sd=0.;sh=dz-abs(p.z);}
  float pz=p.z;vec4 f4=vec4(p.xy-cut.xy,cut.zw-p.xy);float cd=min(min(f4.x,f4.y),min(f4.z,f4.w));p.xy=wp(p.xy);vec2 e=vec2(.006,0.);vec2 gr=vec2(sdf(p.xy+e.xy).r-sdf(p.xy-e.xy).r,sdf(p.xy+e.yx).r-sdf(p.xy-e.yx).r);gr/=length(gr)+1e-4;if(cd<sdf(p.xy).r)gr=cd==f4.x?vec2(1.,0.):cd==f4.y?vec2(0.,1.):cd==f4.z?vec2(-1.,0.):vec2(0.,-1.);/* the face of a cut */bool side=sd<sh&&abs(pz)<dz+.012;float zs=pz<0.?-1.:1.;
  vec3 n=side?vec3(-gr,0.):normalize(vec3(-(Hh(p.xy+e.xy)-Hh(p.xy-e.xy))/.012,-(Hh(p.xy+e.yx)-Hh(p.xy-e.yx))/.012,zs));vec3 nw=M*n;float en=env(rf(nw)),fr=pow(1.-abs(dot(nw,V)),3.),dif=max(0.,dot(nw,normalize(vec3(.85*sin(t*1.35+.5),-.6,.7))));vec3 g=inn>4.5&&inn<5.5?rainbow(p.xy):mix(c1,c2,clamp(.25-p.y*.7,0.,.55));float s=sdf(p.xy).r;
  vec4 z=texture2D(t1,p.xy/SZ+.5);vec2 l=(p.xy-z.xy)/max(z.b,1e-4);float dl=length(l),on=z.b>0.&&!side?1.-smoothstep(1.-w/max(z.b,1e-4),1.,dl):0.;
  if(side){col=metal(env(rf(nw))*.85+.035*sin(pz*150.))*(.55+.45*smoothstep(-dz,dz,pz));if(mat<7.5)col=g*(.3+.8*en);}
  else if(mat<7.5){vec3 c=g;if(mat>6.5){float f=vn(p.xy*4.5+vec2(sin(t*1.1),t*1.8)),h=vn(p.xy*8.+vec2(-t*1.6,t)+f*2.);c=mix(c1,c2,smoothstep(.35,.85,f*.6+h*.5));n.xy+=(f-.5)*.35;nw=M*normalize(n);en=env(rf(nw));}
    col=c*(.26+.50*dif)+c*c*.30*(1.-abs(nw.y))+mix(c,vec3(1.),.55)*pow(en,2.2)*.62+c2*fr*.55;}
  else if(mat<8.5)col=metal(en*.95+.10*dif);
  else if(mat<9.5){col=metal(en*.55)*.55;vec3 c=z.a>0.&&h1(vec2(z.a,1.))<.30?mix(c1,vec3(1.),.15):mix(c2,vec3(1.),.6);col=mix(col,stone(l,z.a,c),on);}
  else if(mat<10.5){col=metal(en*.8+.12)*.92;if(on>0.){vec3 m=vec3(l,sqrt(max(0.,1.-dl*dl)));vec3 mw=M*m;float ep=env(rf(mw));vec3 c=mod(z.a,5.)<.5?mix(c1,vec3(1.),.25):vec3(.98,.92,.89);vec3 pc=c*(.42+.55*max(0.,dot(mw,normalize(vec3(.5*sin(t*1.35),-.7,.7)))))+.10*cos(vec3(0.,2.1,4.2)+mw.x*3.+mw.y*4.)+pow(ep,3.)*.42;col=mix(col,pc*(1.-.45*pow(dl,6.)),on);}}
  else if(mat<11.5){float a=(floor(atan(n.y,n.x)/TAU*14.)+.5)/14.*TAU,f=length(n.xy);vec3 m=f>.1?normalize(vec3(cos(a)*f,sin(a)*f,n.z)):n;col=gem(p.xy,m,inn>4.5?g:inn>3.5?mix(vec3(.72,.86,1.),vec3(1.),.4):g1);col+=vec3(1.)*.45*(1.-smoothstep(0.,.010,abs(s-.45*mx)))+mix(g1,vec3(1.),.7)*.6*(1.-smoothstep(0.,.012,s));}
  else{/* gold with the stone inside it */float ee=.42*mx;if(s<ee){col=metal(en+.08*dif);if(on>0.){vec3 c=inn>5.5&&mod(z.a,3.)>1.5?(mod(z.a,9.)<3.?vec3(1.,.10,.22):mod(z.a,9.)<6.?vec3(.12,.36,1.):vec3(.06,.86,.42)):vec3(1.);col=mix(col*.55,stone(l,z.a,c),on);}}
    else if(inn>.5&&inn<1.5){col=vec3(.05,.02,.14)+vec3(.42,.16,.75)*pow(vn(p.xy*5.+t*.4),2.)+vec3(.15,.35,.9)*pow(vn(p.xy*4.-t*.5+7.),2.5);for(int j=0;j<2;j++){vec2 y=p.xy*(30.+18.*float(j)),i=floor(y);vec2 f=fract(y)-.5-(h2(i)-.5)*.5;float b=pow(max(0.,.5+.5*sin(h1(i+5.)*TAU+t*6.*h1(i+9.))),4.);col+=mix(vec3(1.,.75,1.),vec3(1.),b)*b*1.5*exp(-dot(f,f)*26.);}col+=pow(en,3.)*.35;}
    else if(inn>1.5&&inn<3.5){float f=vn(p.xy*5.+vec2(0.,t*(inn>2.5?2.6:1.2))),h=vn(p.xy*9.+vec2(t*.7,t*(inn>2.5?3.4:1.6))+f*2.2);float m=smoothstep(.25,.85,f*.55+h*.55);col=inn>2.5?mix(vec3(.55,.04,0.),mix(vec3(1.,.42,.02),vec3(1.,.95,.55),smoothstep(.45,1.,m)),smoothstep(0.,.55,m)):mix(vec3(.01,.14,.42),mix(vec3(.08,.62,.95),vec3(.92,1.,1.),smoothstep(.55,1.,m)),smoothstep(0.,.6,m));col+=pow(en,3.)*.4;}
    else if(inn>5.5){col=metal(en*.6)*.5;col=mix(col,stone(l,z.a,vec3(1.)),on);}
    else col=gem(p.xy,n,inn>4.5?g:inn>3.5?mix(vec3(.72,.86,1.),vec3(1.),.4):g1);
    col*=.30+.70*smoothstep(0.,.014,abs(s-ee));}
  if(!side)col+=col*.55*exp(-pow((p.x*.8+p.y*.45-(mod(t*.85,2.6)-1.3))*4.5,2.));
  /* it grows out of the lights along a glowing edge, and goes back into them the same way */
  float th=.16+.42*vn(p.xy*6.)+.26*(p.x+.5),fv=form*1.5-.2,vis=smoothstep(th-.03,th+.03,fv);col+=mix(c2,vec3(1.),.5)*1.6*exp(-abs(fv-th)*11.)*(1.-smoothstep(.96,1.,form));A*=vis;gl_FragColor=vec4(min(col,vec3(1.35))*A,A)*al;}`;
/* (the programs are not asked for their result here, so the phone can make them in the background; ready() below waits for them) */
{const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},
  prog=(v,f)=>{const p=gl.createProgram(),l={};gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision highp float;'+f));['p','s','c'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return{p,u:n=>l[n]??(l[n]=gl.getUniformLocation(p,n))}},
  q='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}',h='varying vec2 u;uniform sampler2D t0,t1,t2,t3,t4;uniform vec2 d;uniform float k,t;';
  K={num:g2&&prog(q,NUM),pt:prog('attribute vec2 p;attribute float s;attribute vec4 c;uniform vec2 R;varying vec4 v;void main(){gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=s;v=c;}',
      'varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q),I=v.a;if(d>1.)discard;if(I>9.){float r=sqrt(d);gl_FragColor=vec4(v.rgb*(I-10.)*smoothstep(1.,.88,r)*(.5+.5*smoothstep(.4,.95,r)),1.);return;}float k=exp(-d*17.),h=exp(-d*4.2)*(1.-d),f=I>1.5?(exp(-abs(q.x)*26.-abs(q.y)*3.2)+exp(-abs(q.y)*26.-abs(q.x)*3.2))*(1.-d):0.;gl_FragColor=vec4((v.rgb*(h*.30+k*1.15+f*.7)+vec3(k*.14+f*.45))*I,1.);}'),
    trail:prog(q,h+'void main(){gl_FragColor=vec4(max(texture2D(t0,u).rgb*k-.007,texture2D(t1,u).rgb),1.);}'),
    pre:prog(q,h+'vec3 b(vec2 p){return texture2D(t0,p).rgb+max(vec3(0.),texture2D(t1,p).rgb-.52)*1.25*k;}void main(){gl_FragColor=vec4(.25*(b(u+d)+b(u-d)+b(u+vec2(d.x,-d.y))+b(u+vec2(-d.x,d.y))),1.);}'),
    down:prog(q,h+'void main(){gl_FragColor=.25*(texture2D(t0,u+d)+texture2D(t0,u-d)+texture2D(t0,u+vec2(d.x,-d.y))+texture2D(t0,u+vec2(-d.x,d.y)));}'),
    blur:prog(q,h+'void main(){gl_FragColor=texture2D(t0,u)*.227+(texture2D(t0,u+d*1.385)+texture2D(t0,u-d*1.385))*.316+(texture2D(t0,u+d*3.231)+texture2D(t0,u-d*3.231))*.0705;}'),
    rays:prog(q,h+'void main(){vec2 s=(d-u)*.052,q=u;vec3 c=vec3(0.);float w=1.;for(int i=0;i<18;i++){q+=s;c+=texture2D(t0,q).rgb*w;w*=.91;}gl_FragColor=vec4(c*.085,1.);}'),
    last:prog(q,h+`uniform float sea,hit,mir;uniform vec2 w,asp;uniform vec3 col;
      void main(){vec2 v=(u-d)*asp;float R=length(v),o=exp(-pow((R-w.x)/.045,2.))*w.y;vec2 U=u-v/(R+.001)*o*.04/asp;
      vec3 c=texture2D(t0,U).rgb*1.05+texture2D(t1,U).rgb*1.10+col*(o*.30+hit*(exp(-R*R*16.)*.9+exp(-abs(v.y)*70.-abs(v.x)*2.6)*1.3))+max(vec3(0.),texture2D(t2,u).rgb*.85+texture2D(t3,u).rgb*k*.6-.05);float y=sea-u.y;
      if(y>0.){float z=1./(y+.035),a=sin(z*2.1+t*2.2+u.x*5.)*.010+sin(z*4.7-t*3.1+u.x*17.)*.006,s=.3+y*7.;vec3 r=vec3(0.);for(int i=0;i<6;i++){float f=float(i);vec2 q=vec2(u.x+a*s*(1.+f*.22),sea+y*1.55+f*.010*s);r+=(texture2D(t0,q).rgb*.55+texture2D(t1,q).rgb*1.1+texture2D(t4,q).rgb*.42)/6.;}
        float g=.55+.75*smoothstep(-.2,1.,sin(z*3.4+t*2.6+sin(u.x*14.+t)*1.4));c+=(r*1.25+texture2D(t2,vec2(u.x,sea+y)).rgb*.35)*mir*g*smoothstep(.0,.012,y)*smoothstep(sea,sea*.35,y);}
      c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.45));c=1.-exp(-c*1.15);float m=max(c.r,max(c.g,c.b));vec4 N=texture2D(t4,U);gl_FragColor=vec4(N.rgb+c*(1.-.62*N.a),max(m*.8,N.a));}`)};
  K.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,K.pb);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);K.qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,K.qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  if(g2){const T=gl.TEXTURE_2D,mk=f=>{const t=gl.createTexture();gl.bindTexture(T,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(T,a,b);return{t}};K.sd=mk(gl.LINEAR);K.st=mk(gl.NEAREST)}}
const load=sh=>{const T=gl.TEXTURE_2D;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,K.sd.t);gl.texImage2D(T,0,gl.RG16F,NW,NH,0,gl.RG,gl.FLOAT,sh.T);gl.bindTexture(T,K.st.t);gl.texImage2D(T,0,gl.RGBA32F,NW,NH,0,gl.RGBA,gl.FLOAT,sbuf)};
const tex=(w,h)=>{w=max(1,round(w));h=max(1,round(h));const t=gl.createTexture(),f=gl.createFramebuffer(),T=gl.TEXTURE_2D;gl.bindTexture(T,t);gl.texImage2D(T,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,t,0);return{t,f,w,h}};
const wipe=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)};
const pass=(P,o,ins,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);gl.viewport(0,0,o?o.w:cv.width,o?o.h:cv.height);gl.useProgram(P.p);ins.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.uniform1i(P.u('t'+i),i)});for(const n in set||{}){const v=set[n];v.length>8?gl.uniformMatrix3fv(P.u(n),false,v):v.length>3?gl.uniform4f(P.u(n),...v):v.length>2?gl.uniform3f(P.u(n),v[0],v[1],v[2]):v.length?gl.uniform2f(P.u(n),v[0],v[1]):gl.uniform1f(P.u(n),v)}gl.drawArrays(gl.TRIANGLES,0,3)};
/* every piece turns about its own point c, is moved, and then the whole sways as one; a piece that comes out of the sea is cut off at the waterline */
function solid(S,t){wipe(F.n);if(form<=0||!S.now.length)return;const G=rest(t),R=S.R*S.z;gl.enable(gl.SCISSOR_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const L=S.now.map(({cut,c,s})=>{const k=max(.02,s.k??1),M=mul(G,rot(s.a||0,s.b||0,s.g||0)),X=c[0]+(s.x||0),Y=c[1]+(s.y||0);return{cut,c,k,M,al:s.al??1,sea:s.sea,P:[G[0]*X+G[1]*Y,G[3]*X+G[4]*Y+restY(t),G[6]*X+G[7]*Y]}}).sort((a,b)=>a.P[2]-b.P[2]);
  for(const{cut,c,k,M,al,sea,P}of L){if(al<.01)continue;const sc=R*k,q=[(cut[0]+cut[2])/2-c[0],(cut[1]+cut[3])/2-c[1]],f=1/(1-P[2]*.26),X=W/2+(P[0]+(M[0]*q[0]+M[1]*q[1])*k)*R*f,Y=S.cy+(P[1]+(M[3]*q[0]+M[4]*q[1])*k)*R*f,r=(hypot(cut[2]-cut[0],cut[3]-cut[1])*.68+.1)*sc*max(1,f);
    const x0=max(0,floor((X-r)*dp)),x1=min(cv.width,ceil((X+r)*dp)),y0=max(sea?round(H*SEA*dp):0,floor((H-Y-r)*dp)),y1=min(cv.height,ceil((H-Y+r)*dp));if(x1<=x0||y1<=y0)continue;gl.scissor(x0,y0,x1-x0,y1-y0);
    pass(K.num,F.n,[K.sd,K.st],{...S.num.u,R:[W,H],C:[W/2,S.cy],sc,w:1/(sc*dp),t,form,al,cut,ez:3.85/min(1,k),M:[M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8]],O:[0,3,6].map((i,j)=>P[j]/k-M[i]*c[0]-M[i+1]*c[1])})}
  gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
function paint(S,t,dt){gl.bindFramebuffer(gl.FRAMEBUFFER,F.s.f);gl.viewport(0,0,F.s.w,F.s.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(K.pt.p);gl.uniform2f(K.pt.u('R'),W,H);gl.bindBuffer(gl.ARRAY_BUFFER,K.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf.subarray(0,bn*7));
  [[0,2,0],[1,1,8],[2,4,12]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o)});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,bn);gl.disable(gl.BLEND);
  gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.bindBuffer(gl.ARRAY_BUFFER,K.qb);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const B=(a,b,w)=>{pass(K.blur,b,[a],{d:[w/a.w,0]});pass(K.blur,a,[b],{d:[0,w/a.h]})};if(K.num)solid(S,t);
  pass(K.trail,F.b,[F.a,F.s],{k:(t<S.hit+.1||t>S.th||AC>0?.86:.70)**(dt*60)});[F.a,F.b]=[F.b,F.a];pass(K.pre,F.q,[F.a,F.n],{d:[1/F.a.w,1/F.a.h],k:S.num.u.mat<6?1.5:1});B(F.q,F.q2,1);pass(K.down,F.e,[F.q],{d:[1/F.q.w,1/F.q.h]});B(F.e,F.e2,1);B(F.e,F.e2,1.6);
  const h=t-S.land(t),on=h>0&&!calm?S.fx:0;pass(K.rays,F.r,[F.q],{d:[.5,1-S.cy/H]});pass(K.last,null,[F.a,F.q,F.e,F.r,F.n],{k:S.ray*sm(.3,1.6,t)*(1+on*.7*exp(-h*3)),t,sea:SEA,mir:S.mir,d:[.5,1-S.cy/H],asp:[1,H/W],hit:on*exp(-h*5)*(S.royal?.42:.6),w:[.1+1.1*eo(clamp(h/1.2)),on*clamp(1-h/1.2)**1.5],col:S.royal?[1,.86,.55]:mixc(S.k2,[1,1,1],.2)})}
const dot=(x,y,s,r,g,b,i)=>{if(bn>=MAXN||i<.01||x<-40||y<-40||x>W+40||y>H+40)return;const o=bn++*7;buf[o]=x;buf[o+1]=y;buf[o+2]=s*dp;buf[o+3]=r;buf[o+4]=g;buf[o+5]=b;buf[o+6]=i};
/* ---------- a group of lights: [x, y, z, colour (0–1 or hex), brightness, size]; y goes down ---------- */
const PRE=new Set([5,6,7,8,9,11,12]);
function group(o){const a=o.pts,n=a.length,c1=hx(o.c1),c2=hx(o.c2),P=new Float32Array(n*8),D0=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n);
  a.forEach((p,i)=>{let c=p[3];if(c==null)c=clamp(.5-p[1]*.95);const h=hash(i+n),k=o.rb&&p[3]==null?[0,.33,.67].map(j=>.55+.45*cos(TAU*(p[0]*.42-p[1]*.24-j+.1))):typeof c==='string'?hx(c):mixc(c1,c2,clamp(c+(h-.5)*.2)*.8);
    P.set([p[0],p[1],p[2],k[0],k[1],k[2],p[4],p[5]],i*8);A[i]=hash(i*1.7+3);B[i]=hash(i*2.3+91);D0[i]=o.ar===14?(p.s??(p[0]+1)/2)*.95+A[i]*.05:o.ar===2?(1-(p[0]+1)/2)*(o.span||.9)+A[i]*.08:PRE.has(o.ar)?.75+A[i]*.35:A[i]*(o.span||.6)});
  return Object.assign({t0:0,ar:0,ex:0,dur:.95,dim:1,size:6.4,mo:'none',star:.984},o,{n,P,D0,A,B})}
let px=0,py=0,zoom=1,gap=.01,copies=1;
/* the third act: the lights fly out and come home, in one of five ways: a burst, a whirl, a fountain, a ring, two waves */
function scatter(G,a,b,t){const e=AC,g=a*TAU;switch(G.act){case 0:{const r=e*G.S*zoom*(.4+1.5*b);px+=cos(g)*r;py+=sin(g)*r*.85;break}case 1:{const q=e*(2+2*b),r=1+e*(.2+1.1*a),c=cos(q),s=sin(q),x=px;px=(x*c-py*s)*r;py=(x*s+py*c)*r*.9;break}case 2:py-=e*H*.27*(.15+b);px+=sin(g+t*6)*e*W*.13+px*e*.4;break;case 3:{const h=g+t*4,r=G.S*zoom*(1.02+.16*b),m=min(1,e*1.3);px+=(cos(h)*r-px)*m;py+=(sin(h)*r-py)*m;break}default:px+=(px<0?-1:1)*e*W*.24*(.2+a);py+=sin(px*.025+t*7)*e*75*(.4+b)}}
function place(G,i,t,m){const u=clamp((t-G.D0[i])/G.dur),a=G.A[i],b=G.B[i];let br=PRE.has(G.ar)?sm(0,.35,t-a*.2):sm(0,.18,u);if(!br)return 0;
  const j=i*8,P=G.P;let x=P[j],y=P[j+1];const z=P[j+2];  const q0=m[12]*G.S*zoom/(1-(m[6]*x+m[7]*y+m[8]*z+m[11])*.26),fx=(m[0]*x+m[1]*y+m[2]*z+m[9])*q0,fy=(m[3]*x+m[4]*y+m[5]*z+m[10])*q0,S=G.S*zoom,w=u*u*(3-2*u),v=1-u;let ax,ay;
  if(u>=1){px=fx;py=fy;if(G.body&&AC>0)scatter(G,a,b,t)}else{switch(G.ar){
    case 0:ax=fx*1.5+(a-.5)*W*.5+sin(t*3+b*6)*12;ay=H*(1-SEA)-G.cy;px=ax+(fx-ax)*w;py=ay+(fy-ay)*eo(u);break;
    case 1:{const q=v*v*5,r=1+v*v*3.2,c=cos(q),s=sin(q);px=(fx*c-fy*s)*r;py=(fx*s+fy*c)*r;break}
    case 2:ax=W*.6;ay=-H*.2+sin(u*7+a*3)*30;px=ax+(fx-ax)*eo(u);py=ay+(fy-ay)*w;break;
    case 3:px=fx+(a-.5)*30*v;py=fy-H*.62*(1-eo(u));break;
    case 4:ax=(i%2?1:-1)*W*.66;ay=(b-.5)*90+sin(u*7+a*4)*60;px=ax+(fx-ax)*eo(u);py=ay+(fy-ay)*w;break;
    case 5:{const r=eo(clamp(t/.7)),q=clamp((t-.7)/.9),g=a*TAU,R=S*1.5*eo(clamp(q*1.8))*(.4+.6*b),m=sm(.35,1,q);px=(1-m)*(cos(g)*R+(a-.5)*8)+m*fx;py=(1-m)*(sin(g)*R+H*.6*(1-r)+(b-.5)*30*(1-r))+m*fy;break}
    case 6:{const g=a*TAU+t*3.2,R=W*(.36+.05*b);ax=cos(g)*R;ay=sin(g)*R*.36;px=ax+(fx-ax)*w;py=ay+(fy-ay)*w;break}
    case 7:ax=(a*1.3-.65)*W;ay=sin(ax*.022+t*4.5)*42+(b-.5)*22;px=ax+(fx-ax)*w;py=ay+(fy-ay)*w;break;
    case 8:{const q=1-2*b,r=sqrt(1-q*q),g=a*TAU+t*2,R=W*.27;ax=cos(g)*r*R;ay=q*R;br*=.55+.45*sin(g);px=ax+(fx-ax)*w;py=ay+(fy-ay)*w;break}
    case 9:ay=(a-.5)*H*.72;{const g=ay*.024+t*4.5+(i%2)*PI;ax=cos(g)*W*.19}px=ax+(fx-ax)*w;py=ay+(fy-ay)*w;break;
    case 10:px=fx+sin(u*10+a*6)*46*v;py=fy-H*.62*v*(.3+.7*v)-(1-w)*20;break;
    case 11:{const N=G.num,q=N[i%N.length];ax=q[0];ay=q[1];px=ax+(fx-ax)*w;py=ay+(fy-ay)*w;break}
    case 12:ax=(a-.5)*W*1.05;ay=(b-.5)*H*.9;br*=u>0?1:.35+.65*abs(sin(t*3+a*40));px=ax+(fx-ax)*w;py=ay+(fy-ay)*w;break;
    case 14:px=fx+(a-.5)*20*v*v;py=fy+(b-.5)*20*v*v-8*v;break;
    default:ax=(a-.5)*W*.8*u;ay=H*.6-H*1.6*u+H*.95*u*u;{const m=sm(.42,1,u);px=ax+(fx-ax)*m;py=ay+(fy-ay)*m}}}
  const q=clamp((t-G.th-(G.ex===3||G.ex===5?(.5+(G.ex===3?1:-1)*px/W*.8)*.35:a*.3))/1.05);
  if(q>0){const e=q*q;switch(G.ex){case 0:py-=e*H*.55;px+=sin(q*6+a*6)*18*q;break;case 1:py+=e*H*.6;px+=(a-.5)*90*q;break;case 2:{const r=1-eo(q),g=q*5,c=cos(g),s=sin(g),x=px;px=(x*c-py*s)*r;py=(x*s+py*c)*r;break}case 3:px-=e*W*1.25;py+=(a-.5)*50*q;break;case 4:{const g=a*TAU,R=S*2.2*eo(q)*(.3+b);px+=cos(g)*R;py+=sin(g)*R+e*70;break}case 5:px+=e*W*.7*(.4+a);py-=sin(q*3+b*5)*50*q;break}br*=(1-q)**1.2}
  return br}
/* a slow phone gets fewer lights in flight and a smaller picture, so the show stays smooth */
let lod=LOD,slow=16,prev=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,pace=now=>{const d=now-prev;prev=now;if(d>200)return .016;slow+=(d-slow)*.06;if(slow>37&&lod<2){lod++;slow=16}return min(.05,d/1000)};
function draw(G,T){const t=T-G.t0;if(t<0||t>G.th+1.45)return;const P=G.P,sw=((t*.85)%2.6)-1.3,N=[],hide=G.body&&K&&K.num?form:0;for(let k=0;k<copies;k++)N.push(pose(G.mo,t-k*gap));
  for(let i=0;i<G.n;i++){const j=i*8,a=G.A[i],b=G.B[i],star=a>G.star;if(hide>.98&&(!star||busy))continue;const m=t<G.D0[i]+G.dur||t>G.th||G.body&&AC>0?copies:1;
    for(let k=0;k<m;k++){let I=place(G,i,t-k*gap,N[k]);if(!I)continue;I*=P[j+6]*G.dim*(m>1?G.fly||.30:1)*(star?1:1-hide);let s=G.size*P[j+7];const d=P[j]*.8+P[j+1]*.45-sw;I*=.66+.34*sin(t*5.5+b*40)+(k?0:1.1*exp(-d*d*36));
      if(star&&!k){const f=max(0,sin(t*4+b*30));if(hide){I=1.8*f*hide+I*(1-hide);s*=1+3*f}else{I*=1+2.4*f;s*=1+2.4*f}}else I=min(I,1.45);dot(G.cx+px,G.cy+py,s,P[j+3],P[j+4],P[j+5],I)}}}
/* one firework: gold ones hang and fall like a willow */
function boom(f,T){const t=T-f.t0,L=f.willow?2.4:1.6;if(t<(f.up?-.55:0)||t>L)return;if(t<0){const u=1+t/.55;dot(f.x+sin(u*9)*2,H*(1-SEA)+(f.y-H*(1-SEA))*eo(u),6,1,.9,.6,1);return}
  const R=f.R*(1-exp(-3*t)),e=(1-t/L)**1.3;if(f.pts)f.pts.forEach((p,i)=>dot(f.x+p[0]*R,f.y+p[1]*R+24*t*t,5.4,...(t>.14&&i%4?f.c:[1,1,.9]),e*1.5*(.75+.35*sin(t*24+i))));else for(let i=0;i<f.n;i++){const a=hash(i+f.s),b=hash(i*3+f.s),q=1-2*b,r=sqrt(1-q*q),g=a*TAU,h=.86+.14*hash(i*7);dot(f.x+cos(g)*r*R*h,f.y+q*R*h+(f.willow?46:30)*t*t,6,...(t>.22?f.c:[1,1,.9]),e*(f.willow?.7+.5*sin(t*30+i):1.1))}
  if(t<.16)dot(f.x,f.y,60*(1-t/.16)+14,...f.c,1.2)}
/* a comet circles the number, in front of it and behind it, drawing a tail of light */
function comet(o,t,S){const on=sm(1.1,1.8,t)*(1-sm(S.th-.1,S.th+.4,t));if(on)for(let k=0;k<90;k++){const g=o.a+t*o.v-k*.020*Math.sign(o.v),q=k/90,x=cos(g)*o.r*W,y=sin(g)*o.r*W*.30,c=cos(o.tilt),s=sin(o.tilt),z=sin(g);dot(W/2+x*c-y*s+(hash(k)-.5)*9*q,S.cy+x*s+y*c+(hash(k*3)-.5)*9*q,(k?9*(1-q)+2.5:20)*(1+.22*z),...(k<6?[1,1,.95]:o.c),on*(1-q)**1.5*(z<0?.55:1.25))}}
/* small copies of the same number perform round the big one, in one of twelve formations */
function troupe(o,t,S){const on=sm(o.t0,o.t0+.7,t)*(1-sm(S.th-.1,S.th+.5,t));if(!on)return;const n=lod?ceil(o.n/2):o.n,ct=cos(o.tilt),st=sin(o.tilt),fr=v=>v-floor(v),mid=d=>sm(0,.16,d)*(1-sm(.84,1,d));
  for(let k=0;k<n;k++){const q=k/n,a=hash(k*3.3+S.L),b=hash(k*7.1+S.L*2),g=q*TAU+t*o.v,sd=k%2?1:-1;let x=0,y=0,z=.2,e=1,s=1;switch(o.f){
    case 0:{const X=cos(g)*.425*W,Y=sin(g)*.155*W;z=sin(g);x=X*ct-Y*st;y=X*st+Y*ct;break}/* a ring */
    case 1:{const d=fr(q+t*.12),h=q*TAU*2+t*o.v*1.5;z=sin(h);x=cos(h)*.40*W;y=(.34-d*.68)*H;e=mid(d);break}/* a winding stair */
    case 2:{const d=fr(a+t*.17*(.7+.6*b));x=(q+.5/n-.5)*W*.96;y=(d*.86-.36)*H;z=b*2-1;e=mid(d);break}/* falling */
    case 3:{const d=fr(a+t*.13*(.7+.6*b));x=(q+.5/n-.5)*W*.92+sin(t*2+k)*14;y=(.44-d*.80)*H;z=b*2-1;e=mid(d);break}/* rising like lanterns */
    case 4:{const h=PI*(1.02+.96*k/max(1,n-1));x=cos(h)*.415*W;y=sin(h)*.43*W;s=.85+.45*max(0,sin(t*5-k*.8));e=sm(o.t0+k*.09,o.t0+k*.09+.3,t);break}/* a crown over it, lighting one by one */
    case 5:x=cos(g)*.415*W;y=sin(g)*.415*W;s=.95;break;/* a wheel */
    case 6:{const d=fr(q+t*.10*sd);x=(d-.5)*W*1.1;y=k%2?.315*H:-.235*H;s=1.1;e=mid(d);break}/* two rows passing each other */
    case 7:{const d=fr(q+t*.30),h=k*2.4+S.L;x=cos(h)*d*d*.72*W;y=sin(h)*d*d*.72*W;s=.2+2.1*d*d;z=d*2-1;e=mid(d);break}/* flying out of the depth */
    case 8:{const j=k>>1,d=o.t0+j*.2;x=sd*.405*W+sin(t*3+j)*5;y=(.27-j*.115)*H-30*(1-sm(d,d+.4,t));e=sm(d,d+.25,t);s=1.05+.2*max(0,sin(t*5-j));break}/* two towers built up */
    case 9:z=cos(g);x=sin(g)*.42*W;y=sin(2*g)*.24*W;break;/* a figure of eight */
    case 10:{const d=1-fr(q+t*.15),h=q*TAU*2+t*1.6+d*4;x=cos(h)*d*.62*W;y=sin(h)*d*.62*W;s=.35+.95*d;e=mid(d);break}/* a whirl drawn inwards */
    default:{const d=fr(q+t*.27);x=(a-.5)*1.15*W*d;y=(.40-(2.35+.8*b)*d*(1-d))*H;s=1.05;e=mid(d)}}/* thrown up from the sea */
    s*=o.s*(1+.25*z)*(.4+.6*on);const w=s*cos(.75*sin(t*2.2+k*1.7)),I=on*e*(z<-.05?.45:1.05),c=o.c[k%o.c.length];if(I>.02)for(let i=0;i<o.pts.length;i++){const p=o.pts[i];dot(W/2+x+p[0]*w,S.cy+y+p[1]*s,3.9+z,c[0],c[1],c[2],I*(.7+.5*sin(t*7-i*.12+k)))}}}
/* a pattern of light turns on the water under it; the number of its petals changes with the level */
function floorL(o,t,S){const on=sm(.9,1.6,t)*(1-sm(S.th,S.th+.5,t));if(!on)return;const Y=H*(1-SEA*.5),R=o.r*W*(.5+.5*eo(clamp(t-.9)));for(let j=0;j<4;j++){const m=[60,120,170,90][j],r0=[.36,.62,.88,1.08][j],w=[0,.16,.11,.02][j],d=j%2?-1:1,c=o.c[j%o.c.length];for(let i=0;i<m;i++){const g=i/m*TAU,r=R*r0*(1+w*cos(o.n*g*(j===2?2:1))),q=g+t*.4*d;dot(W/2+cos(q)*r,Y+sin(q)*r*.24,5,c[0],c[1],c[2],on*(.32+.95*max(0,sin(g*3*d-t*5+j))))}}}
/* light thrown up from the ground, or falling from above */
function jets(e,T){const t=T-e.t0;if(t<0||t>e.th+.9)return;const on=sm(0,.6,t)*(1-sm(e.th,e.th+.8,t)),c=e.c;for(let i=0;i<e.n;i++){const a=hash(i+5),b=hash(i*3+2),q=(t*e.v*(.8+.4*a)+b)%1;let x,y,I=on*(1-q)*(.6+.4*sin(t*20+i));if(e.kind==='rain'){x=a*W+sin(t*2+i)*12;y=(q*1.1-.05)*H;I=on*.9*sin(PI*q)*(.4+.6*abs(sin(t*4+i*1.7)))}else if(e.kind==='ember'){x=W*.5+(a-.5)*W*.9+sin(t*3+i)*16;y=H*.86-q*H*.72;I*=.9}else{const X0=e.xs[i%e.xs.length]*W,h=e.h*H*(.75+.35*a);x=X0+(b-.5)*e.w*W*q*(1+q);y=e.y*H-h*4*q*(1-q)*.98;I=on*(.35+.65*sin(PI*min(1,q*1.1)))}const k=c[i%c.length];dot(x,y,e.size||5.6,k[0],k[1],k[2],I)}}
/* a ring of light runs over the sea · soft lights far in front of the eye */
function wave(o,T){const q=(T-o.t0)/1.7;if(q<0||q>1)return;const R=W*.85*eo(q);for(let i=0;i<220;i++){const g=i/220*TAU;dot(W/2+cos(g)*R,H*(1-SEA*.62)+sin(g)*R*.13,5.4,...o.c,sm(.02,.28,q)*(1-q)**1.4*(.5+.8*hash(i)))}}
function bokeh(S,t){const on=sm(.3,1.4,t)*(1-sm(S.th,S.th+.9,t));if(on)for(let i=0;i<S.bk;i++){const a=hash(i+S.th),b=hash(i*5+2),c=[S.k1,S.k2,[1,.82,.5]][i%3];dot((a*1.2-.1)*W+sin(t*.5+i)*18,(((b-t*.045*(.5+a))%1+1)%1)*H,16+46*hash(i*9+1),...c,10+on*(.05+.10*b)*(.6+.4*sin(t*1.6+i)))}}
function beams(o,t,T){const a=sm(.2,1.2,t)*(1-sm(T.th,T.th+.8,t));if(a<=0)return;x2.save();x2.globalCompositeOperation='lighter';for(let i=0;i<o.n;i++){const u=i/(o.n-1)*2-1,x=W*(.5+u*.55),y=H*(1-SEA*.5),g=-PI/2+u*-.32+.22*sin(t*1.1+i*1.9),l=H*1.05,w=.05,G=x2.createRadialGradient(x,y,0,x,y,l);G.addColorStop(0,css(o.c,0));G.addColorStop(.08,css(o.c,o.a*a));G.addColorStop(.6,css(o.c,o.a*a*.3));G.addColorStop(1,css(o.c,0));x2.fillStyle=G;x2.globalAlpha=.4;for(const m of[1.25,.95,.65,.35]){x2.beginPath();x2.moveTo(x,y);x2.arc(x,y,l,g-w*m,g+w*m);x2.fill()}}x2.restore()}
/* a moving piece sheds sparks */
function sparks(S,t){if(busy)for(const{cut,c,s}of S.now){if(s.pv||(s.al??1)<.3)continue;const n=max(5,40/S.now.length),k=s.k??1,X=c[0]+(s.x||0),Y=c[1]+(s.y||0),R=S.R*S.z;for(let i=0;i<n;i++){const y=S.cy+(Y+(hash(i*5+cut[1]*9)-.5)*(cut[3]-cut[1])*k*.8)*R;if(!s.sea||y<H*(1-SEA))dc(W/2+(X+(hash(i*3+cut[0]*7)-.5)*(cut[2]-cut[0])*k*.8)*R,y,5,i%2?S.k2:GOLD,.55+.5*sin(t*30+i*2))}}}
/* ---------- fifteen worlds round the number, all of light. n is how full it is, on is its fade ---------- */
const dc=(x,y,s,c,i)=>dot(x,y,s,c[0],c[1],c[2],i),GOLD=[1,.76,.32],WHITE=[1,1,1];
const WORLD={
/* a curtain of light */2(S,t,on,n){const m=round(46*n);for(let i=0;i<m;i++){const x=(i+.5)/m*W,h=(t*(.34+.3*hash(i+S.L))+hash(i*3))%1.35,c=[S.k1,GOLD,S.k2][i%3];for(let j=0;j<17;j++){const y=(h-j*.021)*H;dc(x+sin(t+i)*3,y,5.4-.2*j,j?c:WHITE,on*(1-j/17)*(y<H*.76?1.1:.3))}}},
/* bars that dance to the music */4(S,t,on,n){const m=29;for(let i=0;i<m;i++){const h=.10+.9*abs(sin(t*4.2+i*.9)*sin(t*2.3+i*.37+S.L)),k=round(20*h*(.6+.5*abs(i/(m-1)*2-1)));for(let j=0;j<k;j++)dc((i+.5)/m*W,H*.735-j*9.5,8,mixc(S.k1,S.k2,j/16),on*(j===k-1?1.7:.95))}},
/* northern lights */5(S,t,on,n){const m=round(84*n);for(let r=0;r<3;r++){const c=[S.k1,S.k2,mixc(S.k1,[.3,1,.8],.5)][r];for(let i=0;i<m;i++){const x=(i/(m-1)*1.1-.05)*W,y=H*(.06+.085*r)+sin(x*.012+t*1.3+r*2)*28+sin(x*.03-t*2)*11,b=.5+.5*sin(i*.35*1/n+t*3+r);for(let j=0;j<11;j++)dc(x,y+j*10,9,c,on*.55*(1-j/11)*(.35+.65*b))}}},
/* a whirlwind out of the sea */6(S,t,on,n){const m=round(1000*n);for(let i=0;i<m;i++){const a=hash(i+3),h=(hash(i*3+1)+t*.17*(.6+a))%1,r=W*(.06+.42*h**1.4)*(.92+.16*a),g=a*44+t*(6.5-3*h),z=sin(g);dc(W/2+cos(g)*r+sin(t*1.5+h*4)*14,H*(.77-h*.76)+z*r*.17,4.8+z,i%3?S.k1:i%2?S.k2:GOLD,on*(z<0?.45:1.15)*sm(0,.1,h)*(1-sm(.85,1,h)))}},
/* a tunnel flying past: round, square, star or six-sided */7(S,t,on,n){const sd=[0,4,3,6][S.L%4],m=round(13*n);for(let j=0;j<m;j++){const d=(j/m+t*.32)%1,r=W*(.04+1.02*d*d),q=j*.22+t*.5;for(let i=0;i<64;i++){const g=i/64*TAU,p=sd?cos(PI/sd)/cos(g%(TAU/sd)-PI/sd)*1.15:1;dc(W/2+cos(g+q)*r*p,S.cy+sin(g+q)*r*p,3.4+4.5*d,[S.k1,S.k2,GOLD][j%3],on*sm(0,.15,d)*(1-sm(.8,1,d))*1.15)}}},
/* a rolling field of light */8(S,t,on,n){for(let r=0;r<20;r++){const q=r/19,y=H*(.67+.34*q**1.6),sp=.9+1.5*q;for(let c=0;c<34;c++){const h=sin(c*.45+t*3.2)+sin(r*.6-t*4+c*.12);dc(W/2+(c-16.5)/33*W*1.2*sp,y-h*9*(.6+q),3.8+3.4*q,h>.5?S.k2:h<-.8?GOLD:S.k1,on*(.45+.6*max(0,h)))}}},
/* a wall of fire, highest at the sides */9(S,t,on,n){const m=round(900*n);for(let i=0;i<m;i++){const x=hash(i*5+2),h=(hash(i*3+1)+t*.55*(.6+hash(i)))%1,q=abs(2*x-1);dc(x*W+sin(t*5+i)*12*h,H*(.785-h*(.08+.36*q**1.6)*(.6+.5*hash(i*7))),9.5*(1-h)+3,h<.25?[1,.92,.6]:h<.6?GOLD:S.k1,on*(1-h)*1.2)}},
/* great diamonds of snow */10(S,t,on,n){const m=round(110*n);for(let i=0;i<m;i++){const f=max(0,sin(t*3+i*2.1))**4;dc(((hash(i)+.04*sin(t+i))%1)*W,((hash(i*3)+t*.08*(.5+hash(i*7)))%1)*H*.92,8+24*f*hash(i*9),i%3?WHITE:S.k2,on*(.35+1.7*f))}for(let i=0;i<260*n;i++)dc(((hash(i+50)+.03*sin(t*2+i))%1)*W,((hash(i*2+9)+t*.12)%1)*H*.9,3.6,S.k1,on*.8)},
/* two winding pillars built from the sea up */11(S,t,on,n){for(const d of[-1,1])for(let i=0;i<72;i++){const q=i/71,y=H*(.765-.72*q),g=q*TAU*2.6+t*3.2*d,X=W/2+d*W*.405,on2=on*sm(q*1.2+.4,q*1.2+.7,t);for(const s of[0,PI]){const z=sin(g+s);dc(X+cos(g+s)*W*.075,y,5.4+1.8*z,s?S.k2:S.k1,on2*(z<0?.5:1.3))}if(i%5===0)for(let j=1;j<6;j++)dc(X+cos(g)*W*.075*(j/3-1),y,3.6,GOLD,on2*.8)}},
/* a storm of shooting stars */12(S,t,on,n){const m=round(24*n),s=S.L%2?1:-1;for(let i=0;i<m;i++){const d=(t*.5*(.7+.6*hash(i))+hash(i*3+S.L))%1.35,x=(hash(i*5)*1.5-.25)*W+s*(d-.5)*W*.7,y=(-.12+d*.9)*H,c=[S.k1,GOLD,S.k2][i%3];for(let j=0;j<26;j++)if(y-j*6<H*.75)dc(x-s*j*4.6,y-j*6,j?6.4*(1-j/26)+1.4:16,j<3?WHITE:c,on*(1-j/26)**1.3*(j?1.1:1.7))}},
/* silk ribbons */13(S,t,on,n){for(let r=0;r<5;r++){const c=[S.k1,S.k2,GOLD,S.k1,WHITE][r];for(let i=0;i<230;i++){const q=i/229,x=(q*1.2-.1)*W,y=S.cy+(r-2)*34+sin(q*7+t*2.2+r*1.3)*H*.11*cos(t*.7+r)+cos(q*3-t*1.4)*26,b=.35+.9*max(0,sin(q*18-t*8+r*2));for(let k=0;k<2;k++)dc(x,y+k*(7+5*sin(q*6+t*3+r)),5,c,on*b*(k?.55:1))}}},
/* a turning web */14(S,t,on,n){const m=7+S.L%5,st=2+S.L%2;for(let l=0;l<2;l++){const R=W*(l?.34:.49),q=(l?-.8:.6)*t;for(let i=0;i<m;i++){const a=i/m*TAU+q,b=(i+st)/m*TAU+q;for(let j=0;j<30;j++){const v=j/30;dc(W/2+(cos(a)+(cos(b)-cos(a))*v)*R,S.cy+(sin(a)+(sin(b)-sin(a))*v)*R,j?4.6:11,j?(l?S.k2:S.k1):WHITE,on*(.40+1*max(0,sin(v*TAU-t*7+i*2))))}}}}};
/* ---------- the name, written with light, then cast in metal ---------- */
const NAMEF=s=>`800 ${s}px Vazirmatn,Tahoma,sans-serif`;
function words(S,t){const a=sm(S.tn+.25,S.tn+.75,t)*(1-sm(S.th+.05,S.th+.6,t));if(a<=0)return;const x=x2,cx=W/2,p=S.p,deep=css(mixc(hx(S.royal?'#a06010':S.d.c1),[.1,.03,.08],.45)),pop=1+.4*(1-sm(S.tn+.25,S.tn+.85,t))+.12*sm(S.th,S.th+.6,t);x.save();/* it comes in six ways */const v=(1-sm(S.tn+.2,S.tn+.95,t))**2,m=S.L%6,z=m?1:pop;x.translate(cx+(m===1?-W*v:m===2?W*v:0),S.ny+(m===3?H*.3*v:m===4?-H*.5*v:0));x.scale(z,m===5?cos(v*4.7):z);x.translate(-cx,-S.ny);x.globalAlpha=a;x.textAlign='center';x.textBaseline='alphabetic';
  const g=x.createLinearGradient(0,S.ny-S.ns*.8,0,S.ny+S.ns*.25),l=S.royal?['#fffbe6','#ffe08a','#d08a24','#ffe9a0','#fff6d8']:['#ffffff',mixH(S.d.c2,.4),mixH(S.d.c1,.6-.35*p),mixH(S.d.c2,.2)],dep=S.royal?3:p<.25?0:p<.5?1:2;l.forEach((c,i)=>g.addColorStop(i/(l.length-1),c));
  x.direction=DIR;x.font=NAMEF(S.ns);x.shadowColor=p<.25?'#000000a0':S.d.c1;x.shadowBlur=(6+12*p)*dp;x.fillStyle=deep;x.fillText(S.who,cx,S.ny+dep);x.shadowBlur=0;for(let i=dep;i>0;i--)x.fillText(S.who,cx,S.ny+i);x.fillStyle=g;x.fillText(S.who,cx,S.ny);
  if(p>.12){const w=x.measureText(S.who).width/2+10,q=((t-S.tn)*.55%1.4)*2.4-1.4,s=x.createLinearGradient(cx-w,0,cx+w,0),o=clamp(.5-q*.5);s.addColorStop(clamp(o-.14),'#ffffff00');s.addColorStop(o,'#ffffffee');s.addColorStop(clamp(o+.14),'#ffffff00');x.fillStyle=s;x.fillText(S.who,cx,S.ny)}
  const y=S.ny+(S.royal?32:22+4*p);x.font=`700 ${S.royal?15:12+2*p}px Vazirmatn,Tahoma,sans-serif`;x.shadowColor='#000';x.shadowBlur=5*dp;x.fillStyle='#ffffff';x.fillText(SUB,cx,y);
  if(p>.2){x.shadowBlur=0;const m=x.measureText(SUB).width/2+10,w=(16+50*p)*sm(S.tn+.4,S.tn+1,t);for(const d of[-1,1]){const k=x.createLinearGradient(cx+d*m,0,cx+d*(m+w),0);k.addColorStop(0,S.d.c2);k.addColorStop(1,css(hx(S.d.c1),0));x.strokeStyle=k;x.lineWidth=1.2;x.beginPath();x.moveTo(cx+d*m,y-4);x.lineTo(cx+d*(m+w),y-4);x.stroke()}}x.restore()}
/* ---------- the shows: p goes from 0 (level 25) to 1 (level 100), and every few levels something new joins ---------- */
const txt=(s,font,w,h,step)=>{gc.width=w;gc.height=h;const x=gx;x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.direction=DIR;x.fillText(s,w/2,h/2);const d=x.getImageData(0,0,w,h).data,o=[];for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(d[(y*w+x)*4+3]>110)o.push([x-w/2,y-h/2]);return o};
function build(L,who){const d=D[L-1],royal=L>89,p=(L-FROM)/(100-FROM),S={L,d,royal,p,who,G:[],F:[],J:[],V:[],C:[],O:[],w:[],now:[],fl:null,bm:null,k1:hx(d.c1),k2:hx(d.c2)};
  /* the acts of this level: an entrance and a middle piece, never the same two twice */
  const X=L-FROM,o=S.o=floor(X/19),k0=X%19;let m1=(5*X+2+7*o)%19;if(m1===k0)m1=(m1+1)%19;S.k=L===100?[18,17]:[k0,m1];S.out=[0,1,0,2,3][L%5];
  /* the whole show lasts 3 real seconds */
  S.dur=3;S.tn=.9;S.th=3.75;S.end=5.25;S.at=T=>T<2.5?1.5*T:3.75+3*(min(T,3)-2.5);S.hit={1:1,15:1.15}[k0]||1.6;S.land=t=>t>M1[1]?M1[1]:S.hit;
  const u=min(W,430),sh=shape(String(L),d.f),k=min(.425,.375/sh.hw,(royal?.42:.335+.08*p)*min(1.25,1/sh.hw**.5)),R=S.R=k*u;S.cy=H*(royal?.34:.36);S.ns=royal?42:round(24+16*p);/* a long name is written smaller, then shortened */{const w=()=>{x2.font=NAMEF(S.ns);return x2.measureText(S.who).width},q=w();if(q>W-44)S.ns=max(15,floor(S.ns*(W-44)/q));while(w()>W-20&&who.length>3)S.who=(who=[...who].slice(0,-1).join(''))+'…';who=S.who}S.ny=S.cy+R*sh.hh*1.1+S.ns+(royal?26:10+8*p);S.veil=.55+.34*p;S.ray=.22+.55*p;S.bk=round(8+20*p);S.mir=.5+.5*p;S.fx=.4+.6*p;
  const add=(pts,o)=>{const g=group({c1:d.c1,c2:d.c2,cx:W/2,cy:S.cy,S:R,th:S.th-(o.t0||0),star:.998-.016*p,pts,...o});S.G.push(g);return g},c1=S.k1,c2=S.k2,gold=[1,.76,.32],gw=[1,.95,.72];
  const fk=(x,y,t0,R,c,n=90,willow,pts)=>S.F.push({x:x*W,y:y*H,t0,R:R*u,c,n,willow,pts,up:1,s:L*31+S.F.length*97}),fw=(x,y,t0,...r)=>fk(x,y,1+(t0-2.1)*.75,...r),jet=o=>S.J.push({t0:.6,th:S.th-.6,v:.8,n:260,c:[c1,c2],...o}),sea=(t0,c)=>S.V.push({t0,c}),rain=(n,c,v=.38)=>jet({kind:'rain',n,t0:S.tn-.3,th:S.th-S.tn+.3,v,c}),jr={xs:[.08,.20,.80,.92],w:.08,y:.79};
  const rings=(m,q=1,o={})=>add(mRings(m),{S:u*.42*q,ar:6,mo:'wheel',t0:.9,size:4.6,dim:.45+.25*p,c1:'#ffd070',c2:'#ffffff',ex:2,...o}),rays=(q,o={})=>add(mRays(),{mo:'wheel',S:u*.45*q,ar:1,t0:.3,size:5.2,c1:'#ff8c10',c2:'#ffe9b0',ex:4,dim:.5,...o});
  /* the number: its lights, and the body they turn into */
  const mat=MAT[d.m],framed=mat>11,dz=mat<6?0:.05+.09*p,mt=framed?METAL[[69,73,87,89,91,95].includes(L)?'plat':[66,78,83,85,94].includes(L)?'rose':'gold']:null,inn=L===98?1:L===97?2:L===96?3:L===95||L===70||L===87?4:L===40||L===75||L===99?5:L===100?6:0;
  if(K&&K.num){stones(sh,d.m,L);load(sh)}
  const hw=S.hw=sh.hw,hh=S.hh=sh.hh,ex=hw+.1,ey=hh+.1,grid=(m,n)=>{const r=[];for(let j=0;j<n;j++)for(let i=0;i<m;i++)r.push([i?hw*(2*i/m-1):-ex,j?hh*(2*j/n-1):-ey,i<m-1?hw*(2*(i+1)/m-1):ex,j<n-1?hh*(2*(j+1)/n-1):ey]);return r};
  S.cuts={one:grid(1,1),tiles:grid(4,3),bands:grid(1,5),strips:grid(6,1),jaws:grid(1,2),digits:[...sh.sp,ex].map((x,i,a)=>[i?a[i-1]:-ex,-ey,x,ey])};
  S.num={u:{mat,mx:sh.mx/U,dz,inn,wob:[/wave|Rw/.test(d.mo)?.05:0,d.mo==='flame'?.06:0],c1,c2,g1:c1,dk:mt?hx(mt[0]):mixc(c1,[.02,0,.05],.84),md:mt?hx(mt[1]):c1,lt:mt?hx(mt[2]):mixc(c2,[1,1,1],.35)}};
  const nb=add(mNum(sh,dz,mat>2&&mat!==5),{body:1,act:L%5,ar:d.ar,ex:d.ex,mo:'rest',rb:inn===5,dur:d.ar===14?.35:.95,fly:d.ar===14?.9:.42,size:6,star:royal?.965:.985,num:d.ar===11?(()=>{const o=[];walk(shape(String(L-1),d.f).at(0),4,(x,y)=>o.push([UX(x)*R,UY(y)*R]));return o})():null,...(framed?{c1:mt[1],c2:mt[2]}:{})});if(k0!==12){nb.D0.fill(0);nb.dur=.01}
  /* round it, everything is made of the same number and its colours: small numbers, fireworks that open into the number, and a world of its own */
  const mini=[],soft=mixc(c1,[1,1,1],.3),big=max(.62,sh.hw);walk(sh.at(0),12.5,(x,y)=>mini.push([UX(x)/big,UY(y)/big]));
  /* the small numbers come in twelve formations, before seven kinds of light */
  S.O.push({f:L%12,pts:mini,n:round(7+4*p),v:(L%2?1:-1)*(1+.12*(L%4)),tilt:[-.24,.20,-.10,.13][L%4],s:u*(.076+.010*(1-p)),t0:1.1,c:[soft,c2]});if(L>69)S.O.push({f:(L*5+3)%12,pts:mini,n:round(4+4*p),v:(L%2?-1:1)*(1.3+.1*(L%3)),tilt:[.40,-.36,.32,-.42][L%4],s:u*.052,t0:1.4,c:[gold,c1]});
  const back=(b,m)=>{const o={mo:'wheel',S:u*.455,ar:[1,6,9,12][L%4],ex:[2,4,0,5][L%4],t0:.3,size:4.8,dim:m*(.42+.16*p)};switch(b){case 0:add(mLace(5+L%9,2+L%3),o);break;case 1:add(mRays(24+4*(L%6)),{...o,size:5.4,S:u*.46,ar:1});break;case 2:add(mRings(3),{...o,S:u*.44,dim:m*(.6+.2*p),size:5});break;case 3:add(mGalaxy().filter((_,i)=>i%2),{...o,mo:'disc',S:u*.52,size:5.2,dim:m*.75});break;case 4:S.bm={n:9,c:soft,a:m*(.20+.08*p)};break;case 5:add(mStars(round(240+160*p)),{...o,mo:'none',ar:12,S:u*.42,dim:m*1.1,size:5.6});break;default:add(mFlower(5+L%6),{...o,size:5.2})}};
  const at=[[.17,.17],[.83,.14],[.5,.06],[.10,.40],[.90,.37],[.33,.05],[.68,.07],[.13,.28],[.87,.26]],fires=(m,n)=>{for(let k=0;k<m;k++)fk(...at[(k+L)%9],.9+k*2.4/m,n*(.13+.07*p),k%3===2?gold:k%2?soft:c2,round(70+50*p),k%3===2)};
  back(L%7,.6+.2*p);fires(2+(L%3)+round(2*p),1);
  /* fifteen worlds against nineteen entrances: every pair comes up once */
  const world=(i,n)=>{if(i===0){const j=[[[.08,.22,.78,.92],.07,1],[[.05,.2,.35,.5,.65,.8,.95],.05,.7],[[.10,.90],.12,1.45],[[.16,.30,.70,.84],.20,1.1]][L%4];S.fl={n:5+L%8,r:.38+.09*p,c:[c2,gold,c1]};jet({xs:j[0],w:j[1],h:(.15+.13*p)*j[2],y:.79,n:round(n*(320+260*p)),c:[c2,gold,soft],size:5.2,t0:.1})}
    else if(i===1){back(3,1.25*n);back(5,1.2*n);S.C.push({a:L,v:3.2,r:.47,tilt:.3,c:gold},{a:L+3,v:-3,r:.44,tilt:-.3,c:soft})}
    else if(i===3)fires(round(13*n),1.15);
    else{S.w.push([i,n]);if(i===4)S.bm={n:8,c:soft,a:.20};if(i===10)rings(2);if(i===2||i===12)S.fl={n:5+L%8,r:.40,c:[c2,gold,c1]};if(i===9)jet({kind:'ember',n:160,t0:.1})}};
  const den=.8+.3*p;world(X%15,den);if(L>59)world((X+7)%15,den*.5);
  [1.8,2.5,3.1].slice(0,1+round(2*p)).forEach((t0,k)=>fk([.22,.78,.5,.30,.70][(k*2+L)%5],.09+.05*hash(L*3+k),t0-.35*hash(L+k*9),.13+.04*p,k%2?gold:soft,0,0,mini));
  [[S.hit,c2],[M1[1],gold]].forEach(([t0,c],i)=>{S.F.push({x:W/2,y:S.cy,t0:t0-.04,R:(.40+.18*p)*u,c,n:round(70+80*p),s:L*7+i*90});sea(t0-.06,c)});
  if(royal)jet({kind:'rain',n:50,size:13,v:.3,c:[gold,c2,[1,1,1]],t0:1.1,th:S.th-1.1});
  /* the night takes the colour of the level */
  const n1=mixc([.03,.01,.07],c1,.10),n2=mixc([.03,.01,.08],c1,.20);S.va=css(n1,.86);S.vb=css(n2,.70);S.vc=css(n2,.40);veil.style.background=`radial-gradient(ellipse 95% 62% at 50% 42%,${S.va},${S.vb} 55%,${S.vc})`;
  if(royal){const four=(a,b)=>{fw(.16,.13,2.7,.20,a,110);fw(.84,.13,3.1,.21,b,115);fw(.10,.42,3.6,.17,b,90);fw(.90,.40,4,.18,gold,110,1)};
    ({90(){four([1,.3,.4],gold);rings(2,1.04);rain(150,[gold,gw]);jet({...jr,h:.22,n:400,c:[gold,gw],size:5});S.ray=.8},
    91(){S.bm={n:7,c:[.55,.72,1],a:.24};four([.4,.6,1],gw);rings(2,1.05,{c1:'#80a8ff'});rain(160,[[.6,.8,1],gold]);S.ray=.8},
    92(){four([.3,1,.6],gold);rings(3,1.05);rain(190,[[.3,1,.6],[.8,1,.8],gold],.34);jet({...jr,h:.25,n:460,c:[gold,[.6,1,.75]],size:5});S.ray=.85},
    93(){S.bm={n:6,c:[.85,.6,1],a:.22};[[.2,.16,2.1],[.8,.14,2.45],[.5,.06,2.8],[.10,.36,3.2],[.90,.36,3.5],[.32,.07,4],[.70,.08,4.4],[.5,.05,4.9]].forEach(([x,y,t0],i)=>fw(x,y,t0,.20+.04*(i%3),[[1,.4,.75],[.55,.55,1],gold,[1,.3,.35],[.4,1,.75],gold,[.8,.5,1],gold][i],115,i%3===2));rings(2,1.05,{c1:'#c890ff'});S.ray=.85},
    94(){four([1,.35,.55],[1,.6,.8]);rings(3,1.06,{c1:'#ff9cb8'});rain(220,[[1,.4,.6],[1,.8,.85],gold],.4);jet({...jr,h:.24,n:420,c:[[1,.55,.7],gw],size:5});S.ray=.9},
    95(){[[.2,.15,2.4,[1,.4,.75]],[.8,.15,2.7,[.4,1,.75]],[.5,.06,3.1,[1,.85,.4]],[.12,.40,3.6,[.4,.6,1]],[.88,.40,3.9,[.85,.5,1]],[.5,.05,4.6,gold]].forEach(([x,y,t0,c])=>fw(x,y,t0,.19,c,115));rings(3,1.05,{c1:'#a8d0ff'});rain(200,[[.8,.95,1],[1,.8,.95],[.8,1,.9]],.5);jet({...jr,h:.27,n:460,c:[[.75,.92,1],[1,1,1]],size:5});S.ray=1},
    96(){rays(1.06,{dim:.75,c1:'#ff7010',c2:'#fff0a0'});four([1,.5,.2],gold);jet({...jr,h:.38,n:760,v:1.2,c:[[1,.25,.04],[1,.5,.1],[1,.8,.35]],size:6.4});jet({kind:'ember',n:260,t0:1,th:S.th-1.2,c:[[1,.45,.08],[1,.8,.3]]});S.ray=1.1},
    97(){four([.4,.7,1],gold);rings(3,1.06,{c1:'#80dcff'});jet({...jr,h:.36,n:800,v:.95,c:[[.4,.78,1],[.85,.97,1],[1,1,1]],size:5.2});rain(170,[[.6,.88,1],gold],.35);S.ray=.9},
    98(){add(mGalaxy(),{mo:'disc',S:u*.50,ar:6,ex:2,size:5.2,dim:.62});add(mStars(360),{ar:12,S:u*.42,size:4.8,ex:0});four([.8,.5,1],[.45,.75,1]);rings(1,1.1,{c1:'#c0a0ff'});S.ray=.85},
    99(){add(mStars(300),{ar:12,S:u*.42,size:4.6,ex:0});rings(3,1.08,{ex:4,dim:.8});rays(1,{dim:.45});four([.4,.6,1],[1,.4,.5]);fw(.5,.05,3.4,.22,[.4,1,.75],120);rain(190,[[1,.4,.5],[.45,.6,1],[.3,1,.6],gold]);jet({...jr,h:.28,n:540,c:[gold,gw],size:5});S.ray=.95},
    100(){rays(1.1,{dim:.8});rings(3,1.12,{ex:4,dim:.75});[[.18,.13,2.4],[.82,.13,2.7],[.5,.05,3.05],[.08,.34,3.5],[.92,.34,3.8],[.3,.06,4.2],[.7,.06,4.5],[.5,.10,4.9],[.2,.1,5.2],[.8,.1,5.3]].forEach(([x,y,t0],i)=>fw(x,y,t0,.21+.06*(i%3===2),[gold,[1,.25,.35],gold,[1,.5,.85],[.4,.6,1],gold,[1,.3,.35],gold,[.5,1,.8],gold][i],130,i%3===2));jet({...jr,xs:[.05,.15,.27,.73,.85,.95],h:.27,n:700,c:[gold,[1,.8,.4],gw],size:5});rain(280,[gold,gw],.4);S.ray=1.1}})[L]();S.ray*=.7}
  const nm=txt(who,NAMEF(S.ns),round(W),90,3);S.G.push(group({pts:nm.map(p=>[p[0]/(W/2),p[1]/(W/2),0,null,1,1]),c1:d.c2,c2:'#ffffff',cx:W/2,cy:S.ny-S.ns*.33,S:W/2,t0:S.tn-.95,ar:2,span:.7,dur:.6,th:1.25,ex:1,size:4.4,dim:.35+.5*p,mo:'still',flat:1}));return S}
/* ---------- running it ---------- */
let cur=null,box=null,chat=null,done=null,t00=0,dead=false,shown=0;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;stop(false)});
function size(){W=box.clientWidth;H=box.clientHeight;shown=lod;dp=min([1.8,1.35,1.1][lod],devicePixelRatio||1);const w=round(W*dp),h=round(H*dp);if(!F||cv.width!==w||cv.height!==h){for(const c of[cv,c2]){c.width=w;c.height=h;c.style.width=W+'px';c.style.height=H+'px'}for(const k in F||{}){gl.deleteTexture(F[k].t);gl.deleteFramebuffer(F[k].f)}F={s:tex(w,h),n:tex(w,h),a:tex(w,h),b:tex(w,h),q:tex(w/4,h/4),q2:tex(w/4,h/4),e:tex(w/12,h/12),e2:tex(w/12,h/12),r:tex(w/4,h/4)}}wipe(F.a);wipe(F.b);wipe(F.n)}
function frame(S,T,dt){const t=S.at(T),h=t-S.land(t),g0=S.k[0]===12,w=S.k[1]===12?M1:null,on=sm(0,.45,t)*(1-sm(S.th,S.th+.9,t));
  S.z=(g0?.74+.26*sm(0,S.hit,t):1)+(h>0?(.03+.07*S.fx)*sin(min(h*4.5,PI)):0)+(S.out?0:.35*clamp((t-S.th)/1.5)**2);AC=w&&t>w[0]&&t<w[1]?sin(PI*(t-w[0])/(w[1]-w[0]))**1.3:0;
  form=(g0?sm(S.hit-.62,S.hit-.02,t):1)*(S.out?1:1-sm(S.th-.05,S.th+.5,t))*(w?1-sm(w[0],w[0]+.2,t)*(1-sm(w[1]-.34,w[1],t)):1);PH=S.L;S.now=cast(S,t);copies=lod?1:S.royal?2:3;gap=min(.06,(t-S.at(max(0,T-dt)))/copies);bn=0;x2.setTransform(dp,0,0,dp,0,0);x2.clearRect(0,0,W,H);if(S.bm)beams(S.bm,t,S);if(on>.01)for(const[i,n]of S.w)WORLD[i](S,t,on,n*(lod?.6:1));
  sparks(S,t);for(const g of S.G){zoom=g.flat?1:S.z;draw(g,t)}for(const f of S.F)boom(f,t);for(const j of S.J)jets(j,t);for(const v of S.V)wave(v,t);for(const o of S.C)comet(o,t,S);for(const o of S.O)troupe(o,t,S);if(S.fl)floorL(S.fl,t,S);bokeh(S,t);words(S,t);
  const vl=S.veil*sm(0,.5,t)*(1-sm(S.th+.4,S.end,t));veil.style.opacity=vl;if(chat)chat.style.opacity=1-min(1,vl*1.6)*(t>S.th?.4:1);/* the comments step back for a moment */paint(S,t,dt)}
function stop(ok){if(!box)return;cur=null;LOD=lod;veil.style.opacity=0;if(chat)chat.style.opacity='';box.remove();box=chat=null;const f=done;done=null;if(f)f(ok)}
function loop(now){if(!cur)return;if(document.hidden||!box.isConnected||box.parentNode.hidden||abs(box.clientWidth-W)>2)return stop(true);
  try{if(t00<0)t00=0;else if(!t00){t00=now;prev=now-16}const T=t00?(now-t00)/1000:0,dt=t00?pace(now):.016;if(T>=cur.dur)return stop(true);if(lod!==shown)size();frame(cur,calm?cur.dur*.43:T,dt)}catch(e){console.warn('level show',e);return stop(false)}requestAnimationFrame(loop)}
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]),PAR=gl.getExtension('KHR_parallel_shader_compile'),progs=()=>Object.values(K).filter(o=>o&&o.p);
async function ready(){for(let i=0;PAR&&i<200&&!dead&&!progs().every(o=>gl.getProgramParameter(o.p,PAR.COMPLETION_STATUS_KHR));i++)await new Promise(r=>setTimeout(r,16));return!dead&&progs().every(o=>gl.getProgramParameter(o.p,gl.LINK_STATUS))}
return{dead:()=>dead,free(){stop(true);if(!dead)gl.getExtension('WEBGL_lose_context')?.loseContext()},
  async play(host,L,who,sub){const[ok]=await Promise.all([ready(),soon(fonts(),1500),soon(document.fonts.load(NAMEF(40),who||'0'),1200).catch(()=>{})]);if(!ok||host.hidden||document.hidden||!host.isConnected)return!!ok;
    DIR=/^[^A-Za-z\u00C0-\u024F\u0400-\u04FF]*[\u0590-\u08FF\uFB1D-\uFEFC]/.test(who)?'rtl':'ltr';SUB=sub;box=mk0('div');box.className='lv-show';box.setAttribute('aria-hidden','true');box.append(veil,cv,c2);host.append(box);chat=host.querySelector('#chat-list');
    try{size();cur=build(L,who);/* one picture that nobody sees, so nothing has to be prepared while it plays */frame(cur,1.2,.016);size();wipe();x2.clearRect(0,0,W,H);veil.style.opacity=0;if(chat)chat.style.opacity=''}catch(e){console.warn('level show',e);stop(false);return false}
    t00=-1;return new Promise(r=>{done=r;requestAnimationFrame(loop)})}}}
return{async play(host,L,who,sub){clearTimeout(idle);if(none)return false;if(!ONE||ONE.dead())ONE=engine();if(!ONE){none=true;return false}const ok=await ONE.play(host,L,String(who||'').slice(0,30),sub);clearTimeout(idle);idle=setTimeout(()=>{ONE?.free();ONE=null},25000);return ok}};
})();
