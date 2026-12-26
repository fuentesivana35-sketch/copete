// Bases, baños, toppings y los cuatro de la casa (brand book pp. 24–27, catálogo p. 11).
export const bases = { vaso: 'vaso', cono: 'cono', vasito: 'vasito de barquillo' };
export const banos = { ninguno: 'sin baño', chocolate: 'chocolate', cajeta: 'cajeta', mango: 'mango' };
export const toppings = {
  crema: 'copete de crema', chispas: 'chispas', cereza: 'cereza', galleta: 'galleta', malvaviscos: 'malvaviscos',
  palanqueta: 'palanqueta', amaranto: 'amaranto', chamoy: 'chamoy',
};
// las bolas van de abajo hacia arriba
export const casa = {
  peinado: { nombre: 'el peinado', base: 'cono', bolas: ['chicle', 'mamey'], bano: 'ninguno', toppings: ['chispas', 'crema'] },
  norteno: { nombre: 'el norteño', base: 'vasito', bolas: ['cajeta'], bano: 'cajeta', toppings: ['palanqueta'] },
  verbena: { nombre: 'la verbena', base: 'vaso', bolas: ['mango', 'limon'], bano: 'ninguno', toppings: ['chamoy', 'cereza'] },
  siesta: { nombre: 'la siesta', base: 'cono', bolas: ['vainilla', 'chocolate'], bano: 'ninguno', toppings: ['malvaviscos'] },
};
