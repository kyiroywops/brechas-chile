import type { APIRoute } from 'astro'
import { sitio } from '../sitio.ts'

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitio.url}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
