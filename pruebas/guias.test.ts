import assert from 'node:assert/strict'
import { test } from 'node:test'
import { casosDe, consultaGuias, guiaDe, guias, rutaGuia, type Enlace, type Paso } from '../src/lib/guias.ts'
import { categorias, type Categoria } from '../src/lib/tipos.ts'
import { datosPersonales, dominioBloqueado, fechaReal, hoyEnChile } from '../src/lib/validacion.ts'
import { ejemplo } from './ejemplo.ts'

const pasosDe = (g: (typeof guias)[number]): Paso[] => [...g.hoy, ...g.despues, ...g.usados.pasos, ...g.canales]
const enlacesDe = (g: (typeof guias)[number]): Enlace[] => [...pasosDe(g).flatMap((p) => p.enlace ?? []), ...g.fuentes]

test('las claves son únicas y sirven para una ruta', () => {
  assert.ok(guias.length)
  assert.equal(new Set(guias.map((g) => g.clave)).size, guias.length)
  for (const g of guias) assert.match(rutaGuia(g), /^\/guias\/[a-z0-9-]+\/$/)
})
test('cada categoría pertenece como mucho a una guía', () => {
  const todas = guias.flatMap((g) => [...g.categorias, ...g.tambien])
  assert.equal(new Set(todas).size, todas.length)
  for (const c of todas) assert.ok(Object.hasOwn(categorias, c), c)
})
test('guiaDe lleva a la guía de la categoría, principal o adicional', () => {
  for (const g of guias) for (const c of [...g.categorias, ...g.tambien]) assert.equal(guiaDe(c), rutaGuia(g))
  const tratadas = new Set(guias.flatMap((g) => [...g.categorias, ...g.tambien]))
  for (const c of Object.keys(categorias) as Categoria[]) if (!tratadas.has(c)) assert.equal(guiaDe(c), null)
})
test('casosDe cuenta cada ficha una vez y no suma las categorías adicionales', () => {
  const g = guias.find((g) => g.clave === 'rut')!
  const doble = ejemplo({ expuestos: ['rut', 'documento'] })
  assert.deepEqual(casosDe(g, [doble, ejemplo({ expuestos: ['nacimiento'] })]), [doble])
})
test('no hay textos vacíos ni secciones sin contenido', () => {
  for (const g of guias) {
    for (const lista of [g.entrada, g.hoy, g.despues, g.usados.pasos, g.evitar, g.canales, g.fuentes]) assert.ok(lista.length, g.clave)
    for (const texto of [g.nombre, g.titulo, g.descripcion, ...g.entrada, ...g.evitar, ...pasosDe(g).flatMap((p) => [p.titulo, p.texto])]) assert.ok(texto.trim(), g.clave)
  }
})
test('los enlaces son internos a una guía que existe, teléfonos o https', () => {
  const rutas = new Set(guias.map(rutaGuia))
  for (const g of guias)
    for (const { url } of enlacesDe(g)) {
      if (url.startsWith('/guias/')) assert.ok(rutas.has(url), `${g.clave}: ${url}`)
      else if (url.startsWith('/')) assert.match(url, /\/(?:[?#].*)?$/, `${g.clave}: ${url}`)
      else if (url.startsWith('tel:')) assert.match(url, /^tel:[+*\d]+$/, `${g.clave}: ${url}`)
      else {
        const { protocol, username, password } = new URL(url)
        assert.deepEqual([protocol, username, password], ['https:', '', ''], `${g.clave}: ${url}`)
        assert.equal(dominioBloqueado(url), undefined, url)
        assert.deepEqual(datosPersonales(url, true), [], url)
      }
    }
})
test('la fecha de consulta es real y no futura', () => {
  assert.ok(fechaReal(consultaGuias))
  assert.ok(consultaGuias <= hoyEnChile())
})
