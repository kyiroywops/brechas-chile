import type { APIRoute } from 'astro'
import { sitio } from '../sitio.ts'

const icons = [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }]
const manifiesto = {
  id: '/',
  name: sitio.nombre,
  short_name: sitio.nombre,
  description: sitio.lema,
  lang: 'es-CL',
  dir: 'ltr',
  categories: ['news', 'security', 'utilities'],
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#ffffff',
  icons: [
    ...icons,
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Brechas', url: '/brechas/', icons },
    { name: 'Mis entidades', url: '/mis-entidades/', icons },
    { name: 'Avisar de una brecha', url: '/avisar/', icons },
  ],
}

export const GET: APIRoute = () =>
  new Response(JSON.stringify(manifiesto, null, 2) + '\n', { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } })
