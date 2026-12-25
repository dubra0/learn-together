/* 🪪 tags 13 to 50. Same drawing space as fine.js: 300 × 90, the tag is 44…256 × 26…64. */
{
const {TAU,sin,cos,rnd,fr,ease,CX,CY,HW,HH,lin,walk,dot,spark,fill,inside,leaf,petal,step,MOVE,WAVE,LIVE,flat,cut}=Fine.kit,PI=Math.PI,L=CX-HW,R=CX+HW,U=CY-HH,D=CY+HH;
const N=(n,f)=>{for(let i=0;i<n;i++)f(i)};
const line=(x,c,w,f)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();f();x.stroke()};
const shape=(x,c,f)=>{x.fillStyle=c;x.beginPath();f();x.fill()};
const disc=(x,a,b,r,c)=>shape(x,c,()=>x.arc(a,b,r,0,TAU));
const oval=(x,a,b,p,q,r,c)=>shape(x,c,()=>x.ellipse(a,b,p,q,r,0,TAU));
const at=(x,a,b,s,r,f)=>{x.save();x.translate(a,b);x.rotate(r);x.scale(s,s);f();x.restore()};
const both=(x,f)=>{for(const e of[-1,1]){x.save();x.translate(CX,0);x.scale(e,1);x.translate(cut()-CX,0);f(e);x.restore()}};
const fade=(x,o,f)=>{x.globalAlpha=Math.max(0,Math.min(1,o));f();x.globalAlpha=1};
const poly=(x,p)=>p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));
const add=(n,look,go,live,back,front)=>{const i=Fine.TAGS.length,[c,e,g]=look.bg;Fine.TAGS.push({n,...look,shine:RUN[i+1]||look.shine,back(x,t){fill(x,c,e,g);back(x,t)},front});MOVE[i]=go;if(live.length===3)WAVE[i]=live;else LIVE[i]=live};
/* number styles */
const W=(o={})=>({ink:['#fff','#f6f2ff','#fff'],id:'#ffffffd0',sh:'#00000090',...o}),G=(o={})=>({ink:['#fff','#fff2cc','#f3cf80','#fff6df'],id:'#f1d08a',sh:'#000000a0',...o}),K=(a,b,s,o={})=>({ink:[a,b,a],id:b,sh:'#ffffff',shine:s,...o});
const none=()=>{};
/* the light that runs over the digits has to stay visible on a pale tag */
const RUN={19:'#ffb010',23:'#8cd040',32:'#ff8c00',38:'#ff5c90',41:'#ff9868',42:'#e08800',47:'#ff90d8',49:'#80b8ff',50:'#b8d040'};

const heart=x=>{x.moveTo(0,3.2);x.bezierCurveTo(-6,-.6,-3,-4.6,0,-1.5);x.bezierCurveTo(3,-4.6,6,-.6,0,3.2)};
add('دڵی زێڕین',{...G(),bg:[['#6c0c28','#a81c44','#6c0c28'],['#f4c878','#fff0c8','#d09040','#f4c878'],'#d0305080']},
(i,t)=>{const k=fr(t/1.3-i*.03),h=Math.exp(-Math.pow((k-.12)/.06,2))+.7*Math.exp(-Math.pow((k-.34)/.07,2));return{s:1+.2*h}},[0,0,.035,4.8],none,
(x,t)=>{N(12,i=>{const k=fr(t*(.1+.07*rnd(i))+rnd(i+3)),a=40+rnd(i+9)*220+sin(t+i)*5;fade(x,sin(k*PI)*.9,()=>at(x,a,82-k*76,.7+.6*rnd(i+2),sin(t*1.5+i)*.4,()=>line(x,i%2?'#e8b860':'#e05878',.55,()=>heart(x))))});for(const a of[L+2,R-2])at(x,a,CY,2.1+.3*Math.pow(.5+.5*sin(t*3.2),4),0,()=>{shape(x,lin(x,0,-4,0,3,['#ff8ca0','#c01838']),()=>heart(x));line(x,'#ffe0a0',.35,()=>heart(x))})});

add('باڵی سپی',{...K('#7a5c24','#c09848','#ffd880'),f:'m',fs:25,bg:[['#ffffff','#fdf6e6','#ffffff'],['#ecd49c','#ffffff','#d4ac5c','#ecd49c'],'#f0dca880']},
(i,t)=>({y:2.8*sin(t*3.2+(i%2)*PI),r:.08*sin(t*3.2+i)}),[3.4,0,.01,3.2],none,
(x,t)=>both(x,()=>{const f=.34*sin(t*2.1);N(8,i=>at(x,L+5,CY+4,1,PI+.95-i*.2+f*(.3+i*.12),()=>{const l=19+6*sin(i/7*PI);shape(x,lin(x,0,0,l*1.4,0,['#ffffff','#f2e4c4']),()=>{x.moveTo(0,0);x.quadraticCurveTo(l*.7,-4,l*1.35,0);x.quadraticCurveTo(l*.7,3,0,0)});line(x,'#cfa454',.35,()=>{x.moveTo(0,0);x.quadraticCurveTo(l*.7,-4,l*1.35,0);x.quadraticCurveTo(l*.7,3,0,0)})}))}));

const fish=(x,a,b,s,r,t,c)=>at(x,a,b,s,r,()=>{const w=sin(t*7)*2;shape(x,c[1]+'cc',()=>{x.moveTo(-6,0);x.quadraticCurveTo(-12,-1+w,-17,-5+w);x.quadraticCurveTo(-13,w,-17,5+w);x.quadraticCurveTo(-12,1+w,-6,0)});for(const e of[-1,1])shape(x,c[1]+'99',()=>{x.moveTo(3,e*2.4);x.quadraticCurveTo(1,e*7,-3,e*(6.5+w*.3));x.quadraticCurveTo(-1,e*4,-1,e*2.4)});shape(x,lin(x,-8,0,9,0,[c[1],c[0],c[1],c[0]]),()=>{x.moveTo(10,0);x.bezierCurveTo(8,-6.4,-1,-5.6,-9,w*.3);x.bezierCurveTo(-1,5.6,8,6.4,10,0)});disc(x,6,-1.7,.5,'#222');disc(x,6,1.7,.5,'#222')});
add('ماسی کۆی',{...K('#0c5c5c','#1c9088','#5ce8d0'),f:'m',fs:25,bg:[['#e4fbf6','#bcefe4','#dcf8f2'],['#7cd8c8','#ffffff','#4cb8a8','#7cd8c8'],'#6cd8c880']},
(i,t)=>({y:2.2*sin(t*2.2-i*.9),r:.1*sin(t*2.2-i*.9+1)}),[1.4,.014,.01,1.6],
(x,t)=>inside(x,()=>{N(7,i=>{const k=fr(t*.22+i/7);fade(x,(1-k)*.7,()=>line(x,'#ffffff',.6,()=>x.ellipse(56+rnd(i)*190,CY+(rnd(i+4)-.5)*24,k*26,k*9,0,0,TAU)))})}),
(x,t)=>{N(3,i=>{const u=t*.62+i*TAU/3,p=v=>[CX+cos(v)*(104-i*4),CY+sin(v)*24],[a,b]=p(u),[c,d]=p(u+.04);fish(x,a,b,.92-.1*i,Math.atan2(d-b,c-a),t+i,[['#ffffff','#ff6c2c'],['#fff4e0','#f0a020'],['#ffffff','#e8384c']][i])})});

const tongue=(x,a,b,w,h,s,c)=>shape(x,lin(x,0,b,0,b-h,c),()=>{x.moveTo(a-w,b);x.bezierCurveTo(a-w*1.9,b-h*.5,a+s-w*.2,b-h*.55,a+s,b-h);x.bezierCurveTo(a+s*.4+w*.5,b-h*.7,a+w*1.9,b-h*.45,a+w,b)});
add('گڕی باریک',{...G({ink:['#fff','#ffe8a0','#ffb040','#fff0c0']}),bg:[['#2c0a02','#6c1c04','#2c0a02'],['#ff9c30','#ffe490','#e05010','#ff9c30'],'#ff6c1090']},
(i,t)=>({y:1.8*sin(t*7+i*2.1)+.8*sin(t*11+i),s:1+.07*sin(t*6+i*1.7)}),[.6,0,.02,6],
(x,t)=>inside(x,()=>{x.globalCompositeOperation='lighter';N(34,i=>tongue(x,46+i*6.4,D+1,4.6,13+9*sin(t*3.4+i*1.9)+7*rnd(i),3.4*sin(t*4+i*.8),['#ffb03090','#ff500060','#ff300000']));x.globalCompositeOperation='source-over'}),
(x,t)=>{N(19,i=>{const a=62+i*9.8;tongue(x,a,U+1,3.2,8+5*sin(t*4+i*2.3)+4*rnd(i+3),3*sin(t*3+i),['#ffd860','#ff8020c0','#ff400000'])});N(10,i=>{const k=fr(t*(.25+.2*rnd(i))+rnd(i+2));dot(x,50+rnd(i+6)*200+sin(t*2+i)*6,U-k*24,2.2,'#ffc850',1-k)})});

