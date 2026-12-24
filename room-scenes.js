/* =====================================================================
   🏙️ Living room backgrounds (same as the approved demo): 10 cities, 4 pink ones, 8 nature scenes.
   Everything is drawn by the phone's graphics chip from this one file: no pictures or videos to download.
   Loaded by room-looks.js only when somebody opens the picker or a room uses one of these.
   window.RoomScenes = { ids, start(layer, id), stop(), thumb(id), free() }
   ===================================================================== */
(() => {
const LIB = `precision highp float;uniform vec2 R;uniform float T;uniform sampler2D N;
#define rot(a) mat2(cos(a),-sin(a),sin(a),cos(a))
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return texture2D(N,(i+f+.5)/256.).r;}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 q=texture2D(N,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).rg;return mix(q.x,q.y,f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=rot(.6)*p*2.03+11.3;a*=.5;}return s;}
float fb4(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=rot(.6)*p*2.03+11.3;a*=.5;}return s/.9375;}
vec3 stars(vec2 p,float k){vec3 c=vec3(0);for(int l=0;l<3;l++){float s=k*(1.+float(l)*.9);vec2 g=p*s+float(l)*17.,i=floor(g),r=h2(i);vec2 d=fract(g)-.5-(r-.5)*.7;float b=pow(h1(i+3.3),42.)*1.7+step(.88,r.x)*.13*r.y,tw=.75+.25*sin(T*(1.+r.y*2.)+r.x*40.);float q=dot(d,d)/(s*s)*min(R.y*R.y,1.4e6)*.95;c+=b*tw*exp(-q)*mix(vec3(1.,.8,.62),vec3(.7,.84,1.),r.y)*1.9;}return c;}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 scene(vec2 p);
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec3 c=film(scene(p));c=pow(c,vec3(.66));c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.14),0.);c*=1.-.22*dot(p,p)*2.;c+=(h1(gl_FragCoord.xy+fract(T))-.5)/170.;gl_FragColor=vec4(c,1.);}
`;
const SEA = `
vec3 S(){return normalize(SUN);}
vec3 dome(vec3 d){float t=max(d.y,0.),s=max(dot(d,S()),0.);
#ifdef MOON
 vec3 c=mix(vec3(.052,.09,.17),vec3(.006,.013,.045),smoothstep(0.,.5,t));c+=vec3(.35,.45,.62)*(pow(s,14.)*.12+pow(s,90.)*.22+pow(s,700.)*.4);
#else
 vec3 c=mix(vec3(1.,.38,.1),vec3(.62,.17,.16),smoothstep(0.,.17,t));c=mix(c,vec3(.075,.085,.26),smoothstep(.08,.52,t));c+=vec3(1.,.42,.1)*pow(s,10.)*.45+vec3(1.,.6,.25)*pow(s,180.)*1.2;
#endif
 return c;}
vec3 sky(vec3 d){vec3 c=dome(d);float s=max(dot(d,S()),0.);
#ifdef MOON
 c+=stars(d.xy/d.z*1.,38.)*smoothstep(.03,.25,d.y)*(1.-smoothstep(.985,.999,s));
 vec2 m=(d.xy/d.z-S().xy/S().z)/.042;float r=length(m);float disc=smoothstep(1.,.96,r);vec3 mc=vec3(1.5,1.45,1.3)*(.62+.5*fb4(m*1.7+4.))*(.72+.28*sqrt(max(0.,1.-r*r)));c=mix(c,mc*1.5,disc);
#else
 c+=vec3(9.,5.2,1.9)*smoothstep(.99935,.99965,s);
#endif
 vec2 q=d.xz/(d.y+.085),w=vec2(T*.012,T*.004);float f=fbm(q*vec2(.62,.95)+w+2.6),g=fbm(q*vec2(.62,.95)+w+2.6+normalize(S().xz/(S().y+.085)-q+.001)*.16);float dn=smoothstep(CL,CL+.27,f)*smoothstep(0.,.05,d.y),li=clamp(.42+(f-g)*4.2,0.,1.);
#ifdef MOON
 vec3 cc=mix(vec3(.012,.02,.045),vec3(.2,.26,.38),li*(.25+1.6*pow(s,10.)));
#else
 vec3 cc=mix(vec3(.2,.065,.13),vec3(1.5,.5,.17),li*(.35+.9*pow(s,3.)));cc=mix(cc,vec3(.23,.12,.24)+li*vec3(.4,.13,.12),smoothstep(.12,.5,d.y));
#endif
 return mix(c,cc,dn*.92);}
float wav(vec2 p){float a=1.,s=0.,z=0.,f=1.,t=T*.9;vec2 q=p;for(int i=0;i<13;i++){float an=float(i)*2.399+.4;vec2 d=vec2(sin(an),cos(an)*1.3);float x=dot(d,q)*f+t*(1.+float(i)*.12),e=exp(sin(x)-1.);q-=d*e*cos(x)*a*.045;s+=e*a;z+=a;f*=1.21;a*=.81;}return s/z;}
vec3 scene(vec2 p){float hz=-.1;vec3 d=normalize(vec3(p.x,p.y-hz,1.1));if(d.y>0.)return sky(d);
 float t=1.25/max(-d.y,.0012);vec2 w=d.xz*t*1.15;float e=.015+t*.0022,k=1./(1.+t*.035);float a=wav(w),b=wav(w+vec2(e,0.)),c=wav(w+vec2(0.,e));vec3 n=normalize(vec3((a-b)/e*.42*k,1.,(a-c)/e*.42*k));
 vec3 r=reflect(d,n);r.y=abs(r.y)+.006;r=normalize(r);float fr=.025+.975*pow(1.-max(dot(n,-d),0.),5.);
 vec3 o=mix(DEEP*(.55+a),dome(r)*1.05,clamp(fr,0.,1.));float s=max(dot(r,S()),0.);o+=GL*(pow(s,900.)*5.+pow(s,110.)*.34);
 return mix(o,dome(normalize(vec3(d.x,.004,d.z))),smoothstep(35.,400.,t)*.75);}`;
const RIDGE = `
float rdg(float x,float s){float a=.5,v=0.,f=1.;for(int i=0;i<7;i++){float n=1.-abs(2.*n2(vec2(x*f+s*13.7,s*7.3+float(i)*3.))-1.);v+=a*n*n;f*=2.07;a*=.47;}return v;}
float pine(float x,float s){float o=0.;for(int i=0;i<2;i++){float k=70.+float(i)*38.,c=floor(x*k),f=fract(x*k)-.5,r=h1(vec2(c,s+float(i)*5.)),h=(.35+.65*r)/k*3.1;float y=h*(1.-abs(f+(r-.5)*.3)*2.5);y-=abs(fract(y*k*2.6)-.5)*.35/k;o=max(o,y);}return o;}`;

const SC = {};   // id → { s: shader, K?: city colours, paint?: name of the painter }
const add = (id, s, more) => { SC[id] = { s, ...more }; };

/* ---------- 🌿 nature ---------- */
add("n_sunset", `#define SUN vec3(.03,.062,1.)
#define CL .47
#define DEEP vec3(.03,.035,.07)
#define GL vec3(1.,.5,.17)` + SEA);
add("n_moon", `#define MOON
#define SUN vec3(-.1,.36,1.)
#define CL .5
#define DEEP vec3(.002,.008,.02)
#define GL vec3(.75,.85,1.)` + SEA);
add("n_dawn", RIDGE + `
vec3 land(vec2 p){vec2 su=vec2(.09,.215);float sd=length(p-su);vec3 c=mix(vec3(.95,.36,.13),vec3(.42,.19,.27),smoothstep(.1,.32,p.y));c=mix(c,vec3(.06,.11,.29),smoothstep(.22,.52,p.y));c+=vec3(1.,.55,.2)*exp(-sd*7.)*.75+vec3(1.,.8,.5)*smoothstep(.026,.021,sd)*5.;
 float cf=fbm(vec2(p.x*2.2+T*.006,p.y*9.)+5.);c=mix(c,vec3(1.05,.55,.4)*(.55+.7*exp(-sd*3.)),smoothstep(.5,.78,cf)*.65*smoothstep(.02,.2,p.y));
 for(int i=0;i<7;i++){float f=float(i),k=f/6.;float x=p.x*(1.1+f*.42)+f*3.1+.4;float h=.075-f*.043+(.25-.022*f)*rdg(x,f+2.),h0=h;if(i==6)h+=pine(p.x,1.);if(i==5)h+=pine(p.x+.3,3.)*.55;
  float px=1.4/R.y,m=smoothstep(-px,px,h-p.y);vec3 far=vec3(.62,.27,.21),nr=vec3(.01,.026,.05);vec3 q=mix(far,nr,pow(k,.62));float sl=rdg(x+.012,f+2.)-rdg(x-.012,f+2.);float tx=fbm(vec2(p.x*18.+f*9.,(p.y-h0)*34.));q*=.72+.62*tx;q+=vec3(1.,.42,.16)*clamp(-sl*2.2*sign(p.x-su.x+.001),0.,1.)*.24*(1.-k)*smoothstep(.12,0.,h-p.y);
  float mist=smoothstep(.015,.16,h0-p.y)*(1.-k*.72),mv=.65+.6*fb4(vec2(p.x*3.5-T*.018*(1.+k),p.y*10.+f*4.));vec3 mc=mix(vec3(1.05,.46,.2),vec3(.26,.2,.33),pow(k,.8))*(.75+.6*exp(-abs(p.x-su.x)*5.));q=mix(q,mc,clamp(mist*mv,0.,.93));c=mix(c,q,m);}
 return c;}
vec3 scene(vec2 p){float w=-.225;if(p.y>w)return land(p);float d=w-p.y,z=1./(d+.02);float r=(n2(vec2(p.x*z*2.2,z*7.+T*.35))-.5)+(n2(vec2(p.x*z*6.,z*19.-T*.5))-.5)*.5;vec2 q=vec2(p.x+r*.012*(1.+d*4.),w+d*.92+r*d*.13+.004);vec3 c=land(q)*mix(.82,.5,smoothstep(0.,.28,d));float ms=exp(-d*26.)*(.55+.5*fb4(vec2(p.x*5.-T*.03,3.)));return mix(c,vec3(.85,.55,.42),ms*.7);}`);
add("n_north", RIDGE + `
vec3 sky(vec2 p){vec3 d=normalize(vec3(p.x,p.y+.17,.95));vec3 c=mix(vec3(.014,.045,.06),vec3(.003,.007,.022),smoothstep(0.,.5,d.y));c+=stars(p,34.)*smoothstep(-.05,.2,p.y);vec3 a=vec3(0);float j=h1(gl_FragCoord.xy)*.9;
 for(int i=0;i<24;i++){float f=(float(i)+j)*1.417,h=1.+f*.032;vec2 q=d.xz/(d.y+.16)*h;q.x+=T*.018;vec2 w=q*.62+vec2(fb4(q*.42+T*.02),fb4(q*.42+9.-T*.015))*1.9;float n=1.-abs(2.*n2(w*vec2(1.15,.8))-1.);n=pow(n,9.);n*=.45+.9*n2(q*vec2(8.,1.5)+T*.1);float k=f/34.;vec3 cc=mix(vec3(.06,1.,.42),vec3(.08,.55,.75),smoothstep(.1,.5,k));cc=mix(cc,vec3(.62,.14,.8),smoothstep(.42,1.,k));a+=cc*n*exp(-k*2.3)*smoothstep(0.,.07,k);}
 return c+a*.155*smoothstep(-.1,.14,p.y);}
vec3 land(vec2 p){vec3 c=sky(p);for(int i=0;i<4;i++){float f=float(i),k=f/3.,x=p.x*(1.25+f*.45)+f*4.3+1.7;float h=-.09-f*.036+(.27-.055*f)*rdg(x,f+6.);if(i==3)h+=pine(p.x,2.)*1.1;float px=1.4/R.y,m=smoothstep(-px,px,h-p.y),sl=rdg(x+.01,f+6.)-rdg(x-.01,f+6.);float tx=fbm(vec2(p.x*22.+f*7.,(p.y-h)*30.+sl*p.x*60.));float fine=fb4(vec2(p.x*70.+f*5.,(p.y-h)*95.+p.x*30.));float sn=smoothstep(.34,.74,tx*.75+fine*.3+clamp(sl*5.,-.24,.24)+(1.-k)*.06);vec3 q=mix(vec3(.006,.014,.022),vec3(.055,.125,.15)*(1.-k*.35),sn)*(.6+.8*fine);q+=vec3(.03,.14,.09)*sn*clamp(sl*6.,0.,1.);if(i==3)q=vec3(.002,.006,.009);q=mix(q,vec3(.03,.13,.12),smoothstep(.0,.2,h-p.y)*.55*(1.-k));c=mix(c,q,m);}return c;}
vec3 scene(vec2 p){float w=-.2;if(p.y>w)return land(p);float d=w-p.y,z=1./(d+.02);float r=(n2(vec2(p.x*z*2.,z*7.+T*.3))-.5)+(n2(vec2(p.x*z*6.,z*17.-T*.4))-.5)*.5;return land(vec2(p.x+r*.014*(1.+d*4.),w+d+r*d*.2+.004))*mix(.78,.5,smoothstep(0.,.3,d))+vec3(.02,.07,.065)*exp(-d*30.);}`);
add("n_rain", `
vec3 lamps(vec2 p,float b){vec3 c=mix(vec3(.011,.014,.034),vec3(.05,.03,.045),smoothstep(.32,-.3,p.y));float bl=n2(vec2(floor(p.x*9.)*3.7,2.));c*=.85+.3*smoothstep(-.05,.05,bl*.5-.02-p.y*.8);
 for(int l=0;l<4;l++){float f=float(l),s=5.+f*2.6;vec2 g=p*s+f*vec2(3.7,9.1),i=floor(g);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),r=h2(i+o+f*31.);vec2 q=(i+o-f*vec2(3.7,9.1)+r)/s;float on=step(.52+smoothstep(-.05,.42,q.y)*.42,h1(i+o+f*7.7+2.));vec2 d=g-i-o-r;float rad=(.2+.24*r.x)*b,e=length(d);float disc=smoothstep(rad,rad*mix(.55,.86,step(b,1.2)),e)*(.62+.5*smoothstep(rad*.4,rad,e));float h=r.y;vec3 cc=h<.52?vec3(1.,.5,.13):h<.7?vec3(1.,.13,.07):h<.86?vec3(1.,.78,.5):vec3(.12,.5,.85);c+=cc*disc*on*(.24+.5*r.x)/(b*b)*(.92+.08*sin(T*.7+h*50.));}}
 return c;}
vec3 drops(vec2 p){vec3 o=vec3(0);
 for(int l=0;l<2;l++){float f=float(l),s=4.6+f*3.4;vec2 g=p*vec2(s*1.9,s*.5);float col=floor(g.x),r=h1(vec2(col,f+3.));g.y+=T*(.045+.05*r)*s*.5+r*9.;vec2 i=floor(g),u=fract(g)-.5;float a=h1(i+f*9.);if(a>.42){float t=fract(T*.05*(1.+a)+a*7.);float wy=.38-.76*(t+.06*sin(t*30.)),wx=(a-.5)*.5+.05*sin(p.y*38.+a*30.)+.03*sin(p.y*91.);vec2 d=(u-vec2(wx,wy))/vec2(s*1.9,s*.5);float rr=.0125*(.7+a*.6),e=length(d*vec2(1.,.82))/rr;float m=smoothstep(1.,.8,e);o.xy+=d/rr*m;o.z=max(o.z,m);
   float tr=smoothstep(rr*.62,rr*.3,abs(d.x))*step(0.,d.y)*smoothstep(.62/s*2.,0.,d.y);o.z=max(o.z,tr*.75);vec2 b=vec2(d.x,(fract(p.y*62.)-.5)/62.);float br=rr*.36*h1(vec2(floor(p.y*62.),col)),be=length(b)/max(br,.0005),bm=smoothstep(1.,.75,be)*step(0.,d.y)*smoothstep(1.1/s*2.,0.,d.y);o.xy+=b/max(br,.0005)*bm;o.z=max(o.z,bm);}}
 for(int l=0;l<3;l++){float s=26.+float(l)*22.;vec2 g=p*s,i=floor(g),r=h2(i+float(l)*50.);vec2 d=fract(g)-.5-(r-.5)*.55;float lf=fract(T*.035+r.x*9.),q=(.06+.24*r.y*r.y)*smoothstep(0.,.08,lf)*smoothstep(1.,.7,lf)*step(.66,h1(i+4.4+float(l)));float e=length(d*vec2(1.,.88+.2*r.x))/max(q,.001),m=smoothstep(1.,.78,e)*step(.02,q);o.xy=mix(o.xy,d/max(q,.001),m);o.z=max(o.z,m);}
 return o;}
vec3 scene(vec2 p){vec3 d=drops(p);vec3 fog=lamps(p,1.75)*.95+vec3(.012,.016,.027);vec3 c=fog;if(d.z>.01){float e=min(length(d.xy),1.);vec3 cl=lamps(p*.9-d.xy*.17*(.4+e),.8)*1.25;cl*=1.-.62*smoothstep(.62,1.,e);cl+=vec3(.75,.85,1.)*.55*smoothstep(.3,.0,length(d.xy-vec2(-.34,.42)))*step(.1,e);c=mix(fog,cl,d.z);}return c;}`);
add("n_clouds", `
float den(vec3 p){vec3 q=p*vec3(.55,.7,.55)+vec3(T*.02,0.,T*.07);float f=.5*n3(q);q=q*2.02+3.1;f+=.25*n3(q);q=q*2.03;f+=.125*n3(q);q=q*2.01;f+=.0625*n3(q);q=q*2.02;f+=.035*n3(q);float b=n2(p.xz*.16+vec2(T*.01,T*.02)+3.);return clamp((f-.5-(p.y+.95-(b-.5)*1.9)*.42)*4.,0.,1.);}
vec3 sk(vec3 d,vec3 s){float t=max(d.y,0.),k=max(dot(d,s),0.);vec3 c=mix(vec3(.8,.3,.13),vec3(.36,.15,.27),smoothstep(0.,.2,t));c=mix(c,vec3(.045,.085,.3),smoothstep(.1,.5,t));return c+vec3(.8,.32,.1)*pow(k,14.)*.4+vec3(1.,.6,.28)*pow(k,220.)*1.1+vec3(8.,5.,2.4)*smoothstep(.9991,.9995,k);}
vec3 scene(vec2 p){vec3 s=normalize(vec3(.1,.115,1.)),d=normalize(vec3(p.x,p.y-.04,1.)),o=vec3(0.,1.35,0.);vec3 bg=sk(d,s);bg+=stars(p,30.)*smoothstep(.3,.6,p.y)*.35;float t=1.2+h1(gl_FragCoord.xy+fract(T)*7.)*.35,k=max(dot(d,s),0.);vec4 a=vec4(0);
 for(int i=0;i<64;i++){vec3 q=o+d*t;if(a.a>.985||t>46.||(q.y>1.7&&d.y>0.))break;if(q.y<1.5&&q.y>-3.4){float f=den(q);if(f>.01){float l=den(q+vec3(.24,.14,.16)),l2=den(q+vec3(.75,.38,.5)),dif=exp(-l*1.5-l2*2.1);vec3 c=mix(vec3(.1,.06,.21),vec3(1.25,.58,.42),dif);c*=mix(.42,1.1,smoothstep(-2.,-.2,q.y));c+=vec3(1.,.5,.25)*pow(k,14.)*(1.-f)*.3;c=mix(mix(vec3(.62,.25,.24),sk(vec3(d.x,.01,d.z),s),.45),c,exp(-t*t*.0011));float al=clamp(f*max(.2,.09*t)*2.2,0.,1.);a+=vec4(c*al,al)*(1.-a.a);}}t+=max(.1,.048*t);}
 return mix(bg,a.rgb/max(a.a,.001),a.a);}`);
add("n_silk", `
float H(vec2 p){float t=T*.09;vec2 q=rot(.62)*p*2.1;for(int i=1;i<5;i++){float f=float(i);q+=vec2(sin(q.y*1.35*f*.62+t*1.3+f*1.9),cos(q.x*.95*f*.62-t+f*2.7))*.52/f;}return sin(q.x*2.5+q.y*.7+sin(q.y*1.3+t))*.5+.22*sin(q.x*5.3-q.y*1.7+t*1.4)+.06*sin(q.x*13.+q.y*3.);}
vec3 scene(vec2 p){float e=.0035,a=H(p),x=H(p+vec2(e,0.))-a,y=H(p+vec2(0.,e))-a;vec3 n=normalize(vec3(-x/e*.17,-y/e*.17,1.)),l=normalize(vec3(-.45,.75,.62)),l2=normalize(vec3(.8,-.15,.45)),v=vec3(0.,0.,1.);float d=max(dot(n,l),0.),d2=max(dot(n,l2),0.);vec3 tg=normalize(cross(n,vec3(.35,1.,0.)));float hh=dot(tg,normalize(l+v)),sp=pow(sqrt(max(0.,1.-hh*hh)),70.)*smoothstep(.1,.7,d),rim=pow(1.-max(n.z,0.),2.2);
 vec3 c=vec3(.3,.002,.017)*(.05+1.25*d*d)+vec3(.24,.004,.03)*d2*.35;c+=vec3(1.,.2,.2)*sp*.42+vec3(1.,.55,.42)*pow(max(dot(reflect(-l,n),v),0.),38.)*.5+vec3(.5,.02,.05)*rim*.3;c*=.55+.45*smoothstep(-.85,.7,a);c*=.985+.03*sin((p.x*.8+p.y)*R.y*1.1);
 for(int i=0;i<2;i++){float s=9.+float(i)*7.;vec2 g=p*s+vec2(sin(T*.1+float(i))*.4,-T*(.09+.05*float(i)));vec2 j=floor(g),r=h2(j+float(i)*20.);float q=length(fract(g)-.5-(r-.5)*.6)/s,tw=pow(.5+.5*sin(T*(.8+r.x)+r.y*30.),3.);c+=vec3(1.,.66,.24)*step(.62,r.x)*tw*(exp(-q*q*2.2e5)*1.8+exp(-q*q*1.1e4)*.09);}return c;}`);
add("n_galaxy", `
vec3 scene(vec2 p){vec2 q=rot(-.75)*p;float t=T*.006;vec2 w=vec2(fbm(q*2.6+t),fbm(q*2.6+7.3-t))-.5;float band=exp(-pow((q.y+w.y*.24)*4.6,2.)),core=exp(-dot(q*vec2(2.1,5.2),q*vec2(2.1,5.2)));float a=fbm(q*3.4+w*2.2+2.),b=fbm(q*6.2+w*3.1+9.),du=fbm(q*vec2(4.6,7.6)+w*3.4+21.);
 vec3 c=vec3(.0025,.004,.013);c+=band*(vec3(.1,.075,.17)*pow(a*1.75,2.4)+vec3(.42,.22,.17)*core*1.05);float re=smoothstep(.5,.8,b)*band;c+=re*vec3(.75,.09,.22)*.5;float bl=smoothstep(.46,.82,a)*exp(-pow((q.y-.17+w.x*.3)*5.5,2.));c+=bl*vec3(.05,.2,.55)*.62;c+=vec3(.05,.32,.34)*smoothstep(.55,.85,fbm(q*4.+w*2.+40.))*exp(-pow((q.y+.23)*5.,2.))*.5;
 float dk=smoothstep(.43,.68,du)*exp(-pow((q.y+w.y*.32-.012)*9.,2.));c*=1.-.9*dk;c+=stars(q,20.)*1.1;vec3 fine=stars(q+3.,60.);c+=fine*(.03+.3*band)*(1.-dk*.8);
 for(int i=0;i<7;i++){vec2 r=h2(vec2(float(i)*3.1,5.7)),z=p-(r-.5)*vec2(1.*max(.55,R.x/R.y),1.);float d=length(z),k=.6+.6*h1(r),tw=.85+.15*sin(T*1.1+float(i)*2.);float sp=exp(-abs(z.x)*900.)*exp(-abs(z.y)*70./k)+exp(-abs(z.y)*900.)*exp(-abs(z.x)*70./k);c+=mix(vec3(1.,.72,.5),vec3(.62,.78,1.),r.y)*k*tw*(.0000085/(d*d+.0000045)+sp*.7+.02*exp(-d*42.));}return c*1.12;}`);

/* ---------- 🏙️ famous cities ----------
   each city is painted once on a canvas (x -600..600, y 0..600 up from the water line);
   the shader adds the sky, clouds, stars, light glow, moving water and petals around it */
const PETALS = `
vec3 petals(vec2 p,vec3 c,vec3 tint){for(int l=0;l<4;l++){float f=float(l),s=4.5+f*2.7;vec2 g=p*s;g.y+=T*(.2+.07*f)*1.15;g.x+=T*.09+sin(T*.4+g.y*.8+f*2.)*.45;vec2 i=floor(g),r=h2(i+f*19.);if(r.x>.45){vec2 d=fract(g)-.5-(r-.5)*.5;float a=T*(.5+r.y)+r.x*40.,sq=.35+.65*abs(cos(T*(.7+r.x)+r.y*20.));d=rot(a)*d;float rad=.055+.05*r.y,e=length(d*vec2(1.,1.7/sq))/rad;e+=.3*smoothstep(.0,rad,d.x)*smoothstep(.35*rad,0.,abs(d.y));float bl=f<1.?.55:.18;c=mix(c,tint*(.72+.5*r.y)*(1.1-.35*d.x/rad),smoothstep(1.,1.-bl,e)*(f<1.?.55:.88));}}return c;}`;
const CITY = `uniform sampler2D C,D;uniform vec3 K[6];
#define W -.165
vec3 lin(vec3 c){return pow(max(c,0.),vec3(1.5))*.95;}
vec4 dyn(vec2 u){vec2 v=vec2(u.x/.6+.5,u.y/.6);return texture2D(D,v)*step(abs(v.x-.5),.498)*step(v.y,.996);}
float wav(vec2 p){float a=1.,s=0.,z=0.,f=1.,t=T*1.1;vec2 q=p;for(int i=0;i<11;i++){float an=float(i)*2.399+.4;vec2 d=vec2(sin(an),cos(an)*1.3);float x=dot(d,q)*f+t*(1.+float(i)*.12),e=exp(sin(x)-1.);q-=d*e*cos(x)*a*.045;s+=e*a;z+=a;f*=1.23;a*=.8;}return s/z;}` + PETALS + `
vec3 land(vec2 p){float y=max(p.y-W,0.);vec3 c=mix(K[0],K[1],smoothstep(0.,.25,y));c=mix(c,K[2],smoothstep(.15,.6,y));float sd=length(vec2(p.x,y)-K[3].xy),su=step(.5,K[3].z)*step(K[3].z,1.5),mo=step(1.5,K[3].z);
 c+=stars(vec2(p.x,y),34.)*K[5].z*smoothstep(.16,.42,y);
 c+=su*(K[0]*exp(-sd*6.)*.75+vec3(1.,.8,.5)*smoothstep(.034,.0325,sd)*4.);
 float md=smoothstep(.0262,.025,sd);c=mix(c,vec3(1.,.95,.82)*(.22+1.1*smoothstep(.2,.7,fb4(vec2(p.x,y)*58.+3.)))*(1.05-sd*14.),md*mo)+mo*vec3(.4,.42,.5)*(exp(-sd*15.)*.3+exp(-sd*50.)*.25);
 vec2 pr=vec2(p.x,1.)/(y+.13),q=pr*vec2(.6,.8)+vec2(T*.03,T*.008),ld=vec2(K[3].x,1.)/(K[3].y+.13)-pr;ld/=length(ld)+.35;float f=fbm(q+K[1].xy*9.),g=fbm(q+K[1].xy*9.+ld*.17),dn=smoothstep(.45,.74,f)*smoothstep(.02,.1,y),li=clamp(.36+(f-g)*4.4,0.,1.);
 vec3 cc=mix(mix(K[1],K[2],.55)*.62,K[4]*1.3,li*(.5+.6*exp(-y*3.5)));cc+=(su*K[0]+mo*vec3(.35,.4,.5))*li*exp(-sd*7.)*.8;c=mix(c,cc,dn*.9*(1.-.75*mo*smoothstep(.16,.02,sd)));
 vec2 uv=vec2(p.x/1.2+.5,y/.6);vec4 t=texture2D(C,uv);vec3 tc=lin(t.rgb/max(t.a,.004));float lu=dot(tc,vec3(.4,.4,.2)),gr=fb4(uv*vec2(26.,15.)),rim=clamp(t.a-texture2D(C,uv+vec2(sign(K[3].x)*.0014,.0022)).a,0.,1.);tc*=.5+.62*gr;vec2 wc=floor(uv*vec2(330.,120.));float wh=h1(wc);tc*=1.-.28*step(.01,K[5].x)*step(K[5].x,.6)*step(.72,wh)*smoothstep(.12,.3,lu)*(.5+.5*sin(T*(.5+wh)+wh*90.));tc=mix(tc,K[0]*.7,.2*exp(-y*8.));tc+=rim*mix(vec3(.3,.36,.5),K[0]*1.3,su)*.8;vec2 sg=floor(uv*vec2(620.,310.));tc+=K[5].x*vec3(1.,.9,.7)*step(.955,h1(sg+floor(T*5.+h1(sg)*7.)))*smoothstep(.16,.4,lu)*step(.7,t.a)*2.2;c=mix(c,tc,t.a);
 vec3 b=lin(texture2D(C,uv,3.).rgb)*.3+lin(texture2D(C,uv,4.6).rgb)*.5+lin(texture2D(C,uv,6.).rgb)*.5;float ng=step(.5,mo+K[5].x);
 float mi=smoothstep(.085,0.,y)*smoothstep(.3,.75,fb4(vec2(p.x*4.5-T*.06,y*15.+T*.03)));c=mix(c,K[0]*.55,mi*.26);
 vec4 d=dyn(vec2(p.x,y));c=mix(c,lin(d.rgb/max(d.a,.004))*1.15,d.a);vec3 dg=vec3(0);for(int i=0;i<6;i++){float a=float(i)*1.047;dg+=dyn(vec2(p.x,y)+vec2(cos(a),sin(a))*(.005+.004*mod(float(i),2.))).rgb;}c+=dg*dg*.028*ng;
 return c+(b*b*1.1+b*.12)*ng+b*.05;}
vec3 scene(vec2 p){p.x+=.013*sin(T*.16);p=(p-vec2(0.,W))*(.975+.025*cos(T*.11))+vec2(0.,W);float d=max(W-p.y,0.),s=step(p.y,W);vec3 n=vec3(0.,1.,0.);vec2 q=p;
 if(p.y<W){vec2 w=vec2(p.x,.8)/(d+.012)*2.6;float e=.012+.004/(d+.02),a=wav(w),k=.12+.88*smoothstep(0.,.2,d);n=vec3((a-wav(w+vec2(e,0.)))/e*k,1.,(a-wav(w+vec2(0.,e)))/e*k);q=vec2(p.x+n.x*.05*(.25+d*3.),W+abs(d*(1.02+n.z*.42)+n.z*.012)+.002);}
 vec3 c=land(q);if(p.y<W){float fr=clamp(.3+.62*exp(-d*3.2)+n.z*.22,.1,1.);c=mix(K[2]*.3+K[1]*.05,c,fr);float gl=pow(max(0.,1.-abs(p.x-K[3].x+n.x*.16)*(9.-d*9.)),3.)*smoothstep(.12,.5,n.z)*step(.5,K[3].z);c+=gl*mix(vec3(.55,.6,.7),vec3(1.2,.75,.4),step(K[3].z,1.5))*.5*smoothstep(.3,.12,d);}if(K[5].y>.5)c=petals(p,c,vec3(1.15,.62,.72));return c;}`;

let g, rd;
const seed = (n) => { rd = () => (n = (n * 16807) % 2147483647) / 2147483647; };
const lg = (x0, y0, x1, y1, ...cs) => { const q = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; };
const up = (y0, y1, ...cs) => lg(0, y0, 0, y1, ...cs);
const path = (p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const P = (p, f) => { path(p); g.fillStyle = f; g.fill(); };
const B = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
const O = (x, y, rx, ry, f, a = 0, b = 7) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, a, b); g.fillStyle = f; g.fill(); };
const L = (p, w, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const prof = (cx, pr) => [...pr.map(([w, y]) => [cx - w, y]), ...pr.slice().reverse().map(([w, y]) => [cx + w, y])];
// a round or square body: a width profile, filled, then shaded across so that it has volume
const sv = (cx, pr, f, k = .6) => { const w = Math.max(...pr.map((q) => q[0])), y0 = pr[0][1], y1 = pr[pr.length - 1][1]; g.save(); path(prof(cx, pr)); g.fillStyle = f; g.fill(); g.clip(); B(cx - w, y0, w * 2, y1 - y0, lg(cx - w, 0, cx + w, 0, `rgba(8,4,24,${k})`, "rgba(255,240,210,.12)", "rgba(8,4,24,0)", `rgba(8,4,24,${k * .8})`)); g.restore(); };
const arc = (r, y, h, n = 16, e = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2; return [r * Math.cos(a) ** e, y + h * Math.sin(a)]; });
const arch = (x, y, w, h, f) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y + h - w / 2); g.arc(x, y + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = f; g.fill(); };
const wins = (x, y, w, h, sx, sy, p, cs, ww = .5, hh = .5) => { for (let a = x + sx * .3; a < x + w - sx * .4; a += sx) for (let b = y + sy * .4; b < y + h - sy * .6; b += sy) if (rd() < p) { g.globalAlpha = .35 + rd() * .65; B(a, b, sx * ww, sy * hh, cs[rd() * cs.length | 0]); } g.globalAlpha = 1; };
const WARM = ["#ffd58a", "#ffbe62", "#ffe9bd", "#ff9f4a"], CITYW = ["#ffe2a6", "#ffc878", "#fff3d6", "#bfe0ff"];
const line = (h0, h1, w0, w1, f, p, cs, env = () => 1, y = 0) => { for (let x = -600; x < 600;) { const w = w0 + rd() * (w1 - w0), h = (h0 + rd() * rd() * (h1 - h0)) * env(x + w / 2); B(x, y, w + .6, h, f); if (rd() < .3) B(x + w * .3, y + h, w * .3, 3 + rd() * 5, f); if (rd() < .12) B(x + w / 2, y + h, .8, 14, f); wins(x, y, w, h, 3.4, 5, p, cs); x += w; } };
const haze = (c, h) => { g.globalCompositeOperation = "source-atop"; B(-600, 0, 1200, h, up(0, h, c + "e0", c + "00")); g.globalCompositeOperation = "source-over"; };
const lamps = (y, st, c = "#ffdf9c", r = 1.3) => { for (let x = -600; x < 600; x += st) { B(x - .3, y - 6, .6, 6, "#14101c"); O(x, y, r, r, c); } };
const trees = (y, h, f, n = 260) => { for (let i = 0; i < n; i++) { const x = -600 + rd() * 1200, r = h * (.35 + rd() * .5); O(x, y + rd() * h * .6, r, r * .85, f); } B(-600, 0, 1200, y + 1, f); };
const hill = (y, a, f, k = 1) => { const p = [[-600, 0]], o = rd() * 9; for (let x = -600; x <= 600; x += 6) p.push([x, y + a * (Math.sin(x * .008 * k + o) * .5 + Math.sin(x * .021 * k + o * 2) * .28 + Math.sin(x * .06 * k + o * 3) * .08)]); P([...p, [600, 0]], f); };
const flood = (y0, y1) => up(y0, y1, "#ffdc96", "#d99a4e", "#8f5a3c", "#5b3a3a");
const palm = (x, y, h, f) => { const t = x + (rd() - .5) * h * .25; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y + h * .6, t, y + h); g.lineWidth = h * .035; g.strokeStyle = f; g.stroke(); for (let i = 0; i < 15; i++) { const a = -.5 + i / 14 * (Math.PI + 1), l = h * (.3 + rd() * .1), ex = t + Math.cos(a) * l, ey = y + h + Math.sin(a) * l * .62 - l * .22; for (let j = 0; j < 9; j++) { const q = j / 9, mx = t + (ex - t) * q, my = y + h + (ey - y - h) * q + Math.sin(q * 3.1) * l * .16; L([[mx, my], [mx + (ex - t) * .1, my - h * .06 * (1 - q * .5)]], h * .011, f); } g.beginPath(); g.moveTo(t, y + h); g.quadraticCurveTo((t + ex) / 2, y + h + (ey - y - h) / 2 + l * .2, ex, ey); g.lineWidth = h * .012; g.stroke(); } };
const minaret = (x, y, h, w = 5) => { sv(x, [[w * 1.25, y], [w * 1.25, y + h * .12], [w, y + h * .16], [w, y + h * .5], [w * 1.6, y + h * .52], [w * 1.6, y + h * .545], [w * .86, y + h * .55], [w * .86, y + h * .7], [w * 1.4, y + h * .72], [w * 1.4, y + h * .74], [w * .72, y + h * .745], [w * .72, y + h * .83], [w * .95, y + h * .835], [.5, y + h * .985], [.35, y + h * 1.03]], up(y, y + h, "#ffdf9e", "#e0a860", "#c98d58", "#7a5a78"), .55); for (const k of [.545, .74]) B(x - w * 1.5, y + h * k, w * 3, 1.5, "#ffe9b0"); };
const domed = (x, y, r, h, f, k = .55) => { sv(x, arc(r, y, h), f, k); L([[x, y + h], [x, y + h + r * .3 + 3]], .9, "#ffdf90"); };

