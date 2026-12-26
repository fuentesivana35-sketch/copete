// Baños dibujados en código sobre la foto real de la bola: conservan su relieve.
export const COLORES = { chocolate: [78, 34, 20], cajeta: [170, 90, 28], mango: [255, 166, 6], chamoy: [128, 12, 30] };
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// bola pintada por completo con el color del baño; la luz sale de la propia foto
export function textura(img, tipo) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const c = lienzo(w, h), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, w, h), p = d.data;
  let suma = 0, n = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { suma += p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; n++; }
  const media = suma / (n || 1);
  const [r, g, b] = COLORES[tipo];
  for (let i = 0; i < p.length; i += 4) {
    const k = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / media;
    const sombra = .5 + .5 * Math.min(k, 1.25);
    const brillo = Math.max(0, k - 1.08) * 260;
    p[i] = Math.min(255, r * sombra + brillo);
    p[i + 1] = Math.min(255, g * sombra + brillo * .85);
    p[i + 2] = Math.min(255, b * sombra + brillo * .7);
  }
  ctx.putImageData(d, 0, 0);
  // brillo de luz lateral
  ctx.globalCompositeOperation = 'source-atop';
  ctx.lineCap = 'round';
  ctx.filter = `blur(${w * .012}px)`;
  ctx.strokeStyle = 'rgba(255,240,225,.55)';
  ctx.lineWidth = w * .045;
  ctx.beginPath(); ctx.ellipse(w * .5, h * .52, w * .33, h * .38, 0, Math.PI * 1.08, Math.PI * 1.36); ctx.stroke();
  return c;
}

// borde inferior del baño: ondas gruesas y gotas redondas
export const GOTAS = [[.14, .14, .045], [.31, .07, .04], [.47, .24, .055], [.66, .09, .045], [.83, .18, .04]];
export function borde(x, avance) {
  let y = avance + Math.sin(x * 17) * .025 + Math.sin(x * 41 + 1) * .012;
  let gota = 0;
  for (const [gx, largo, ancho] of GOTAS) {
    const d = Math.abs(x - gx) / ancho;
    if (d < 1) gota = Math.max(gota, largo * Math.sqrt(1 - d * d));
  }
  return y + gota * Math.min(1, avance * 2.2);
}

// canvas con la porción de baño para un avance de 0 a 1
export function capaBano(tex, avance, cobertura = .6, destino = lienzo(tex.width, tex.height)) {
  const w = tex.width, h = tex.height, ctx = destino.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  if (avance <= 0) return destino;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(w + 10, -10);
  const frente = avance * cobertura;
  for (let i = 100; i >= 0; i--) {
    const x = i / 100;
    ctx.lineTo(x * w, borde(x, frente) * h * Math.min(1, .35 + avance));
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'source-in';
  const grosor = w * .012;
  for (const [dx, dy] of [[-grosor, 0], [grosor, 0], [0, -grosor], [0, 0]]) {
    ctx.drawImage(tex, dx, dy);
    ctx.globalCompositeOperation = 'source-atop';
  }
  ctx.restore();
  return destino;
}

// bola ya bañada (para el armador y el ticket)
const hechas = new Map();
export function banada(img, tipo, clave) {
  const k = `${clave}-${tipo}`;
  if (!hechas.has(k)) {
    const c = lienzo(img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    ctx.shadowColor = 'rgba(40,10,0,.45)';
    ctx.shadowBlur = c.width * .02;
    ctx.shadowOffsetY = c.width * .012;
    ctx.drawImage(capaBano(textura(img, tipo), 1, tipo === 'chamoy' ? .34 : .6), 0, 0);
    hechas.set(k, c);
  }
  return hechas.get(k);
}
