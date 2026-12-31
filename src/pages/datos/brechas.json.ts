import type { APIRoute } from 'astro'
import { aJson } from '../../lib/exportar.ts'
import { brechas } from '../../lib/registro.ts'

export const GET: APIRoute = () => new Response(aJson(brechas), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
