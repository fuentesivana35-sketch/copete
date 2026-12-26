import { gsap, ScrollTrigger, calmado } from '../lib/movimiento.js';
import { alAcercarse } from '../lib/capas.js';
import { crac } from '../lib/sonido.js';

// El video del chorro, cuadro por cuadro. Al llegar cae solo el primer tramo; el scroll hace el resto:
// cubre (0–.66), endurece y cruje (.71), goteo que tapa la pantalla (.80–1)
// dónde queda la bola dentro de cada cuadro (fracciones del cuadro)
const BOLA = { x: 136 / 461, y: 234 / 634, w: 193 / 461, h: 147 / 634 };

export function escenaBano(seccion) {
  const canvas = seccion.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const chocolate = 'rgb(44, 15, 9)';
  const base = `${import.meta.env.BASE_URL}secuencias/bano/`;
  let cuadros = [], fondo = '#FFB81C', progreso = calmado ? 0.69 : 0, roto = false;
  let llegada = calmado ? 1 : 0, visible = false, pintado = -1;

  const tramo = (a, b) => Math.min(1, Math.max(0, (progreso - a) / (b - a)));
  const lista = (im) => im?.complete && im.naturalWidth;

  // el cuadro que toca o, si aún no llega, el más cercano
  function cuadro() {
    const meta = Math.round(Math.max(llegada * 0.2, tramo(0, 0.66)) * (cuadros.length - 1));
    for (let d = 0; d < cuadros.length; d++) {
      if (lista(cuadros[meta - d])) return meta - d;
      if (lista(cuadros[meta + d])) return meta + d;
    }
    return -1;
  }

  function escena(im) {
    const W = canvas.width, H = canvas.height;
    const h = H, w = h * im.naturalWidth / im.naturalHeight;
    const izq = (W - w) / 2;
    return { W, H, w, h, izq, x: izq + BOLA.x * w, y: BOLA.y * h, wb: BOLA.w * w, hb: BOLA.h * h };
  }

  function grietas({ x, y, wb, hb }, cuanto) {
    const lineas = [[[.5, .04], [.46, .17], [.55, .26], [.5, .38]], [[.46, .17], [.33, .22], [.27, .34]], [[.55, .26], [.69, .28], [.75, .4]]];
    ctx.save();
    ctx.lineJoin = 'round';
    for (const [dx, color] of [[1.5, 'rgba(255,220,190,.5)'], [0, '#1d0a04']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = wb * 0.008;
      for (const l of lineas) {
        ctx.beginPath();
        l.slice(0, 1 + Math.ceil(cuanto * (l.length - 1))).forEach(([px, py]) => ctx.lineTo(x + px * wb + dx, y + py * hb + dx));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function cortina({ W, H }) {
    const t = tramo(0.8, 1);
    if (t <= 0) return;
    const n = W > H ? 11 : 6, paso = W / n;
    const largos = [1, 1.5, .8, 1.3, .9, 1.7, 1.1, .7, 1.4, 1, 1.2];
    const base = t * t * (H * 1.08);
    ctx.fillStyle = chocolate;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, base);
    for (let i = n - 1; i >= 0; i--) {
      const r = paso * 0.3, cx = i * paso + paso / 2;
      const fondo = base + largos[i] * H * 0.2 * Math.min(1, t * 3) * (1 - t);
      ctx.lineTo(cx + r, base);
      ctx.lineTo(cx + r, fondo);
      ctx.arc(cx, fondo, r, 0, Math.PI);
      ctx.lineTo(cx - r, base);
    }
    ctx.lineTo(0, base);
    ctx.fill();
  }

  function dibujar() {
    const n = cuadro();
    if (n < 0) return;
    const im = cuadros[n];
    const e = escena(im);
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, e.W, e.H);
    ctx.drawImage(im, e.izq, 0, e.w, e.h);
    if (progreso >= 0.71) grietas(e, tramo(0.71, 0.74));
    cortina(e);
    pintado = n;
    canvas.dataset.cuadro = n + 1;
    canvas.dataset.avance = progreso.toFixed(2);
  }

  function crujir() {
    const ahora = progreso >= 0.71;
    if (ahora && !roto && progreso < 0.8) {
      crac();
      gsap.fromTo(canvas, { x: -9 }, { x: 0, duration: 0.3, ease: 'elastic.out(2, 0.2)' });
      navigator.vibrate?.(40);
    }
    roto = ahora;
  }

  function medir() {
    const dpr = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    dibujar();
  }

  if (!calmado) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) llegada = 0; }, { threshold: 0.3 }).observe(canvas);
    gsap.ticker.add((t, delta) => {
      if (!visible || llegada >= 1 || !cuadros.length) return;
      llegada = Math.min(1, llegada + delta / 1300);
      if (cuadro() !== pintado) dibujar();
    });
    ScrollTrigger.create({
      trigger: seccion, start: 'top top', end: () => `+=${innerHeight * 2.8}`, pin: true,
      onUpdate: (t) => { progreso = t.progress; crujir(); dibujar(); },
    });
  }
  new ResizeObserver(medir).observe(canvas);
  alAcercarse(seccion, async () => {
    const { cuadros: total } = await (await fetch(`${base}manifiesto.json`)).json();
    const pedir = (i) => new Promise((ok) => {
      const im = new Image();
      im.onload = () => { if (i === 0) medirFondo(im); dibujar(); ok(); };
      im.onerror = ok;
      im.src = `${base}${String(i + 1).padStart(3, '0')}.webp`;
      cuadros[i] = im;
    });
    cuadros = new Array(total);
    if (calmado) return pedir(total - 1);
    // primero uno de cada ocho, luego el resto, de seis en seis
    const orden = [...cuadros.keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b);
    const siguiente = async () => { while (orden.length) await pedir(orden.shift()); };
    for (let k = 0; k < 6; k++) siguiente();
  });
  // el color exacto del fondo del cuadro, para que no se note la orilla
  function medirFondo(im) {
    const c = document.createElement('canvas').getContext('2d');
    c.drawImage(im, 0, 0);
    fondo = `rgb(${c.getImageData(2, 2, 1, 1).data.slice(0, 3).join(',')})`;
    seccion.style.background = fondo;
  }
}
