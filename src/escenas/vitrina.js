import { gsap, ScrollTrigger, calmado } from '../lib/movimiento.js';
import { pintar } from '../lib/helado.js';
import { alAcercarse, url } from '../lib/capas.js';
import { plop } from '../lib/sonido.js';
import { sabor } from '../data/sabores.js';

const ORDEN = [
  { id: 'mamey', fondo: 'var(--algodon)', titulo: 'var(--zarza)' },
  { id: 'mango', fondo: 'var(--zarza)', titulo: 'var(--chicle)' },
  { id: 'zarzamora', fondo: 'var(--chicle)', titulo: 'var(--zarza)' },
  { id: 'pistache', fondo: 'var(--mamey)', titulo: 'var(--leche)' },
  { id: 'chicle', fondo: 'var(--mango)', titulo: 'var(--zarza)' },
];
const FRUTAS = {
  mamey: ['ing-mamey'],
  mango: ['ing-mango'],
  zarzamora: ['ing-zarzamora-1', 'ing-zarzamora-2'],
  pistache: ['ing-pistache-1', 'ing-pistache-3', 'ing-pistache-2', 'ing-pistache-4', 'ing-pistache-5'],
  chicle: ['ing-chicle-1', 'ing-chicle-2', 'ing-chicle-3', 'ing-chicle-4'],
};
// a los lados del helado: [horizontal en % del ancho, vertical de 0 (bajo el título) a 1 (sobre los botones)]
const LUGARES = [[9, 0.02], [91, 0.14], [23, 0.45], [77, 0.56], [9, 0.9], [90, 0.98]];

export function escenaVitrina(seccion) {
  const titulo = seccion.querySelector('.titulo-gigante');
  const helado = seccion.querySelector('.helado');
  const lluvia = seccion.querySelector('.ingredientes');
  const puntos = [...seccion.querySelectorAll('.puntos button')];
  let actual = -1;

  async function mostrar(i) {
    if (i === actual) return;
    const primera = actual < 0;
    actual = i;
    const { id, fondo, titulo: color } = ORDEN[i];
    seccion.style.setProperty('--fondo', fondo);
    seccion.style.setProperty('--tinta', color);
    titulo.textContent = sabor[id].nombre;
    puntos.forEach((p, k) => p.setAttribute('aria-pressed', String(k === i)));

    const nuevas = await pintar(helado, { base: 'cono', bolas: [id], bano: 'ninguno', toppings: [] }, 205);
    if (i !== actual) return;

    const lugares = colocar(FRUTAS[id]);
    if (calmado) {
      gsap.fromTo([helado, titulo, lluvia], { opacity: 0 }, { opacity: 1, duration: 0.4 });
      return;
    }
    const bola = nuevas.find((n) => n.dataset.clave.startsWith('bola'));
    if (bola) {
      gsap.timeline()
        .fromTo(bola, { y: -innerHeight * 0.7 }, { y: 0, duration: 0.3, ease: 'power2.in', onComplete: plop })
        .fromTo(bola, { scaleX: 1.2, scaleY: 0.72, transformOrigin: '50% 100%' }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'copete' });
    }
    if (!primera) gsap.fromTo(titulo, { yPercent: 25, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'copete' });
    gsap.fromTo(lluvia.children,
      { x: (k) => (50 - lugares[k].x) * 0.01 * seccion.clientWidth, y: (k) => seccion.clientHeight * 0.6 - lugares[k].y, scale: 0.2, rotation: 0 },
      { x: 0, y: 0, scale: 1, rotation: (k) => (k % 2 ? 14 : -12), duration: 0.6, ease: 'copete', delay: 0.25 });
  }

  function colocar(nombres) {
    // los chicles son bolitas: van mucho más chicos que la fruta
    const escala = nombres[0].startsWith('ing-chicle') ? 0.45 : nombres[0].startsWith('ing-pistache') ? 0.8 : 1;
    const lado = Math.max(54, Math.min(150, seccion.clientWidth * 0.1));
    // el título cambia de alto según el sabor: las frutas empiezan debajo de él
    const arriba = titulo.offsetTop + titulo.offsetHeight + lado * 0.62;
    const abajo = seccion.querySelector('.controles').offsetTop - lado * 0.4;
    const lugares = LUGARES.map(([x, v]) => ({ x, y: arriba + Math.max(0, abajo - arriba) * v }));
    lluvia.replaceChildren(...lugares.map(({ x, y }, k) => {
      const im = document.createElement('img');
      im.src = url(nombres[k % nombres.length]);
      im.alt = '';
      im.style.cssText = `left:${x}%;top:${y}px;width:${lado * escala * (1 - (k % 3) * 0.14)}px`;
      return im;
    }));
    return lugares;
  }
  addEventListener('resize', () => { if (actual >= 0) colocar(FRUTAS[ORDEN[actual].id]); });

  let gatillo;
  if (!calmado) {
    gatillo = ScrollTrigger.create({
      trigger: seccion, start: 'top top', end: () => `+=${innerHeight * 3.2}`, pin: true,
      onUpdate: (s) => { if (actual >= 0) mostrar(Math.min(4, Math.floor(s.progress * 5))); },
    });
    // el cono sube al centro
    gsap.from(helado, { yPercent: 55, ease: 'none', scrollTrigger: { trigger: seccion, start: 'top bottom', end: 'top top', scrub: true } });
  }
  puntos.forEach((p, i) => p.addEventListener('click', () => {
    if (!gatillo) return mostrar(i);
    const destino = gatillo.start + (gatillo.end - gatillo.start) * ((i + 0.5) / 5);
    scrollTo({ top: destino, behavior: 'smooth' });
    mostrar(i);
  }));
  alAcercarse(seccion, () => mostrar(0), '20% 0px');
}
