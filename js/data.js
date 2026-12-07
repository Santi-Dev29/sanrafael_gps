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
  PALETA: "atuel",  /* atuel | malbec | atardecer (se cambia desde el panel) */
  /* Clima de 3 días en el inicio: Open-Meteo, gratis y sin clave */
  CLIMA_URL: "https://api.open-meteo.com/v1/forecast?latitude=-34.6177&longitude=-68.3301&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FArgentina%2FMendoza&forecast_days=3",
  /* Dónde ver el estado oficial de las rutas (link del cuadro "Rutas") */
  RUTAS_OFICIAL: "https://sanrafaelturismo.gov.ar/"
};

/* ESTADO DE RUTAS: lo actualiza el equipo a mano. Cambiá "estado" y la fecha.
   estado: "ok" (transitable) | "precaucion" | "cortada" | "consultar" (sin dato confirmado) */
SRG.RUTAS = {
  fecha: "",   /* ej: "2026-12-05". Vacío = todavía sin datos cargados */
  lista: [
    {ruta:"RP 173",tramo:{es:"Valle Grande y Cañón del Atuel",en:"Valle Grande and Atuel Canyon"},estado:"consultar"},
    {ruta:"RN 143",tramo:{es:"Ruta nacional 143",en:"National Route 143"},estado:"consultar"},
    {ruta:"RP 220",tramo:{es:"Hacia El Sosneado",en:"To El Sosneado"},estado:"consultar"}
  ]
};

/* QUÉ OFRECE CADA LOCAL ("Bueno saber" en la ficha y filtros de la lista).
   En cada local: at:["tarjeta","dolares",...]. filtro:1 = aparece como filtro en la lista */
SRG.ATRIB = {
  efectivo:{es:"Efectivo",en:"Cash",i:"💵"},
  tarjeta:{es:"Tarjeta",en:"Cards",i:"💳",filtro:1},
  transferencia:{es:"Transferencia o QR",en:"Bank transfer or QR",i:"📲"},
  dolares:{es:"Acepta dólares",en:"Accepts US dollars",i:"💲",filtro:1},
  estacionamiento:{es:"Estacionamiento",en:"Parking",i:"🅿️",filtro:1},
  accesible:{es:"Accesible en silla de ruedas",en:"Wheelchair accessible",i:"♿",filtro:1},
  mascotas:{es:"Acepta mascotas",en:"Pets welcome",i:"🐕"},
  wifi:{es:"Wi-Fi",en:"Wi-Fi",i:"📶"},
  ingles:{es:"Atienden en inglés",en:"English spoken",i:"🗣️"},
  chicos:{es:"Bueno para chicos",en:"Kid friendly",i:"🧒"},
  reserva:{es:"Conviene reservar",en:"Booking recommended",i:"📅"}
};

/* RECORRIDOS ARMADOS: "San Rafael en 1, 2 o 3 días". El recorrido de 2 días = día 1 + día 2, y así.
   Cada parada lleva a un atractivo gratis (g:"id de GRATIS") o a la lista de un rubro (r:"comer").
   No apunta a un local puntual para no favorecer a nadie. */
