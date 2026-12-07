/* =====================================================================
   San Rafael GPS · VIAJE (alpha 5)
   Lo que ayuda durante la estadía:
   - "Hoy en San Rafael": clima de 3 días (Open-Meteo) y estado de rutas (SRG.RUTAS en data.js)
   - Recorridos armados de 1, 2 y 3 días (SRG.RECORRIDOS en data.js)
   - Leer en voz alta (botón "Escuchar") y alto contraste
   - Instalar la web en el teléfono (PWA) y funcionar sin señal (sw.js)
   ===================================================================== */
(() => {
const A = SRG.api, C = SRG.CONFIG, {$, $$, esc, fmt, S, toast, t, LS} = A;
const es = () => S.lang == "es";

/* ---------- clima ---------- */
const WMO = c => c==0?["sol","☀️"]:c<=2?["algo","⛅"]:c==3?["nub","☁️"]:c<=48?["niebla","🌫️"]:c<=57?["llovizna","🌦️"]:c<=67||(c>=80&&c<=82)?["lluvia","🌧️"]:c<=77||c==85||c==86?["nieve","🌨️"]:["tormenta","⛈️"];
let clima = LS.get("clima", null), pidiendo = false;
async function cargarClima(){
  if(pidiendo || (clima && Date.now()-clima.t < 60*60*1000)) return;
  pidiendo = true;
  try{const r = await fetch(C.CLIMA_URL);if(!r.ok) throw 0;const d = await r.json();if(!d.daily) throw 0;clima = {t:Date.now(), d};LS.set("clima", clima)}
  catch(e){ if(!clima) clima = {error:1} }
  pidiendo = false; renderClima()}
function nombreDia(f,i){if(i==0)return t("hoy");if(i==1)return t("manana");const[y,m,d]=f.split("-").map(Number);return t("dias")[new Date(y,m-1,d).getDay()]}
function renderClima(){const box=$("#clima");if(!box)return;
  if(!clima||clima.error||!clima.d){box.hidden=true;return}
  box.hidden=false;
  const d=clima.d.daily,cur=clima.d.current,dias=d.time.slice(0,3);
  const ahoraW=cur?WMO(cur.weather_code):WMO(d.weather_code[0]);
  const max=d.temperature_2m_max[0],min=d.temperature_2m_min[0],ll=d.precipitation_probability_max[0];
  const aviso=max>=34?t("calor"):ll>=60?t("lluviaA"):min<=3?t("frio"):"";
  box.innerHTML=`<div class="clima-ya"><span class="clima-ico" aria-hidden="true">${ahoraW[1]}</span><span><b>${Math.round(cur?cur.temperature_2m:max)}°</b><small>${t("wmo")[ahoraW[0]]}</small></span></div>
   <ul class="clima-dias">${dias.map((f,i)=>{const w=WMO(d.weather_code[i]);return`<li><b>${esc(nombreDia(f,i))}</b><span class="clima-ico" aria-hidden="true">${w[1]}</span><span class="tmp"><b>${Math.round(d.temperature_2m_max[i])}°</b> ${Math.round(d.temperature_2m_min[i])}°</span></li>`}).join("")}</ul>
   ${aviso?`<p class="hoy-aviso">${esc(aviso)}</p>`:""}`}

/* ---------- rutas ---------- */
function renderRutas(){const box=$("#rutas");if(!box)return;const R=SRG.RUTAS||{lista:[]};const fecha=R.fecha?A.fechaTxt(R.fecha):"";
  const ico='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 4 21M16 3l4 18M12 5v2M12 11v2M12 17v2"/></svg>';
  if(!R.fecha){box.innerHTML=`<div class="rutas-corto"><span class="ic">${ico}</span><p>${esc(t("rutasCorto"))}</p></div>${C.RUTAS_OFICIAL?`<a class="btn ancho" href="${esc(C.RUTAS_OFICIAL)}" target="_blank" rel="noopener">${t("rutasOf")} ↗</a>`:""}`;return}
  box.innerHTML=`<h3>${t("rutasT")}</h3>
   <ul class="rutas">${R.lista.map(r=>`<li class="r-${esc(r.estado)}"><i aria-hidden="true"></i><span><b>${esc(r.ruta)}</b> ${esc(r.tramo[S.lang]||r.tramo.es)}</span><em>${esc(t("estR")[r.estado]||r.estado)}</em></li>`).join("")}</ul>
   <p class="hoy-nota">${esc(t("rutasAct")(fecha))}</p>
   ${C.RUTAS_OFICIAL?`<a class="btn ancho" href="${esc(C.RUTAS_OFICIAL)}" target="_blank" rel="noopener">${t("rutasOf")} ↗</a>`:""}`}

/* ---------- recorridos ---------- */
const REC_ARTE = ["plaza","lago","canon"], REC_FOTO = ["plaza","lago","canon"];
function renderRecorridos(){const box=$("#cRec");if(!box)return;const D=SRG.RECORRIDOS||[];
  box.innerHTML=D.map((_,i)=>{const n=i+1,par=D.slice(0,n).reduce((a,d)=>a+d.paradas.length,0);
    return`<button class="rec" data-rec="${n}"><span class="rec-arte">${SRG.arte({id:"rec-"+n,arte:REC_ARTE[i]||"vinedo",rubro:"gratis"},{momento:["dia","tarde","atardecer"][i]||"dia"})}${SRG.fotoUrl?`<img class="foto" src="${esc(SRG.fotoUrl(REC_FOTO[i]||"vinedo"))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}<b class="rec-n">${n}</b></span>
     <span class="rec-txt"><b>${esc(t("recN")(n))}</b><small>${D.slice(0,n).map(d=>esc(d.titulo[S.lang])).join(" + ")}</small><span class="rec-pie">${t("recParadas")(par)} · ${t("recVer")} ›</span></span></button>`}).join("")}
function abrirRec(n){const D=(SRG.RECORRIDOS||[]).slice(0,n);const R=SRG.RUBROS;
  const texto=[t("recN")(n)+"."];
  const html=D.map((d,i)=>{texto.push(t("diaN")(i+1)+": "+d.titulo[S.lang]+".");if(d.aviso)texto.push(d.aviso[S.lang]);
    return`<section class="rec-dia"><h3><span>${t("diaN")(i+1)}</span>${esc(d.titulo[S.lang])}</h3>${d.aviso?`<p class="hoy-aviso">${esc(d.aviso[S.lang])}</p>`:""}
    <ol class="rec-paradas">${d.paradas.map(p=>{texto.push(p.hora[S.lang]+": "+p.txt[S.lang]);const g=p.g&&SRG.GRATIS.find(x=>x.id==p.g);
      const btn=g?`<button class="btn" data-rec-g="${esc(g.id)}">${esc(g.nombre)} ›</button>`:p.r&&R[p.r]?`<button class="btn" data-rec-r="${esc(p.r)}">${esc(t("recOpc")(R[p.r][S.lang]))} ›</button>`:"";
      return`<li><b class="rec-hora">${esc(p.hora[S.lang])}</b><p>${esc(p.txt[S.lang])}</p>${btn}</li>`}).join("")}</ol></section>`}).join("");
  A.abrirHoja(`<div class="f-cuerpo hoja-rec"><div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button></div>
    <h2>${esc(t("recN")(n))}</h2><p class="f-sub">${esc(t("recNota"))}</p>
    <button class="btn escuchar" id="recEscuchar" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>${t("escuchar")}</span></button>
    ${html}<button class="btn pri ancho grande" data-cerrar>${t("listo")}</button></div>`);
  $("#recEscuchar").onclick=e=>voz.alternar(texto.join(" "),e.currentTarget)}
document.addEventListener("click",e=>{
  const r=e.target.closest("[data-rec]");if(r){abrirRec(+r.dataset.rec);return}
  const g=e.target.closest("[data-rec-g]");if(g){const id=g.dataset.recG;A.cerrarHoja();setTimeout(()=>A.abrirG(id),60);return}
  const rr=e.target.closest("[data-rec-r]");if(rr){const id=rr.dataset.recR;A.cerrarHoja();S.q="";$("#q").value="";S.abierto=false;setTimeout(()=>A.irLista(id),60)}});

/* ---------- leer en voz alta ---------- */
const voz = {btn:null,
  parar(){try{speechSynthesis.cancel()}catch(e){}if(this.btn){this.btn.setAttribute("aria-pressed","false");this.btn.querySelector("span").textContent=t("escuchar")}this.btn=null},
  alternar(texto,btn){if(!("speechSynthesis" in window)){toast(t("noVoz"));return}
    if(this.btn===btn){this.parar();return}this.parar();
    const u=new SpeechSynthesisUtterance(texto.replace(/[★✓]/g,""));u.lang=es()?"es-AR":"en-US";u.rate=.92;
    const vs=speechSynthesis.getVoices(),pref=es()?["es-AR","es-419","es-US","es-MX","es"]:["en-US","en-GB","en"];
    for(const p of pref){const v=vs.find(v=>v.lang&&v.lang.replace("_","-").startsWith(p));if(v){u.voice=v;break}}
    u.onend=u.onerror=()=>{if(this.btn===btn)this.parar()};
    this.btn=btn;btn.setAttribute("aria-pressed","true");btn.querySelector("span").textContent=t("detener");speechSynthesis.speak(u)}};
SRG.voz = voz;
if("speechSynthesis" in window){try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}}

/* ---------- contraste y "Para ver mejor" ---------- */
function contraste(v){document.documentElement.dataset.contraste=v?"alto":"";const b=$("#bContraste");if(b)b.setAttribute("aria-pressed",!!v)}
contraste(LS.get("contraste",false));
function ponerContraste(v){LS.set("contraste",v);contraste(v);toast(t(v?"contrasteOn":"contrasteOff"))}
$("#bContraste").onclick=()=>ponerContraste(!LS.get("contraste",false));
function verMejor(){const fila=(id,txt,on)=>`<button class="tog grande-tog" id="${id}" aria-pressed="${on}"><span class="caja-tog" aria-hidden="true"></span><span>${esc(txt)}</span></button>`;
  A.abrirHoja(`<div class="f-cuerpo hoja-ayuda"><div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button></div>
   <h2>${t("verMejorT")}</h2><div class="ver-mejor">${fila("vmLetra",t("letraGr"),!!LS.get("letra",false))}${fila("vmContr",t("masContr"),!!LS.get("contraste",false))}</div>
   <button class="btn pri ancho grande" data-cerrar>${t("listo")}</button></div>`);
  $("#vmLetra").onclick=e=>{$("#bLetra").click();e.currentTarget.setAttribute("aria-pressed",!!LS.get("letra",false))};
  $("#vmContr").onclick=e=>{ponerContraste(!LS.get("contraste",false));e.currentTarget.setAttribute("aria-pressed",!!LS.get("contraste",false))}}
$("#bVerMejor").onclick=verMejor;
/* también desde la ayuda "¿Cómo se usa?" */
$("#bAyuda").addEventListener("click",()=>setTimeout(()=>{const h=$("#fichaHoja .hoja-ayuda");if(h&&!h.querySelector(".ir-ver-mejor")){const b=document.createElement("button");b.className="btn ancho ir-ver-mejor";b.textContent=t("verMejor");b.onclick=()=>{A.cerrarHoja();setTimeout(verMejor,60)};h.insertBefore(b,h.lastElementChild)}},0));

/* ---------- instalar en el teléfono ---------- */
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform=="MacIntel" && navigator.maxTouchPoints>1);
const movil = esIOS || /android|mobile/i.test(navigator.userAgent);
let promptInst = null;
addEventListener("beforeinstallprompt", e => {e.preventDefault();promptInst=e;mostrarInstalar()});
addEventListener("appinstalled", () => {promptInst=null;toast(t("instalarOk"));mostrarInstalar()});
function mostrarInstalar(){const b=$("#bInstalar");if(b)b.hidden=standalone()||!(promptInst||movil)}
function pasos(tit,lista){A.abrirHoja(`<div class="f-cuerpo hoja-ayuda"><div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button></div><h2>${esc(tit)}</h2><ol>${lista.map((x,i)=>`<li><b class="n">${i+1}</b><span>${esc(x)}</span></li>`).join("")}</ol><button class="btn pri ancho grande" data-cerrar>${t("listo")}</button></div>`)}
$("#bInstalarIr").onclick=async()=>{
  if(promptInst){promptInst.prompt();try{await promptInst.userChoice}catch(e){}promptInst=null;mostrarInstalar();return}
  if(esIOS)pasos(t("instalarIosT"),t("instalarIos"));else pasos(t("instalarOtroT"),t("instalarOtro"))};
if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){
  /* si llega una versión nueva de la web, recargar una vez sola para mostrarla */
  const habia=!!navigator.serviceWorker.controller;let recargada=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(habia&&!recargada){recargada=true;location.reload()}});
  addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{}))}

/* ---------- render ---------- */
function render(){renderClima();renderRutas();renderRecorridos();mostrarInstalar();contraste(LS.get("contraste",false))}
SRG.viaje = {render};
render();cargarClima();
setInterval(()=>{if(!document.hidden)cargarClima()},30*60*1000);
})();
