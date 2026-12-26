// Apila un helado. Unidades: el ancho de una bola es 100; y crece hacia arriba desde el pie.
import { manifiesto, imagen, url } from './capas.js';
import { banada } from './banar.js';
import * as sprites from './sprites.js';

const ANCHO_BASE = { cono: 74, vasito: 96, vaso: 92 };

export async function disponer(p) {
  const m = await manifiesto();
  const capas = [];
  const poner = async (clave, nombre, w, x, y, z, fuente) => {
    const f = fuente ?? await imagen(nombre);
    const h = w * (f.naturalHeight || f.height) / (f.naturalWidth || f.width);
    capas.push({ clave, f, src: f.src ?? f.toDataURL(), x: x - w / 2, y, w, h, z });
    return h;
  };
  const wb = ANCHO_BASE[p.base];
  const hb = wb * m[p.base].h / m[p.base].w;
  await poner(`base-${p.base}`, p.base, wb, 0, 0, 10);
  let y = hb - 14, ultima = null;
  for (let i = 0; i < p.bolas.length; i++) {
    const id = p.bolas[i];
    const w = i ? 92 : 100;
    const h = w * m[`bola-${id}`].h / m[`bola-${id}`].w;
    const arriba = i === p.bolas.length - 1;
    let fuente = await imagen(`bola-${id}`);
    let clave = `bola${i}-${id}`;
    if (arriba && p.bano !== 'ninguno') { fuente = banada(fuente, p.bano, id); clave += `-${p.bano}`; }
    if (arriba && p.toppings.includes('chamoy')) { fuente = banada(await aImagen(fuente), 'chamoy', `${clave}`); clave += '-chamoy'; }
    await poner(clave, null, w, i ? 2 : 0, y, 20 + i, fuente);
    ultima = { y, h, w };
    y += h * .62;
  }
  if (!ultima) return capas;
  const cima = ultima.y + ultima.h;
  const t = new Set(p.toppings);
  const w = ultima.w;
  // los que se clavan van detrás de la bola de arriba, así su base queda enterrada
  const detras = 19 + p.bolas.length - 1;
  if (t.has('palanqueta')) await poner('palanqueta', 'palanqueta', 44, -w * 0.18, cima - w * 0.27, detras);
  if (t.has('galleta')) await poner('galleta', 'galleta', 50, w * 0.24, cima - w * 0.26, detras);
  if (t.has('chispas')) await poner('chispas', null, w * 0.94, 0, cima - w * 0.47, 33, await sprites.chispas());
  if (t.has('amaranto')) await poner('amaranto', null, w * 0.94, 0, cima - w * 0.47, 34, sprites.amaranto());
  // la crema se hunde hasta que sus orillas tocan la curva de la bola
  let punta = cima - w * 0.08;
  if (t.has('crema')) {
    const h = await poner('crema', 'crema', w * 0.7, 1, cima - w * 0.2, 36);
    punta = cima - w * 0.2 + h - 4;
  }
  if (t.has('malvaviscos')) await poner('malvaviscos', 'malvaviscos', 64, t.has('crema') ? -w * 0.24 : 0, cima - w * 0.24, 37);
  if (t.has('cereza')) await poner('cereza', 'cereza', 30, 4, punta - 5, 38);
  return capas;
}

async function aImagen(f) {
  if (!(f instanceof HTMLCanvasElement)) return f;
  const im = new Image();
  im.src = f.toDataURL();
  await im.decode();
  return im;
}

export const limites = (capas) => ({
  x0: Math.min(-50, ...capas.map((c) => c.x)), x1: Math.max(50, ...capas.map((c) => c.x + c.w)),
  y1: Math.max(...capas.map((c) => c.y + c.h)),
});

// Pinta en un contenedor; devuelve los elementos nuevos para animar su caída.
export async function pintar(el, pedido, alto = 250) {
  const turno = (el.turno = (el.turno || 0) + 1);
  const capas = await disponer(pedido);
  if (turno !== el.turno) return [];
  // altura de referencia fija: el helado no cambia de tamaño al sumar pisos
  const ref = Math.max(alto, limites(capas).y1);
  el.style.setProperty('--ref', ref);
  const previas = new Map([...el.children].map((n) => [n.dataset.clave, n]));
  const nuevas = [];
  for (const c of capas) {
    let n = previas.get(c.clave);
    if (!n) {
      n = document.createElement('img');
      n.alt = '';
      n.dataset.clave = c.clave;
      n.src = c.src;
      el.append(n);
      nuevas.push(n);
    }
    previas.delete(c.clave);
    n.style.cssText += `;left:calc(50% + ${(c.x / ref) * 100}cqh);bottom:${(c.y / ref) * 100}%;width:${(c.w / ref) * 100}cqh;z-index:${c.z}`;
  }
  previas.forEach((n) => n.remove());
  return nuevas;
}

// Dibuja el helado en un canvas (ticket)
export async function dibujar(ctx, pedido, cx, pie, alto) {
  const capas = await disponer(pedido);
  const k = alto / limites(capas).y1;
  for (const c of [...capas].sort((a, b) => a.z - b.z)) ctx.drawImage(c.f, cx + c.x * k, pie - (c.y + c.h) * k, c.w * k, c.h * k);
}
export { url };
