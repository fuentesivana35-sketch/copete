// PROVISIONAL: Pete calcado de la p. 18 del brand book. Sustituir por el SVG original.
// Copete en leche (como el póster "hasta el copete", p. 22) para que se lea sobre mamey.
const C = { chicle: '#F7A8CC', zarza: '#42102F', leche: '#FFFAF5', mamey: '#F2542D', barquillo: '#E0A263' };

const rejilla = Array.from({ length: 9 }, (_, i) => {
  const x = 190 + i * 76;
  return `<path d="M${x} 790l240 240M${x + 240} 790l-240 240"/>`;
}).join('');

export const pete = `
<svg class="pete" viewBox="330 280 570 920" role="img" aria-label="Pete, la mascota de Copete, sonriendo y saludando">
  <g class="p-patas">
    <path d="M530 1015L525 1135M647 1015L652 1135" stroke="${C.zarza}" stroke-width="26"/>
    <path d="M431 1186c0-30 28-48 65-59h63v59zM746 1186c0-30-28-48-65-59h-63v59z" fill="${C.leche}"/>
    <path d="M431 1191v-3q0-8 9-8h110q9 0 9 8v3zM618 1191v-3q0-8 9-8h110q9 0 9 8v3z" fill="${C.chicle}"/>
  </g>
  <g fill="none" stroke="${C.zarza}" stroke-width="26" stroke-linecap="round">
    <g class="p-brazo-izq"><path d="M443 853C372 878 328 935 374 1000"/><circle cx="378" cy="1005" r="16" fill="${C.zarza}"/></g>
    <g class="p-brazo-der"><path d="M734 853C825 833 868 750 858 650"/><circle cx="857" cy="637" r="16" fill="${C.zarza}"/></g>
  </g>
  <clipPath id="p-cono"><path d="M434 795h309l-44 210q-4 17-22 17H501q-18 0-22-17z"/></clipPath>
  <path d="M434 795h309l-44 210q-4 17-22 17H501q-18 0-22-17z" fill="${C.barquillo}"/>
  <g clip-path="url(#p-cono)" stroke="#AE7E4C" stroke-width="12" fill="none">${rejilla}</g>
  <rect x="410" y="742" width="356" height="62" rx="30" fill="#C98F5A"/>
  <g class="p-bola">
    <path class="p-bola-forma" fill="${C.chicle}" d="M396 742C396 637 482 551 588 551S781 637 781 742q-38 56-77 0-38 80-77 0-39 56-77 0-38 80-78 0-38 56-76 0z"/>
    <path d="M450 677q28-66 100-84" fill="none" stroke="#FBCFE2" stroke-width="18" stroke-linecap="round"/>
    <g fill="#F48285"><circle class="p-cachete" cx="477" cy="694" r="23"/><circle class="p-cachete" cx="699" cy="694" r="23"/></g>
    <g class="p-ojos">
      <ellipse cx="523" cy="655" rx="21" ry="29" fill="${C.zarza}"/><circle cx="530" cy="643" r="8" fill="${C.leche}"/>
      <ellipse cx="654" cy="655" rx="21" ry="29" fill="${C.zarza}"/><circle cx="661" cy="643" r="8" fill="${C.leche}"/>
    </g>
    <path class="p-parpados" d="M504 657h38M635 657h38" stroke="${C.zarza}" stroke-width="11" stroke-linecap="round" opacity="0"/>
    <path class="p-boca" d="M560 688q29 35 58 0" fill="none" stroke="${C.zarza}" stroke-width="16" stroke-linecap="round"/>
  </g>
  <g class="p-copete">
    <path fill="${C.leche}" d="M461 545c-14-38-2-62 31-72-10-28 1-58 33-68-7-60 45-112 130-111 25 0 36 25 20 34-10 7-22 4-29 14-5 8-5 20-2 36 27 5 40 25 36 51 29 8 46 30 41 62-1 11-5 19-9 26-15 34-236 46-251 28z"/>
    <path d="M524 406q22 18 46 15c38-3 68-34 82-62M492 475q35 24 82 19c48-5 89-29 112-61" fill="none" stroke="${C.mamey}" stroke-width="15" stroke-linecap="round"/>
  </g>
</svg>`;
