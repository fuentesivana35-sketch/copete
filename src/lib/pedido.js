// Lógica pura del pedido: precios, receta y alérgenos. Probada en test/pedido.test.js
import { precios } from '../data/precios.js';
import { casa, bases, banos, toppings } from '../data/menu.js';
import { sabor, sabores } from '../data/sabores.js';

export const nuevoPedido = () => ({ base: 'vaso', bolas: [], bano: 'ninguno', toppings: [], casa: null });

export const deLaCasa = (id) => {
  const c = casa[id];
  return { base: c.base, bolas: [...c.bolas], bano: c.bano, toppings: [...c.toppings], casa: id };
};

const orden = (t) => [...t].sort().join();
export function intactoDeCasa(p) {
  const c = casa[p.casa];
  return Boolean(c) && p.base === c.base && p.bano === c.bano &&
    orden(p.bolas) === orden(c.bolas) && orden(p.toppings) === orden(c.toppings);
}

export function ponerBola(p, id) {
  if (!sabor[id]?.vitrina) return p;
  const bolas = p.bolas.length < 2 ? [...p.bolas, id] : [p.bolas[0], id];
  return { ...p, bolas };
}
export const quitarBola = (p, i) => ({ ...p, bolas: p.bolas.filter((_, k) => k !== i) });

export function alternarTopping(p, id) {
  if (p.toppings.includes(id)) return { ...p, toppings: p.toppings.filter((t) => t !== id) };
  if (p.toppings.length >= 2) return p;
  return { ...p, toppings: [...p.toppings, id] };
}

export function cotizar(p) {
  const lineas = [];
  if (intactoDeCasa(p)) {
    lineas.push({ concepto: `${casa[p.casa].nombre}, precio cerrado`, monto: precios.casa[p.casa] });
  } else {
    lineas.push({ concepto: bases[p.base], monto: precios.base[p.base] });
    if (p.bolas.length) {
      lineas.push({
        concepto: `${p.bolas.length === 1 ? 'una bola' : 'dos bolas'}: ${p.bolas.map((b) => sabor[b].nombre).join(' y ')}`,
        monto: precios.bolas[p.bolas.length],
      });
    }
    lineas.push({ concepto: p.bano === 'ninguno' ? 'sin baño' : `baño de ${banos[p.bano]}`, monto: precios.bano[p.bano] });
    for (const t of p.toppings) lineas.push({ concepto: toppings[t], monto: t === 'crema' ? precios.crema : precios.topping });
  }
  return {
    lineas,
    total: lineas.reduce((n, l) => n + l.monto, 0),
    aviso: p.casa && !intactoDeCasa(p) ? `cambiaste ${casa[p.casa].nombre}: va por partes` : '',
  };
}

export function alergenos(p) {
  const lista = new Set(p.bolas.flatMap((b) => sabor[b].alergenos));
  if (p.base !== 'vaso') lista.add('trigo');
  const preguntar = [
    ...(p.bano !== 'ninguno' ? [`baño de ${banos[p.bano]}`] : []),
    ...p.toppings.map((t) => toppings[t]),
  ];
  return { contiene: [...lista], preguntar };
}

export function sorpresa(azar = Math.random) {
  const uno = (a) => a[Math.floor(azar() * a.length)];
  const vitrina = sabores.filter((s) => s.vitrina).map((s) => s.id);
  let p = { ...nuevoPedido(), base: uno(Object.keys(bases)), bano: uno(Object.keys(banos)) };
  p = ponerBola(p, uno(vitrina));
  if (azar() < 0.5) p = ponerBola(p, uno(vitrina));
  const cuantos = Math.floor(azar() * 3);
  while (p.toppings.length < cuantos) {
    const libres = Object.keys(toppings).filter((t) => !p.toppings.includes(t));
    p = alternarTopping(p, uno(libres));
  }
  return p;
}