add('هەورەبرووسکە',{...W({ink:['#fff','#e4d4ff','#fff'],id:'#c8b0ff'}),shape:'hex',f:'q',fs:22,bg:[['#160830','#3c1c7c','#160830'],['#a07cff','#f4ecff','#7040f0','#a07cff'],'#8c5cff90']},
(i,t)=>{const h=Math.pow(Math.max(0,sin(t*2.3)),14);return{y:h*3.6*sin(t*47+i*2.7),r:h*.2*sin(t*39+i*4),s:1+.14*h}},[0,0,.012,2.3],
(x,t)=>inside(x,()=>{N(6,i=>dot(x,60+i*36+sin(t*.6+i)*14,CY+sin(t*.8+i*2)*9,30,'#7850e8',.35))}),
(x,t)=>N(3,i=>{const q=t*.75+i/3,s=Math.floor(q),k=fr(q),o=k<.5?Math.pow(1-k*2,.6)*(.6+.4*sin(k*60)):0;if(o<=0)return;const p=[];N(15,j=>p.push([L-6+j*16,CY+(rnd(j+s*17+i*5)-.5)*46]));fade(x,o,()=>{x.shadowColor='#a878ff';x.shadowBlur=x.k*5;line(x,'#f4ecff',1,()=>poly(x,p));line(x,'#c0a0ff',.5,()=>N(5,j=>{const[a,b]=p[2+j*2];x.moveTo(a,b);x.lineTo(a+7,b+9*(rnd(j+s)-.5)*2);x.lineTo(a+10,b+22*(rnd(j+s)-.5))}));x.shadowBlur=0})}));

add('باران',{...W({id:'#dcecf8'}),shape:'cloud',f:'m',fs:24,bg:[['#587488','#8cacc0','#587488'],['#c4dcec','#ffffff','#9cbcd0','#c4dcec'],'#7c9cb480']},
(i,t)=>{const k=step(t,2.2,(i*5)%7,.2,.45);return{y:4*sin(k*PI),s:1-.08*sin(k*PI)}},[1.6,0,.008,1.6],
(x,t)=>inside(x,()=>N(40,i=>{const k=fr(t*(.7+.4*rnd(i))+rnd(i+4)),a=46+rnd(i+8)*214;line(x,'#ffffffa0',.45,()=>{x.moveTo(a-k*5,22+k*46);x.lineTo(a-k*5-1,29+k*46)})})),
(x,t)=>N(12,i=>{const k=fr(t*(.45+.2*rnd(i))+rnd(i+1)),a=54+i*17.5;if(k<.6)fade(x,.9,()=>shape(x,'#8cb8d8',()=>{const b=D+1+k*k*50;x.moveTo(a,b-3);x.quadraticCurveTo(a+1.8,b,a,b+1.4);x.quadraticCurveTo(a-1.8,b,a,b-3)}));else fade(x,(1-k)*2.2,()=>line(x,'#8cb8d8',.6,()=>x.ellipse(a,D+19,(k-.6)*18,(k-.6)*5,0,0,TAU)))}));

const sunflower=(x,a,b,s,r)=>at(x,a,b,s,r,()=>{for(const[n,l,w,c]of[[16,11,2.1,['#f09010','#ffd030']],[14,8.6,1.9,['#ffb820','#ffec70']]])N(n,i=>{x.save();x.rotate(i/n*TAU+l);shape(x,lin(x,3,0,l,0,c),()=>{x.moveTo(2,0);x.quadraticCurveTo(l*.6,-w*1.5,l,0);x.quadraticCurveTo(l*.6,w*1.5,2,0)});x.restore()});disc(x,0,0,4.2,'#6c3410');N(26,i=>{const q=Math.sqrt(i/26)*3.7;disc(x,cos(i*2.4)*q,sin(i*2.4)*q,.4,i%2?'#c88030':'#3c1c08')})});
add('گوڵەبەڕۆژە',{...K('#8a5000','#d08410','#fff070'),max:138,bg:[['#fffadc','#ffeca0','#fff8d0'],['#f8c840','#ffffff','#f0a820','#f8c840'],'#ffd85080']},
(i,t)=>({r:.26*sin(t*2+i*.35),s:1+.06*sin(t*2.6+i)}),[0,.02,.015,2],none,
(x,t)=>{sunflower(x,L+2,CY,1.5,t*.45);sunflower(x,R-2,CY,1.5,-t*.45);N(3,i=>sunflower(x,92+i*58,U-1+sin(t*1.5+i)*1.5,.5,t*.8*(i%2?1:-1)));N(12,i=>{const k=fr(t*.12+rnd(i));spark(x,50+rnd(i+5)*200,80-k*70,2.2,'#ffc020',sin(k*PI))})});

add('باخچەی لالە',{...K('#a03018','#e06040','#ffb090'),f:'m',fs:25,shape:'card',bg:[['#fff4ee','#ffdccc','#fff0e8'],['#f8a88c','#ffffff','#e88060','#f8a88c'],'#ffb49c70']},
(i,t)=>({p:-10,r:.22*sin(t*2.4+i*.55)}),[0,0,.018,2.4],none,
(x,t)=>N(15,i=>{const a=52+i*14,h=11+6*rnd(i),s=sin(t*1.8+i*.6)*4,b=U+1-h;line(x,'#5c9c4c',.8,()=>{x.moveTo(a,U+1);x.quadraticCurveTo(a,U-h*.5,a+s,b)});leaf(x,a,U,.9,-PI/2+.5+s*.08,['#5c9c4c','#a8d088']);at(x,a+s,b,.95+.1*sin(t*2.6+i),s*.1,()=>{const c=[['#ff5c50','#ffb0a0'],['#ffb030','#ffe490'],['#f0508c','#ffb8d4']][i%3];for(const q of[-1.5,1.5,0])shape(x,lin(x,0,1,0,-6,c),()=>{x.moveTo(q*.4,1.4);x.bezierCurveTo(q-3,-.6,q*1.3-1.8,-4,q*1.5,-5.6);x.bezierCurveTo(q*1.3+1.8,-4,q+3,-.6,q*.4,1.4)})})}));

add('ئەڵماسی باریک',{...K('#34486c','#7890b8','#b8d8ff'),shape:'hex',bg:[['#ffffff','#e4ebf6','#ffffff'],['#a8b8d4','#ffffff','#8094b8','#a8b8d4'],'#c4d4ee90']},
(i,t)=>{const k=step(t,3,i,.1,.6);return{f:1-.85*sin(k*PI),s:1+.1*sin(k*PI)}},[0,0,.02,2.2],
(x,t)=>inside(x,()=>flat(x,()=>N(19,i=>N(3,j=>{const a=36+i*12.4,b=U+j*12.7,s=(i+j)%2;for(const q of[0,1]){const v=Math.pow(.5+.5*sin(t*2.2+rnd(i*7+j*3+q)*20),3);shape(x,`rgba(${q?'150,180,225':'255,255,255'},${.12+.62*v})`,()=>poly(x,(q?s?[[a,b],[a+12.4,b],[a+12.4,b+12.7]]:[[a+12.4,b],[a+12.4,b+12.7],[a,b+12.7]]:s?[[a,b],[a,b+12.7],[a+12.4,b+12.7]]:[[a,b],[a+12.4,b],[a,b+12.7]])))}})))),
(x,t)=>{both(x,()=>at(x,L-1,CY,1.25,0,()=>{const w=8*cos(t*1.3),p=[[-w,-3],[-w*.55,-7],[w*.55,-7],[w,-3],[0,9]];shape(x,'#f4faff',()=>poly(x,p));line(x,'#6c88b8',.5,()=>{poly(x,p);x.closePath();x.moveTo(-w,-3);x.lineTo(w,-3);x.moveTo(-w*.35,-3);x.lineTo(0,9);x.lineTo(w*.35,-3);x.lineTo(0,-7);x.lineTo(-w*.35,-3)})}));N(9,i=>spark(x,50+rnd(i)*200,U+rnd(i+3)*38,5.5,i%2?'#ffffff':'#90b8f0',Math.pow(.5+.5*sin(t*2.4+i*2.3),8)))});

