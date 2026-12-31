import assert from 'node:assert/strict'
import { test } from 'node:test'
import { datosPersonales, dominioBloqueado, fechaReal, luhn, rutValido, validar } from '../src/lib/validacion.ts'
import type { Brecha } from '../src/lib/tipos.ts'
import { ejemplo } from './ejemplo.ts'

const HOY = '2025-12-31'
const revisar = (cambios: object = {}, archivo?: string) => {
  const datos = ejemplo(cambios as Partial<Brecha>)
  return validar([{ archivo: archivo ?? `${datos.id}-${datos.fecha}.json`, datos }], HOY)
}
const fuente = (url: string) => ({ titulo: 'Medio · Titular', url, respalda: 'El caso.' })
/** Comprueba que hay un único error y que habla de lo esperado. */
const falla = (cambios: object, patron: RegExp) => {
  const errores = revisar(cambios)
  assert.equal(errores.length, 1, errores.join('\n') || 'no dio ningún error')
  assert.match(errores[0], patron)
}

test('una ficha correcta no da errores', () => assert.deepEqual(revisar(), []))
test('sin fichas falla', () => assert.equal(validar([], HOY).length, 1))
test('lo que no es un objeto falla sin romper la validación', () => {
  for (const datos of [null, [], 'texto', 3]) assert.equal(validar([{ archivo: 'a.json', datos }], HOY).length, 1)
})

test('la forma es exacta', () => {
  falla({ extra: 1 }, /extra: campo desconocido/)
  const { hechos: _, ...sinHechos } = ejemplo()
  assert.match(validar([{ archivo: 'ejemplo-2025-03-10.json', datos: sinHechos }], HOY).join(), /hechos: falta/)
  falla({ fuentes: [{ ...fuente('https://medio.example/a'), nota: '' }] }, /fuentes\[0\]\.nota: campo desconocido/)
  falla({ hechos: null }, /hechos: debe ser un texto/)
})
test('el nombre del archivo es id y fecha', () => {
  assert.match(revisar({}, 'otro-2025-03-10.json').join(), /debe llamarse ejemplo-2025-03-10\.json/)
  falla({ id: 'Con-Guion' }, /id: solo admite/)
})
test('las fechas son reales, no futuras y coherentes', () => {
  assert.ok(fechaReal('2024-02-29'))
  for (const mala of ['2025-02-29', '2025-13-01', '2025-1-1', '10-03-2025']) assert.ok(!fechaReal(mala), mala)
  falla({ incidente: '2025-02-30' }, /incidente: .* no es una fecha real/)
  falla({ revision: '2026-01-01' }, /revision: .*futuro/)
  falla({ incidente: '2025-03-06' }, /deteccion: .*anterior a incidente/)
  falla({ deteccion: '2025-03-11' }, /fecha: .*anterior a deteccion/)
  falla({ deteccion: null, incidente: '2025-03-11' }, /fecha: .*anterior a incidente/)
  falla({ revision: '2025-03-09' }, /revision: .*anterior a fecha/)
  assert.deepEqual(revisar({ incidente: null, deteccion: null, revision: HOY }), [])
})
test('las enumeraciones solo admiten sus valores', () => {
  falla({ sector: 'Minería' }, /sector:/)
  falla({ riesgo: 'alto' }, /riesgo:/)
  falla({ estado: 'rumor' }, /estado:/)
  falla({ estado: 'denunciada' }, /estado:/)
  falla({ publica: 'privada' }, /publica:/)
  falla({ expuestos: ['rut', 'dni'] }, /"dni" no es una categoría/)
  falla({ expuestos: ['toString'] }, /no es una categoría/)
})
test('los textos no están vacíos ni se pasan de largo', () => {
  falla({ hechos: '  ' }, /hechos: está vacío/)
  falla({ porConfirmar: '' }, /porConfirmar: está vacío/)
  assert.deepEqual(revisar({ titulo: 'ñ'.repeat(100), resumen: 'á'.repeat(120) }), [])
  falla({ titulo: 'a'.repeat(101) }, /titulo: tiene 101/)
  falla({ resumen: 'a'.repeat(121) }, /resumen: tiene 121/)
})
test('expuestos no se repite ni queda vacío', () => {
  falla({ expuestos: ['rut', 'rut'] }, /repetidas/)
  falla({ expuestos: [] }, /expuestos: está vacía/)
})
test('hay al menos una fuente, con URL https, sin credenciales y sin repetir', () => {
  falla({ fuentes: [] }, /fuentes: está vacía/)
  falla({ fuentes: [fuente('http://medio.example/a')] }, /https/)
  falla({ fuentes: [fuente('no es una url')] }, /no es una URL válida/)
  falla({ fuentes: [fuente('https://banco.cl:clave@otra.example/a')] }, /usuario ni contraseña/)
  falla({ fuentes: [fuente('https://localhost/a')] }, /no es público/)
  falla({ fuentes: [fuente('https://medio.example/a'), fuente('https://www.medio.example/a/#fin')] }, /repite la dirección de fuentes\[0\]/)
  assert.deepEqual(revisar({ fuentes: [fuente('https://medio.example/?p=1'), fuente('https://medio.example/?p=2')] }), [])
})
test('las fichas de una entidad coinciden en nombre, sector y titularidad', () => {
  const una = { archivo: 'ejemplo-2025-03-10.json', datos: ejemplo() }
  const otra = (cambios: Partial<Brecha>) => {
    const datos = ejemplo({ fecha: '2025-03-20', ...cambios })
    return { archivo: `${datos.id}-${datos.fecha}.json`, datos }
  }
  assert.deepEqual(validar([una, otra({})], HOY), [])
  assert.match(validar([una, otra({ nombre: 'Otra' })], HOY).join(), /nombre: .*no coincide/)
  assert.match(validar([una, otra({ sector: 'Salud' })], HOY).join(), /sector: .*no coincide/)
  assert.match(validar([una, otra({ publica: 'empresa' })], HOY).join(), /publica: .*no coincide/)
  assert.match(validar([una, otra({ id: 'ejemplo2' })], HOY).join(), /ya usa el id ejemplo/)
})

