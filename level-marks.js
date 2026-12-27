/* =====================================================================
   👑 Lv 25–100: the look of every level, and its mark — only the number, in its own letterform and shining metal.
   Levels 1–24 keep their old look (app.js, levels.js). Used by levels.js (marks) and level-shows.js (the 3-second shows).
   ===================================================================== */
window.LevelMark = (() => {
/* the letterforms */
const FT={B:['Cinzel',900],C:['Limelight',400],E:['Abril Fatface',400],F:['Yeseva One',400],H:['Gloock',400],I:['Bodoni Moda',800]},fnt=(f,s)=>`${FT[f][1]} ${s}px "LV ${FT[f][0]}"`;
/* their digits only (about 2 KB a letterform). They get names of their own ("LV …") and answer for 0–9 only, so they never touch the same
   fonts elsewhere in the app. The iPhone / Android builds put these files inside the app (codemagic.yaml looks for this line). */
const DIGITS="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Bodoni+Moda:wght@800&family=Cinzel:wght@900&family=Gloock&family=Limelight&family=Yeseva+One&display=swap&text=0123456789";
let sheet=null;
const letters=()=>sheet||(sheet=fetch(DIGITS).then(r=>{if(!r.ok)throw new Error("digits "+r.status);return r.text()}).then(c=>{const s=document.createElement("style");s.textContent=c.replace(/font-family:\s*'/g,"font-family:'LV ").replace(/}/g,"unicode-range:U+30-39}");document.head.appendChild(s)})
  .catch(()=>{setTimeout(()=>{sheet=null},20000)}));   // no internet: the phone's own letters meanwhile, asked again later
const fonts=()=>letters().then(()=>Promise.all(Object.keys(FT).map(k=>document.fonts.load(fnt(k,40),"0123456789")))).catch(()=>{});
/* the shows start here. main colour | light colour | letterform | what the number is made of | how the lights come | how it moves | how it leaves */
const FROM=25,D=Array(FROM-1).fill(null).concat(`ffd060 fff4c8 B neon 14 turn 0|58e0a0 e0ffe8 C neon 10 sway 3|6cb8ff e8f6ff F soft 2 float 1|ff88b0 ffe4ee E neon 14 wave 5|ffa050 ffe8c0 B soft 1 rock 2
a890ff ece4ff C soft 0 sway 0|40d8e0 e0ffff I gel 3 turn 1|f06878 ffd8d0 I soft 7 float 5|98d850 f0ffd0 E gel 9 roll 4|e0b8ff ffffff F neon 12 coin 2
ffc040 fff2c0 B cut 14 turn 0|4890ff d8f0ff C gel 6 beat 3|ff6fa0 ffd8e8 F soft 2 wave 5|30d0a0 d8fff0 H cut 10 float 1|ff8040 ffe0a0 E gel 0 flame 4
ff80a0 80d8ff B soft 14 wave 5|b070ff f0d8ff F cut 8 turn 2|38c0f0 e8fcff F pave 3 float 0|ff5070 ffd0c0 C gem 4 sway 5|ff6a20 ffe070 E gel 13 flame 0
50d870 e8ffc0 I cut 7 swing 4|f0b030 fff6d0 B pave 1 coin 2|5878ff d8e4ff H gem 5 roll 4|ff70c8 ffe8f8 F bead 12 beat 4|20c8b8 e0fff0 C gem 9 wave 1
ffc848 fff8d8 B pave 11 turn 4|ff6058 ffe0c8 E gem 3 sway 3|48a8ff ffffff F pave 4 turn 5|c080ff ffe8ff C bead 6 coin 2|68d850 f8ffc8 H gem 0 float 0
ff9838 fff0c0 I cut 2 drive 3|30d0e0 f0ffff B gem 8 roll 1|ff60a8 ffe0f0 E bead 7 wave 5|6070ff e0e8ff B pave 5 turn 4|f8c030 fffbe0 C gem 13 beat 4
c8d8ff ffffff F pave 12 turn 5|ff4860 ffd8d8 B frame 9 coin 2|30c880 e0ffe8 E bead 1 sway 1|50b0ff f0f8ff C frame 10 duo 3|ffb030 fff4c8 H gem 6 roll 4
f0dcd8 ffffff B bead 3 turn 0|b088ff f4ecff E frame 5 float 4|ff80b0 fff0f4 F pave 11 duo 5|40d0c8 f0fff8 C frame 4 coin 2|ffa848 fff4d8 I frame 8 turn 1
a8dcff ffffff F gem 1 turn 4|ff3858 ffd0d8 E frame 12 sway 2|20c070 d8ffe8 B gem 6 coin 5|3c70ff d8e8ff H frame 4 roll 4|a858f0 f4dcff C set 9 turn 0
ff80a0 80d8ff E gem 5 wave 4|ffb828 fff8d0 F set 13 duo 3|28c8e8 e8ffff B set 7 float 5|ff58b0 ffe4f4 I frame 8 turn 2|ff7030 ffe8b8 E set 3 beat 4
e82048 ffe0b0 F set 2 turn 0|2868ff ffe8b8 E set 6 coin 4|10b868 fff0c0 B set 12 sway 5|9848f0 ffe4c0 C set 4 duo 2|18b8d8 fff0d0 H set 11 turn 1
ff5090 fff0d8 B set 1 turn 4|ff8820 fff4c8 E set 5 roll 4|a8c8ff ffffff F set 8 turn 5|ff3040 fff0c0 C set 7 beat 0|4060ff ffffff B set 12 coin 4
ff2848 ffe0a0 F set 5 Ry 4|3878ff ffe8a8 E set 4 Rp 5|10c070 fff0b0 B set 7 Rz 0|a850ff ffe8c8 F set 0 Rd 1|ff5898 ffe8d8 E set 12 Rb 4
b0d8ff ffffff B set 1 R2 4|ff8a10 fff0a0 F set 13 Rp 4|28b8f0 f0fcff B set 9 Rw 0|8868ff ffd8f8 F set 6 Rf 2|ff70a0 ffe49c E set 8 Rd 4|ffc030 fff4c8 B set 5 R2 4`.split(/[|\n]/).map(r=>{const[a,b,f,m,ar,mo,ex]=r.split(' ');return{c1:'#'+a,c2:'#'+b,f,m,mo,ar:+ar,ex:+ex}}));
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255),mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(a,o=1)=>`rgba(${a.map(v=>Math.round(v*255)).join()},${o})`;
const look=L=>D[Math.min(100,Math.max(FROM,L))-1],deep=(c,t)=>css(mixc(hx(c),[.16,.06,.14],t));
/* the mark */
function html(L){const d=look(L);letters();return`<span class="lvn" role="img" aria-label="Lv ${L}" style="--f:'LV ${FT[d.f][0]}';--w:${FT[d.f][1]};--gl:${(Math.max(0,L-40)/10).toFixed(1)}px;--c1:${d.c1};--c2:${d.c2};--d1:${deep(d.c1,.62)};--d2:${deep(d.c1,.34)}"><data value="${L}">${L}</data></span>`}
/* the colours of the banner behind a gift: light, middle, dark */
const pal=L=>{const d=look(L);return{a:d.c2,b:deep(d.c1,.52),c:deep(d.c1,.80)}};
const st=document.createElement("style");st.textContent=`
.lvn{display:inline-block;direction:ltr;unicode-bidi:isolate;vertical-align:middle;white-space:nowrap;line-height:1}
.lvn>data{display:block;padding:0 .08em;font:var(--w,400) var(--z,20px)/1.3 var(--f),Georgia,serif;letter-spacing:0;text-shadow:none;background:linear-gradient(105deg,var(--c1) 0 20%,var(--c2) 40%,var(--sh,#fff) 50%,var(--c2) 60%,var(--c1) 80% 100%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lvnShine 4.5s linear infinite;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45)) drop-shadow(0 0 var(--gl,0px) var(--c1))}
@keyframes lvnShine{from{background-position:130% 0}to{background-position:-30% 0}}
.lv-big .lvn{--z:52px}.pf2-lv .lvn{--z:23px}.smsg .lvn{--z:15px}.strip .lvn{--z:23px}.strip .lvn>data{--c1:var(--c2)}
.tg.ll-lv.num{background:rgba(0,0,0,.42);padding-block:0}.ll-lv .lvn{--z:13px}
.smsg .lvn>data{animation:none;background-position:52% 0}
${/* on a light page: deeper colours, no glow (not where the page behind it is always dark: lives, sheets, videos, calls, banners) */
["html[data-theme=light] ","@media (prefers-color-scheme:light){html:not([data-theme]) "].map((q,i)=>q+".lvn:not(:is(#screen-room,#sheet,#post-viewer,.reel,.strip,[id^=rc-]) *)>data{--c1:var(--d1);--c2:var(--d2);--sh:var(--d2);filter:none}"+(i?"}":"")).join("\n")}
@media (prefers-reduced-motion:reduce){.lvn>data{animation:none;background-position:52% 0}}`;document.head.appendChild(st);
return{FROM,D,fnt,fonts,hx,mixc,css,html,pal};
})();
