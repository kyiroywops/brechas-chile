const formato = (month: 'short' | 'long') =>
  new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', day: 'numeric', month, year: 'numeric' })
const largo = formato('long')
const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']

/** «3 de mayo de 2026» o, en corto, «3 may 2026». */
export function fecha(iso: string, corta = false) {
  if (!corta) return largo.format(new Date(iso + 'T00:00:00Z'))
  const [anio, mes, dia] = iso.split('-')
  return `${Number(dia)} ${meses[Number(mes) - 1]} ${anio}`
}
export const numero = (n: number) => new Intl.NumberFormat('es-CL').format(n)
export const plural = (n: number, uno: string, varios: string) => `${numero(n)} ${n === 1 ? uno : varios}`

/** Minúsculas y sin tildes, para buscar y para las claves de las URL. */
export const normalizar = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const enClave = (s: string) => normalizar(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Días entre dos fechas ISO. */
export const dias = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 864e5)