SRG.RECORRIDOS = [
 {titulo:{es:"La ciudad y sus bodegas",en:"Downtown and wineries"},paradas:[
   {hora:{es:"Mañana",en:"Morning"},txt:{es:"Desayuno y paseo por la Plaza San Martín y la avenida Hipólito Yrigoyen.",en:"Breakfast and a walk around Plaza San Martín and Hipólito Yrigoyen avenue."},g:"g-plaza"},
   {hora:{es:"Mediodía",en:"Lunch"},txt:{es:"Almuerzo en el centro: parrilla, pastas o menú del día.",en:"Lunch downtown: grill, pasta or set menu."},r:"comer"},
   {hora:{es:"Tarde",en:"Afternoon"},txt:{es:"Visita y degustación en una bodega (conviene reservar por WhatsApp).",en:"Winery tour and tasting (book on WhatsApp)."},r:"bodegas"},
   {hora:{es:"Noche",en:"Evening"},txt:{es:"Productos regionales para llevar y cena tranquila.",en:"Local goods to take home and a relaxed dinner."},r:"comercios"}]},
 {titulo:{es:"Valle Grande y el Cañón del Atuel",en:"Valle Grande and the Atuel Canyon"},aviso:{es:"Antes de salir, mirá el estado de la ruta 173 arriba en el inicio.",en:"Before leaving, check Route 173 status on the home screen."},paradas:[
   {hora:{es:"Mañana",en:"Morning"},txt:{es:"Miradores del Dique Valle Grande (35 km, unos 40 minutos en auto).",en:"Valle Grande dam viewpoints (35 km, about 40 minutes by car)."},g:"g-valle"},
   {hora:{es:"Media mañana",en:"Late morning"},txt:{es:"Rafting, kayak o paseo en el río Atuel. Si no tenés auto, hay excursiones con traslado.",en:"Rafting, kayak or a boat ride on the Atuel. No car? Tours include transfers."},r:"excursiones"},
   {hora:{es:"Mediodía",en:"Lunch"},txt:{es:"Almuerzo en Valle Grande, a orillas del río.",en:"Lunch by the river in Valle Grande."},r:"comer"},
   {hora:{es:"Tarde",en:"Afternoon"},txt:{es:"Recorrido escénico por el Cañón del Atuel. Hay tramo de ripio: manejá despacio.",en:"Scenic drive through the Atuel Canyon. Part is gravel: drive slowly."},g:"g-canon"}]},
 {titulo:{es:"Lagos y atardecer",en:"Lakes and sunset"},paradas:[
   {hora:{es:"Mañana",en:"Morning"},txt:{es:"Cabalgata o bici entre viñedos y chacras.",en:"Horseback or bike ride through vineyards and farms."},r:"excursiones"},
   {hora:{es:"Mediodía",en:"Lunch"},txt:{es:"Almuerzo y helado en el centro.",en:"Lunch and ice cream downtown."},r:"comer"},
   {hora:{es:"Tarde",en:"Afternoon"},txt:{es:"Dique Los Reyunos: lago entre montañas, ideal para el atardecer.",en:"Los Reyunos dam: a mountain lake, great at sunset."},g:"g-reyunos"},
   {hora:{es:"Otra opción",en:"Alternative"},txt:{es:"Embalse El Nihuil, con playas y deportes de viento (80 km).",en:"El Nihuil reservoir, with beaches and wind sports (80 km)."},g:"g-nihuil"}]}
];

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
  comercios:{es:"Compras",en:"Shops",c:"#B9831C",sub:{es:"Productos regionales y vinotecas",en:"Local goods, wine shops and more"}},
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
 {id:"excursiones-ahora",nombre:"Excursiones Ahora",rubro:"excursiones",logo:"assets/excursiones-ahora.png",plan:"basico",alta:"2026-12-04",arte:"canon",verif:"2026-12-04",
  desc:{es:"Empresa familiar que desde hace 12 años se dedica al turismo receptivo. Atendida por sus propios dueños y por personal con 15 años de experiencia en la actividad turística. Leg. 15.547.",en:"Family-run inbound tour company with 12 years in business, run by its owners and staff with 15 years of experience in tourism. License 15.547."},
  tel:"+542604419845",telVis:"+54 9 260 441-9845",wa:"5492604419845",lat:-34.6133001,lng:-68.3378192,horario:[],precio:null,rev:{n:0,s:0},tags:"excursion tour agencia atuel valle grande traslados"},
 {id:"ej-parrilla-alamo",demo:1,at:["efectivo","tarjeta","transferencia","dolares","estacionamiento","chicos","reserva"],nombre:"Parrilla El Álamo",rubro:"comer",arte:"asado",plan:"destacado",alta:"2026-09-10",desc:{es:"Asado a la leña, chivito y vinos de la zona. Patio con parra y fuego a la vista.",en:"Wood-fired grill, goat kid and local wines. Vine-covered patio with an open fire."},lat:-34.6152,lng:-68.3352,horario:[h(MAS,"12:00","15:30"),h(MAS,"20:00","00:30")],precio:{ars:18000,es:"Plato principal desde",en:"Mains from"},rev:{n:41,s:183},tags:"asado parrilla chivito carne"},
 {id:"ej-cafe-plaza",demo:1,at:["efectivo","tarjeta","transferencia","wifi","accesible"],nombre:"Café de la Plaza Vieja",rubro:"comer",arte:"cafe",plan:"basico",alta:"2026-11-22",desc:{es:"Desayunos, tortas caseras y café de especialidad frente a la plaza.",en:"Breakfasts, homemade cakes and specialty coffee by the square."},lat:-34.6181,lng:-68.3292,horario:[h(TODOS,"07:30","21:00")],precio:{ars:6500,es:"Desayuno desde",en:"Breakfast from"},rev:{n:3,s:15},tags:"cafe desayuno merienda torta brunch"},
 {id:"ej-pizzeria-rueda",demo:1,at:["efectivo","transferencia","chicos"],nombre:"Pizzería Rueda Libre",rubro:"comer",arte:"pizza",plan:"basico",alta:"2026-06-02",desc:{es:"Pizza a la piedra y empanadas mendocinas. Delivery al centro.",en:"Stone-baked pizza and Mendoza-style empanadas. Downtown delivery."},lat:-34.6205,lng:-68.3268,horario:[h(TODOS,"19:30","01:00")],precio:{ars:12000,es:"Pizza grande desde",en:"Large pizza from"},rev:{n:64,s:262},tags:"pizza empanadas delivery"},
 {id:"ej-heladeria-nevado",demo:1,at:["efectivo","tarjeta","transferencia","accesible","chicos"],nombre:"Heladería Nevado",rubro:"comer",arte:"helado",plan:"basico",alta:"2026-10-28",desc:{es:"Helado artesanal con sabores de la región: membrillo, nuez y Malbec.",en:"Artisan ice cream with regional flavours: quince, walnut and Malbec."},lat:-34.6169,lng:-68.3318,horario:[h(TODOS,"11:00","00:00")],precio:{ars:5000,es:"Cuarto kilo",en:"Quarter kilo"},rev:{n:12,s:56},tags:"helado postre"},
 {id:"ej-bodegon-acequia",demo:1,at:["efectivo","tarjeta","mascotas"],nombre:"Bodegón La Acequia",rubro:"comer",arte:"pastas",plan:"premium",alta:"2026-07-15",desc:{es:"Cocina de olla, pastas caseras y menú del día al mediodía.",en:"Home-style stews, fresh pasta and a lunch set menu."},lat:-34.6121,lng:-68.3255,horario:[h(L5,"12:00","16:00"),h([5,6],"20:30","00:00")],precio:{ars:14000,es:"Menú del día",en:"Set lunch"},rev:{n:27,s:113},tags:"pastas menu del dia bodegon"},
 {id:"ej-hotel-diamante",demo:1,at:["tarjeta","transferencia","dolares","estacionamiento","wifi","ingles","accesible","reserva"],nombre:"Hotel Diamante Centro",rubro:"dormir",arte:"hotel",plan:"destacado",alta:"2026-05-20",desc:{es:"Hotel de 3 estrellas a dos cuadras de la plaza. Pileta, desayuno y cochera.",en:"3-star hotel two blocks from the square. Pool, breakfast and parking."},lat:-34.6160,lng:-68.3280,horario:[h(TODOS,"00:00","00:00")],precio:{ars:85000,es:"Habitación doble por noche desde",en:"Double room per night from"},rev:{n:88,s:361},tags:"hotel alojamiento pileta"},
 {id:"ej-cabanas-rio",demo:1,at:["efectivo","transferencia","dolares","estacionamiento","mascotas","chicos","reserva"],nombre:"Cabañas Río Abajo",rubro:"dormir",arte:"cabana",plan:"basico",alta:"2026-11-28",desc:{es:"Cabañas para 4 a 6 personas sobre el río Atuel, en Valle Grande.",en:"Cabins for 4 to 6 people on the Atuel river in Valle Grande."},lat:-34.8050,lng:-68.4960,horario:[h(TODOS,"08:00","22:00")],precio:{ars:120000,es:"Cabaña por noche desde",en:"Cabin per night from"},rev:{n:1,s:5},tags:"cabañas valle grande rio familia"},
 {id:"ej-hostel-bicis",demo:1,at:["efectivo","transferencia","dolares","wifi","ingles"],nombre:"Hostel Las Bicis",rubro:"dormir",arte:"hostel",plan:"basico",alta:"2026-03-11",desc:{es:"Camas en dormi y privadas. Prestamos bicis para recorrer bodegas.",en:"Dorm beds and private rooms. Free bikes to ride to the wineries."},lat:-34.6214,lng:-68.3335,horario:[h(TODOS,"00:00","00:00")],precio:{ars:22000,es:"Cama en dormi desde",en:"Dorm bed from"},rev:{n:35,s:154},tags:"hostel mochilero bici barato"},
 {id:"ej-posada-membrillos",demo:1,at:["tarjeta","transferencia","estacionamiento","wifi","reserva"],nombre:"Posada Los Membrillos",rubro:"dormir",arte:"posada",plan:"basico",alta:"2026-08-01",desc:{es:"Casa de campo entre viñedos, a 10 minutos del centro. Desayuno incluido.",en:"Country house among vineyards, 10 minutes from downtown. Breakfast included."},lat:-34.6350,lng:-68.3700,horario:[h(TODOS,"08:00","22:00")],precio:{ars:95000,es:"Habitación doble desde",en:"Double room from"},rev:{n:9,s:43},tags:"posada campo viñedos desayuno"},
 {id:"ej-rafting-canon",demo:1,at:["efectivo","transferencia","dolares","ingles","chicos","reserva"],nombre:"Rafting Cañón Rojo",rubro:"excursiones",arte:"rafting",plan:"destacado",alta:"2026-10-05",desc:{es:"Rafting en el río Atuel, nivel apto para familias. Incluye traje y fotos.",en:"Family-friendly rafting on the Atuel river. Wetsuit and photos included."},lat:-34.8120,lng:-68.5040,horario:[h(TODOS,"09:00","19:00")],precio:{ars:35000,es:"Por persona desde",en:"Per person from"},rev:{n:52,s:241},tags:"rafting atuel aventura agua valle grande"},
 {id:"ej-cabalgatas",demo:1,at:["efectivo","transferencia","chicos","reserva"],nombre:"Cabalgatas Puesto Viejo",rubro:"excursiones",arte:"cabalgata",plan:"basico",alta:"2026-11-15",desc:{es:"Cabalgatas de 2 horas y de día completo con asado de campo.",en:"2-hour and full-day horseback rides with a country barbecue."},lat:-34.6550,lng:-68.4300,horario:[h(MAS,"09:00","18:00")],precio:{ars:28000,es:"2 horas por persona",en:"2 hours per person"},rev:{n:4,s:19},tags:"caballo cabalgata campo"},
 {id:"ej-bici-vinedos",demo:1,at:["efectivo","tarjeta","ingles","reserva"],nombre:"Bici Tour Viñedos",rubro:"excursiones",arte:"vinedo",plan:"basico",alta:"2026-04-22",desc:{es:"Recorrido guiado en bici por tres bodegas, con degustación.",en:"Guided bike ride to three wineries, with tastings."},lat:-34.6190,lng:-68.3390,horario:[h(L5,"09:30","17:30")],precio:{ars:30000,es:"Por persona",en:"Per person"},rev:{n:18,s:79},tags:"bici bicicleta vino tour"},
 {id:"ej-bodega-acequias",demo:1,at:["tarjeta","dolares","estacionamiento","accesible","ingles","reserva"],nombre:"Bodega Tres Acequias",rubro:"bodegas",arte:"vinedo",plan:"premium",alta:"2026-02-14",desc:{es:"Visitas guiadas cada hora y degustación de cuatro vinos entre viñedos con vista a la cordillera.",en:"Hourly guided tours and a four-wine tasting among vineyards facing the Andes."},lat:-34.6020,lng:-68.3950,horario:[h(L5,"10:00","18:00"),h([6],"10:00","14:00")],precio:{ars:15000,es:"Visita con degustación",en:"Tour with tasting"},rev:{n:73,s:328},tags:"vino degustacion malbec visita"},
 {id:"ej-familia-ortiga",demo:1,at:["efectivo","transferencia","estacionamiento","reserva"],nombre:"Bodega Familia Ortiga",rubro:"bodegas",arte:"barricas",plan:"basico",alta:"2026-11-30",desc:{es:"Bodega boutique familiar. Visitas con reserva y picada.",en:"Small family winery. Tours by booking, with a cheese & charcuterie board."},lat:-34.6420,lng:-68.3550,horario:[h(MAS,"11:00","19:00")],precio:{ars:20000,es:"Visita con picada",en:"Tour with platter"},rev:{n:2,s:10},tags:"bodega boutique picada"},
 {id:"ej-champanera",demo:1,at:["tarjeta","estacionamiento","accesible"],nombre:"Champañera del Sur",rubro:"bodegas",arte:"espumante",plan:"basico",alta:"2026-01-09",desc:{es:"Espumantes por método tradicional. Visita a la cava.",en:"Traditional-method sparkling wines. Cellar tour."},lat:-34.5960,lng:-68.3420,horario:[h(L5,"09:00","17:00")],precio:{ars:9000,es:"Visita",en:"Tour"},rev:{n:46,s:198},tags:"espumante champagne cava"},
 {id:"ej-regionales",demo:1,at:["efectivo","tarjeta","transferencia","dolares"],nombre:"Regionales La Tranquera",rubro:"comercios",arte:"regionales",plan:"basico",alta:"2026-06-30",desc:{es:"Dulces, aceite de oliva, frutos secos y artesanías.",en:"Preserves, olive oil, nuts and crafts."},lat:-34.6172,lng:-68.3306,horario:[h(MAS,"09:00","13:00"),h(MAS,"17:00","21:30")],precio:null,rev:{n:21,s:94},tags:"regalos dulces aceite artesanias souvenir"},
 {id:"ej-farmacia",demo:1,at:["efectivo","tarjeta","accesible"],nombre:"Farmacia Centro 24 h",rubro:"comercios",arte:"farmacia",plan:"basico",alta:"2026-03-01",desc:{es:"Abierta las 24 horas. Atención a obras sociales.",en:"Open 24 hours."},lat:-34.6190,lng:-68.3310,horario:[h(TODOS,"00:00","00:00")],precio:null,rev:{n:8,s:34},tags:"farmacia remedios 24 horas"},
 {id:"ej-equipos-atuel",demo:1,at:["efectivo","transferencia","estacionamiento"],nombre:"Alquiler de Equipos Atuel",rubro:"comercios",arte:"kayak",plan:"basico",alta:"2026-11-26",desc:{es:"Alquiler de kayaks, carpas y equipo de camping en Valle Grande.",en:"Kayak, tent and camping gear rental in Valle Grande."},lat:-34.7990,lng:-68.4990,horario:[h(TODOS,"08:30","20:00")],precio:{ars:25000,es:"Kayak por día",en:"Kayak per day"},rev:{n:0,s:0},tags:"kayak camping alquiler"},
 {id:"ej-vinoteca",demo:1,at:["efectivo","tarjeta","transferencia","dolares"],nombre:"Vinoteca El Corcho",rubro:"comercios",arte:"vinoteca",plan:"destacado",alta:"2026-09-28",desc:{es:"Vinos de San Rafael y envíos a todo el país.",en:"San Rafael wines, shipping nationwide."},lat:-34.6140,lng:-68.3310,horario:[h(MAS,"10:00","14:00"),h(MAS,"17:30","22:00")],precio:null,rev:{n:15,s:69},tags:"vino vinoteca regalo"}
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
 letra:"Letra",
  verificado:"Verificado",verifExp:f=>`Lo visitamos en persona${f?" el "+f:""}: el lugar existe y los datos de contacto son correctos.`,
  escuchar:"Escuchar",detener:"Detener",noVoz:"Este teléfono no puede leer en voz alta.",bueno:"Bueno saber",masFiltros:"Que acepte o tenga:",
  hoyT:"Hoy en San Rafael",hoyS:"El clima y el estado de las rutas antes de salir.",climaT:"El clima",climaErr:"No pudimos cargar el clima. Probá más tarde.",climaAct:h=>"Actualizado "+h,climaCargando:"Cargando el clima…",
  ahoraC:"Ahora",manana:"Mañana",lluviaP:n=>n+"% de lluvia",calor:"Mucho calor: llevá agua, gorra y protector solar.",frio:"Va a hacer frío: llevá abrigo.",lluviaA:"Puede llover: tené un plan bajo techo, como una bodega.",
  wmo:{sol:"Despejado",algo:"Algo nublado",nub:"Nublado",niebla:"Niebla",llovizna:"Llovizna",lluvia:"Lluvia",nieve:"Nieve",tormenta:"Tormenta"},
  rutasT:"Rutas",rutasAct:f=>"Actualizado el "+f,rutasSin:"Todavía no cargamos el estado de hoy. Consultá antes de salir.",rutasOf:"Ver el estado oficial",
  estR:{ok:"Transitable",precaucion:"Con precaución",cortada:"Cortada",consultar:"Consultá antes de salir"},
  recT:"Recorridos armados",recS:"Ideas para aprovechar tu visita. Tocá uno para ver el plan.",recN:n=>n==1?"San Rafael en 1 día":`San Rafael en ${n} días`,diaN:n=>"Día "+n,
  recVer:"Ver el plan",recIr:"Ver el lugar",recOpc:r=>"Ver lugares: "+r,recParadas:n=>n+" paradas",recNota:"Es una idea para orientarte: elegí los lugares que más te gusten.",
  instalarT:"Tené San Rafael GPS a mano",instalarS:"Agregala a la pantalla de tu teléfono. No hace falta descargar nada.",instalarB:"Agregar a mi teléfono",
  instalarIosT:"Cómo agregarla a tu iPhone",instalarIos:["Tocá el botón Compartir de Safari (el cuadrado con una flecha hacia arriba).","Bajá y tocá “Agregar a inicio”.","Tocá “Agregar”. Vas a ver el ícono de San Rafael GPS en tu pantalla."],
  instalarOtroT:"Cómo agregarla a tu teléfono",instalarOtro:["Tocá el menú del navegador (los tres puntitos arriba a la derecha).","Tocá “Agregar a pantalla de inicio” o “Instalar aplicación”.","Confirmá. Vas a ver el ícono de San Rafael GPS en tu pantalla."],instalarOk:"¡Listo! Ya la tenés en tu teléfono.",
  saltar:"Saltar al contenido",pieP:"Aparecé en la guía, recibí consultas por WhatsApp y mirá cuántos turistas te encuentran.",verPlanes:"Ver planes",
  contraste:"Contraste",contrasteOn:"Alto contraste activado",contrasteOff:"Contraste normal",verMejor:"Para ver mejor: letra y contraste",verMejorT:"Para ver mejor",letraGr:"Letra más grande",masContr:"Más contraste (colores más fuertes)",listo:"Listo",
 buscarBtn:"Buscar",catsS:"Tocá una opción para ver los lugares.",ayuda:"¿Cómo se usa?",volver:"Volver",volverInicio:"Volver al inicio",salir:"Salir",
  verAb:n=>n?`Ver los ${n} lugares abiertos`:"Ver todos los lugares",verGr:n=>`Ver las ${n} escapadas gratis`,verTodos:n=>`Ver todos (${n})`,masFiltrosB:"Más filtros",creditosB:"Créditos de las fotos",creditosT:"Créditos de las fotos",creditosS:"Fotos de Wikimedia Commons con licencia libre. Cada local reemplaza la suya cuando se suma.",rutasCorto:"Antes de ir al Cañón del Atuel o a Valle Grande, revisá el estado de las rutas.",verTodosLug:"Ver todos los lugares",todosLug:"Todos los lugares",
  soloAbiertos:"Solo abiertos ahora",distDesde:"Distancia desde",ordenar:"Ordenar por",elegiTipo:"Elegí qué tipo de lugar:",resPara:q=>`Resultados para “${q}”`,borrarBusq:"Borrar búsqueda",
  abiertosT:"Abiertos ahora",verMas:"Ver más información",opiniones:"Opiniones",deCinco:"de 5",cuantasEst:"¿Cuántas estrellas le das? Tocá una.",
  aMenos:d=>"a "+d,abiertoYa:"Abierto ahora",cerradoYa:"Cerrado ahora",accesoLocales:"Acceso para dueños de locales",
  tMapa:"Ver el mapa",tMapaS:"Todos los lugares en el mapa",tTodos:"Ver todo",tTodosS:"La lista completa",
  ayudaT:"Así se usa San Rafael GPS",ayudaP:[["Elegí qué querés hacer","En el inicio tocá una opción grande: Comer, Dormir, Excursiones, Bodegas, Compras o Gratis."],["Tocá un lugar","Vas a ver su horario, los precios, las opiniones de otros turistas y dónde queda."],["Consultá o andá","Tocá el botón verde de WhatsApp para escribirle al lugar, o “Cómo llegar” y te guiamos paso a paso desde donde estés."]],
  buscandoUbic:"Buscando tu ubicación…",letraG:"Letra grande activada",letraN:"Letra normal",
  ayudaFin:"Para volver atrás, tocá el botón “Volver” arriba a la izquierda. Si la letra se ve chica, tocá “Letra” arriba.",entendido:"Entendido",
  saludo:{m:"Buen día",t:"Buenas tardes",n:"Buenas noches"},heroT:"Descubrí San Rafael",heroS:"Dónde comer, dormir y qué visitar. Consultá directo por WhatsApp.",
  buscar:"Escribí qué buscás. Ej: bodega",explorar:"Inicio",mapa:"Mapa",guardados:"Favoritos",panel:"Panel",
  abiertoCerca:"Abierto ahora",abiertoCercaS:"Lugares abiertos en este momento.",destacados:"Destacados",destacadosS:"Publicidad: estos locales pagan para aparecer acá. No cambia el orden de la guía.",
  gratisT:"Escapadas gratis",gratisS:"Paisajes para visitar sin pagar. La ubicación es aproximada.",todos:"Todos los lugares",todosS:"Nadie paga para aparecer más arriba.",
  todo:"Todo",abiertoAhora:"Abierto ahora",cercaDe:"Cerca de",ordRec:"Recomendados",ordCerca:"Más cerca",ordPunt:"Mejor puntuados",
  lugares:n=>n+(n==1?" lugar":" lugares"),abierto:"Abierto",cerrado:"Cerrado",cierra:x=>"Cierra "+x,abre:x=>"Abre "+x,sinHorario:"Horario a confirmar",nuevo:"Nuevo",ejemplo:"Ejemplo",pub:"Publicidad",gratisB:"Gratis",
  sinRes:"Todavía sin opiniones",res:n=>n+(n==1?" opinión":" opiniones"),wa:"Escribir por WhatsApp",llamar:"Llamar",ruta:"Cómo llegar",compartir:"Copiar link",
  sobre:"Sobre el lugar",horarios:"Horarios",ubicacion:"Ubicación",precio:"Precios",hoy:"Hoy",h24:"Abierto 24 h",cerradoDia:"Cerrado",
  puntJusto:"Opiniones",puntExp:(m,n,b)=>n?`Promedio de ${n} opiniones: ${m}. Mientras haya pocas opiniones, el puntaje se acerca al de lugares parecidos (${b}), para que una sola opinión no decida todo.`:`Todavía sin opiniones: usamos el promedio de lugares parecidos (${b}).`,
  resenas:"Opiniones",verif:"Visita verificada",dejar:"Dejá tu opinión",tuNombre:"Tu nombre (opcional)",comentario:"Contanos cómo te fue (opcional)",enviar:"Publicar opinión",verifNota:"Llegaste por el QR del local: tu reseña sale como visita verificada.",
  graciasRes:"¡Gracias! Tu opinión ya está publicada.",yaRes:"Ya dejaste tu opinión sobre este lugar.",elegiEst:"Tocá las estrellas para elegir de 1 a 5.",
  waMsg:n=>`Hola ${n}, los encontré en San Rafael GPS y quiero consultar.`,numEj:"Es un local de ejemplo: el número no es real. El clic se contó igual.",
  sinGps:"No pudimos saber dónde estás. Elegí una zona de la lista.",tocaMapa:"Tocá el mapa para marcar dónde estás.",vacio:"No hay lugares con esas opciones. Probá sacar algún filtro.",vacioG:"Todavía no guardaste lugares. Tocá el corazón ♡ de un lugar para guardarlo acá.",
  guardadosT:"Tus favoritos",guardadosS:"Quedan guardados en este teléfono.",guardado:"Guardado en Favoritos",quitado:"Quitado de Favoritos",copiado:"Link copiado",
  comoT:"Cómo ordenamos la guía",comoTxt:["Calidad de las reseñas, con un ajuste justo para que pocas opiniones no definan todo.","Cercanía a vos o a la zona que elijas.","Si está abierto en este momento.","Un impulso para locales nuevos: 30 días completos y se apaga a los 60."],comoFin:"Si dos lugares empatan, el orden entre ellos rota cada día. Los espacios pagos solo aparecen en Destacados.",
  avisoEj:"Salvo Excursiones Ahora, los locales, reseñas, precios y horarios de esta versión son de ejemplo.",notaMapa:"Vista previa sin calles. El mapa de calles aparece al abrir la web desde la carpeta o publicada en su dominio.",
  desde:"desde",km:"km",verMapa:"Ver en el mapa",verTodo:"Ver todo",soyLocal:"¿Tenés un local? Sumate",cats:"¿Qué querés hacer?",enMapaN:n=>n+" en el mapa",
  dias:["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"],resultados:"Resultados",enter:"Ver todos los resultados",
  sumaLocal:"Sumá tu local",sumate:"Sumate",ctaT:"¿Tenés un local en San Rafael?",ctaS:"Aparecé en la guía y recibí consultas por WhatsApp",
  irAqui:"Cómo llegar",nvHasta:"Vamos a",auto:"En auto",pie:"Caminando",bici:"En bici",calculando:"Calculando la ruta…",llegaste:"¡Llegaste!",llegasteS:"Disfrutá. Después contanos cómo te fue.",dejarRes:"Dejar mi opinión",
  centrar:"Centrar",verPasos:"Ver todos los pasos",ocultarPasos:"Ocultar los pasos",otraApp:"Abrir en Google Maps",sinUbic:"No pudimos saber dónde estás. Calculamos desde {z}. Si querés, tocá en el mapa el lugar donde estás.",
  sinRuta:"No pudimos calcular las calles. Te mostramos la dirección en línea recta.",partida:"Salís desde",tuUbic:"tu ubicación",llegadaA:h=>"Llegada "+h,min:"min",
  nv:{depart:"Salí",arrive:"Llegaste a destino",turn:"Doblá",cont:"Seguí",rot:"En la rotonda tomá la salida",merge:"Incorporate",por:"por",en:"en",der:"derecho",
    mod:{left:"a la izquierda",right:"a la derecha","slight left":"levemente a la izquierda","slight right":"levemente a la derecha","sharp left":"cerrado a la izquierda","sharp right":"cerrado a la derecha",straight:"derecho",uturn:"en U"}}},
 en:{
 letra:"Text",
  verificado:"Verified",verifExp:f=>`We visited in person${f?" on "+f:""}: the place exists and its contact details are correct.`,
  escuchar:"Listen",detener:"Stop",noVoz:"This phone can't read aloud.",bueno:"Good to know",masFiltros:"Must accept or have:",
  hoyT:"Today in San Rafael",hoyS:"Weather and road status before you head out.",climaT:"Weather",climaErr:"We couldn't load the weather. Try again later.",climaAct:h=>"Updated "+h,climaCargando:"Loading weather…",
  ahoraC:"Now",manana:"Tomorrow",lluviaP:n=>n+"% chance of rain",calor:"Very hot: bring water, a hat and sunscreen.",frio:"It will be cold: bring a jacket.",lluviaA:"Rain likely: plan something indoors, like a winery.",
  wmo:{sol:"Clear",algo:"Partly cloudy",nub:"Cloudy",niebla:"Fog",llovizna:"Drizzle",lluvia:"Rain",nieve:"Snow",tormenta:"Storm"},
  rutasT:"Roads",rutasAct:f=>"Updated "+f,rutasSin:"Today's status isn't loaded yet. Check before you leave.",rutasOf:"See official status",
  estR:{ok:"Open",precaucion:"Drive with care",cortada:"Closed",consultar:"Check before you leave"},
  recT:"Ready-made plans",recS:"Ideas to make the most of your visit. Tap one to see the plan.",recN:n=>n==1?"San Rafael in 1 day":`San Rafael in ${n} days`,diaN:n=>"Day "+n,
  recVer:"See the plan",recIr:"See the place",recOpc:r=>"See places: "+r,recParadas:n=>n+" stops",recNota:"Just an idea to get you started: pick the places you like best.",
  instalarT:"Keep San Rafael GPS handy",instalarS:"Add it to your phone's home screen. No download needed.",instalarB:"Add to my phone",
  instalarIosT:"How to add it to your iPhone",instalarIos:["Tap Safari's Share button (the square with an arrow pointing up).","Scroll down and tap “Add to Home Screen”.","Tap “Add”. The San Rafael GPS icon will appear on your screen."],
  instalarOtroT:"How to add it to your phone",instalarOtro:["Tap the browser menu (three dots at the top right).","Tap “Add to Home screen” or “Install app”.","Confirm. The San Rafael GPS icon will appear on your screen."],instalarOk:"Done! It's on your phone now.",
  saltar:"Skip to content",pieP:"Get listed, receive WhatsApp enquiries and see how many visitors find you.",verPlanes:"See plans",
  contraste:"Contrast",contrasteOn:"High contrast on",contrasteOff:"Normal contrast",verMejor:"See better: text size and contrast",verMejorT:"See better",letraGr:"Larger text",masContr:"More contrast (stronger colors)",listo:"Done",
 buscarBtn:"Search",catsS:"Tap an option to see places.",ayuda:"How does it work?",volver:"Back",volverInicio:"Back to home",salir:"Exit",
  verAb:n=>n?`See the ${n} open places`:"See all places",verGr:n=>`See the ${n} free getaways`,verTodos:n=>`See all (${n})`,masFiltrosB:"More filters",creditosB:"Photo credits",creditosT:"Photo credits",creditosS:"Freely licensed photos from Wikimedia Commons. Each business replaces its photo when it joins.",rutasCorto:"Before driving to the Atuel Canyon or Valle Grande, check the road status.",verTodosLug:"See all places",todosLug:"All places",
  soloAbiertos:"Open now only",distDesde:"Distance from",ordenar:"Sort by",elegiTipo:"Choose a type of place:",resPara:q=>`Results for “${q}”`,borrarBusq:"Clear search",
  abiertosT:"Open now",verMas:"See more details",opiniones:"Reviews",deCinco:"of 5",cuantasEst:"How many stars? Tap one.",
  aMenos:d=>d+" away",abiertoYa:"Open now",cerradoYa:"Closed now",accesoLocales:"Business owners login",
  tMapa:"See the map",tMapaS:"Every place on the map",tTodos:"See everything",tTodosS:"The full list",
  ayudaT:"How San Rafael GPS works",ayudaP:[["Choose what you want to do","On the home screen tap a big option: Eat, Stay, Tours, Wineries, Shops or Free."],["Tap a place","You will see its hours, prices, reviews from other travelers and where it is."],["Ask or go","Tap the green WhatsApp button to message the place, or “Directions” and we guide you step by step from where you are."]],
  buscandoUbic:"Finding your location…",letraG:"Large text on",letraN:"Normal text",
  ayudaFin:"To go back, tap “Back” at the top left. If the text looks small, tap “Text” at the top.",entendido:"Got it",
  saludo:{m:"Good morning",t:"Good afternoon",n:"Good evening"},heroT:"Discover San Rafael",heroS:"Where to eat, stay and what to see. Message places directly on WhatsApp.",
  buscar:"Type what you are looking for. E.g. winery",explorar:"Home",mapa:"Map",guardados:"Favorites",panel:"Panel",
  abiertoCerca:"Open now",abiertoCercaS:"Places open right now.",destacados:"Featured",destacadosS:"Advertising: these places pay to appear here. It never changes the guide order.",
  gratisT:"Free getaways",gratisS:"Scenery you can visit for free. Locations are approximate.",todos:"All places",todosS:"Nobody pays to move up.",
  todo:"All",abiertoAhora:"Open now",cercaDe:"Near",ordRec:"Recommended",ordCerca:"Nearest",ordPunt:"Top rated",
  lugares:n=>n+(n==1?" place":" places"),abierto:"Open",cerrado:"Closed",cierra:x=>"Closes "+x,abre:x=>"Opens "+x,sinHorario:"Hours to be confirmed",nuevo:"New",ejemplo:"Sample",pub:"Ad",gratisB:"Free",
  sinRes:"No reviews yet",res:n=>n+(n==1?" review":" reviews"),wa:"Message on WhatsApp",llamar:"Call",ruta:"Directions",compartir:"Copy link",
  sobre:"About",horarios:"Opening hours",ubicacion:"Location",precio:"Prices",hoy:"Today",h24:"Open 24 h",cerradoDia:"Closed",
  puntJusto:"Reviews",puntExp:(m,n,b)=>n?`Actual average ${m} from ${n} reviews. Until it gets more, we pull it toward the category average (${b}) so one review can't make or break a new place.`:`No reviews yet: we use the category average (${b}).`,
  resenas:"Reviews",verif:"Verified visit",dejar:"Leave your review",tuNombre:"Your name (optional)",comentario:"Tell us how it went (optional)",enviar:"Post review",verifNota:"You came from this place's QR code: your review is marked as a verified visit.",
  graciasRes:"Thanks! Your review is live.",yaRes:"You already reviewed this place.",elegiEst:"Pick 1 to 5 stars.",
  waMsg:n=>`Hi ${n}, I found you on San Rafael GPS and I'd like to ask something.`,numEj:"This is a sample place: the number isn't real. The click was still counted.",
  sinGps:"We could not find your location. Pick an area from the list.",tocaMapa:"Tap the map to mark where you are.",vacio:"No places match. Try removing a filter.",vacioG:"No favorites yet. Tap the heart ♡ on a place to save it here.",
  guardadosT:"Your favorites",guardadosS:"Stored on this phone.",guardado:"Saved to Favorites",quitado:"Removed from Favorites",copiado:"Link copied",
  comoT:"How we rank the guide",comoTxt:["Review quality, fairly adjusted so a handful of reviews can't decide everything.","Distance from you or the area you pick.","Whether it's open right now.","A boost for new places: full for 30 days, gone by day 60."],comoFin:"Ties rotate daily. Paid placements only show up under Featured.",
  avisoEj:"Except Excursiones Ahora, places, reviews, prices and hours in this version are sample data.",notaMapa:"Preview without streets. The street map shows when the site is opened from its folder or published on its domain.",
  desde:"from",km:"km",verMapa:"Show on map",verTodo:"See all",soyLocal:"Own a business? Join us",cats:"What would you like to do?",enMapaN:n=>n+" on the map",
  dias:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],resultados:"Results",enter:"See all results",
  sumaLocal:"List your business",sumate:"Join",ctaT:"Own a business in San Rafael?",ctaS:"Get listed and receive WhatsApp enquiries",
  irAqui:"Directions",nvHasta:"Going to",auto:"By car",pie:"Walking",bici:"By bike",calculando:"Calculating route…",llegaste:"You've arrived!",llegasteS:"Enjoy. Tell us how it went afterwards.",dejarRes:"Leave a review",
  centrar:"Recenter",verPasos:"Show all steps",ocultarPasos:"Hide steps",otraApp:"Open in Google Maps",sinUbic:"We could not find your location. Routing from {z}. You can tap the map where you are.",
  sinRuta:"We could not get the streets. Showing the straight-line direction.",partida:"Starting from",tuUbic:"your location",llegadaA:h=>"Arrive "+h,min:"min",
  nv:{depart:"Head out",arrive:"You have arrived",turn:"Turn",cont:"Continue",rot:"At the roundabout take exit",merge:"Merge",por:"on",en:"onto",der:"straight",
    mod:{left:"left",right:"right","slight left":"slightly left","slight right":"slightly right","sharp left":"sharp left","sharp right":"sharp right",straight:"straight",uturn:"U-turn"}}}
};
})();
