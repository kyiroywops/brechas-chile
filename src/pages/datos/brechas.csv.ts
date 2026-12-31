import type { APIRoute } from 'astro'
import { aCsv } from '../../lib/exportar.ts'
import { brechas } from '../../lib/registro.ts'

export const GET: APIRoute = () => new Response(aCsv(brechas), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
