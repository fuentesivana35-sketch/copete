import { ScrollTrigger, calmado } from './movimiento.js';

// Secuencia de imágenes en canvas, controlada por el scroll (avanza y regresa).
export function crearSecuencia({ seccion, canvas, nombre, largo = 2.5, despuesDe = Promise.resolve() }) {
  const ctx = canvas.getContext('2d');
  const base = `${import.meta.env.BASE_URL}secuencias/${nombre}/`;
  const esVertical = matchMedia('(max-aspect-ratio: 4/5)');
  let datos, juego, imagenes = [], progreso = 0, tanda = 0;

  const listo = (im) => im && im.complete && im.naturalWidth;

  function dibujar() {
    if (!juego) return;
    const meta = Math.round(progreso * (juego.cuadros - 1));
    // si el cuadro exacto no ha llegado, usa el más cercano ya cargado
    let elegido = -1;
    for (let d = 0; d < juego.cuadros && elegido < 0; d++) {
      if (listo(imagenes[meta - d])) elegido = meta - d;
      else if (listo(imagenes[meta + d])) elegido = meta + d;
    }
    if (elegido < 0) return;
    const im = imagenes[elegido];
    const k = Math.max(canvas.width / im.naturalWidth, canvas.height / im.naturalHeight);
    const w = im.naturalWidth * k, h = im.naturalHeight * k;
    ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    canvas.dataset.cuadro = elegido + 1;
  }

  function medir() {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    dibujar();
  }

  function pedir(i, mia) {
    return new Promise((ok) => {
      if (mia !== tanda || imagenes[i]) return ok();
      const im = new Image();
      im.onload = () => { if (mia === tanda) dibujar(); ok(); };
      im.onerror = ok;
      im.src = `${base}${juego.carpeta}/${String(i + 1).padStart(3, '0')}.webp`;
      imagenes[i] = im;
    });
  }

  async function cargar() {
    const mia = ++tanda;
    juego = esVertical.matches ? datos.v : datos.h;
    imagenes = new Array(juego.cuadros);
    if (calmado) {
      // imagen fija: solo el último cuadro
      progreso = 1;
      await pedir(juego.cuadros - 1, mia);
      canvas.classList.add('visible');
      return;
    }
    canvas.classList.add('visible');
    // primero un esqueleto de 1 de cada 8, luego el resto, de 6 en 6
    const orden = [...Array(juego.cuadros).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b);
    const siguiente = async () => { while (orden.length && mia === tanda) await pedir(orden.shift(), mia); };
    for (let n = 0; n < 6; n++) siguiente();
  }

  new ResizeObserver(medir).observe(canvas);
  if (!calmado) {
    ScrollTrigger.create({
      trigger: seccion,
      start: 'top top',
      end: () => `+=${innerHeight * largo}`,
      pin: true,
      onUpdate: (s) => { progreso = s.progress; dibujar(); },
    });
  }
  // carga solo cuando la sección se acerca
  const ojo = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    await despuesDe; // primero la portada
    datos = await (await fetch(`${base}manifiesto.json`)).json();
    await cargar();
    esVertical.addEventListener('change', cargar);
  }, { rootMargin: '150% 0px' });
  ojo.observe(seccion);
}
