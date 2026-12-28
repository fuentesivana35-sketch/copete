// movimiento reducido, ahorro de datos o conexión lenta
const red = navigator.connection;
export const calmado =
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  Boolean(red && (red.saveData || /(^|-)(2g|3g)$/.test(red.effectiveType)));
