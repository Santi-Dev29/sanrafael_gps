/* =====================================================================
   San Rafael GPS · APP
   Vistas: #explorar (inicio) · #mapa · #guardados · #panel · #local-<id> · #qr-<id>
   Datos compartidos: si la página corre dentro de Claude usa su base (db);
   en cualquier otro lado guarda en el navegador (localStorage).
   ===================================================================== */
(() => {
const {CONFIG:C, RUBROS, REFS, BASE, GRATIS, RES_EJ, TX, ATRIB} = SRG;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LS = {get(k,d){try{const v=localStorage.getItem("srgps_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("srgps_"+k,JSON.stringify(v))}catch(e){}}};
const S = {lang:LS.get("lang", (navigator.language||"es").startsWith("es")?"es":"en"), cur:"ARS", rubro:"todo", q:"", abierto:false, ref:"centro", refP:REFS.centro.p, orden:"rec",
  usd:LS.get("usd",C.USD_DEFECTO), extra:[], resDb:[], resLoc:LS.get("res",[]), locLoc:LS.get("locales",[]), clicsDb:[], clicsLoc:LS.get("clics",{}), fav:LS.get("fav",[]),
  qr:null, modo:"local", vista:"explorar", act:null, at:[]};
const t = k => TX[S.lang][k];
function paleta(p){p=["atuel","malbec","atardecer"].includes(p)?p:"atuel";document.documentElement.dataset.paleta=p;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue("--noche").trim()||"#0B1E2B";return p}
paleta(LS.get("paleta",C.PALETA));
function letra(v){document.documentElement.dataset.letra=v?"grande":"";const b=document.getElementById("bLetra");if(b)b.setAttribute("aria-pressed",!!v)}
letra(LS.get("letra",false));
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = (n,d=0) => Number(n).toLocaleString(S.lang=="es"?"es-AR":"en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const ICON = {
  comer:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2.2 2-2.2 6 0 8v10"/>',
  dormir:'<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3M7 10.5h.01"/>',
  excursiones:'<path d="m3 20 7-13 4 7 2-3 5 9Z"/>',
  bodegas:'<path d="M8 3h8l-1 7a3 3 0 0 1-6 0L8 3ZM12 13v7M8 21h8"/>',
  comercios:'<path d="M5 8h14l-1 13H6L5 8ZM9 8a3 3 0 0 1 6 0"/>',
  gratis:'<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>'
};
const ico = (r,s=16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[r]||""}</svg>`;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8Z"/></svg>';
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z"/></svg>';
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),3400)}
const usdTxt = ars => "US$ "+fmt(Math.max(1,Math.round(ars/S.usd)));
const precioTxt = ars => S.lang=="en" ? usdTxt(ars)+" (ARS "+fmt(ars)+")" : "$ "+fmt(ars)+" (≈ "+usdTxt(ars)+")";
const precioCorto = ars => S.lang=="en" ? usdTxt(ars) : "$ "+fmt(ars);

/* ---------- hora de Mendoza ---------- */
function ahora(){const p={};for(const x of new Intl.DateTimeFormat("en-US",{timeZone:"America/Argentina/Mendoza",weekday:"short",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date()))p[x.type]=x.value;return{d:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday),m:(+p.hour%24)*60+ +p.minute}}
const fechaTxt = f => {const[y,m,d]=String(f).split("-").map(Number);return y?new Date(y,m-1,d).toLocaleDateString(S.lang=="es"?"es-AR":"en-US",{day:"numeric",month:"long",year:"numeric"}):""};
const hoyStr = () => new Intl.DateTimeFormat("en-CA",{timeZone:"America/Argentina/Mendoza"}).format(new Date());
const mins = s => {const[a,b]=String(s).split(":");return +a*60+ +b};
function abierto(l){if(!l.horario||!l.horario.length)return null;const{d,m}=ahora();return l.horario.some(r=>{const a=mins(r.a),c=mins(r.c);if(a==c)return r.d.includes(d);if(c>a)return r.d.includes(d)&&m>=a&&m<c;return(r.d.includes(d)&&m>=a)||(r.d.includes((d+6)%7)&&m<c)})}
function cambio(l,ab){if(ab==null)return"";const{d,m}=ahora();const hoy=l.horario.filter(r=>r.d.includes(d));
  if(ab){if(hoy.some(r=>r.a==r.c))return t("h24");const r=hoy.find(r=>{const a=mins(r.a),c=mins(r.c);return c>a?m>=a&&m<c:m>=a})||l.horario.find(r=>r.d.includes((d+6)%7)&&mins(r.c)<mins(r.a));return r?t("cierra")(r.c):""}
  const n=hoy.map(r=>r.a).filter(a=>mins(a)>m).sort()[0];return n?t("abre")(n):""}
function km(a,b){const R=6371,r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r;const x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const kmTxt = d => d<1 ? fmt(Math.round(d*1000/50)*50)+" m" : fmt(d,d<10?1:0)+" km";
function hash(s){let x=2166136261;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}return(x>>>0)/4294967296}

/* ---------- mapa bajo demanda: Leaflet se carga recién cuando hace falta ---------- */
function cargarL(){if(window.L&&L.markerClusterGroup)return Promise.resolve();if(cargarL.p)return cargarL.p;
  const ref=document.querySelector('link[href="css/app.css"]');
  for(const h of["lib/leaflet/leaflet.css","lib/leaflet/MarkerCluster.css"]){const l=document.createElement("link");l.rel="stylesheet";l.href=h;document.head.insertBefore(l,ref)}
  const js=src=>new Promise((ok,no)=>{const e=document.createElement("script");e.src=src;e.onload=ok;e.onerror=no;document.head.appendChild(e)});
  return cargarL.p=js("lib/leaflet/leaflet.js").then(()=>js("lib/leaflet/leaflet.markercluster.js")).catch(e=>{cargarL.p=null;console.warn(e)})}
function irA(d){cargarL().then(()=>SRG.nav&&SRG.nav.abrir(d))}

/* ---------- datos y ranking justo ---------- */
function todos(){const m=new Map();for(const l of BASE)m.set(l.id,l);for(const l of [...S.locLoc,...S.extra])if(l&&l.id&&l.nombre&&RUBROS[l.rubro]&&isFinite(l.lat)&&isFinite(l.lng))m.set(l.id,{rev:{n:0,s:0},horario:[],...l});return[...m.values()].filter(l=>!l.baja)}
function resUsuarios(id){const ids=new Set();return[...S.resDb,...S.resLoc].filter(r=>r&&r.local==id&&r.e>=1&&r.e<=5&&!ids.has(r.id)&&ids.add(r.id))}
function resenasDe(id){return[...resUsuarios(id),...RES_EJ.filter(r=>r.local==id)].sort((a,b)=>String(b.f).localeCompare(String(a.f)))}
function agg(l){const u=resUsuarios(l.id);return{n:(l.rev?.n||0)+u.length,s:(l.rev?.s||0)+u.reduce((a,r)=>a+ +r.e,0)}}
function medias(L){const m={};for(const l of L){const a=agg(l);const x=m[l.rubro]||(m[l.rubro]={n:0,s:0});x.n+=a.n;x.s+=a.s}const o={};for(const r in RUBROS)o[r]=m[r]&&m[r].n?m[r].s/m[r].n:4.2;return o}
function puntaje(l,M){const a=agg(l),m=M[l.rubro],k=C.PRIOR_RESENAS,bay=(k*m+a.s)/(k+a.n);const Q=(bay-1)/4;const d=km(S.refP,[l.lat,l.lng]);const P=Math.exp(-d/3);const ab=abierto(l);const A=ab==null?.5:ab?1:0;
  const dias=(new Date(hoyStr())-new Date(l.alta||"2000-01-01"))/864e5;const N=dias<=C.DIAS_NUEVO?1:dias>=C.DIAS_FIN_IMPULSO?0:(C.DIAS_FIN_IMPULSO-dias)/(C.DIAS_FIN_IMPULSO-C.DIAS_NUEVO);const w=C.PESOS;
  return{tot:w.calidad*Q+w.cercania*P+w.abierto*A+w.novedad*N,bay,prom:a.n?a.s/a.n:null,n:a.n,d,ab,nuevo:dias>=0&&dias<=C.DIAS_NUEVO,m}}
function lista(opt={}){const L=todos(),M=medias(L),q=norm(opt.q??S.q),rub=opt.rubro??S.rubro;const dia=hoyStr();
  let it=L.map(l=>({l,p:puntaje(l,M)})).filter(x=>(rub=="todo"||rub==x.l.rubro)&&(!q||norm([x.l.nombre,x.l.desc?.es,x.l.desc?.en,x.l.tags,RUBROS[x.l.rubro].es,RUBROS[x.l.rubro].en].join(" ")).includes(q))&&(!(opt.abierto??S.abierto)||x.p.ab!==false)&&(opt.at??S.at).every(a=>(x.l.at||[]).includes(a)));
  const o=opt.orden??S.orden;
  if(o=="cerca")it.sort((a,b)=>a.p.d-b.p.d);else if(o=="punt")it.sort((a,b)=>b.p.bay-a.p.bay||hash(a.l.id+dia)-hash(b.l.id+dia));
  else it.sort((a,b)=>Math.round(b.p.tot*100)-Math.round(a.p.tot*100)||hash(a.l.id+dia)-hash(b.l.id+dia));
  return it}
function gratisLista(opt={}){const q=norm(opt.q??S.q),rub=opt.rubro??S.rubro;if(rub!="todo"&&rub!="gratis"||(opt.at??S.at).length)return[];return GRATIS.filter(g=>!q||norm(g.nombre+" "+g.desc.es+" "+g.desc.en+" gratis free").includes(q)).map(g=>({g,d:km(S.refP,[g.lat,g.lng])})).sort((a,b)=>a.d-b.d)}

/* ---------- piezas visuales ---------- */
const imgF = (u,lazy=1) => u?`<img class="foto" src="${esc(u)}" alt="" ${lazy?'loading="lazy" ':''}decoding="async" onerror="this.remove()">`:"";
function portada(l,salt,w=500){const propia=l.foto&&/^(data:image\/|https:\/\/)/.test(l.foto);const foto=propia?imgF(l.foto):SRG.arte(l,{salt})+imgF(SRG.fotoDe?SRG.fotoDe(l,w):"");const logo=l.logo&&/^(data:image\/|https:\/\/|assets\/)/.test(l.logo)?`<img class="logo-mini" src="${esc(l.logo)}" alt="">`:"";return foto+logo}
const estrHTML = p => p.n?`<span class="estr">${STAR}${fmt(p.bay,1)} <small>(${p.n})</small></span>`:`<span class="estr"><small>${t("sinRes")}</small></span>`;
function etis(l,p,extra=""){let e=extra;if(p.ab===true)e+=`<span class="eti abierto"><span class="punto-vivo"></span>${t("abierto")}</span>`;else if(p.ab===false)e+=`<span class="eti cerrado">${t("cerrado")}</span>`;if(p.nuevo)e+=`<span class="eti nuevo">${t("nuevo")}</span>`;if(l.demo)e+=`<span class="eti ej">${t("ejemplo")}</span>`;return`<div class="etis">${e}</div>`}
const corazon = id => `<button class="corazon${S.fav.includes(id)?" on":""}" data-fav="${esc(id)}" aria-label="${t("guardados")}" aria-pressed="${S.fav.includes(id)}">${HEART}</button>`;
function etisFoto(l,p,extra="",conEj){let e=extra;if(l.verif)e+=`<span class="eti verif">✓ ${t("verificado")}</span>`;if(p.nuevo)e+=`<span class="eti nuevo">${t("nuevo")}</span>`;if(l.demo&&conEj)e+=`<span class="eti ej">${t("ejemplo")}</span>`;return`<div class="etis">${e}</div>`}
function estadoHTML(l,p,corto){if(p.ab==null)return`<div class="estado-l"><span>${t("sinHorario")}</span></div>`;const c=cambio(l,p.ab);return`<div class="estado-l ${p.ab?"ok":"no"}"><i aria-hidden="true"></i><b>${p.ab?t(corto?"abierto":"abiertoYa"):t(corto?"cerrado":"cerradoYa")}</b>${c?`<span>· ${esc(c)}</span>`:""}</div>`}
const opinHTML = p => p.n?`<div class="opin"><span class="estr">${STAR}<b>${fmt(p.bay,1)}</b></span><span>${t("deCinco")} · ${t("res")(p.n)}</span></div>`:`<div class="opin sin">${t("sinRes")}</div>`;
function card({l,p},opt={}){return`<article class="card rev" data-id="${esc(l.id)}" tabindex="0" role="button" aria-label="${esc(l.nombre)}">
  <div class="portada">${portada(l,opt.salt)}${etisFoto(l,p,opt.pub?`<span class="eti pub">${t("pub")}</span>`:"")}${corazon(l.id)}</div>
  <div class="card-info"><h3>${esc(l.nombre)}</h3>
  <div class="linea">${p.n?`<span class="estr">${STAR}<b>${fmt(p.bay,1)}</b></span><span class="n-op">(${p.n})</span><span aria-hidden="true">·</span>`:""}${opt.sinRubro?"":`<span>${esc(RUBROS[l.rubro][S.lang])}</span><span aria-hidden="true">·</span>`}<span>${kmTxt(p.d)}</span></div>
  ${estadoHTML(l,p,1)}
  ${l.precio?`<div class="precio">${t("desde")} <b>${precioCorto(l.precio.ars)}</b>${S.lang=="es"?` <small>≈ ${usdTxt(l.precio.ars)}</small>`:""}</div>`:""}
  </div><span class="flecha" aria-hidden="true">›</span></article>`}
function cardG({g,d}){return`<article class="card rev" data-g="${g.id}" tabindex="0" role="button" aria-label="${esc(g.nombre)}"><div class="portada">${SRG.arte({id:g.id,arte:g.arte,rubro:"gratis"})}${imgF(SRG.fotoGratis?SRG.fotoGratis(g.id):"")}<div class="etis"><span class="eti gratis">${t("gratisB")}</span></div></div>
  <div class="card-info"><h3>${esc(g.nombre)}</h3><div class="linea"><span>${t("aMenos")(kmTxt(d))}</span></div><p class="desc-g">${esc(g.desc[S.lang])}</p></div><span class="flecha" aria-hidden="true">›</span></article>`}
const vacio = msg => `<div class="vacio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/></svg><div>${esc(msg)}</div></div>`;

/* ---------- aparición al hacer scroll ---------- */
const obs = "IntersectionObserver" in window ? new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");obs.unobserve(e.target)}}),{rootMargin:"0px 0px -6% 0px"}) : null;
function revelar(root=document){root.querySelectorAll(".rev:not(.in)").forEach((el,i)=>{el.style.transitionDelay=Math.min(i%6,5)*60+"ms";obs?obs.observe(el):el.classList.add("in")})}

/* ---------- portada animada (hero) ---------- */
function momento(){const h=Math.floor(ahora().m/60);return h>=6&&h<13?"dia":h>=13&&h<18?"tarde":h>=18&&h<21?"atardecer":"noche"}
function hero(){const h=Math.floor(ahora().m/60);
  $("#saludo").textContent=(h<13&&h>=5?t("saludo").m:h<20&&h>=13?t("saludo").t:t("saludo").n)+" · San Rafael";
  const f=$("#heroFoto");if(f&&!f.getAttribute("src")&&SRG.fotoUrl){f.onload=()=>f.classList.add("lista");f.onerror=()=>f.remove();f.src=SRG.fotoUrl("hero",960)}}
let rafP=0;function parallax(){if(rafP)return;rafP=requestAnimationFrame(()=>{rafP=0;$("#barra").classList.toggle("solida",S.vista!="explorar"||scrollY>60)})}
addEventListener("scroll",parallax,{passive:true});

/* ---------- inicio ---------- */
function renderInicio(){hero();
  const it=lista({rubro:"todo",q:"",abierto:false,orden:"rec",at:[]}),ab=it.filter(x=>x.p.ab);
  const CAT_ARTE={comer:"asado",dormir:"cabana",excursiones:"rafting",bodegas:"vinedo",comercios:"regionales",gratis:"lago"};
  const MAPA_I='<path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14"/>',LISTA_I='<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>';
  const sv=x=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`;
  $("#cats").innerHTML=Object.keys(RUBROS).map(r=>`<button class="cat" data-cat="${r}" style="--c:${RUBROS[r].c}">${SRG.arte({id:"cat-"+r,arte:CAT_ARTE[r],rubro:r},{momento:r=="dormir"?"atardecer":r=="gratis"?"tarde":"dia"})}${imgF(SRG.fotoRubro?SRG.fotoRubro(r,500):"",0)}<i>${ico(r,22)}</i><span><b>${RUBROS[r][S.lang]}</b><small>${RUBROS[r].sub[S.lang]}</small></span></button>`).join("")
    +`<a class="cat cat-plano" href="#mapa" style="--c:var(--pri)"><i>${sv(MAPA_I)}</i><span><b>${t("tMapa")}</b><small>${t("tMapaS")}</small></span></a>`
    +`<a class="cat cat-plano osc" href="#lista" style="--c:var(--sol)"><i>${sv(LISTA_I)}</i><span><b>${t("tTodos")}</b><small>${t("tTodosS")}</small></span></a>`;
  $("#cAbiertos").innerHTML=ab.slice(0,8).map(x=>card(x)).join("");$("#bAbiertos").hidden=!ab.length;$("#bVerAb").textContent=t("verTodos")(ab.length);
  const dia=hoyStr(),M=medias(todos());
  const dest=todos().filter(l=>l.plan=="destacado"||l.plan=="premium").sort((a,b)=>(b.plan=="premium")-(a.plan=="premium")||hash(a.id+dia+"d")-hash(b.id+dia+"d"));
  $("#bDest").hidden=!dest.length;$("#cDest").innerHTML=dest.slice(0,8).map(l=>card({l,p:puntaje(l,M)},{pub:1,salt:"d"})).join("");
  const gl=gratisLista({rubro:"todo",q:"",at:[]});$("#cGratis").innerHTML=gl.map(cardG).join("");$("#bVerGr").textContent=t("verTodos")(gl.length);
  if(S.vista=="lista")renderGuia();revelar()}
function renderGuia(){const it=lista(),g=gratisLista();
  $("#listaT").textContent=S.q?t("resPara")(S.q):S.rubro!="todo"?RUBROS[S.rubro][S.lang]:S.abierto?t("abiertosT"):t("todosLug");
  $("#busqAct").innerHTML=S.q?`<button class="btn" id="bBorrarQ"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>${t("borrarBusq")}</button>`:"";
  if(S.q)$("#bBorrarQ").onclick=()=>{S.q="";$("#q").value="";renderGuia()};
  $("#fAbierto").setAttribute("aria-pressed",S.abierto);const nf=S.at.length+(S.orden!="rec")+(S.ref!="centro");$("#nFiltros").textContent=nf;$("#nFiltros").hidden=!nf;
  $("#conteo").textContent=t("lugares")(S.rubro=="gratis"?g.length:it.length+g.length);
  $("#grilla").innerHTML=(S.rubro=="gratis"?"":it.map(x=>card(x,{sinRubro:S.rubro!="todo"})).join(""))+g.map(cardG).join("")||vacio(t("vacio"));
  $$("#chips .chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.r==S.rubro));
  revelar($("#grilla"))}
function chipsHTML(){return[`<button class="chip todo" data-r="todo" aria-pressed="${S.rubro=="todo"}">${t("todo")}</button>`,...Object.keys(RUBROS).map(r=>`<button class="chip" data-r="${r}" aria-pressed="${S.rubro==r}" style="--c:${RUBROS[r].c}"><i>${ico(r,14)}</i>${esc(RUBROS[r][S.lang])}</button>`)].join("")}
function renderTodo(){document.documentElement.lang=S.lang;$$("[data-t]").forEach(e=>{const v=t(e.dataset.t);if(typeof v=="string")e.textContent=v});$$("[data-ta]").forEach(e=>{const v=t(e.dataset.ta);if(typeof v=="string")e.setAttribute("aria-label",v)});$("#q").placeholder=t("buscar");
$("#bIdioma").innerHTML=S.lang=="es"?'<span class="cod">EN</span><span class="lar">English</span>':'<span class="cod">ES</span><span class="lar">Español</span>';$("#bIdioma").lang=S.lang=="es"?"en":"es";$("#bIdioma").setAttribute("aria-label",S.lang=="es"?"English version":"Ver en español");
  $("#chips").innerHTML=chipsHTML();$("#chipsMapa").innerHTML=`<button class="chip tog-ab" data-ab aria-pressed="${S.abierto}"><span class="punto-vivo"></span>${t("abiertoAhora")}</button>`+chipsHTML();
  $("#chipsAt").innerHTML=Object.entries(ATRIB).filter(([,a])=>a.filtro).map(([k,a])=>`<button class="tog" data-at="${k}" aria-pressed="${S.at.includes(k)}"><span class="caja-tog" aria-hidden="true"></span><span>${esc(a[S.lang])}</span></button>`).join("");
  $("#fRef").innerHTML=Object.keys(REFS).map(k=>`<option value="${k}" ${S.ref==k?"selected":""}>${REFS[k][S.lang]}</option>`).join("");
  $("#fOrden").innerHTML=[["rec",t("ordRec")],["cerca",t("ordCerca")],["punt",t("ordPunt")]].map(([k,n])=>`<option value="${k}" ${S.orden==k?"selected":""}>${n}</option>`).join("");
  $("#cuentaG").textContent=S.fav.length||"";
  renderInicio();if(S.vista=="lista")renderGuia();if(mapa)renderMapa();if(S.vista=="guardados")renderGuardados();if(SRG.viaje)SRG.viaje.render();if(S.vista=="panel"&&SRG.panel)SRG.panel.render();if(S.vista=="sumate"&&SRG.sumate)SRG.sumate.render()}

/* ---------- buscador con sugerencias ---------- */
let sugAct=-1;
function sugerir(){const q=$("#q").value.trim(),box=$("#sugerencias");if(!q){box.classList.remove("on");return}
  const it=lista({q,rubro:"todo",abierto:false,at:[]}).slice(0,5),g=gratisLista({q,rubro:"todo",at:[]}).slice(0,2);sugAct=-1;
  box.innerHTML=it.map(x=>`<button class="sug" data-id="${esc(x.l.id)}" role="option"><span class="mini">${portada(x.l,"s",330)}</span><span><b>${esc(x.l.nombre)}</b><small>${esc(RUBROS[x.l.rubro][S.lang])} · ${kmTxt(x.p.d)}${x.p.n?" · ★ "+fmt(x.p.bay,1):""}</small></span></button>`).join("")
   +g.map(x=>`<button class="sug" data-g="${x.g.id}" role="option"><span class="mini">${SRG.arte({id:x.g.id,arte:x.g.arte},{salt:"s"})}${imgF(SRG.fotoGratis?SRG.fotoGratis(x.g.id,330):"")}</span><span><b>${esc(x.g.nombre)}</b><small>${t("gratisB")} · ${kmTxt(x.d)}</small></span></button>`).join("")
   +`<button class="sug-todos" data-todos>${it.length||g.length?t("enter"):t("vacio")} →</button>`;box.classList.add("on")}
function irLista(r){S.rubro=r||"todo";const h="lista"+(S.rubro!="todo"?"-"+S.rubro:"");if(location.hash=="#"+h){mostrar("lista");renderGuia();scrollTo({top:0,behavior:"instant"})}else location.hash=h}
function buscar(){S.q=$("#q").value.trim();$("#sugerencias").classList.remove("on");$("#q").blur();S.abierto=false;irLista("todo")}
$("#q").addEventListener("input",sugerir);
$("#q").addEventListener("keydown",e=>{const o=$$("#sugerencias .sug");if(e.key=="ArrowDown"||e.key=="ArrowUp"){e.preventDefault();if(!o.length)return;sugAct=(sugAct+(e.key=="ArrowDown"?1:-1)+o.length)%o.length;o.forEach((b,i)=>b.classList.toggle("act",i==sugAct))}
  else if(e.key=="Enter"){e.preventDefault();if(sugAct>=0&&o[sugAct])o[sugAct].click();else buscar()}else if(e.key=="Escape")$("#sugerencias").classList.remove("on")});
$("#qIr").onclick=buscar;
$("#sugerencias").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("#sugerencias").classList.remove("on");if(b.dataset.todos!=null)return buscar();b.dataset.g?abrirG(b.dataset.g):abrir(b.dataset.id)});
document.addEventListener("click",e=>{if(!e.target.closest("#buscador"))$("#sugerencias").classList.remove("on")});

/* ---------- guardados ---------- */
function renderGuardados(){const M=medias(todos());const L=todos().filter(l=>S.fav.includes(l.id)).map(l=>({l,p:puntaje(l,M)}));$("#grillaG").innerHTML=L.map(x=>card(x,{salt:"g"})).join("")||vacio(t("vacioG"));revelar($("#grillaG"))}
function favorito(id,btn){const i=S.fav.indexOf(id);if(i>=0)S.fav.splice(i,1);else S.fav.push(id);LS.set("fav",S.fav);const on=S.fav.includes(id);
  $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b=>{b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")});
  $("#cuentaG").textContent=S.fav.length||"";toast(on?t("guardado"):t("quitado"));if(S.vista=="guardados")renderGuardados()}

/* ---------- clics de tarjetas (delegado) ---------- */
document.addEventListener("click",e=>{const f=e.target.closest("[data-fav]");if(f){e.stopPropagation();favorito(f.dataset.fav,f);return}
  const c=e.target.closest(".card[data-id],.card[data-g]");if(c&&!e.target.closest(".ficha")){c.dataset.g?abrirG(c.dataset.g):abrir(c.dataset.id);return}
  const cat=e.target.closest("[data-cat]");if(cat){S.q="";$("#q").value="";S.abierto=false;irLista(cat.dataset.cat);return}
  const ch=e.target.closest(".chip[data-r]");if(ch){S.rubro=ch.dataset.r;$$(".chip[data-r]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.r==S.rubro));if(S.vista=="lista"){history.replaceState(null,"","#lista"+(S.rubro!="todo"?"-"+S.rubro:""));renderGuia()}if(mapa)renderMapa(true);return}
  const mv=e.target.closest("[data-mover]");if(mv){const el=$("#"+mv.dataset.mover);el.scrollBy({left:+mv.dataset.dir*el.clientWidth*.8,behavior:"smooth"});return}
  const ab=e.target.closest("[data-ab]");if(ab){S.abierto=!S.abierto;$$("[data-ab]").forEach(x=>x.setAttribute("aria-pressed",S.abierto));$("#fAbierto").setAttribute("aria-pressed",S.abierto);renderGuia();if(mapa)renderMapa();return}
  const at=e.target.closest("[data-at]");if(at){const k=at.dataset.at,i=S.at.indexOf(k);if(i>=0)S.at.splice(i,1);else S.at.push(k);at.setAttribute("aria-pressed",i<0);renderGuia();if(mapa)renderMapa();return}
  if(e.target.closest("[data-abiertos]")){e.preventDefault();S.q="";$("#q").value="";S.abierto=true;$$("[data-ab]").forEach(x=>x.setAttribute("aria-pressed",true));irLista("todo")}});
document.addEventListener("keydown",e=>{if((e.key=="Enter"||e.key==" ")&&e.target.matches(".card[role=button]")){e.preventDefault();e.target.click()}});
$("#bFiltros").onclick=()=>{const b=$("#bFiltros"),on=b.getAttribute("aria-expanded")!="true";b.setAttribute("aria-expanded",on);$("#filtrosMas").hidden=!on};
$("#fOrden").onchange=e=>{S.orden=e.target.value;renderGuia()};
function ayuda(){abrirHoja(`<div class="f-cuerpo hoja-ayuda"><div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button></div><h2>${t("ayudaT")}</h2><ol>${t("ayudaP").map(([a,b],i)=>`<li><b class="n">${i+1}</b><span><b>${esc(a)}</b>${esc(b)}</span></li>`).join("")}</ol><p>${esc(t("ayudaFin"))}</p><button class="btn pri ancho grande" data-cerrar>${t("entendido")}</button></div>`)}
$("#bAyuda").onclick=ayuda;
$("#bCreditos").onclick=()=>abrirHoja(`<div class="f-cuerpo hoja-ayuda"><div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button></div><h2>${t("creditosT")}</h2><p>${esc(t("creditosS"))}</p><ul class="creditos">${(SRG.creditosFotos?SRG.creditosFotos():[]).map(c=>`<li><a href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.t)}</a> · ${esc(c.a)} · ${esc(c.l)}</li>`).join("")}</ul><button class="btn pri ancho grande" data-cerrar>${t("listo")}</button></div>`);
$("#fRef").onchange=e=>ponerRef(e.target.value);
function ponerRef(v){S.ref=v;$("#fRef").value=v;
  if(REFS[v].p){S.refP=REFS[v].p;renderGuia();if(mapa){renderMapa();mapa.flyTo(S.refP,v=="centro"?14:12,{duration:.8})}}
  else if(v=="toque"){toast(t("tocaMapa"));location.hash="mapa"}
  else{try{navigator.geolocation.getCurrentPosition(p=>{S.refP=[p.coords.latitude,p.coords.longitude];renderGuia();if(mapa){renderMapa();mapa.flyTo(S.refP,14)}},()=>{toast(t("sinGps"))},{timeout:8000})}catch(err){toast(t("sinGps"))}}}
$("#bComo").onclick=()=>{abrirHoja(`<div class="f-cuerpo modal-como" style="margin-top:0;border-radius:0"><div class="f-top" style="position:static;justify-content:flex-end;margin-bottom:8px"><button data-cerrar aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><h2>${t("comoT")}</h2><ol>${t("comoTxt").map((x,i)=>`<li><b>${[45,30,15,10][i]}%</b><span>${esc(x)}</span></li>`).join("")}</ol><p>${esc(t("comoFin"))}</p></div>`)};

/* ---------- mapa ---------- */
let mapa=null,grupo=null,capaG=null,zonas=null,yoM=null,marcas={},tilesOk=false,obsCards=null;
function tiles(m){return L.tileLayer(`https://api.maptiler.com/maps/${C.ESTILO_MAPA}/256/{z}/{x}/{y}.png?key=${C.MAPTILER_KEY}`,{maxZoom:19,attribution:'<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">&copy; OpenStreetMap</a>'}).addTo(m)}
function iniciarMapa(){if(mapa)return;if(!window.L||!L.markerClusterGroup){cargarL().then(()=>{if(window.L&&S.vista=="mapa")iniciarMapa()});return}
  mapa=L.map("mapa",{zoomControl:false,attributionControl:true}).setView(S.refP,14);
  const tl=tiles(mapa);tl.on("tileload",()=>{if(!tilesOk){tilesOk=true;$("#mapaWrap").classList.remove("sin");$("#notaMapa")?.remove();zonas.clearLayers()}});
  zonas=L.layerGroup().addTo(mapa);
  setTimeout(()=>{if(tilesOk)return;$("#mapaWrap").classList.add("sin");const n=document.createElement("div");n.className="nota-mapa";n.id="notaMapa";n.textContent=t("notaMapa");$("#mapaWrap").appendChild(n);setTimeout(()=>n.remove(),9000);
    [["Valle Grande",[-34.78,-68.49]],["Cañón del Atuel",[-34.875,-68.55]],["Los Reyunos",[-34.585,-68.64]],["El Nihuil",[-35.045,-68.68]],["Rama Caída",[-34.66,-68.39]],["Las Paredes",[-34.63,-68.43]]].forEach(([n,p])=>L.tooltip({permanent:true,direction:"center",className:"zona"}).setLatLng(p).setContent(n).addTo(zonas))},4500);
  grupo=L.markerClusterGroup?L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:46,spiderfyOnMaxZoom:true,iconCreateFunction:c=>L.divIcon({className:"",html:`<div class="grupo"><span>${c.getChildCount()}</span></div>`,iconSize:[46,46]})}):L.layerGroup();
  grupo.addTo(mapa);capaG=L.layerGroup().addTo(mapa);
  yoM=L.marker(S.refP,{icon:L.divIcon({className:"",html:'<div class="yo"></div>',iconSize:[20,20],iconAnchor:[10,10]}),interactive:false,zIndexOffset:-500}).addTo(mapa);
  mapa.on("click",e=>{if(S.ref=="toque"){S.refP=[e.latlng.lat,e.latlng.lng];renderMapa();renderGuia()}});
  $("#yoBtn").onclick=()=>{toast(t("buscandoUbic"));try{navigator.geolocation.getCurrentPosition(p=>{S.ref="gps";S.refP=[p.coords.latitude,p.coords.longitude];renderMapa();renderGuia();mapa.flyTo(S.refP,14)},()=>{S.ref="toque";toast(t("sinGps"))},{timeout:8000})}catch(e){S.ref="toque";toast(t("sinGps"))}};
  renderMapa(true)}
function pinIcon(x,act){if(x.g)return L.divIcon({className:"pinw",html:`<div class="pin gratis${act?" act":""}"><i style="--c:${RUBROS.gratis.c}">${ico("gratis",13)}</i></div>`,iconSize:[40,40],iconAnchor:[20,40]});
  const lbl=x.p.n?"★ "+fmt(x.p.bay,1):x.l.precio?precioCorto(x.l.precio.ars):RUBROS[x.l.rubro][S.lang];
  return L.divIcon({className:"pinw",html:`<div class="pin${act?" act":""}"><i style="--c:${RUBROS[x.l.rubro].c}">${ico(x.l.rubro,13)}</i>${esc(lbl)}</div>`,iconSize:[120,40],iconAnchor:[60,40]})}
function renderMapa(encuadrar){if(!mapa)return;const it=S.rubro=="gratis"?[]:lista(),g=gratisLista();grupo.clearLayers();capaG.clearLayers();marcas={};
  for(const x of it){const m=L.marker([x.l.lat,x.l.lng],{icon:pinIcon(x,S.act==x.l.id),title:x.l.nombre,riseOnHover:true});m.on("click",()=>activar(x.l.id,true));m._x=x;marcas[x.l.id]=m;grupo.addLayer(m)}
  for(const x of g){const m=L.marker([x.g.lat,x.g.lng],{icon:pinIcon(x,S.act==x.g.id),title:x.g.nombre});m.on("click",()=>activar(x.g.id,true));m._x=x;marcas[x.g.id]=m;capaG.addLayer(m)}
  yoM.setLatLng(S.refP);
  $("#mapaCards").innerHTML=it.map(x=>`<button class="mcard" data-mc="${esc(x.l.id)}"><span class="mini">${portada(x.l,"m",330)}</span><span><h3>${esc(x.l.nombre)}</h3><span class="meta">${estrHTML(x.p)}</span><div class="meta">${esc(RUBROS[x.l.rubro][S.lang])} · ${kmTxt(x.p.d)}${x.p.ab===true?" · "+t("abierto"):x.p.ab===false?" · "+t("cerrado"):""}</div></span></button>`).join("")
    +g.map(x=>`<button class="mcard" data-mc="${x.g.id}" data-gr="1"><span class="mini">${SRG.arte({id:x.g.id,arte:x.g.arte},{salt:"m"})}${imgF(SRG.fotoGratis?SRG.fotoGratis(x.g.id,330):"")}</span><span><h3>${esc(x.g.nombre)}</h3><div class="meta">${t("gratisB")} · ${kmTxt(x.d)}</div></span></button>`).join("");
  if(obsCards)obsCards.disconnect();
  const t0=Date.now();obsCards=new IntersectionObserver(es=>{if(Date.now()-t0<800)return;for(const e of es)if(e.isIntersecting&&!activar.desdePin)activar(e.target.dataset.mc,false)},{root:$("#mapaCards"),threshold:.75});
  $$("#mapaCards .mcard").forEach(c=>obsCards.observe(c));
  if(encuadrar){const P=[...it.map(x=>[x.l.lat,x.l.lng]),...g.map(x=>[x.g.lat,x.g.lng])];const cerca=P.filter(p=>km(S.refP,p)<8);const usar=cerca.length>=2&&(S.rubro=="todo"||cerca.length==P.length)?cerca:P;if(usar.length)mapa.fitBounds(L.latLngBounds(usar).pad(.18),{maxZoom:15,paddingBottomRight:[0,120]})}}
function activar(id,desdePin){const prev=S.act;S.act=id;for(const k of[prev,id]){const m=marcas[k];if(m)m.setIcon(pinIcon(m._x,k==id))}
  $$("#mapaCards .mcard").forEach(c=>c.classList.toggle("act",c.dataset.mc==id));
  const m=marcas[id];
  if(desdePin){activar.desdePin=true;$(`#mapaCards [data-mc="${CSS.escape(id)}"]`)?.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"});setTimeout(()=>activar.desdePin=false,700)}
  else if(m){if(grupo.getVisibleParent&&grupo.getVisibleParent(m)!==m)mapa.flyTo(m.getLatLng(),Math.max(mapa.getZoom(),16),{duration:.6});else if(!mapa.getBounds().pad(-.15).contains(m.getLatLng()))mapa.panTo(m.getLatLng())}}
$("#mapaCards").addEventListener("click",e=>{const b=e.target.closest(".mcard");if(!b)return;b.dataset.gr?abrirG(b.dataset.mc):abrir(b.dataset.mc)});

/* ---------- ficha del local ---------- */
let fichaPorHash=false,miniF=null;
function abrirHoja(html,onScroll){const h=$("#fichaHoja");h.innerHTML=html;h.scrollTop=0;$("#ficha").classList.add("on");$("#ficha").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";setTimeout(()=>h.focus(),50);h.onscroll=onScroll||null}
function cerrarHoja(){if(!$("#ficha").classList.contains("on"))return;SRG.voz&&SRG.voz.parar();$("#ficha").classList.remove("on");$("#ficha").setAttribute("aria-hidden","true");document.body.style.overflow="";clearTimeout(abrir.tm);if(miniF){try{miniF.remove()}catch(e){}miniF=null}
  if(/^#(local|qr)-/.test(location.hash)){if(fichaPorHash){fichaPorHash=false;history.back()}else history.replaceState(null,"","#"+S.vista)}}
$("#ficha").addEventListener("click",e=>{if(e.target.closest("[data-cerrar]"))cerrarHoja()});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!(SRG.nav&&SRG.nav.abierta()))cerrarHoja()});
function distrib(l,p){const d=[0,0,0,0,0];const base=l.rev||{n:0,s:0};if(base.n){const avg=base.s/base.n;const w=[1,2,3,4,5].map(k=>Math.exp(-((k-avg)**2)/.9));const sw=w.reduce((a,b)=>a+b);w.forEach((x,i)=>d[i]+=Math.round(x/sw*base.n))}for(const r of resUsuarios(l.id))d[r.e-1]++;return d}
const colAv = s => ["#E0612F","#0E9C95","#8E2450","#3F5FA8","#B9831C","#3E9B57"][Math.floor(hash(s)*6)];
function abrir(id){const l=todos().find(x=>x.id==id);if(!l)return;
  if(location.hash!=="#local-"+id&&location.hash!=="#qr-"+id){fichaPorHash=true;history.pushState(null,"","#local-"+id)}
  contar(id,"ficha");
  const M=medias(todos()),p=puntaje(l,M),R=resenasDe(id),verif=S.qr==id,dist=distrib(l,p),mx=Math.max(1,...dist);
  const wa=l.wa?`https://wa.me/${encodeURIComponent(l.wa)}?text=${encodeURIComponent(t("waMsg")(l.nombre))}`:"#";
  const tel=l.tel?"tel:"+encodeURIComponent(l.tel):"#",ruta=`https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;
  const desc=(l.desc&&(l.desc[S.lang]||l.desc.es))||"",{d:hoy}=ahora();
  const horas=l.horario&&l.horario.length?[1,2,3,4,5,6,0].map(d=>{const r=l.horario.filter(x=>x.d.includes(d));return`<div class="${d==hoy?"hoy":""}"><span>${t("dias")[d]}</span><span>${r.length?r.some(x=>x.a==x.c)?t("h24"):r.map(x=>x.a+" – "+x.c).join(" · "):t("cerradoDia")}</span></div>`}).join(""):`<p>${t("sinHorario")}</p>`;
  const logo=l.logo&&/^(data:image\/|https:\/\/|assets\/)/.test(l.logo)?`<img class="f-logo" src="${esc(l.logo)}" alt="Logo de ${esc(l.nombre)}">`:"";
  abrirHoja(`<div class="f-portada">${l.foto&&/^(data:image\/|https:\/\/)/.test(l.foto)?imgF(l.foto,0):SRG.arte(l,{salt:"f"})+imgF(SRG.fotoDe?SRG.fotoDe(l,960):"",0)}
   <div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button><div><button id="fCopiar" aria-label="${t("compartir")}"><svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></button>${corazon(l.id)}</div></div></div>
  <div class="f-cuerpo">${logo}
   <div class="etis" style="position:static;margin-bottom:10px">${etisFoto(l,p,"",1).replace(/^<div class="etis">|<\/div>$/g,"")}</div>
   <h2>${esc(l.nombre)}</h2><p class="f-sub">${esc(RUBROS[l.rubro][S.lang])} · ${kmTxt(p.d)} · ${esc(REFS[S.ref]?.[S.lang]||"")}</p>
   ${l.verif?`<p class="f-verif"><b>✓ ${t("verificado")}</b> ${esc(t("verifExp")(fechaTxt(l.verif)))}</p>`:""}
   <button class="btn escuchar" id="fEscuchar" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>${t("escuchar")}</span></button>
   <div class="f-rapidos">
    <div class="rap"><small>${t("opiniones")}</small><b>${p.n?"★ "+fmt(p.bay,1)+" "+t("deCinco"):"—"}</b><small>${p.n?t("res")(p.n):t("sinRes")}</small></div>
    <div class="rap ${p.ab===true?"ok":p.ab===false?"no":""}"><small>${t("hoy")}</small><b>${p.ab==null?t("sinHorario"):(p.ab?t("abierto"):t("cerrado"))}</b>${cambio(l,p.ab)?`<small>${esc(cambio(l,p.ab))}</small>`:""}</div>
    ${l.precio?`<div class="rap"><small>${esc(l.precio[S.lang]||l.precio.es||t("precio"))}</small><b>${precioCorto(l.precio.ars)}</b><small>${S.lang=="en"?"ARS "+fmt(l.precio.ars):"≈ "+usdTxt(l.precio.ars)}</small></div>`:""}
    ${l.telVis||l.tel?`<div class="rap"><small>${S.lang=="es"?"Teléfono":"Phone"}</small><b style="font-size:1rem">${esc(l.telVis||l.tel)}</b></div>`:""}
   </div>
   <section class="f-sec"><h3>${t("sobre")}</h3><p>${esc(desc)}</p></section>
   ${(l.at||[]).filter(k=>ATRIB[k]).length?`<section class="f-sec"><h3>${t("bueno")}</h3><ul class="atrib">${l.at.filter(k=>ATRIB[k]).map(k=>`<li><span aria-hidden="true">${ATRIB[k].i}</span>${esc(ATRIB[k][S.lang])}</li>`).join("")}</ul></section>`:""}
   <section class="f-sec"><h3>${t("horarios")}</h3><div class="horas">${horas}</div></section>
   <section class="f-sec"><h3>${t("ubicacion")}</h3><div class="f-mapa" id="fMapa"></div></section>
   <section class="f-sec"><h3>${t("resenas")}</h3>
    <div class="puntaje"><div><div class="grande">${fmt(p.bay,1)}</div><div class="estrellas-fila estr">${[1,2,3,4,5].map(i=>`<span style="opacity:${i<=Math.round(p.bay)?1:.25}">${STAR}</span>`).join("")}</div><small style="color:var(--mute)">${p.n?t("res")(p.n):t("sinRes")}</small></div>
     <div class="barras">${[5,4,3,2,1].map(k=>`<div><span>${k}</span><i><b data-w="${dist[k-1]/mx*100}"></b></i><span>${dist[k-1]}</span></div>`).join("")}</div></div>
    <p class="expl">${esc(t("puntExp")(p.prom!=null?fmt(p.prom,1):"–",p.n,fmt(p.m,1)))}</p>
    ${R.slice(0,10).map(r=>`<div class="resena"><div class="q"><span class="av-res" style="background:${colAv(r.a||r.id)}">${esc((r.a||"?").trim().charAt(0).toUpperCase()||"?")}</span><span><b>${esc(r.a||(S.lang=="es"?"Anónimo":"Anonymous"))}</b><small>${"★".repeat(r.e)} · ${esc(r.f)}</small></span>${r.v?`<span class="ver">✓ ${t("verif")}</span>`:""}</div><p>${esc(r.t)}</p></div>`).join("")}
    <form class="form-res" id="fRes"><h4>${t("dejar")}</h4>${verif?`<span class="ver" style="margin:0;justify-self:start">✓ ${t("verifNota")}</span>`:""}
     <p class="lbl-est">${t("cuantasEst")}</p><div class="estrellas-in" id="estr">${[1,2,3,4,5].map(i=>`<button type="button" data-e="${i}" aria-label="${i}">${STAR}</button>`).join("")}</div>
     <label class="campo">${t("comentario")}<textarea id="rT" maxlength="500"></textarea></label>
     <label class="campo">${t("tuNombre")}<input id="rA" maxlength="40" autocomplete="given-name"></label>
     <button class="btn osc" type="submit">${t("enviar")}</button></form></section>
   <div class="f-acc"><a class="btn wa" data-c="wa" href="${esc(wa)}" target="_blank" rel="noopener">${WA}<span>WhatsApp</span></a>
    ${l.tel?`<a class="btn tel" data-c="tel" href="${esc(tel)}"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg><span>${t("llamar")}</span></a>`:""}
    <button class="btn pri" data-c="ruta" id="fLlegar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-8-8 18-2-8-8-2Z"/></svg><span>${t("irAqui")}</span></button></div>
  </div>`,()=>{const h=$("#fichaHoja"),img=h.querySelector(".f-portada .foto")||h.querySelector(".f-portada .arte");if(img)img.style.transform=`translateY(${h.scrollTop*.35}px)`});
  setTimeout(()=>$$("#fichaHoja .barras b").forEach(b=>b.style.width=b.dataset.w+"%"),250);
  let est=0;$("#estr").onclick=e=>{const b=e.target.closest("button");if(!b)return;est=+b.dataset.e;$$("#estr button").forEach(x=>x.classList.toggle("on",+x.dataset.e<=est))};
  $("#fRes").onsubmit=async e=>{e.preventDefault();if(!est)return toast(t("elegiEst"));const ya=LS.get("yaRes",[]);if(ya.includes(id))return toast(t("yaRes"));
    const r={id:"r"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),local:id,e:est,t:$("#rT").value.trim().slice(0,500),a:$("#rA").value.trim().slice(0,40),f:hoyStr(),v:verif?1:0,l:S.lang};
    await guardarRes(r);ya.push(id);LS.set("yaRes",ya);toast(t("graciasRes"));const y=$("#fichaHoja").scrollTop;abrir(id);$("#fichaHoja").scrollTop=y;renderInicio()};
  $$("#fichaHoja [data-c]").forEach(a=>a.addEventListener("click",ev=>{contar(id,a.dataset.c);if(a.dataset.c=="ruta"){ev.preventDefault();irA({id,nombre:l.nombre,lat:l.lat,lng:l.lng});return}if(l.demo){ev.preventDefault();toast(t("numEj"))}}));
  $("#fEscuchar").onclick=e=>{const c=cambio(l,p.ab);SRG.voz&&SRG.voz.alternar([l.nombre+".",RUBROS[l.rubro][S.lang]+", "+t("aMenos")(kmTxt(p.d))+".",
    p.ab==null?t("sinHorario"):(p.ab?t("abiertoYa"):t("cerradoYa"))+(c?", "+c:"")+".",p.n?fmt(p.bay,1)+" "+t("deCinco")+", "+t("res")(p.n)+".":"",
    l.precio?(l.precio[S.lang]||l.precio.es||t("precio"))+": "+precioTxt(l.precio.ars).replace("≈","")+".":"",desc,
    (l.at||[]).filter(k=>ATRIB[k]).length?t("bueno")+": "+l.at.filter(k=>ATRIB[k]).map(k=>ATRIB[k][S.lang]).join(", ")+".":""].filter(Boolean).join(" "),e.currentTarget)};
  $("#fCopiar").onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split("#")[0]+"#local-"+id);toast(t("copiado"))}catch(e){toast("#local-"+id)}};
  clearTimeout(abrir.tm);abrir.tm=setTimeout(()=>cargarL().then(()=>{if(!window.L||!$("#fMapa")||!$("#ficha").classList.contains("on"))return;try{if(miniF)miniF.remove();miniF=L.map("fMapa",{zoomControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,touchZoom:false,attributionControl:false}).setView([l.lat,l.lng],15);tiles(miniF);
    if(!tilesOk)$("#fMapa").style.background="repeating-linear-gradient(0deg,transparent 0 39px,var(--line) 39px 40px),repeating-linear-gradient(90deg,transparent 0 39px,var(--line) 39px 40px)";
    L.marker([l.lat,l.lng],{icon:pinIcon({l,p},true)}).addTo(miniF)}catch(e){console.warn(e)}}),420)}
function abrirG(id){const g=GRATIS.find(x=>x.id==id);if(!g)return;const d=km(S.refP,[g.lat,g.lng]);
  abrirHoja(`<div class="f-portada">${SRG.arte({id:g.id,arte:g.arte},{salt:"f"})}${imgF(SRG.fotoGratis?SRG.fotoGratis(g.id,960):"",0)}<div class="f-top"><button data-cerrar class="volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t("volver")}</span></button></div></div>
   <div class="f-cuerpo"><div class="etis" style="position:static;margin-bottom:10px"><span class="eti gratis">${t("gratisB")}</span></div><h2>${esc(g.nombre)}</h2><p class="f-sub">${kmTxt(d)} · ${esc(REFS[S.ref]?.[S.lang]||"")}</p>
   <section class="f-sec"><p>${esc(g.desc[S.lang])}</p><p class="expl">${esc(t("gratisS"))}</p></section>
   <div class="f-acc"><button class="btn pri" style="flex:1" id="gLlegar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-8-8 18-2-8-8-2Z"/></svg><span>${t("irAqui")}</span></button></div></div>`,()=>{const h=$("#fichaHoja"),img=h.querySelector(".f-portada .foto")||h.querySelector(".f-portada .arte");if(img)img.style.transform=`translateY(${h.scrollTop*.35}px)`});$("#gLlegar").onclick=()=>irA({id:g.id,gratis:1,nombre:g.nombre,lat:g.lat,lng:g.lng})}

/* ---------- datos compartidos (db de Claude) con respaldo local ---------- */
let db=null,ses=LS.get("ses",null);if(!ses){ses=Math.random().toString(36).slice(2,10);LS.set("ses",ses)}
const pend={};let tPend=null;
function contar(id,tipo){const k=id+"|"+hoyStr();const c=S.clicsLoc[k]||(S.clicsLoc[k]={local:id,fecha:hoyStr(),ficha:0,wa:0,tel:0,ruta:0});c[tipo]++;LS.set("clics",S.clicsLoc);pend[k]=c;clearTimeout(tPend);tPend=setTimeout(subirClics,1500)}
async function subirClics(){if(!db)return;for(const k of Object.keys(pend)){const c=pend[k];delete pend[k];try{await db.collection("clics").doc(`${c.local}_${c.fecha}_${ses}`.replace(/[^\w.~:@+-]/g,"-")).set({...c,ses})}catch(e){}}}
async function guardarRes(r){if(db){try{await db.collection("resenas").doc(r.id).set(r);S.resDb.push(r);return}catch(e){}}S.resLoc.push(r);LS.set("res",S.resLoc)}
async function guardarLocal(l){if(db){try{await db.collection("locales").doc(l.id).set(l);const i=S.extra.findIndex(x=>x.id==l.id);if(i>=0)S.extra[i]=l;else S.extra.push(l);return"db"}catch(e){}}const i=S.locLoc.findIndex(x=>x.id==l.id);if(i>=0)S.locLoc[i]=l;else S.locLoc.push(l);LS.set("locales",S.locLoc);return"local"}
async function borrarLocal(id){if(db){try{await db.collection("locales").doc(id).delete()}catch(e){}}S.locLoc=S.locLoc.filter(x=>x.id!=id);LS.set("locales",S.locLoc);S.extra=S.extra.filter(x=>x.id!=id)}
async function borrarRes(id){if(db){try{await db.collection("resenas").doc(id).delete()}catch(e){}}S.resDb=S.resDb.filter(r=>r.id!=id);S.resLoc=S.resLoc.filter(r=>r.id!=id);LS.set("res",S.resLoc)}
async function guardarConfig(){if(db){try{await db.doc("config/general").set({usd:S.usd,paleta:document.documentElement.dataset.paleta})}catch(e){}}}
async function guardarUsd(v){S.usd=v;LS.set("usd",v);await guardarConfig()}
async function guardarPaleta(p){LS.set("paleta",paleta(p));await guardarConfig()}
let tRefresco=null;const refrescar=()=>{clearTimeout(tRefresco);tRefresco=setTimeout(()=>{renderInicio();if(mapa)renderMapa();if(S.vista=="panel"&&SRG.panel)SRG.panel.refrescar()},250)};
async function conectar(){try{if(!window.claude||!claude.use)return;db=await claude.use("db");if(!db)return;S.modo="db";
  db.collection("locales").onSnapshot(s=>{S.extra=s.docs.map(d=>d.data());refrescar()},()=>{});
  db.collection("resenas").limit(1000).onSnapshot(s=>{S.resDb=s.docs.map(d=>d.data());refrescar()},()=>{});
  db.collection("clics").limit(1000).onSnapshot(s=>{S.clicsDb=s.docs.map(d=>d.data());if(S.vista=="panel"&&SRG.panel)SRG.panel.refrescar()},()=>{});
  db.doc("config/general").onSnapshot(s=>{if(!s.exists)return;const d=s.data();if(+d.usd>0)S.usd=+d.usd;if(d.paleta){paleta(d.paleta);LS.set("paleta",d.paleta)}refrescar()},()=>{});
  if(S.vista=="panel"&&SRG.panel)SRG.panel.refrescar()}catch(e){db=null;S.modo="local"}}

/* ---------- rutas ---------- */
function mostrar(v){if(S.vista!=v){const n=$(`.vista[data-vista="${v}"]`);if(n){n.classList.remove("entra");void n.offsetWidth;n.classList.add("entra")}}S.vista=v;document.body.dataset.vista=v;$$(".vista").forEach(s=>s.hidden=s.dataset.vista!=v);$$("[data-v]").forEach(a=>a.classList.toggle("activo",a.dataset.v==v));
  if(v=="mapa"){iniciarMapa();setTimeout(()=>{mapa&&mapa.invalidateSize()},60)}
  if(v=="lista")renderGuia();if(v=="guardados")renderGuardados();if(v=="panel"&&SRG.panel)cargarL().then(()=>S.vista=="panel"&&SRG.panel.render());if(v=="sumate"&&SRG.sumate)SRG.sumate.render();parallax()}
function ruta(){const h=decodeURIComponent(location.hash.slice(1));
  if(h.startsWith("local-")||h.startsWith("qr-")){if(h.startsWith("qr-"))S.qr=h.slice(3);if(!document.body.dataset.vista)mostrar("explorar");abrir(h.replace(/^(local|qr)-/,""));return}
  if($("#ficha").classList.contains("on")){$("#ficha").classList.remove("on");$("#ficha").setAttribute("aria-hidden","true");document.body.style.overflow="";fichaPorHash=false}
  const rAnt=S.rubro;if(h=="lista"||h.startsWith("lista-")){const r=h.slice(6);S.rubro=RUBROS[r]?r:"todo"}
  const v=["explorar","mapa","guardados","panel","sumate"].includes(h)?h:h=="guia"||h=="lista"||h.startsWith("lista-")?"lista":"explorar";const cambia=v!=S.vista||!document.body.dataset.vista||rAnt!=S.rubro;if(cambia||v!="lista")mostrar(v);if(cambia)scrollTo({top:0,behavior:"instant"})}
addEventListener("hashchange",ruta);
addEventListener("resize",()=>{clearTimeout(ruta.rz);ruta.rz=setTimeout(()=>{if(mapa&&S.vista=="mapa")mapa.invalidateSize()},150)});

/* ---------- ajustes ---------- */
$("#bIdioma").onclick=()=>{S.lang=S.lang=="es"?"en":"es";LS.set("lang",S.lang);renderTodo()};
$("#bLetra").onclick=()=>{const v=!LS.get("letra",false);LS.set("letra",v);letra(v);toast(t(v?"letraG":"letraN"));if(mapa)mapa.invalidateSize()};
setInterval(()=>{if(S.vista=="explorar"&&!document.hidden)renderInicio()},5*60*1000);

/* API para el panel */
SRG.api = {cargarL,irA,S,$,$$,esc,fmt,toast,hoyStr,todos,lista,puntaje,medias,agg,resUsuarios,portada,ico,km,LS,t,kmTxt,revelar,contar,guardarPaleta,
  guardarLocal,borrarLocal,borrarRes,guardarUsd,abrirHoja,cerrarHoja,abrirG,irLista,fechaTxt,iniciarTiles:tiles,tilesOk:()=>tilesOk,db:()=>db,refrescar,renderTodo,abierto};

renderTodo();ruta();conectar();
})();
