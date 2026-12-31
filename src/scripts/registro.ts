import { campos, cumple, type Filtros } from '../lib/filtros.ts'
import { plural } from '../lib/textos.ts'

const formulario = document.querySelector<HTMLFormElement>('#registro')!
const filas = [...document.querySelectorAll<HTMLElement>('#brechas .row')]
const total = document.getElementById('total')!
const vacio = document.getElementById('vacio')!
const todas = document.getElementById('todas')
/** En la portada solo se ven las últimas hasta que se filtra. */
const tope = Number(document.getElementById('brechas')!.dataset.tope ?? Infinity)
const control = (nombre: string) => formulario.elements.namedItem(nombre) as HTMLInputElement | HTMLSelectElement

function leer(): Filtros {
  return Object.fromEntries([...campos, 'q'].map((c) => [c, control(c).value.trim()]).filter(([, v]) => v))
}
function pintar() {
  const filtros = leer()
  const hayFiltros = Object.keys(filtros).length > 0
  let visibles = 0
  for (const fila of filas) {
    const si = cumple(fila.dataset, filtros)
    fila.hidden = !si || (!hayFiltros && visibles >= tope)
    if (si) visibles++
  }
  total.textContent = plural(visibles, 'brecha', 'brechas')
  vacio.hidden = visibles > 0
  if (todas) todas.hidden = hayFiltros
  return filtros
}
function cambiar() {
  // Los filtros van en la dirección para poder compartirlos. El texto va en el fragmento, que el navegador nunca envía.
  const { q, ...filtros } = pintar()
  const consulta = new URLSearchParams(filtros as Record<string, string>)
  const fragmento = q ? '#' + new URLSearchParams({ q }) : ''
  history.replaceState(null, '', location.pathname + (consulta.size ? '?' + consulta : '') + fragmento)
}
function desdeDireccion() {
  const consulta = new URLSearchParams(location.search)
  for (const c of campos) control(c).value = consulta.get(c) ?? ''
  control('q').value = new URLSearchParams(location.hash.slice(1)).get('q') ?? ''
  // Un valor que no existe deja el desplegable vacío: se vuelve a «Todos».
  for (const s of formulario.querySelectorAll('select')) if (s.selectedIndex < 0) s.value = ''
  pintar()
}

formulario.hidden = false
formulario.addEventListener('input', cambiar)
formulario.addEventListener('submit', (e) => e.preventDefault())
formulario.addEventListener('reset', () => setTimeout(cambiar))
addEventListener('pageshow', desdeDireccion)
addEventListener('hashchange', desdeDireccion)
desdeDireccion()
