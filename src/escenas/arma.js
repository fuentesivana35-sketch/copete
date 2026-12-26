import { gsap, calmado, lenis } from '../lib/movimiento.js';
import * as P from '../lib/pedido.js';
import { pedido, cambiar, alCambiar } from '../lib/pedido-vivo.js';
import { pintar, dibujar } from '../lib/helado.js';
import { alAcercarse, url, imagen } from '../lib/capas.js';
import { plop } from '../lib/sonido.js';
import { pete } from '../pete.js';
import { precios } from '../data/precios.js';
import { bases, banos, toppings, casa } from '../data/menu.js';
import { sabores, sabor, avisoGeneral } from '../data/sabores.js';

const pesos = (n) => `$${n}`;
const extra = (n) => (n ? `+$${n}` : 'sin costo');
const boton = (grupo, id, texto, precio = '', muestra = '') =>
  `<button type="button" class="ficha" data-grupo="${grupo}" data-id="${id}" aria-pressed="false">${muestra}<span>${texto}</span>${precio ? `<small>${precio}</small>` : ''}</button>`;

export function escenaArma(seccion) {
  const $ = (q) => seccion.querySelector(q);
  const helado = $('.helado');
  const dialogo = document.querySelector('#ticket');
  const d = (q) => dialogo.querySelector(q);

  $('[data-piso="casa"]').innerHTML = Object.entries(casa).map(([id, c]) => boton('casa', id, c.nombre, pesos(precios.casa[id]))).join('');
  $('[data-piso="base"]').innerHTML = Object.entries(bases).map(([id, n]) => boton('base', id, n, extra(precios.base[id]))).join('');
  $('[data-piso="bolas"]').innerHTML = sabores.filter((s) => s.vitrina)
    .map((s) => boton('bola', s.id, s.nombre, '', `<i style="background-image:url(${url(`bola-${s.id}`)})"></i>`)).join('');
  $('[data-piso="bano"]').innerHTML = Object.entries(banos).map(([id, n]) => boton('bano', id, n, extra(precios.bano[id]))).join('');
  $('[data-piso="toppings"]').innerHTML = Object.entries(toppings)
    .map(([id, n]) => boton('topping', id, n, extra(id === 'crema' ? precios.crema : precios.topping))).join('');

  let cerca = false;
  async function refrescar(p, animar = true) {
    const c = P.cotizar(p);
    seccion.querySelectorAll('.ficha').forEach((b) => {
      const { grupo, id } = b.dataset;
      const veces = p.bolas.filter((x) => x === id).length;
      const on = { casa: p.casa === id && P.intactoDeCasa(p), base: p.base === id, bola: veces > 0, bano: p.bano === id, topping: p.toppings.includes(id) }[grupo];
      b.setAttribute('aria-pressed', String(on));
      if (grupo === 'bola') b.dataset.veces = veces > 1 ? '×2' : '';
      if (grupo === 'topping') b.disabled = !on && p.toppings.length >= 2;
    });
    $('.mis-bolas').innerHTML = p.bolas.length
      ? p.bolas.map((b, i) => `<button type="button" data-quitar="${i}" aria-label="quitar ${sabor[b].nombre}">${sabor[b].nombre} ✕</button>`).join('')
      : '<span>escoge una o dos</span>';
    $('.lineas').innerHTML = c.lineas.map((l) => `<li><span>${l.concepto}</span><b>${pesos(l.monto)}</b></li>`).join('');
    $('.total b').textContent = pesos(c.total);
    $('.aviso-precio').textContent = c.aviso;
    $('.pedir-ticket').disabled = !p.bolas.length;
    $('.falta').hidden = p.bolas.length > 0;
    if (!cerca) return;
    const nuevas = await pintar(helado, p);
    if (animar && !calmado && nuevas.length) {
      gsap.timeline()
        .fromTo(nuevas, { y: -260 }, { y: 0, duration: 0.3, ease: 'power2.in', stagger: 0.04, onComplete: plop })
        .fromTo(nuevas, { scaleX: 1.16, scaleY: 0.76, transformOrigin: '50% 100%' }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'copete' });
    }
  }
  alCambiar((p) => refrescar(p));
  refrescar(pedido(), false);
  alAcercarse(seccion, () => { cerca = true; refrescar(pedido(), false); });

  seccion.addEventListener('click', (e) => {
    const quitar = e.target.closest('[data-quitar]');
    if (quitar) return cambiar(P.quitarBola(pedido(), Number(quitar.dataset.quitar)));
    const b = e.target.closest('.ficha');
    if (!b) return;
    const { grupo, id } = b.dataset;
    const p = pedido();
    if (grupo === 'casa') cambiar(P.deLaCasa(id));
    if (grupo === 'base') cambiar({ ...p, base: id });
    if (grupo === 'bola') cambiar(P.ponerBola(p, id));
    if (grupo === 'bano') cambiar({ ...p, bano: id });
    if (grupo === 'topping') cambiar(P.alternarTopping(p, id));
  });
  $('.sorpresa').addEventListener('click', () => cambiar(P.sorpresa()));

  // ---------- ticket ----------
  const formulario = d('form.nombre');
  const nombre = d('#nombre');
  const hoja = d('.hoja');
  const cerrar = () => dialogo.close();
  dialogo.addEventListener('close', () => lenis?.start());
  dialogo.querySelectorAll('.cerrar').forEach((b) => b.addEventListener('click', cerrar));

  // un sabor pedido desde la lista va aparte: no borra lo que ya armaste
  let suelto = null;
  const elegir = d('form.elegir');
  const radios = (campo, opciones) => opciones.map(([v, texto], i) =>
    `<label><input type="radio" name="${campo}" value="${v}"${i ? '' : ' checked'}><span>${texto}</span></label>`).join('');
  elegir.querySelector('[data-de="bolas"]').innerHTML = radios('bolas', [[1, `una ${pesos(precios.bolas[1])}`], [2, `dos ${pesos(precios.bolas[2])}`]]);
  elegir.querySelector('[data-de="base"]').innerHTML = radios('base', Object.entries(bases).map(([id, n]) => [id, `${n} ${extra(precios.base[id])}`]));
  let id;
  const armarSuelto = () => {
    suelto = { ...P.nuevoPedido(), base: elegir.elements.base.value, bolas: Array(Number(elegir.elements.bolas.value)).fill(id) };
    elegir.querySelector('.suma b').textContent = pesos(P.cotizar(suelto).total);
  };
  elegir.addEventListener('change', armarSuelto);
  elegir.addEventListener('submit', (e) => {
    e.preventDefault();
    elegir.hidden = true;
    formulario.hidden = false;
    nombre.focus();
  });
  const elActual = () => suelto ?? pedido();
  function pedirSabor(cual) {
    id = cual;
    elegir.reset();
    armarSuelto();
    const foto = elegir.querySelector('img');
    foto.src = `${import.meta.env.BASE_URL}sabores/${id}.webp`;
    foto.alt = `helado de ${sabor[id].nombre}`;
    elegir.querySelector('h2').textContent = sabor[id].nombre;
    elegir.hidden = false;
    formulario.hidden = true;
    hoja.hidden = true;
    d('.confirmacion').textContent = '';
    lenis?.stop();
    dialogo.showModal();
    dialogo.scrollTop = 0;
  }

  function abrir() {
    if (!pedido().bolas.length) return false;
    suelto = null;
    elegir.hidden = true;
    formulario.hidden = false;
    hoja.hidden = true;
    d('.confirmacion').textContent = '';
    lenis?.stop();
    dialogo.showModal();
    nombre.focus();
    return true;
  }
  $('.pedir-ticket').addEventListener('click', abrir);

  const datos = () => {
    const p = elActual();
    const a = P.alergenos(p);
    return {
      p, c: P.cotizar(p), quien: nombre.value.trim(),
      contiene: a.contiene.length ? `contiene: ${a.contiene.join(', ')}` : 'tus sabores no declaran alérgenos',
      preguntar: a.preguntar.length ? `pregunta por alérgenos: ${a.preguntar.join(', ')}` : '',
    };
  };

  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = datos();
    if (!t.quien) { nombre.focus(); return; }
    d('.para').textContent = `para: ${t.quien}`;
    d('.receta').innerHTML = t.c.lineas.map((l) => `<li><span>${l.concepto}</span><b>${pesos(l.monto)}</b></li>`).join('');
    d('.hoja .suma b').textContent = pesos(t.c.total);
    d('.contiene').textContent = t.contiene;
    d('.preguntar').textContent = t.preguntar;
    d('.general').textContent = avisoGeneral;
    formulario.hidden = true;
    hoja.hidden = false;
    d('.guardar').focus();
    festejar(t.p.toppings.includes('crema'));
  });

  function festejar(conCrema) {
    const caja = d('.pete-caja');
    caja.innerHTML = pete + (conCrema ? '<svg class="peine" viewBox="0 0 120 50" aria-hidden="true"><path d="M4 6h112v14H4z" fill="#42102F"/><path d="M10 20v24M24 20v24M38 20v24M52 20v24M66 20v24M80 20v24M94 20v24M108 20v24" stroke="#42102F" stroke-width="7" stroke-linecap="round"/></svg>' : '');
    d('.pete-frase').textContent = conCrema ? 'pete te peina la crema' : 'pete celebra tu antojo';
    if (calmado) return;
    const q = gsap.utils.selector(caja);
    if (conCrema) {
      gsap.fromTo(q('.peine'), { xPercent: -70, rotation: -8 }, { xPercent: 70, rotation: 8, duration: 0.55, repeat: 3, yoyo: true, ease: 'sine.inOut' });
      gsap.fromTo(q('.p-copete'), { skewX: -7, svgOrigin: '588 560' }, { skewX: 0, duration: 0.55, repeat: 3, ease: 'copete' });
    } else {
      gsap.timeline({ repeat: 1 })
        .to(q('.pete'), { y: -26, duration: 0.25, ease: 'power2.out' })
        .to(q('.pete'), { y: 0, duration: 0.25, ease: 'power2.in' })
        .to(q('.pete'), { scaleY: 0.9, scaleX: 1.08, transformOrigin: '50% 100%', duration: 0.1 })
        .to(q('.pete'), { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'copete' });
      gsap.to(q('.p-brazo-der'), { rotation: -28, svgOrigin: '734 853', duration: 0.25, yoyo: true, repeat: 3 });
      gsap.to(q('.p-brazo-izq'), { rotation: 110, svgOrigin: '443 853', duration: 0.25, yoyo: true, repeat: 3 });
    }
  }

  // imagen del ticket, hecha en el navegador; no se envía a ningún lado
  d('.guardar').addEventListener('click', async () => {
    const t = datos();
    const W = 900;
    const c = document.createElement('canvas');
    const x = c.getContext('2d');
    await document.fonts.load("60px 'Bagel Fat One'");
    const renglones = (texto, ancho, fuente) => {
      x.font = fuente;
      const out = [''];
      for (const palabra of texto.split(' ')) {
        const prueba = `${out.at(-1)} ${palabra}`.trim();
        if (x.measureText(prueba).width > ancho && out.at(-1)) out.push(palabra);
        else out[out.length - 1] = prueba;
      }
      return out;
    };
    const receta = t.c.lineas.map((l) => ({ monto: pesos(l.monto), texto: renglones(l.concepto, 620, "500 30px 'Bricolage Grotesque'") }));
    const notas = [t.contiene, t.preguntar, avisoGeneral].filter(Boolean)
      .flatMap((n) => renglones(n, 780, "400 24px 'Bricolage Grotesque'"));
    c.width = W;
    c.height = 800 + receta.reduce((n, r) => n + r.texto.length * 40 + 8, 0) + notas.length * 34 + 160;
    x.fillStyle = '#FFFAF5';
    x.fillRect(0, 0, W, c.height);
    const logo = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = `${import.meta.env.BASE_URL}marca/logo-leche.png`; });
    x.drawImage(logo, W / 2 - 160, 40, 320, 320 * logo.height / logo.width);
    // los sabores en rotación no tienen capas recortadas: va su foto del catálogo
    if (t.p.bolas.every((b) => sabor[b].vitrina)) await dibujar(x, t.p, W / 2, 600, 390);
    else {
      const foto = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = `${import.meta.env.BASE_URL}sabores/${t.p.bolas[0]}.webp`; });
      x.drawImage(foto, W / 2 - 160, 200, 320, 320 * foto.height / foto.width);
    }
    x.fillStyle = '#42102F';
    x.textAlign = 'center';
    x.font = "54px 'Bagel Fat One'";
    x.fillText(`para: ${t.quien}`, W / 2, 680, 800);
    let y = 750;
    x.font = "500 30px 'Bricolage Grotesque'";
    for (const r of receta) {
      x.textAlign = 'right'; x.fillText(r.monto, W - 60, y);
      x.textAlign = 'left';
      for (const l of r.texto) { x.fillText(l, 60, y); y += 40; }
      y += 8;
    }
    x.font = "52px 'Bagel Fat One'";
    y += 40; x.fillText('total', 60, y);
    x.textAlign = 'right'; x.fillText(pesos(t.c.total), W - 60, y);
    x.textAlign = 'left';
    x.font = "400 24px 'Bricolage Grotesque'";
    y += 60;
    for (const n of notas) { x.fillText(n, 60, y); y += 34; }
    x.fillText('Marca ficticia. Sitio de demostración por Brilla Studio', 60, y + 40);
    c.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mi-ticket-copete.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      d('.confirmacion').textContent = 'ticket guardado en tu dispositivo';
    });
  });

  d('.enviar').addEventListener('click', () => {
    d('.confirmacion').textContent = 'pedido simulado: no se envió ningún dato ni se cobró nada';
  });

  return { abrir, pedirSabor };
}
