/* =====================================================================
   San Rafael GPS · SUMATE (#sumate)
   Página para vender la suscripción a los locales: beneficios, planes,
   preguntas frecuentes y formulario que arma el mensaje de WhatsApp al equipo.
   Cada solicitud también queda guardada y aparece en el Panel.
   ===================================================================== */
(() => {
const A = SRG.api, C = SRG.CONFIG, {$, $$, esc, fmt, S, toast} = A;
const es = () => S.lang == "es";
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
const B = [
 ['<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',"Te encuentran","Turistas que buscan dónde comer, dormir o salir te ven en el mapa, el buscador y por rubro.","Tourists find you","Visitors looking for food, stays or tours see you on the map, in search and by category."],
 ['<path d="M21 12a9 9 0 1 1-4-7.5L21 3v5h-5"/>',"Te escriben directo","El botón de WhatsApp manda la consulta a tu teléfono. Sin comisiones por reserva.","They message you directly","The WhatsApp button sends enquiries to your phone. No booking commissions."],
 ['<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',"Ves tus números","Cada mes te mandamos cuántos turistas vieron tu ficha y cuántos te contactaron.","See your numbers","Every month you get how many tourists viewed your listing and contacted you."],
 ['<path d="M12 3 4 7v6c0 4.5 3.4 7.7 8 8 4.6-.3 8-3.5 8-8V7Z"/><path d="m9 12 2 2 4-4"/>',"Ranking justo","Nadie compra el primer puesto: se ordena por reseñas, cercanía y si estás abierto.","Fair ranking","Nobody buys the top spot: order depends on reviews, distance and opening hours."]
];
const FAQ = [
 ["¿Cobran comisión por cada reserva?","No. Pagás solo la cuota mensual. Las reservas y los pagos los manejás vos por WhatsApp.","Do you charge a commission per booking?","No. You only pay the monthly fee. You handle bookings and payments yourself on WhatsApp."],
 ["¿Puedo pagar para salir primero en la guía?","No. Los planes pagos aparecen en la franja Destacados, marcada como publicidad. El orden de la guía depende de las reseñas, la cercanía y el horario.","Can I pay to rank first?","No. Paid plans appear in the Featured strip, labelled as ads. The guide's order depends on reviews, distance and opening hours."],
 ["¿Cómo funcionan las reseñas?","Las dejan los turistas. Si entran por el QR de tu local, salen como visita verificada. Un local nuevo no queda arriba ni abajo por una sola reseña.","How do reviews work?","Tourists leave them. If they come from your QR code they're marked as verified visits. One review can't make or break a new place."],
 ["¿Puedo darme de baja cuando quiera?","Sí, el plan es mes a mes. (Supuesto de esta versión: confirmalo con el equipo.)","Can I cancel anytime?","Yes, plans are month to month. (Assumption in this version: confirm with the team.)"],
 ["¿Qué necesito para empezar?","Fotos del local, horario, precios de referencia y tu WhatsApp. Nosotros armamos la ficha en español e inglés.","What do I need to start?","Photos, opening hours, reference prices and your WhatsApp. We build the listing in Spanish and English."]
];

function render(){const L=A.todos(),semana=new Date(Date.now()-7*864e5).toISOString().slice(0,10);
  const clics=(S.clicsDb.length?S.clicsDb:Object.values(S.clicsLoc)).filter(c=>c&&c.fecha>=semana);
  const vistas=clics.reduce((a,c)=>a+(+c.ficha||0),0),contactos=clics.reduce((a,c)=>a+(+c.wa||0)+(+c.tel||0)+(+c.ruta||0),0);
  const precio=n=>S.cur=="USD"?"US$ "+fmt(Math.max(1,Math.round(n/S.usd))):"$ "+fmt(n);
  $("#v-sumate").innerHTML=`<div class="sm-hero"><div><div><h1>${es()?"Sumá tu local a la guía de San Rafael":"Put your business on San Rafael's guide"}</h1>
    <p>${es()?"Aparecé donde los turistas deciden a dónde ir. Te escriben directo por WhatsApp y cada mes ves cuántos te encontraron.":"Show up where tourists decide where to go. They message you on WhatsApp and every month you see how many found you."}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn claro" href="#smForm">${es()?"Quiero sumarme":"I want to join"}</a><a class="btn" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.4)" href="#smPlanes">${es()?"Ver planes":"See plans"}</a></div></div>
    <div class="sm-num"><div><b>${L.length}</b><small>${es()?"locales en la guía":"places listed"}</small></div><div><b>${SRG.GRATIS.length}</b><small>${es()?"atractivos gratis":"free attractions"}</small></div><div><b>${fmt(vistas)}</b><small>${es()?"fichas vistas esta semana":"listing views this week"}</small></div><div><b>${fmt(contactos)}</b><small>${es()?"contactos esta semana":"contacts this week"}</small></div></div></div></div>
   <section class="banda"><div class="beneficios">${B.map(b=>`<div class="benef rev"><i><svg viewBox="0 0 24 24">${b[0]}</svg></i><h3>${es()?b[1]:b[3]}</h3><p>${es()?b[2]:b[4]}</p></div>`).join("")}</div></section>
   <section class="banda"><div class="cab-sec"><h2>${es()?"Así de fácil":"Easy as"}</h2></div><div class="pasos">
    <div class="paso rev"><b>${es()?"Nos escribís":"Message us"}</b><p>${es()?"Completás el formulario y te contactamos por WhatsApp.":"Fill in the form and we'll reach out on WhatsApp."}</p></div>
    <div class="paso rev"><b>${es()?"Armamos tu ficha":"We build your listing"}</b><p>${es()?"Fotos, horario, precios y ubicación, en español e inglés.":"Photos, hours, prices and location, in Spanish and English."}</p></div>
    <div class="paso rev"><b>${es()?"Recibís consultas":"Get enquiries"}</b><p>${es()?"Los turistas te escriben y vos ves tus números cada mes.":"Tourists message you and you see your numbers monthly."}</p></div></div></section>
   <section class="banda" id="smPlanes"><div class="cab-sec"><div><h2>${es()?"Planes de lanzamiento":"Launch plans"}</h2><p>${es()?"Precio especial de enero a marzo 2027. Por mes, sin comisiones.":"Special price January to March 2027. Monthly, no commissions."}</p></div></div>
    <div class="planes-sm">${SRG.PLANES.map(p=>`<div class="plan-sm rev ${p.top?"top":""}">${p.top?`<span class="tag">${es()?"El más elegido":"Most popular"}</span>`:""}<h3>${p.nombre}</h3><div class="precio">${precio(p.precio)} <small>/${es()?"mes":"month"}</small></div><small style="color:var(--mute)">${es()?"Después":"Then"} ${precio(p.pleno)}/${es()?"mes":"month"}</small><ul>${p.items[S.lang].map(i=>`<li>${esc(i)}</li>`).join("")}</ul><button class="btn ${p.top?"pri":""}" data-plan="${p.id}">${es()?"Elegir":"Choose"} ${p.nombre}</button></div>`).join("")}</div></section>
   <section class="banda"><div class="gr2">
    <div><div class="cab-sec"><h2>${es()?"Preguntas frecuentes":"FAQ"}</h2></div><div class="faq">${FAQ.map(f=>`<details><summary>${es()?f[0]:f[2]}</summary><p>${es()?f[1]:f[3]}</p></details>`).join("")}</div></div>
    <form class="form-sm" id="smForm"><h2 style="font-size:1.5rem">${es()?"Quiero sumar mi local":"I want to list my business"}</h2>
     <label class="campo">${es()?"Nombre del local":"Business name"} *<input id="smN" required maxlength="60"></label>
     <div class="dos"><label class="campo">${es()?"Rubro":"Category"}<select id="smR">${Object.keys(SRG.RUBROS).filter(r=>r!="gratis").map(r=>`<option value="${r}">${SRG.RUBROS[r][S.lang]}</option>`).join("")}</select></label>
      <label class="campo">Plan<select id="smP">${SRG.PLANES.map(p=>`<option value="${p.id}">${p.nombre}</option>`).join("")}<option value="">${es()?"Todavía no sé":"Not sure yet"}</option></select></label></div>
     <div class="dos"><label class="campo">${es()?"Tu nombre":"Your name"} *<input id="smA" required maxlength="40" autocomplete="name"></label><label class="campo">WhatsApp *<input id="smW" required inputmode="tel" maxlength="20" autocomplete="tel"></label></div>
     <label class="campo">${es()?"Algo más que quieras contarnos":"Anything else"}<textarea id="smM" maxlength="300"></textarea></label>
     <button class="btn wa-btn" type="submit">${WA}${es()?"Enviar por WhatsApp":"Send on WhatsApp"}</button>
     <small style="color:var(--mute)">${es()?"Se abre WhatsApp con el mensaje listo. También guardamos tu solicitud para responderte.":"WhatsApp opens with the message ready. We also save your request so we can reply."}</small></form></div></section>
   <section class="banda" style="padding-bottom:120px;text-align:center"><a class="link" href="#panel">${es()?"¿Sos del equipo? Entrá al panel":"Team member? Open the panel"}</a></section>`;
  $$("#v-sumate [data-plan]").forEach(b=>b.onclick=()=>{$("#smP").value=b.dataset.plan;$("#smForm").scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>$("#smN").focus({preventScroll:true}),500)});
  $("#smForm").onsubmit=async e=>{e.preventDefault();const plan=SRG.PLANES.find(p=>p.id==$("#smP").value);
    const lead={id:"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),local:$("#smN").value.trim(),rubro:$("#smR").value,plan:plan?.id||"",nombre:$("#smA").value.trim(),wa:$("#smW").value.trim(),msg:$("#smM").value.trim(),f:new Date().toISOString().slice(0,16).replace("T"," ")};
    const txt=`Hola San Rafael GPS, quiero sumar mi local.\n• Local: ${lead.local}\n• Rubro: ${SRG.RUBROS[lead.rubro].es}\n• Plan: ${plan?plan.nombre:"a definir"}\n• Soy: ${lead.nombre} (${lead.wa})${lead.msg?"\n• "+lead.msg:""}`;
    await guardarLead(lead);toast(es()?"¡Listo! Abrimos WhatsApp con tu mensaje.":"Done! Opening WhatsApp with your message.");
    const a=document.createElement("a");a.href=`https://wa.me/${C.CONTACTO_WA}?text=${encodeURIComponent(txt)}`;a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove();e.target.reset()};
  A.revelar($("#v-sumate"))}
async function guardarLead(l){const db=A.db();if(db){try{await db.collection("solicitudes").doc(l.id).set(l);return}catch(e){}}const x=A.LS.get("solicitudes",[]);x.push(l);A.LS.set("solicitudes",x)}
SRG.sumate = {render};
if(S.vista=="sumate")render();
})();
