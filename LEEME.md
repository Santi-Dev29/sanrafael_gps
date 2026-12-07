# San Rafael GPS · versión alpha 6

Guía turística web de San Rafael, Mendoza. Los turistas ven los locales y les escriben por WhatsApp. Los locales pagan una suscripción.

## Cómo abrirla

1. Abrí `index.html` con doble clic (Chrome, Edge o Firefox).
2. Hace falta internet para las tipografías y para el mapa de calles (MapTiler). Todo lo demás está dentro de la carpeta.
3. El panel de locales está al pie de la página ("Acceso para dueños de locales") o en `index.html#panel`.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La estructura de la página |
| `css/app.css` | Todo el diseño: colores, tipografías, animaciones |
| `js/data.js` | **Los datos**: locales, atractivos gratis, textos en español e inglés, pesos del ranking |
| `js/art.js` | Las ilustraciones de respaldo (se ven solo si una foto no carga) |
| `js/fotos.js` | Fotos reales de Wikimedia Commons (lugares de San Rafael y una foto por rubro) con sus créditos |
| `js/app.js` | La guía: inicio, buscador, mapa, ficha, reseñas, ranking, favoritos |
| `js/panel.js` | El panel de locales: estadísticas, alta y edición, QR, solicitudes, paleta y cotización |
| `js/sumate.js` | La página Sumate para vender la suscripción: beneficios, planes, preguntas y formulario |
| `js/nav.js` | Cómo llegar dentro de la app: ubicación del turista, ruta en auto, a pie o en bici y pasos |
| `js/viaje.js` | Clima, estado de rutas, recorridos, Escuchar, alto contraste e instalar en el teléfono |
| `sw.js` y `manifest.webmanifest` | Que se pueda instalar en el teléfono y abrir sin señal |
| `lib/` | Librerías de terceros: Leaflet (mapa), MarkerCluster (agrupar pines), qrcode-generator |
| `assets/` | Logo de Excursiones Ahora |

## Novedades de la alpha 6 (que se sienta una app profesional)

- **Fotos reales** en vez de dibujos: portada del inicio (Valle Grande), rubros, recorridos, escapadas gratis y locales de ejemplo. Son fotos con licencia libre de Wikimedia Commons; los créditos están en "Créditos de las fotos", al pie del inicio. Cuando un local carga su foto, se usa la suya. Si una foto no carga, se ve la ilustración de antes.
- **Inicio más corto**: "Abierto ahora", "Recorridos", "Destacados" y "Escapadas gratis" son carruseles que se deslizan de costado, con "Ver todos" arriba a la derecha.
- **Tarjetas compactas**: en el inicio, foto arriba; en las listas y Favoritos, fila con foto a la izquierda (entran 4 o 5 lugares por pantalla).
- **Lista con filtros en una fila**: rubros deslizables, "Abierto ahora" y "Más filtros" (distancia, orden y "que acepte o tenga"). Los lugares se ven de entrada.
- **Sin errores a la vista**: si el clima no carga, la caja no aparece; si no hay estado de rutas cargado, se muestra un aviso corto con el enlace oficial.
- La etiqueta "Ejemplo" ya no aparece en cada tarjeta (sigue en la ficha y en el aviso del pie).
- Transición suave al cambiar de pantalla, barra de arriba que se vuelve sólida enseguida, y el mapa se reacomoda al girar el teléfono.
- `sw.js` también guarda las fotos para verlas sin señal.

## Novedades de la alpha 5 (mejoras del análisis de la competencia)

- **Hoy en San Rafael** (inicio): clima de hoy y 2 días más (Open-Meteo, gratis, se actualiza solo) con avisos de calor, frío o lluvia, y **estado de las rutas**. Las rutas las cargás a mano en `js/data.js` → `SRG.RUTAS`: poné la fecha y el estado de cada una (`ok`, `precaucion`, `cortada` o `consultar`). Mientras la fecha esté vacía dice "Consultá antes de salir" y muestra el link a la web oficial.
- **Recorridos armados**: "San Rafael en 1, 2 y 3 días". Cada parada lleva a un atractivo gratis o a la lista de un rubro (nunca a un local puntual, para no favorecer a nadie). Se editan en `js/data.js` → `SRG.RECORRIDOS`.
- **Fichas más completas**: sección "Bueno saber" (formas de pago, acepta dólares, estacionamiento, accesible, mascotas, Wi-Fi, atienden en inglés, chicos, conviene reservar). En la lista hay filtros: Tarjeta, Acepta dólares, Estacionamiento y Accesible. Se cargan desde el Panel (casillas "Qué ofrece") o en `data.js` con `at:[...]`. La lista completa está en `SRG.ATRIB`.
- **Sello "Verificado"**: para los locales que visitaron en persona. En el Panel, casilla "Lo visitamos en persona"; en `data.js`, `verif:"AAAA-MM-DD"`. Hoy solo lo tiene Excursiones Ahora.
- **Escuchar**: botón en la ficha y en los recorridos que lee el texto en voz alta (usa la voz del teléfono).
- **Alto contraste**: en "Para ver mejor" (pie de página y dentro de "¿Cómo se usa?") y, en computadora, botón "Contraste" arriba.
- **Instalar en el teléfono**: tarjeta "Agregar a mi teléfono" en el inicio (en Android instala directo; en iPhone explica los 3 pasos). Con `sw.js` la web queda guardada y abre sin señal. **Al cambiar archivos, subí el número de `VERSION` en `sw.js`** para que los teléfonos tomen la versión nueva. Solo funciona publicada (GitHub Pages), no abriendo el archivo desde la carpeta.
- Textos que quedaban en español al pasar a inglés (pie de página y otros) ya se traducen.

