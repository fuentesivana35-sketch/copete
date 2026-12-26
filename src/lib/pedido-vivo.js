// El pedido actual, compartido entre el armador y el cierre.
import { nuevoPedido } from './pedido.js';
let actual = nuevoPedido();
const oyentes = [];
export const pedido = () => actual;
export function cambiar(p) { actual = p; oyentes.forEach((f) => f(p)); }
export const alCambiar = (f) => oyentes.push(f);
