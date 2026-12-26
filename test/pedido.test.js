import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/lib/pedido.js';
import { sabores, sabor } from '../src/data/sabores.js';

const armar = (cambios) => ({ ...P.nuevoPedido(), ...cambios });

test('ejemplo del pedido: $105', () => {
  const p = armar({ base: 'cono', bolas: ['mamey'], bano: 'chocolate', toppings: ['chispas', 'crema'] });
  assert.equal(P.cotizar(p).total, 105);
});
test('sin nada escogido no cobra extras', () => assert.equal(P.cotizar(P.nuevoPedido()).total, 0));
test('bolas y bases', () => {
  assert.equal(P.cotizar(armar({ bolas: ['mamey'] })).total, 55);
  assert.equal(P.cotizar(armar({ bolas: ['mamey', 'mamey'] })).total, 85);
  assert.equal(P.cotizar(armar({ base: 'vasito', bolas: ['mamey'] })).total, 70);
});
test('precio cerrado de la casa', () => {
  for (const [id, precio] of Object.entries({ peinado: 110, norteno: 90, verbena: 95, siesta: 95 })) {
    assert.equal(P.cotizar(P.deLaCasa(id)).total, precio, id);
  }
});
test('cambiar un piso calcula por partes y avisa', () => {
  const partes = { peinado: 120, norteno: 95, verbena: 105, siesta: 105 };
  for (const [id, total] of Object.entries(partes)) {
    assert.equal(P.cotizar({ ...P.deLaCasa(id), casa: null }).total, total, id);
  }
  const c = P.cotizar({ ...P.deLaCasa('peinado'), base: 'vaso' });
  assert.equal(c.total, 110);
  assert.match(c.aviso, /por partes/);
});
test('volver a la receta recupera el precio cerrado', () => {
  let p = P.alternarTopping(P.deLaCasa('peinado'), 'crema');
  assert.equal(P.cotizar(p).total, 105);
  p = P.alternarTopping(p, 'crema');
  assert.equal(P.cotizar(p).total, 110);
});
test('máximo dos bolas y dos toppings', () => {
  let p = P.nuevoPedido();
  for (const b of ['mamey', 'mango', 'chicle']) p = P.ponerBola(p, b);
  assert.deepEqual(p.bolas, ['mamey', 'chicle']);
  for (const t of ['crema', 'chispas', 'cereza']) p = P.alternarTopping(p, t);
  assert.deepEqual(p.toppings, ['crema', 'chispas']);
});
test('solo los 12 de vitrina', () => {
  assert.equal(sabores.length, 24);
  assert.equal(sabores.filter((s) => s.vitrina).length, 12);
  assert.deepEqual(P.ponerBola(P.nuevoPedido(), 'coco').bolas, []);
});
test('alérgenos: barquillo con trigo; baños y toppings se preguntan', () => {
  const p = armar({ base: 'cono', bolas: ['vainilla', 'pistache'], bano: 'mango', toppings: ['amaranto'] });
  const a = P.alergenos(p);
  assert.deepEqual(a.contiene.sort(), ['huevo', 'leche', 'pistache', 'trigo']);
  assert.deepEqual(a.preguntar, ['baño de mango', 'amaranto']);
  assert.deepEqual(P.alergenos(armar({ bolas: ['limon'] })).contiene, []);
});
test('sorpréndeme siempre es válido', () => {
  for (let i = 0; i < 500; i++) {
    const p = P.sorpresa();
    assert.ok(p.bolas.length >= 1 && p.bolas.length <= 2);
    assert.ok(p.bolas.every((b) => sabor[b].vitrina));
    assert.ok(p.toppings.length <= 2 && new Set(p.toppings).size === p.toppings.length);
    assert.ok(P.cotizar(p).total >= 55);
  }
});
