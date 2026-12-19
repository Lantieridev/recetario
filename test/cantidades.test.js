import test from 'node:test';
import assert from 'node:assert/strict';

const { parseCantidad } = await import('../utils/cantidadParser.js');

test('parseCantidad parses numeric value and unit', () => {
  assert.deepEqual(parseCantidad('2 tazas'), {
    valor: 2,
    unidad: 'tazas',
    textoOriginal: '2 tazas'
  });
});

test('parseCantidad handles non-numeric quantities like "a gusto"', () => {
  assert.deepEqual(parseCantidad('a gusto'), {
    valor: null,
    unidad: null,
    textoOriginal: 'a gusto'
  });
});