add('گەڵای پاییز',{...G({ink:['#fff','#ffe8c4','#ffd090','#fff']}),shape:'leaf',f:'m',fs:25,bg:[['#80380c','#c8702c','#7c300c'],['#f4b868','#ffe8c0','#d88430','#f4b868'],'#d8803c80']},
(i,t)=>{const k=fr(t/4-i*.06);return{y:k<.3?-7*Math.abs(sin(k/.3*PI)):0,r:k<.3?.45*sin(k/.3*TAU):0}},[1.4,.022,.01,1.5],none,
(x,t)=>N(19,i=>{const k=fr(t*(.1+.07*rnd(i))+rnd(i+3)),a=30+rnd(i+5)*230+sin(t*1.4+i*2)*14,b=2+k*86;x.save();x.globalAlpha=Math.min(1,sin(k*PI)*2);x.translate(a,b);x.rotate(t*1.3+i);x.scale(1,.35+.65*Math.abs(cos(t*1.6+i)));leaf(x,-4,0,1.35+.5*rnd(i),0,[['#c83c10','#ff9c40'],['#e08810','#ffdc60'],['#9c2c10','#e86030']][i%3]);x.restore()}));

add('بامبۆ',{...K('#2c6420','#6ca048','#c4f080'),shape:'card',f:'m',fs:25,max:134,bg:[['#f6fce8','#dcf0bc','#f0f8dc'],['#98c870','#ffffff','#78a850','#98c870'],'#a8d08070']},
(i,t)=>({y:3*Math.abs(sin(t*2.2+i*.8))-1.5}),[0,.026,.006,1.5],none,
(x,t)=>both(x,e=>N(3,i=>{const a=L+3+i*7-5,s=sin(t*1.5+i*.7+e)*3.5,h=[80,66,54][i];const P=v=>[a+s*v*v,86-h*v];N(5,j=>{const p=P(j/5),q=P((j+.93)/5);line(x,lin(x,p[0]-2,0,p[0]+2.4,0,['#4c8830','#b0d870','#5c9c38']),2.8-.3*i,()=>{x.moveTo(...p);x.lineTo(...q)});line(x,'#e8f8c0',.6,()=>{x.moveTo(q[0]-1.5,q[1]-.6);x.lineTo(q[0]+1.5,q[1]-.6)});if(j>1)for(const g of[-1,1])leaf(x,q[0],q[1],1.25,(g>0?-.35:PI+.35)+.3*sin(t*2.2+j+i),['#5c9c38','#b8dc80'])})})));

add('لاڤەندەر',{...K('#54389c','#8c70d0','#d8b0ff'),f:'m',fs:25,max:138,bg:[['#f8f4ff','#ddd0f8','#f2ecff'],['#b098e4','#ffffff','#9478d0','#b098e4'],'#b8a0ec70']},
(i,t)=>({r:.18*sin(t*1.7-i*.5),y:2*cos(t*1.7-i*.5)}),[1.6,0,.016,1.7],none,
(x,t)=>{both(x,e=>N(5,i=>{const a=L-6+i*6,s=sin(t*1.6+i*.6+e)*5+(i-2)*2.4,h=62-Math.abs(i-1.6)*9;const P=v=>[a+s*v*v,86-h*v];line(x,'#7c9c60',.7,()=>{x.moveTo(...P(0));for(let v=.1;v<=1;v+=.1)x.lineTo(...P(v))});N(9,j=>{const[p,q]=P(.5+j*.058);for(const g of[-1,1])oval(x,p+g*(2.3-j*.2),q,1.9-.12*j,1.25,g*-.6,j%2?'#8c64d8':'#b090f0')})}));N(10,i=>{const k=fr(t*.15+rnd(i));oval(x,46+k*208,CY+sin(t+i*2)*28,1.3,.8,t+i,'#a888ec'+(k<.1||k>.9?'60':'d0'))})});

const gear=(x,a,b,r,n,rot,c)=>at(x,a,b,1,rot,()=>{x.fillStyle=lin(x,-r,-r,r,r,c);x.beginPath();N(n*4,i=>{const k=i/(n*4)*TAU,q=i%4<2?r:r*.8;x.lineTo(cos(k)*q,sin(k)*q)});x.closePath();x.moveTo(r*.52,0);x.arc(0,0,r*.52,0,TAU,true);x.fill('evenodd');line(x,c[1],r*.13,()=>N(3,i=>{x.moveTo(0,0);x.lineTo(cos(i*TAU/3)*r*.55,sin(i*TAU/3)*r*.55)}));disc(x,0,0,r*.17,c[1])});
add('چەرخی کاتژمێر',{...G(),shape:'plaque',max:130,bg:[['#2c1e14','#5c422c','#2c1e14'],['#c89058','#ffe4b8','#a06830','#c89058'],'#a8784880']},
(i,t)=>{const k=ease(step(t,2,i,.05,.4));return{r:-.55*sin(k*PI),y:-1.5*sin(k*PI)}},[0,0,.01,PI],none,
(x,t)=>{const c=['#8c5828','#ffd8a0','#b87c40'],s=['#686058','#f0e8dc','#989088'];both(x,()=>{gear(x,L+1,CY+1,13,12,t*.8,c);gear(x,L+17,U+3,7,8,-t*1.2+.2,s);gear(x,L+15,D-2,6,8,-t*1.2,c);gear(x,L-14,U+6,5,7,-t*1.8,s)})});

add('ئاوازی مۆسیقا',{...W({id:'#ffc0ec'}),f:'q',fs:23,bg:[['#74085c','#c42c94','#74085c'],['#ff9cdc','#ffffff','#f050b8','#ff9cdc'],'#f050b080']},
(i,t)=>({y:-5.5*Math.pow(Math.abs(sin(t*3.6+i*1.25)),2)+2,s:1+.08*sin(t*7+i)}),[0,0,.022,7.2],
(x,t)=>inside(x,()=>N(52,i=>{const h=3+15*Math.abs(sin(t*2.6+i*.55)*sin(t*1.7+i*.23));x.fillStyle='#ffb0e460';x.beginPath();x.roundRect(47+i*4,CY-h,2.2,2*h,1.1);x.fill()})),
(x,t)=>N(9,i=>{const k=fr(t*.16+i/9),a=40+k*220,b=(i%2?U-7:D+9)+sin(t*2+i*2)*4;fade(x,sin(k*PI)*1.6,()=>at(x,a,b,1,.25*sin(t*2+i),()=>{const c=i%3?'#f060bc':'#ffa8e0';oval(x,-1.5,3,2,1.45,-.4,c);line(x,c,.8,()=>{x.moveTo(.3,2.8);x.lineTo(.3,-5);if(i%2){x.lineTo(6,-6.4);x.lineTo(6,1.6)}else x.quadraticCurveTo(3.6,-3,3,0)});if(i%2)oval(x,4.2,2,2,1.45,-.4,c)}))}));

