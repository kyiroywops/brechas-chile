import { categorias, type Brecha } from './tipos.ts'
import { sitio } from '../sitio.ts'

/** Significado de cada campo, para la página de datos abiertos. Los tipos obligan a describirlos todos. */
export const diccionario: Record<keyof Brecha, string> = {
  id: 'Identificador de la entidad, estable y sin tildes ni espacios.',
  nombre: 'Nombre de la entidad.',
  sector: 'Sector de actividad de la entidad.',
  publica: '«empresa» si es una empresa pública, «organismo» si es un organismo público. Vacío si es privada.',
  fecha: 'Día en que el caso se conoció públicamente.',
  incidente: 'Día del incidente. Vacío si no consta.',
  deteccion: 'Día en que la entidad lo detectó. Vacío si no consta.',
  estado: '«confirmada» si la reconoce la entidad o una autoridad. «denunciada» si la informan fuentes públicas sin ese reconocimiento.',
  riesgo: 'Riesgo que estimamos para las personas: Muy alto, Alto, Medio o Bajo.',
  riesgoMotivo: 'Por qué se asignó ese riesgo.',
  titulo: 'Titular de la ficha.',
  resumen: 'Qué se expuso, en una frase.',
  hechos: 'Qué pasó, según las fuentes citadas.',
  datos: 'Qué datos personales pudieron quedar expuestos.',
  expuestos: 'Categorías de datos expuestos, con las claves de la lista de abajo. En el CSV van separadas por un espacio.',
  respuesta: 'Qué respondieron la entidad o las autoridades.',
  consejo: 'Qué puede hacer una persona afectada.',
  vinculoChile: 'Qué acredita que el caso afectó a personas en Chile.',
  porConfirmar: 'Qué sigue sin confirmarse. Vacío si no hay nada pendiente.',
  revision: 'Día de la última revisión de la ficha.',
  fuentes: 'Fuentes públicas. En el JSON, cada una con su título, su URL y lo que respalda. En el CSV, solo las URL, separadas por un espacio.',
}
export const columnas = [...Object.keys(diccionario), 'ficha'] as (keyof Brecha | 'ficha')[]

const ficha = (b: Brecha) => `${sitio.url}/brecha/${b.id}-${b.fecha}/`
const ultima = (brechas: Brecha[]) => brechas.reduce<string | null>((u, b) => (!u || b.revision > u ? b.revision : u), null)

export function aJson(brechas: Brecha[]) {
  return JSON.stringify(
    {
      nombre: sitio.nombre,
      descripcion: sitio.lema,
      url: `${sitio.url}/`,
      condiciones: `${sitio.url}/datos/#condiciones`,
      revision: ultima(brechas),
      total: brechas.length,
      categorias,
      brechas: brechas.map((b) => ({ ...b, ficha: ficha(b) })),
    },
    null,
    2,
  ) + '\n'
}

/** Una celda del CSV: comillas según RFC 4180 y un apóstrofo si una hoja de cálculo la tomaría por una fórmula. */
export function celda(valor: string | null) {
  let texto = valor ?? ''
  if (/^\s*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(texto)) texto = "'" + texto
  return /[",\r\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

/** CSV con BOM, para que Excel reconozca las tildes. */
export function aCsv(brechas: Brecha[]) {
  const filas = brechas.map((b) =>
    columnas.map((c) => {
      if (c === 'ficha') return celda(ficha(b))
      if (c === 'expuestos') return celda(b.expuestos.join(' '))
      if (c === 'fuentes') return celda(b.fuentes.map((f) => f.url).join(' '))
      return celda(b[c])
    }).join(','),
  )
  return '\ufeff' + [columnas.join(','), ...filas].map((f) => f + '\r\n').join('')
}
