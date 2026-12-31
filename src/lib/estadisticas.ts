import { categorias, riesgos, type Brecha, type Categoria, type Estado } from './tipos.ts'
import { dias, enClave } from './textos.ts'

/** Una barra: `clave` es la que usan los filtros de /brechas/. */
export interface Recuento {
  clave: string
  nombre: string
  valor: number
}

const contar = <T extends string>(valores: Iterable<T>) => {
  const total = new Map<T, number>()
  for (const v of valores) total.set(v, (total.get(v) ?? 0) + 1)
  return total
}
/** De más a menos, y por nombre en los empates. */
const ordenar = (lista: Recuento[]) =>
  lista.sort((a, b) => b.valor - a.valor || a.nombre.localeCompare(b.nombre, 'es'))

/** Años en que se conocieron los casos, del primero al último. Los intermedios sin fichas salen con cero. */
export function porAnio(brechas: Brecha[]): Recuento[] {
  if (!brechas.length) return []
  const total = contar(brechas.map((b) => b.fecha.slice(0, 4)))
  const anios = [...total.keys()].map(Number)
  const primero = Math.min(...anios)
  return Array.from({ length: Math.max(...anios) - primero + 1 }, (_, i) => {
    const anio = String(primero + i)
    return { clave: anio, nombre: anio, valor: total.get(anio) ?? 0 }
  })
}

export const porSector = (brechas: Brecha[]): Recuento[] =>
  ordenar([...contar(brechas.map((b) => b.sector))].map(([nombre, valor]) => ({ clave: enClave(nombre), nombre, valor })))

/** Los cuatro niveles, de mayor a menor riesgo, también los que no tienen fichas. */
export function porRiesgo(brechas: Brecha[]): Recuento[] {
  const total = contar(brechas.map((b) => b.riesgo))
  return riesgos.map((nombre) => ({ clave: enClave(nombre), nombre, valor: total.get(nombre) ?? 0 }))
}

export function porEstado(brechas: Brecha[]): Recuento[] {
  const total = contar(brechas.map((b) => b.estado))
  const nombres: [Estado, string][] = [['confirmada', 'Confirmadas'], ['denunciada', 'Denunciadas, sin confirmar']]
  return nombres.map(([clave, nombre]) => ({ clave, nombre, valor: total.get(clave) ?? 0 }))
}

/** Fichas que incluyen cada categoría. Una ficha suma en varias, así que el total supera al de fichas. */
export const porCategoria = (brechas: Brecha[]): Recuento[] =>
  ordenar(
    [...contar(brechas.flatMap((b): Categoria[] => [...new Set(b.expuestos)]))].map(([clave, valor]) => ({
      clave,
      nombre: categorias[clave],
      valor,
    })),
  )

export function porTitularidad(brechas: Brecha[]): Recuento[] {
  const total = contar(brechas.map((b) => b.publica ?? 'privada'))
  const nombres = [
    ['privada', 'Entidades privadas'],
    ['organismo', 'Organismos públicos'],
    ['empresa', 'Empresas públicas'],
  ] as const
  return nombres.map(([clave, nombre]) => ({ clave, nombre, valor: total.get(clave) ?? 0 }))
}

export function mediana(valores: number[]): number | null {
  if (!valores.length) return null
  const orden = valores.toSorted((a, b) => a - b)
  const mitad = Math.floor(orden.length / 2)
  return orden.length % 2 ? orden[mitad] : (orden[mitad - 1] + orden[mitad]) / 2
}

const tramos: [string, string, number][] = [
  ['semana', 'Hasta 7 días', 7],
  ['mes', 'De 8 a 30 días', 30],
  ['trimestre', 'De 31 a 90 días', 90],
  ['anio', 'De 91 a 365 días', 365],
  ['mas', 'Más de 365 días', Infinity],
]
export interface Demora {
  /** Días entre el incidente y su divulgación, o null si ninguna ficha tiene fecha de incidente. */
  mediana: number | null
  /** Fichas con las que se calcula. */
  casos: number
  /** Fichas que quedan fuera: sin fecha de incidente, o con una posterior a la divulgación. */
  fuera: number
  tramos: Recuento[]
}
export function demora(brechas: Brecha[]): Demora {
  const plazos = brechas.flatMap((b) => (b.incidente ? [dias(b.incidente, b.fecha)] : [])).filter((d) => d >= 0)
  return {
    mediana: mediana(plazos),
    casos: plazos.length,
    fuera: brechas.length - plazos.length,
    tramos: tramos.map(([clave, nombre, hasta], i) => ({
      clave,
      nombre,
      valor: plazos.filter((d) => d <= hasta && (i === 0 || d > tramos[i - 1][2])).length,
    })),
  }
}

export interface FilaAnual {
  anio: string
  total: number
  /** En el orden de `riesgos`. */
  riesgos: number[]
}
/** Tabla de años por nivel de riesgo, del más reciente al más antiguo. */
export const anioPorRiesgo = (brechas: Brecha[]): FilaAnual[] =>
  porAnio(brechas)
    .map(({ clave: anio, valor: total }) => {
      const delAnio = brechas.filter((b) => b.fecha.startsWith(anio))
      return { anio, total, riesgos: porRiesgo(delAnio).map((r) => r.valor) }
    })
    .reverse()