## Fácil de usar (alpha 4)

Pensada para turistas adultos y mayores que no se manejan tanto con páginas web:

- **Inicio simple**: arriba el buscador y abajo "¿Qué querés hacer?" con 8 botones grandes (Comer, Dormir, Excursiones, Bodegas, Compras, Gratis, Ver el mapa y Ver todo).
- **Una pantalla por tarea**: al tocar una opción se abre la lista de ese rubro con un botón "Volver al inicio". Los filtros son pocos y están a la vista: tipo de lugar, "Solo abiertos ahora", distancia y orden.
- **Botón "Letra"** arriba: agranda toda la letra y queda guardado en ese teléfono. Botón **English / Español** para cambiar el idioma.
- **Botón "¿Cómo se usa?"** con la explicación en 3 pasos.
- **Tarjetas que se entienden solas**: dicen en palabras "Abierto ahora · cierra 21:00", "4,5 de 5 · 12 opiniones", la distancia y el precio en pesos con su equivalente en dólares. Abajo, un botón "Ver más información".
- **Sin deslizar a los costados**: las listas van una debajo de la otra. En el inicio se ven 3 de cada sección y un botón para ver el resto.
- **Ficha del local**: botón "Volver" con texto y botones grandes abajo: WhatsApp, Llamar y Cómo llegar.
- **Cómo llegar**: elige solo "Caminando" si el lugar está a menos de 1,5 km y "En auto" si está más lejos. Indicaciones con letra grande y botón "Salir".
- **Letra más legible** (Atkinson Hyperlegible, hecha para personas con baja visión), más contraste y botones de al menos 50 px de alto.
- **Más rápida**: el mapa (Leaflet) se descarga recién cuando alguien abre el mapa, una ficha o "Cómo llegar", y se sacaron animaciones que pesaban.
- Los precios se muestran siempre en pesos con su equivalente en dólares, así que ya no hace falta el botón $/US$. La cotización se sigue cambiando en el panel.
- El panel para los dueños está al pie de la página ("Acceso para dueños de locales") o en `index.html#panel`.

## Cómo sumar un local

Lo más fácil es desde el **Panel → Dar de alta un local**. Ahí podés subir foto y logo y tocar el mapa para ubicarlo.
Para que quede fijo para todos, copiá un bloque `{ ... }` en `js/data.js` (lista `BASE`) y cambiá los datos.

## Ranking justo

`puntaje = 45 % calidad + 30 % cercanía + 15 % abierto ahora + 10 % novedad`

- **Calidad**: promedio bayesiano, como si cada local tuviera 10 reseñas previas con el promedio de su rubro.
- **Cercanía**: al centro, a Valle Grande, al Cañón, a la ubicación del turista o a un punto que toque en el mapa.
- **Novedad**: impulso completo los primeros 30 días (etiqueta "Recién llegado") que se apaga a los 60.
- Los empates rotan cada día.
- Los planes pagos solo aparecen en la franja **Destacados**: nunca cambian el orden de la guía.

Los pesos se cambian en `js/data.js` → `CONFIG.PESOS`.

## Colores

Hay 3 paletas: **Atuel** (turquesa, sol y azul noche, la nueva por defecto), **Malbec y oro** y **Atardecer** (la anterior).
Se eligen en **Panel → Paleta de colores**. Para cambiar la que viene por defecto: `js/data.js` → `CONFIG.PALETA`.

## Cómo llegar

El botón "Cómo llegar" ya no manda a Google Maps: abre un mapa dentro de la app, toma la ubicación del turista
(el navegador pide permiso), dibuja la ruta en auto, a pie o en bici, muestra tiempo, distancia y hora de llegada,
indica cada giro, lo sigue mientras camina o maneja y recalcula si se desvía. Al llegar ofrece dejar una reseña.
- Las rutas las calcula el servicio gratuito OSRM de FOSSGIS (`CONFIG.RUTAS_URL`). Para muchos usuarios conviene uno propio o pago.
- La ubicación del teléfono solo funciona si la web está publicada con **https** (abierta desde la carpeta, la mayoría de los navegadores la permiten en la compu).
- Si no hay ubicación, calcula desde la zona elegida y se puede tocar el mapa para cambiar el punto de partida.
- Si el servicio de rutas no responde, muestra la línea recta y una distancia estimada.
- Queda un link chico "Abrir en otra app" por si el turista prefiere su navegador de siempre.

## Supuestos y límites de esta versión

- El WhatsApp que recibe las solicitudes de "Sumate" es por ahora el de Excursiones Ahora (`CONFIG.CONTACTO_WA`). Cambialo por el de San Rafael GPS.
- Los planes se muestran como mes a mes y sin permanencia (supuesto a confirmar).

- Salvo **Excursiones Ahora**, los locales, reseñas, precios y horarios son **de ejemplo** y se ven con la etiqueta "Ejemplo". A Excursiones Ahora le faltan horario, precio y fotos.
- Los atractivos gratis tienen **ubicación aproximada**.
- Dólar: **$1.450 por US$** (supuesto). Se cambia en el panel. Los precios se ven en pesos y, al lado, en dólares aproximados.
- Abierta desde la carpeta, la web guarda locales nuevos, reseñas, favoritos y clics **solo en ese navegador**.
  Para lanzarla de verdad hace falta un servidor con base de datos, por ejemplo Supabase o Firebase, para que todos vean lo mismo y las estadísticas sumen a todos los turistas.
- La clave de MapTiler está en `js/data.js`. Antes de publicar, en el panel de MapTiler restringila a tu dominio.

## Publicarla rápido para probar con gente

Arrastrá la carpeta completa a https://app.netlify.com/drop y te da un link público en un minuto.
