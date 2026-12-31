// Revisa el sitio ya compilado. Uso, después de compilar: node herramientas/sitio.ts [carpeta]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { sitio } from '../src/sitio.ts'

interface Etiqueta {
  nombre: string
  atributos: Map<string, string>
  /** Solo en script, style y title. */
  contenido?: string
}

const entidades: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const descifrar = (s: string) =>
  s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (todo, hex, dec, nombre) =>
    nombre ? (entidades[nombre] ?? todo) : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)),
  )

/** Lector mínimo de HTML: basta para lo que genera Astro y evita depender de un paquete. */
export function leerHtml(html: string): Etiqueta[] {
  const etiquetas: Etiqueta[] = []
  const partes = /<!--[\s\S]*?-->|<([a-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi
  for (let m = partes.exec(html); m; m = partes.exec(html)) {
    if (!m[1]) continue
    const nombre = m[1].toLowerCase()
    const atributos = new Map<string, string>()
    for (const [, clave, a, b, c] of m[2].matchAll(/([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g))
      atributos.set(clave.toLowerCase(), descifrar(a ?? b ?? c ?? ''))
    const etiqueta: Etiqueta = { nombre, atributos }
    if (['script', 'style', 'title'].includes(nombre)) {
      const resto = html.slice(partes.lastIndex)
      const fin = resto.search(new RegExp(`</${nombre}\\s*>`, 'i'))
      etiqueta.contenido = resto.slice(0, fin < 0 ? undefined : fin)
      partes.lastIndex += etiqueta.contenido.length
    }
    etiquetas.push(etiqueta)
  }
  return etiquetas
}

const prohibidos = [/\bAEPD\b/, /\bINCIBE\b/, /\bDNI\b/, /brechas_es/, /\ben España\b/i, /midudev\.webp/]
/** Restos del sitio original. `citas` son textos de las fichas, donde esas palabras pueden ser legítimas. */
export function restos(contenido: string, citas: string[] = []) {
  let texto = descifrar(contenido)
  for (const cita of citas) texto = texto.replaceAll(cita, ' ')
  return prohibidos.flatMap((p) => p.exec(texto)?.[0] ?? [])
}

const recursos: Record<string, string> = { img: 'src', script: 'src', source: 'src', video: 'src', audio: 'src', iframe: 'src', embed: 'src', object: 'data', use: 'href', image: 'href' }
const referencias = ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'popovertarget', 'list']

export interface Analisis {
  errores: string[]
  ids: Set<string>
  /** Direcciones de esta página, para comprobar que existen. */
  enlaces: string[]
  indexable: boolean
}
/** Lo que se puede comprobar mirando una sola página. */
export function analizar(html: string): Analisis {
  const etiquetas = leerHtml(html)
  const errores: string[] = []
  const enlaces: string[] = []
  const ids = new Set<string>()
  const meta = (nombre: string) => etiquetas.find((e) => e.nombre === 'meta' && e.atributos.get('name') === nombre)?.atributos.get('content')

  for (const { nombre, atributos, contenido } of etiquetas) {
    const id = atributos.get('id')
    if (id !== undefined) {
      if (!id) errores.push(`id vacío en <${nombre}>`)
      else if (ids.has(id)) errores.push(`id repetido: ${id}`)
      ids.add(id)
    }
    if (atributos.has('style')) errores.push(`estilo en línea en <${nombre}>`)
    if (nombre === 'style') errores.push('hoja de estilos en línea')
    if (nombre === 'script' && !atributos.has('src')) {
      if (atributos.get('type') !== 'application/ld+json') errores.push('script en línea')
      else
        try {
          JSON.parse(contenido ?? '')
        } catch {
          errores.push('los datos estructurados no son JSON válido')
        }
    }
    for (const clave of atributos.keys()) if (/^on[a-z]+$/.test(clave)) errores.push(`manejador en línea ${clave} en <${nombre}>`)

    const recurso = nombre === 'link' && !['canonical', 'alternate'].includes(atributos.get('rel') ?? '') ? 'href' : recursos[nombre]
    for (const clave of ['href', 'src', 'poster', 'data', 'action']) {
      const valor = atributos.get(clave)
      if (valor === undefined) continue
      if (/^javascript:/i.test(valor)) errores.push(`enlace javascript: en <${nombre}>`)
      else enlaces.push(valor)
      if (clave === recurso && !interno(valor)) errores.push(`recurso de terceros: ${valor}`)
    }
    for (const candidata of atributos.get('srcset')?.split(',') ?? []) enlaces.push(candidata.trim().split(/\s+/)[0])
    if (nombre === 'meta' && /^og:(?:url|image)$/.test(atributos.get('property') ?? '')) enlaces.push(atributos.get('content') ?? '')
  }
  for (const { nombre, atributos } of etiquetas)
    for (const clave of referencias)
      for (const id of atributos.get(clave)?.split(/\s+/).filter(Boolean) ?? [])
        if (!ids.has(id)) errores.push(`${clave}="${id}" en <${nombre}> no apunta a ningún elemento`)

  const h1 = etiquetas.filter((e) => e.nombre === 'h1').length
  if (h1 !== 1) errores.push(`tiene ${h1} <h1> y debe tener uno`)
  if (!etiquetas.find((e) => e.nombre === 'title')?.contenido?.trim()) errores.push('falta el title')
  if (!meta('description')?.trim()) errores.push('falta la description')
  return { errores, ids, enlaces, indexable: !/noindex/.test(meta('robots') ?? '') }
}

/** Si la dirección pertenece al sitio. Los datos incrustados (data:) no: la política de seguridad los bloquea. */
const interno = (href: string) => !/^[a-z][a-z\d+.-]*:|^\/\//i.test(href) || href === sitio.url || href.startsWith(sitio.url + '/')

export function revisar(dist: string): string[] {
  const errores: string[] = []
  const archivos = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((a) => statSync(join(dist, a)).isFile())
  const leer = (archivo: string) => readFileSync(join(dist, archivo), 'utf8')
  const rutaDe = (archivo: string) => '/' + archivo.split(sep).join('/').replace(/(^|\/)index\.html$/, '$1')
  const paginas = new Map(archivos.filter((a) => a.endsWith('.html')).map((a) => [rutaDe(a), analizar(leer(a))]))
  const rutas = new Set(archivos.map(rutaDe))
  if (!paginas.size) return ['no hay páginas compiladas']

  const comprobar = (href: string, desde: string) => {
    if (!interno(href)) return
    const url = URL.parse(href, sitio.url + desde)
    if (!url) return void errores.push(`${desde}: enlace no válido: ${href}`)
    const ruta = decodeURIComponent(url.pathname)
    if (!rutas.has(ruta)) return void errores.push(`${desde}: ${rutas.has(ruta + '/') ? 'falta la barra final' : 'no existe'}: ${href}`)
    const fragmento = decodeURIComponent(url.hash.slice(1))
    if (fragmento && paginas.has(ruta) && !paginas.get(ruta)!.ids.has(fragmento)) errores.push(`${desde}: no existe el fragmento: ${href}`)
  }

  const citas: string[] = []
  const recoger = (v: unknown): void => {
    if (typeof v === 'string') {
      if (prohibidos.some((p) => p.test(v))) citas.push(v)
    } else if (v && typeof v === 'object') Object.values(v).forEach(recoger)
  }
  if (rutas.has('/datos/brechas.json')) recoger(JSON.parse(leer('datos/brechas.json')).brechas)
  else errores.push('/datos/brechas.json: no existe')

  for (const [ruta, { errores: propios, enlaces }] of paginas) {
    errores.push(...propios.map((e) => `${ruta}: ${e}`))
    for (const href of new Set(enlaces)) comprobar(href, ruta)
  }
  for (const archivo of archivos) {
    if (!/\.(?:html|xml|txt|js|css|svg|webmanifest)$/.test(archivo)) continue
    const contenido = leer(archivo)
    for (const resto of restos(contenido, citas)) errores.push(`${rutaDe(archivo)}: resto del sitio original: «${resto}»`)
    if (archivo.endsWith('.css'))
      for (const [, valor] of contenido.matchAll(/url\(\s*["']?([^"')]+)/g)) {
        if (!interno(valor)) errores.push(`${rutaDe(archivo)}: recurso de terceros o incrustado: ${valor.slice(0, 60)}`)
        else if (!valor.startsWith('#')) comprobar(valor, rutaDe(archivo))
      }
  }

  // El mapa del sitio y las páginas indexables deben coincidir.
  if (rutas.has('/sitemap.xml')) {
    const mapa = [...leer('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => descifrar(loc))
    for (const loc of mapa) interno(loc) ? comprobar(loc, '/sitemap.xml') : errores.push(`/sitemap.xml: dirección ajena: ${loc}`)
    const listadas = new Set(mapa.map((loc) => URL.parse(loc)?.pathname))
    if (listadas.size !== mapa.length) errores.push('/sitemap.xml: hay direcciones repetidas')
    for (const [ruta, { indexable }] of paginas) {
      if (indexable && !listadas.has(ruta)) errores.push(`/sitemap.xml: falta ${ruta}`)
      if (!indexable && listadas.has(ruta)) errores.push(`/sitemap.xml: ${ruta} es noindex`)
    }
  } else errores.push('/sitemap.xml: no existe')

  if (rutas.has('/rss.xml')) for (const [, enlace] of leer('rss.xml').matchAll(/<link>([^<]+)<\/link>/g)) comprobar(descifrar(enlace), '/rss.xml')
  else errores.push('/rss.xml: no existe')
  if (rutas.has('/site.webmanifest')) {
    const { start_url, icons = [], shortcuts = [] } = JSON.parse(leer('site.webmanifest'))
    for (const href of [start_url, ...icons.map((i: { src: string }) => i.src), ...shortcuts.map((s: { url: string }) => s.url)]) comprobar(href, '/site.webmanifest')
  } else errores.push('/site.webmanifest: no existe')
  if (existsSync(join(dist, '_headers'))) {
    for (const [regla] of leer('_headers').matchAll(/^\/\S*/gm)) {
      const existe = regla.endsWith('*') ? [...rutas].some((r) => r.startsWith(regla.slice(0, -1))) : rutas.has(regla)
      if (!existe) errores.push(`/_headers: la regla ${regla} no corresponde a ninguna ruta`)
    }
  } else errores.push('/_headers: no existe')
  return errores
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dist = resolve(process.argv[2] ?? join(import.meta.dirname, '../dist'))
  const errores = existsSync(dist) ? revisar(dist) : [`No existe ${relative('.', dist) || dist}: compila primero con bun run build`]
  if (errores.length) {
    console.error(errores.join('\n'))
    console.error(`\n${errores.length} ${errores.length === 1 ? 'problema' : 'problemas'}.`)
    process.exitCode = 1
  } else console.log('El sitio compilado está correcto.')
}
