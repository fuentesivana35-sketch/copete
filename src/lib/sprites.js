// Toppings compuestos: las chispas son las reales de la portada del catálogo; el amaranto no tiene foto.
import { imagen } from './capas.js';

const hechos = {};
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function azarFijo(semilla) {
  return () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
}
export const chispasSueltas = () => Promise.all(Array.from({ length: 11 }, (_, i) => imagen(`chispa-${i + 1}`)));

// se reparten sobre la cúpula de la bola: más chicas y tumbadas hacia la orilla
export async function chispas() {
  if (hechos.chispas) return hechos.chispas;
  const fotos = await chispasSueltas();
  const c = lienzo(600, 300), x = c.getContext('2d'), az = azarFijo(7);
  const puestas = Array.from({ length: 75 }, () => {
    const u = (az() * 2 - 1) * 0.86;
    const techo = 22 + (1 - Math.sqrt(1 - u * u)) * 270;
    return { u, x: 300 + u * 290, y: techo + az() ** 1.4 * 130, giro: az() * Math.PI, foto: fotos[Math.floor(az() * fotos.length)] };
  }).sort((a, b) => a.y - b.y);
  x.shadowColor = 'rgba(60,20,0,.45)';
  x.shadowBlur = 4;
  x.shadowOffsetY = 4;
  for (const p of puestas) {
    const k = 46 * (1 - Math.abs(p.u) * 0.3) / p.foto.naturalWidth;
    x.save();
    x.translate(p.x, p.y);
    x.rotate(p.giro * 0.6 + p.u * 0.9);
    x.drawImage(p.foto, -p.foto.naturalWidth * k / 2, -p.foto.naturalHeight * k / 2, p.foto.naturalWidth * k, p.foto.naturalHeight * k);
    x.restore();
  }
  return (hechos.chispas = c);
}

// grano de papel o de cereal, para que no se vea plano
function grano(x, w, h, semilla, fuerza) {
  const d = x.getImageData(0, 0, w, h), p = d.data, az = azarFijo(semilla);
  for (let i = 0; i < p.length; i += 4) {
    const r = (az() - 0.5) * fuerza;
    p[i] += r; p[i + 1] += r; p[i + 2] += r;
  }
  x.putImageData(d, 0, 0);
}
export function amaranto() {
  return (hechos.amaranto ??= (() => {
    const c = lienzo(600, 300), x = c.getContext('2d'), az = azarFijo(11);
    const granos = Array.from({ length: 420 }, () => {
      const u = (az() * 2 - 1) * 0.88;
      return { x: 300 + u * 290, y: 20 + (1 - Math.sqrt(1 - u * u)) * 270 + az() ** 1.5 * 120, r: 5 + az() * 4.5 };
    }).sort((a, b) => a.y - b.y);
    x.shadowColor = 'rgba(70,35,0,.5)'; x.shadowBlur = 3; x.shadowOffsetY = 3;
    for (const p of granos) {
      const g = x.createRadialGradient(p.x - p.r * 0.4, p.y - p.r * 0.5, 1, p.x, p.y, p.r);
      g.addColorStop(0, '#FFF6DC'); g.addColorStop(0.7, '#E9C98A'); g.addColorStop(1, '#B98A45');
      x.fillStyle = g;
      x.beginPath(); x.ellipse(p.x, p.y, p.r, p.r * 0.85, az() * 3, 0, 7); x.fill();
    }
    grano(x, 600, 300, 13, 34);
    return c;
  })());
}
