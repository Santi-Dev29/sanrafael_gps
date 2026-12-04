/* =====================================================================
   San Rafael GPS · CÓMO LLEGAR (navegación dentro de la app)
   Toma la ubicación del turista, pide la ruta al servicio OSRM (auto, a pie o bici),
   la dibuja, sigue al turista paso a paso y recalcula si se desvía.
   Sin ubicación: parte de la zona elegida (o de un punto que toque en el mapa).
   Sin servicio de rutas: muestra la línea recta y una distancia estimada.
   ===================================================================== */
(() => {
const A = SRG.api, C = SRG.CONFIG, {$, $$, esc, fmt, S} = A;
const t = k => SRG.TX[S.lang][k];
const VEL = {car:38, foot:4.6, bike:14}; /* km/h para estimar cuando no hay servicio */
const ICO = {
  car:'<path d="M5 17h14M6 17v2M18 17v2M4 13l2-6h12l2 6v4H4v-4ZM4 13h16"/><circle cx="8" cy="15" r=".5"/><circle cx="16" cy="15" r=".5"/>',
  foot:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6-2-3 1-4 4 3 3 1M8 11l2-3M14 15l2 6"/>',
  bike:'<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l3 8M14 6h3"/>'
};
const ANG = {straight:0,"slight right":45,right:90,"sharp right":135,uturn:180,"sharp left":-135,left:-90,"slight left":-45};
const FLECHA = '<path d="M12 20V5M6 11l6-6 6 6"/>';
let el, mapa, capaRuta, yo, prec, destM, destino, modo = "car", watch = null, pos = null, origenManual = null, ruta = null, pasoAct = 0, seguir = true, ultimoCalc = 0, abort = null, llego = false, mostrarPasos = false;

function km(a,b){return A.km(a,b)}
const kmT = d => d<1 ? fmt(Math.round(d*1000/10)*10)+" m" : fmt(d,d<10?1:0)+" km";
const minT = s => { const m = Math.max(1, Math.round(s/60)); return m<60 ? m+" "+t("min") : Math.floor(m/60)+" h "+(m%60)+" "+t("min") };
function texto(st){const nv=t("nv"),m=st.maneuver||{},mod=nv.mod[m.modifier]||"",nom=st.name?` ${nv.por} ${st.name}`:"";
  switch(m.type){case"depart":return nv.depart+nom;case"arrive":return nv.arrive;
    case"roundabout":case"rotary":case"roundabout turn":return`${nv.rot} ${m.exit||1}${st.name?" ("+st.name+")":""}`;
    case"merge":case"on ramp":case"off ramp":return nv.merge+(st.name?` ${nv.en} ${st.name}`:"");
    case"continue":case"new name":return`${nv.cont} ${m.modifier&&m.modifier!="straight"?mod:nv.der}${nom}`;
    default:return`${nv.turn} ${mod}${st.name?` ${nv.en} ${st.name}`:""}`}}
const flecha = (st,cls="") => `<svg class="${cls}" viewBox="0 0 24 24" style="transform:rotate(${ANG[st?.maneuver?.modifier]??0}deg)">${st?.maneuver?.type=="arrive"?'<path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>':FLECHA}</svg>`;

function armar(){el=$("#nav");el.innerHTML=`<div id="navMapa"></div>
  <div class="nv-top"><button id="nvCerrar" class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("salir")}</span></button>
   <div class="nav-dest"><small>${t("nvHasta")}</small><b id="nvDest"></b></div>
   <button id="nvCentrar" aria-label="${t("centrar")}" title="${t("centrar")}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button></div>
  <div class="modos" role="group">${["car","foot","bike"].map(m=>`<button data-modo="${m}" aria-pressed="${m==modo}"><svg viewBox="0 0 24 24">${ICO[m]}</svg>${t(m=="car"?"auto":m=="foot"?"pie":"bici")}</button>`).join("")}</div>
  <div class="nav-hoja" id="nvHoja"><button class="asa" id="nvAsa" aria-label="${t("verPasos")}"></button><div id="nvCuerpo"></div></div>`;
  mapa=L.map("navMapa",{zoomControl:false,attributionControl:false});A.iniciarTiles(mapa);
  if(!A.tilesOk())$("#navMapa").style.backgroundImage="repeating-linear-gradient(0deg,transparent 0 47px,var(--line) 47px 48px),repeating-linear-gradient(90deg,transparent 0 47px,var(--line) 47px 48px)";
  capaRuta=L.layerGroup().addTo(mapa);
  mapa.on("dragstart",()=>seguir=false);
  mapa.on("click",e=>{if(!pos||origenManual){origenManual=[e.latlng.lat,e.latlng.lng];calcular(true)}});
  $("#nvCerrar").onclick=cerrar;
  $("#nvCentrar").onclick=()=>{seguir=true;const o=origen();if(ruta&&!pos)mapa.fitBounds(L.latLngBounds(ruta.coords).pad(.15),pad());else if(o)mapa.flyTo(o,17,{duration:.6})};
  $("#nvAsa").onclick=()=>{mostrarPasos=!mostrarPasos;pintar()};
  $$("#nav [data-modo]").forEach(b=>b.onclick=()=>{modo=b.dataset.modo;A.LS.set("modoNav",modo);$$("#nav [data-modo]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.modo==modo));calcular(true)});
}
const pad = () => innerWidth>=900 ? {paddingTopLeft:[440,90],paddingBottomRight:[40,40]} : {paddingTopLeft:[20,130],paddingBottomRight:[20,innerHeight*.42]};
function origen(){return pos?[pos.latitude,pos.longitude]:origenManual||S.refP}

async function calcular(forzar){const o=origen();if(!o||!destino)return;const ahora=Date.now();if(!forzar&&ahora-ultimoCalc<15000)return;ultimoCalc=ahora;
  if(abort)abort.abort();abort=new AbortController();const ab=abort;const tm=setTimeout(()=>ab.abort(),9000);
  if(!ruta)$("#nvCuerpo").innerHTML=`<p class="nav-aviso">${t("calculando")}</p>`;
  const url=C.RUTAS_URL.replace("{perfil}",modo).replace("{desde}",`${o[1]},${o[0]}`).replace("{hasta}",`${destino.lng},${destino.lat}`);
  try{const r=await fetch(url,{signal:ab.signal});clearTimeout(tm);if(!r.ok)throw 0;const j=await r.json();const rt=j.routes&&j.routes[0];if(!rt)throw 0;
    const steps=(rt.legs[0]?.steps||[]).filter(s=>s.maneuver);
    ruta={real:true,coords:rt.geometry.coordinates.map(c=>[c[1],c[0]]),dist:rt.distance/1000,dur:rt.duration,steps};
  }catch(e){clearTimeout(tm);if(ab.signal.aborted&&ab!==abort)return;
    const d=km(o,[destino.lat,destino.lng])*(modo=="foot"?1.2:1.35);
    ruta={real:false,coords:[o,[destino.lat,destino.lng]],dist:d,dur:d/VEL[modo]*3600,steps:[]}}
  pasoAct=0;dibujar(forzar);pintar()}

function dibujar(encuadrar){capaRuta.clearLayers();
  const color=getComputedStyle(document.documentElement).getPropertyValue("--pri").trim()||"#0C8C80";
  if(ruta.real){L.polyline(ruta.coords,{color:"#fff",weight:10,opacity:.95,lineCap:"round"}).addTo(capaRuta);L.polyline(ruta.coords,{color,weight:6,opacity:1,lineCap:"round",lineJoin:"round"}).addTo(capaRuta)}
  else L.polyline(ruta.coords,{color,weight:5,dashArray:"2 12",lineCap:"round"}).addTo(capaRuta);
  const o=origen();if(!pos)L.circleMarker(o,{radius:9,color:"#fff",weight:3,fillColor:"#2C7BE5",fillOpacity:1}).addTo(capaRuta);
  if(encuadrar)mapa.fitBounds(L.latLngBounds([...ruta.coords,[destino.lat,destino.lng]]).pad(.12),pad())}

function restante(){if(!ruta)return{dist:0,dur:0};if(!pos||!ruta.real)return{dist:ruta.dist,dur:ruta.dur};
  const p=[pos.latitude,pos.longitude];let mi=0,md=1e9;ruta.coords.forEach((c,i)=>{const d=km(p,c);if(d<md){md=d;mi=i}});
  let d=0;for(let i=mi;i<ruta.coords.length-1;i++)d+=km(ruta.coords[i],ruta.coords[i+1]);return{dist:d,dur:ruta.dur*(d/Math.max(ruta.dist,.001)),fuera:md}}

function pintar(){if(!ruta||!el)return;const r=restante();const eta=new Date(Date.now()+r.dur*1000).toLocaleTimeString(S.lang=="es"?"es-AR":"en-US",{hour:"2-digit",minute:"2-digit"});
  if(llego){$("#nvCuerpo").innerHTML=`<div class="llegaste"><b>${t("llegaste")}</b><p>${esc(t("llegasteS"))}</p></div><div class="nav-acc">${destino.id&&!destino.gratis?`<button class="btn pri" id="nvRes">${t("dejarRes")}</button>`:""}<button class="btn" id="nvFin">OK</button></div>`;
    $("#nvRes")&&($("#nvRes").onclick=()=>{cerrar();setTimeout(()=>{location.hash="local-"+destino.id;setTimeout(()=>$("#fRes")?.scrollIntoView({behavior:"smooth"}),600)},50)});$("#nvFin").onclick=cerrar;return}
  const st=ruta.steps,act=st[pasoAct+1]||st[pasoAct];
  const distPaso=act&&pos?km([pos.latitude,pos.longitude],[act.maneuver.location[1],act.maneuver.location[0]]):act?.distance/1000;
  const avisos=[];if(!pos&&!origenManual&&watch!==null&&nav.sinGps)avisos.push(t("sinUbic").replace("{z}",esc(SRG.REFS[S.ref]?.[S.lang]||"Centro")));else if(!pos&&!origenManual&&nav.sinGps)avisos.push(t("sinUbic").replace("{z}",esc(SRG.REFS[S.ref]?.[S.lang]||"Centro")));
  if(!ruta.real)avisos.push(t("sinRuta"));
  $("#nvCuerpo").innerHTML=`${ruta.real&&act?`<div class="instr"><span class="flecha">${flecha(act)}</span><span><b>${esc(texto(act))}</b><small>${distPaso!=null?kmT(distPaso):""}</small></span></div>`:""}
   <div class="resumen"><span class="t">${minT(r.dur)}</span><span class="d">${kmT(r.dist)}</span><span class="eta">${t("llegadaA")(eta)}</span></div>
   ${avisos.map(a=>`<p class="nav-aviso">${a}</p>`).join("")}
   ${ruta.real&&st.length?`<div class="pasos-nav ${mostrarPasos?"":"cerrado"}">${st.map((s,i)=>`<div class="pn-paso ${i<=pasoAct&&pos?"hecho":""} ${i==pasoAct+1?"act":""}">${flecha(s)}<span>${esc(texto(s))}</span><span>${s.distance?kmT(s.distance/1000):""}</span></div>`).join("")}</div>`:""}
   <div class="nav-acc">${ruta.real&&st.length?`<button class="btn" id="nvPasos">${mostrarPasos?t("ocultarPasos"):t("verPasos")}</button>`:""}<a class="otra" href="https://www.google.com/maps/dir/?api=1&destination=${destino.lat},${destino.lng}" target="_blank" rel="noopener">${t("otraApp")}</a></div>`;
  $("#nvPasos")&&($("#nvPasos").onclick=()=>{mostrarPasos=!mostrarPasos;pintar()})}

function enPosicion(p){pos=p.coords;origenManual=null;nav.sinGps=false;const ll=[pos.latitude,pos.longitude];
  if(!yo){yo=L.marker(ll,{icon:L.divIcon({className:"",html:'<div class="yo-nav"><div></div></div>',iconSize:[28,28],iconAnchor:[14,14]}),zIndexOffset:1000}).addTo(mapa);prec=L.circle(ll,{radius:pos.accuracy||30,color:"#2C7BE5",weight:1,fillOpacity:.1}).addTo(mapa)}
  else{yo.setLatLng(ll);prec.setLatLng(ll).setRadius(pos.accuracy||30)}
  const rot=yo.getElement()?.querySelector(".yo-nav div");if(rot&&pos.heading!=null&&!isNaN(pos.heading))rot.style.transform=`rotate(${pos.heading}deg)`;
  if(!ruta)return calcular(true);
  if(km(ll,[destino.lat,destino.lng])<.04){llego=true;pintar();return}
  if(ruta.real){const st=ruta.steps;for(let i=pasoAct+1;i<st.length;i++){const m=st[i].maneuver.location;if(km(ll,[m[1],m[0]])<.025){pasoAct=i;break}}
    const r=restante();if(r.fuera>.08)calcular(false)}
  if(seguir)mapa.panTo(ll,{animate:true});pintar()}
function sinPosicion(){nav.sinGps=true;if(!ruta)calcular(true);else pintar()}

function nav(d){destino=d;llego=false;ruta=null;pos=null;yo=null;origenManual=null;seguir=true;pasoAct=0;mostrarPasos=false;modo=A.LS.get("modoNav",null)||(km(S.refP,[d.lat,d.lng])<1.5?"foot":"car");nav.sinGps=false;
  if(!window.L){location.href=`https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}`;return}
  if(mapa){try{mapa.remove()}catch(e){}mapa=null}armar();mapa.setView([d.lat,d.lng],14);
  $("#nvDest").textContent=d.nombre;el.classList.add("on");el.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  setTimeout(()=>{if(!mapa)return;mapa.invalidateSize();if(!ruta)mapa.setView([d.lat,d.lng],14);else dibujar(true);destM=L.marker([d.lat,d.lng],{icon:L.divIcon({className:"pinw",html:`<div class="pin act"><i style="--c:var(--sol)">★</i>${esc(d.nombre)}</div>`,iconSize:[200,40],iconAnchor:[100,40]})}).addTo(mapa)},30);
  let pidio=false;
  try{if(navigator.geolocation){watch=navigator.geolocation.watchPosition(enPosicion,()=>{if(!pidio){pidio=true;sinPosicion()}},{enableHighAccuracy:true,maximumAge:4000,timeout:10000});setTimeout(()=>{if(!pos&&!pidio){pidio=true;sinPosicion()}},6000)}else sinPosicion()}catch(e){sinPosicion()}
  history.pushState({nav:1},"",location.hash.split("?")[0]+"");nav.abierta=true}
function cerrar(){if(!el)return;el.classList.remove("on");el.setAttribute("aria-hidden","true");if(!$("#ficha").classList.contains("on"))document.body.style.overflow="";
  if(watch!==null){try{navigator.geolocation.clearWatch(watch)}catch(e){}watch=null}if(abort)abort.abort();
  if(mapa){try{mapa.remove()}catch(e){}mapa=null}el.innerHTML="";el=null;yo=null;if(nav.abierta){nav.abierta=false;if(history.state&&history.state.nav)history.back()}}
addEventListener("popstate",()=>{if(nav.abierta){nav.abierta=false;cerrar()}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&nav.abierta)cerrar()});
SRG.nav = {abrir:nav, cerrar, abierta:()=>!!nav.abierta};
})();