const puff=(x,a,b,s,c)=>shape(x,c,()=>{for(const[p,q,r]of[[-7,1,4],[-2,-2,5.4],[4,-.6,4.6],[8,1.6,3]]){x.moveTo(a+(p+r)*s,b+q*s);x.arc(a+p*s,b+q*s,r*s,0,TAU)}});
add('فڕۆکەی کاغەز',{...W({ink:['#fff','#f0faff','#fff'],id:'#f0faff',sh:'#0858a8c0'}),f:'q',fs:23,bg:[['#58b0f4','#90d0fc','#58b0f4'],['#c4e8ff','#ffffff','#80c4f8','#c4e8ff'],'#70c0fc80']},
(i,t,m)=>{const a=30+fr(t*1.5/7)*250,h=Math.exp(-Math.pow((m-a)/20,2));return{y:-7*h,r:-.35*h}},[2.4,.02,.006,1.7],
(x,t)=>inside(x,()=>N(6,i=>puff(x,30+fr(t*.05*(1+.4*rnd(i))+i/6)*250,CY+(rnd(i+2)-.4)*28,.8+.6*rnd(i),'#ffffff70'))),
(x,t)=>{const P=v=>{const k=fr(v);return[20+k*262-22*sin(k*TAU*2)*(k>.2&&k<.8?1:Math.max(0,1-Math.abs(k-.5)*2)*1.6),CY-4+30*cos(k*TAU*2)*sin(k*PI)]},v=t/7;x.setLineDash([2.4,2.6]);line(x,'#3c98e8',.7,()=>{let g=false;for(let j=34;j>=0;j--){const q=v-j*.006;if(Math.floor(q)!==Math.floor(v))continue;const p=P(q);g?x.lineTo(...p):x.moveTo(...p);g=true}});x.setLineDash([]);const[a,b]=P(v),[c,d]=P(v+.004);at(x,a,b,1.25,Math.atan2(d-b,c-a),()=>{shape(x,'#ffffff',()=>poly(x,[[10,0],[-7,-6.5],[-4,0]]));shape(x,'#d4ecff',()=>poly(x,[[10,0],[-4,0],[-7,5]]));shape(x,'#90c0ec',()=>poly(x,[[10,0],[-4,0],[-4.5,3.6]]));line(x,'#3c88cc',.4,()=>{poly(x,[[10,0],[-7,-6.5],[-4,0],[-7,5]]);x.closePath();x.moveTo(-4,0);x.lineTo(10,0)})})});

add('بەلەمی ئێوارە',{...W({ink:['#fff','#fff0dc','#fff'],id:'#ffe4c8',sh:'#5c1040c0'}),f:'m',fs:25,bg:[['#ff9c50','#f07060','#a04488'],['#ffd09c','#fff4e0','#e878a0','#ffd09c'],'#ff906880']},
(i,t)=>({y:3*sin(t*1.6-i*.35),r:.14*cos(t*1.6-i*.35)}),[1.2,.034,.004,1.4],
(x,t)=>inside(x,()=>{dot(x,212,CY+3,30,'#fff0a0',.8);disc(x,212,CY+3,8,'#fff4c0');const a=34+fr(t/16)*232,w=v=>CY+9+2*sin(v*.09+t*1.6);at(x,a,w(a)+.5,1.15,.12*sin(t*1.6),()=>{shape(x,'#5c1c48',()=>{x.moveTo(-9,0);x.lineTo(9,0);x.quadraticCurveTo(6,4.6,0,4.6);x.quadraticCurveTo(-6,4.6,-9,0)});shape(x,'#fff8ec',()=>{x.moveTo(-.6,-1);x.lineTo(-.6,-18);x.quadraticCurveTo(-9,-8,-8,-1)});shape(x,'#ffd8b4',()=>{x.moveTo(.8,-1);x.lineTo(.8,-15);x.quadraticCurveTo(7,-6,7,-1)})});for(const[y,s,c]of[[10,1.6,'#c0508cb0'],[14,-2,'#8c3480c0']])shape(x,c,()=>{x.moveTo(36,70);for(let v=36;v<=264;v+=4)x.lineTo(v,CY+y+2*sin(v*.09+t*s));x.lineTo(264,70)})}),
(x,t)=>N(4,i=>{const a=190-fr(t*.05+i*.07)*150+i*6,b=U-7-i*2.5+sin(t+i)*2,w=2.6*sin(t*6+i);line(x,'#8c3c68',.7,()=>{x.moveTo(a-4,b-w);x.quadraticCurveTo(a-1.6,b-1.4,a,b);x.quadraticCurveTo(a+1.6,b-1.4,a+4,b-w)})}));

add('گڵۆپی ڕازاوە',{...G({ink:['#fff','#fff0c8','#ffd880','#fff']}),shape:'card',bg:[['#08283c','#145068','#08283c'],['#e8c070','#fff4d0','#b88840','#e8c070'],'#e8b85070']},
(i,t)=>{const h=Math.max(0,sin(t*3-i*1.05));return{s:1+.16*h*h,o:.72+.28*h,y:-1.6*h}},[0,.016,.01,1.4],none,
(x,t)=>{for(const[y,g]of[[U-1,-1],[D+1,1]]){const P=v=>{const q=fr(v*6);return[L+4+v*204,y+g*(g>0?7:4)*(1-Math.pow(q*2-1,2))]};line(x,'#8c7040',.6,()=>{for(let v=0;v<=1.0001;v+=1/90){const p=P(Math.min(v,.99999));v?x.lineTo(...p):x.moveTo(...p)}});N(24,i=>{const[a,b]=P((i+.5)/24),o=.25+.75*Math.pow(.5+.5*sin(t*2.4+i*(g>0?1.05:2.1)),2),c=['#ffcc50','#ff7c6c','#70d8f0','#ffe8a0','#a0e880'][i%5],q=sin(t*2+i)*.3;at(x,a,b,1,q,()=>{dot(x,0,g*3.4,8,c,o*.8);shape(x,c,()=>x.ellipse(0,g*3.2,1.5,2.1,0,0,TAU));fade(x,o,()=>disc(x,0,g*3.2,1,'#fffbe8'))})})}});

add('فانۆسی سوور',{...G(),shape:'label',bg:[['#9c1018','#d8303c','#9c1018'],['#f8c860','#fff0b8','#d89830','#f8c860'],'#e8404c80']},
(i,t)=>({p:13,r:.24*sin(t*2+i*.25)}),[0,.014,.012,2],none,
(x,t)=>{for(const[a,s,l]of[[L+12,1,4],[R-12,1,4],[L+48,.72,2],[R-48,.72,2]])at(x,a,D-1,s*1.05,.32*sin(t*1.7+a*.02),()=>{dot(x,0,l+8,15,'#ff9c40',.55+.2*sin(t*5+a));line(x,'#e0a840',.6,()=>{x.moveTo(0,0);x.lineTo(0,l)});oval(x,0,l+7,7.4,6,0,lin(x,-7,0,7,0,['#a81018','#ff6c40','#a81018']));line(x,'#ffd880',.4,()=>{for(const w of[7.4,4.4,1.4])x.ellipse(0,l+7,w,6,0,0,TAU)});x.fillStyle='#ffd060';x.fillRect(-3,l+.2,6,1.5);x.fillRect(-3,l+12.2,6,1.5);line(x,'#ffc040',.6,()=>N(4,i=>{x.moveTo(-1.5+i,l+13.6);x.lineTo(-1.5+i+sin(t*3+i)*.8,l+18.6)}))});N(8,i=>{const k=fr(t*.13+rnd(i));dot(x,50+rnd(i+4)*200,U+4-k*24,2,'#ffb840',sin(k*PI))})});

add('ئاگربازی',{...W({ink:['#fff','#ffe8f0','#fff'],id:'#ffd0b0'}),f:'q',fs:23,bg:[['#060a20','#18204c','#060a20'],['#f0b0d0','#ffffff','#80c0ff','#f0b0d0'],'#8090ff70']},
(i,t)=>{const k=step(t,2.6,(i*3)%5,.22,.6);return{s:1+.36*sin(k*PI)*(1-k),y:-4*sin(k*PI)}},[0,0,.016,2.4],none,
(x,t)=>N(7,i=>{const q=t*.38+i/7,s=Math.floor(q)*7+i,k=fr(q),a=38+rnd(s)*224,b=[14,72,20,CY,76,12,66][i],c=['#ffc850','#ff6090','#70d0ff','#b090ff','#80f0a0'][s%5];if(k<.25){const v=k/.25;line(x,c,.8,()=>{x.moveTo(a,b+20*(1-v)+6);x.lineTo(a,b+20*(1-v))});return}const v=(k-.25)/.75,r=20*(1-Math.pow(1-v,3)),o=1-v;fade(x,o,()=>N(22,j=>{const g=j/22*TAU,m=j%2?1:.62,p=[a+cos(g)*r*m,b+sin(g)*r*m+v*v*6];line(x,c,.55,()=>{x.moveTo(a+cos(g)*r*m*.72,b+sin(g)*r*m*.72+v*v*4);x.lineTo(...p)});disc(x,p[0],p[1],.75,'#fff')}))}));

