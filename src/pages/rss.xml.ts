import type { APIRoute } from 'astro'
import { esc } from '../data/html.ts'
import { brechas, rutaBrecha, ultimaRevision } from '../lib/registro.ts'
import { fecha } from '../lib/textos.ts'
import { sitio } from '../sitio.ts'

const rfc822 = (iso: string) => new Date(iso + 'T00:00:00Z').toUTCString()

export const GET: APIRoute = () => {
  const items = brechas.slice(0, 50).map((b) => {
    const enlace = sitio.url + rutaBrecha(b)
    const sinConfirmar = b.estado === 'denunciada' ? ' La entidad o una autoridad no lo han confirmado en las fuentes que citamos.' : ''
    return `    <item>
      <title>${esc(`${b.nombre}: ${b.titulo}`)}</title>
      <link>${enlace}</link>
      <guid isPermaLink="true">${enlace}</guid>
      <pubDate>${rfc822(b.fecha)}</pubDate>
      <category>${esc(b.sector)}</category>
      <description>${esc(`${b.resumen} Riesgo ${b.riesgo.toLowerCase()}. Se conoció el ${fecha(b.fecha)}.${sinConfirmar}`)}</description>
    </item>`
  })
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(sitio.nombre)}</title>
    <link>${sitio.url}/</link>
    <description>${esc(sitio.lema)}</description>
    <language>es-CL</language>
    <atom:link href="${sitio.url}/rss.xml" rel="self" type="application/rss+xml" />
${ultimaRevision ? `    <lastBuildDate>${rfc822(ultimaRevision)}</lastBuildDate>\n` : ''}${items.join('\n')}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
