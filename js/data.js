/* =====================================================================
   San Rafael GPS · DATOS
   Para sumar un local a mano, copiá un bloque { ... } de BASE.
   Lo más cómodo es cargarlo desde el Panel de locales (#panel).
   - lat / lng: en Google Maps, clic derecho sobre el lugar → primera línea
   - wa: WhatsApp con código de país, sin + ni espacios (ej: 5492604419845)
   - horario: lista de turnos {d:[días 0=dom..6=sáb], a:"apertura", c:"cierre"}
              si a == c el local abre las 24 h esos días
   - arte: ilustración de portada mientras el local no tenga foto
   - demo:1 marca los locales de EJEMPLO (se muestran con la etiqueta "Ejemplo")
   ===================================================================== */
window.SRG = window.SRG || {};
(() => {
const L5 = [1,2,3,4,5], TODOS = [0,1,2,3,4,5,6], MAS = [2,3,4,5,6,0];
const h = (d,a,c) => ({d,a,c});

SRG.CONFIG = {
  MAPTILER_KEY: "5h9K7PacGgLMY55F2XJu",
  ESTILO_MAPA: "basic-v2",
  CENTRO: [-34.6177, -68.3301],
  USD_DEFECTO: 1450,          /* supuesto: pesos por dólar; se cambia en el panel */
  PRIOR_RESENAS: 10,          /* ranking: reseñas "previas" con el promedio del rubro */
  PESOS: {calidad:.45, cercania:.30, abierto:.15, novedad:.10},
  DIAS_NUEVO: 30, DIAS_FIN_IMPULSO: 60,
  /* SUPUESTO: WhatsApp del equipo para las solicitudes de "Sumate". Hoy usa el de Excursiones Ahora: cambialo por el de San Rafael GPS. */
  CONTACTO_WA: "5492604419845",
  /* Servicio de rutas para "Cómo llegar" dentro de la app (OSRM de FOSSGIS, gratis, uso razonable).
     Para producción conviene uno propio o pago. {perfil} = car | foot | bike */
  RUTAS_URL: "https://routing.openstreetmap.de/routed-{perfil}/route/v1/driving/{desde};{hasta}?overview=full&geometries=geojson&steps=true",
  PALETA: "atuel"   /* atuel | malbec | atardecer (se cambia desde el panel) */
};

SRG.PLANES = [
  {id:"basico",nombre:"Básico",precio:5000,pleno:15000,items:{es:["Ficha con fotos, horario y precios","Pin en el mapa y en el buscador","Botón de WhatsApp, Llamar y Cómo llegar","Estadísticas de clics todos los meses"],en:["Listing with photos, hours and prices","Pin on the map and in search","WhatsApp, Call and Directions buttons","Monthly click stats"]}},
  {id:"destacado",nombre:"Destacado",precio:12000,pleno:35000,top:1,items:{es:["Todo lo del Básico","Lugar en la franja Destacados del inicio","Etiqueta de publicidad clara para el turista"],en:["Everything in Basic","Spot in the Featured strip","Clearly labelled as an ad"]}},
  {id:"premium",nombre:"Premium",precio:25000,pleno:70000,items:{es:["Todo lo del Destacado","Primero en la franja Destacados","QR impreso para reseñas verificadas","Fotos profesionales (a coordinar)"],en:["Everything in Featured","First in the Featured strip","Printed QR for verified reviews","Pro photos (to be arranged)"]}}
];

SRG.RUBROS = {
  comer:{es:"Comer",en:"Eat",c:"#E0612F",sub:{es:"Parrillas, cafés y heladerías",en:"Grills, cafés and ice cream"}},
  dormir:{es:"Dormir",en:"Stay",c:"#3F5FA8",sub:{es:"Hoteles, cabañas y hostels",en:"Hotels, cabins and hostels"}},
  excursiones:{es:"Excursiones",en:"Tours",c:"#0E9C95",sub:{es:"Rafting, cabalgatas y paseos",en:"Rafting, rides and trips"}},
  bodegas:{es:"Bodegas",en:"Wineries",c:"#8E2450",sub:{es:"Visitas y degustaciones",en:"Tours and tastings"}},
  comercios:{es:"Comercios",en:"Shops",c:"#B9831C",sub:{es:"Regionales, vinotecas y más",en:"Local goods, wine shops and more"}},
  gratis:{es:"Gratis",en:"Free",c:"#3E9B57",sub:{es:"Diques, cañón y plazas",en:"Dams, canyon and squares"}}
};

SRG.REFS = {
  centro:{p:[-34.6177,-68.3301],es:"Centro",en:"Downtown"},
  valle:{p:[-34.80,-68.50],es:"Valle Grande",en:"Valle Grande"},
  canon:{p:[-34.86,-68.53],es:"Cañón del Atuel",en:"Atuel Canyon"},
  gps:{es:"Mi ubicación",en:"My location"},
  toque:{es:"Un punto del mapa",en:"A point on the map"}
};

/* Excursiones Ahora: datos reales del mapa original. Horario, precio y fotos: a confirmar con los dueños. */
SRG.BASE = [
 {id:"excursiones-ahora",nombre:"Excursiones Ahora",rubro:"excursiones",logo:"assets/excursiones-ahora.png",plan:"basico",alta:"2026-12-04",arte:"canon",
  desc:{es:"Empresa familiar que desde hace 12 años se dedica al turismo receptivo. Atendida por sus propios dueños y por personal con 15 años de experiencia en la actividad turística. Leg. 15.547.",en:"Family-run inbound tour company with 12 years in business, run by its owners and staff with 15 years of experience in tourism. License 15.547."},
  tel:"+542604419845",telVis:"+54 9 260 441-9845",wa:"5492604419845",lat:-34.6133001,lng:-68.3378192,horario:[],precio:null,rev:{n:0,s:0},tags:"excursion tour agencia atuel valle grande traslados"},
 {id:"ej-parrilla-alamo",demo:1,nombre:"Parrilla El Álamo",rubro:"comer",arte:"asado",plan:"destacado",alta:"2026-09-10",desc:{es:"Asado a la leña, chivito y vinos de la zona. Patio con parra y fuego a la vista.",en:"Wood-fired grill, goat kid and local wines. Vine-covered patio with an open fire."},lat:-34.6152,lng:-68.3352,horario:[h(MAS,"12:00","15:30"),h(MAS,"20:00","00:30")],precio:{ars:18000,es:"Plato principal desde",en:"Mains from"},rev:{n:41,s:183},tags:"asado parrilla chivito carne"},
 {id:"ej-cafe-plaza",demo:1,nombre:"Café de la Plaza Vieja",rubro:"comer",arte:"cafe",plan:"basico",alta:"2026-11-22",desc:{es:"Desayunos, tortas caseras y café de especialidad frente a la plaza.",en:"Breakfasts, homemade cakes and specialty coffee by the square."},lat:-34.6181,lng:-68.3292,horario:[h(TODOS,"07:30","21:00")],precio:{ars:6500,es:"Desayuno desde",en:"Breakfast from"},rev:{n:3,s:15},tags:"cafe desayuno merienda torta brunch"},
 {id:"ej-pizzeria-rueda",demo:1,nombre:"Pizzería Rueda Libre",rubro:"comer",arte:"pizza",plan:"basico",alta:"2026-06-02",desc:{es:"Pizza a la piedra y empanadas mendocinas. Delivery al centro.",en:"Stone-baked pizza and Mendoza-style empanadas. Downtown delivery."},lat:-34.6205,lng:-68.3268,horario:[h(TODOS,"19:30","01:00")],precio:{ars:12000,es:"Pizza grande desde",en:"Large pizza from"},rev:{n:64,s:262},tags:"pizza empanadas delivery"},
 {id:"ej-heladeria-nevado",demo:1,nombre:"Heladería Nevado",rubro:"comer",arte:"helado",plan:"basico",alta:"2026-10-28",desc:{es:"Helado artesanal con sabores de la región: membrillo, nuez y Malbec.",en:"Artisan ice cream with regional flavours: quince, walnut and Malbec."},lat:-34.6169,lng:-68.3318,horario:[h(TODOS,"11:00","00:00")],precio:{ars:5000,es:"Cuarto kilo",en:"Quarter kilo"},rev:{n:12,s:56},tags:"helado postre"},
 {id:"ej-bodegon-acequia",demo:1,nombre:"Bodegón La Acequia",rubro:"comer",arte:"pastas",plan:"premium",alta:"2026-07-15",desc:{es:"Cocina de olla, pastas caseras y menú del día al mediodía.",en:"Home-style stews, fresh pasta and a lunch set menu."},lat:-34.6121,lng:-68.3255,horario:[h(L5,"12:00","16:00"),h([5,6],"20:30","00:00")],precio:{ars:14000,es:"Menú del día",en:"Set lunch"},rev:{n:27,s:113},tags:"pastas menu del dia bodegon"},
 {id:"ej-hotel-diamante",demo:1,nombre:"Hotel Diamante Centro",rubro:"dormir",arte:"hotel",plan:"destacado",alta:"2026-05-20",desc:{es:"Hotel de 3 estrellas a dos cuadras de la plaza. Pileta, desayuno y cochera.",en:"3-star hotel two blocks from the square. Pool, breakfast and parking."},lat:-34.6160,lng:-68.3280,horario:[h(TODOS,"00:00","00:00")],precio:{ars:85000,es:"Habitación doble por noche desde",en:"Double room per night from"},rev:{n:88,s:361},tags:"hotel alojamiento pileta"},
 {id:"ej-cabanas-rio",demo:1,nombre:"Cabañas Río Abajo",rubro:"dormir",arte:"cabana",plan:"basico",alta:"2026-11-28",desc:{es:"Cabañas para 4 a 6 personas sobre el río Atuel, en Valle Grande.",en:"Cabins for 4 to 6 people on the Atuel river in Valle Grande."},lat:-34.8050,lng:-68.4960,horario:[h(TODOS,"08:00","22:00")],precio:{ars:120000,es:"Cabaña por noche desde",en:"Cabin per night from"},rev:{n:1,s:5},tags:"cabañas valle grande rio familia"},
 {id:"ej-hostel-bicis",demo:1,nombre:"Hostel Las Bicis",rubro:"dormir",arte:"hostel",plan:"basico",alta:"2026-03-11",desc:{es:"Camas en dormi y privadas. Prestamos bicis para recorrer bodegas.",en:"Dorm beds and private rooms. Free bikes to ride to the wineries."},lat:-34.6214,lng:-68.3335,horario:[h(TODOS,"00:00","00:00")],precio:{ars:22000,es:"Cama en dormi desde",en:"Dorm bed from"},rev:{n:35,s:154},tags:"hostel mochilero bici barato"},
 {id:"ej-posada-membrillos",demo:1,nombre:"Posada Los Membrillos",rubro:"dormir",arte:"posada",plan:"basico",alta:"2026-08-01",desc:{es:"Casa de campo entre viñedos, a 10 minutos del centro. Desayuno incluido.",en:"Country house among vineyards, 10 minutes from downtown. Breakfast included."},lat:-34.6350,lng:-68.3700,horario:[h(TODOS,"08:00","22:00")],precio:{ars:95000,es:"Habitación doble desde",en:"Double room from"},rev:{n:9,s:43},tags:"posada campo viñedos desayuno"},
 {id:"ej-rafting-canon",demo:1,nombre:"Rafting Cañón Rojo",rubro:"excursiones",arte:"rafting",plan:"destacado",alta:"2026-10-05",desc:{es:"Rafting en el río Atuel, nivel apto para familias. Incluye traje y fotos.",en:"Family-friendly rafting on the Atuel river. Wetsuit and photos included."},lat:-34.8120,lng:-68.5040,horario:[h(TODOS,"09:00","19:00")],precio:{ars:35000,es:"Por persona desde",en:"Per person from"},rev:{n:52,s:241},tags:"rafting atuel aventura agua valle grande"},
 {id:"ej-cabalgatas",demo:1,nombre:"Cabalgatas Puesto Viejo",rubro:"excursiones",arte:"cabalgata",plan:"basico",alta:"2026-11-15",desc:{es:"Cabalgatas de 2 horas y de día completo con asado de campo.",en:"2-hour and full-day horseback rides with a country barbecue."},lat:-34.6550,lng:-68.4300,horario:[h(MAS,"09:00","18:00")],precio:{ars:28000,es:"2 horas por persona",en:"2 hours per person"},rev:{n:4,s:19},tags:"caballo cabalgata campo"},
 {id:"ej-bici-vinedos",demo:1,nombre:"Bici Tour Viñedos",rubro:"excursiones",arte:"vinedo",plan:"basico",alta:"2026-04-22",desc:{es:"Recorrido guiado en bici por tres bodegas, con degustación.",en:"Guided bike ride to three wineries, with tastings."},lat:-34.6190,lng:-68.3390,horario:[h(L5,"09:30","17:30")],precio:{ars:30000,es:"Por persona",en:"Per person"},rev:{n:18,s:79},tags:"bici bicicleta vino tour"},
 {id:"ej-bodega-acequias",demo:1,nombre:"Bodega Tres Acequias",rubro:"bodegas",arte:"vinedo",plan:"premium",alta:"2026-02-14",desc:{es:"Visitas guiadas cada hora y degustación de cuatro vinos entre viñedos con vista a la cordillera.",en:"Hourly guided tours and a four-wine tasting among vineyards facing the Andes."},lat:-34.6020,lng:-68.3950,horario:[h(L5,"10:00","18:00"),h([6],"10:00","14:00")],precio:{ars:15000,es:"Visita con degustación",en:"Tour with tasting"},rev:{n:73,s:328},tags:"vino degustacion malbec visita"},
 {id:"ej-familia-ortiga",demo:1,nombre:"Bodega Familia Ortiga",rubro:"bodegas",arte:"barricas",plan:"basico",alta:"2026-11-30",desc:{es:"Bodega boutique familiar. Visitas con reserva y picada.",en:"Small family winery. Tours by booking, with a cheese & charcuterie board."},lat:-34.6420,lng:-68.3550,horario:[h(MAS,"11:00","19:00")],precio:{ars:20000,es:"Visita con picada",en:"Tour with platter"},rev:{n:2,s:10},tags:"bodega boutique picada"},
 {id:"ej-champanera",demo:1,nombre:"Champañera del Sur",rubro:"bodegas",arte:"espumante",plan:"basico",alta:"2026-01-09",desc:{es:"Espumantes por método tradicional. Visita a la cava.",en:"Traditional-method sparkling wines. Cellar tour."},lat:-34.5960,lng:-68.3420,horario:[h(L5,"09:00","17:00")],precio:{ars:9000,es:"Visita",en:"Tour"},rev:{n:46,s:198},tags:"espumante champagne cava"},
 {id:"ej-regionales",demo:1,nombre:"Regionales La Tranquera",rubro:"comercios",arte:"regionales",plan:"basico",alta:"2026-06-30",desc:{es:"Dulces, aceite de oliva, frutos secos y artesanías.",en:"Preserves, olive oil, nuts and crafts."},lat:-34.6172,lng:-68.3306,horario:[h(MAS,"09:00","13:00"),h(MAS,"17:00","21:30")],precio:null,rev:{n:21,s:94},tags:"regalos dulces aceite artesanias souvenir"},
 {id:"ej-farmacia",demo:1,nombre:"Farmacia Centro 24 h",rubro:"comercios",arte:"farmacia",plan:"basico",alta:"2026-03-01",desc:{es:"Abierta las 24 horas. Atención a obras sociales.",en:"Open 24 hours."},lat:-34.6190,lng:-68.3310,horario:[h(TODOS,"00:00","00:00")],precio:null,rev:{n:8,s:34},tags:"farmacia remedios 24 horas"},
 {id:"ej-equipos-atuel",demo:1,nombre:"Alquiler de Equipos Atuel",rubro:"comercios",arte:"kayak",plan:"basico",alta:"2026-11-26",desc:{es:"Alquiler de kayaks, carpas y equipo de camping en Valle Grande.",en:"Kayak, tent and camping gear rental in Valle Grande."},lat:-34.7990,lng:-68.4990,horario:[h(TODOS,"08:30","20:00")],precio:{ars:25000,es:"Kayak por día",en:"Kayak per day"},rev:{n:0,s:0},tags:"kayak camping alquiler"},
 {id:"ej-vinoteca",demo:1,nombre:"Vinoteca El Corcho",rubro:"comercios",arte:"vinoteca",plan:"destacado",alta:"2026-09-28",desc:{es:"Vinos de San Rafael y envíos a todo el país.",en:"San Rafael wines, shipping nationwide."},lat:-34.6140,lng:-68.3310,horario:[h(MAS,"10:00","14:00"),h(MAS,"17:30","22:00")],precio:null,rev:{n:15,s:69},tags:"vino vinoteca regalo"}
];

/* Atractivos gratuitos: ubicación APROXIMADA, verificar antes de lanzar */
SRG.GRATIS = [
 {id:"g-plaza",nombre:"Plaza San Martín",lat:-34.6177,lng:-68.3301,arte:"plaza",desc:{es:"El corazón de la ciudad: punto de encuentro, ferias y paseo bajo los árboles.",en:"The heart of town: meeting point, fairs and shady strolls."}},
 {id:"g-valle",nombre:"Dique Valle Grande",lat:-34.795,lng:-68.508,arte:"lago",desc:{es:"Miradores sobre el embalse turquesa donde empieza el cañón.",en:"Viewpoints over the turquoise reservoir where the canyon begins."}},
 {id:"g-canon",nombre:"Cañón del Atuel",lat:-34.86,lng:-68.535,arte:"canon",desc:{es:"Recorrido escénico por la ruta 173 entre formaciones rojas. El tramo de ripio requiere cuidado.",en:"Scenic drive on Route 173 through red rock formations. Mind the gravel stretch."}},
 {id:"g-reyunos",nombre:"Dique Los Reyunos",lat:-34.60,lng:-68.64,arte:"lago",desc:{es:"Lago entre montañas, ideal para ver el atardecer.",en:"Mountain lake, great at sunset."}},
 {id:"g-nihuil",nombre:"Embalse El Nihuil",lat:-35.03,lng:-68.68,arte:"lago",desc:{es:"Gran lago con playas y deportes de viento.",en:"Large lake with beaches and wind sports."}}
];

/* Reseñas de EJEMPLO (solo para locales de ejemplo) */
SRG.RES_EJ = [
 {id:"x1",local:"ej-parrilla-alamo",e:5,t:"El chivito, impecable. Atención rápida aunque estaba lleno.",a:"Lucía (ejemplo)",f:"2026-11-28",v:1},
 {id:"x2",local:"ej-parrilla-alamo",e:4,t:"Great food, a bit noisy on Saturday night.",a:"Tom (example)",f:"2026-11-20",v:0},
 {id:"x3",local:"ej-cafe-plaza",e:5,t:"Las medialunas son las mejores del centro.",a:"Martín (ejemplo)",f:"2026-12-01",v:1},
 {id:"x4",local:"ej-rafting-canon",e:5,t:"Fuimos con chicos de 9 y 12 años, súper seguro y divertido.",a:"Carla (ejemplo)",f:"2026-11-30",v:1},
 {id:"x5",local:"ej-bodega-acequias",e:4,t:"Linda visita, el guía explicó todo muy bien.",a:"Diego (ejemplo)",f:"2026-11-18",v:0},
 {id:"x6",local:"ej-cabanas-rio",e:5,t:"Se escucha el río toda la noche. Volvemos seguro.",a:"Ana (ejemplo)",f:"2026-12-02",v:1},
 {id:"x7",local:"ej-hotel-diamante",e:4,t:"Muy bien ubicado, la pileta un lujo en enero.",a:"Paula (ejemplo)",f:"2026-11-25",v:0}
];

SRG.TX = {
 es:{
  saludo:{m:"Buen día",t:"Buenas tardes",n:"Buenas noches"},heroT:"Descubrí San Rafael",heroS:"Bodegas, cañones, ríos y los mejores lugares para comer y dormir. Reservá directo por WhatsApp.",
  buscar:"¿Qué buscás? Rafting, parrilla, bodega…",explorar:"Explorar",mapa:"Mapa",guardados:"Guardados",panel:"Panel",
  abiertoCerca:"Abierto ahora",abiertoCercaS:"Los mejores lugares abiertos en este momento",destacados:"Destacados",destacadosS:"Espacios publicitarios. No cambian el orden de la guía.",
  gratisT:"Escapadas gratis",gratisS:"Paisajes que no cuestan nada · ubicación aproximada",todos:"Toda la guía",todosS:"Ordenada con un ranking justo: nadie paga para subir.",
  todo:"Todo",abiertoAhora:"Abierto ahora",cercaDe:"Cerca de",ordRec:"Recomendados",ordCerca:"Más cerca",ordPunt:"Mejor puntuados",
  lugares:n=>n+(n==1?" lugar":" lugares"),abierto:"Abierto",cerrado:"Cerrado",cierra:x=>"Cierra "+x,abre:x=>"Abre "+x,sinHorario:"Horario a confirmar",nuevo:"Recién llegado",ejemplo:"Ejemplo",pub:"Publicidad",gratisB:"Gratis",
  sinRes:"Sin reseñas aún",res:n=>n+(n==1?" reseña":" reseñas"),wa:"Reservar por WhatsApp",llamar:"Llamar",ruta:"Cómo llegar",compartir:"Copiar link",
  sobre:"Sobre el lugar",horarios:"Horarios",ubicacion:"Ubicación",precio:"Precios",hoy:"Hoy",h24:"Abierto 24 h",cerradoDia:"Cerrado",
  puntJusto:"Puntaje justo",puntExp:(m,n,b)=>n?`Promedio real ${m} de ${n} reseñas. Hasta juntar más opiniones lo acercamos al promedio del rubro (${b}), así un local nuevo no queda arriba ni abajo por una sola reseña.`:`Todavía sin reseñas: usamos el promedio del rubro (${b}).`,
  resenas:"Reseñas",verif:"Visita verificada",dejar:"Contá tu experiencia",tuNombre:"Tu nombre (opcional)",comentario:"¿Qué te pareció?",enviar:"Publicar reseña",verifNota:"Llegaste por el QR del local: tu reseña sale como visita verificada.",
  graciasRes:"¡Gracias! Tu reseña ya está publicada.",yaRes:"Ya dejaste una reseña para este lugar.",elegiEst:"Elegí de 1 a 5 estrellas.",
  waMsg:n=>`Hola ${n}, los encontré en San Rafael GPS y quiero consultar.`,numEj:"Es un local de ejemplo: el número no es real. El clic se contó igual.",
  sinGps:"Tu navegador no compartió la ubicación. Elegí una zona o tocá el mapa.",tocaMapa:"Tocá el mapa para marcar dónde estás.",vacio:"No encontramos lugares con esos filtros.",vacioG:"Todavía no guardaste lugares. Tocá el corazón de cualquier tarjeta.",
  guardadosT:"Tus lugares guardados",guardadosS:"Se guardan en este teléfono.",guardado:"Guardado en tus lugares",quitado:"Quitado de tus lugares",copiado:"Link copiado",
  comoT:"Cómo ordenamos la guía",comoTxt:["Calidad de las reseñas, con un ajuste justo para que pocas opiniones no definan todo.","Cercanía a vos o a la zona que elijas.","Si está abierto en este momento.","Un impulso para locales nuevos: 30 días completos y se apaga a los 60."],comoFin:"Si dos lugares empatan, el orden entre ellos rota cada día. Los espacios pagos solo aparecen en Destacados.",
  avisoEj:"Salvo Excursiones Ahora, los locales, reseñas, precios y horarios de esta versión son de ejemplo.",notaMapa:"Vista previa sin calles. El mapa de calles aparece al abrir la web desde la carpeta o publicada en su dominio.",
  desde:"desde",km:"km",verMapa:"Ver en el mapa",verTodo:"Ver todo",soyLocal:"¿Tenés un local? Sumate",cats:"¿Qué tenés ganas de hacer?",enMapaN:n=>n+" en el mapa",
  dias:["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"],resultados:"Resultados",enter:"Ver todos los resultados",
  sumaLocal:"Sumá tu local",sumate:"Sumate",ctaT:"¿Tenés un local en San Rafael?",ctaS:"Aparecé en la guía y recibí consultas por WhatsApp",
  irAqui:"Cómo llegar",nvHasta:"Ruta hasta",auto:"Auto",pie:"A pie",bici:"Bici",calculando:"Calculando la ruta…",llegaste:"¡Llegaste!",llegasteS:"Disfrutá. Después contanos cómo te fue.",dejarRes:"Dejar reseña",
  centrar:"Centrar",verPasos:"Ver pasos",ocultarPasos:"Ocultar pasos",otraApp:"Abrir en otra app",sinUbic:"No pudimos usar tu ubicación: calculamos desde {z}. Tocá el mapa para cambiar el punto de partida.",
  sinRuta:"El servicio de rutas no respondió: te mostramos la dirección en línea recta y una distancia estimada.",partida:"Salís desde",tuUbic:"tu ubicación",llegadaA:h=>"Llegada "+h,min:"min",
  nv:{depart:"Salí",arrive:"Llegaste a destino",turn:"Doblá",cont:"Seguí",rot:"En la rotonda tomá la salida",merge:"Incorporate",por:"por",en:"en",der:"derecho",
    mod:{left:"a la izquierda",right:"a la derecha","slight left":"levemente a la izquierda","slight right":"levemente a la derecha","sharp left":"cerrado a la izquierda","sharp right":"cerrado a la derecha",straight:"derecho",uturn:"en U"}}},
 en:{
  saludo:{m:"Good morning",t:"Good afternoon",n:"Good evening"},heroT:"Discover San Rafael",heroS:"Wineries, canyons, rivers and the best places to eat and stay. Book straight on WhatsApp.",
  buscar:"What are you after? Rafting, grill, winery…",explorar:"Explore",mapa:"Map",guardados:"Saved",panel:"Panel",
  abiertoCerca:"Open now",abiertoCercaS:"The best places open right now",destacados:"Featured",destacadosS:"Paid placements. They never change the guide's order.",
  gratisT:"Free getaways",gratisS:"Scenery that costs nothing · approximate location",todos:"The full guide",todosS:"Ranked fairly: nobody pays to move up.",
  todo:"All",abiertoAhora:"Open now",cercaDe:"Near",ordRec:"Recommended",ordCerca:"Nearest",ordPunt:"Top rated",
  lugares:n=>n+(n==1?" place":" places"),abierto:"Open",cerrado:"Closed",cierra:x=>"Closes "+x,abre:x=>"Opens "+x,sinHorario:"Hours to be confirmed",nuevo:"New here",ejemplo:"Sample",pub:"Ad",gratisB:"Free",
  sinRes:"No reviews yet",res:n=>n+(n==1?" review":" reviews"),wa:"Book on WhatsApp",llamar:"Call",ruta:"Directions",compartir:"Copy link",
  sobre:"About",horarios:"Opening hours",ubicacion:"Location",precio:"Prices",hoy:"Today",h24:"Open 24 h",cerradoDia:"Closed",
  puntJusto:"Fair score",puntExp:(m,n,b)=>n?`Actual average ${m} from ${n} reviews. Until it gets more, we pull it toward the category average (${b}) so one review can't make or break a new place.`:`No reviews yet: we use the category average (${b}).`,
  resenas:"Reviews",verif:"Verified visit",dejar:"Share your experience",tuNombre:"Your name (optional)",comentario:"How was it?",enviar:"Post review",verifNota:"You came from this place's QR code: your review is marked as a verified visit.",
  graciasRes:"Thanks! Your review is live.",yaRes:"You already reviewed this place.",elegiEst:"Pick 1 to 5 stars.",
  waMsg:n=>`Hi ${n}, I found you on San Rafael GPS and I'd like to ask something.`,numEj:"This is a sample place: the number isn't real. The click was still counted.",
  sinGps:"Your browser didn't share your location. Pick an area or tap the map.",tocaMapa:"Tap the map to mark where you are.",vacio:"No places match those filters.",vacioG:"No saved places yet. Tap the heart on any card.",
  guardadosT:"Your saved places",guardadosS:"Stored on this phone.",guardado:"Saved to your places",quitado:"Removed from your places",copiado:"Link copied",
  comoT:"How we rank the guide",comoTxt:["Review quality, fairly adjusted so a handful of reviews can't decide everything.","Distance from you or the area you pick.","Whether it's open right now.","A boost for new places: full for 30 days, gone by day 60."],comoFin:"Ties rotate daily. Paid placements only show up under Featured.",
  avisoEj:"Except Excursiones Ahora, places, reviews, prices and hours in this version are sample data.",notaMapa:"Preview without streets. The street map shows when the site is opened from its folder or published on its domain.",
  desde:"from",km:"km",verMapa:"Show on map",verTodo:"See all",soyLocal:"Own a business? Join us",cats:"What do you feel like doing?",enMapaN:n=>n+" on the map",
  dias:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],resultados:"Results",enter:"See all results",
  sumaLocal:"List your business",sumate:"Join",ctaT:"Own a business in San Rafael?",ctaS:"Get listed and receive WhatsApp enquiries",
  irAqui:"Directions",nvHasta:"Route to",auto:"Car",pie:"Walk",bici:"Bike",calculando:"Calculating route…",llegaste:"You've arrived!",llegasteS:"Enjoy. Tell us how it went afterwards.",dejarRes:"Leave a review",
  centrar:"Recenter",verPasos:"Show steps",ocultarPasos:"Hide steps",otraApp:"Open in another app",sinUbic:"We couldn't use your location: routing from {z}. Tap the map to change the starting point.",
  sinRuta:"The routing service didn't answer: showing the straight-line direction and an estimated distance.",partida:"Starting from",tuUbic:"your location",llegadaA:h=>"Arrive "+h,min:"min",
  nv:{depart:"Head out",arrive:"You have arrived",turn:"Turn",cont:"Continue",rot:"At the roundabout take exit",merge:"Merge",por:"on",en:"onto",der:"straight",
    mod:{left:"left",right:"right","slight left":"slightly left","slight right":"slightly right","sharp left":"sharp left","sharp right":"sharp right",straight:"straight",uturn:"U-turn"}}}
};
})();
