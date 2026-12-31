import assert from 'node:assert/strict'
import { test } from 'node:test'
import { anioPorRiesgo, demora, mediana, porAnio, porCategoria, porEstado, porRiesgo, porSector, porTitularidad, type Recuento } from '../src/lib/estadisticas.ts'
import { ejemplo } from './ejemplo.ts'

const valores = (lista: Recuento[]) => Object.fromEntries(lista.map((r) => [r.clave, r.valor]))
const muestra = [
  ejemplo({ fecha: '2025-03-10', incidente: '2025-03-10' }),
  ejemplo({ fecha: '2025-06-01', incidente: '2025-05-24', riesgo: 'Muy alto', sector: 'Salud', publica: 'organismo', expuestos: ['rut', 'salud'] }),
  ejemplo({ fecha: '2022-01-31', incidente: null, estado: 'denunciada', publica: 'empresa', expuestos: ['correo'] }),
]

test('los años sin fichas salen con cero', () => {
  assert.deepEqual(porAnio(muestra).map((r) => [r.clave, r.valor]), [['2022', 1], ['2023', 0], ['2024', 0], ['2025', 2]])
  assert.deepEqual(porAnio([]), [])
})
test('recuentos por sector, riesgo, estado, titularidad y categoría', () => {
  assert.deepEqual(porSector(muestra).map((r) => [r.clave, r.valor]), [['servicios', 2], ['salud', 1]])
  assert.deepEqual(valores(porRiesgo(muestra)), { 'muy-alto': 1, alto: 2, medio: 0, bajo: 0 })
  assert.deepEqual(valores(porEstado(muestra)), { confirmada: 2, denunciada: 1 })
  assert.deepEqual(valores(porTitularidad(muestra)), { privada: 1, organismo: 1, empresa: 1 })
  assert.deepEqual(valores(porCategoria(muestra)), { rut: 2, telefono: 1, salud: 1, correo: 1 })
})
test('la mediana ordena por número y no cambia la lista', () => {
  const lista = [100, 9, 20]
  assert.equal(mediana(lista), 20)
  assert.deepEqual(lista, [100, 9, 20])
  assert.equal(mediana([1, 2]), 1.5)
  assert.equal(mediana([]), null)
})
test('la demora excluye lo desconocido y reparte los límites de cada tramo', () => {
  const d = demora(muestra)
  assert.equal(d.mediana, 4)
  assert.equal(d.casos, 2)
  assert.equal(d.fuera, 1)
  assert.deepEqual(valores(d.tramos), { semana: 1, mes: 1, trimestre: 0, anio: 0, mas: 0 })
  const siete = demora([ejemplo({ incidente: '2025-03-03' }), ejemplo({ incidente: '2025-02-08' }), ejemplo({ incidente: '2025-02-07' })])
  assert.deepEqual(valores(siete.tramos), { semana: 1, mes: 1, trimestre: 1, anio: 0, mas: 0 })
  assert.equal(demora([]).mediana, null)
})
test('la tabla anual cuadra con los totales, del más reciente al más antiguo', () => {
  const filas = anioPorRiesgo(muestra)
  assert.deepEqual(filas.map((f) => f.anio), ['2025', '2024', '2023', '2022'])
  assert.deepEqual(filas[0].riesgos, [1, 1, 0, 0])
  for (const f of filas) assert.equal(f.riesgos.reduce((a, b) => a + b, 0), f.total)
})