add('تیشکی هەتاو',{...K('#8c4400','#d87c08','#fff8a0'),bg:[['#ffd860','#fff0a8','#ffc840'],['#ffb020','#fffbe0','#f09810','#ffb020'],'#ffc840a0']},
(i,t)=>({s:1+.13*sin(t*2.4-i*.8),y:-1.2*sin(t*2.4-i*.8)}),[0,0,.028,2.4],
(x,t)=>inside(x,()=>N(20,i=>{const g=i/20*TAU+t*.22;shape(x,'#ffffff48',()=>{x.moveTo(CX,CY);x.lineTo(CX+cos(g)*150,CY+sin(g)*150);x.lineTo(CX+cos(g+.13)*150,CY+sin(g+.13)*150)})})),
(x,t)=>N(76,i=>{const[a,b]=walk(i/76,2),q=b<U+4?-PI/2:b>D-4?PI/2:Math.atan2(b-CY,a-(a<CX?L+HH:R-HH)),l=(i%2?9:5)*(.55+.45*sin(t*2.6+i*.5));line(x,i%2?'#ffb010':'#ffd850',i%2?1:.7,()=>{x.moveTo(a+cos(q)*1.5,b+sin(q)*1.5);x.lineTo(a+cos(q)*(2+l),b+sin(q)*(2+l))})}));

add('گەلاکسی',{...W({ink:['#fff','#ffd8fc','#fff'],id:'#f8b8ff'}),f:'q',fs:23,bg:[['#1c0840','#7c1c8c','#2c0c5c'],['#f090ff','#ffe8ff','#9060ff','#f090ff'],'#c050f090']},
(i,t)=>({y:3.2*sin(t*1.5+i*.8),r:.13*cos(t*1.5+i*.8),s:1+.1*cos(t*1.5+i*.8)}),[1.6,.02,.016,1.3],
(x,t)=>inside(x,()=>{dot(x,CX,CY,60,'#ff90e8',.45);N(170,i=>{const r=.08+.92*Math.sqrt(rnd(i)),g=(i%2)*PI+r*5.2+rnd(i+7)*.9-t*.5/(r+.25);disc(x,CX+cos(g)*r*104,CY+sin(g)*r*22,.4+.6*rnd(i+3),['#ffffff','#ffc0f8','#c0b0ff'][i%3])})}),
(x,t)=>N(20,i=>{const g=i/20*TAU-t*.4;spark(x,CX+cos(g)*(118+8*rnd(i)),CY+sin(g)*(27+5*rnd(i+2)),1.5+2.6*rnd(i+5),i%2?'#e080ff':'#ffa0d8',.35+.65*Math.pow(.5+.5*sin(t*2.6+i*2),2))}));

add('هەسارە',{...W({id:'#c8d8ff',sh:'#041060c0'}),dx:9,max:138,f:'q',fs:22,bg:[['#102c9c','#3c68e8','#102c9c'],['#90b4ff','#ffffff','#5888f8','#90b4ff'],'#5080ff80']},
(i,t)=>{const g=t*2.2-i*.65;return{y:2.8*sin(g),s:1+.12*cos(g)}},[2,0,.01,1.4],
(x,t)=>inside(x,()=>{N(24,i=>disc(x,48+rnd(i)*204,U+rnd(i+9)*38,.35+.5*rnd(i+4),`rgba(255,255,255,${.3+.7*Math.pow(.5+.5*sin(t*2+i*3),2)})`));N(3,i=>{const k=fr(t*.2+i/3),a=80+k*190,b=U+8+i*11;line(x,lin(x,a-22,0,a,0,['#ffffff00','#ffffff']),.8,()=>{x.moveTo(a-22,b);x.lineTo(a,b)})})}),
(x,t)=>at(x,L+7,CY,1,0,()=>{const a=0,b=0;const ring=(f,g)=>line(x,lin(x,a-22,0,a+22,0,['#ffd890','#fff4d8','#f0a860']),1.9,()=>x.ellipse(a,b,22,6,-.32,f,g)),m=t*1.5,mx=a+cos(m)*30,my=b+sin(m)*11-cos(m)*8;const moon=()=>{disc(x,mx,my,2.9,'#e8eeff');disc(x,mx-.8,my-.6,.7,'#b8c4e8')};ring(PI,TAU);if(sin(m)<0)moon();x.save();x.beginPath();x.arc(a,b,13,0,TAU);x.clip();x.fillStyle=lin(x,a-10,b-10,a+10,b+12,['#ffe0b0','#f49860','#b04878']);x.fillRect(a-14,b-14,28,28);N(6,i=>{const q=b-11+i*4.4;line(x,i%2?'#ffffff50':'#b8505060',1.5,()=>{x.moveTo(a-14,q+sin(t+i));x.quadraticCurveTo(a,q+3+sin(t*1.2+i),a+14,q)})});x.restore();ring(0,PI);if(sin(m)>=0)moon()}));

const star8=(x,a,b,r,g,c,w)=>at(x,a,b,1,g,()=>line(x,c,w,()=>{for(const q of[0,PI/4]){N(5,i=>{const k=q+i*PI/2;i?x.lineTo(cos(k)*r,sin(k)*r):x.moveTo(cos(k)*r,sin(k)*r)})}}));
add('نەخشی ئەندازەیی',{...G(),shape:'plaque',bg:[['#046060','#10a098','#046060'],['#f0cc78','#fff6d4','#c89838','#f0cc78'],'#28c0b080']},
(i,t)=>{const k=ease(step(t,4,i,.14,.9));return{r:.5*sin(k*TAU),s:1+.14*sin(k*PI)}},[0,0,.014,1.6],
(x,t)=>inside(x,()=>flat(x,()=>N(13,i=>N(3,j=>star8(x,42+i*18,U+1+j*18,8.4,(i+j)%2?t*.35:-t*.35,'#ffe4a058',.6))))),
(x,t)=>both(x,()=>{star8(x,L-1,CY,13,t*.7,'#f0c868',1);star8(x,L-1,CY,8,-t,'#fff0c0',.8);disc(x,L-1,CY,2.4,'#fff4d0');spark(x,L-1,CY,9,'#fff8e0',.5+.5*sin(t*3))}));

add('تاجی باریک',{...G(),bg:[['#380c60','#6c28a8','#380c60'],['#f0c868','#fff4c8','#c89030','#f0c868'],'#9040d880']},
(i,t)=>{const k=step(t,3,i,.12,.6);return{y:-6*sin(k*PI)*Math.abs(cos(k*PI*1.5)),s:1+.08*sin(k*PI)}},[1.8,.012,.012,1.8],none,
(x,t)=>{at(x,CX,U-1+sin(t*1.6)*1.4,1.15,.05*sin(t*1.2),()=>{const p=[[-19,0],[-23,-11],[-13,-5],[-9,-14],[-4,-6],[0,-18],[4,-6],[9,-14],[13,-5],[23,-11],[19,0]];shape(x,lin(x,0,-18,0,0,['#fff0b050','#f0c050a0']),()=>poly(x,p));line(x,'#e8b440',1,()=>{poly(x,p);x.closePath()});line(x,'#fff0c0',.5,()=>{x.moveTo(-18,-2.4);x.lineTo(18,-2.4)});[[-23,-11],[-9,-14],[0,-18],[9,-14],[23,-11]].forEach(([a,b],i)=>{disc(x,a,b,i===2?2.2:1.6,['#ff6c90','#70c8ff','#fff','#70c8ff','#ff6c90'][i]);spark(x,a,b,7,'#fff',Math.pow(.5+.5*sin(t*2.6-i*1.2),6))})});both(x,()=>line(x,'#e8b440',.9,()=>{for(const g of[-1,1]){x.moveTo(L-1,CY);x.bezierCurveTo(L-9,CY+g*2,L-19,CY+g*(6+2*sin(t*1.6)),L-15,CY+g*12);x.bezierCurveTo(L-12,CY+g*16,L-7,CY+g*12,L-10,CY+g*9)}}))});

