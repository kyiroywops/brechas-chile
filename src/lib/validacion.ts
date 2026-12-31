import { categorias, riesgos, sectores, type Brecha, type Fuente } from './tipos.ts'
import { normalizar } from './textos.ts'

export interface Archivo {
  /** Nombre del archivo, sin carpeta. */
  archivo: string
  datos: unknown
}

/** Hoy en Chile (AAAA-MM-DD). */
export const hoyEnChile = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date())

// --- Posibles datos personales ---

export function rutValido(cuerpo: string, dv: string) {
  let suma = 0
  let factor = 2
  for (const cifra of [...cuerpo].reverse()) {
    suma += Number(cifra) * factor
    factor = factor === 7 ? 2 : factor + 1
  }
  const resto = 11 - (suma % 11)
  return (resto === 11 ? '0' : resto === 10 ? 'k' : String(resto)) === dv.toLowerCase()
}
export function luhn(numero: string) {
  const suma = [...numero].reverse().reduce((total, cifra, i) => {
    const n = Number(cifra) * (i % 2 ? 2 : 1)
    return total + (n > 9 ? n - 9 : n)
  }, 0)
  return suma % 10 === 0
}
export function fechaReal(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const d = new Date(iso + 'T00:00:00Z')
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso)
}

// Los límites evitan cortar un trozo de un número o de un identificador más largo.
const rut = /(?<![\p{L}\d.,]|\d-)(\d{1,2}(?:\.\d{3}){2}|\d{7,8})\s?-\s?([\dk])(?![\p{L}\d]|-\d)/giu
const correo = /[\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.\p{L}{2,}/u
const conPrefijo = /(?<!\d)(?:\+|00)?56[\s.()-]{0,3}(?:9[\s.-]?\d{4}[\s.-]?\d{4}|(?:2[\s.()-]{0,3}\d|[3-7]\d)[\s.()-]{0,3}\d{3}[\s.-]?\d{4})(?!\d)/
const fijo = /\(0?(?:2|[3-7]\d)\)\s?\d{3,4}[\s-]?\d{3,4}(?!\d)/
// Sin prefijo solo se acepta un celular. Los puntos no cuentan: «912.345.678» es una cantidad.
const celular = /(?<![\d.,+-])(?:9[\s-]?\d{4}[\s-]?\d{4})(?![\d]|[.,-]\d)/
const tarjeta = /(?<![\p{L}\d]|\d[.,-])(?:\d{4}([ -]?)\d{4}\1\d{4}\1\d{1,7}|3[47]\d{2}([ -]?)\d{6}\2\d{5})(?![\p{L}\d]|[.,-]\d)/gu
const emisor = /^(?:4(?:\d{12}|\d{15}|\d{18})|(?:5[1-5]|2[2-7])\d{14}|3[47]\d{13}|6\d{15,18})$/

function decodificar(texto: string) {
  try {
    return decodeURIComponent(texto)
  } catch {
    return texto
  }
}

/** Tipos de dato personal que parecen estar en el texto. Con `url`, admite los identificadores habituales de una dirección. */
export function datosPersonales(original: string, url = false): string[] {
  const texto = original.normalize('NFKC').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
  const hallazgos: string[] = []
  const hayRut = [...texto.matchAll(rut)].some(([, cuerpo, dv]) => {
    // En una URL, 20240115-3 suele ser la fecha de la noticia.
    if (url && fechaReal(cuerpo.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'))) return false
    return rutValido(cuerpo.replaceAll('.', ''), dv)
  })
  if (hayRut) hallazgos.push('RUT')
  if (correo.test(texto)) hallazgos.push('correo electrónico')
  if (conPrefijo.test(texto) || (!url && (celular.test(texto) || fijo.test(texto)))) hallazgos.push('teléfono')
  const hayTarjeta = [...texto.matchAll(tarjeta)].some(([n]) => {
    const cifras = n.replace(/\D/g, '')
    return emisor.test(cifras) && luhn(cifras)
  })
  if (hayTarjeta) hallazgos.push('número de tarjeta')
  return hallazgos
}

// --- Sitios que no se enlazan ni se nombran como dirección ---

/** Sitios de pegado, de descarga anónima y de venta o difusión de filtraciones. Incluye sus subdominios. */
export const dominiosBloqueados = [
  '0bin.net', 'controlc.com', 'dpaste.com', 'dpaste.org', 'ghostbin.com', 'hastebin.com', 'justpaste.it', 'paste.ee',
  'pastebin.com', 'pastes.io', 'privatebin.net', 'rentry.co', 'rentry.org', 'throwbin.io',
  'anonfiles.com', 'bayfiles.com', 'gofile.io', 'mediafire.com', 'mega.io', 'mega.nz', 'pixeldrain.com', 'sendspace.com', 'transfer.sh', 'workupload.com',
  'breached.vc', 'breachforums.bf', 'breachforums.cx', 'breachforums.is', 'breachforums.st', 'cracked.io', 'cracked.to', 'databases.today',
  'ddosecrets.com', 'dehashed.com', 'doxbin.com', 'doxbin.net', 'doxbin.org', 'enlacehacktivista.org', 'exploit.in', 'intelx.io',
  'leak-lookup.com', 'leakbase.cc', 'leakbase.io', 'nulled.to', 'raidforums.com', 'snusbase.com', 'weleakinfo.com', 'xss.is',
  't.me', 'telegram.me',
]
/** Primer dominio bloqueado que aparece en el texto o la URL, aunque vaya dentro de otra dirección. */
export function dominioBloqueado(texto: string) {
  const dominios = texto.toLowerCase().match(/(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]+/g) ?? []
  return dominios.find((d) => /\.(?:onion|i2p)$/.test(d) || dominiosBloqueados.some((b) => d === b || d.endsWith('.' + b)))
}

// --- Forma de la ficha ---

/** Devuelve el problema del valor, o nada si es correcto. */
type Regla = (valor: unknown) => string | undefined

const texto = (maximo = 4000): Regla => (v) => {
  if (typeof v !== 'string') return 'debe ser un texto'
  if (!v.trim()) return 'está vacío'
  if (v !== v.trim()) return 'tiene espacios al principio o al final'
  if (/\p{Cc}/u.test(v)) return 'tiene saltos de línea o caracteres de control'
  const largo = [...v].length
  if (largo > maximo) return `tiene ${largo} caracteres y el máximo es ${maximo}`
}
const uno = (valores: readonly unknown[]): Regla => (v) =>
  valores.includes(v) ? undefined : `${JSON.stringify(v)} no es un valor permitido (${valores.map((x) => x ?? 'null').join(', ')})`
const oNulo = (regla: Regla): Regla => (v) => (v === null ? undefined : regla(v))
const dia: Regla = (v) => {
  if (typeof v !== 'string' || !fechaReal(v)) return `${JSON.stringify(v)} no es una fecha real AAAA-MM-DD`
  if (v < '1990') return `${v} es demasiado antigua`
}
const lista: Regla = (v) => (Array.isArray(v) ? (v.length ? undefined : 'está vacía') : 'debe ser una lista')

// Los tipos obligan a que estas reglas cubran todos los campos de Brecha y de Fuente.
const reglas: Record<keyof Brecha, Regla> = {
  id: (v) => (typeof v === 'string' && /^[a-z0-9]+$/.test(v) ? undefined : 'solo admite a-z y 0-9'),
  nombre: texto(100),
  sector: uno(sectores),
  publica: uno(['empresa', 'organismo', null]),
  fecha: dia,
  incidente: oNulo(dia),
  deteccion: oNulo(dia),
  estado: uno(['confirmada', 'denunciada']),
  riesgo: uno(riesgos),
  riesgoMotivo: texto(),
  titulo: texto(100),
  resumen: texto(120),
  hechos: texto(),
  datos: texto(),
  expuestos: lista,
  respuesta: texto(),
  consejo: texto(),
  vinculoChile: texto(),
  porConfirmar: oNulo(texto()),
  revision: dia,
  fuentes: lista,
}
const reglasFuente: Record<keyof Fuente, Regla> = { titulo: texto(300), url: texto(2000), respalda: texto() }

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function forma(objeto: Record<string, unknown>, esperado: Record<string, Regla>, prefijo = '') {
  const errores: string[] = []
  for (const [campo, regla] of Object.entries(esperado)) {
    const problema = Object.hasOwn(objeto, campo) ? regla(objeto[campo]) : 'falta'
    if (problema) errores.push(`${prefijo}${campo}: ${problema}`)
  }
  for (const campo of Object.keys(objeto)) if (!Object.hasOwn(esperado, campo)) errores.push(`${prefijo}${campo}: campo desconocido`)
  return errores
}

const canonica = (u: URL) => u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search

function revisarUrl(valor: string, campo: string, vistas: Map<string, string>) {
  const url = URL.parse(valor)
  if (!url) return [`${campo}: no es una URL válida`]
  const errores: string[] = []
  if (url.protocol !== 'https:') errores.push(`${campo}: debe empezar por https://`)
  if (url.username || url.password) errores.push(`${campo}: no puede llevar usuario ni contraseña`)
  if (!/\.[a-z][a-z0-9-]*$/i.test(url.hostname)) errores.push(`${campo}: el dominio no es público`)
  if (/\s/.test(valor)) errores.push(`${campo}: tiene espacios`)
  const clave = canonica(url)
  const otra = vistas.get(clave)
  if (otra) errores.push(`${campo}: repite la dirección de ${otra}`)
  else vistas.set(clave, campo)
  // Sin el dominio: solo interesan los datos que viajan en la ruta, la consulta o el fragmento.
  const resto = decodificar(url.pathname + url.search + url.hash)
  for (const tipo of datosPersonales(resto, true)) errores.push(`${campo}: puede contener un ${tipo}`)
  return errores
}

function* textosDe(valor: unknown, campo = ''): Generator<[campo: string, texto: string]> {
  if (typeof valor === 'string') yield [campo, valor]
  else if (Array.isArray(valor)) for (const [i, v] of valor.entries()) yield* textosDe(v, `${campo}[${i}]`)
  else if (esObjeto(valor)) for (const [k, v] of Object.entries(valor)) yield* textosDe(v, campo ? `${campo}.${k}` : k)
}

function revisarFicha({ archivo, datos }: Archivo, hoy: string) {
  if (!esObjeto(datos)) return ['debe ser un objeto JSON']
  const errores = forma(datos, reglas)
  const { id, fecha, incidente, deteccion, revision, expuestos, fuentes } = datos

  const nombre = `${id}-${fecha}.json`
  if (archivo !== nombre) errores.push(`el archivo debe llamarse ${nombre}`)

  const orden = Object.entries({ incidente, deteccion, fecha, revision })
    .flatMap(([campo, valor]): [string, string][] => (typeof valor === 'string' && fechaReal(valor) ? [[campo, valor]] : []))
  for (const [i, [campo, valor]] of orden.entries()) {
    if (valor > hoy) errores.push(`${campo}: ${valor} está en el futuro`)
    if (i && orden[i - 1][1] > valor) errores.push(`${campo}: ${valor} es anterior a ${orden[i - 1][0]} (${orden[i - 1][1]})`)
  }

  if (Array.isArray(expuestos)) {
    for (const e of expuestos) if (typeof e !== 'string' || !Object.hasOwn(categorias, e)) errores.push(`expuestos: ${JSON.stringify(e)} no es una categoría`)
    if (new Set(expuestos).size !== expuestos.length) errores.push('expuestos: hay categorías repetidas')
  }

  const vistas = new Map<string, string>()
  if (Array.isArray(fuentes)) {
    for (const [i, fuente] of fuentes.entries()) {
      const campo = `fuentes[${i}]`
      if (!esObjeto(fuente)) {
        errores.push(`${campo}: debe ser un objeto`)
        continue
      }
      errores.push(...forma(fuente, reglasFuente, campo + '.'))
      if (typeof fuente.url === 'string') errores.push(...revisarUrl(fuente.url, campo + '.url', vistas))
    }
  }

  for (const [campo, valor] of textosDe(datos)) {
    const bloqueado = dominioBloqueado(decodificar(valor))
    if (bloqueado) errores.push(`${campo}: no se admite ${bloqueado}, un sitio de filtraciones, de pegado o de descarga anónima`)
    // No se repite el dato en el mensaje: acabaría en los registros públicos de la integración continua.
    if (!/^fuentes\[\d+\]\.url$/.test(campo)) for (const tipo of datosPersonales(valor)) errores.push(`${campo}: puede contener un ${tipo}`)
  }
  return errores
}

/** Comprueba todas las fichas. Devuelve los errores, cada uno con su archivo; vacío si todo está bien. */
export function validar(archivos: Archivo[], hoy = hoyEnChile()): string[] {
  if (!archivos.length) return ['No hay ninguna ficha que validar']
  const errores = archivos.flatMap((a) => revisarFicha(a, hoy).map((e) => `${a.archivo}: ${e}`))

  const porId = new Map<string, [archivo: string, ficha: Record<string, unknown>]>()
  const porNombre = new Map<string, [archivo: string, id: string]>()
  for (const { archivo, datos } of archivos) {
    if (!esObjeto(datos) || typeof datos.id !== 'string') continue
    const primera = porId.get(datos.id)
    if (!primera) porId.set(datos.id, [archivo, datos])
    else
      for (const campo of ['nombre', 'sector', 'publica'])
        if (primera[1][campo] !== datos[campo])
          errores.push(`${archivo}: ${campo}: ${JSON.stringify(datos[campo])} no coincide con ${JSON.stringify(primera[1][campo])} de ${primera[0]}`)
    if (typeof datos.nombre !== 'string') continue
    const clave = normalizar(datos.nombre)
    const otra = porNombre.get(clave)
    if (!otra) porNombre.set(clave, [archivo, datos.id])
    else if (otra[1] !== datos.id) errores.push(`${archivo}: nombre: «${datos.nombre}» ya usa el id ${otra[1]} en ${otra[0]}`)
  }
  return errores
}
