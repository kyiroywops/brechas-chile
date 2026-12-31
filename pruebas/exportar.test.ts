import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aCsv, aJson, celda, columnas, diccionario } from '../src/lib/exportar.ts'
import { sitio } from '../src/sitio.ts'
import { ejemplo } from './ejemplo.ts'

/** Lector de CSV independiente, según RFC 4180. */
function leerCsv(csv: string) {
  const filas: string[][] = [['']]
  let entre = false
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i]
    const fila = filas.at(-1)!
    if (entre) {
      if (c !== '"') fila[fila.length - 1] += c
      else if (csv[i + 1] === '"') fila[fila.length - 1] += csv[++i]
      else entre = false
    } else if (c === '"') entre = true
    else if (c === ',') fila.push('')
    else if (c === '\r' && csv[i + 1] === '\n') {
      filas.push([''])
      i++
    } else fila[fila.length - 1] += c
  }
  return filas.slice(0, -1)
}

test('el CSV se lee de vuelta con comas, comillas y saltos', () => {
  const nombre = 'Uno, "dos"\r\ny tres'
  const csv = aCsv([ejemplo({ nombre }), ejemplo({ id: 'otra', expuestos: ['rut', 'correo'] })])
  assert.equal(csv.charCodeAt(0), 0xfeff)
  const [cabecera, una, otra, ...resto] = leerCsv(csv.slice(1))
  assert.deepEqual(cabecera, columnas)
  assert.equal(resto.length, 0)
  assert.equal(una.length, columnas.length)
  assert.equal(una[columnas.indexOf('nombre')], nombre)
  assert.equal(una[columnas.indexOf('publica')], '')
  assert.equal(una[columnas.indexOf('ficha')], `${sitio.url}/brecha/ejemplo-2025-03-10/`)
  assert.equal(otra[columnas.indexOf('expuestos')], 'rut correo')
  assert.equal(otra[columnas.indexOf('fuentes')], ejemplo().fuentes[0].url)
})
test('neutraliza lo que una hoja de cálculo tomaría por fórmula', () => {
  for (const malo of ['=1+1', '+56', '-1', '@SUM(A1)', '\t=1', ' =1', '\r=1', '＝1']) assert.match(celda(malo), /^"?'/, JSON.stringify(malo))
  assert.equal(celda('=HYPERLINK("x","y")'), `"'=HYPERLINK(""x"",""y"")"`)
  for (const bien of ['a=b', 'Uno-dos', '2025-03-10', 'https://medio.example/?a=1']) assert.equal(celda(bien), bien)
  assert.equal(celda(null), '')
})
test('el JSON conserva las fichas y suma su dirección', () => {
  const brechas = [ejemplo(), ejemplo({ id: 'otra', revision: '2025-05-01' })]
  const salida = JSON.parse(aJson(brechas))
  assert.equal(salida.total, 2)
  assert.equal(salida.revision, '2025-05-01')
  const { ficha, ...resto } = salida.brechas[0]
  assert.deepEqual(resto, brechas[0])
  assert.equal(ficha, `${sitio.url}/brecha/ejemplo-2025-03-10/`)
  assert.equal(JSON.parse(aJson([])).revision, null)
})
test('el diccionario describe todos los campos', () => assert.deepEqual(Object.keys(diccionario).sort(), Object.keys(ejemplo()).sort()))