const PAINT = {
  erbil() {
    seed(41); hill(70, 34, "#4a3560"); line(14, 40, 14, 40, "#3a2a50", .32, WARM); haze("#a0587a", 80);
    // the old round mound with the citadel houses on its rim
    P([[-470, 0], [-430, 14], [-300, 92], [300, 92], [430, 14], [470, 0]], up(0, 96, "#8a5a3c", "#a86f42", "#7a4a3a"));
    for (let i = 0; i < 500; i++) { const y = 10 + rd() * 78, x = (rd() - .5) * 2 * (430 - y * 1.4); B(x, y, 2 + rd() * 9, .8, rd() < .5 ? "#6b402f55" : "#e0a06033"); }
    for (let x = -304; x < 304;) { const w = 16 + rd() * 20, h = 40 + rd() * 22; sv(x + w / 2, [[w / 2 + .4, 86], [w / 2 + .4, 86 + h]], up(80, 86 + h, "#ffd08a", "#dc9a55", "#a5673f"), .28); const n = w > 26 ? 3 : 2; for (let i = 0; i < n; i++) { const c = x + (i + .5) * w / n; arch(c, 92, w / n * .62, h * .62, "#a0602f"); arch(c, 95, w / n * .34, h * .34, rd() < .6 ? "#fff0b8" : "#4a2a22"); } B(x, 86 + h - 2, w, 2.4, "#f2bd78"); x += w; }
    sv(0, [[36, 84], [36, 166]], up(80, 166, "#ffe0a0", "#e8a860", "#b87848"), .25); arch(0, 86, 38, 66, "#8a4f2a"); arch(0, 86, 27, 52, "#fff0be"); arch(0, 86, 12, 26, "#6a3a1e");
    for (const s of [-1, 1]) { sv(s * 40, [[9, 84], [9, 172]], up(80, 172, "#ffe0a0", "#e0a058", "#b07045"), .5); for (let i = 0; i < 3; i++) B(s * 40 - 8 + i * 6, 172, 4, 5, "#c98a50"); }
    L([[0, 166], [0, 236]], 1.6, "#e8e0d0"); sv(-196, [[17, 0], [17, 34], [12, 36], [11, 150], [13, 152], [13, 156], [8, 160], [7, 178]], flood(0, 200), .6); for (let y = 42; y < 146; y += 9) for (let i = -2; i < 3; i++) P([[-196 + i * 5 - 2.4, y], [-196 + i * 5, y + 4], [-196 + i * 5 + 2.4, y], [-196 + i * 5, y - 4]], i % 2 ? "#2aa0a066" : "#6a3a2066");
    for (let x = -590; x < 600; x += 17) { arch(x, 0, 16.5, 27, "#c88a50"); arch(x, 0, 11, 21, "#ffd98e"); arch(x, 0, 11, 9, "#6a3a24"); } B(-600, 25, 1200, 4, "#e8b070");
    trees(2, 7, "#1d2a22", 150); lamps(16, 44);
  },
  istanbul() {
    seed(77); hill(46, 30, "#5a3a5c"); haze("#c8607a", 70); sv(196, [[13, 30], [13, 120], [17, 122], [17, 130], [12, 132], [12, 140], [0, 172]], flood(30, 172), .6);
    hill(40, 14, "#2c2238", 1.4); for (let i = 0; i < 420; i++) { const x = -600 + rd() * 1200, y = rd() * 40, w = 7 + rd() * 13, h = 8 + rd() * 12; B(x, y, w, h, ["#4a3040", "#5c3a44", "#3a2838", "#6b4448"][rd() * 4 | 0]); P([[x - 1, y + h], [x + w / 2, y + h + 4], [x + w + 1, y + h]], "#7a3c38"); wins(x, y, w, h, 3.6, 5, .5, WARM); }
    const y0 = 52, D = up(y0 + 20, 215, "#e8c090", "#a89aa8", "#6f7898"); for (const [x, h] of [[-168, 196], [168, 196], [-118, 232], [118, 232]]) minaret(x, y0, h, 4.6);
    sv(0, [[150, y0], [150, y0 + 30]], up(y0, y0 + 40, "#ffd993", "#d09a5c"), .35); for (let x = -141; x < 146; x += 13) { arch(x, y0, 9, 23, "#8a5a3a"); arch(x, y0, 5.6, 16, "#ffeab4"); } for (let x = -140; x < 146; x += 20) domed(x, y0 + 30, 9, 7, D);
    sv(0, [[98, y0 + 26], [98, y0 + 60]], up(y0 + 26, y0 + 66, "#ffd58c", "#c08a58"), .4); for (let x = -90; x < 95; x += 12) arch(x, y0 + 36, 6, 15, "#fff0c0");
    for (const s of [-1, 1]) { domed(s * 74, y0 + 60, 21, 17, D); domed(s * 43, y0 + 60, 37, 30, D); sv(s * 62, [[8, y0 + 60], [8, y0 + 92], [9.5, y0 + 93], [6, y0 + 102], [0, y0 + 108]], flood(y0 + 50, y0 + 112), .6); }
    domed(0, y0 + 56, 46, 35, D); for (let x = -34; x < 36; x += 8.5) arch(x, y0 + 60, 4.6, 11, "#fff0c0");
    sv(0, [[56, y0 + 88], [56, y0 + 104]], up(y0 + 86, y0 + 108, "#ffe0a0", "#d09a60"), .5); for (let x = -50; x < 54; x += 7.2) arch(x, y0 + 90, 4, 11, "#fff6d0"); domed(0, y0 + 104, 56, 46, D); for (let i = -4; i < 5; i++) { g.beginPath(); g.ellipse(0, y0 + 104, Math.abs(i) * 12.6 + .1, 45, 0, i < 0 ? Math.PI / 2 : 0, i < 0 ? Math.PI : Math.PI / 2); g.lineWidth = .6; g.strokeStyle = "#e8d8d055"; g.stroke(); }
    trees(10, 9, "#1a2224", 210); B(-600, 0, 1200, 6, "#241a28"); lamps(11, 31);
  },
  dubai() {
    seed(23); const env = (x) => .5 + .8 * Math.exp(-((x / 260) ** 2)); line(50, 190, 14, 34, up(0, 190, "#2a2c5c", "#1c1f48"), .3, CITYW, env); haze("#5a4a94", 150);
    const tw = (x, w, h, c, t) => { sv(x, [[w, 0], [w, h], ...(t || [])], up(0, h, c, "#1a2050"), .6); wins(x - w, 0, 2 * w, h, 3.2, 4.4, .5, CITYW); };
    tw(-92, 15, 190, "#3a4a86", [[1, 226]]); tw(-138, 13, 160, "#46427c"); tw(-190, 17, 205, "#2e3c78", [[9, 216], [9, 224]]); tw(92, 15, 168, "#40488a"); tw(132, 14, 218, "#324a88", [[0, 250]]); tw(180, 16, 186, "#3a3c78", [[0, 214]]); tw(226, 17, 150, "#3a4680"); tw(-240, 16, 142, "#40407c");
    // Burj Khalifa: three wings that step back in a spiral
    const LW = [46, 40, 40, 33, 33, 26, 26, 19.5, 19.5, 14, 14, 9.5], RW = [46, 46, 37, 37, 29.5, 29.5, 22.5, 22.5, 16.5, 16.5, 11.5, 11.5], N = 12, H = 345, lp = [], rp = []; for (let i = 0; i < N; i++) { const a = H * (i / N) ** .92, b = H * ((i + 1) / N) ** .92; lp.push([-LW[i], a], [-LW[i], b]); rp.push([RW[i], a], [RW[i], b]); }
    g.save(); path([...lp, [-6, H], [-6, 385], [-3, 388], [-3, 430], [-1, 434], [-.6, 505], [.6, 505], [1, 434], [3, 430], [3, 388], [6, 385], [6, H], ...rp.reverse()]); g.fillStyle = up(0, 460, "#ffe2b0", "#b6b8dc", "#8ea6e0", "#dfeaff"); g.fill(); g.clip(); for (let x = -46; x < 47; x += 2.4) B(x, 0, .9, 520, "#1c2458b0"); B(-46, 0, 92, 520, lg(-46, 0, 46, 0, "#0a1040b0", "#ffffff22", "#0a104022", "#0a1040a0")); wins(-46, 0, 92, 440, 2.4, 4.2, .42, ["#fff3cf", "#ffe0a0", "#e6f0ff"], .6, .5); for (let i = 1; i < N; i++) { const y = H * (i / N) ** .92; B(-46, y - 2.6, 92, 2.2, "#fff4d6d0"); } g.restore(); O(0, 505, 1.6, 1.6, "#fff");
    for (const x of [-330, -300, 300, 340]) palm(x, 6, 44, "#101428"); trees(1, 6, "#121a30", 160); for (let x = -46; x < 230; x += 30) palm(x + (x < 40 ? -210 : 0), 4, 30 + rd() * 8, "#0e1430"); lamps(12, 26);
  },
  paris() {
    seed(12); line(16, 42, 20, 44, "#2c2c58", .32, WARM); haze("#a0688c", 60); domed(-176, 40, 22, 30, "#5a5078"); trees(8, 15, "#1c2038", 230);
    const H = 415, w = (y) => 78 * Math.exp(-3.15 * y / H) + 1.6 * (1 - y / H), leg = (y) => 23 - y * .075, G = up(0, H, "#ffc65c", "#f0a53c", "#e39432", "#ffd070"), lat = (l, r, y0, y1, n = 2) => { for (let y = y0; y < y1;) { const a = l(y), b = r(y), h = Math.max(3.2, (b - a) / n * .95), y2 = Math.min(y + h, y1), c = l(y2), d = r(y2); for (let i = 0; i < n; i++) { const m = (k, p, q) => p + (q - p) * k / n; L([[m(i, a, b), y], [m(i + 1, c, d), y2]], .75, "#ffe6a0"); L([[m(i + 1, a, b), y], [m(i, c, d), y2]], .75, "#ffd880"); } L([[a, y], [b, y]], .7, "#ffedb8"); y = y2; } L([[l(y0), y0], [l((y0 + y1) / 2), (y0 + y1) / 2], [l(y1), y1]], 1.2, "#fff0c0"); L([[r(y0), y0], [r((y0 + y1) / 2), (y0 + y1) / 2], [r(y1), y1]], 1.2, "#fff0c0"); };
    const ys = Array.from({ length: 30 }, (_, i) => i / 29 * 146); for (const s of [-1, 1]) { P([...ys.map((y) => [s * w(y), y]), ...ys.slice().reverse().map((y) => [s * Math.max(2, w(y) - leg(y)), y])], "#7a4c18"); const o = (y) => s * w(y), n = (y) => s * Math.max(2, w(y) - leg(y)); lat(s < 0 ? o : n, s < 0 ? n : o, 0, 66); lat(s < 0 ? o : n, s < 0 ? n : o, 72, 140); P([[s * 80, 0], [s * 80, 9], [s * 52, 9], [s * 52, 0]], "#c89048"); }
    const zs = Array.from({ length: 30 }, (_, i) => 140 + i / 29 * 236); P(prof(0, zs.map((y) => [w(y), y])), up(140, 380, "#5a3410", "#8a5418")); lat((y) => -w(y), (y) => w(y), 146, 376, 2);
    g.beginPath(); g.ellipse(0, 12, 46, 50, 0, 0, Math.PI); g.lineWidth = 4; g.strokeStyle = "#e8a840"; g.stroke(); g.lineWidth = 1; g.strokeStyle = "#fff0c0"; g.stroke();
    B(-53, 64, 106, 9, G); B(-55, 71, 110, 2.6, "#fff2c4"); for (let x = -51; x < 51; x += 4) B(x, 65, 1.4, 6, "#6a3f14"); B(-28.5, 138, 57, 8, G); B(-30, 144, 60, 2.2, "#fff2c4"); B(-6.5, 374, 13, 7, "#ffe09a"); B(-4, 381, 8, 8, "#e8a848"); B(-.8, 389, 1.6, 34, "#ffe0a0"); O(0, 391, 3, 3, "#fff"); trees(4, 10, "#121830", 260); B(-600, 0, 1200, 8, "#3a3450"); for (let x = -600; x < 600; x += 5) B(x, 1, 3.6, 5, "#5a4a60"); lamps(17, 27, "#ffe6b0", 1.6);
  },
  london() {
    seed(31); line(20, 70, 18, 40, "#4a4270", .3, WARM); haze("#b87890", 70);
    const pin = (x, y, h, w = 2) => { sv(x, [[w, y], [w, y + h * .5], [w * 1.4, y + h * .52], [0, y + h]], up(y, y + h, "#ffd48a", "#b07848"), .4); };
    B(-600, 0, 596, 72, up(0, 76, "#ffd88f", "#d29a52", "#9a6844")); for (let x = -598; x < -8; x += 9) { B(x, 0, 1.6, 78, "#ffe0a0"); for (const y of [8, 26, 46]) { arch(x + 5.3, y, 4.6, 14, "#7a4a2c"); if (rd() < .75) arch(x + 5.3, y + 1, 3, 11, "#fff2c0"); } } for (let x = -597; x < -6; x += 18) pin(x, 72, 17); B(-600, 70, 596, 2.4, "#ffe9b8");
    sv(-318, [[36, 0], [36, 210], [38, 212], [38, 218]], flood(0, 230), .45); for (const x of [-352, -284]) pin(x, 214, 34, 5);
    sv(-138, [[17, 60], [17, 112], [13, 114], [12, 136], [8, 138], [0, 206]], flood(60, 210), .5); for (const x of [-152, -124]) pin(x, 106, 26);
    // Big Ben
    const cx = -26; sv(cx, [[23, 0], [23, 192], [25.5, 194], [25.5, 242], [23, 244]], up(0, 245, "#ffdc94", "#e2a85c", "#c89058", "#e8b870"), .42); for (let i = -4; i < 5; i++) { B(cx + i * 5 - .6, 6, 1.2, 184, "#8a5834a0"); } for (let y = 14; y < 186; y += 21) { B(cx - 23, y, 46, 1.6, "#ffe9b4"); for (let i = -4; i < 4; i++) arch(cx + i * 5 + 2.5, y + 4, 2.4, 12, "#6a4028"); }
    for (const s of [-1, 1]) { sv(cx + s * 24, [[3, 0], [3, 246], [4, 247], [0, 262]], up(0, 260, "#ffe0a0", "#d8a060"), .4); } O(cx, 218, 20.5, 20.5, "#a87430"); O(cx, 218, 18.5, 18.5, "#fffbe6"); g.lineWidth = .8; g.strokeStyle = "#6a5030"; g.beginPath(); g.arc(cx, 218, 13, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; L([[cx + Math.cos(a) * 13.6, 218 + Math.sin(a) * 13.6], [cx + Math.cos(a) * 17, 218 + Math.sin(a) * 17]], 1.2, "#3a2a20"); } L([[cx, 218], [cx, 233]], 1.4, "#22182a"); L([[cx, 218], [cx + 9.5, 218]], 2, "#22182a");
    sv(cx, [[22, 244], [22, 262]], up(244, 262, "#ffe6a8", "#e0a860"), .4); for (let i = -3; i < 4; i++) arch(cx + i * 6, 245, 4, 14, "#fff6d0"); sv(cx, [[24, 262], [15, 288], [15, 298], [16, 299], [0, 348]], up(262, 348, "#8a7a80", "#55587a", "#c8a060"), .55); B(cx - 15, 289, 30, 8, "#ffe6a0"); L([[cx, 346], [cx, 362]], 1, "#ffe0a0");
    // Westminster Bridge
    B(6, 22, 594, 13, up(20, 36, "#5a7a68", "#7a9a80")); B(6, 34, 594, 1.6, "#ffe6b0"); for (let x = 6; x < 600; x += 62) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 24); g.lineTo(x + 62, 24); g.lineTo(x + 62, 0); g.lineTo(x + 57, 0); g.ellipse(x + 31, 0, 26, 19, 0, 0, Math.PI); g.lineTo(x + 5, 0); g.closePath(); g.fillStyle = up(0, 26, "#4a5a60", "#6a8a78"); g.fill(); } for (let x = 12; x < 600; x += 31) { B(x - .5, 35, 1, 13, "#1c1c30"); O(x, 49, 2, 2, "#ffe9b8"); }
    B(-600, 0, 606, 7, "#4a3440"); lamps(13, 24);
  },
  newyork() {
    seed(58); const env = (x) => .55 + .7 * Math.exp(-(((x + 10) / 230) ** 2)); line(70, 190, 12, 28, up(0, 190, "#4a3a74", "#33306a"), .34, CITYW, env); haze("#c06a88", 170); line(40, 175, 14, 30, up(0, 190, "#2c2856", "#232458"), .46, CITYW, env); haze("#8a4a7a", 70);
    const bx = (x, w, h, c, t = []) => { sv(x, [[w, 0], [w, h], ...t], up(0, h, c, "#23224e"), .55); wins(x - w, 0, 2 * w, h, 3, 4.4, .58, CITYW); };
    bx(-60, 14, 178, "#4a3c70"); bx(-92, 13, 146, "#383468"); bx(56, 15, 192, "#40386e", [[9, 196], [9, 206]]); bx(-205, 16, 176, "#3a3468"); bx(168, 14, 164, "#443a70"); bx(205, 15, 188, "#36346c"); bx(238, 15, 140, "#40386c");
    sv(-150, [[25, 0], [25, 40], [14, 268], [2, 272], [1, 335]], up(0, 335, "#5a6cb0", "#7a98d8", "#b8d0ff"), .5); P([[-164, 268], [-136, 268], [-150, 40]], "#cfe0ff30"); wins(-172, 0, 44, 40, 3, 4.4, .6, CITYW); for (let y = 44; y < 264; y += 4.6) { const w = 25 - 11 * (y - 40) / 228; for (let x = -w + 2; x < w - 2; x += 3) if (rd() < .4) B(-150 + x, y, 1.6, 2.2, "#fff0c8a0"); } O(-150, 335, 1.6, 1.6, "#fff");
    sv(114, [[17, 0], [17, 176], [13, 178], [13, 206], [11.5, 208], [10.5, 222], [8, 236], [5, 252], [2.4, 268], [.5, 306]], up(0, 306, "#5a4a78", "#8a7a98", "#f4ecff"), .5); wins(97, 0, 34, 204, 2.9, 4.2, .62, CITYW); for (let i = 0; i < 5; i++) { const y = 208 + i * 10, w = 11.5 - i * 2; g.beginPath(); g.ellipse(114, y, w, w * 1.25, 0, 0, Math.PI); g.lineWidth = 1.3; g.strokeStyle = "#fffbea"; g.stroke(); }
    // Empire State Building
    const E = [[50, 0], [50, 34], [40, 36], [40, 88], [33, 90], [33, 116], [26, 118], [26, 268], [22, 270], [22, 288], [17, 290], [17, 302], [8.5, 306], [8.5, 330], [6, 338], [2.4, 342], [2, 368], [.7, 370], [.5, 420]]; g.save(); path(prof(0, E)); g.fillStyle = up(0, 345, "#8a6a70", "#6a5a84", "#b89a98", "#fff0d0"); g.fill(); g.clip(); for (let x = -50; x < 51; x += 5) B(x, 0, 2, 300, "#2a204880"); wins(-50, 0, 100, 268, 2.5, 4.3, .62, CITYW, .6); B(-26, 262, 52, 160, up(262, 420, "#ffd48800", "#ffe2a8", "#ffffff")); for (let x = -22; x < 23; x += 4.4) B(x, 266, 1.2, 40, "#8a5a50a0"); B(-50, 0, 100, 300, lg(-50, 0, 50, 0, "#0c082880", "#ffffff10", "#0c082810", "#0c082890")); g.restore(); O(0, 420, 1.5, 1.5, "#ff6a6a");
    line(18, 62, 16, 34, "#17173a", .5, CITYW); trees(1, 5, "#10142c", 180); lamps(9, 22);
  },
  cairo() {
    seed(9); hill(40, 30, "#d08a58"); haze("#ffb060", 60);
    const py = (x, w, h, ax, a, b, cap) => { P([[x - w, 0], [x + ax, h], [x + w * .28, 0]], a); P([[x + w * .28, 0], [x + ax, h], [x + w, 0]], b); g.save(); path([[x - w, 0], [x + ax, h], [x + w, 0]]); g.clip(); for (let y = 2; y < h; y += 3.1) { g.globalAlpha = .25 + rd() * .3; B(x - w, y, 2 * w, .8, "#4a2420"); g.globalAlpha = 1; for (let i = 0; i < 26 * (1 - y / h); i++) B(x - w + rd() * 2 * w, y, 2 + rd() * 5, 2.4, rd() < .5 ? "#ffd08a28" : "#30141828"); } if (cap) { P([[x + ax - w * .23, h * .78], [x + ax - w * .1, h * .8], [x + ax, h * .765], [x + ax + w * .12, h * .8], [x + ax + w * .23, h * .78], [x + ax, h]], "#ffe0b0b0"); } B(x - w, 0, 2 * w, h * .4, up(0, h * .4, "#f0985080", "#f0985000")); g.restore(); };
    py(232, 112, 92, 0, "#e0935c", "#7a4448"); py(94, 150, 176, 4, "#f0a868", "#7c4146", true); py(-104, 186, 214, 0, "#f7b26c", "#864448");
    hill(26, 12, "#a8603f", 1.2); hill(14, 10, "#5c3038", 1.6); for (let i = 0; i < 34; i++) palm(-600 + rd() * 1200, 4 + rd() * 8, 38 + rd() * 34, "#1f1424"); trees(3, 8, "#1c1424", 240);
  },
  japan() {
    seed(63); const H = 268, fj = [], X = 40; for (let i = 0; i <= 60; i++) { const t = i / 60; fj.push([26 + 520 * (1 - t) ** 1.5, H * t]); } const out = prof(X, fj); g.save(); path(out); g.fillStyle = up(0, H, "#8a78b8", "#5c64a4", "#46548e"); g.fill(); g.clip(); for (let i = 0; i < 90; i++) { const a = (rd() - .5) * 2, x0 = X + a * 20, x1 = X + a * (70 + rd() * 330); g.globalAlpha = .1 + rd() * .16; L([[x0, H], [X + (x1 - X) * .35, H * .62], [x1, 0]], 1 + rd() * 4, rd() < .5 ? "#2c3468" : "#b8a0d0"); } g.globalAlpha = 1;
    // snow: many thin soft streaks that run down the slope, thick at the top and thinning out
    P([[X - 200, H + 9], [X - 90, 222], [X, 214], [X + 90, 222], [X + 200, H + 9]], up(205, 236, "#ffffff00", "#ffffff")); for (let i = 0; i < 620; i++) { const a = (rd() - .5) * 2, s = .3 + rd() * .7, y1 = H - (28 + 96 * s * (.55 + .45 * Math.sin(a * 17) * Math.sin(a * 7 + 1))), hw = (y) => 26 + 520 * (1 - y / H) ** 1.5; const pts = []; for (let k = 0; k <= 6; k++) { const y = H + 2 - (H + 2 - y1) * k / 6; pts.push([X + a * hw(Math.min(y, H)), y]); } g.globalAlpha = .2 + rd() * .4; L(pts, .7 + rd() * 2.1, rd() < .82 ? "#ffffff" : "#d8d0f0"); } g.globalAlpha = 1; P([[X, H + 9], [X + 14, 215], [X + 60, 130], [X + 400, 0], [X + 400, H + 9]], "#4c549c60"); for (let i = 0; i < 60; i++) { const a = (rd() - .5) * 2; g.globalAlpha = .25; L([[X + a * 20, H], [X + a * (52 + rd() * 30), 170 + rd() * 20]], .8, "#8a90c8"); } g.globalAlpha = 1; g.restore(); haze("#f0a8c0", 150);
    hill(40, 26, "#6a5890"); haze("#e8a0c0", 50); hill(20, 14, "#3c3a62", 1.7); trees(6, 10, "#2c3050", 200); for (let i = 0; i < 60; i++) { const x = -600 + rd() * 1200; B(x, 5 + rd() * 16, 2, 1.6, "#ffe0a0"); }
    // five-storey pagoda on its hill
    P([[-330, 0], [-250, 34], [-160, 58], [-60, 50], [10, 14], [30, 0]], up(0, 60, "#1c2238", "#33304e")); const cx = -118; let y = 56; B(cx - 26, 52, 52, 6, "#8a8098"); for (let i = 0; i < 5; i++) { const w = 23 - i * 2.4, r = 40 - i * 3.8, h = 21 - i * .7; sv(cx, [[w, y], [w, y + h]], up(y, y + h, "#ff6a48", "#c22f2c"), .4); for (let k = -2; k < 3; k++) B(cx + k * w * .42 - .9, y, 1.8, h, "#7a1a20"); B(cx - w * .55, y + 3, w * .34, h - 9, "#ffe2a0"); B(cx + w * .21, y + 3, w * .34, h - 9, "#ffe2a0"); B(cx - w * 1.15, y + 1, w * 2.3, 1.6, "#ffb080"); const q = y + h; g.beginPath(); g.moveTo(cx - r, q + 1.5); g.quadraticCurveTo(cx - r * .62, q - 1.5, cx, q - 1.5); g.quadraticCurveTo(cx + r * .62, q - 1.5, cx + r, q + 1.5); g.quadraticCurveTo(cx + r * .55, q + 4, cx + w * .8, q + 11); g.lineTo(cx - w * .8, q + 11); g.quadraticCurveTo(cx - r * .55, q + 4, cx - r, q + 1.5); g.fillStyle = up(q - 2, q + 11, "#8a5a70", "#3a3a58"); g.fill(); L([[cx - r, q + 1.6], [cx - r * .62, q - 1], [cx, q - 1.2], [cx + r * .62, q - 1], [cx + r, q + 1.6]], .8, "#ffc890"); y = q + 9; }
    B(cx - .9, y, 1.8, 40, "#d8b070"); for (let i = 0; i < 8; i++) O(cx, y + 6 + i * 3.6, 4.6 - i * .35, .9, "#e8c080");
    const sk = (x, y, r, n) => { L([[x, y - r], [x + 2, y]], 3, "#33202c"); for (let i = 0; i < n; i++) { const a = rd() * 6.283, d = Math.sqrt(rd()) * r, px = x + Math.cos(a) * d * 1.35, py = y + Math.sin(a) * d * .75, s = 1.2 + rd() * 2.4, k = (py - y) / r + rd() * .7; O(px, py, s, s, k > .5 ? "#ffe6ee" : k > .1 ? "#ffbdd2" : k > -.3 ? "#ee8fb2" : "#b8608c"); } }; for (const [x, y, r] of [[-220, 56, 34], [-172, 66, 24], [-52, 60, 32], [-10, 34, 26], [-280, 30, 34], [150, 16, 24], [205, 20, 30], [262, 18, 28], [-360, 24, 34], [340, 20, 34], [430, 20, 30], [-450, 22, 32]]) sk(x, y, r, r * 26);
  },
  rome() {
    seed(17); line(18, 52, 24, 50, "#2c2a52", .25, WARM); domed(-190, 46, 26, 34, "#4a4470"); haze("#8a5470", 60);
    // Colosseum: a curved wall, so the arches get narrower toward its sides
    const cx = -4, R0 = 214, bay = (R, a0, a1, tiers, h0, hs, top, shade) => { const n = 80, X = (t) => cx + R * Math.sin(t), Y = (t, y) => y + (Math.cos(t) - .5) * -9 * (y < 20 ? 1 : 0) + (y >= 20 ? Math.cos(t) * y * .06 : 0), ed = (y) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [X(t), Y(t, y)]; }), tot = h0 + hs.reduce((s, h) => s + h, 0) + top; g.save(); path([...ed(0), ...ed(tot).reverse()]); g.fillStyle = up(0, tot, "#ffcf86", "#e0a260", "#b9794e", "#8f5f50"); g.fill(); g.clip(); B(cx - R, -10, 2 * R, tot + 40, lg(cx - R, 0, cx + R, 0, "#1a0c28d0", "#1a0c2840", "#fff0d010", "#1a0c2830", "#1a0c28c0")); for (let i = 0; i < 900; i++) B(cx - R + rd() * 2 * R, rd() * tot * 1.1, 2 + rd() * 6, 1, rd() < .5 ? "#4a201c40" : "#ffe6b030"); if (shade) B(cx - R, 0, 2 * R, tot + 30, shade); g.restore(); let y = h0; const N = Math.round(R / 214 * 34), st = Math.PI / N; for (const h of hs) { L(ed(y), 1.8, "#ffe2a8"); for (let a = -Math.PI / 2 + st / 2; a < Math.PI / 2; a += st) if (a > a0 + st * .4 && a < a1 - st * .4) { const w = st * R * Math.cos(a), yy = Y(a, y + 2); if (w > 1.5) { arch(X(a), yy, w * .62, h - 7, "#5a2a1c"); arch(X(a) - w * .05, yy, w * .46, h - 10, up(yy, yy + h, "#fff0b0", "#ffb04a", "#8a4420")); B(X(a - st / 2) - .8, yy, 1.5, h - 3, "#ffe0a4b0"); } } y += h; } L(ed(y), 2, "#ffe2a8"); L(ed(tot), 1.6, "#f0c488"); if (top > 20) for (let a = -Math.PI / 2 + st / 2; a < Math.PI / 2; a += st) if (a > a0 && a < a1) B(X(a) - st * R * Math.cos(a) * .16, Y(a, y + 12), st * R * Math.cos(a) * .32, 7, rd() < .5 ? "#ffdc90" : "#4a2620"); };
    bay(R0 * .93, -1.45, 1.5, 0, 4, [40, 40], 12, "#2a123040"); bay(R0, -1.52, .42, 0, 4, [42, 42, 40], 34); { const x0 = cx + 214 * Math.sin(.42) - 1, W1 = [[x0, 0], [x0, 171], [cx + 93, 158], [cx + 97, 157], [cx + 101, 141], [cx + 106, 139], [cx + 109, 124], [cx + 115, 122], [cx + 118, 106], [cx + 125, 103], [cx + 128, 88], [cx + 134, 86], [cx + 134, 0]]; P(W1, up(0, 170, "#e09a55", "#a8683f", "#6e4238")); g.save(); path(W1); g.clip(); for (let i = 0; i < 260; i++) B(x0 + rd() * 52, rd() * 170, 2 + rd() * 5, 1.2, rd() < .5 ? "#5a302838" : "#ffd09a38"); for (const y of [0, 42, 84, 126]) B(x0, y + 38, 60, 2.6, "#ffd89a"); for (const y of [4, 46, 88]) for (const x of [97, 113, 128]) { arch(cx + x, y, 10, 30, "#5a2f26"); arch(cx + x + .8, y, 7, 26, up(y, y + 28, "#ffe8a8", "#d07a34")); } g.restore(); }
    const pine = (x, h) => { L([[x, 0], [x + 1, h]], 3, "#1c1424"); for (const s of [-1, 1]) L([[x, h * .75], [x + s * h * .24, h]], 1.6, "#1c1424"); for (let i = 0; i < 70; i++) O(x + (rd() - .5) * h * .95, h + rd() * h * .2, 5 + rd() * 6, 3.4 + rd() * 3, rd() < .3 ? "#2c3a40" : "#16202c"); }; for (const [x, h] of [[-236, 78], [-204, 58], [178, 72], [222, 92], [300, 80], [-320, 86], [400, 74], [-430, 80]]) pine(x, h);
    trees(1, 6, "#141a28", 150); B(-600, 0, 1200, 3, "#5a3a3c"); lamps(12, 33);
  },
  sydney() {
    seed(29); hill(34, 18, "#7a5a94"); line(40, 150, 14, 30, up(0, 150, "#6a5a98", "#54508e"), .28, CITYW, (x) => x < -60 ? 1.15 : .32); haze("#f0a0a8", 100);
    // Harbour Bridge
    const bx = 90, S = 300, top = (x) => 172 * (1 - (x / S) ** 2) ** .8 + 26, low = (x) => 140 * (1 - (x / S) ** 2); const col = "#4a3c6c"; const xs = Array.from({ length: 41 }, (_, i) => -S + i * S / 20); L(xs.map((x) => [bx + x, top(x)]), 3.4, col); L(xs.map((x) => [bx + x, low(x)]), 3.8, col); xs.forEach((x, i) => { L([[bx + x, low(x)], [bx + x, top(x)]], 1.4, col); if (i) L([[bx + xs[i - 1], i < 21 ? low(xs[i - 1]) : top(xs[i - 1])], [bx + x, i < 21 ? top(x) : low(x)]], 1.2, col); if (low(x) > 50) L([[bx + x, 50], [bx + x, low(x)]], 1, col); }); B(-600, 46, 1200, 6, "#51406f"); B(-600, 51, 1200, 1.2, "#ffd9a0"); for (const x of [-S - 6, S + 6]) sv(bx + x, [[15, 0], [15, 84], [17, 86], [15, 94]], up(0, 94, "#8a6a80", "#e8b49a"), .4); haze("#e898a8", 46);
    // Opera House shells
    P([[-250, 0], [-250, 16], [-236, 24], [128, 24], [140, 16], [140, 0]], up(0, 26, "#6a4a5c", "#b88a88")); for (let x = -244; x < 134; x += 7) B(x, 8, 4.6, 6, "#ffd48a"); const shell = (x, y, w, h, d) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + d * w * .02, y + h * .55, x + d * w * .42, y + h * .92, x + d * w, y + h); g.bezierCurveTo(x + d * w * .86, y + h * .6, x + d * w * .84, y + h * .25, x + d * w * .92, y); g.closePath(); g.fillStyle = lg(x, y, x + d * w, y + h, "#7c6590", "#d9b4b4", "#fff2e4"); g.fill(); g.save(); g.clip(); for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(x + d * w * i / 9.5, y); g.quadraticCurveTo(x + d * w * (.1 + i * .075), y + h * .7, x + d * w, y + h); g.lineWidth = .7; g.strokeStyle = "#b890a880"; g.stroke(); } g.restore(); g.beginPath(); g.moveTo(x + d * w, y + h); g.bezierCurveTo(x + d * w * .86, y + h * .6, x + d * w * .84, y + h * .25, x + d * w * .92, y); g.lineTo(x + d * w * 1.06, y); g.bezierCurveTo(x + d * w * 1.02, y + h * .3, x + d * w * 1, y + h * .6, x + d * w, y + h); g.fillStyle = up(y, y + h, "#ffcf80", "#a86a60"); g.fill(); };
    shell(28, 24, 62, 52, 1); shell(-10, 24, 74, 84, 1); shell(-62, 24, 88, 118, 1); shell(-66, 24, 50, 62, -1); shell(-150, 22, 50, 48, 1); shell(-186, 22, 58, 74, 1); shell(-190, 22, 34, 38, -1);
    trees(1, 5, "#3a4a50", 60);
  },
  sakura() {
    seed(88); const pts = [], br = (x, y, a, l, w, d) => { let px = x, py = y; for (let i = 0; i < 9; i++) { a += (rd() - .5) * .3; const nx = px + Math.cos(a) * l / 9, ny = py + Math.sin(a) * l / 9; L([[px, py], [nx, ny]], w * (1 - i * .055), "#2a1522"); L([[px, py + w * .2], [nx, ny + w * .2]], w * .3, "#7a4a5c"); px = nx; py = ny; if (d < 3 || i > 1) pts.push([px, py, d]); if (d < 4 && i > 1 && rd() < (d ? .42 : .62)) br(px, py, a + (rd() < .5 ? -1 : 1) * (.45 + rd() * .55), l * (.42 + rd() * .2), w * .52, d + 1); } };
    g.lineCap = "round"; br(300, 560, 3.42, 430, 15, 0); br(320, 420, 3.25, 300, 9, 1); br(-300, 585, -.32, 270, 9, 1); br(-290, 400, .1, 130, 5, 2);
    const TN = [["#c84678", "#f08fb2", "#ffd3e0"], ["#d85888", "#ffadc8", "#ffe8ef"], ["#b83c6c", "#e47fa6", "#f8bcd0"], ["#e06a94", "#ffc4d6", "#fff4f7"]];
    const fl = (x, y, r, sh) => { const tn = TN[rd() * 4 | 0], o = rd() * 6.283, sq = .62 + rd() * .38, ti = rd() * 3; g.save(); g.translate(x, y); g.rotate(ti); g.scale(1, sq); for (let i = 0; i < 5; i++) { g.save(); g.rotate(o + i * 1.2566); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, sh ? "#7c2450" : tn[0]); q.addColorStop(.45, sh ? "#a84c78" : tn[1]); q.addColorStop(1, sh ? "#c06c94" : tn[2]); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .3, r * .62, r * .85, r * .55, r * .96, r * .12); g.lineTo(r * .86, 0); g.lineTo(r * .96, -r * .12); g.bezierCurveTo(r * .85, -r * .55, r * .3, -r * .62, 0, 0); g.fillStyle = q; g.fill(); g.restore(); } if (!sh) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; L([[0, 0], [Math.cos(a) * r * .36, Math.sin(a) * r * .36]], .35, "#c03a6c"); O(Math.cos(a) * r * .38, Math.sin(a) * r * .38, .7, .7, "#ffe08a"); } g.restore(); };
    for (let k = 0; k < 3; k++) for (const [x, y] of pts) if (rd() < [.75, .5, .3][k]) fl(x + (rd() - .5) * 34, y + (rd() - .5) * 30, 4.5 + rd() * 4.5 + k * 1.3, k === 0);
  },
};

