// Valida las fichas de datos/brechas. Uso: bun run validar
import { readdirSync, readFileSync } from 'node:fs'
import { validar, type Archivo } from '../src/lib/validacion.ts'

const carpeta = new URL('../datos/brechas/', import.meta.url)
const errores: string[] = []
const archivos: Archivo[] = []

for (const archivo of readdirSync(carpeta).filter((a) => !a.startsWith('.')).sort()) {
  if (!archivo.endsWith('.json')) {
    errores.push(`${archivo}: en esta carpeta solo van archivos .json`)
    continue
  }
  try {
    archivos.push({ archivo, datos: JSON.parse(readFileSync(new URL(archivo, carpeta), 'utf8')) })
  } catch (e) {
    errores.push(`${archivo}: no se puede leer: ${(e as Error).message}`)
  }
}
errores.push(...validar(archivos))

if (errores.length) {
  console.error(errores.join('\n'))
  console.error(`\n${errores.length} ${errores.length === 1 ? 'error' : 'errores'} en ${archivos.length} fichas.`)
  process.exitCode = 1
} else console.log(`${archivos.length} fichas correctas.`)
