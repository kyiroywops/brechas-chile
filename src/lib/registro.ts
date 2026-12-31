import type { Brecha } from './tipos.ts'

export * from './tipos.ts'

const archivos = import.meta.glob<Brecha>('../../datos/brechas/*.json', { eager: true, import: 'default' })

export const slug = (b: Pick<Brecha, 'id' | 'fecha'>) => `${b.id}-${b.fecha}`
export const rutaBrecha = (b: Pick<Brecha, 'id' | 'fecha'>) => `/brecha/${slug(b)}/`
export const rutaEntidad = (id: string) => `/entidad/${id}/`

/** Todas las fichas, de la más reciente a la más antigua. */
export const brechas: Brecha[] = Object.values(archivos).sort(
  (a, b) => b.fecha.localeCompare(a.fecha) || a.nombre.localeCompare(b.nombre, 'es'),
)

export interface Entidad extends Pick<Brecha, 'id' | 'nombre' | 'sector' | 'publica'> {
  casos: Brecha[]
}
/** Entidades por su aviso más reciente. */
export const entidades: Entidad[] = [...Map.groupBy(brechas, (b) => b.id)].map(([id, casos]) => {
  const { nombre, sector, publica } = casos[0]
  return { id, nombre, sector, publica, casos }
})

export const ultimaRevision = brechas.reduce((u, b) => (b.revision > u ? b.revision : u), '')