/* ---------- what moves in each city ----------
   redrawn for every frame on a small canvas (x -300..300); the shader puts it in the scene and in the water */
const { sin, cos, abs, PI, exp, max } = Math;
const go = (t, v, o = 0, w = 340) => (((t * v + o + w) % (2 * w)) + 2 * w) % (2 * w) - w;
const at = (x, y, k, d, fn) => { g.save(); g.translate(x, y); g.scale(k * d, k); fn(); g.restore(); };
const wake = (c = "#ffffff50") => { for (let i = 0; i < 4; i++) B(-34 - i * 15, .4 + i * .3, 12, .9, c); };
const ferry = (x, k, d, y = 0) => at(x, y, k, d, () => { wake(); P([[-46, 1], [-50, 9], [52, 11], [44, 1]], up(1, 11, "#8a93a8", "#f6f2f2")); B(-48, 7.6, 98, 1.2, "#b8323a"); B(-40, 10, 78, 8, "#e6e2ea"); B(-30, 18, 56, 7, "#d6d2de"); B(14, 25, 14, 6, "#eceaf0"); for (let i = 0; i < 13; i++) B(-37 + i * 5.7, 12, 3.6, 4, "#ffdf96"); for (let i = 0; i < 9; i++) B(-27 + i * 5.7, 20, 3.6, 3.4, "#ffd070"); P([[-16, 25], [-14, 37], [-6, 37], [-5, 25]], "#c33a3a"); B(-15, 33, 10, 2, "#fff"); });
const cruise = (x, k, d) => at(x, 0, k, d, () => { wake("#ffe6b060"); P([[-54, 1], [-57, 6], [60, 7.5], [52, 1]], "#f0eaf0"); B(-50, 6, 98, 8, "#ffe2a4"); for (let i = 0; i < 17; i++) B(-50 + i * 6, 6, 1, 8, "#5a4658"); B(-52, 14, 102, 1.6, "#fff6e0"); for (let i = 0; i < 12; i++) O(-48 + i * 8.5, 16.5, .9, .9, "#fff0b0"); });
const sail = (x, k, d, t, a = "#fffaf0", b = "#ffd9b8") => at(x, 0, k, d, () => { g.rotate(sin(t * 1.1 + x * .01) * .035); P([[-20, 5], [22, 6], [15, -1], [-15, -1]], up(0, 6, "#3a2430", "#a8806a")); L([[0, 4], [0, 62]], 1, "#4a3440"); P([[-2, 8], [-2, 60], [-24, 9]], lg(-24, 0, 0, 0, b, a)); P([[2, 9], [2, 52], [20, 9]], lg(0, 0, 20, 0, a, b)); });
const feluc = (x, k, d, t) => at(x, 0, k, d, () => { g.rotate(sin(t * .9 + x * .01) * .03); P([[-28, 5], [30, 7], [20, -1], [-20, -1]], "#22131a"); L([[-2, 3], [-2, 46]], 1.4, "#22131a"); g.beginPath(); g.moveTo(-24, 9); g.quadraticCurveTo(12, 30, 20, 94); g.quadraticCurveTo(28, 40, 25, 10); g.closePath(); g.fillStyle = lg(-24, 0, 26, 0, "#fff4de", "#ffc48c"); g.fill(); });
const cars = (y, n, t, v = 24, x0 = -300) => { for (let i = 0; i < n; i++) { const a = go(t, v + i % 3 * 3, i * 97), b = go(t, -v - i % 4 * 2, i * 61 + 30); if (a > x0) { O(a, y, 1.7, 1.1, "#fff4d0"); O(a + 3.4, y, 1.2, .8, "#fff4d0"); B(a + 3, y - .6, 9, 1.1, "#fff0b828"); } if (b > x0) { O(b, y + 2, 1.5, 1, "#ff4a3a"); O(b + 3, y + 2, 1.1, .8, "#ff4a3a"); } } };
const birds = (n, t, y0, c, v = 10, o = 0) => { const x = go(t, v, o, 420); for (let i = 0; i < n; i++) { const s = 4.5 + (i * 7 % 5) * .7, px = x - i * 15 - (i * 13 % 9), py = y0 + sin(t * .5 + i * 1.7) * 6 + (i % 3) * 13 - i * 2, w = sin(t * 5.5 + i * 1.9); g.beginPath(); g.moveTo(px - s * 1.5, py + w * s * .8); g.quadraticCurveTo(px - s * .6, py + s * .5 + w * s * .35, px, py); g.quadraticCurveTo(px + s * .6, py + s * .5 + w * s * .35, px + s * 1.5, py + w * s * .8); g.lineWidth = 1.15; g.strokeStyle = c; g.stroke(); } };
const meteor = (t, per = 8) => { const k = Math.floor(t / per), f = (t - k * per) / 1.2; if (f > 1) return; const x = (k * 137 % 400) - 120 - f * 190, y = 575 - (k * 53 % 60) - f * 75; L([[x, y], [x + 70, y + 27]], 1.6, lg(x, y, x + 70, y + 27, `rgba(255,255,255,${sin(f * PI)})`, "rgba(180,200,255,0)")); O(x, y, 1.6, 1.6, `rgba(255,255,255,${sin(f * PI)})`); };
const FC = ["#ffd36b", "#ff7ab0", "#8ad0ff", "#fff0c8", "#b99aff", "#ff9a5a"];
const fire = (t, y0, n = 3) => { for (let j = 0; j < n; j++) { const per = 5.2, tt = t + j * per / n, k = Math.floor(tt / per), f = (tt - k * per) / 3.4; if (f > 1) continue; const h = (k * 7 + j * 3) * 2654435761 % 4294967296 / 4294967296, x = (h - .5) * 330, y = y0 + (h * 7 % 1) * 110; if (f < .22) { const u = f / .22; L([[x, y * u * .97], [x, y * u]], 1.4, "#ffe6b0"); O(x, y * u, 1.6, 1.6, "#fff"); continue; } const u = (f - .22) / .78, r = (58 + h * 26) * (1 - exp(-4.5 * u)), al = (1 - u) ** 1.3, c = FC[(k * 5 + j * 2 + (h * 6 | 0)) % 6], c2 = FC[(k + j * 3 + 1) % 6]; g.lineCap = "round"; for (let i = 0; i < 110; i++) { const z = 1 - 2 * (i + .5) / 110, a = i * 2.39996 + h * 9, q = r * Math.sqrt(1 - z * z) * (.86 + .14 * sin(i * 12.9)), dx = cos(a) * q, dy = sin(a) * q, s = .62 + .3 * u, tw = u > .55 ? .35 + .65 * abs(sin(t * 13 + i * 5)) : 1; g.globalAlpha = al * tw; L([[x + dx * s, y + dy * s - 30 * u * u * s * s], [x + dx * .5 * (1 + s), y + dy * .5 * (1 + s) - 30 * u * u * .8], [x + dx, y + dy - 34 * u * u]], 1.25 - u * .5, i % 3 ? c : c2); if (u < .4) O(x + dx, y + dy - 34 * u * u, .8, .8, "#fff"); } g.lineCap = "butt"; g.globalAlpha = al * .3; { const gr = g.createRadialGradient(x, y, 0, x, y, r * 1.25); gr.addColorStop(0, c + "70"); gr.addColorStop(1, c + "00"); O(x, y, r * 1.25, r * 1.25, gr); } if (u < .1) O(x, y, 14 * (1 - u * 10), 14 * (1 - u * 10), "#fff"); g.globalAlpha = 1; } };
const jet = (x, h, w, t, c = "#fff4da", c2 = "#ffd48c") => { if (h < 3) return; g.lineCap = "round"; for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * w, q = h - abs(a) * h * .012 - (i * 5 % 7); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + a * .35, q * 1.9, x + a, 0); g.setLineDash([3 + i % 4 * 2, 2.5]); g.lineDashOffset = -t * 85 - i * 13; g.lineWidth = .9; g.strokeStyle = (i % 2 ? c : c2) + "a8"; g.stroke(); } g.setLineDash([]); g.lineCap = "butt"; L([[x, 0], [x, h * .93]], 1.6, up(0, h, c + "e0", c + "30")); for (let i = 0; i < 7; i++) O(x + sin(i * 5 + t * 1.7) * w * .5, 2 + (i * 3 % 5) * 2, 7, 3.4, c + "16"); };
const plane = (t, y) => { const x = go(t, 17, 60, 420); if (sin(t * 6) > .2) O(x, y + x * .06, 1.7, 1.7, "#ff5a4a"); O(x + 6, y + x * .06 + .4, 1, 1, "#fff"); if (sin(t * 6 + 2) > .6) O(x - 5, y + x * .06, 1.3, 1.3, "#d8ecff"); };
const lantern = (x, y, k, t) => { const w = .82 + .18 * sin(t * 4 + x); O(x, y, 5 * k, 6.5 * k, `rgba(255,150,60,${.16 * w})`); P([[x - 2.4 * k, y - 3 * k], [x - 3 * k, y + 2.6 * k], [x + 3 * k, y + 2.6 * k], [x + 2.4 * k, y - 3 * k]], up(y - 3 * k, y + 3 * k, "#fff0b0", "#ff8a3a")); };
const MOVE = {
  erbil(t) { L([[0, 166], [0, 246]], 1.6, "#e8e0d0"); const f = (x) => sin(x * .13 - t * 4.2) * x * .085, H = 38, W0 = 60; for (let x = 1; x < W0; x += 1) { const y = 206 + f(x) - x * .03, sh = cos(x * .13 - t * 4.2); const m = 1 - max(0, sh) * .26, cl = (r, gg, b) => `rgb(${r * m | 0},${gg * m | 0},${b * m | 0})`; B(x, y + H * 2 / 3, 1.6, H / 3, cl(224, 48, 58)); B(x, y + H / 3, 1.6, H / 3 + .5, cl(255, 255, 255)); B(x, y, 1.6, H / 3 + .5, cl(28, 154, 74)); } const cy = 206 + f(30) - .9 + H / 2; for (let i = 0; i < 21; i++) { const a = i / 21 * 6.283; P([[30 + cos(a - .13) * 5, cy + sin(a - .13) * 5], [30 + cos(a) * 9.5, cy + sin(a) * 9.5], [30 + cos(a + .13) * 5, cy + sin(a + .13) * 5]], "#ffd21f"); } O(30, cy, 5.4, 5.4, "#ffd21f"); [-132, -88, -44, 0, 44, 88, 132].forEach((x, i) => jet(x, 34 + 26 * (.5 + .5 * sin(t * 1.5 + i * .9)), 20, t)); cars(33, 7, t, 20); birds(6, t, 330, "#2a1a3a", 11); meteor(t, 9); },
  istanbul(t) { ferry(go(t, 7, -90), 1, 1); ferry(go(t, -5, 150), .62, -1, 3); sail(go(t, 3, 215), .62, 1, t); birds(9, t, 262, "#3a2038", 13); birds(6, t, 330, "#4a2a44", 9, 260); cars(9, 5, t, 16); },
  dubai(t) { for (let k = -6; k < 7; k++) { const m = .5 + .5 * sin(t * .55), a = .5 + .5 * sin(t * 2.1 + k * .75), b = .5 + .5 * sin(t * 1.7 - abs(k) * .9); jet(k * 23 + sin(t * 1.3 + k * .5) * 5, 18 + (a * m + b * (1 - m)) * (112 - abs(k) * 8), 24, t, "#fffaf0", "#ffdc9c"); } cars(9, 9, t, 34); fire(t, 330, 3); cruise(go(t, 6, 120), .7, 1); plane(t, 520); },
  paris(t) { const a = t * .42; for (const s of [0, PI]) { const dx = cos(a + s), fa = sin(a + s); if (abs(dx) > .1) for (let i = 0; i < 5; i++) P([[0, 391], [dx * 420, 391 + 34 * fa + 26 - i * 5], [dx * 420, 391 + 34 * fa + 34 + i * 5]], lg(0, 0, dx * 330, 0, "#fff6d838", "#fff6d812", "#fff6d800")); if (fa < -.9) O(0, 391, 20 * (-fa - .9) * 10, 20 * (-fa - .9) * 10, "#fffbe860"); } cruise(go(t, 9, 60), 1, 1); cruise(go(t, -6, -120), .66, -1); cars(17, 9, t, 30); meteor(t, 10); plane(t, 540); },
  london(t) { const X = 158, Y = 116, R0 = 76; g.save(); g.beginPath(); g.rect(20, 51, 300, 260); g.clip(); L([[X - 32, 0], [X, Y], [X + 32, 0]], 2.6, "#c8b0d0"); const a0 = t * .09; for (let i = 0; i < 28; i++) { const a = a0 + i / 28 * 6.283; L([[X, Y], [X + cos(a) * R0, Y + sin(a) * R0]], .4, "#ffd0e090"); } for (const [r, w] of [[R0, 1.6], [R0 - 5, .7]]) { g.beginPath(); g.arc(X, Y, r, 0, 7); g.lineWidth = w; g.strokeStyle = `hsl(${(t * 14) % 360},85%,72%)`; g.stroke(); } for (let i = 0; i < 28; i++) { const a = a0 + i / 28 * 6.283; O(X + cos(a) * (R0 + 4), Y + sin(a) * (R0 + 4), 3.1, 2.5, `hsl(${(t * 14 + i * 5) % 360},90%,84%)`); } O(X, Y, 3, 3, "#fff"); g.restore(); const bus = (x, d) => { if (x < 24) return; at(x, 36, 1, d, () => { B(-15, 1, 30, 19, up(0, 20, "#a81420", "#e8303a")); B(-13, 4, 26, 5, "#ffeab0"); B(-13, 12, 26, 5, "#ffeab0"); for (let i = 0; i < 5; i++) { B(-9 + i * 5, 4, .8, 13, "#a81420"); } O(-9, 1, 2.4, 2.4, "#15101c"); O(9, 1, 2.4, 2.4, "#15101c"); O(15, 3.4, 1.3, 1.3, "#fff"); }); }; bus(go(t, 15, 0), 1); bus(go(t, -12, 190), -1); cars(39, 7, t, 26, 14); cruise(go(t, 7, -60), .8, 1); birds(5, t, 300, "#2c2444", 9); },
  newyork(t) { fire(t, 370, 3); ferry(go(t, 7, -30), .8, 1); cruise(go(t, -9, 160), .7, -1); cars(6, 9, t, 34); plane(t, 505); if (sin(t * 3) > 0) O(0, 421, 2.4, 2.4, "#ff4a4a"); },
  cairo(t) { feluc(go(t, 7, -70), 1, 1, t); feluc(go(t, -4.5, 150), .68, -1, t); feluc(go(t, 3, 250), .5, 1, t); birds(9, t, 300, "#4a2030", 12); birds(5, t, 250, "#5a2a34", 8, 300); for (const [x, y, k, c] of [[-150, 330, 1, "#e0503c"], [170, 380, .66, "#3a7ab0"]]) { const X = x + sin(t * .09 + x) * 34, Y = y + sin(t * .21 + x) * 9; at(X, Y, k, 1, () => { g.beginPath(); g.moveTo(-5, -26); g.bezierCurveTo(-34, 0, -28, 32, 0, 32); g.bezierCurveTo(28, 32, 34, 0, 5, -26); g.closePath(); g.save(); g.fillStyle = c; g.fill(); g.clip(); for (let i = -2; i < 3; i += 2) { g.beginPath(); g.ellipse(i * 9, 4, 6, 36, 0, 0, 7); g.fillStyle = "#ffd890"; g.fill(); } B(-34, -30, 68, 66, lg(-34, 0, 34, 0, "#1a0a2070", "#ffffff20", "#1a0a2060")); g.restore(); L([[-5, -26], [-3.5, -37]], .5, "#3a2020"); L([[5, -26], [3.5, -37]], .5, "#3a2020"); B(-4, -43, 8, 6, "#6a3a22"); O(0, -30, 2.4, 4 + sin(t * 9) * 1.5, "#ffe08a"); }); } },
  japan(t) { for (let i = 0; i < 9; i++) { const x = go(t, 2.4, i * 73), y = 120 + ((t * 5 + i * 57) % 330); lantern(x + sin(t * .4 + i) * 9, y, .8 + (i % 3) * .28, t); } at(go(t, 5, 40), 0, 1, 1, () => { P([[-34, 6], [-26, -1], [24, -1], [36, 9], [20, 4]], "#3a2028"); B(-14, 4, 24, 11, "#8a3a30"); P([[-19, 15], [-10, 21], [7, 21], [15, 15]], "#4a2a34"); B(-10, 6, 6, 6, "#ffe09a"); B(0, 6, 6, 6, "#ffe09a"); lantern(24, 13, .8, t); }); birds(6, t, 340, "#4a4070", 9); },
  rome(t) { cars(4, 9, t, 24); birds(7, t, 290, "#141430", 10); meteor(t, 7); for (let i = 0; i < 14; i++) { const x = -196 + i * 24.5, w = .5 + .5 * sin(t * 7 + i * 2.3) * sin(t * 3.1 + i); O(x, 5, 1.5, 3 + w * 1.6, "#ffd070"); } plane(t, 530); },
  sydney(t) { ferry(go(t, 8, 60), .75, 1); sail(go(t, 5, 170), .95, 1, t); sail(go(t, -3.5, -60), .62, -1, t); sail(go(t, 2.6, 260), .5, 1, t, "#ffe8f0", "#ff9ab0"); birds(8, t, 262, "#3a2a50", 13); birds(5, t, 330, "#4a3a60", 9, 300); cars(54, 8, t, 22); },
};
// sky low, middle, top, clouds; then sun or moon [x, height, 1 sun / 2 moon], [sparkle, petals, stars]
const rgb = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 1.5) * .95);
const city = (id, a, b, c, d, sun, fx) => add("c_" + id, CITY, { paint: id, K: new Float32Array([...rgb(a), ...rgb(b), ...rgb(c), ...sun, ...rgb(d), ...fx]) });
city("erbil", "#ff9a52", "#a8447a", "#1b1a50", "#e0688a", [.16, .5, 2], [0, 0, .7]);
city("istanbul", "#ffb050", "#dc5a62", "#352868", "#ff9a7a", [.15, .2, 1], [0, 0, .3]);
city("dubai", "#7a5aa8", "#2c2c74", "#070a24", "#5a5aa0", [-.15, .52, 2], [.4, 0, 1]);
city("paris", "#ee9470", "#5c4a94", "#0d143c", "#b8709a", [.16, .47, 2], [1, 0, .8]);
city("london", "#f6a272", "#96588e", "#1c2658", "#e08a90", [.14, .46, 2], [0, 0, .5]);
city("newyork", "#ff8f5c", "#98488a", "#131848", "#e06a88", [.17, .5, 2], [.12, 0, .6]);
city("cairo", "#ffc060", "#ee7844", "#5c3468", "#ffa070", [.035, .235, 1], [0, 0, .2]);
city("japan", "#ffc4b4", "#d880ac", "#3e4c94", "#ffc0cc", [0, 0, 0], [0, 1, .15]);
city("rome", "#dc7c4e", "#46488e", "#0a1036", "#a0608c", [-.15, .45, 2], [0, 0, .9]);
city("sydney", "#ffae66", "#d8607e", "#2e3f8a", "#ff9c84", [-.16, .22, 1], [0, 0, 0]);

