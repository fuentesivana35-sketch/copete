// Todo lo que está bajo la portada. main.js lo pide solo cuando hace falta.
import { iniciarScroll, ScrollTrigger, lenis } from './lib/movimiento.js';
import { goteos } from './lib/goteo.js';
import { escenaVitrina } from './escenas/vitrina.js';
import { escenaBano } from './escenas/bano.js';
import { escenaLluvia } from './escenas/lluvia.js';
import { escenaArma } from './escenas/arma.js';
import { escenaCierre } from './escenas/cierre.js';
import { cuadricula } from './escenas/cuadricula.js';
import { precios } from './data/precios.js';

// cede el hilo entre escenas para no bloquear la página
const respiro = () => new Promise((ok) => setTimeout(ok));

export async function montar() {
  await document.fonts.ready;
  document.body.classList.remove('dormido');
  iniciarScroll();
  goteos();
  let armador;
  cuadricula((id) => armador?.pedirSabor(id));
  document.querySelectorAll('[data-precio]').forEach((n) => { n.textContent = precios.bolas[n.dataset.precio]; });
  // en orden de aparición: las secciones fijas deben medirse de arriba hacia abajo
  const pasos = [
    () => escenaVitrina(document.querySelector('#sabores')),
    () => escenaBano(document.querySelector('#bano')),
    () => escenaLluvia(document.querySelector('#lluvia')),
    () => { armador = escenaArma(document.querySelector('#arma')); },
    () => escenaCierre(document.querySelector('#cierre'), armador),
  ];
  for (const paso of pasos) { await respiro(); paso(); }
  barraPorSeccion();
  ScrollTrigger.refresh();
  lenis?.resize(); // la altura final, ya con las secciones fijas
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

// la barra toma el color de la sección que tiene debajo
function barraPorSeccion() {
  document.querySelectorAll('section[data-barra], footer[data-barra]').forEach((s) => {
    ScrollTrigger.create({
      trigger: s, start: 'top 40px', end: 'bottom 40px',
      onToggle: (t) => { if (t.isActive) document.body.dataset.barra = s.dataset.barra; },
      refreshPriority: -1,
    });
  });
}