add('زنجیری زێڕ',{...K('#7c4c08','#c88c20','#ffe070'),bg:[['#ffffff','#fffaf0','#ffffff'],['#e8c878','#ffffff','#e8c878'],'#e8cc8060']},
(i,t)=>{const g=t*3-i*.9;return{f:.84+.16*cos(g),y:2.2*sin(g)}},[0,.01,.014,1.8],none,
(x,t)=>N(58,i=>{const v=(i+fr(t*.6)*2)/58,[a,b]=walk(v,2),[c,d]=walk(v+.004,2);at(x,a,b,1,Math.atan2(d-b,c-a),()=>{const e=i%2,g=Math.pow(.5+.5*sin(t*2.4-i*.5),4);line(x,lin(x,0,-3,0,3,['#fff0b0','#d89c28','#8c5808']),1.25,()=>x.ellipse(0,0,5.3,e?2.7:.7,0,0,TAU));if(g>.6)spark(x,0,-1,5*g,'#fffbe0',g)})}));

add('پاپیۆنی ئاوریشم',{...K('#a03860','#e07898','#fff0f4'),shape:'ribbon',f:'m',fs:25,dx:12,max:130,bg:[['#ffd8e2','#ffb4c8','#ffd0dc'],['#f890ac','#ffffff','#f078a0','#f890ac'],'#ffa0bc80']},
(i,t)=>({y:2.6*sin(t*2.6-i*.45),r:-.12*cos(t*2.6-i*.45)}),[2.6,.026,2.4],
(x,t)=>inside(x,()=>N(3,i=>{const a=30+fr(t*.16+i/3)*250;shape(x,'#ffffff58',()=>poly(x,[[a,U],[a+16,U],[a+2,D],[a-14,D]]))})),
(x,t)=>at(x,L+16,CY,1.2,.08*sin(t*1.8),()=>{const f=1+.12*sin(t*2.4);for(const e of[-1,1]){shape(x,lin(x,0,0,e*4,22,['#f05c88','#ffa8c0']),()=>{const s=sin(t*2.4+e)*3;x.moveTo(0,0);x.quadraticCurveTo(e*3+s,11,e*8+s,23);x.lineTo(e*11+s,18);x.lineTo(e*14+s,20);x.quadraticCurveTo(e*9+s,8,0,0)})}for(const e of[-1,1]){const p=()=>{x.moveTo(0,0);x.bezierCurveTo(e*6*f,-13,e*20*f,-13,e*18*f,-1);x.bezierCurveTo(e*20*f,10,e*6*f,9,0,0)};shape(x,lin(x,0,0,e*18,0,['#d83c70','#ffb4c8','#f880a4']),p);line(x,'#fff0f4',.4,p);line(x,'#d83c7090',.5,()=>{x.moveTo(e*2,-.4);x.quadraticCurveTo(e*8,-4,e*13*f,-4);x.moveTo(e*2,.6);x.quadraticCurveTo(e*8,2,e*12*f,2.6)})}oval(x,0,0,3.3,4,0,lin(x,-3,0,3,0,['#ff9cb8','#e04878']))}));

add('بڵقی سابوون',{...K('#4c5c9c','#9c70c8','#70e0e0'),f:'q',fs:23,bg:[['#e4fff4','#f4e4ff','#e0f4ff'],['#a0f0d8','#ffffff','#e0a8f8','#a0d0ff'],'#c8c8ff70']},
(i,t)=>{const g=t*2+i*1.7;return{y:2.6*sin(g),s:1+.13*sin(g*1.3)}},[1.6,.01,.02,1.5],none,
(x,t)=>N(20,i=>{const k=fr(t*(.09+.06*rnd(i))+rnd(i+3)),a=34+rnd(i+8)*232+sin(t+i)*6,b=88-k*86,r=(2.4+6*rnd(i+1)*rnd(i+2))*(k>.94?1+(k-.94)*9:1),h=(i*47+t*40)%360;fade(x,k>.94?(1-k)/.06:Math.min(1,k*6),()=>{x.lineWidth=.7;const g=x.createLinearGradient(a-r,b-r,a+r,b+r);N(4,j=>g.addColorStop(j/3,`hsl(${h+j*75} 85% 70%)`));x.strokeStyle=g;x.beginPath();x.arc(a,b,r,0,TAU);x.stroke();disc(x,a,b,r,`hsla(${h} 90% 80% / .14)`);oval(x,a-r*.42,b-r*.45,r*.26,r*.14,-.7,'#ffffff')})}));

add('مەڕمەڕی زێڕین',{...K('#3c3830','#8c7c60','#ffcc58'),shape:'card',bg:[['#ffffff','#e8e6e4','#f8f7f6'],['#d8b468','#fff4d4','#b88c38','#d8b468'],'#c8bca880']},
(i,t)=>{const k=step(t,3.8,i,.12,.9),h=sin(k*PI);return{y:-4*h,f:1-.3*h}},[0,0,.012,1.4],
(x,t)=>inside(x,()=>N(8,i=>{const s=i*31,p=[];N(17,j=>p.push([38+j*14,U+rnd(s)*38+(rnd(s+j+1)-.5)*13+sin(j*.5+i)*8]));line(x,'#a8a29c50',1.2,()=>poly(x,p));const k=fr(t*.13+i/8)*1.5-.2;line(x,'#d8a440',.9,()=>{let g=false;p.forEach(([a,b],j)=>{const v=j/16;if(v>k-.42&&v<k){g?x.lineTo(a,b):x.moveTo(a,b);g=true}});if(!g)x.moveTo(0,0)});const j=Math.floor(k*16);if(p[j])dot(x,p[j][0],p[j][1],6,'#ffd460',.9)})),
(x,t)=>N(7,i=>{const a=[L,R,L,R,CX,CX-60,CX+60][i],b=[U,U,D,D,U,D,D][i];spark(x,a,b,6.5,'#e8b040',Math.pow(.5+.5*sin(t*2.2+i*1.4),4))}));

add('کۆچی باڵندە',{...K('#8c3c44','#d07468','#ffe8b0'),shape:'leaf',f:'m',fs:25,bg:[['#ffe4c4','#ffb8a4','#ffd8bc'],['#f89c84','#ffffff','#f08078','#f89c84'],'#ffb49c80']},
(i,t)=>({y:-2.8*sin(t*2.8-Math.abs(i-1.5)*.8),r:.1*sin(t*2.8-i)}),[2.8,.018,.006,1.5],
(x,t)=>inside(x,()=>{const b=CY+4+3*sin(t*.5);dot(x,CX,b,40,'#fff8d0',.8);N(4,i=>puff(x,30+fr(t*.035+i/4)*250,CY+(i%2?9:-9),1,'#ffffff68'))}),
(x,t)=>N(13,i=>{const r=Math.ceil(i/2),e=i%2?1:-1,a=22+fr(t*.075)*330-r*11,b=30+r*e*3.1+sin(t*.9)*5+4*sin(t*.35),f=sin(t*6.5-r*.7),s=1.25-r*.06;if(a<10||a>290)return;fade(x,Math.min(1,(a-10)/20,(290-a)/20),()=>at(x,a,b,s,.12*cos(t*.9),()=>shape(x,'#9c4854',()=>{x.moveTo(-3,-5.4*f);x.quadraticCurveTo(1,-3*f,3.6,0);x.quadraticCurveTo(1,2.2*f-1,-6,-4.4*f-1.2);x.quadraticCurveTo(-.6,-1.6*f,-3.6,.4);x.lineTo(4.6,.1);x.lineTo(1,-.9)})))}));

