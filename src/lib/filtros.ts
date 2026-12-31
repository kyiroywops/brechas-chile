import { normalizar } from './textos.ts'

export const campos = ['anio', 'riesgo', 'sector', 'dato', 'estado'] as const
export type Filtros = Partial<Record<(typeof campos)[number] | 'q', string>>

/** Si una fila, descrita por sus atributos data-*, cumple los filtros. `dato` admite varios valores separados por espacios. */
export function cumple(fila: Partial<Record<string, string>>, filtros: Filtros) {
  for (const campo of campos) {
    const valor = filtros[campo]
    if (valor && !(fila[campo] ?? '').split(' ').includes(valor)) return false
  }
  const palabras = normalizar(filtros.q ?? '').split(/\s+/).filter(Boolean)
  return palabras.every((p) => (fila.texto ?? '').includes(p))
}
