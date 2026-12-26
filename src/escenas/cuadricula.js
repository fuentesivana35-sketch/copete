import { lenis } from '../lib/movimiento.js';
import { sabores, familias, avisoGeneral } from '../data/sabores.js';

const FILTROS = [
  ['todos', () => true],
  ...familias.map((f) => [f, (s) => s.familia === f]),
  ['en vitrina', (s) => s.vitrina],
  ['en rotación', (s) => !s.vitrina],
  ['sin lácteos', (s) => !s.alergenos.includes('leche')],
];
const lista = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} y ${a.at(-1)}` : a[0]);

export function cuadricula(alPedir) {
  const d = document.querySelector('#sabores-todos');
  const filtros = d.querySelector('.filtros');
  const rejilla = d.querySelector('.rejilla');
  d.querySelector('.general').textContent = avisoGeneral;
  filtros.innerHTML = FILTROS.map(([n], i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}">${n}</button>`).join('');

  function mostrar(i) {
    rejilla.innerHTML = sabores.filter(FILTROS[i][1]).map((s) => `
      <li>
        <img src="${import.meta.env.BASE_URL}sabores/${s.id}.webp" alt="helado de ${s.nombre}" loading="lazy" width="560" height="697">
        <h3>${s.nombre}</h3>
        <p>${s.texto}</p>
        <p><b>${s.vitrina ? 'En vitrina' : 'En rotación'}.</b> ${s.alergenos.length ? `Contiene ${lista(s.alergenos)}` : 'Sin lácteos'}</p>
        <button type="button" class="pildora oscura pedir-sabor" data-id="${s.id}" aria-label="pedir helado de ${s.nombre}">pedir</button>
      </li>`).join('');
    filtros.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i)));
  }
  filtros.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mostrar(Number(b.dataset.i)); });
  document.querySelectorAll('.ver-sabores').forEach((b) => b.addEventListener('click', () => {
    mostrar(0);
    lenis?.stop();
    d.showModal();
    d.scrollTop = 0;
  }));
  rejilla.addEventListener('click', (e) => {
    const b = e.target.closest('.pedir-sabor');
    if (!b) return;
    d.close();
    alPedir(b.dataset.id);
  });
  d.querySelector('.cerrar').addEventListener('click', () => d.close());
  d.addEventListener('close', () => lenis?.start());
}
