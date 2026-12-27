/* =====================================================================
   🎙️ Talking backgrounds — a moving background behind a person's photo at the mic, only while they talk.
   25 designs. Buy one with coins (rpc buy_talk_bg, update-72), wear one (rpc set_talk_bg); everyone in the live sees it.
   It grows and shrinks with the real voice. Drawn by one small hidden canvas for everybody, so it stays light.
   Uses globals from app.js: sb, me, profile, esc, t, toast, avHtml, loadWallet, W, findParticipant
   ===================================================================== */
(() => {
  const L3 = (ckb, en, ar) => { const l = typeof lang !== "undefined" ? lang : document.documentElement.lang; return l === "ar" ? ar : l === "ckb" || !l ? ckb : en; };
  const BGS = [
    { id: "fire", price: 2999, n: ["ئاگری سوور", "Red fire", "نار حمراء"] },
    { id: "gold", price: 2999, n: ["زێڕی تواوە", "Molten gold", "ذهب منصهر"] },
    { id: "storm", price: 2999, n: ["هەورەبروسکە", "Lightning", "البرق"] },
    { id: "galaxy", price: 2999, n: ["گەلەئەستێرە", "Galaxy", "المجرة"] },
    { id: "crystal", price: 2999, n: ["کریستاڵی سەهۆڵ", "Ice crystal", "كريستال جليدي"] },
    { id: "water", price: 2999, n: ["شەپۆلی دەریا", "Sea waves", "أمواج البحر"] },
    { id: "petals", price: 2999, n: ["پەڕەی گوڵ", "Rose petals", "بتلات الورد"] },
    { id: "aurora", price: 2999, n: ["شەفەقی باکوور", "Northern lights", "الشفق القطبي"] },
    { id: "beats", price: 2999, n: ["لێدانی یاقووت", "Ruby beats", "نبض الياقوت"] },
    { id: "smoke", price: 2999, n: ["دووکەڵی ڕەش", "Black smoke", "دخان أسود"] },
    { id: "diamond", price: 2999, n: ["ئەڵماس", "Diamonds", "الألماس"] },
    { id: "crown", price: 2999, n: ["تاجی زێڕین", "Golden crown", "التاج الذهبي"] },
    { id: "hearts", price: 2999, n: ["دڵی لێدەر", "Beating hearts", "القلوب النابضة"] },
    { id: "butterfly", price: 2999, n: ["پەپوولەی شین", "Blue butterflies", "الفراشات الزرقاء"] },
    { id: "silk", price: 2999, n: ["ئاوریشم", "Silk ribbons", "شرائط الحرير"] },
    { id: "pearls", price: 2999, n: ["مرواری", "Pearls", "اللؤلؤ"] },
    { id: "comets", price: 2999, n: ["ئەستێرەی کلکدار", "Comets", "المذنبات"] },
    { id: "sun", price: 2999, n: ["خۆری درەوشاوە", "Shining sun", "الشمس الساطعة"] },
    { id: "peacock", price: 2999, n: ["پەڕی تاوس", "Peacock", "ريش الطاووس"] },
    { id: "snow", price: 2999, n: ["کڵووە بەفر", "Snowflakes", "ندف الثلج"] },
    { id: "scales", price: 2999, n: ["پولەکی ئەژدیها", "Dragon scales", "حراشف التنين"] },
    { id: "lotus", price: 2999, n: ["گوڵی نیلۆفەر", "Lotus", "زهرة اللوتس"] },
    { id: "fireworks", price: 2999, n: ["ئاگربازی", "Fireworks", "الألعاب النارية"] },
    { id: "stars", price: 2999, n: ["ئەستێرەی زێڕین", "Golden stars", "النجوم الذهبية"] },
    { id: "mirror", price: 2999, n: ["ئاوێنەی ئاهەنگ", "Party mirrors", "مرايا الحفل"] },
  ];
  const byId = (id) => BGS.find((b) => b.id === id);
  // 🛍️ the owner's prices and what is hidden come from the admin page (coin-prices.js); the numbers above are the first ones
  window.CoinPrices?.use((cp) => BGS.forEach((b) => { b.first ??= b.price; b.price = cp.price("talk", b.id, b.first); b.off = !cp.on("talk", b.id); }));
  const SPAN = 1.55;  // the drawing is 1.55 × as wide as the photo: a small moving edge around it, not a big picture (the owner's choice)
  const TIGHT = 2.3;  // the pictures below were drawn larger; their distance from the photo is divided by this

  /* ---------- the ten pictures (r = 1 is the edge of the photo, v = how loud, 0–1) ---------- */
  const COMMON = `precision highp float;varying vec2 u;uniform float t,v,O;
  #define TAU 6.2831853
  float h1(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
  float h3(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
  float n3(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 q){return (.5*n3(q)+.25*n3(q*2.03+7.)+.125*n3(q*4.1+3.)+.0625*n3(q*8.2+1.))/.9375;}
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
  // little lights that fly outwards
  float sparks(vec2 p,float n,float sp){float s=0.;for(int i=0;i<14;i++){float k=float(i),f=fract(t*sp*(.6+.8*h1(k))+h1(k+20.)),a=h1(k+40.+floor(t*sp*(.6+.8*h1(k))+h1(k+20.)))*TAU;
    vec2 c=vec2(cos(a),sin(a))*(.95+f*(.6+.6*v));s+=exp(-dot(p-c,p-c)*n)*(1.-f)*smoothstep(0.,.1,f);}return s;}
  vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
  // a four-pointed flash of light, a gold colour from dark to bright, a soft light around the photo
  float flash(vec2 d,float s){d=abs(d)/s;return exp(-d.x*15.-d.y*2.4)+exp(-d.y*15.-d.x*2.4)+.8*exp(-dot(d,d)*14.);}
  vec3 au(float b){vec3 c=mix(vec3(.28,.10,.01),vec3(.95,.60,.13),smoothstep(.05,.55,b));return mix(c,vec3(1.,.94,.68),smoothstep(.6,.98,b));}
  vec4 halo(vec3 c,float r,float k){float g=k*(.35+.8*v)*exp(-max(r-1.,0.)*6.);return vec4(c*g,g*.6);}
  // the nearest of N things standing around the photo: x = outwards, y = sideways
  vec2 pol(vec2 p,float N,float off,float R,out float id){float a=atan(p.y,p.x)-off;id=floor(a/TAU*N+.5);a=id*TAU/N+off;id=mod(id,N);return vec2(dot(p,vec2(cos(a),sin(a)))-R,dot(p,vec2(-sin(a),cos(a))));}
  // a cut stone, one unit wide on each side
  vec4 gem(vec2 q,vec3 c,float s){float d=length(q);if(d>1.)return vec4(0.);float a=(atan(q.y,q.x)/TAU+.5)*8.,f=floor(a),w=fract(a),tb=smoothstep(.58,.52,d),
    b=mix(.5+.5*sin(f*2.39+s*5.+t*3.),.3+.7*(.5+.5*sin(q.x*3.+q.y*2.4+t*2.4+s*7.)),tb),e=smoothstep(.08,0.,min(w,1.-w)*d)*.3*(1.-tb)+smoothstep(.07,0.,abs(d-.55))*.45,al=smoothstep(1.,.86,d);
    return vec4(min(c*(.22+1.15*b)+vec3(pow(b,6.)*.9+e),vec3(1.))*al,al);}
  vec4 ball(vec2 q,vec3 dark,vec3 lit){float d=dot(q,q);if(d>1.)return vec4(0.);vec3 n=vec3(q,sqrt(1.-d));float e=max(dot(n,normalize(vec3(-.45,.6,.7))),0.),al=smoothstep(1.,.78,d);return vec4(min(mix(dark,lit,e)+pow(e,22.),vec3(1.))*al,al);}
  `;
  const LIT = `vec3 nrm(vec2 p,float k){float e=.014;return normalize(vec3(H(p-vec2(e,0))-H(p+vec2(e,0)),H(p-vec2(0,e))-H(p+vec2(0,e)),k));}
  float spec(vec3 n,vec3 l,float k){return pow(max(dot(n,normalize(l)),0.),k);}`;
  const FX = {
    fire: `vec4 fx(vec2 p,float r,vec2 n,float a){float d=(r-.96)/(.5+.75*v),q=fb(vec3(n*2.6,r*2.4-t*2.6)),s=fb(vec3(n*5.5+9.,r*3.-t*4.)),i=1.4*q+.6*s+.1-d*1.15;
      float al=smoothstep(.14,.5,i);vec3 c=mix(vec3(.5,.01,0),vec3(1.,.26,.02),smoothstep(.15,.5,i));c=mix(c,vec3(1.,.74,.16),smoothstep(.5,.85,i));c=mix(c,vec3(1.,.97,.8),smoothstep(.88,1.25,i));
      float k=sparks(p,900.,.9);return over(vec4(vec3(1.,.8,.4)*k,min(k,1.)),vec4(c*al,al));}`,
    gold: `float F(vec2 p){float r=length(p);vec2 n=p/r;float f=exp(-pow(max(r-.98,0.)/(.24+.34*v+.34*(fb(vec3(n*1.9,t*.8))-.4)),2.));
        for(int i=0;i<8;i++){float k=float(i),a=k*.785+t*(.35+.2*h1(k))*(mod(k,2.)<.5?1.:-1.);vec2 c=vec2(cos(a),sin(a))*(1.22+.5*v*(.5+.5*sin(t*3.+k*2.1))+.16*sin(t*1.7+k));f+=.95*exp(-dot(p-c,p-c)/(.006+.008*h1(k+3.)));}return f;}
      float H(vec2 p){float r=length(p);return sqrt(smoothstep(.22,1.,F(p)))*.34+.03*sin(r*13.-t*6.+5.*n3(vec3(p*1.8,t*.6)));}${LIT}
      vec4 fx(vec2 p,float r,vec2 n,float a){float f=F(p),al=smoothstep(.22,.3,f);vec3 N=nrm(p,.028);float b=.5+.5*sin(N.x*4.+N.y*6.5+.8);
        vec3 c=mix(vec3(.30,.11,.01),vec3(.95,.6,.14),smoothstep(.1,.6,b));c=mix(c,vec3(1.,.9,.58),smoothstep(.68,.98,b));c+=vec3(1.,.96,.85)*(spec(N,vec3(-.5,.7,.55),24.)+.7*spec(N,vec3(.7,-.3,.6),40.));
        float g=.5*exp(-max(r-1.,0.)*3.2)*(.4+v);return over(vec4(c*al,al),vec4(vec3(1.,.62,.14)*g,g*.7));}`,
    storm: `vec4 fx(vec2 p,float r,vec2 n,float a){float g=0.,w=0.;for(int i=0;i<4;i++){float k=float(i),R=1.05+.15*k*(.4+v)+(.2+.6*v)*(fb(vec3(n*(2.2+k*.7),t*(1.6+k*.4)+k*9.))-.45),d=abs(r-R);float B=pow(.5+.5*sin(a*3.+k*2.1-t*7.),4.);g+=(.013+.010*v)/(d+.008)*(.6+1.6*B);w+=exp(-d*(70.-45.*B))*(.6+.8*B);}
        for(int i=0;i<6;i++){float k=float(i),T=floor(t*7.+k*.37),A=h1(T+k*13.)*TAU,q=a-A-.55*(n3(vec3(r*5.,T,k))-.5)-.22*(n3(vec3(r*15.,T,k+5.))-.5);q=abs(mod(q+3.14159,TAU)-3.14159)*r;float f=fract(t*7.+k*.37),l=smoothstep(1.45+.8*v,1.1,r)*(1.-f*f);g+=.02/(q+.009)*l;w+=exp(-q*48.)*l;}
        float m=exp(-max(r-1.,0.)*2.6)*(.35+.6*v)*(.7+.6*fb(vec3(p*2.5,t)));vec3 c=vec3(.42,.28,1.)*g*.32+vec3(.24,.12,.85)*m+vec3(.92,.95,1.)*min(w,1.);float al=clamp(g*.26+m*.8+w,0.,1.);return vec4(min(c,vec3(1.)),al);}`,
    galaxy: `vec4 fx(vec2 p,float r,vec2 n,float a){vec2 q=rot(t*.35)*p;float b=atan(q.y,q.x),arm=pow(.5+.5*cos(2.*b-6.5*log(r+.1)+1.),1.6),f=fb(vec3(q*2.3,t*.16)),e=(r-.95)/(.72+.55*v),i=arm*.95+f*1.15-.28-e;
        float al=smoothstep(0.,.62,i);vec3 c=mix(vec3(.10,.05,.42),vec3(.62,.12,.86),smoothstep(.25,.6,f+arm*.18));c=mix(c,vec3(1.,.5,.78),smoothstep(.75,1.3,i));c+=vec3(.25,.55,1.)*pow(f,3.)*1.4;
        float s=0.;for(int k=0;k<2;k++){float z=k==0?8.:13.;vec2 g=q*z,id=floor(g),o=vec2(h3(vec3(id,1.)),h3(vec3(id,2.)))*.6+.2;float d=length(fract(g)-o);s+=step(.62,h3(vec3(id,3.)))*(.03/(d*d*9.+.02))*.55*(.5+.5*sin(t*5.+h3(vec3(id,4.))*40.));}
        s=clamp(s*smoothstep(1.55+.5*v,1.1,r),0.,1.);return over(vec4(vec3(1.,.96,.9)*s,s),vec4(c*al,al*.96));}`,
    crystal: `vec4 lay(float r,float a,float N,float j){float x=(a/TAU+.5)*N,id=floor(x),f=fract(x)-.5,L=(.24+.52*h1(id+j*41.))*(.55+1.05*v*(.62+.38*sin(t*7.+id*2.3+j)))+.08,y=(r-.93)/L,w=.47*(y<.6?.72+.46*y:(1.-y)/.4);
        if(y<0.||y>1.)return vec4(0.);float al=smoothstep(w,w-.05,abs(f)),s=f>0.?1.:0.,k=h1(id+j*7.);vec3 c=mix(vec3(.10,.34,.72),vec3(.72,.92,1.),s*.62+.38*y);c+=.17*cos(TAU*(y*1.3+k+t*.25+vec3(0,.33,.67)));
        c+=smoothstep(.05,0.,abs(f))*.5+smoothstep(.07,.0,w-abs(f))*.35;c+=pow(max(0.,sin(y*3.-t*3.+id*1.9)),18.)*.8;return vec4(clamp(c,0.,1.)*al,al);}
      vec4 fx(vec2 p,float r,vec2 n,float a){float g=.5*exp(-max(r-1.,0.)*3.)*(.35+v);vec4 b=over(lay(r,a,31.,1.),lay(r/1.12,a+.08,37.,0.)*vec4(.62,.68,.82,1.));float k=sparks(p,1500.,.5);return over(vec4(vec3(k),min(k,1.)),over(b,vec4(vec3(.4,.78,1.)*g,g*.7)));}`,
    water: `float H(vec2 p){float r=length(p);vec2 n=p/r;return (.030+.030*v)*sin(r*17.-t*8.+4.*n3(vec3(n*1.8,t*.5)))+.035*n3(vec3(p*3.6,t*.9))+.012*n3(vec3(p*7.6,t*1.4));}${LIT}
      vec4 fx(vec2 p,float r,vec2 n,float a){float E=1.2+.62*v+.3*(fb(vec3(n*2.4,t*1.1))-.5),al=smoothstep(E,E-.035,r);vec3 N=nrm(p,.022);float b=.5+.5*N.y,q=fb(vec3(p*4.,t));
        float K=1.-abs(2.*fb(vec3(p*2.6+7.,t*.7))-1.);vec3 c=mix(vec3(0.,.16,.55),vec3(.02,.68,.95),b)+vec3(.55,1.,1.)*pow(K,14.)*.85;c=mix(c,vec3(.45,.95,.95),pow(1.-N.z,1.5)*.9);c+=spec(N,vec3(-.5,.75,.5),36.)+.5*spec(N,vec3(.6,.2,.6),70.);
        c=mix(c,vec3(.95,1.,1.),smoothstep(E-.15,E-.02,r)*smoothstep(.36,.6,q));float k=sparks(p,1300.,.8);return over(vec4(vec3(.8,.97,1.)*k,min(k,1.)),vec4(min(c,vec3(1.))*al,al*.96));}`,
    petals: `vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=vec4(0.);p=r>1.?n*(1.+(r-1.)/${TIGHT.toFixed(2)}):p;for(int i=0;i<36;i++){float k=float(i),f=fract(t*(.13+.08*h1(k))+h1(k+9.)),A=k*2.399+f*1.5+t*.12,R=.97+f*(.16+.24*v);vec2 l=p-vec2(cos(A),sin(A))*R;
          l=rot(A*1.0+sin(t*1.3+k)*.9+f*3.)*l/((.15+.05*h1(k+5.))*sqrt(sin(f*3.14159)+.02));l.x/=.45+.55*abs(cos(t*1.4+k*1.7));
          if(abs(l.y)<1.){float w=.72*sqrt(1.-l.y*l.y)*(.78+.3*l.y)*(1.-.22*smoothstep(.7,1.,l.y)*smoothstep(.35,0.,abs(l.x)));float al=smoothstep(w,w-.09,abs(l.x));vec3 c=mix(vec3(.62,.02,.18),vec3(1.,.62,.74),clamp(.42+.5*l.y+.28*l.x,0.,1.));c-=.10*smoothstep(.05,0.,abs(l.x));c+=.25*smoothstep(.12,0.,w-abs(l.x))*step(0.,l.y);o=over(o,vec4(c*al,al));}}
        float g=.75*exp(-max(r-1.,0.)*2.8)*(.45+.7*v);return over(o,vec4(vec3(1.,.34,.52)*g,g*.8));}`,
    aurora: `vec4 fx(vec2 p,float r,vec2 n,float a){vec3 c=vec3(0.);float al=0.;for(int i=0;i<3;i++){float k=float(i),b=.95+.11*k+.24*(fb(vec3(n*1.6,t*.35+k*5.))-.45),x=(r-b)/(.42+.72*v),s=fb(vec3(n*(8.+3.*k),t*.9+k*3.)),I=smoothstep(0.,.07,x)*exp(-max(x,0.)*2.1)*(.22+2.3*s*s);
          vec3 G=mix(vec3(.05,1.,.45),mix(vec3(.05,.75,1.),vec3(1.,.25,.8),smoothstep(.55,1.,.5+.5*sin(a*2.+t*.9))),smoothstep(.2,.7,.5+.5*sin(a*3.-t*.7+k)));c+=mix(G,vec3(.55,.15,1.),smoothstep(.3,1.,x))*I*1.15+vec3(.7,1.,.9)*I*I*.25;al+=I;}float k=sparks(p,1800.,.35);al=clamp(al*.95,0.,1.);return over(vec4(vec3(k),min(k,1.)),vec4(min(c,vec3(1.)),al));}`,
    beats: `vec4 fx(vec2 p,float r,vec2 n,float a){float N=40.,x=(a/TAU+.5)*N,id=floor(x),f=(fract(x)-.5)/.34,s=abs(id-19.5),l=.10+(.14+.82*v)*pow(n3(vec3(s*.9,t*4.5,2.)),1.4)+.05*sin(t*9.+s),y=(r-1.03)/l;vec4 o=vec4(0.);
        if(abs(f)<1.&&y>0.&&y<1.){float cy=sqrt(1.-f*f),al=smoothstep(1.,.8,abs(f));vec3 c=mix(vec3(.34,0.,.05),vec3(1.,.07,.2),y)*(.3+.85*cy);c+=vec3(1.,.75,.8)*pow(max(0.,1.-abs(f+.35)*3.2),2.)*.75;o=vec4(min(c,vec3(1.))*al,al);}
        float R=1.03+l+.1,W=TAU*(1.+(r-1.)/${TIGHT.toFixed(2)})/N*.34;vec2 q=vec2(f*W,(r-R)/${TIGHT.toFixed(2)})/.043;float d=dot(q,q);if(d<1.){float z=sqrt(1.-d),e=clamp(dot(vec3(q,z),normalize(vec3(-.4,.6,.7))),0.,1.);vec3 c=mix(vec3(.34,.15,.01),vec3(1.,.78,.3),e)+pow(e,18.)*.8;float al=smoothstep(1.,.75,d);o=over(vec4(min(c,vec3(1.))*al,al),o);}
        float g=.6*exp(-max(r-1.,0.)*3.)*(.3+v);return over(o,vec4(vec3(1.,.05,.2)*g,g*.75));}`,
    smoke: `vec4 fx(vec2 p,float r,vec2 n,float a){float w=fb(vec3(n*2.1,r*1.7-t*.8)),z=fb(vec3(n*2.8+w*2.4,r*2.1-t*1.15)),i=1.75*z+.24-(r-.95)/(.52+.72*v),al=smoothstep(.24,.72,i)*.97;
        vec3 c=mix(vec3(.012,.01,.016),vec3(.30,.26,.32),smoothstep(.35,.85,z)*smoothstep(.3,.9,w+.15));float k=smoothstep(.075,0.,abs(w-.5))*smoothstep(1.75,1.,r);c+=vec3(1.,.10,.015)*k*(.55+1.1*v)+vec3(1.,.55,.15)*k*k*k*v;
        float g=.55*exp(-max(r-1.,0.)*3.4)*(.35+v),s=sparks(p,1100.,.7);return over(vec4(vec3(1.,.42,.12)*s,min(s,1.)),over(vec4(min(c,vec3(1.))*al,al),vec4(vec3(1.,.08,.02)*g,g*.6)));}`,
    /* the next ones are made of real shapes: here r = 1.5 is really 1.5 × the photo */
    // two rings of diamonds turning against each other, a wave of light runs over them
    diamond: `vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=vec4(0.);float F=0.,id;for(int j=0;j<2;j++){float J=float(j),N=mix(19.,27.,J),off=t*mix(.4,-.3,J),R=mix(1.10,1.29,J)+.05*v;vec2 q=pol(p,N,off,R,id);
          float s=.5+.5*sin(id*TAU/N*3.-t*5.),z=mix(.13,.075,J)*(.72+.3*s+.35*v*s);o=over(o,gem(q/z,vec3(.62,.80,1.)+.22*cos(id*1.3+vec3(0,2,4)),h1(id+J*50.)));F+=flash(q,.24)*pow(s,10.);}
        float m=smoothstep(1.075,1.06,r);o=over(o,vec4(mix(vec3(.35,.4,.5),vec3(1.),.5+.5*sin(a*8.-t*3.))*m,m));o=over(o,halo(vec3(.55,.78,1.),r,.75));return o+vec4(F);}`,
    // golden points with rubies on top, going up and down like a crown that breathes
    crown: `vec4 fx(vec2 p,float r,vec2 n,float a){float id;vec2 q=pol(p,16.,0.,1.,id);float L=.15+.06*mod(id,2.)+.24*v*(.5+.5*sin(id*TAU/16.*3.-t*6.)),y=clamp(q.x/L,0.,1.),w=.195*pow(1.-y,1.25)+.012;
        vec4 o=gem((q-vec2(L+.035,0.))/(.052+.012*v),mod(id,2.)<.5?vec3(1.,.05,.16):vec3(.1,.85,.4),h1(id));
        float g=smoothstep(w,w-.014,abs(q.y))*step(q.x,L);o=over(o,vec4(au(.5+.34*sin(q.y/w*2.3+.7)+.3*sin(a*2.-t*4.))*g,g));
        float b=smoothstep(1.10,1.085,r);vec2 z=pol(p,40.,t*.25,1.055,id);o=over(over(ball(z/.032,vec3(.4,.18,.02),vec3(1.,.9,.6)),vec4(au(.35+.3*sin(a*3.+t*3.))*b,b)),o);return over(o,halo(vec3(1.,.6,.15),r,.8));}`,
    // glossy hearts with a double beat, small ones fly away
    hearts: `float ht(vec2 q){q.y=abs(q.y);float y=q.x+.12-.62*sqrt(q.y+.001);return q.y*q.y+y*y;}
      vec4 hv(vec2 q,vec3 c){float d=ht(q),al=smoothstep(1.,.8,d);c=c*(.45+.6*clamp(q.x*.6+.5,0.,1.))+vec3(1.)*exp(-dot(q-vec2(.42,.42),q-vec2(.42,.42))*12.)*.95;return vec4(min(c,vec3(1.))*al,al);}
      vec4 fx(vec2 p,float r,vec2 n,float a){float id,B=pow(abs(sin(t*3.1)),10.)+.6*pow(abs(sin(t*3.1+.55)),10.);vec4 o=vec4(0.);vec2 q=pol(p,12.,.12*sin(t),1.17+.05*v+.03*B,id);o=hv(q/(.15*(.86+.45*B*(.4+v)+.12*sin(id*2.))),mod(id,2.)<.5?vec3(1.,.06,.24):vec3(1.,.36,.60));
        for(int j=0;j<2;j++){float J=float(j);q=pol(p,9.,.35+J*.3,0.,id);float f=fract(t*.55+h1(id+J*20.));q.x-=1.12+.36*f;o=over(o,hv(q/(.062*(1.-f)+.012),vec3(1.,.55,.72))*(1.-f));}
        return over(o,halo(vec3(1.,.1,.35),r,.8+.7*B));}`,
    // blue butterflies that really flap, flying round the photo
    butterfly: `vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=vec4(0.);for(int i=0;i<9;i++){float k=float(i),A=k*.6981+t*.42+.1*sin(t*1.7+k*2.),R=1.17+.05*sin(t*2.1+k*1.9)+.06*v,z=.225+.025*sin(k*3.);vec2 e=vec2(cos(A),sin(A)),q=p-e*R;q=vec2(dot(q,e),dot(q,vec2(-e.y,e.x)));q=rot(.35*sin(t*1.3+k))*q/z;
          float fl=.42+.58*abs(cos(t*(5.+4.*v)+k*1.7)),X=abs(q.y)/fl,Y=q.x;vec2 u1=rot(-.75)*vec2(X-.50,Y-.36);u1/=vec2(.36+.16*u1.y,.62);vec2 u2=rot(.5)*vec2(X-.38,Y+.40)/vec2(.30,.40);float d=min(dot(u1,u1),dot(u2,u2)),al=smoothstep(1.,.88,d);
          vec3 c=mix(vec3(.65,.98,1.),vec3(.05,.35,1.),smoothstep(.0,.6,d));c=mix(c,vec3(.02,.05,.30),smoothstep(.55,.72,d));c=mix(c,vec3(.55,.9,1.),smoothstep(.80,.90,d));c+=vec3(.8,.95,1.)*pow(max(0.,sin(X*5.+Y*3.-t*4.+k)),8.)*.6*(1.-smoothstep(.5,.7,d));
          vec4 b=vec4(min(c,vec3(1.))*al,al);float bd=smoothstep(.09,.05,length(vec2(q.y,max(abs(q.x)-.42,0.))));o=over(o,over(vec4(vec3(.9,.75,.4)*bd,bd),b));}
        return over(o,halo(vec3(.15,.5,1.),r,.8));}`,
    // three silk ribbons with gold edges, woven through each other
    silk: `vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=vec4(0.);for(int i=0;i<3;i++){float k=float(i),h=a*4.+t*2.2+k*2.094,R=1.14+(.07+.08*v)*sin(h)+.03*sin(a*7.-t*3.+k*2.),w=.028+.055*abs(sin(h*.5+k+t*.7)),d=(r-R)/w,al=smoothstep(1.,.82,abs(d));
          float s=.5+.5*sin(d*1.7+a*10.+k*2.-t*3.);vec3 c=(k<.5?vec3(1.,.05,.5):k<1.5?vec3(.50,.12,1.):vec3(1.,.36,.10))*(.28+.95*s)+vec3(1.,.85,.95)*pow(s,7.)*.75;c=mix(c,au(.55+.45*sin(a*9.-t*4.+k)),smoothstep(.62,.8,abs(d)));o=over(o,vec4(min(c,vec3(1.))*al,al)*step(-2.,sin(h)));}
        return over(o,halo(vec3(1.,.15,.6),r,.85));}`,
    // pearls that jump one after the other
    pearls: `vec4 fx(vec2 p,float r,vec2 n,float a){float id;vec2 q=pol(p,36.,-t*.3,1.03,id);vec4 o=ball(q/.034,vec3(.42,.2,.03),vec3(1.,.88,.55));q=pol(p,17.,t*.18,1.14,id);float J=pow(abs(sin(t*3.+id*TAU/17.*2.)),1.5);q.x-=(.04+.2*v)*J;float z=.108,d=dot(q,q)/z/z;
        if(d<1.){vec3 N=vec3(q/z,sqrt(1.-d));float e=max(dot(N,normalize(vec3(.5,.4,.75))),0.),al=smoothstep(1.,.86,d);vec3 c=mix(vec3(.58,.40,.46),vec3(1.,.95,.92),e)+.13*cos(vec3(0,2.1,4.2)+N.y*5.+N.x*3.+t*1.5)+pow(e,26.)+.25*pow(1.-N.z,3.)*vec3(1.,.7,.85);o=over(vec4(min(c,vec3(1.))*al,al),o);}
        float F=flash(q-vec2(.04,.03),.2)*pow(J,14.);return over(o,halo(vec3(1.,.78,.8),r,.7))+vec4(F);}`,
    // comets with long tails racing round, some the other way
    comets: `vec4 fx(vec2 p,float r,vec2 n,float a){vec3 c=vec3(0.);float al=0.;for(int i=0;i<6;i++){float k=float(i),D=mod(k,2.)<.5?1.:-1.,H=D*t*(1.7+.35*k)+k*1.9,g=mod((H-a)*D,TAU),R=1.06+.055*k*(.75+.4*v)+.03*sin(t*2.+k),w=.036*exp(-g*.5)+.004,I=exp(-pow((r-R)/w,2.))*exp(-g*(1.15-.5*v));
          vec3 K=k<2.?vec3(1.,.68,.18):k<4.?vec3(.25,.62,1.):vec3(1.,.25,.75);c+=mix(K,vec3(1.),exp(-g*7.))*I*1.5;al+=I;vec2 h=p-vec2(cos(H),sin(H))*R;float f=flash(rot(t+k)*h,.17);c+=mix(K,vec3(1.),.7)*f;al+=f;}
        return over(vec4(min(c,vec3(1.)),min(al,1.)),halo(vec3(.35,.4,1.),r,.7));}`,
    // golden rays: two layers of blades turning against each other
    sun: `vec4 bl(float r,float a,float N,float o,float L,float dk){float x=fract((a+o)/TAU*N)-.5,y=(r-.98)/L,w=.5*pow(max(1.-y,0.),1.15);if(y>1.)return vec4(0.);float al=smoothstep(w,w-.09,abs(x)),s=x>0.?1.:.0;vec3 c=mix(vec3(1.,.93,.45),vec3(1.,.36,.02),y)*(.62+.38*s)*dk;c+=vec3(1.,.95,.7)*(smoothstep(.07,0.,abs(x))*.5+pow(max(0.,sin(a*2.-t*4.)),12.)*.55);return vec4(min(c,vec3(1.))*al,al);}
      vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=over(bl(r,a,26.,t*.35,.24+.2*v*(.6+.4*sin(t*6.)),1.),bl(r,a,18.,-t*.35,.33+.2*v*(.6+.4*cos(t*6.)),.78));return over(o,halo(vec3(1.,.62,.1),r,1.25));}`,
    // peacock feathers that open when the voice grows
    peacock: `vec4 fe(vec2 q,float L,float dk){float y=q.x/L;if(y<0.||y>1.)return vec4(0.);float w=.135*sqrt(max(sin(3.14159*pow(y,1.7)),0.))+.012,al=smoothstep(w,w-.02,abs(q.y)),s=.5+.5*sin(abs(q.y)*95.-q.x*70.);vec3 c=mix(vec3(.02,.30,.14),vec3(.35,.92,.30),s*.7+.25*y)*dk+vec3(.9,.8,.2)*smoothstep(.012,.002,abs(q.y))*.7;
        float e=length(vec2(q.y,(q.x-.66*L)*.85))/.098;vec3 E=e<.36?vec3(.05,.03,.35):e<.62?vec3(.02,.35,1.):e<.82?vec3(.05,.95,.85):vec3(1.,.74,.2);E+=.45*pow(max(0.,sin(q.x*22.+q.y*16.-t*4.)),6.);c=mix(c,E*(.6+.4*dk),smoothstep(1.,.92,e));return vec4(min(c,vec3(1.))*al,al);}
      vec4 fx(vec2 p,float r,vec2 n,float a){float id,L=.36+.17*v;vec2 q=pol(p,15.,.09*sin(t*1.8),.98,id);q=rot(.12*sin(t*2.4+id))*q;vec4 o=fe(q,L*(.93+.07*sin(t*3.+id*2.)),1.);q=pol(p,15.,TAU/30.-.09*sin(t*1.8),.98,id);return over(over(o,fe(q,L*1.1,.62)),halo(vec3(.05,.9,.6),r,.75));}`,
    // snowflakes, each turning in its own way
    snow: `vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=vec4(0.);for(int i=0;i<14;i++){float k=float(i),A=k*.4488+t*.2,R=1.14+.14*mod(k,2.)+.04*sin(t*1.6+k*2.3)+.05*v,z=(.175-.06*mod(k,2.))*(.85+.35*v);vec2 q=rot((mod(k,3.)-1.)*t*1.1+k)*(p-vec2(cos(A),sin(A))*R)/z;float l=length(q);if(l<1.1){
          float g=abs(mod(atan(q.y,q.x)+TAU/12.,TAU/6.)-TAU/12.);vec2 f=l*vec2(cos(g),sin(g));float d=max(f.y,f.x-1.);for(int j=0;j<2;j++){float J=float(j);vec2 h=f-vec2(.42+.27*J,0.);float s=clamp(dot(h,vec2(.5,.866)),0.,.34-.12*J);d=min(d,length(h-vec2(.5,.866)*s));}d=min(d,abs(l-.24));
          float al=smoothstep(.095,.03,d);o=over(o,vec4(mix(vec3(.45,.75,1.),vec3(1.),smoothstep(.07,.0,d)*.8+.2)*al,al));}}
        float k=0.;for(int i=0;i<12;i++){float j=float(i),f=fract(t*.35+h1(j)),A=h1(j+9.)*TAU+f;vec2 d=p-vec2(cos(A),sin(A))*(1.+.5*f);k+=exp(-dot(d,d)*2600.)*(1.-f);}return over(o+vec4(k),halo(vec3(.5,.8,1.),r,.8));}`,
    // emerald scales with gold edges, light runs along them like a moving dragon
    scales: `vec4 fx(vec2 p,float r,vec2 n,float a){vec4 o=vec4(0.);float id;for(int j=0;j<4;j++){float J=float(j),s=.066+.035*v,R=.99+J*s;vec2 q=pol(p,24.,mod(J,2.)*TAU/48.+t*.22,R,id);float d=length(vec2(q.y,max(q.x,0.)*.95))/.142,al=smoothstep(1.,.93,d)*step(-.12,q.x);if(al>0.){
          float A=(id+.5*mod(J,2.))*TAU/24.,W=pow(.5+.5*sin(A*2.-t*4.5+J*.8),5.);vec3 c=mix(vec3(.0,.16,.09),vec3(.04,.80,.36),clamp(.15+q.x*6.,0.,1.))*(.6+.5*(q.y>0.?1.:.4))+vec3(.55,1.,.65)*W*.75;c=mix(c,au(.35+.65*W+.2*sin(A*5.)),smoothstep(.76,.86,d));o=over(o,vec4(min(c,vec3(1.))*al,al));}}
        return over(o,halo(vec3(.05,1.,.45),r,.7));}`,
    // a lotus that opens and closes
    lotus: `vec4 pe(vec2 q,float L,vec3 A,vec3 B){float y=q.x/L;if(y<0.||y>1.)return vec4(0.);float w=.30*pow(1.-y,.62)*(.52+.75*y),al=smoothstep(w,w-.016,abs(q.y));vec3 c=mix(A,B,pow(y,.9))*(.8+.2*cos(q.y/w*2.));c+=vec3(1.)*(smoothstep(w-.03,w-.012,abs(q.y))*.45+smoothstep(.010,.0,abs(q.y))*.22+pow(max(0.,sin(y*4.-t*3.)),10.)*.4);return vec4(min(c,vec3(1.))*al,al);}
      vec4 fx(vec2 p,float r,vec2 n,float a){float id,b=.5+.5*sin(t*2.2),op=.55+.2*b+.45*v;vec4 o=vec4(0.);vec2 q=pol(p,11.,0.,.95,id);o=pe(q,.17+.12*op,vec3(1.,.80,.35),vec3(1.,.90,.98));q=pol(p,11.,TAU/22.,.95,id);o=over(o,pe(q,.21+.21*op,vec3(.72,.16,.85),vec3(.98,.74,1.)));q=pol(p,11.,0.,.95,id);o=over(o,pe(q,.24+.30*op,vec3(.30,.06,.70),vec3(.76,.46,1.)));
        return over(o,halo(vec3(.75,.3,1.),r,.8));}`,
    // fireworks in many colours
    fireworks: `vec4 fx(vec2 p,float r,vec2 n,float a){vec3 c=vec3(0.);for(int i=0;i<11;i++){float k=float(i),T=t*(.75+.3*h1(k))+h1(k+5.),K=floor(T),f=fract(T),A=k*.571+.5*h1(K+k*7.),id;vec2 d=p-vec2(cos(A),sin(A))*(1.16+.10*h1(K*3.+k));float l=length(d);if(l<.36){float R=(.15+.13*v)*sqrt(f)*1.25;vec3 C=.55+.45*cos(TAU*h1(K*5.+k*3.)+vec3(0,2.1,4.2));
          vec2 q=pol(d,12.,k,R,id);float I=exp(-pow(q.y/.0085,2.))*smoothstep(-.12,0.,q.x)*smoothstep(.012,0.,q.x)+1.3*exp(-dot(q,q)*5200.);c+=mix(C,vec3(1.),.35)*I*(1.-f*f)*1.7+(C*.5+.5)*exp(-l*l*500.)*smoothstep(.22,0.,f)*2.;}}
        float x=smoothstep(1.045,1.03,r);vec4 o=vec4(min(c,vec3(1.)),clamp(max(c.r,max(c.g,c.b)),0.,1.));o=over(o,vec4(au(.5+.5*sin(a*6.-t*5.))*x,x));return over(o,halo(vec3(1.,.55,.3),r,.6));}`,
    // golden stars turning round themselves
    stars: `vec4 st(vec2 q,float s){float an=TAU/10.,g=mod(atan(q.y,q.x)+an,2.*an)-an,l=length(q);if(l>1.)return vec4(0.);vec2 P=l*vec2(cos(g),sin(abs(g))),e=.46*vec2(cos(an),sin(an))-vec2(1.,0.);float d=(e.x*P.y-e.y*(P.x-1.))/length(e),al=smoothstep(0.,.07,d);float b=(g>0.?.42:.78)+.3*sin(t*3.+s*6.+q.x*2.);return vec4(au(b)*al,al);}
      vec4 fx(vec2 p,float r,vec2 n,float a){float id,F=0.;vec2 q=pol(p,12.,t*.3,1.17+.05*v,id);float s=.5+.5*sin(id*TAU/12.*2.-t*4.);vec4 o=st(rot(t*(mod(id,2.)<.5?1.4:-1.4)+id)*q/(.17*(.78+.25*s+.35*v*s)),h1(id));F=flash(q,.26)*pow(s,12.);
        q=pol(p,21.,-t*.4,1.36+.05*v,id);o=over(o,st(rot(t*2.+id)*q/(.055*(.7+.5*sin(t*3.+id*2.))),h1(id+4.)));float x=smoothstep(1.05,1.035,r);o=over(o,vec4(au(.5+.5*sin(a*4.+t*4.))*x,x));return over(o,halo(vec3(1.,.72,.15),r,.9))+vec4(vec3(1.,.95,.8)*F,F);}`,
    // little mirrors that flash in party colours and climb with the voice
    mirror: `vec4 fx(vec2 p,float r,vec2 n,float a){float N=46.,x=(a/TAU+.5)*N+t*1.5,c0=floor(x),y=(r-1.)/.073,w=floor(y),col=mod(c0,N);float h=1.3+(1.+4.8*v)*pow(n3(vec3(cos(col*TAU/N)*2.6+5.,sin(col*TAU/N)*2.6+5.,t*3.)),1.2);vec4 o=vec4(0.);
        if(y>0.&&w<h){vec2 f=vec2(fract(x),fract(y))-.5;float al=smoothstep(.47,.40,max(abs(f.x),abs(f.y))),T=t*2.2+h3(vec3(col,w,1.))*9.,b=mix(h3(vec3(col,w,floor(T))),h3(vec3(col,w,floor(T)+1.)),smoothstep(.2,.8,fract(T)));vec3 C=.55+.45*cos(TAU*(col/N+w*.07-t*.15)+vec3(0,2.1,4.2));
          C=C*(.25+1.05*b)+vec3(1.)*(pow(b,5.)*.95+.18*(f.x+f.y));o=vec4(clamp(C,0.,1.)*al,al);}
        return over(o,halo(.6+.4*cos(a+t+vec3(0,2.1,4.2)),r,.75));}`,
  };
  const REAL = new Set(["diamond", "crown", "hearts", "butterfly", "silk", "pearls", "comets", "sun", "peacock", "snow", "scales", "lotus", "fireworks", "stars", "mirror"]);

  /* ---------- one small hidden canvas draws for everybody ---------- */
  let gl = null, cv = null, progs = {}, dead = false;
  const PX = 280, TOP = 560;   // 280 = in a live, up to 560 = the large one in the shop
  let par = null;   // most phones can prepare a design in the background; then nothing on the screen stops
  function start() {
    if (gl || dead) return !!gl;
    cv = document.createElement("canvas"); cv.width = cv.height = TOP;
    gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    if (!gl) { dead = true; return false; }
    par = gl.getExtension("KHR_parallel_shader_compile");
    cv.addEventListener("webglcontextlost", () => { gl = null; progs = {}; });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
  }
  // starts preparing a design; true = it can be drawn now
  function ready(id) {
    if (!start()) return false;
    const g = progs[id] || begin(id);
    return !!g.t || !par || gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR);
  }
  function program(id) {
    const g = progs[id] || begin(id); if (g.t) return g;
    if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) throw new Error(id + ": " + gl.getProgramInfoLog(g.p) + g.f.map((s) => gl.getShaderInfoLog(s)).join(" "));
    return Object.assign(g, { t: gl.getUniformLocation(g.p, "t"), v: gl.getUniformLocation(g.p, "v"), O: gl.getUniformLocation(g.p, "O") });
  }
  function begin(id) {
    const f = [], sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); f.push(s); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=vec4(q,0.,1.);}`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, COMMON + FX[id] + `
      void main(){vec2 p=u*${SPAN.toFixed(2)};float r=length(p);if(r<.8||r>${SPAN.toFixed(2)}){gl_FragColor=vec4(0.);return;}float q=r>1.?1.+(r-1.)*${TIGHT.toFixed(2)}:r;vec2 n=p/r;vec4 o=clamp(${REAL.has(id) ? "fx(p,r,n,atan(p.y,p.x))" : "fx(n*q,q,n,atan(p.y,p.x))"},0.,1.);
      for(int i=0;i<5;i++){float k=float(i),T=t*(.8+.12*k)+k*.37,K=floor(T),f=sin(fract(T)*3.14159),A=h1(K*7.+k*3.)*TAU;o+=vec4(flash(rot(.35)*(p-vec2(cos(A),sin(A))*(1.05+.24*h1(K+k*9.))),.2)*f*f*f*(.55+.5*v));}
      gl_FragColor=clamp(o,0.,1.)*smoothstep(${SPAN.toFixed(2)},${(SPAN * .84).toFixed(2)},r)*smoothstep(.82,.94,r)*O;}`));
    gl.bindAttribLocation(p, 0, "q"); gl.linkProgram(p);
    return (progs[id] = { p, f });
  }
  function paint(out, id, time, loud, shown) {
    if (!start()) return;
    const g = program(id); gl.useProgram(g.p); gl.uniform1f(g.t, time % 900); gl.uniform1f(g.v, loud); gl.uniform1f(g.O, shown);
    const s = Math.min(TOP, out.width); gl.viewport(0, 0, s, s); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const x = out._x || (out._x = out.getContext("2d")); x.clearRect(0, 0, out.width, out.height); x.drawImage(cv, 0, TOP - s, s, s, 0, 0, out.width, out.height);
  }

  /* ---------- everything that is moving now ---------- */
  const live = new Set(); let raf = 0, last = 0;
  const calm = window.matchMedia ? matchMedia("(prefers-reduced-motion:reduce)") : { matches: false };
  function loop(now) {
    raf = 0;
    if (now - last >= 30) {   // ~30 pictures a second is smooth and kind to the battery
      const dt = Math.min(.1, (now - last) / 1000); last = now; let fresh = false;
      for (const s of [...live]) {
        if (!s.cv.isConnected) { live.delete(s); continue; }
        const want = s.level();   // null = silent now
        s.shown += ((want == null ? 0 : 1) - s.shown) * Math.min(1, dt * (want == null ? 5 : 12));
        s.loud += ((want == null ? 0 : want) - s.loud) * Math.min(1, dt * (want > s.loud ? 14 : 6));
        if (want == null && s.shown < .02) { s.end?.(); live.delete(s); continue; }
        if (s.seen === false) continue;
        if (!ready(s.id) || (!progs[s.id].t && fresh)) continue;   // still being prepared: its still picture is seen meanwhile
        if (!progs[s.id].t) fresh = true;
        try { paint(s.cv, s.id, (calm.matches ? 3 : now / 1000) + s.off, calm.matches ? .5 : s.loud, s.shown); if (!s.on) { s.on = true; s.first?.(); } } catch (e) { console.warn(e); live.delete(s); s.end?.(); }
      }
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  function play(s) { s.loud = .3; s.shown = s.shown || 0; s.off = Math.random() * 50; live.add(s); if (!raf) raf = requestAnimationFrame(loop); return s; }
  // a voice for the shop: words, breaths and pauses
  const pretend = (o) => { const x = performance.now() / 1000 + o * 3.7; return .3 + .6 * Math.max(0, Math.sin(x * 2.3) * .5 + .5) * (.55 + .45 * Math.sin(x * 9)) ; };
  const io = window.IntersectionObserver ? new IntersectionObserver((l) => l.forEach((e) => { if (e.target._s) e.target._s.seen = e.isIntersecting; })) : null;
  const pic = (id) => `frame-pics/talk${id}.webp`;   // a finished still picture of each design, seen at once
  function preview(canvas, id, o = 0) {
    canvas._s && live.delete(canvas._s);
    canvas._x?.clearRect(0, 0, canvas.width, canvas.height); canvas.style.backgroundImage = `url(${pic(id)})`;
    canvas._s = play({ cv: canvas, id, seen: io ? false : undefined, first: () => { canvas.style.backgroundImage = ""; }, level: () => pretend(o) }); io?.unobserve(canvas); io?.observe(canvas); return canvas._s;   // drawn only while it is on the screen
  }

  /* ---------- who wears what (asked together, kept 2 minutes) ---------- */
  const worn = new Map(); let want = new Set(), timer = 0;
  function bgOf(id) {
    if (typeof me !== "undefined" && me && id === me.id && mine !== undefined) return mine;
    const r = worn.get(id);
    if (!r || Date.now() - r.at > 120000) { if (!want.has(id)) { want.add(id); clearTimeout(timer); timer = setTimeout(ask, 120); } }
    return r ? r.id : null;
  }
  async function ask() {
    const ids = [...want].filter((x) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 200); want = new Set();
    if (!ids.length || typeof sb === "undefined" || !sb) return;
    const at = Date.now(); ids.forEach((id) => worn.set(id, { id: worn.get(id)?.id || null, at }));   // one question per person, also when the answer fails
    const { data, error } = await sb.rpc("talk_bgs_of", { p_ids: ids }); if (error) return;
    ids.forEach((id) => worn.set(id, { id: null, at })); (data || []).forEach((r) => { if (byId(r.bg)) worn.set(r.id, { id: r.bg, at }); });
  }

  /* ---------- the seats of a live ---------- */
  function seats() {
    const room = document.getElementById("seats"); if (!room || !room.firstElementChild || document.hidden) return;
    room.querySelectorAll(".seat[data-pid]").forEach((s) => {
      const id = s.dataset.pid, bg = bgOf(id);   // asked before they talk, so it is ready with the first word
      const ring = s.querySelector(".ring2"); if (!ring) return;
      let c = ring.querySelector(":scope > .tbg");
      if (!bg || (c && c.dataset.bg !== bg)) { c?.remove(); s.classList.remove("has-tbg"); c = null; if (!bg) return; }
      if (!progs[bg]) try { ready(bg); } catch {}   // prepared quietly while they are still silent
      if (s.classList.contains("has-video") ||!s.classList.contains("speaking") || c) return;
      c = document.createElement("canvas"); c.className = "tbg"; c.dataset.bg = bg; c.width = c.height = Math.min(PX, Math.round((ring.offsetWidth || 60) * SPAN * Math.min(3, devicePixelRatio || 1)));
      if (!progs[bg]?.t) c.style.background = `url(${pic(bg)}) center/100% 100% no-repeat`;
      ring.prepend(c); s.classList.add("has-tbg");
      play({ cv: c, id: bg, first: () => { c.style.background = ""; }, level: () => {
        if (!s.classList.contains("speaking")) return null;
        let q = .12; try { q = findParticipant(id)?.audioLevel ?? .12; } catch {}
        return Math.min(.85, .14 + Math.sqrt(q) * 1.15);
      }, end: () => { c.remove(); s.classList.remove("has-tbg"); } });
    });
  }
  setInterval(() => { try { seats(); } catch (e) { console.warn(e); } }, 120);

  /* ---------- mine ---------- */
  let mine, owned = new Set(), loaded = false;
  async function loadMine() {
    if (typeof sb === "undefined" || !sb || typeof me === "undefined" || !me) return;
    const [o, w] = await Promise.all([sb.from("talk_bgs_owned").select("bg"), sb.rpc("talk_bgs_of", { p_ids: [me.id] })]);
    if (!o.error) { owned = new Set((o.data || []).map((x) => x.bg)); loaded = true; }
    if (!w.error) mine = byId((w.data || [])[0]?.bg)?.id || null;
  }
  let tries = 0;
  (function wait() { if (typeof me !== "undefined" && me && typeof sb !== "undefined" && sb) loadMine(); else if (tries++ < 120) setTimeout(wait, 1000); })();

  /* ---------- 🛒 the shop page (shown inside the frames shop, vip-frames.js) ---------- */
  const name = (b) => L3(...b.n), coin = (n) => (n ? "🪙 " + Number(n).toLocaleString("en-US") : L3("بەخۆڕایی", "Free", "مجاني"));
  const shows = (b) => !b.off || owned.has(b.id), first = () => (BGS.find((b) => !b.off) || BGS[0]).id;   // hidden ones only for the people who have them
  async function render(box, onCoins) {
    window.CoinPrices?.load();
    let pick = mine || first(), coins = null;
    const photo = (cls) => avHtml(profile?.name, profile?.avatar_url, cls);
    box.innerHTML = `<div class="tb-stage"><span class="tb-host big"><canvas width="${TOP}" height="${TOP}"></canvas>${photo("lg")}</span><b class="tb-name"></b></div>
      <div class="vf-acts"></div>
      <div class="tb-grid">${BGS.map((b) => `<button type="button" class="tb-card" data-b="${b.id}"><span class="tb-host"><img class="tb-pic" alt="" loading="lazy" decoding="async" src="${pic(b.id)}">${photo("md")}</span><b>${esc(name(b))}</b><small></small></button>`).join("")}</div>`;
    const big = box.querySelector(".tb-host.big canvas");
    box.querySelectorAll(".tb-card").forEach((c) => { c.addEventListener("click", () => { pick = c.dataset.b; draw(); box.querySelector(".tb-stage").scrollIntoView({ block: "center", behavior: "smooth" }); }); });
    let shown = "";
    function draw() {
      const b = byId(pick), have = owned.has(pick), on = mine === pick, poor = coins != null && coins < b.price;
      if (shown !== pick) { preview(big, pick); shown = pick; }
      box.querySelectorAll(".tb-card").forEach((c) => { c.style.display = shows(byId(c.dataset.b)) ? "" : "none"; });
      box.querySelector(".tb-name").textContent = name(b);
      box.querySelectorAll(".tb-card").forEach((c) => { const id = c.dataset.b; c.classList.toggle("on", id === pick); c.querySelector("small").textContent = mine === id ? L3("✓ بەکاردێت", "✓ In use", "✓ مستخدمة") : owned.has(id) ? L3("✓ هی تۆیە", "✓ Yours", "✓ لك") : coin(byId(id).price); });
      const acts = box.querySelector(".vf-acts");
      acts.innerHTML = have
        ? `<button type="button" class="vf-btn" ${on ? "disabled" : ""}>${esc(on ? L3("✓ ئێستا بەکاردێت", "✓ In use now", "✓ مستخدمة الآن") : L3("✓ بەکاری بهێنە", "✓ Use this", "✓ استخدمها"))}</button>${mine ? `<button type="button" class="vf-btn ghost" data-off="1">${esc(L3("لابردن", "Take off", "إزالة"))}</button>` : ""}`
        : `<button type="button" class="vf-btn" ${poor ? "disabled" : ""}>${esc(poor ? L3("🪙 کۆینت بەس نییە", "🪙 Not enough coins", "🪙 لا تكفي العملات") : b.price ? L3("کڕین بە ", "Buy for ", "شراء بـ ") + coin(b.price) : t("cx_get"))}</button>`;
      acts.querySelector(".vf-btn:not([data-off])").addEventListener("click", (e) => (have ? wear(pick, e.currentTarget) : buy(pick, e.currentTarget)));
      acts.querySelector("[data-off]")?.addEventListener("click", (e) => wear(null, e.currentTarget));
    }
    async function buy(id, btn) {
      btn.disabled = true;
      const args = { p_bg: id }, { data, error } = await sb.rpc("buy_talk_bg", window.CoinPrices?.seen(args, byId(id).price) || args), r = Array.isArray(data) ? data[0] : null;
      if (error || !r) { btn.disabled = false; return toast(t("error") + (error?.message || "")); }
      if (r.o_coins != null) { coins = Number(r.o_coins); onCoins?.(coins); if (typeof W !== "undefined" && W.wallet) W.wallet.coins = coins; }
      if (await window.CoinPrices?.moved(r.o_status)) return draw();
      if (r.o_status === "no_coins") { draw(); return toast(L3("🪙 کۆینت بەس نییە", "🪙 Not enough coins", "🪙 لا تكفي العملات")); }
      if (r.o_status !== "ok" && r.o_status !== "owned") { draw(); return toast(t("error") + r.o_status); }
      owned.add(id); draw(); toast(L3("✓ باکگراوندەکە هی تۆیە", "✓ The background is yours", "✓ الخلفية لك")); await wear(id);
    }
    async function wear(id, btn) {
      if (btn) btn.disabled = true;
      const { data, error } = await sb.rpc("set_talk_bg", { p_bg: id || "" });
      if (error || (data !== "ok" && data !== "off")) { if (btn) btn.disabled = false; return toast(t("error") + (error?.message || data || "")); }
      mine = id || null; if (box.isConnected) draw();
      toast(id ? L3("🎙️ کاتی قسەکردنت دەردەکەوێت", "🎙️ It shows while you talk", "🎙️ تظهر أثناء حديثك") : L3("باکگراوندەکە لابرا", "Background taken off", "تمت إزالة الخلفية"));
    }
    const again = () => { if (!big.isConnected) return document.removeEventListener("coin-prices", again); if (!shows(byId(pick))) pick = first(); draw(); };   // 🛍️ the owner changed a price
    document.addEventListener("coin-prices", again);
    draw();
    try { const w = typeof loadWallet === "function" ? await loadWallet() : null; coins = w ? Number(w.coins || 0) : null; } catch {}
    if (!loaded) await loadMine();
    if (box.isConnected) { if (coins != null) onCoins?.(coins); if (mine && !owned.has(pick)) pick = mine; draw(); }
  }

  const css = document.createElement("style");
  css.textContent = `
