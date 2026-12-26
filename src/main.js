import '@fontsource/bagel-fat-one';
import '@fontsource/bricolage-grotesque/400.css';
import '@fontsource/bricolage-grotesque/500.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/caveat-brush';
import 'lenis/dist/lenis.css';
import './styles.css';
import { iniciarScroll, ScrollTrigger } from './lib/movimiento.js';
import { alternarSonido } from './lib/sonido.js';
import { goteos } from './lib/goteo.js';
import { escenaVitrina } from './escenas/vitrina.js';
import { escenaBano } from './escenas/bano.js';
import { escenaLluvia } from './escenas/lluvia.js';
import { escenaArma } from './escenas/arma.js';
import { escenaCierre } from './escenas/cierre.js';
import { cuadricula } from './escenas/cuadricula.js';
import { precios } from './data/precios.js';
import { escenaGota } from './escenas/gota.js';
import { sucursales } from './data/sucursales.js';

iniciarScroll();

document.querySelector('.lista-sucursales').innerHTML = sucursales
  .map((s) => `<li><h3>${s}</h3><p>sucursal ficticia</p></li>`)
  .join('');

const boton = document.querySelector('.menu-boton');
const menu = document.querySelector('#menu');
const cerrar = () => { boton.setAttribute('aria-expanded', 'false'); menu.classList.remove('abierto'); };
boton.addEventListener('click', () => {
  const abrir = boton.getAttribute('aria-expanded') !== 'true';
  boton.setAttribute('aria-expanded', String(abrir));
  menu.classList.toggle('abierto', abrir);
});
menu.addEventListener('click', (e) => { if (e.target.closest('a')) cerrar(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); boton.focus(); } });

const sonido = document.querySelector('.sonido');
sonido.addEventListener('click', () => {
  const si = alternarSonido();
  sonido.setAttribute('aria-pressed', String(si));
  sonido.textContent = si ? 'sonido: sí' : 'sonido: no';
});

goteos();
let armador;
cuadricula((id) => armador?.pedirSabor(id));
document.querySelectorAll('[data-precio]').forEach((n) => { n.textContent = precios.bolas[n.dataset.precio]; });

document.fonts.ready.then(() => {
  escenaGota();
  // en orden de aparición: las secciones fijas deben medirse de arriba hacia abajo
  escenaVitrina(document.querySelector('#sabores'));
  escenaBano(document.querySelector('#bano'));
  escenaLluvia(document.querySelector('#lluvia'));
  armador = escenaArma(document.querySelector('#arma'));
  escenaCierre(document.querySelector('#cierre'), armador);
  barraPorSeccion();
  ScrollTrigger.refresh();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
});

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
