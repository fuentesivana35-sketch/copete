import { gsap, calmado, lenis } from '../lib/movimiento.js';
import { alAcercarse } from '../lib/capas.js';
import { plop } from '../lib/sonido.js';

// Video del derretido, cuadro por cuadro. Empieza al llegar a la sección; si lo recompones, vuelve a los 5 s.
// Siempre muestra "el peinado" (así lo pidió la dueña del sitio): es solo visual y nunca toca el pedido.
export function escenaCierre(seccion, armador) {
  const caja = seccion.querySelector('.derretible');
  const lienzo = seccion.querySelector('.derretido');
  const pista = seccion.querySelector('.pista');
  const ctx = lienzo.getContext('2d');
  const base = `${import.meta.env.BASE_URL}secuencias/derretido/`;
  const DURA = 6; // segundos
  let visible = false, reloj, cuadros = [], derretido = null, t = calmado ? 1 : 0;

  // si el cuadro exacto no ha llegado, usa el más cercano
  function dibujar() {
    const meta = Math.round(t * (cuadros.length - 1));
    for (let d = 0; d < cuadros.length; d++) {
      const im = [cuadros[meta - d], cuadros[meta + d]].find((c) => c?.complete && c.naturalWidth);
      if (!im) continue;
      const k = Math.min(lienzo.width / im.naturalWidth, lienzo.height / im.naturalHeight);
      const w = im.naturalWidth * k, h = im.naturalHeight * k;
      const x = (lienzo.width - w) / 2, y = lienzo.height - h;
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      ctx.drawImage(im, x, y, w, h);
      // orillas difuminadas: la compresión cambia un tono y se notaría el recuadro
      ctx.globalCompositeOperation = 'destination-out';
      for (const [x0, y0, x1, y1] of [[x, 0, x + w * 0.1, 0], [x + w, 0, x + w * 0.9, 0], [0, y, 0, y + h * 0.05]]) {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#000');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1) || x, Math.min(y0, y1) || y, Math.abs(x1 - x0) || w, Math.abs(y1 - y0) || h);
      }
      ctx.globalCompositeOperation = 'source-over';
      lienzo.dataset.cuadro = meta + 1;
      return;
    }
  }

  function medir() {
    const dpr = Math.min(devicePixelRatio, 2);
    lienzo.width = caja.clientWidth * dpr;
    lienzo.height = caja.clientHeight * dpr;
    dibujar();
  }
  new ResizeObserver(medir).observe(caja);

  alAcercarse(seccion, async () => {
    const { cuadros: total } = await (await fetch(`${base}manifiesto.json`)).json();
    cuadros = Array.from({ length: total }, (_, i) => {
      const im = new Image();
      im.onload = dibujar;
      // con movimiento reducido o conexión lenta basta la imagen fija
      if (!calmado || i === total - 1) im.src = `${base}${String(i + 1).padStart(3, '0')}.webp`;
      return im;
    });
  });

  function derretir() {
    if (!visible || derretido || calmado) return;
    let inicio = 0;
    derretido = (ahora) => {
      inicio ||= ahora;
      t = Math.min(1, (ahora - inicio) / DURA);
      dibujar();
    };
    gsap.ticker.add(derretido);
    pista.classList.add('visible');
  }

  function parar() {
    clearTimeout(reloj);
    if (derretido) gsap.ticker.remove(derretido);
    derretido = null;
    pista.classList.remove('visible');
  }
  const esperar = (ms) => { clearTimeout(reloj); if (visible) reloj = setTimeout(derretir, ms); };

  // se recompone de golpe, con un rebote
  caja.addEventListener('click', () => {
    if (!derretido) return;
    parar();
    plop();
    const estado = { t };
    gsap.to(estado, {
      t: 0, duration: 0.4, ease: 'power3.in', overwrite: true,
      onUpdate: () => { t = estado.t; dibujar(); },
      onComplete: () => {
        gsap.fromTo(caja, { scaleY: 0.93, scaleX: 1.05, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'copete' });
        esperar(5000);
      },
    });
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) return esperar(600);
    parar();
    t = calmado ? 1 : 0;
    dibujar();
  }, { threshold: 0.4 }).observe(caja);

  seccion.querySelector('.pedir-final').addEventListener('click', () => {
    if (armador.abrir()) return;
    const destino = document.querySelector('#arma');
    if (lenis) lenis.scrollTo(destino); else destino.scrollIntoView();
    destino.focus({ preventScroll: true });
  });
}
