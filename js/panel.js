/* =====================================================================
   San Rafael GPS · PANEL DE LOCALES (#panel)
   Estadísticas para vender la suscripción, alta y edición de locales,
   códigos QR para reseñas verificadas, moderación y cotización.
   ===================================================================== */
(() => {
const A = SRG.api, {S,$,$$,esc,fmt,toast,hoyStr} = A, RUBROS = SRG.RUBROS, C = SRG.CONFIG;
const DIAS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
let editId = null, mini = null, miniM = null, foto = null, logo = null, filtroLocal = "todos", urlBase = A.LS.get("urlBase", location.href.split("#")[0]);

function clics(){return A.S.clicsDb.length ? A.S.clicsDb : Object.values(A.S.clicsLoc)}
function porLocal(dias){const desde=new Date(Date.now()-dias*864e5).toISOString().slice(0,10),m={};
  for(const c of clics()){if(!c||c.fecha<desde)continue;const x=m[c.local]||(m[c.local]={ficha:0,wa:0,tel:0,ruta:0});for(const k of["ficha","wa","tel","ruta"])x[k]+=+c[k]||0}return m}
function porDia(n,local){const out=[];for(let i=n-1;i>=0;i--){const f=new Date(Date.now()-i*864e5).toISOString().slice(0,10);out.push({f,ficha:0,wa:0,tel:0,ruta:0})}
  const idx=Object.fromEntries(out.map((d,i)=>[d.f,i]));for(const c of clics()){if(!c||(local!="todos"&&c.local!=local))continue;const i=idx[c.fecha];if(i==null)continue;for(const k of["ficha","wa","tel","ruta"])out[i][k]+=+c[k]||0}return out}
function contarAnim(el,to){const d=700,t0=performance.now();const paso=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=fmt(Math.round(to*(1-(1-k)**3)));if(k<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)}

function grafico(){const box=$("#grafico");if(!box)return;const s=box.querySelector("svg"),W=box.clientWidth,H=box.clientHeight,dat=porDia(14,filtroLocal);if(W<80||H<80)return;
  const mx=Math.max(4,...dat.map(d=>d.wa+d.tel+d.ruta+d.ficha));const pl=30,pb=26,bw=(W-pl)/dat.length;const y=v=>H-pb-(H-pb-10)*v/mx;
  const cols={ficha:"#E8DCCB",ruta:"#3F5FA8",tel:"#0E9C95",wa:"#1FA855"};const ticks=[0,Math.round(mx/2),mx];
  let o=ticks.map(v=>`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${v}</text>`).join("");
  dat.forEach((d,i)=>{let acc=0;const x=pl+i*bw+bw*.18,w=bw*.64;for(const k of["wa","tel","ruta","ficha"]){const v=d[k];if(!v)continue;o+=`<rect x="${x}" y="${y(acc+v)}" width="${w}" height="${y(acc)-y(acc+v)}" rx="3" fill="${cols[k]}"><title>${d.f}: ${v} ${k}</title></rect>`;acc+=v}
    if(W>520||i%2==0)o+=`<text x="${x+w/2}" y="${H-8}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${d.f.slice(8)}/${d.f.slice(5,7)}</text>`});
  s.setAttribute("viewBox",`0 0 ${W} ${H}`);s.innerHTML=o}
const ro = new ResizeObserver(()=>grafico());

let solDb=[],solSub=false;
function solicitudes(){const db=A.db();if(db&&!solSub){solSub=true;db.collection("solicitudes").limit(500).onSnapshot(q=>{solDb=q.docs.map(d=>d.data());SRG.panel.refrescar()},()=>{})}
  const m=new Map();for(const x of [...A.LS.get("solicitudes",[]),...solDb])if(x&&x.id)m.set(x.id,x);return[...m.values()].sort((a,b)=>String(b.f).localeCompare(String(a.f)))}
function render(){const LL=A.todos(),st=porLocal(30),tot={ficha:0,wa:0,tel:0,ruta:0};Object.values(st).forEach(x=>{for(const k in tot)tot[k]+=x[k]});
  const contactos=tot.wa+tot.tel+tot.ruta,tasa=tot.ficha?Math.round(contactos/tot.ficha*100):0;
  const filas=LL.map(l=>({l,s:st[l.id]||{ficha:0,wa:0,tel:0,ruta:0}})).sort((a,b)=>(b.s.wa+b.s.tel+b.s.ruta)-(a.s.wa+a.s.tel+a.s.ruta)||b.s.ficha-a.s.ficha);
  const mx=Math.max(1,...filas.map(f=>f.s.wa+f.s.tel+f.s.ruta));
  const propios=[...A.S.extra,...A.S.locLoc.filter(x=>!A.S.extra.some(y=>y.id==x.id))];
  const sol=solicitudes();
  const res=[...A.S.resDb,...A.S.resLoc].sort((a,b)=>String(b.f).localeCompare(String(a.f))).slice(0,20);
  
  $("#v-panel").innerHTML=`<div class="pn">
   <div class="pn-cab"><div><h1>Panel de locales</h1><p>Lo que ve el equipo de San Rafael GPS y lo que le mostrás a cada local.</p></div>
    <span class="estado"><span class="punto-vivo"></span>${A.S.modo=="db"?"Datos compartidos en línea":"Datos guardados en este navegador"} · US$ 1 = $ ${fmt(A.S.usd)}</span></div>
   <div class="kpis">
    <div class="kpi" style="--g:linear-gradient(135deg,var(--pri),var(--pri2))"><small>Fichas vistas · 30 días</small><b data-n="${tot.ficha}">0</b><span>turistas que abrieron un local</span></div>
    <div class="kpi" style="--g:linear-gradient(135deg,#1FA855,#0E7C5B)"><small>Consultas por WhatsApp</small><b data-n="${tot.wa}">0</b><span>toques en Reservar</span></div>
    <div class="kpi" style="--g:linear-gradient(135deg,#0E9C95,#3F5FA8)"><small>Llamadas y Cómo llegar</small><b data-n="${tot.tel+tot.ruta}">0</b><span>${fmt(tot.tel)} llamadas · ${fmt(tot.ruta)} rutas</span></div>
    <div class="kpi" style="--g:linear-gradient(135deg,var(--banda),var(--noche))"><small>Conversión</small><b data-n="${tasa}">0</b><span>% de las fichas terminan en contacto</span></div>
   </div>
   <div class="caja"><div class="pn-cab" style="align-items:center"><div><h2>Últimos 14 días</h2></div><label class="sel"><span>Local</span><select id="gLocal"><option value="todos">Todos</option>${LL.map(l=>`<option value="${esc(l.id)}" ${filtroLocal==l.id?"selected":""}>${esc(l.nombre)}</option>`).join("")}</select></label></div>
    <div class="grafico" id="grafico"><svg role="img" aria-label="Clics por día"></svg></div>
    <div class="leyenda"><span><i style="background:#1FA855"></i>WhatsApp</span><span><i style="background:#0E9C95"></i>Llamar</span><span><i style="background:#3F5FA8"></i>Cómo llegar</span><span><i style="background:#E8DCCB"></i>Vieron la ficha</span></div></div>
   <div class="caja"><h2>Resultados por local · 30 días</h2><p class="sub">Copiá el resumen y mandáselo al local: es el argumento para renovar o subir de plan.</p>
    <div class="tabla"><table class="stack"><thead><tr><th>Local</th><th>Plan</th><th class="n">Fichas</th><th class="n">WhatsApp</th><th class="n">Llamar</th><th class="n">Cómo llegar</th><th style="width:18%">Contactos</th><th></th></tr></thead><tbody>
    ${filas.map(({l,s})=>{const c=s.wa+s.tel+s.ruta;return`<tr><td><b>${esc(l.nombre)}</b>${l.demo?' <span class="eti ej" style="font-size:.68rem">Ejemplo</span>':""}</td><td>${esc(l.plan||"basico")}</td><td class="n">${fmt(s.ficha)}</td><td class="n">${fmt(s.wa)}</td><td class="n">${fmt(s.tel)}</td><td class="n">${fmt(s.ruta)}</td><td><div class="bar" style="width:${Math.max(3,c/mx*100)}%"></div></td><td><button class="btn chico" data-cp="${esc(l.id)}">Copiar resumen</button></td></tr>`}).join("")}
    </tbody></table></div></div>
   <div class="gr2">
    <div class="caja"><h2>${editId?"Editar local":"Dar de alta un local"}</h2><p class="sub">${editId?"Los cambios se ven al instante en la guía.":"Completá los datos y tocá el mapa para ubicarlo."}</p>
     <form class="form-alta" id="fAlta">
      <label class="campo">Nombre *<input id="aN" required maxlength="60"></label>
      <div class="dos"><label class="campo">Rubro *<select id="aR">${Object.keys(RUBROS).filter(r=>r!="gratis").map(r=>`<option value="${r}">${RUBROS[r].es}</option>`).join("")}</select></label>
       <label class="campo">Plan<select id="aP"><option value="basico">Básico</option><option value="destacado">Destacado</option><option value="premium">Premium</option></select></label></div>
      <label class="campo">Descripción en español *<textarea id="aDe" required maxlength="300"></textarea></label>
      <label class="campo">Descripción en inglés<textarea id="aDi" maxlength="300" placeholder="Si queda vacía se muestra la de español"></textarea></label>
      <div class="dos"><label class="campo">WhatsApp * (ej: 5492604419845)<input id="aW" required inputmode="numeric" pattern="[0-9]{10,15}"></label><label class="campo">Teléfono visible<input id="aT" maxlength="30" placeholder="+54 9 260 …"></label></div>
      <label class="campo">Ubicación * (tocá el mapa o pegá coordenadas de Google Maps)<input id="aC" required placeholder="-34.6177, -68.3301"></label>
      <div class="mini-mapa" id="mini"></div>
      <div class="campo">Días y horario<div class="dias" id="aD">${DIAS.map((d,i)=>`<label><input type="checkbox" value="${i}" ${i?"checked":""}>${d}</label>`).join("")}</div></div>
      <div class="dos"><label class="campo">Abre<input id="aA" type="time" value="09:00"></label><label class="campo">Cierra<input id="aZ" type="time" value="20:00"></label></div>
      <div class="dos"><label class="campo">Precio desde (ARS)<input id="aPr" type="number" min="0" step="100"></label><label class="campo">¿Qué incluye?<input id="aPt" maxlength="50" placeholder="Plato principal desde"></label></div>
      <div class="campo">Qué ofrece (se ve en "Bueno saber" y en los filtros)<div class="dias" id="aAt">${Object.entries(SRG.ATRIB).map(([k,a])=>`<label><input type="checkbox" value="${k}">${a.es}</label>`).join("")}</div></div>
      <label class="campo"><span><input type="checkbox" id="aVe"> Lo visitamos en persona (muestra el sello "Verificado")</span></label>
      <div class="dos"><label class="campo">Foto de portada<input id="aF" type="file" accept="image/*"></label><label class="campo">Logo<input id="aL" type="file" accept="image/*"></label></div>
      <div class="dos"><label class="campo">Fecha de alta<input id="aAl" type="date"></label><div class="campo">Vista previa<div class="prev"><div class="portada" id="aPrev"></div></div></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" type="submit">${editId?"Guardar cambios":"Publicar local"}</button>${editId?'<button class="btn" type="button" id="aCancel">Cancelar</button>':""}</div>
     </form></div>
    <div class="col">
     <div class="caja"><h2>Planes de lanzamiento</h2><p class="sub">Enero a marzo 2027, según el plan de negocio. Ningún plan cambia el orden de la guía.</p>
      <div class="planes"><div class="plan"><h3>Básico</h3><div class="precio">$ 5.000</div><ul><li>Ficha con fotos y mapa</li><li>Botón de WhatsApp</li><li>Estadísticas</li></ul></div>
       <div class="plan top"><h3>Destacado</h3><div class="precio">$ 12.000</div><ul><li>Todo lo del Básico</li><li>Franja de Destacados</li></ul></div>
       <div class="plan"><h3>Premium</h3><div class="precio">$ 25.000</div><ul><li>Primero en Destacados</li><li>QR impreso</li></ul></div></div></div>
     <div class="caja"><h2>QR de reseñas verificadas</h2><p class="sub">Imprimilo para el mostrador: quien lo escanea deja una reseña marcada como visita verificada.</p>
      <div class="qr-box"><div class="qr" id="qrImg"></div><div style="display:grid;gap:10px"><label class="campo">Local<select id="qrS">${LL.map(l=>`<option value="${esc(l.id)}">${esc(l.nombre)}</option>`).join("")}</select></label>
       <label class="campo">Dirección de la web<input id="qrU" value="${esc(urlBase)}"></label><code id="qrC" style="font-size:.8rem;overflow-wrap:anywhere"></code><button class="btn chico" id="qrB" type="button">Copiar link</button></div></div></div>
     <div class="caja"><h2>Locales cargados desde el panel</h2>${propios.length?propios.map(l=>`<div class="fila-loc"><span class="mini">${A.portada(l,"p")}</span><div><b>${esc(l.nombre)}</b><br><small>${esc(RUBROS[l.rubro]?.es||"")} · ${esc(l.plan)}</small></div><button class="btn chico" data-ed="${esc(l.id)}">Editar</button><button class="btn chico" data-del="${esc(l.id)}">Borrar</button></div>`).join(""):'<p class="sub">Todavía no cargaste ninguno.</p>'}</div>
     <div class="caja"><h2>Solicitudes de locales</h2>${sol.length?sol.map(x=>`<div class="fila-loc"><div><b>${esc(x.local)}</b> · ${esc(RUBROS[x.rubro]?.es||"")}${x.plan?" · "+esc(x.plan):""}<br><small>${esc(x.nombre)} · ${esc(x.wa)} · ${esc(x.f)}${x.msg?" · "+esc(x.msg):""}</small></div><a class="btn chico" href="https://wa.me/${esc(String(x.wa).replace(/\D/g,""))}" target="_blank" rel="noopener">WhatsApp</a></div>`).join(""):'<p class="sub">Las que lleguen desde la página Sumate aparecen acá.</p>'}</div>
     <div class="caja"><h2>Paleta de colores</h2><p class="sub">Cambia los colores de toda la web.</p><div class="paletas">${[["atuel","Atuel","#0C8C80","#FFB21E","#0B1E2B"],["malbec","Malbec y oro","#8A1F4E","#D9A93B","#220D19"],["atardecer","Atardecer","#E0612F","#F28C38","#1B1320"]].map(([k,n,a,b,c])=>`<button class="pal" data-pal="${k}" aria-pressed="${document.documentElement.dataset.paleta==k}"><span><i style="background:${a}"></i><i style="background:${b}"></i><i style="background:${c}"></i></span>${n}</button>`).join("")}</div></div>
     <div class="caja"><h2>Cotización del dólar</h2><form id="fUsd" style="display:flex;gap:10px;align-items:end"><label class="campo" style="flex:1">Pesos por cada dólar<input id="uV" type="number" min="1" value="${A.S.usd}"></label><button class="btn" type="submit">Guardar</button></form></div>
     <div class="caja"><h2>Reseñas recientes</h2>${res.length?res.map(r=>`<div class="fila-loc"><div><b>${esc(LL.find(l=>l.id==r.local)?.nombre||r.local)}</b> <span style="color:#F2A33A">${"★".repeat(r.e)}</span><br><small>${esc(r.t||"(sin comentario)")} · ${esc(r.a||"Anónimo")}${r.v?" · verificada":""}</small></div><button class="btn chico" data-dr="${esc(r.id)}">Quitar</button></div>`).join(""):'<p class="sub">Sin reseñas de turistas todavía. Las de ejemplo no aparecen acá.</p>'}</div>
    </div></div></div>`;
  $$("#v-panel .kpi b").forEach(b=>contarAnim(b,+b.dataset.n));
  for(const c of $$("#v-panel .stack td")){let i=0,q=c;while(q=q.previousElementSibling)i+=q.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""}
  ro.disconnect();ro.observe($("#grafico"));grafico();
  $("#gLocal").onchange=e=>{filtroLocal=e.target.value;grafico()};
  eventos(LL,st);
}
function eventos(LL,st){
  const copiar=async s=>{try{await navigator.clipboard.writeText(s);toast("Copiado")}catch(e){toast("No se pudo copiar")}};
  const qr=()=>{urlBase=$("#qrU").value.trim();A.LS.set("urlBase",urlBase);const url=urlBase.split("#")[0]+"#qr-"+$("#qrS").value;$("#qrC").textContent=url;
    if(window.qrcode){const q=qrcode(0,"M");q.addData(url);q.make();$("#qrImg").innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})}};
  qr();$("#qrS").onchange=qr;$("#qrU").onchange=qr;$("#qrB").onclick=()=>copiar($("#qrC").textContent);
  $$("#v-panel [data-cp]").forEach(b=>b.onclick=()=>{const l=LL.find(x=>x.id==b.dataset.cp),s=st[l.id]||{ficha:0,wa:0,tel:0,ruta:0};copiar(`¡Hola! Así le fue a ${l.nombre} en San Rafael GPS en los últimos 30 días:\n• ${s.ficha} turistas vieron tu ficha\n• ${s.wa} te escribieron por WhatsApp\n• ${s.tel} tocaron Llamar\n• ${s.ruta} pidieron Cómo llegar`)});
  $$("#v-panel [data-del]").forEach(b=>b.onclick=async()=>{if(b.dataset.ok){await A.borrarLocal(b.dataset.del);toast("Local borrado");A.refrescar();render()}else{b.dataset.ok=1;b.textContent="¿Seguro?";b.classList.add("pri")}});
  $$("#v-panel [data-ed]").forEach(b=>b.onclick=()=>{editId=b.dataset.ed;render();llenar(A.todos().find(x=>x.id==editId))});
  $$("#v-panel [data-dr]").forEach(b=>b.onclick=async()=>{await A.borrarRes(b.dataset.dr);A.refrescar();render()});
  $("#aCancel")&&($("#aCancel").onclick=()=>{editId=null;foto=logo=null;render()});
  $$("#v-panel [data-pal]").forEach(b=>b.onclick=async()=>{await A.guardarPaleta(b.dataset.pal);$$("#v-panel [data-pal]").forEach(x=>x.setAttribute("aria-pressed",x==b));grafico();toast("Paleta aplicada")});
  $("#fUsd").onsubmit=async e=>{e.preventDefault();const v=+$("#uV").value;if(!(v>0))return;await A.guardarUsd(v);toast("Cotización guardada");A.renderTodo()};
  if(!$("#aAl").value)$("#aAl").value=hoyStr();
  const leer=(inp,max,cb)=>inp.onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,max/Math.max(img.width,img.height));c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);cb(c.toDataURL(max>300?"image/jpeg":"image/png",.82));URL.revokeObjectURL(img.src);previa()};img.src=URL.createObjectURL(f)};
  leer($("#aF"),900,d=>foto=d);leer($("#aL"),160,d=>logo=d);
  const previa=()=>{const prev=editId?A.todos().find(x=>x.id==editId):null;$("#aPrev").innerHTML=A.portada({id:editId||"nuevo",rubro:$("#aR").value,foto:foto||prev?.foto,logo:logo||prev?.logo},"pv")};
  previa();$("#aR").onchange=previa;
  if(mini){mini.remove();mini=null}
  if(window.L){mini=L.map("mini",{attributionControl:false}).setView(C.CENTRO,13);A.iniciarTiles(mini);
    if(!A.tilesOk())$("#mini").style.backgroundImage="repeating-linear-gradient(0deg,transparent 0 39px,var(--line) 39px 40px),repeating-linear-gradient(90deg,transparent 0 39px,var(--line) 39px 40px)";
    A.todos().forEach(l=>L.circleMarker([l.lat,l.lng],{radius:5,color:"#fff",weight:2,fillColor:RUBROS[l.rubro].c,fillOpacity:1}).bindTooltip(l.nombre).addTo(mini));miniM=null;
    mini.on("click",e=>{$("#aC").value=e.latlng.lat.toFixed(6)+", "+e.latlng.lng.toFixed(6);fijar(e.latlng.lat,e.latlng.lng)})}
  $("#aC").onchange=()=>{const m=$("#aC").value.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);if(m&&mini){fijar(+m[1],+m[2]);mini.setView([+m[1],+m[2]],15)}};
  $("#fAlta").onsubmit=async e=>{e.preventDefault();const m=$("#aC").value.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);if(!m)return toast("Faltan las coordenadas: tocá el mapa.");
    const dias=[...$$("#aD input:checked")].map(x=>+x.value),nom=$("#aN").value.trim(),prev=editId?A.todos().find(x=>x.id==editId):null;
    const id=editId||(nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)+"-"+Math.random().toString(36).slice(2,6));
    const w=$("#aW").value.replace(/\D/g,"");
    const l={id,nombre:nom,rubro:$("#aR").value,plan:$("#aP").value,alta:$("#aAl").value||hoyStr(),desc:{es:$("#aDe").value.trim(),en:$("#aDi").value.trim()},wa:w,tel:w?"+"+w:"",telVis:$("#aT").value.trim(),lat:+m[1],lng:+m[2],
      horario:dias.length?[{d:dias,a:$("#aA").value||"09:00",c:$("#aZ").value||"20:00"}]:[],precio:+$("#aPr").value>0?{ars:+$("#aPr").value,es:$("#aPt").value.trim()||"Desde",en:""}:null,
      rev:prev?.rev||{n:0,s:0},foto:foto||prev?.foto||null,logo:logo||prev?.logo||null,arte:prev?.arte||null,tags:prev?.tags||"",
      at:[...$$("#aAt input:checked")].map(x=>x.value),verif:$("#aVe").checked?(prev?.verif||hoyStr()):null};
    const donde=await A.guardarLocal(l);editId=null;foto=logo=null;toast(donde=="db"?"Local publicado para todos":"Local guardado en este navegador");A.refrescar();render();scrollTo({top:0,behavior:"smooth"})};
}
function fijar(la,ln){if(!mini)return;if(miniM)miniM.setLatLng([la,ln]);else miniM=L.marker([la,ln],{icon:L.divIcon({className:"pinw",html:'<div class="pin act"><i style="--c:var(--pri)">●</i>Aquí</div>',iconSize:[90,40],iconAnchor:[45,40]})}).addTo(mini)}
function llenar(l){if(!l)return;$("#aN").value=l.nombre;$("#aR").value=l.rubro;$("#aP").value=l.plan||"basico";$("#aDe").value=l.desc?.es||"";$("#aDi").value=l.desc?.en||"";$("#aW").value=l.wa||"";$("#aT").value=l.telVis||"";$("#aC").value=l.lat+", "+l.lng;
  const h0=l.horario?.[0];if(h0){$$("#aD input").forEach(x=>x.checked=h0.d.includes(+x.value));$("#aA").value=h0.a;$("#aZ").value=h0.c}
  if(l.precio){$("#aPr").value=l.precio.ars;$("#aPt").value=l.precio.es||""}$("#aAl").value=l.alta||hoyStr();$$("#aAt input").forEach(x=>x.checked=(l.at||[]).includes(x.value));$("#aVe").checked=!!l.verif;fijar(l.lat,l.lng);mini&&mini.setView([l.lat,l.lng],15);$("#aN").scrollIntoView({block:"center",behavior:"smooth"})}

SRG.panel = {render, refrescar(){if(!$("#aN")?.value)render()}};
if(A.S.vista=="panel")render();
})();
