import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buscarRiesgos, combinaciones, interpretar, leerDatos, reunir, type Cruzable } from '../src/lib/cruce.ts'
import { categorias } from '../src/lib/tipos.ts'

const una: Cruzable = { id: 'una', datos: ['contrasena'] }
const otra: Cruzable = { id: 'otra', datos: ['correo'] }

test('las reglas son únicas y solo usan categorías que existen', () => {
  assert.equal(new Set(combinaciones.map((c) => c.id)).size, combinaciones.length)
  for (const c of combinaciones) for (const dato of c.grupos.flat()) assert.ok(Object.hasOwn(categorias, dato), `${c.id}: ${dato}`)
})
test('un riesgo aparece al juntar entidades que por separado no lo tienen', () => {
  assert.deepEqual(buscarRiesgos([una]), [])
  assert.deepEqual(buscarRiesgos([otra]), [])
  assert.deepEqual(buscarRiesgos([una, otra]), [{ id: 'acceso', con: ['una', 'otra'], soloAlCruzar: true }])
})
test('si una entidad basta, no se atribuye al cruce', () => {
  const completa: Cruzable = { id: 'completa', datos: ['contrasena', 'correo'] }
  assert.deepEqual(buscarRiesgos([completa, otra]).find((r) => r.id === 'acceso'), { id: 'acceso', con: ['completa', 'otra'], soloAlCruzar: false })
})
test('sin entidades no hay nada', () => {
  assert.deepEqual(buscarRiesgos([]), [])
  assert.deepEqual(reunir([]), [])
})
test('reunir agrupa por categoría, en su orden', () => {
  assert.deepEqual(reunir([{ id: 'a', datos: ['correo', 'rut'] }, { id: 'b', datos: ['rut'] }]), [{ dato: 'rut', con: ['a', 'b'] }, { dato: 'correo', con: ['a'] }])
})
test('lo guardado en el navegador se limpia antes de usarse', () => {
  const existentes = new Set(['una', 'otra'])
  assert.deepEqual(interpretar('["una","una","borrada",3,null]', existentes), ['una'])
  for (const malo of [null, '', '{', '{}', 'null', '"una"']) assert.deepEqual(interpretar(malo, existentes), [], String(malo))
  assert.deepEqual(leerDatos('rut toString inventado correo'), ['rut', 'correo'])
  assert.deepEqual(leerDatos(), [])
})
