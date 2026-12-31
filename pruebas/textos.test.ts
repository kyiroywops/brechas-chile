import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dias, enClave, fecha, normalizar, numero, plural } from '../src/lib/textos.ts'

test('las fechas no cambian de día por la zona horaria', () => {
  assert.equal(fecha('2026-05-03'), '3 de mayo de 2026')
  assert.equal(fecha('2026-01-01'), '1 de enero de 2026')
  assert.equal(fecha('2025-09-30', true), '30 sept 2025')
})
test('las cifras usan el formato chileno', () => assert.equal(numero(1234567), '1.234.567'))
test('plural concuerda con la cantidad', () => {
  assert.equal(plural(1, 'brecha', 'brechas'), '1 brecha')
  assert.equal(plural(0, 'brecha', 'brechas'), '0 brechas')
  assert.equal(plural(12000, 'brecha', 'brechas'), '12.000 brechas')
})
test('normalizar y enClave quitan tildes y signos', () => {
  assert.equal(normalizar('Ñuñoa Güiña'), 'nunoa guina')
  assert.equal(enClave('Muy alto'), 'muy-alto')
  assert.equal(enClave('¿Administración?'), 'administracion')
})
test('dias cuenta días naturales, también en los cambios de hora', () => {
  assert.equal(dias('2026-04-04', '2026-04-05'), 1)
  assert.equal(dias('2024-02-28', '2024-03-01'), 2)
  assert.equal(dias('2026-02-02', '2026-02-01'), -1)
})
