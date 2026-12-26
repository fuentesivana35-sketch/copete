import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, CustomEase);
// la curva del libro (p. 33)
CustomEase.create('copete', '.34,1.56,.64,1');

const red = navigator.connection;
export const calmado =
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  Boolean(red && (red.saveData || /(^|-)(2g|3g)$/.test(red.effectiveType)));

export let lenis = null;
export function iniciarScroll() {
  if (!calmado) {
    lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const destino = document.querySelector(a.getAttribute('href'));
    if (!destino) return;
    e.preventDefault();
    const punto = destino.parentElement.classList.contains('pin-spacer') ? destino.parentElement : destino;
    if (lenis) lenis.scrollTo(punto);
    else punto.scrollIntoView();
    destino.focus({ preventScroll: true });
  });
}
export { gsap, ScrollTrigger };
