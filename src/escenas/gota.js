import { gsap, calmado } from '../lib/movimiento.js';
import { plop } from '../lib/sonido.js';
import { pete } from '../pete.js';

// Escena 1: cae la gota, pinta la pantalla, se contrae y es Pete. Dura menos de 3 s.
export function escenaGota() {
  const portada = document.querySelector('#inicio');
  const svg = portada.querySelector('.gota-capa');
  const caida = svg.querySelector('.gota');
  const mancha = svg.querySelector('.mancha');
  const hueco = portada.querySelector('.hueco-pete');
  hueco.innerHTML = pete;

  const q = gsap.utils.selector(hueco);
  const textos = portada.querySelectorAll('.entra');
  const saludo = gsap.to(q('.p-brazo-der'), {
    rotation: 14, svgOrigin: '734 853', duration: 0.45, yoyo: true, repeat: 3, ease: 'sine.inOut', paused: true,
  });

  // tocar a Pete lo hace rebotar una vez
  hueco.addEventListener('click', () => {
    if (calmado) return;
    plop();
    gsap.fromTo(q('.pete'), { scaleX: 1.12, scaleY: 0.86, transformOrigin: '50% 100%' },
      { scaleX: 1, scaleY: 1, duration: 0.5, ease: 'copete' });
    saludo.restart();
  });

  let avisar;
  const lista = new Promise((ok) => { avisar = ok; });
  const terminar = () => { document.body.dataset.intro = 'lista'; avisar(); };
  const pintar = (fondo) => { document.body.dataset.fondo = fondo; };

  if (calmado || scrollY > innerHeight * 0.3) {
    pintar('mamey');
    svg.remove();
    gsap.from([hueco, ...textos], { opacity: 0, duration: 0.4 });
    terminar();
    return lista;
  }

  const W = portada.clientWidth, H = portada.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const piso = H * 0.6;
  // centro y radio de la bola de Pete en coordenadas de la portada
  const forma = hueco.querySelector('.p-bola-forma').getBoundingClientRect();
  const caja = portada.getBoundingClientRect();
  const bola = { x: forma.left - caja.left + forma.width / 2, y: forma.top - caja.top + forma.height / 2, r: forma.width / 2 };

  gsap.set(q('.pete'), { opacity: 0 });
  gsap.set(q('.p-copete'), { scaleX: 1.5, scaleY: 0, opacity: 0, svgOrigin: '588 560' });
  gsap.set(q('.p-ojos'), { scaleY: 0, transformOrigin: '50% 50%' });
  gsap.set(q('.p-parpados'), { opacity: 1 });
  gsap.set(q('.p-boca'), { scale: 0, transformOrigin: '50% 0%' });
  gsap.set(textos, { opacity: 0, y: 40 });
  gsap.set(caida, { x: W / 2, y: -80 });

  const t = gsap.timeline({ onComplete: terminar });
  t.to(caida, { y: piso, duration: 0.35, ease: 'power2.in' })
    .to(caida, { scaleX: 2.4, scaleY: 0.35, duration: 0.1, ease: 'power1.out' })
    .add(() => plop())
    .set(caida, { opacity: 0 })
    .fromTo(mancha, { attr: { cx: W / 2, cy: piso, r: 40 } },
      { attr: { r: Math.hypot(W, H) }, duration: 0.4, ease: 'power3.in' }, '<')
    .add(() => pintar('chicle'))
    .add(() => pintar('mamey'), '+=0.08')
    .to(mancha, { attr: { cx: bola.x, cy: bola.y, r: bola.r * 0.92 }, duration: 0.5, ease: 'power3.inOut' }, '<')
    .set(q('.pete'), { opacity: 1 })
    .to(mancha, { opacity: 0, duration: 0.12 })
    .fromTo(q('.pete'), { scaleX: 1.18, scaleY: 0.8, transformOrigin: '50% 72%' },
      { scaleX: 1, scaleY: 1, duration: 0.4, ease: 'copete' }, '<')
    .to(q('.p-parpados'), { opacity: 0, duration: 0.05 }, '-=0.15')
    .to(q('.p-ojos'), { scaleY: 1, duration: 0.2, ease: 'copete' }, '<')
    .to(q('.p-copete'), { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.4, ease: 'copete' }, '-=0.05')
    .to(textos, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1, ease: 'copete' }, '<0.1')
    .to(q('.p-boca'), { scale: 1, duration: 0.25, ease: 'copete' }, '-=0.15')
    .add(() => saludo.restart(), '<');

  // si la persona ya quiere bajar, la entrada termina de inmediato
  const saltar = () => t.progress(1);
  addEventListener('wheel', saltar, { once: true, passive: true });
  addEventListener('touchmove', saltar, { once: true, passive: true });
  return lista;
}
