/* =====================================================================
   San Rafael GPS · FOTOS (alpha 6)
   Fotos reales con licencia libre de Wikimedia Commons, mientras cada local no mande las suyas.
   - Lugares reales (Cañón del Atuel, Valle Grande, Los Reyunos, El Nihuil, Plaza San Martín): fotos de esos lugares.
   - Locales de ejemplo: una foto del rubro (asado, pizza, viñedo...) elegida por su "arte".
   Cuando un local carga su propia foto (campo "foto"), se usa la suya.
   Créditos: se muestran en "Créditos de las fotos" al pie del inicio (las licencias CC lo piden).
   ===================================================================== */
(() => {
const F = {
  hero:     ["4/4d/Embalse_Valle_Grande_-_San_Rafael_%2827294537131%29.jpg","Miguel","CC BY-SA 2.0","Embalse Valle Grande"],
  canon:    ["a/a3/Ca%C3%B1on_del_Atuel_-_panoramio.jpg","Elvis Boaventura","CC BY 3.0","Cañón del Atuel"],
  lago:     ["d/df/Embalse_Valle_Grande-_San_Rafael_-_Mendoza_2023.jpg","Poxirambo","CC BY-SA 4.0","Embalse Valle Grande"],
  reyunos:  ["7/7a/Embalse_Los_Reyunos_%C2%A9.jpg","Julio Ricardo Buratti","CC BY-SA 4.0","Embalse Los Reyunos"],
  nihuil:   ["b/b3/Embalse_El_Nihuil.jpg","Ulises Icardi","CC BY-SA 4.0","Embalse El Nihuil"],
  plaza:    ["1/1c/Plaza_San_Mart%C3%ADn_%28San_Rafael%29.jpg","Ulises Icardi","CC BY-SA 4.0","Plaza San Martín"],
  ciudad:   ["4/47/San_Rafael_Foto_Moritz_Kaschewski.JPG","Hanns-kurt","CC BY-SA 3.0","San Rafael"],
  asado:    ["b/b3/Pollo_asado_a_la_parrilla_con_le%C3%B1a.jpg","Horacio Cambeiro","CC BY-SA 3.0","Parrilla"],
  cafe:     ["2/27/Ham_and_Cheese_Croissant%2C_Epoch_Cafe%2C_2026_%2801%29.jpg","Bahnfrend","CC BY-SA 4.0","Café"],
  pizza:    ["4/45/Pizza_argentina_de_jam%C3%B3n_y_queso_muzzarella_con_huevos.jpg","Horacio Cambeiro","CC BY 3.0","Pizza"],
  pastas:   ["5/54/Ravioles_rellenos_de_pollo_y_vegetales_acompa%C3%B1ados_por_salsa_casera_de_carne_con_tomate_y_cebolla%2C_listos_para_su_consumo.jpg","Horacio Cambeiro","CC BY-SA 3.0","Ravioles"],
  helado:   ["e/ea/Gelato_-_Napier%2C_New_Zealand.jpg","Daderot","CC0","Helados"],
  hotel:    ["5/51/GD_%E5%BB%A3%E6%9D%B1_Guangdong_%E6%B2%B3%E6%BA%90%E5%B8%82_HeYuan_%E8%B6%8A%E7%8E%8B%E5%A4%A7%E9%81%93_YueWang_Avenue_Double_Tree_by_Hilton_Hotel_bedroom_April_2026_N13P_01.jpg","LANENWM Meso Amermbalin","CC0","Habitación de hotel"],
  hostel:   ["0/0c/Hostel_6-bed_dorm_room%2C_Kuching%2C_Malaysia.jpg","Sgroey","CC BY 4.0","Habitación compartida"],
  cabana:   ["3/32/Valle_Grande.JPG","Lautaro Sánchez","CC BY-SA 3.0","Valle Grande"],
  posada:   ["1/1d/Valle_grande%2C_San_Rafael_%2C_Mendoza%2C_Argentina.jpg","Pablo celestino","CC BY-SA 4.0","Valle Grande"],
  rafting:  ["f/fa/Rafting_Argentina.jpg","Nanocapo64","CC BY-SA 4.0","Rafting",1],
  cabalgata:["3/34/El_baqueano.jpg","Mprizmic","CC BY-SA 4.0","Cabalgata en Mendoza"],
  vinedo:   ["3/32/Ciclismo_entre_vi%C3%B1edos_de_Maip%C3%BA%2C_Mendoza%2C_Argentina.png","MendozaGuide","CC0","Viñedos de Mendoza"],
  bodega:   ["8/8b/Bodega-Mendoza-453065177.jpg","Ricardo Martins","CC BY 2.0","Bodega en Mendoza"],
  barricas: ["9/91/Wine_Cellar_at_Chateau_Kirwan.jpg","Jon","CC BY 2.0","Barricas"],
  espumante:["f/fa/Glasses_of_sparkling_wine.jpg","JIP","CC BY-SA 4.0","Espumante"],
  vinoteca: ["d/da/Malbec_and_water.jpg","Ricardo Martins","CC BY 2.0","Malbec"],
  regionales:["3/3c/R%C3%BAstico_Chocolate_artisan_alfajores_with_assorted_fillings%2C_Buenos_Aires.jpg","AsadoExplorer","CC BY-SA 4.0","Alfajores"],
  farmacia: ["8/87/La_Farmacia.jpg","Gobonobo","CC BY-SA 3.0","Farmacia"],
  kayak:    ["f/f6/Atuel_Canyon_1.jpg","Pablo D. Flores","CC BY-SA 2.5","Río Atuel"]
};
/* lugares gratis (por id) y rubros */
const GR = {"g-plaza":"plaza","g-valle":"lago","g-canon":"canon","g-reyunos":"reyunos","g-nihuil":"nihuil"};
const RUB = {comer:"asado",dormir:"hotel",excursiones:"rafting",bodegas:"bodega",comercios:"regionales",gratis:"reyunos"};
const BASE = "https://upload.wikimedia.org/wikipedia/commons/";
function url(k, w=500){const f=F[k];if(!f)return"";const p=f[0],sinMiniatura=f[4];if(sinMiniatura)return BASE+p;return`${BASE}thumb/${p}/${w}px-${p.split("/").pop()}`}
SRG.FOTOS = F;
SRG.fotoUrl = url;
SRG.fotoDe = (x, w) => url(x.id && GR[x.id] ? GR[x.id] : x.arte, w);   // local o lugar gratis
SRG.fotoRubro = (r, w) => url(RUB[r], w);
SRG.fotoGratis = (id, w) => url(GR[id], w);
SRG.creditosFotos = () => Object.values(F).map(([p,a,l,t]) => ({t, a, l, href:"https://commons.wikimedia.org/wiki/File:"+p.split("/").pop()}));
})();