/* ---------- 🌸 pink ones ---------- */
const wrap = (id, body) => SC[id].s.replace("vec3 scene(vec2 p)", "vec3 sc0(vec2 p)") + "vec3 scene(vec2 p){vec3 c=sc0(p);" + body + "}";
const ROSE = "return vec3(max(c.r,c.b*.72),c.g*.7+c.b*.14,max(c.b,c.r*.64));";
add("g_sakura", "uniform sampler2D C;uniform vec3 K[6];" + PETALS + `
vec3 scene(vec2 p){vec3 c=mix(vec3(.5,.13,.25),vec3(.86,.36,.46),smoothstep(-.5,-.02,p.y));c=mix(c,vec3(.3,.17,.42),smoothstep(-.05,.52,p.y));c+=vec3(.9,.45,.35)*exp(-length(p-vec2(-.1,-.02))*5.)*.4;
 for(int l=0;l<3;l++){float f=float(l),s=3.2+f*1.9;vec2 g=p*s+f*5.3+vec2(T*.008*(1.+f),T*.012),i=floor(g);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),r=h2(i+o+f*23.);float a=.18+.22*r.x,e=length(fract(g)-o-r);c+=mix(vec3(1.,.55,.62),vec3(1.,.8,.62),r.y)*smoothstep(a,a*.72,e)*(.5+.5*smoothstep(a*.5,a,e))*.13*step(.35,r.y)*(.8+.2*sin(T*.6+r.x*30.));}}
 vec2 q=p;q.x+=sin(T*.5+p.y*3.)*.0035*(1.+p.y);q.y+=sin(T*.7+p.x*5.)*.003;vec4 t=texture2D(C,vec2(q.x/1.2+.5,(q.y+.1)/.6)),b=texture2D(C,vec2((q.x*.9+.05)/1.2+.5,(q.y*.9+.1)/.6),3.6);c=mix(c,pow(b.rgb/max(b.a,.01),vec3(1.5))*.7,b.a*.35);t.a*=step(-.1,q.y);c=mix(c,pow(t.rgb/max(t.a,.004),vec3(1.5))*(.34+1.15*smoothstep(.25,.75,fb4(q*13.+2.)))*vec3(1.05,.95,1.),t.a);return petals(p,c,vec3(1.2,.68,.78));}`, { paint: "sakura", K: new Float32Array(18) });