add('هەنگوین',{...K('#6c3400','#b86c04','#fff4a0'),shape:'hex',bg:[['#ffc838','#ffe490','#ffb820'],['#f0a010','#fff4c0','#d88008','#f0a010'],'#ffbc3090']},
(i,t)=>{const g=Math.max(0,sin(t*1.9-i*.6));return{y:4.4*g*g,s:1+.1*g*g}},[.8,0,.014,1.9],
(x,t)=>inside(x,()=>flat(x,()=>N(17,i=>N(4,j=>{const a=40+i*13.4+(j%2)*6.7,b=U+1+j*11.6,v=Math.pow(.5+.5*sin(t*1.8+rnd(i*5+j)*18),3);const h=()=>{N(6,q=>x.lineTo(a+cos(q*PI/3+PI/6)*7,b+sin(q*PI/3+PI/6)*7));x.closePath()};shape(x,`rgba(255,150,0,${.08+.4*v})`,h);line(x,'#e8900870',.6,h)})))),
(x,t)=>{N(7,i=>{const a=70+i*27,l=5+9*(.5+.5*sin(t*.9+i*1.7))*(.4+.6*rnd(i)),q=l;shape(x,lin(x,0,D,0,D+q+4,['#ffb828','#f09808']),()=>{x.moveTo(a-5,D-.4);x.quadraticCurveTo(a-1.6,D+1,a-1.5,D+q);x.arc(a,D+q,2,PI,0,true);x.quadraticCurveTo(a+1.6,D+1,a+5,D-.4)});disc(x,a-.6,D+q-.3,.6,'#fff8d8')});N(2,i=>{const u=t*.8+i*PI,a=CX+cos(u)*112,b=CY-14+sin(u*2)*16,e=-sin(u)>0?1:-1;x.save();x.translate(a,b);x.scale(e*1.2,1.2);x.rotate(.2*cos(u*2));const w=.35+.65*Math.abs(sin(t*20));for(const g of[-.5,.3])oval(x,g*2-.6,-4.4*w-1,1.9,3.8*w,g*.8,'#e0f4ffd8');x.save();x.beginPath();x.ellipse(0,0,4.8,2.9,0,0,TAU);x.clip();x.fillStyle='#ffc828';x.fillRect(-6,-4,12,8);x.fillStyle='#3c2008';for(const q of[-3.6,-.9,1.6])x.fillRect(q,-4,1.3,8);x.restore();disc(x,5,-.5,1.9,'#3c2008');x.restore()})});

add('گوڵی لۆتس',{...K('#1c6c54','#d05c90','#ffb8d8'),f:'m',fs:25,dx:12,max:132,bg:[['#f0fff6','#c8f0dc','#ecfcf4'],['#80d4ac','#ffffff','#f4a0c4','#80d4ac'],'#90dcb880']},
(i,t)=>{const h=.5+.5*sin(t*1.6-i*.4);return{s:.94+.18*h,y:1.5-2.6*h}},[1.6,.01,.012,1.6],
(x,t)=>inside(x,()=>N(5,i=>{const k=fr(t*.2+i/5);fade(x,1-k,()=>line(x,'#58b890',.6,()=>x.ellipse(L+20,CY+12,k*150,k*24,0,0,TAU)))})),
(x,t)=>{const lotus=(a,b,s,o)=>at(x,a,b,s,0,()=>{for(const[n,l,w,c]of[[7,17,4.4,['#f890b8','#ffe4f0']],[5,14.5,4.2,['#f06ca0','#ffd4e6']],[3,11.5,3.8,['#e84c8c','#ffc0da']]])N(n,i=>{const g=(i-(n-1)/2)/(n/2)*1.42*o;x.save();x.rotate(g);const p=()=>{x.moveTo(0,0);x.bezierCurveTo(-w,-l*.4,-w*.8,-l*.75,0,-l);x.bezierCurveTo(w*.8,-l*.75,w,-l*.4,0,0)};shape(x,lin(x,0,0,0,-l,c),p);line(x,'#ffffffb0',.35,p);x.restore()});dot(x,0,-4,7,'#ffe070',o)});const o=.5+.5*(.5+.5*sin(t*1.05));oval(x,L+8,CY+13,21,4,0,'#4cb088');lotus(L+8,CY+13,1.45,o);oval(x,R-3,D-3,12,2.6,0,'#4cb088');lotus(R-3,D-3,.8,1.5-o);N(8,i=>{const k=fr(t*.14+rnd(i));spark(x,50+rnd(i+3)*200,82-k*74,2.4,'#f890b8',sin(k*PI))})});

const jelly=(x,a,b,s,t,c)=>at(x,a,b,s,.14*sin(t),()=>{const p=1+.16*sin(t*3.2);N(7,i=>line(x,c+'b0',.55,()=>{const q=(i-3)*2*p;x.moveTo(q,0);for(let v=2;v<20-Math.abs(i-3)*2;v+=2)x.lineTo(q+sin(t*3-v*.4+i*.5)*v*.16,v)}));dot(x,0,-3,15,c,.5);const h=()=>{x.moveTo(-8*p,1);x.bezierCurveTo(-8.6*p,-11/p,8.6*p,-11/p,8*p,1);N(4,i=>x.quadraticCurveTo((8-4*i-1)*p-1*p,-1.8,(8-4*(i+1))*p,1))};shape(x,lin(x,0,-8,0,2,['#ffffffe0',c+'a0']),h);line(x,'#ffffffc0',.4,h)});
add('عەرووسی دەریا',{...W({ink:['#fff','#d8f4ff','#fff'],id:'#a8e8ff',sh:'#00142cd0'}),f:'q',fs:23,bg:[['#02284c','#0c6c94','#043860'],['#60d0f0','#e4fbff','#7080f0','#60d0f0'],'#30b0e080']},
(i,t)=>{const g=t*3.2*.66+i*.5;return{y:3*sin(g),f:1+.14*cos(g),s:1-.05*cos(g)}},[2.4,.012,.006,1.4],
(x,t)=>inside(x,()=>{N(6,i=>{const a=50+i*40+sin(t*.5+i)*10;shape(x,'#a0f0ff18',()=>poly(x,[[a,U],[a+12,U],[a-8,D],[a-32,D]]))});N(14,i=>{const k=fr(t*.14+rnd(i));disc(x,48+rnd(i+6)*204,D-k*38,.5+.7*rnd(i+2),'#ffffff90')})}),
(x,t)=>{jelly(x,L+5,CY-8+4*sin(t*.9),1.35,t,'#ff90d8');jelly(x,R-5,CY-6+4*sin(t*.9+2),1.15,t+1.5,'#80d8ff');const k=fr(t*.09);fade(x,sin(k*PI)*1.3,()=>jelly(x,CX+62+sin(t)*4,84-k*78,.6,t+3,'#c0a0ff'))});

add('شۆڕەبی',{...W({ink:['#fff','#e8ffe8','#fff'],id:'#c8f4d4',sh:'#04301cc0'}),shape:'leaf',f:'m',fs:25,bg:[['#1c6448','#40a078','#1c6448'],['#90dcb0','#f0fff4','#58b888','#90dcb0'],'#50b88880']},
(i,t)=>({p:12,r:.2*sin(t*1.5-i*.3)+.05*sin(t*3+i)}),[0,.02,.006,1.5],none,
(x,t)=>N(27,i=>{const a=62+i*6.8,l=9+15*(.35+.65*rnd(i))*(.6+.4*Math.abs(i-13)/13),s=(sin(t*1.6-i*.22)+.4*sin(t*2.9+i))*4.4,P=v=>[a+s*v*v,D-1+l*v];line(x,'#58a070',.55,()=>{x.moveTo(...P(0));for(let v=.2;v<=1;v+=.2)x.lineTo(...P(v))});N(4,j=>{const v=.3+j*.22,[p,q]=P(v);leaf(x,p,q,.62,PI/2+(j%2?.75:-.75)-s*.06,['#3c9464','#a0e0a0'])})}));

add('تۆزی زێڕین',{...G({ink:['#fff','#fff0b8','#f8cc60','#fff4d0']}),bg:[['#02201a','#0c4438','#02201a'],['#c8a850','#fff0b8','#8c7028','#c8a850'],'#d0b05070']},
(i,t)=>{const h=Math.pow(.5+.5*sin(t*2-i*.7),3);return{y:-3.4*h,r:.16*h*sin(i*3),s:1+.1*h}},[0,0,.012,2],
(x,t)=>inside(x,()=>N(210,i=>{const v=fr(t*(.05+.07*rnd(i))+rnd(i+5)),a=40+v*222,b=CY+sin(v*7+t*.7+(i%3)*2.1)*11+(rnd(i+2)-.5)*(5+12*rnd(i+9)),o=.3+.7*Math.pow(.5+.5*sin(t*4+i*1.7),2);disc(x,a,b,.3+.62*rnd(i+4),`rgba(${i%4?'255,208,96':'255,248,216'},${o})`)})),
(x,t)=>N(46,i=>{const v=fr(t*(.06+.05*rnd(i))+rnd(i+1)),e=i%2?1:-1,a=30+v*240,b=CY+e*(20+6*sin(v*9+t+i)+6*rnd(i+3));fade(x,sin(v*PI)*(.4+.6*sin(t*3+i)**2),()=>disc(x,a,b,.4+.7*rnd(i+6),'#e8b440'))}));