#seats{isolation:isolate}
#screen-room #seats{padding-top:16px}
#screen-room .stage-body{overflow-x:hidden}
.tbg{position:absolute;left:50%;top:50%;width:${SPAN * 100}%;height:${SPAN * 100}%;transform:translate(-50%,-50%);z-index:-1;pointer-events:none;max-width:none}
#screen-room .seat.has-tbg .ring2{box-shadow:none!important;animation:none!important}
#screen-room .seat.has-tbg .ring2::after{display:none!important}
.tb-stage{display:grid;justify-items:center;gap:4px;padding:42px 0 14px;border-radius:20px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#33203f,#120a1c 75%)}
.tb-host{position:relative;isolation:isolate;display:grid;place-items:center;width:56px;height:56px;margin:auto}
.tb-host.big{width:112px;height:112px;margin-bottom:36px}
.tb-host canvas{background:center/100% 100% no-repeat}
.tb-host canvas,.tb-pic{position:absolute;left:50%;top:50%;width:${SPAN * 100}%;height:${SPAN * 100}%;transform:translate(-50%,-50%);z-index:-1;max-width:none}
.tb-host .av{width:100%!important;height:100%!important;margin:0!important}
.tb-name{font-size:17px;font-weight:900;color:#f5d98a}
.tb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tb-card{display:grid;gap:3px;justify-items:center;padding:26px 6px 10px;border-radius:18px;border:1px solid #2e2616;background:radial-gradient(circle at 50% 40%,#2b1b36,#100919 78%);color:#f6efe0;font:inherit;cursor:pointer;overflow:hidden}
.tb-card .tb-host{margin-bottom:20px}
.tb-card b{font-size:14px}.tb-card small{font-size:12px;color:#ffb23f;font-weight:800}
.tb-card.on{border-color:#f5c95a;box-shadow:0 0 0 1.5px #f5c95a}
.vf-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:16px;background:rgba(0,0,0,.35);border:1px solid rgba(245,201,90,.2)}
.vf-seg button{height:44px;border:0;border-radius:12px;background:none;color:#b9ad98;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
.vf-seg button.on{background:linear-gradient(135deg,#fff7d1,#f5c95a 40%,#b47a1e);color:#2a1a00}`;
  document.head.appendChild(css);

  window.TalkBg = { BGS, render, preview, paint, refresh: () => { worn.clear(); loadMine(); } };
})();