add("g_silk", wrap("n_silk", "float k=c.r*2.1;vec3 q=mix(vec3(.2,.03,.09),vec3(1.05,.42,.55),smoothstep(0.,1.05,k))+vec3(.6,.52,.5)*pow(min(k,1.5),3.)*.16;return mix(q,vec3(1.5,1.2,1.),smoothstep(.16,.5,c.g));"));
add("g_clouds", wrap("n_clouds", ROSE));
add("g_sea", wrap("n_sunset", ROSE));

/* ---------- the engine: one graphics canvas, made when needed and given back when the room closes ---------- */
const TW = 164, TH = 232, HEAVY = ["n_north", "n_clouds", "g_clouds"];
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function Engine() {
  const cv = document.createElement("canvas"); cv.className = "rl-canvas";
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false }); if (!gl) return null;
  const tp = (o) => { for (const [k, v] of Object.entries(o)) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]); };
  // smooth noise is read from a small picture made here, so nothing is downloaded
  const n = 256, px = new Uint8Array(n * n * 4), r = new Uint8Array(n * n); let sd = 9; for (let i = 0; i < n * n; i++) { sd = (sd * 16807) % 2147483647; r[i] = sd >> 8 & 255; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; px[k] = r[y * n + x]; px[k + 1] = r[((y + 17) & 255) * n + ((x + 37) & 255)]; px[k + 3] = 255; }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); tp({ MIN_FILTER: "LINEAR", MAG_FILTER: "LINEAR", WRAP_S: "REPEAT", WRAP_T: "REPEAT" });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o) || "shader"); return o; };
  const prog = {}, get = (id) => { const key = SC[id].s; if (prog[key]) return prog[key]; const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, LIB + key)); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "link"); const u = (k) => gl.getUniformLocation(p, k); return prog[key] = { p, R: u("R"), T: u("T"), C: u("C"), D: u("D"), K: u("K") }; };
  // one big painted picture for the room (slot 1), one small for the picker's little pictures (slot 2)
  const slot = {}, pic = (name, u) => {
    const s = slot[u] || (slot[u] = { t: gl.createTexture(), n: "" }); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, s.t);
    if (s.n !== name) {
      s.n = name; const w = u === 1 ? 2048 : 1024, c = document.createElement("canvas"); c.width = w; c.height = w / 2; g = c.getContext("2d"); g.setTransform(w / 1200, 0, 0, -w / 1200, w / 2, w / 2); PAINT[name]();
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      tp({ MIN_FILTER: "LINEAR_MIPMAP_LINEAR", MAG_FILTER: "LINEAR", WRAP_S: "MIRRORED_REPEAT", WRAP_T: "CLAMP_TO_EDGE" }); c.width = c.height = 0;
    }
    gl.activeTexture(gl.TEXTURE0);
  };
  const mv = document.createElement("canvas"); mv.width = mv.height = 768; const mg = mv.getContext("2d"); let mt = null;
  const live = (name, t) => {
    g = mg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 768, 768); g.setTransform(1.28, 0, 0, -1.28, 384, 768); MOVE[name](t);
    gl.activeTexture(gl.TEXTURE3); if (!mt) { mt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mt); tp({ MIN_FILTER: "LINEAR", MAG_FILTER: "LINEAR", WRAP_S: "CLAMP_TO_EDGE", WRAP_T: "CLAMP_TO_EDGE" }); }
    gl.bindTexture(gl.TEXTURE_2D, mt); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mv); gl.activeTexture(gl.TEXTURE0);
  };
  const draw = (id, w, h, t, small) => {
    const q = get(id), s = SC[id]; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.useProgram(q.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(q.R, w, h); gl.uniform1f(q.T, t);
    if (s.paint) { const u = small ? 2 : 1; pic(s.paint, u); gl.uniform1i(q.C, u); gl.uniform3fv(q.K, s.K); if (q.D) { live(s.paint, t); gl.uniform1i(q.D, 3); } }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { cv, gl, draw };
}

let E = null, now = null, raf = 0, last = 0, avg = 40, cnt = 0, q = 1, still = false, t0 = performance.now();
const time = () => 40 + (performance.now() - t0) / 1000;
const eng = () => { if (E && E.gl.isContextLost()) E = null; if (!E) { E = Engine(); const mine = E; if (E) E.cv.addEventListener("webglcontextlost", () => { if (E !== mine) return; const h = E?.cv.parentNode, id = now; free(); if (h && id) setTimeout(() => { if (h.isConnected && !now) start(h, id); }, 1500); }); } return E; };
const paint = () => { const h = E?.cv.parentNode; if (!h || !now || !h.clientWidth) return; const w0 = h.clientWidth, h0 = h.clientHeight, k = Math.min(q, 1500 / h0); E.draw(now, Math.max(2, Math.round(w0 * k)), Math.max(2, Math.round(h0 * k)), time()); };
function loop(ms) {
  if (!now) return; raf = requestAnimationFrame(loop);
  const want = HEAVY.includes(now) ? 62 : 38; if (document.hidden || ms - last < want || !E?.cv.parentNode?.clientWidth) return;
  const d = ms - last; last = ms;
  // a slow phone: first a little less sharp, and if that is still not enough the picture simply stands still (the room and its sound always come first)
  if (d < 600) { avg = avg * .94 + d * .06; if (++cnt > 40 && avg > want + 26) { cnt = 0; if (q > .56) { q = max(.55, q * .82); avg = want; } else if (avg > 170) { still = true; } } }
  try { paint(); } catch { stop(); }
  if (still) cancelAnimationFrame(raf);
}
/* show scene `id` inside `host`; returns false when this phone can't (the plain colours stay) */
function start(host, id) {
  try {
    if (!SC[id] || !eng()) return false;
    cancelAnimationFrame(raf); now = id; cnt = 0; avg = 40; still = false; last = 0;
    q = max(1, Math.min(devicePixelRatio || 1, 2) * .7); if (HEAVY.includes(id)) q = Math.min(q, .9);
    host.appendChild(E.cv); paint();
    if (!calm()) raf = requestAnimationFrame(loop);
    return true;
  } catch (e) { console.warn("room scene", id, e?.message); stop(); return false; }
}
function stop() { cancelAnimationFrame(raf); now = null; E?.cv.remove(); }
function free() { stop(); try { E?.gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch {} E = null; }
/* a little picture of a scene for the picker */
function thumb(id) {
  if (!SC[id] || !eng()) return "";
  try {
    E.draw(id, TW, TH, 53.4, true); const c = document.createElement("canvas"); c.width = TW; c.height = TH; c.getContext("2d").drawImage(E.cv, 0, 0);
    if (now) paint();
    return c.toDataURL("image/jpeg", .82);
  } catch (e) { console.warn("room scene", id, e?.message); return ""; }
}
addEventListener("resize", () => { if (now && (still || calm())) try { paint(); } catch {} });
window.RoomScenes = { ids: Object.keys(SC), start, stop, thumb, free };
})();