add('کەوانەی ڕەنگین',{...K('#5c4c84','#9c7cb8','#ffffff'),shape:'cloud',f:'q',fs:23,bg:[['#ffffff','#fdf4ff','#ffffff'],['#ffb0c0','#ffe4a0','#a8ecc0','#a0c8ff','#d8b0ff'],'#e0c8ff80']},
(i,t)=>({y:-4*Math.max(0,sin(t*2.4-i*.55)),r:.1*sin(t*2.4-i*.55)}),[2.6,.020,2.2],
(x,t)=>inside(x,()=>['#ffb0bc','#ffd0a0','#fff0a0','#b4f0b8','#a4e0f8','#b8bcff','#e4b8fc'].forEach((c,i)=>line(x,c+'c8',5.2,()=>{for(let a=34;a<=266;a+=6){const b=U-1+i*6.6+4.4*sin(a*.035+t*1.7+i*.12);a===34?x.moveTo(a,b):x.lineTo(a,b)}}))),
(x,t)=>N(14,i=>{const a=42+i*16.6,b=(i%2?U-7:D+8)+3*sin(t*1.6+i);spark(x,a,b,2+3*Math.pow(.5+.5*sin(t*2.6+i*1.9),2),['#ff90a8','#ffb860','#e8c830','#70d890','#68b0ff','#c088ff'][i%6],.9)}));

add('قەڵەمی خۆشنووسی',{...K('#1c2850','#48588c','#c89c50'),shape:'label',f:'m',fs:25,bg:[['#fdf6e4','#f2e2c0','#fbf2dc'],['#c8a468','#fff8e4','#a88448','#c8a468'],'#d8bc8870']},
(i,t)=>{const k=step(t,5.33,i,.26,.7);return{r:-.22*sin(k*TAU),y:-2.4*sin(k*PI),s:1+.09*sin(k*PI)}},[0,.008,.01,1.3],none,
(x,t)=>{const k=fr(t/8),g=Math.min(1,k/.72),o=k>.88?(1-k)/.12:1,P=v=>[58+184*v-9*sin(v*TAU*8),D+9+5*cos(v*TAU*8)*(.4+.6*sin(v*PI))];fade(x,o,()=>line(x,'#28386c',.85,()=>{for(let v=0;v<=g;v+=.004){const p=P(v);v?x.lineTo(...p):x.moveTo(...p)}}));const[a,b]=P(g);fade(x,o,()=>at(x,a,b,1,.5+.12*sin(t*9)*(g<1),()=>{line(x,'#7c5c28',.8,()=>{x.moveTo(0,0);x.lineTo(2,-9)});for(const e of[-1,1])N(15,i=>line(x,i%2?'#f8f4ea':'#c0ccec',1.1,()=>{const y=-9-i*1.55,l=5.4*sin(PI*(.12+.85*i/15));x.moveTo(1.8+i*.1,y);x.lineTo(1.8+i*.1+e*l,y-3.6)}));line(x,'#8494c4',.5,()=>{x.moveTo(1.8,-9);x.quadraticCurveTo(2.6,-22,5,-35)})}));N(6,i=>{const q=fr(t*.5+i/6);dot(x,a+rnd(i)*8-4,b+q*6,1.5,'#c89c50',(1-q)*o)})});

const swan=x=>{shape(x,lin(x,0,-8,0,5,['#ffffff','#dce8f8']),()=>{x.moveTo(-12,-3);x.bezierCurveTo(-8,-9,0,-7,5,-1);x.bezierCurveTo(9,3,4,5.6,-2,5.4);x.bezierCurveTo(-9,5.4,-10,1,-12,-3)});line(x,'#ffffff',2.5,()=>{x.moveTo(4.6,1);x.bezierCurveTo(12,-3,3,-10,7.4,-14)});disc(x,8.3,-14,2,'#ffffff');shape(x,'#f08c30',()=>poly(x,[[9.8,-14.9],[13.4,-12.9],[9.8,-12.9]]));disc(x,8.9,-14.6,.4,'#203050');line(x,'#a8bcdc',.4,()=>{x.moveTo(-9,-3);x.quadraticCurveTo(-3,-4,1,1);x.moveTo(-8,-.6);x.quadraticCurveTo(-3,-1,0,2.6)})};
add('قازی سپی',{...K('#2c4c84','#6888c0','#ffffff'),f:'m',fs:25,max:126,bg:[['#b8d0f0','#dce8fa','#b0c8ec'],['#88a8dc','#ffffff','#7898d0','#88a8dc'],'#98b8e880']},
(i,t)=>({y:2*sin(t*1.8-i*.7),r:.08*cos(t*1.8-i*.7),s:1+.05*sin(t*1.8-i*.7)}),[0,0,.01,1.8],
(x,t)=>inside(x,()=>N(6,i=>line(x,'#ffffffa0',.6,()=>{for(let a=36;a<=264;a+=5){const b=CY+5+i*3.6+1.5*sin(a*.07+t*(1.2+.2*i)+i*2);a===36?x.moveTo(a,b):x.lineTo(a,b)}}))),
(x,t)=>{both(x,e=>{const a=L+7+3*sin(t*.8),b=CY+7+1.6*sin(t*1.6+(e>0?1:0));at(x,a,b,1.45,.05*sin(t*1.6),()=>swan(x));N(3,i=>{const k=fr(t*.35+i/3);fade(x,(1-k)*.8,()=>line(x,'#6c90cc',.6,()=>x.ellipse(a,b+8,10+k*20,2+k*3,0,0,TAU)))})});N(7,i=>{const k=fr(t*.1+i/7);petal(x,70+rnd(i)*160+sin(t+i)*8,k*86,.7,t+i,.6,['#ffffff','#a8c4f0'],sin(k*PI))})});

add('گوڵی با',{...K('#4c5c2c','#84985c','#fff8a8'),f:'m',fs:25,dx:8,max:140,bg:[['#f4f8e4','#d8e4bc','#eef4dc'],['#a8bc80','#ffffff','#90a864','#a8bc80'],'#b8cc9470']},
(i,t)=>{const h=Math.pow(.5+.5*sin(t*1.3-i*.35),4);return{r:.32*h,y:-3.4*h}},[1.4,.018,.006,1.3],none,
(x,t)=>{const s=.13*sin(t*1.3),hx=L+3+s*30,hy=U-1,seed=(a,b,r,z,o)=>fade(x,o,()=>at(x,a,b,z,r,()=>{line(x,'#7c8c58',.4,()=>{x.moveTo(0,0);x.lineTo(0,-5.4)});line(x,'#94a474',.35,()=>N(9,i=>{const g=-PI/2+(i-4)*.27;x.moveTo(0,-5.4);x.lineTo(cos(g)*4.6,-5.4+sin(g)*4.6)}));oval(x,0,.7,.6,1.3,0,'#7c5c38')}));line(x,'#78904c',1.2,()=>{x.moveTo(L-4,88);x.quadraticCurveTo(L-6,55,hx,hy)});leaf(x,L-4,84,2.4,-.5+s,['#6c8844','#b0c880']);leaf(x,L-4,86,2,PI+.6+s,['#6c8844','#b0c880']);dot(x,hx,hy,17,'#ffffff',.9);N(34,i=>{const g=i*2.4,r=.45+.55*Math.sqrt(rnd(i));at(x,hx,hy,1,g+s,()=>{line(x,'#a0b080',.35,()=>{x.moveTo(0,-2);x.lineTo(0,-13*r)});line(x,'#c4d0a8',.35,()=>N(6,j=>{const q=-PI/2+(j-2.5)*.36;x.moveTo(0,-13*r);x.lineTo(cos(q)*3.6,-13*r+sin(q)*3.6)}))})});disc(x,hx,hy,2,'#8c7440');N(16,i=>{const k=fr(t*(.07+.05*rnd(i))+rnd(i+3)),a=hx+k*(150+90*rnd(i+5)),b=hy+4+(rnd(i+1)-.25)*56*k+sin(t*1.5+i*2)*5;seed(a,b,.5+.4*sin(t*1.4+i),.85+.4*rnd(i+7),Math.min(1,sin(k*PI)*1.8))})});
}
