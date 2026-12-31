import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cumple } from '../src/lib/filtros.ts'

const fila = { anio: '2025', riesgo: 'muy-alto', sector: 'salud', dato: 'rut correo', texto: 'clinica nunoa rut correo' }

test('sin filtros pasan todas las filas', () => assert.ok(cumple(fila, {})))
test('cada filtro compara el valor completo', () => {
  assert.ok(cumple(fila, { anio: '2025', riesgo: 'muy-alto', sector: 'salud' }))
  assert.ok(!cumple(fila, { riesgo: 'alto' }))
  assert.ok(!cumple(fila, { anio: '202' }))
})
test('dato acepta cualquiera de los de la fila, y no un trozo', () => {
  assert.ok(cumple(fila, { dato: 'rut' }))
  assert.ok(cumple(fila, { dato: 'correo' }))
  assert.ok(!cumple(fila, { dato: 'corr' }))
})
test('la búsqueda ignora tildes, mayúsculas y orden, y exige todas las palabras', () => {
  assert.ok(cumple(fila, { q: '  ÑUÑOA  Clínica ' }))
  assert.ok(!cumple(fila, { q: 'clínica temuco' }))
})
test('los filtros se suman', () => assert.ok(!cumple(fila, { sector: 'salud', dato: 'tarjeta' })))
test('una fila sin el atributo no pasa el filtro', () => assert.ok(!cumple({}, { anio: '2025' })))
