// Capas recortadas de las fotos del catálogo (public/capas). Se piden solo cuando hacen falta.
const raiz = import.meta.env.BASE_URL;
const cache = new Map();
let datos;
export const manifiesto = () => (datos ??= fetch(`${raiz}capas/capas.json`).then((r) => r.json()));
export const url = (nombre) => `${raiz}capas/${nombre}.webp`;
export function imagen(nombre) {
  if (!cache.has(nombre)) {
    cache.set(nombre, new Promise((ok, mal) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => mal(new Error(`falta la capa ${nombre}`));
      im.src = url(nombre);
    }));
  }
  return cache.get(nombre);
}
// ejecuta una sola vez cuando la sección se acerca
export function alAcercarse(el, hacer, margen = '100% 0px') {
  const ojo = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    hacer();
  }, { rootMargin: margen });
  ojo.observe(el);
}
