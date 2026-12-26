// Sonido apagado por defecto. El "plop" se sintetiza: no hace falta archivo.
let ctx = null;
let activo = false;
export function alternarSonido() {
  activo = !activo;
  if (activo) { ctx ??= new AudioContext(); ctx.resume(); plop(); }
  return activo;
}
export function plop() {
  if (!activo) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime;
  o.frequency.setValueAtTime(420, t);
  o.frequency.exponentialRampToValueAtTime(90, t + 0.14);
  g.gain.setValueAtTime(0.35, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + 0.2);
}

// "crac" del baño: ruido corto
export function crac() {
  if (!activo) return;
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3 * (i % 900 < 250 ? 1 : 0.15);
  const n = ctx.createBufferSource();
  n.buffer = b;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 900;
  n.connect(f).connect(ctx.destination);
  n.start();
}
