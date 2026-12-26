// Textos y alérgenos copiados del catálogo, sin cambios. v = en vitrina.
const s = (id, nombre, familia, v, alergenos, texto) => ({ id, nombre, familia, vitrina: v, alergenos, texto });
export const familias = ['de fruta', 'de antojo mexicano', 'de siempre', 'de fiesta'];
const [fr, mx, si, fi] = familias;
export const sabores = [
  s('mamey', 'mamey', fr, true, ['leche'], 'Dulce, cremoso y muy nuestro. Sabe a camote, vainilla y almendra.'),
  s('mango', 'mango con chile', fr, true, ['leche'], 'Mango maduro con un toque de chile en polvo. Pica poquito.'),
  s('zarzamora', 'zarzamora', fr, true, ['leche'], 'Ácido primero y dulce después, con vetas de fruta machacada.'),
  s('fresa', 'fresa con crema', fr, true, ['leche'], 'Fresa en trozos y crema espesa, como en vaso de feria.'),
  s('limon', 'limón con chía', fr, true, [], 'Sorbete helado y bien ácido, con chía que truena tantito.'),
  s('coco', 'coco', fr, false, ['leche', 'coco'], 'Coco fresco con hojuelas tostadas encima. Sabe a playa.'),
  s('cajeta', 'cajeta', mx, true, ['leche'], 'Leche de cabra quemada despacito, con hilos gruesos de cajeta.'),
  s('chocolate', 'chocolate de metate', mx, true, ['leche'], 'Cacao molido en piedra, con canela y grano que se siente.'),
  s('horchata', 'horchata', mx, true, ['leche'], 'Arroz, canela y vainilla. El agua fresca, pero en bola.'),
  s('elote', 'elote dulce', mx, false, ['leche'], 'Elote tierno y crema, con granitos enteros. Raro hasta que lo pruebas.'),
  s('cafe', 'café de olla', mx, false, ['leche'], 'Café con piloncillo, canela y clavo. Para sobremesas largas.'),
  s('mazapan', 'mazapán', mx, false, ['leche', 'cacahuate'], 'Cacahuate que se desmorona igual que el dulce de la tiendita.'),
  s('vainilla', 'vainilla', si, true, ['leche', 'huevo'], 'Vainilla de verdad, con sus puntitos negros. La prueba de todo helado.'),
  s('pistache', 'pistache', si, true, ['leche', 'pistache'], 'Pistache tostado y molido, con trozos encima. Verde natural.'),
  s('galleta', 'galleta con crema', si, false, ['leche', 'trigo', 'soya'], 'Crema blanca y pedazos grandes de galleta de chocolate.'),
  s('queso', 'queso con guayaba', si, false, ['leche'], 'Queso crema suave y vetas de guayaba hecha mermelada.'),
  s('nuez', 'nuez garapiñada', si, false, ['leche', 'nuez'], 'Nuez acaramelada en trozos generosos. Cruje en cada cucharada.'),
  s('menta', 'menta con chocolate', si, false, ['leche', 'soya'], 'Menta fresca con lajas de chocolate oscuro. Refresca de volada.'),
  s('chicle', 'chicle', fi, true, ['leche'], 'Rosa, dulce y con bolitas de colores. El primero que piden los niños.'),
  s('algodon', 'algodón de azúcar', fi, true, ['leche'], 'Azul y rosa en remolino. Sabe a feria y se ve en todas las fotos.'),
  s('pastel', 'pastel de cumpleaños', fi, false, ['leche', 'trigo', 'huevo'], 'Panqué, betún y chispas. No necesitas que sea tu día.'),
  s('pay', 'pay de limón', fi, false, ['leche', 'trigo', 'huevo'], 'Crema de limón, galleta molida y merengue dorado.'),
  s('maracuya', 'maracuyá con chamoy', fi, false, [], 'Ácido, dulce, salado y picosito. Todo en la misma bola.'),
  s('yogur', 'yogur con mora azul', fi, false, ['leche'], 'Yogur fresco y moras enteras. Morado sin hacer trampa.'),
];
export const sabor = Object.fromEntries(sabores.map((x) => [x.id, x]));
export const avisoGeneral = 'El barquillo contiene trigo. Si tienes alergias, pídelo en vaso y avísanos: en la cocina se usan leche, huevo, soya, nuez y cacahuate.';
