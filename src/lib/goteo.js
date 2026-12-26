// El "goteo" del brand book (p. 21): abre las secciones.
export function goteo(color) {
  const largos = [58, 92, 40, 74, 110, 52, 84, 36, 96, 64, 46, 80];
  let d = 'M0 0H1200V18';
  for (let i = 11; i >= 0; i--) {
    const x = i * 100, y = largos[i];
    d += `H${x + 82}V${y}a32 32 0 0 1-64 0V18`;
  }
  return `<svg class="goteo" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true"><path d="${d}H0Z" fill="${color}"/></svg>`;
}
export const goteos = () => document.querySelectorAll('[data-goteo]').forEach((s) => s.insertAdjacentHTML('afterbegin', goteo(s.dataset.goteo)));
