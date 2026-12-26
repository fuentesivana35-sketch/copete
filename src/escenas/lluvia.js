import { gsap, ScrollTrigger, calmado } from '../lib/movimiento.js';
import { alAcercarse, imagen } from '../lib/capas.js';
import { pintar } from '../lib/helado.js';
import { chispasSueltas } from '../lib/sprites.js';

const DESNUDO = { base: 'cono', bolas: ['chicle'], bano: 'chocolate', toppings: [] };
const COMPLETO = { ...DESNUDO, toppings: ['chispas', 'crema', 'cereza'] };

export function escenaLluvia(seccion) {
  const canvas = seccion.querySelector('canvas');
  const helado = seccion.querySelector('.helado');
  const remate = seccion.querySelectorAll('.remate > *');
  const ctx = canvas.getContext('2d');
  let M, motor, piezas = [], progreso = 0, caen = false, completo = null, vivo = false, W = 0, H = 0;
  const cursor = { x: -999, y: -999 };

  function poner(esFinal) {
    if (completo === esFinal) return;
    completo = esFinal;
    pintar(helado, esFinal ? COMPLETO : DESNUDO, 225).then((nuevas) => {
      if (calmado || !esFinal) return;
      gsap.fromTo(nuevas, { y: -120, scaleY: 0.7 }, { y: 0, scaleY: 1, duration: 0.5, stagger: 0.08, ease: 'copete' });
    });
    if (esFinal) gsap.to(remate, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: 'copete', overwrite: true });
    else gsap.to(remate, { opacity: 0, y: 24, duration: 0.2, overwrite: true });
    seccion.classList.toggle('con-remate', esFinal);
  }

  // cada pieza se dibuja una vez (con su desenfoque) y luego solo se copia
  function sello(fuente, ancho, desenfoque) {
    const alto = ancho * (fuente.naturalHeight || fuente.height) / (fuente.naturalWidth || fuente.width);
    const borde = desenfoque * 3;
    const c = document.createElement('canvas');
    c.width = ancho + borde * 2;
    c.height = alto + borde * 2;
    const x = c.getContext('2d');
    if (desenfoque) x.filter = `blur(${desenfoque}px)`;
    x.drawImage(fuente, borde, borde, ancho, alto);
    return c;
  }

  async function sembrar() {
    const [galleta, cereza, sueltas] = await Promise.all([imagen('galleta'), imagen('cereza'), chispasSueltas()]);
    const chico = Math.min(W, H) / 700;
    const movil = W < 760;
    // capas: fondo (lenta y borrosa), media (nítida), frente (pegada a la cámara)
    const capas = [
      { n: movil ? 14 : 24, escala: 0.6, blur: 3, vel: 0.25 },
      { n: movil ? 18 : 30, escala: 1, blur: 0, vel: 0.6 },
      { n: movil ? 4 : 7, escala: 3, blur: 9, vel: 1.5 },
    ];
    let semilla = 3;
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    M.Composite.clear(motor.world, false);
    piezas = [];
    capas.forEach((capa, c) => {
      const sellos = sueltas.map((foto) => sello(foto, Math.round(40 * chico * capa.escala + 8), capa.blur));
      const frutas = [sello(cereza, Math.round(70 * chico * capa.escala + 20), capa.blur), sello(galleta, Math.round(100 * chico * capa.escala + 24), capa.blur)];
      for (let i = 0; i < capa.n; i++) {
        const img = i % 9 === 4 ? frutas[0] : i % 9 === 7 ? frutas[1] : sellos[i % sellos.length];
        // columna de en medio despejada en la capa del frente
        let fx = azar();
        if (c === 2) fx = i % 2 ? 0.02 + fx * 0.14 : 0.84 + fx * 0.14;
        const casa = { x: fx * W, y: (0.1 + azar() * 0.85) * H };
        const cuerpo = M.Bodies.circle(casa.x, casa.y, Math.max(6, img.width * 0.22), { frictionAir: 0.06, restitution: 0.45, collisionFilter: { group: -1 } });
        M.Body.setAngle(cuerpo, azar() * 6.28);
        M.Composite.add(motor.world, cuerpo);
        piezas.push({ img, cuerpo, casa, capa: c, vel: capa.vel, fase: azar() * 6.28 });
      }
    });
  }

  function paso(t) {
    if (!vivo || !motor) return;
    for (const p of piezas) {
      const b = p.cuerpo;
      if (caen) continue;
      // suspendidas: un resorte suave a su sitio, que cambia con el scroll según la capa
      const tx = p.casa.x + Math.sin(t * 0.8 + p.fase) * 8;
      const ty = p.casa.y + Math.cos(t + p.fase) * 8 - (progreso - 0.25) * H * p.vel * 0.55;
      let fx = (tx - b.position.x) * 0.0000045, fy = (ty - b.position.y) * 0.0000045;
      const dx = b.position.x - cursor.x, dy = b.position.y - cursor.y, d = Math.hypot(dx, dy);
      if (d < 130 && d > 1) { const f = (1 - d / 130) * 0.00022; fx += (dx / d) * f * 6; fy += (dy / d) * f * 6; }
      M.Body.applyForce(b, b.position, { x: fx * b.mass * 6, y: fy * b.mass * 6 });
      M.Body.setAngularVelocity(b, 0.006 * (p.fase - 3));
    }
    M.Engine.update(motor, 1000 / 60);
    ctx.clearRect(0, 0, W, H);
    for (const p of piezas) {
      const { x, y } = p.cuerpo.position;
      if (y > H + 200) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.cuerpo.angle);
      ctx.drawImage(p.img, -p.img.width / 2, -p.img.height / 2);
      ctx.restore();
    }
    canvas.dataset.piezas = piezas.filter((p) => p.cuerpo.position.y < H).length;
  }

  function soltar(si) {
    if (!motor || caen === si) return;
    caen = si;
    motor.gravity.y = si ? 2.6 : 0;
    for (const p of piezas) {
      p.cuerpo.frictionAir = si ? 0.008 : 0.06;
      if (si) M.Body.setVelocity(p.cuerpo, { x: (W / 2 - p.cuerpo.position.x) * 0.008, y: 3 });
      else {
        M.Body.setPosition(p.cuerpo, { x: p.casa.x, y: Math.min(p.casa.y, H * 0.5) });
        M.Body.setVelocity(p.cuerpo, { x: 0, y: 0 });
      }
    }
  }

  function medir() {
    W = canvas.width = canvas.clientWidth;
    H = canvas.height = canvas.clientHeight;
    if (motor) sembrar();
  }

  if (calmado) {
    seccion.querySelector('.telon').remove();
    alAcercarse(seccion, () => poner(true));
    return;
  }
  gsap.set(remate, { opacity: 0, y: 24 });
  ScrollTrigger.create({
    trigger: seccion, start: 'top top', end: () => `+=${innerHeight * 1.8}`, pin: true,
    onUpdate: (s) => {
      progreso = s.progress;
      // el goteo de chocolate termina de bajar y descubre la escena
      seccion.style.setProperty('--telon', `${Math.min(1, progreso / 0.2) * 130}%`);
      soltar(progreso > 0.55);
      poner(progreso > 0.68);
    },
  });
  ScrollTrigger.create({ trigger: seccion, start: 'top bottom', end: () => `+=${innerHeight * 3.8}`, onToggle: (s) => { vivo = s.isActive; } });
  seccion.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); cursor.x = e.clientX - r.left; cursor.y = e.clientY - r.top; }, { passive: true });
  seccion.addEventListener('pointerleave', () => { cursor.x = cursor.y = -999; });
  alAcercarse(seccion, async () => {
    poner(false);
    M = (await import('matter-js')).default;
    motor = M.Engine.create({ gravity: { x: 0, y: 0 } });
    medir();
    new ResizeObserver(() => { if (canvas.clientWidth !== W || Math.abs(canvas.clientHeight - H) > 120) medir(); }).observe(canvas);
    gsap.ticker.add(paso);
  });
}
