// Comprueba que las fuentes de las fichas sigan en línea. Uso: bun run enlaces
// Sale con código 1 solo si hay enlaces rotos: muchos medios bloquean las comprobaciones automáticas.
import { readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import type { Brecha } from '../src/lib/tipos.ts'

const SIMULTANEAS = 12
const ESPERA = 12_000
const TOTAL = 55_000

export type Resultado = 'bien' | 'roto' | 'bloqueado' | 'dudoso'
type Veredicto = [resultado: Resultado, motivo: string]

export function clasificar(estado: number, pedida: string, final: string): Veredicto {
  if (estado === 404 || estado === 410) return ['roto', `HTTP ${estado}`]
  if (estado === 401 || estado === 403 || estado === 429 || estado === 451) return ['bloqueado', `HTTP ${estado}`]
  if (estado < 200 || estado > 299) return ['dudoso', `HTTP ${estado}`]
  // Muchos medios mandan a la portada las noticias que retiran.
  if (new URL(final).pathname === '/' && new URL(pedida).pathname !== '/') return ['dudoso', 'redirige a la portada']
  return ['bien', `HTTP ${estado}`]
}
export function clasificarFallo(error: unknown): Veredicto {
  const { name, cause } = error as Error & { cause?: { code?: string; message?: string } }
  if (name === 'TimeoutError' || name === 'AbortError' || /TIMEOUT/.test(cause?.code ?? '')) return ['bloqueado', 'sin respuesta a tiempo']
  if (cause?.code === 'ENOTFOUND') return ['roto', 'el dominio no existe']
  return ['dudoso', cause?.code ?? cause?.message ?? String(error)]
}
export const dominio = (url: string) => new URL(url).hostname.replace(/^www\./, '')

async function comprobar(url: string, limite: AbortSignal): Promise<Veredicto> {
  if (limite.aborted) return ['dudoso', 'sin comprobar: se acabó el tiempo']
  try {
    const respuesta = await fetch(url, {
      signal: AbortSignal.any([limite, AbortSignal.timeout(ESPERA)]),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; comprobador-de-enlaces/1.0)', Accept: 'text/html,application/pdf,*/*;q=0.8', 'Accept-Language': 'es-CL,es;q=0.9' },
    })
    await respuesta.body?.cancel()
    return clasificar(respuesta.status, url, respuesta.url)
  } catch (e) {
    return clasificarFallo(e)
  }
}

async function principal() {
  const carpeta = new URL('../datos/brechas/', import.meta.url)
  const usos = new Map<string, string[]>()
  for (const archivo of readdirSync(carpeta).filter((a) => a.endsWith('.json'))) {
    const { fuentes }: Brecha = JSON.parse(readFileSync(new URL(archivo, carpeta), 'utf8'))
    for (const { url } of fuentes) usos.set(url, [...(usos.get(url) ?? []), archivo])
  }
  if (!usos.size) {
    console.error('No hay fuentes que comprobar.')
    process.exitCode = 1
    return
  }

  // Cada dominio es una cola que atiende un solo trabajador. Las más largas, primero.
  const colas = [...Map.groupBy(usos.keys(), dominio).values()].sort((a, b) => b.length - a.length)
  const limite = AbortSignal.timeout(TOTAL)
  const veredictos = new Map<string, Veredicto>()
  await Promise.all(
    Array.from({ length: SIMULTANEAS }, async () => {
      for (let cola = colas.shift(); cola; cola = colas.shift()) for (const url of cola) veredictos.set(url, await comprobar(url, limite))
    }),
  )

  const grupos = Map.groupBy(veredictos, ([, [resultado]]) => resultado)
  const titulos: [Resultado, string][] = [
    ['roto', 'Rotos: hay que cambiarlos'],
    ['dudoso', 'Dudosos: revísalos en un navegador'],
    ['bloqueado', 'Bloqueados o sin respuesta: probablemente funcionan en un navegador'],
  ]
  for (const [resultado, titulo] of titulos) {
    const grupo = grupos.get(resultado)
    if (!grupo) continue
    console.log(`\n${titulo} (${grupo.length})`)
    for (const [url, [, motivo]] of grupo) console.log(`  ${motivo} · ${url} · ${usos.get(url)!.join(', ')}`)
  }
  console.log(`\n${usos.size} enlaces: ${(['bien', 'roto', 'dudoso', 'bloqueado'] as const).map((r) => `${grupos.get(r)?.length ?? 0} ${r}`).join(', ')}.`)
  if (grupos.has('roto')) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal()
