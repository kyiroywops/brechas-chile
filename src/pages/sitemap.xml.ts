import type { APIRoute } from 'astro'
import { consultaGuias, guias, rutaGuia } from '../lib/guias.ts'
import { brechas, entidades, rutaBrecha, rutaEntidad, ultimaRevision } from '../lib/registro.ts'
import { sitio } from '../sitio.ts'

// Si se añade o se quita una página, herramientas/sitio.ts avisa de la diferencia con esta lista.
const conRegistro = ['/', '/brechas/', '/entidades/', '/estadisticas/', '/datos/']
const fijas = ['/mis-entidades/', '/avisar/', '/manifiesto/', '/criterios/', '/aviso-legal/']

export const GET: APIRoute = () => {
  const paginas: [ruta: string, revision?: string][] = [
    ...conRegistro.map((r): [string, string] => [r, ultimaRevision]),
    ...fijas.map((r): [string] => [r]),
    ...['/guias/', ...guias.map(rutaGuia)].map((r): [string, string] => [r, consultaGuias]),
    ...entidades.map((e): [string, string] => [rutaEntidad(e.id), e.casos.reduce((u, b) => (b.revision > u ? b.revision : u), '')]),
    ...brechas.map((b): [string, string] => [rutaBrecha(b), b.revision]),
  ]
  const urls = paginas.map(([ruta, revision]) => `<url><loc>${sitio.url}${ruta}</loc>${revision ? `<lastmod>${revision}</lastmod>` : ''}</url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
