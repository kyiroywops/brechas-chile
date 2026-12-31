import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8')

test('vercel.json lleva las mismas cabeceras que public/_headers', () => {
  const reglas: { source: string; headers: { key: string; value: string }[] }[] = []
  for (const linea of leer('../public/_headers').split('\n').filter((l) => l.trim())) {
    if (linea.startsWith('/')) reglas.push({ source: linea.trim().replace('*', '(.*)'), headers: [] })
    else {
      const corte = linea.indexOf(': ')
      reglas.at(-1)!.headers.push({ key: linea.slice(0, corte).trim(), value: linea.slice(corte + 2).trim() })
    }
  }
  assert.deepEqual(JSON.parse(leer('../vercel.json')).headers, reglas)
})
