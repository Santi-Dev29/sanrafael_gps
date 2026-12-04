# San Rafael GPS · versión alpha 3

Guía turística web de San Rafael, Mendoza. Los turistas ven los locales y les escriben por WhatsApp. Los locales pagan una suscripción.

## Cómo abrirla

1. Abrí `index.html` con doble clic (Chrome, Edge o Firefox).
2. Hace falta internet para las tipografías y para el mapa de calles (MapTiler). Todo lo demás está dentro de la carpeta.
3. El panel de locales está en el ícono de barras, arriba a la derecha, o en `index.html#panel`.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La estructura de la página |
| `css/app.css` | Todo el diseño: colores, tipografías, animaciones |
| `js/data.js` | **Los datos**: locales, atractivos gratis, textos en español e inglés, pesos del ranking |
| `js/art.js` | Las ilustraciones de portada de los locales que todavía no tienen foto |
| `js/app.js` | La guía: inicio, buscador, mapa, ficha, reseñas, ranking, favoritos |
| `js/panel.js` | El panel de locales: estadísticas, alta y edición, QR, solicitudes, paleta y cotización |
| `js/sumate.js` | La página Sumate para vender la suscripción: beneficios, planes, preguntas y formulario |
| `js/nav.js` | Cómo llegar dentro de la app: ubicación del turista, ruta en auto, a pie o en bici y pasos |
| `lib/` | Librerías de terceros: Leaflet (mapa), MarkerCluster (agrupar pines), qrcode-generator |
| `assets/` | Logo de Excursiones Ahora |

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
- Dólar: **$1.450 por US$** (supuesto). Se cambia en el panel.
- Abierta desde la carpeta, la web guarda locales nuevos, reseñas, favoritos y clics **solo en ese navegador**.
  Para lanzarla de verdad hace falta un servidor con base de datos, por ejemplo Supabase o Firebase, para que todos vean lo mismo y las estadísticas sumen a todos los turistas.
- La clave de MapTiler está en `js/data.js`. Antes de publicar, en el panel de MapTiler restringila a tu dominio.

## Publicarla rápido para probar con gente

Arrastrá la carpeta completa a https://app.netlify.com/drop y te da un link público en un minuto.
