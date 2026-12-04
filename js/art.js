/* =====================================================================
   San Rafael GPS · ILUSTRACIONES
   Portadas dibujadas en SVG para los locales que todavía no subieron foto.
   Cada local tiene su variante (hora del día, colores) según su id.
   ===================================================================== */
window.SRG = window.SRG || {};
(() => {
const W = 400, H = 260;
function rnd(seed){let x=0;for(const c of String(seed))x=(x*31+c.charCodeAt(0))>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
const CIELOS = {
  dia:{s:["#5BB8EA","#BFE6FA"],sol:"#FFE7A0",luz:.9},
  tarde:{s:["#F4A259","#FBE0B0"],sol:"#FFF3CF",luz:.8},
  atardecer:{s:["#2F3E78","#D9654B","#F6B26B"],sol:"#FFD98A",luz:.6},
  noche:{s:["#0C1430","#24345F"],sol:"#F3EFD8",luz:.35}
};
function g(id,stops,vertical=true){return`<linearGradient id="${id}" x1="0" y1="0" x2="${vertical?0:1}" y2="${vertical?1:0}">${stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>`}
function sierra(r,y,amp,n,col,op=1){let d=`M0 ${H} L0 ${y}`;for(let i=0;i<=n;i++){const x=i*W/n,py=y-amp*(.35+r()*.65)*(i%2?1:.45);d+=` L${x.toFixed(1)} ${py.toFixed(1)}`}return`<path d="${d} L${W} ${H}Z" fill="${col}" opacity="${op}"/>`}
function nieve(r,y,amp,n){let o="";for(let i=1;i<n;i+=2){const x=i*W/n,py=y-amp*(.7+r()*.3);o+=`<path d="M${x-12} ${py+14} L${x} ${py} L${x+12} ${py+14} L${x+5} ${py+11} L${x} ${py+16} L${x-5} ${py+11}Z" fill="#fff" opacity=".85"/>`}return o}
function cielo(id,r,momento){const c=CIELOS[momento];const sx=60+r()*280,sy=momento=="atardecer"?150:40+r()*40;
  let o=`<rect width="${W}" height="${H}" fill="url(#${id}s)"/>`;
  if(momento=="noche"){for(let i=0;i<40;i++)o+=`<circle cx="${(r()*W).toFixed(0)}" cy="${(r()*120).toFixed(0)}" r="${(r()*1.3+.3).toFixed(1)}" fill="#fff" opacity="${(r()*.7+.3).toFixed(2)}"/>`;o+=`<circle cx="${sx}" cy="${sy}" r="16" fill="${c.sol}"/><circle cx="${sx+7}" cy="${sy-4}" r="14" fill="${CIELOS.noche.s[0]}"/>`}
  else o+=`<circle cx="${sx}" cy="${sy}" r="46" fill="${c.sol}" opacity=".25"/><circle cx="${sx}" cy="${sy}" r="24" fill="${c.sol}"/>`;
  return o}
function alamos(r,x0,x1,y,n,col){let o="";for(let i=0;i<n;i++){const x=x0+(x1-x0)*i/(n-1||1)+r()*6,h=40+r()*30;o+=`<rect x="${x-1}" y="${y-8}" width="2" height="10" fill="#5A3B22"/><ellipse cx="${x}" cy="${y-8-h/2}" rx="${5+r()*2}" ry="${h/2}" fill="${col}"/>`}return o}
function momentoDe(r,permitidos=["dia","tarde","atardecer","noche"]){return permitidos[Math.floor(r()*permitidos.length)]}
function oscurecer(hex,f){const n=parseInt(hex.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*f));return"#"+c.map(v=>v.toString(16).padStart(2,"0")).join("")}

const ESCENAS = {
  canon(id,r,m,extra){const L=CIELOS[m].luz;let o=cielo(id,r,m);
    o+=sierra(r,120,50,9,oscurecer("#8FA6CC",L+.1))+nieve(r,120,50,9);
    o+=`<path d="M0 ${H} L0 92 L40 98 L62 120 L95 126 L120 150 L150 170 L170 ${H}Z" fill="${oscurecer("#D0532F",L+.15)}"/>`;
    o+=`<path d="M0 ${H} L0 140 L50 150 L80 175 L120 200 L140 ${H}Z" fill="${oscurecer("#A93A22",L+.15)}"/>`;
    o+=`<path d="M${W} ${H} L${W} 88 L360 96 L335 118 L300 130 L270 158 L245 176 L235 ${H}Z" fill="${oscurecer("#E0784A",L+.15)}"/>`;
    o+=`<path d="M${W} ${H} L${W} 150 L350 160 L310 190 L280 ${H}Z" fill="${oscurecer("#B4452A",L+.15)}"/>`;
    for(let i=0;i<5;i++)o+=`<path d="M0 ${110+i*22} L${60+i*20} ${120+i*24}" stroke="#000" stroke-opacity=".08" stroke-width="2"/><path d="M${W} ${108+i*22} L${W-70-i*18} ${118+i*24}" stroke="#000" stroke-opacity=".08" stroke-width="2"/>`;
    o+=`<path d="M200 150 C 185 175, 225 195, 190 215 S 160 245, 200 ${H} L 250 ${H} C 225 240, 250 225, 235 210 S 205 175, 208 150Z" fill="url(#${id}r)"/>`;
    o+=`<path class="brillo" d="M196 175 q 12 8 2 18 M206 222 q -14 10 2 22" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if(extra=="balsa")o+=`<g transform="translate(212 228) rotate(-12)"><ellipse rx="24" ry="9" fill="#F28C28"/><ellipse rx="17" ry="5" fill="#C96A12"/>${[-12,-4,4,12].map(x=>`<circle cx="${x}" cy="-6" r="3.5" fill="${["#FFD23F","#E63946","#3A86FF","#FFD23F"][(x+12)/8]}"/>`).join("")}</g>`;
    return o},
  lago(id,r,m){const L=CIELOS[m].luz;let o=cielo(id,r,m);o+=sierra(r,125,60,8,oscurecer("#7E93BE",L+.1))+nieve(r,125,60,8)+sierra(r,150,30,12,oscurecer("#B9764F",L+.15));
    o+=`<rect y="150" width="${W}" height="${H-150}" fill="url(#${id}r)"/>`;for(let i=0;i<9;i++)o+=`<rect class="brillo" x="${r()*W}" y="${158+i*10}" width="${30+r()*50}" height="2" rx="1" fill="#fff" opacity=".35"/>`;
    o+=`<path d="M0 ${H} L0 230 Q 90 215 160 235 T 260 ${H}Z" fill="${oscurecer("#C9A26B",L+.2)}"/>`;return o},
  vinedo(id,r,m){const L=CIELOS[m].luz;let o=cielo(id,r,m);o+=sierra(r,118,55,8,oscurecer("#8AA0C8",L+.1))+nieve(r,118,55,8);o+=alamos(r,10,390,132,14,oscurecer("#3E6B2E",L+.2));
    o+=`<rect y="130" width="${W}" height="${H-130}" fill="${oscurecer("#9CBF5A",L+.15)}"/>`;
    for(let i=-9;i<=9;i++)o+=`<path d="M200 130 L${200+i*55} ${H}" stroke="${oscurecer("#3F6E25",L+.15)}" stroke-width="${6+Math.abs(i)}" stroke-linecap="round" opacity=".9"/>`;
    for(let i=0;i<26;i++){const t=r(),k=Math.floor(r()*18)-9,x=200+k*55*t+3,y=130+(H-130)*t;o+=`<circle cx="${x}" cy="${y}" r="${1.5+t*3.5}" fill="#5B1E4F"/>`}
    o+=`<g transform="translate(${250+r()*80} 112)"><rect width="46" height="22" fill="#F1E3CB"/><path d="M-4 0 L23 -12 L50 0Z" fill="#A7472C"/><rect x="18" y="8" width="10" height="14" fill="#6B3A1F"/></g>`;return o},
  barricas(id,r){let o=`<rect width="${W}" height="${H}" fill="url(#${id}c)"/>`;
    for(let i=0;i<4;i++)o+=`<path d="M${i*110-10} ${H} L${i*110-10} 90 Q ${i*110+45} 20 ${i*110+100} 90 L${i*110+100} ${H}" fill="none" stroke="#2A140B" stroke-width="10" opacity=".5"/>`;
    for(let f=0;f<2;f++)for(let i=0;i<6;i++){const x=20+i*66+(f?33:0),y=H-38-f*52;o+=`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="30" ry="26" fill="#8A4B24"/><ellipse cx="0" cy="0" rx="22" ry="19" fill="#A5602F"/><ellipse cx="0" cy="0" rx="22" ry="19" fill="none" stroke="#3B2314" stroke-width="3"/><circle r="3" fill="#3B2314"/></g>`}
    o+=`<circle cx="200" cy="40" r="70" fill="#FFC56B" opacity=".18"/><rect x="198" y="0" width="4" height="30" fill="#2A140B"/><circle cx="200" cy="34" r="7" fill="#FFD98A"/>`;return o},
  espumante(id,r){let o=`<rect width="${W}" height="${H}" fill="url(#${id}c)"/>`;for(let i=0;i<34;i++)o+=`<circle class="burbuja" style="animation-delay:-${(r()*4).toFixed(2)}s" cx="${(r()*W).toFixed(0)}" cy="${(r()*H).toFixed(0)}" r="${(r()*3+1).toFixed(1)}" fill="#FFE9A8" opacity=".6"/>`;
    o+=`<g transform="translate(150 40)"><rect x="-16" y="60" width="32" height="150" rx="10" fill="#18402C"/><rect x="-7" y="10" width="14" height="60" fill="#18402C"/><rect x="-8" y="0" width="16" height="22" fill="#D8B45A"/><rect x="-16" y="110" width="32" height="40" fill="#F4E7C5"/></g>`;
    for(const x of[240,290])o+=`<g transform="translate(${x} 90)"><path d="M-12 0 L12 0 L8 70 L-8 70Z" fill="#FFF3C9" opacity=".55"/><path d="M-10 18 L10 18 L8 70 L-8 70Z" fill="#F5D27A" opacity=".9"/><rect x="-1.5" y="70" width="3" height="50" fill="#fff" opacity=".7"/><ellipse cy="122" rx="14" ry="3" fill="#fff" opacity=".7"/></g>`;return o},
  mesa(id,r,fondo){let o=`<rect width="${W}" height="${H}" fill="${fondo}"/>`;for(let i=0;i<7;i++)o+=`<rect y="${i*40}" width="${W}" height="2" fill="#000" opacity=".09"/>`;return o},
  asado(id,r){let o=ESCENAS.mesa(id,r,"#6E4226");o+=`<rect x="70" y="40" width="250" height="170" rx="14" fill="#2B2522"/>`;for(let i=0;i<12;i++)o+=`<rect x="${82+i*20}" y="46" width="4" height="158" fill="#55504C"/>`;
    o+=`<rect x="70" y="40" width="250" height="170" rx="14" fill="url(#${id}f)" opacity=".5"/>`;
    for(const[x,y,w,hh]of[[100,70,90,52],[205,64,80,60],[110,140,70,44]]){o+=`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="18" fill="#7B3A1E"/><rect x="${x+6}" y="${y+5}" width="${w-12}" height="${hh-10}" rx="14" fill="#9C4B26"/>`;for(let k=1;k<4;k++)o+=`<path d="M${x+k*w/4-6} ${y+6} L${x+k*w/4+8} ${y+hh-6}" stroke="#3A1A0B" stroke-width="4" stroke-linecap="round"/>`}
    for(let i=0;i<3;i++)o+=`<rect x="${195+i*12}" y="${140+i*4}" width="90" height="16" rx="8" fill="#8E2C1E" transform="rotate(${-4+i*3} 240 150)"/>`;
    o+=`<circle cx="355" cy="70" r="26" fill="#F5EFE6" opacity=".9"/><circle cx="355" cy="70" r="18" fill="#5E0F24"/><circle cx="350" cy="64" r="5" fill="#fff" opacity=".35"/>`;return o},
  cafe(id,r){let o=ESCENAS.mesa(id,r,"#C89B6D");o+=`<circle cx="160" cy="130" r="78" fill="#F7F3EE"/><circle cx="160" cy="130" r="52" fill="#E9E2D9"/><circle cx="160" cy="130" r="42" fill="#fff"/><circle cx="160" cy="130" r="34" fill="#8A5A36"/><path d="M160 116 c-8 -10 -22 2 -12 12 l12 12 l12 -12 c10 -10 -4 -22 -12 -12Z" fill="#F4E4CF"/><rect x="200" y="122" width="26" height="12" rx="6" fill="#fff"/>`;
    o+=`<g transform="translate(300 150) rotate(-20)"><path d="M-55 0 Q -30 -48 0 -50 Q 30 -48 55 0 Q 30 -16 0 -18 Q -30 -16 -55 0Z" fill="#E2A04A"/>${[-30,-10,10,30].map(x=>`<path d="M${x} -44 Q ${x+6} -26 ${x} -14" stroke="#B66F22" stroke-width="3" fill="none"/>`).join("")}</g><circle cx="320" cy="60" r="14" fill="#7A1F2B"/><circle cx="345" cy="50" r="10" fill="#7A1F2B"/>`;return o},
  pizza(id,r){let o=ESCENAS.mesa(id,r,"#3C2A22");o+=`<circle cx="200" cy="130" r="112" fill="#C4874A"/><circle cx="200" cy="130" r="98" fill="#D8472B"/><circle cx="200" cy="130" r="92" fill="#F3C969"/>`;for(let i=0;i<14;i++){const a=r()*6.28,d=r()*75;o+=`<circle cx="${200+Math.cos(a)*d}" cy="${130+Math.sin(a)*d}" r="${9+r()*3}" fill="#B3321F"/>`}
    for(let i=0;i<6;i++){const a=i*Math.PI/3;o+=`<path d="M200 130 L${200+Math.cos(a)*112} ${130+Math.sin(a)*112}" stroke="#C4874A" stroke-width="3"/>`}for(let i=0;i<6;i++){const a=r()*6.28,d=r()*70;o+=`<ellipse cx="${200+Math.cos(a)*d}" cy="${130+Math.sin(a)*d}" rx="7" ry="4" fill="#3E8E3E" transform="rotate(${r()*180} ${200+Math.cos(a)*d} ${130+Math.sin(a)*d})"/>`}return o},
  helado(id,r){let o=`<rect width="${W}" height="${H}" fill="url(#${id}c)"/>`;const cols=["#F7D6E0","#F2E8CF","#7A1F3D","#E9C46A","#9C6644","#B7E4C7"];
    for(const[x,s]of[[120,1],[200,1.15],[285,.95]]){o+=`<g transform="translate(${x} 70) scale(${s})"><path d="M-30 60 L30 60 L0 170Z" fill="#D9A15B"/>${[0,1,2,3].map(k=>`<path d="M${-26+k*14} 62 L${-6+k*10} 150" stroke="#B57A36" stroke-width="2"/>`).join("")}<circle cx="0" cy="46" r="34" fill="${cols[Math.floor(r()*6)]}"/><circle cx="0" cy="6" r="28" fill="${cols[Math.floor(r()*6)]}"/><circle cx="-10" cy="-2" r="7" fill="#fff" opacity=".4"/></g>`}return o},
  pastas(id,r){let o=ESCENAS.mesa(id,r,"#8B5A3C");o+=`<circle cx="190" cy="130" r="110" fill="#F7F3EE"/><circle cx="190" cy="130" r="84" fill="#EDE5DA"/>`;for(let i=0;i<22;i++)o+=`<path d="M${130+r()*120} ${80+r()*100} q ${r()*60-30} ${r()*60-30} ${r()*70-35} ${r()*20}" stroke="#F2CF6B" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    o+=`<circle cx="195" cy="128" r="30" fill="#C1361F" opacity=".9"/><circle cx="185" cy="120" r="6" fill="#E9573F"/><ellipse cx="205" cy="115" rx="9" ry="5" fill="#3E8E3E"/><circle cx="340" cy="190" r="30" fill="#5E0F24" stroke="#F5EFE6" stroke-width="8"/>`;return o},
  hotel(id,r,m){const L=CIELOS[m].luz;let o=cielo(id,r,m)+sierra(r,150,45,8,oscurecer("#8FA6CC",L+.1));o+=`<rect x="110" y="40" width="180" height="170" fill="${oscurecer("#F1E3CB",L+.2)}"/><rect x="110" y="40" width="180" height="14" fill="${oscurecer("#B4432A",L+.2)}"/>`;
    for(let f=0;f<5;f++)for(let c=0;c<6;c++){const on=m=="noche"||m=="atardecer"?r()>.35:r()>.85;o+=`<rect x="${122+c*28}" y="${64+f*26}" width="18" height="16" rx="2" fill="${on?"#FFD98A":oscurecer("#5E7AA8",L+.2)}"/>`}
    o+=`<rect y="205" width="${W}" height="${H-205}" fill="${oscurecer("#D8C3A0",L+.2)}"/><rect x="90" y="220" width="220" height="26" rx="6" fill="#2BB3C0"/><rect class="brillo" x="110" y="228" width="60" height="3" rx="1.5" fill="#fff" opacity=".6"/>`+alamos(r,20,80,210,4,oscurecer("#3E6B2E",L+.2))+alamos(r,320,385,210,4,oscurecer("#3E6B2E",L+.2));return o},
  cabana(id,r,m){const L=CIELOS[m].luz;let o=cielo(id,r,m)+sierra(r,120,55,8,oscurecer("#8FA6CC",L+.1))+nieve(r,120,55,8)+sierra(r,160,25,10,oscurecer("#7FA35A",L+.15));
    o+=alamos(r,20,140,180,6,oscurecer("#3E6B2E",L+.2));o+=`<g transform="translate(210 140)"><rect width="110" height="62" fill="${oscurecer("#8A5530",L+.25)}"/>${[0,1,2,3,4].map(i=>`<rect y="${i*12+4}" width="110" height="2" fill="#000" opacity=".15"/>`).join("")}<path d="M-14 4 L55 -42 L124 4Z" fill="${oscurecer("#5A2E1A",L+.25)}"/><rect x="16" y="18" width="22" height="18" fill="${m=="noche"||m=="atardecer"?"#FFD98A":"#9CC3E0"}"/><rect x="66" y="22" width="22" height="40" fill="#3B2314"/></g>`;
    o+=`<path d="M0 ${H} L0 215 C 120 200, 260 230, ${W} 210 L${W} ${H}Z" fill="url(#${id}r)"/>`;return o},
  hostel(id,r,m){const L=CIELOS[m].luz;let o=cielo(id,r,m);const cols=["#E76F51","#F4A261","#2A9D8F","#E9C46A","#8E2450"];for(let i=0;i<4;i++)o+=`<rect x="${20+i*92}" y="${80+r()*30}" width="92" height="200" fill="${oscurecer(cols[i%5],L+.25)}"/>`;
    for(let i=0;i<4;i++)for(let f=0;f<3;f++)o+=`<rect x="${38+i*92}" y="${125+f*32}" width="22" height="20" fill="#FFF3D6" opacity="${m=="noche"?.9:.6}"/><rect x="${70+i*92}" y="${125+f*32}" width="22" height="20" fill="#FFF3D6" opacity="${m=="noche"?.6:.6}"/>`;
    for(const x of[110,250])o+=`<g transform="translate(${x} 225)" stroke="#1F1F1F" stroke-width="3" fill="none"><circle cx="0" cy="0" r="16"/><circle cx="52" cy="0" r="16"/><path d="M0 0 L18 -24 L44 -24 L52 0 M18 -24 L26 0 L44 -24 M14 -30 L24 -30"/></g>`;return o},
  posada(id,r,m){let o=ESCENAS.vinedo(id,r,m);return o},
  cabalgata(id,r,m){const L=CIELOS[m].luz;let o=cielo(id,r,m)+sierra(r,125,60,7,oscurecer("#8FA6CC",L+.1))+nieve(r,125,60,7)+sierra(r,165,30,9,oscurecer("#C9A26B",L+.15));
    o+=`<rect y="185" width="${W}" height="${H-185}" fill="${oscurecer("#D6B47E",L+.2)}"/><path d="M0 240 C 100 200, 220 230, ${W} 195" stroke="${oscurecer("#B98D55",L+.2)}" stroke-width="14" fill="none"/>`;
    for(let i=0;i<8;i++)o+=`<rect x="${10+i*52}" y="200" width="4" height="26" fill="#6B4423"/>`;o+=`<path d="M0 206 L${W} 206 M0 216 L${W} 216" stroke="#6B4423" stroke-width="2"/>`;
    o+=`<g transform="translate(230 170)" fill="#3B2314"><ellipse cx="0" cy="0" rx="26" ry="12"/><path d="M20 -6 L34 -26 L42 -24 L32 -2Z"/><ellipse cx="40" cy="-26" rx="8" ry="5"/><rect x="-20" y="6" width="4" height="22"/><rect x="-10" y="6" width="4" height="22"/><rect x="10" y="6" width="4" height="22"/><rect x="18" y="6" width="4" height="22"/><path d="M-24 -4 Q -38 4 -34 18" stroke="#3B2314" stroke-width="4" fill="none"/><rect x="-6" y="-30" width="10" height="20" rx="4" fill="#B4432A"/><circle cx="-1" cy="-36" r="6"/><rect x="-10" y="-44" width="18" height="4" rx="2"/></g>`;return o},
  tienda(id,r,toldo,interior){let o=`<rect width="${W}" height="${H}" fill="#EFE3D0"/><rect y="200" width="${W}" height="60" fill="#B7A58C"/><rect x="40" y="20" width="320" height="190" fill="#F7EFE3"/>`;
    o+=`<rect x="60" y="70" width="190" height="130" fill="#FFF8EE" stroke="#5A3B22" stroke-width="6"/>${interior}<rect x="270" y="80" width="70" height="120" fill="#5A3B22"/><circle cx="328" cy="140" r="4" fill="#E9C46A"/>`;
    for(let i=0;i<10;i++)o+=`<path d="M${40+i*32} 30 L${72+i*32} 30 L${72+i*32} 58 Q ${56+i*32} 70 ${40+i*32} 58Z" fill="${i%2?"#fff":toldo}"/>`;return o},
  regionales(id,r){const cols=["#B3321F","#E9C46A","#6B8E23","#8E2450","#F4A261"];let s="";for(let f=0;f<2;f++){s+=`<rect x="66" y="${128+f*36}" width="178" height="4" fill="#8A5530"/>`;for(let i=0;i<7;i++)s+=`<rect x="${72+i*24}" y="${104+f*36}" width="18" height="24" rx="3" fill="${cols[Math.floor(r()*5)]}"/><rect x="${72+i*24}" y="${100+f*36}" width="18" height="6" rx="2" fill="#5A3B22"/>`}return ESCENAS.tienda(id,r,"#B4432A",s)},
  farmacia(id,r){return ESCENAS.tienda(id,r,"#2E9B57",`<rect x="130" y="100" width="50" height="70" rx="6" fill="#2E9B57"/><rect x="146" y="110" width="18" height="50" fill="#fff"/><rect x="130" y="126" width="50" height="18" fill="#fff"/>`)},
  vinoteca(id,r){let s="";for(let f=0;f<3;f++){s+=`<rect x="66" y="${116+f*28}" width="178" height="3" fill="#8A5530"/>`;for(let i=0;i<9;i++)s+=`<rect x="${72+i*19}" y="${96+f*28}" width="11" height="20" rx="3" fill="${r()>.4?"#4A0F24":"#1E4D2B"}"/><rect x="${75+i*19}" y="${88+f*28}" width="5" height="9" fill="${r()>.4?"#4A0F24":"#1E4D2B"}"/>`}return ESCENAS.tienda(id,r,"#8E2450",s)},
  kayak(id,r,m){let o=ESCENAS.lago(id,r,m);o+=`<g transform="translate(200 205) rotate(-6)"><ellipse rx="70" ry="10" fill="#F2C14E"/><ellipse rx="16" ry="6" fill="#3B2314"/><path d="M-50 -30 L50 30" stroke="#333" stroke-width="4"/><ellipse cx="-50" cy="-30" rx="10" ry="5" fill="#E76F51" transform="rotate(30 -50 -30)"/><ellipse cx="50" cy="30" rx="10" ry="5" fill="#E76F51" transform="rotate(30 50 30)"/></g>`;return o},
  plaza(id,r,m){const L=CIELOS[m].luz;let o=`<rect width="${W}" height="${H}" fill="${oscurecer("#8DBF5E",L+.2)}"/><path d="M0 130 L${W} 130 M200 0 L200 ${H} M0 0 L${W} ${H} M${W} 0 L0 ${H}" stroke="#EADBC0" stroke-width="22"/><circle cx="200" cy="130" r="40" fill="#EADBC0"/><circle cx="200" cy="130" r="24" fill="#5BB8EA"/><circle class="brillo" cx="200" cy="130" r="10" fill="#fff" opacity=".6"/>`;
    for(let i=0;i<22;i++){const x=r()*W,y=r()*H;if(Math.abs(x-200)<50&&Math.abs(y-130)<50)continue;o+=`<circle cx="${x+4}" cy="${y+5}" r="${14+r()*8}" fill="#000" opacity=".15"/><circle cx="${x}" cy="${y}" r="${14+r()*8}" fill="${oscurecer(r()>.5?"#3E7B2E":"#4F9440",L+.2)}"/>`}return o}
};
ESCENAS.rafting=(id,r,m)=>ESCENAS.canon(id,r,m,"balsa");
const DEF = {comer:"cafe",dormir:"hotel",excursiones:"canon",bodegas:"vinedo",comercios:"regionales",gratis:"lago"};
const EXTERIOR = new Set(["canon","rafting","lago","vinedo","hotel","cabana","hostel","posada","cabalgata","kayak","plaza"]);

const CACHE = new Map();
SRG.arte = function(item, opts={}){
  const k = [item.id,item.arte,item.rubro,opts.salt,opts.momento].join("|");
  if(CACHE.has(k)) return CACHE.get(k);
  const out = dibujar(item, opts); if(CACHE.size>600) CACHE.clear(); CACHE.set(k,out); return out;
};
function dibujar(item, opts){
  const tipo = ESCENAS[item.arte] ? item.arte : DEF[item.rubro] || "canon";
  const r = rnd(item.id + (opts.salt||""));
  const id = "a" + Math.floor(r()*1e9).toString(36) + (opts.salt||"");
  const m = opts.momento || momentoDe(r, tipo=="plaza"?["dia","tarde"]:undefined);
  const c = CIELOS[m];
  const defs = g(id+"s", c.s) + g(id+"r", ["#43C6C0","#0E7C86"]) + g(id+"c", tipo=="helado"?["#FBE3E8","#FDF3E1"]:["#3A1F12","#14090A"]) + `<radialGradient id="${id}f"><stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient>`;
  return `<svg class="arte" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${ESCENAS[tipo](id, r, m)}</svg>`;
};
SRG.arteEsExterior = item => EXTERIOR.has(item.arte || DEF[item.rubro]);
})();
