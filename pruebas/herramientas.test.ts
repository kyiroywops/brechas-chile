import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { clasificar, clasificarFallo, dominio } from '../herramientas/enlaces.ts'
import { analizar, restos, revisar } from '../herramientas/sitio.ts'
import { sitio } from '../src/sitio.ts'

const pagina = (cuerpo = '', cabeza = '') =>
  `<!doctype html><html><head><title>Título</title><meta name="description" content="Algo">${cabeza}</head><body><h1 id="uno">Hola</h1>${cuerpo}</body></html>`
const errores = (cuerpo: string, cabeza?: string) => analizar(pagina(cuerpo, cabeza)).errores.join('\n')

test('una página correcta no da errores', () => {
  assert.equal(errores('<!-- <h1 style="x"> --><p title="a > b">x</p><script type="module" src="/_astro/a.js"></script><script type="application/ld+json">{"a":"<h1>"}</script>'), '')
})
test('detecta los problemas de una página', () => {
  assert.match(errores('<p id="uno">'), /id repetido: uno/)
  assert.match(errores('<h1>Otro</h1>'), /tiene 2 <h1>/)
  assert.match(errores('<p style="color:red">'), /estilo en línea/)
  assert.match(errores('<style>p{}</style>'), /hoja de estilos en línea/)
  assert.match(errores('<script>alert(1)</script>'), /script en línea/)
  assert.match(errores('<script type="module">let a</script>'), /script en línea/)
  assert.match(errores('<button onclick="x()">'), /manejador en línea onclick/)
  assert.match(errores('<img src="https://otro.example/a.png">'), /recurso de terceros/)
  assert.match(errores('<label for="nada">'), /for="nada"/)
  assert.match(analizar('<h1>x</h1>').errores.join(), /falta el title.*falta la description/)
})
test('detecta restos del original, salvo en citas de las fichas', () => {
  assert.deepEqual(restos('<p>Reclama a la AEPD con tu DNI, en Espa&ntilde;a o en Espa&#xF1;a</p>'), ['AEPD', 'DNI', 'en España'])
  assert.deepEqual(restos('Adaptación de brechas.es, Chile y España'), [])
  assert.deepEqual(restos('<p>También afectó a clientes en España.</p>', ['También afectó a clientes en España.']), [])
})

test('recorre el sitio compilado', () => {
  const dist = mkdtempSync(join(tmpdir(), 'sitio-'))
  const escribir = (archivo: string, contenido: string) => {
    mkdirSync(dirname(join(dist, archivo)), { recursive: true })
    writeFileSync(join(dist, archivo), contenido)
  }
  const mapa = (...rutas: string[]) => escribir('sitemap.xml', rutas.map((r) => `<loc>${sitio.url}${r}</loc>`).join(''))
  try {
    escribir('index.html', pagina(`<a href="/a/?x=1#dos">a</a><a href="${sitio.url}/a/">b</a><a href="#uno">c</a><a href="https://otro.example/">d</a>`))
    escribir('a/index.html', pagina('<h2 id="dos">Dos</h2>'))
    escribir('404.html', pagina('', '<meta name="robots" content="noindex">'))
    escribir('datos/brechas.json', '{"brechas":[]}')
    escribir('rss.xml', `<link>${sitio.url}/a/</link>`)
    escribir('site.webmanifest', '{"start_url":"/"}')
    escribir('_headers', '/*\n  X: y\n/a/*\n  Z: y\n')
    mapa('/', '/a/')
    assert.deepEqual(revisar(dist), [])

    mapa('/', '/b/')
    escribir('_headers', '/*\n  X: y\n/empresa/*\n  Z: y\n')
    escribir('a/index.html', pagina('<a href="/a">x</a><a href="/nada/">x</a><a href="/#tres">x</a>'))
    const salida = revisar(dist).join('\n')
    assert.match(salida, /\/: no existe el fragmento: \/a\/\?x=1#dos/)
    assert.match(salida, /\/a\/: falta la barra final: \/a/)
    assert.match(salida, /\/a\/: no existe: \/nada\//)
    assert.match(salida, /\/a\/: no existe el fragmento: \/#tres/)
    assert.match(salida, /sitemap\.xml: no existe: .*\/b\//)
    assert.match(salida, /sitemap\.xml: falta \/a\//)
    assert.match(salida, /_headers: la regla \/empresa\/\*/)
  } finally {
    rmSync(dist, { recursive: true })
  }
})

test('distingue un enlace roto de uno bloqueado', () => {
  const url = 'https://medio.example/noticia'
  const de = (estado: number, final = url) => clasificar(estado, url, final)[0]
  assert.equal(de(200), 'bien')
  assert.equal(de(404), 'roto')
  assert.equal(de(410), 'roto')
  assert.equal(de(403), 'bloqueado')
  assert.equal(de(429), 'bloqueado')
  assert.equal(de(503), 'dudoso')
  assert.equal(de(200, 'https://medio.example/'), 'dudoso')
  const fallo = (name: string, code?: string) => clasificarFallo(Object.assign(new Error('x', { cause: { code } }), { name }))[0]
  assert.equal(fallo('TypeError', 'ENOTFOUND'), 'roto')
  assert.equal(fallo('TimeoutError'), 'bloqueado')
  assert.equal(fallo('TypeError', 'UND_ERR_CONNECT_TIMEOUT'), 'bloqueado')
  assert.equal(fallo('TypeError', 'EAI_AGAIN'), 'dudoso')
  assert.equal(dominio('https://www.medio.example/a'), 'medio.example')
})