test('dígito verificador y Luhn', () => {
  // RUT de manual y números de prueba públicos de las redes de pago: no son de nadie.
  assert.ok(rutValido('12345678', '5'))
  assert.ok(rutValido('11111111', '1'))
  assert.ok(rutValido('1000005', 'K'))
  assert.ok(!rutValido('12345678', '9'))
  assert.ok(luhn('4111111111111111'))
  assert.ok(!luhn('4111111111111112'))
})
test('detecta posibles datos personales', () => {
  const casos: [string, string][] = [
    ['El RUT 12.345.678-5 apareció', 'RUT'],
    ['rut:12345678-5.', 'RUT'],
    ['RUT 1.000.005-k', 'RUT'],
    ['RUT 12.345.678–5', 'RUT'],
    ['Escribe a juana.perez+x@correo.example hoy', 'correo electrónico'],
    ['Llama al +56 9 1234 5678', 'teléfono'],
    ['wsp 56912345678', 'teléfono'],
    ['Llama al 9 1234 5678.', 'teléfono'],
    ['Llama al 912345678', 'teléfono'],
    ['Llama al +56 2 2345 6789', 'teléfono'],
    ['Llama al (2) 2345 6789', 'teléfono'],
    ['Tarjeta 4111 1111 1111 1111', 'número de tarjeta'],
    ['Tarjeta 5555555555554444', 'número de tarjeta'],
    ['Tarjeta 3782 822463 10005', 'número de tarjeta'],
  ]
  for (const [texto, tipo] of casos) assert.deepEqual(datosPersonales(texto), [tipo], texto)
})
test('no confunde cifras, fechas ni identificadores con datos personales', () => {
  for (const texto of [
    'Afectó a 12.345.678 personas en 2025.',
    'Entre 14.000.000 y 912.345.678 registros',
    'Del 2024-01-15 al 2025-03-10, entre 2019-2024',
    'El RUT 12.345.678-9 no es válido',
    'Ley 21.719 y Ley 19.628, artículo 14-5',
    'La multa fue de $1.234.567.890 (9 de cada 10)',
    'Unas 400.000 fotos y 5.000 cédulas; 1 2345 6789',
    'Expediente C1234-25, rol 4567-2024',
    'La cuenta @entidad en redes',
    'Referencia 1234567890123456',
    'CVE-2024-12345 y 550e8400-e29b-41d4-a716-446655440000',
  ]) assert.deepEqual(datosPersonales(texto), [], texto)
})
test('en las URL admite fechas e identificadores, pero no datos personales', () => {
  for (const url of ['/noticia/20240115-3/', '/noticia-912345678', '/@medio/status/1890123456789012345', '/mapa/@-33.45,-70.66', '/2025/03/10/caso-12-000-clientes'])
    assert.deepEqual(datosPersonales(url, true), [], url)
  falla({ fuentes: [fuente('https://medio.example/ver?rut=12345678-5')] }, /url: puede contener un RUT/)
  falla({ fuentes: [fuente('https://medio.example/ver?m=ana%40correo.example')] }, /url: puede contener un correo/)
  falla({ fuentes: [fuente('https://wa.example/56912345678')] }, /url: puede contener un teléfono/)
})
test('lo que cumple el dígito de control, pero no puede ser el dato, no se marca', () => {
  const dv = '0123456789k'.split('').find((d) => rutValido('20240115', d))!
  assert.deepEqual(datosPersonales(`/noticia/20240115-${dv}/`, true), [])
  assert.deepEqual(datosPersonales(`RUT 20240115-${dv}`), ['RUT'])
  const ajena = '0123456789'.split('').map((d) => '189012345678901' + d).find(luhn)!
  assert.deepEqual(datosPersonales(`Referencia ${ajena}`), [])
})
test('revisa todos los textos sin repetir el dato en el mensaje', () => {
  for (const campo of ['titulo', 'resumen', 'hechos', 'datos', 'respuesta', 'consejo', 'vinculoChile', 'porConfirmar', 'riesgoMotivo']) {
    const errores = revisar({ [campo]: 'Es 12.345.678-5' })
    assert.equal(errores.length, 1, campo)
    assert.ok(!errores[0].includes('12.345.678'), campo)
  }
  falla({ fuentes: [{ ...fuente('https://medio.example/a'), respalda: 'RUT 12.345.678-5' }] }, /respalda: puede contener un RUT/)
})
test('bloquea los sitios de filtraciones y de pegado', () => {
  for (const url of ['https://pastebin.com/abc', 'https://www.mega.nz/file/x', 'https://abcdefghij234567.onion/x', 'https://web.archive.org/web/2025/https://pastebin.com/abc'])
    assert.ok(revisar({ fuentes: [fuente(url)] }).some((e) => /no se admite/.test(e)), url)
  falla({ hechos: 'Se publicó en abcdefghij234567.onion hace poco' }, /hechos: no se admite/)
  for (const bien of ['https://not.me/', 'https://restaurant.me/a', 'https://pastebin.com.medio.example/', 'el foro BreachForums'])
    assert.equal(dominioBloqueado(bien), undefined, bien)
})
