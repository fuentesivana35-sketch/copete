// Carga inicial mínima: la portada ya viene dibujada en el HTML y se anima con CSS.
// Las demás escenas (GSAP, Lenis, imágenes) se montan con la primera interacción.
import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource/bricolage-grotesque/latin-400.css';
import '@fontsource/bricolage-grotesque/latin-500.css';
import '@fontsource/bricolage-grotesque/latin-700.css';
import '@fontsource/caveat-brush/latin-400.css';
import 'lenis/dist/lenis.css';
import './styles.css';
import { alternarSonido, plop } from './lib/sonido.js';
import { calmado } from './lib/calmado.js';
import { sucursales } from './data/sucursales.js';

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

// tocar a Pete lo hace rebotar y saludar una vez
const hueco = document.querySelector('.hueco-pete');
hueco.addEventListener('click', () => {
  if (calmado) return;
  plop();
  hueco.classList.remove('saluda');
  void hueco.offsetWidth;
  hueco.classList.add('saluda');
});

// ---------- resto de las escenas ----------
let montaje, listas = false;
const avisos = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel', 'scroll'];
function montar() {
  avisos.forEach((a) => removeEventListener(a, montar));
  return (montaje ??= import('./escenas.js')
    .then((m) => m.montar())
    .then(() => { listas = true; })
    .catch((e) => { montaje = null; throw e; }));
}
avisos.forEach((a) => addEventListener(a, montar, { passive: true }));

// un clic que llega antes de que estén listas se repite cuando ya lo están
addEventListener('click', (e) => {
  if (listas) return;
  const el = e.target.closest('a[href^="#"], main button');
  if (!el || el.closest('.hueco-pete')) return;
  e.preventDefault();
  e.stopPropagation();
  montar().then(() => el.click());
}, true);

// con enlace directo a una sección, se montan de una vez (al recargar a media página avisa el scroll).
// No leer scrollY aquí: obliga a maquetar dentro del script y sube el bloqueo en celular.
if (location.hash) montar();
