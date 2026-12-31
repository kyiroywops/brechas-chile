// «Mis entidades»: cruza las que marca cada persona con lo que ya trae el HTML. No hace ninguna petición.
import { buscarRiesgos, interpretar, leerDatos, reunir } from '../lib/cruce.ts'
import { normalizar, plural } from '../lib/textos.ts'

const clave = 'mis-entidades'
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const todos = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
const unir = new Intl.ListFormat('es-CL', { type: 'conjunction' })

function iniciar(raiz: HTMLElement) {
  const filtro = $<HTMLInputElement>('filtro')
  const opciones = todos('[data-entidad]').map((fila) => ({
    fila,
    id: fila.dataset.entidad!,
    nombre: fila.dataset.nombre!,
    texto: fila.dataset.texto!,
    datos: leerDatos(fila.dataset.datos),
    casilla: fila.querySelector('input')!,
  }))
  const nombres = new Map(opciones.map((o) => [o.id, o.nombre]))
  const existentes = new Set(nombres.keys())
  const nombrar = (ids: string[]) => unir.format(ids.map((id) => nombres.get(id)!))

  // Copia en memoria: si el navegador bloquea localStorage, la página sigue funcionando.
  let marcadas: string[] = []
  let guarda = true

  function leer() {
    if (!guarda) return
    try {
      marcadas = interpretar(localStorage.getItem(clave), existentes)
    } catch {
      guarda = false
    }
  }
  function guardar() {
    try {
      if (marcadas.length) localStorage.setItem(clave, JSON.stringify(marcadas))
      else localStorage.removeItem(clave)
      guarda = true
    } catch {
      guarda = false
    }
  }

  function pintar() {
    const elegidas = opciones.filter((o) => marcadas.includes(o.id))
    for (const o of opciones) o.casilla.checked = marcadas.includes(o.id)

    const reunidos = new Map(reunir(elegidas).map((r) => [r.dato as string, r.con]))
    for (const fila of todos('[data-dato]')) {
      const con = reunidos.get(fila.dataset.dato!)
      fila.hidden = !con
      fila.querySelector('[data-con]')!.textContent = con ? nombrar(con) : ''
    }
    const riesgos = new Map(buscarRiesgos(elegidas).map((r) => [r.id, r]))
    for (const fila of todos('[data-riesgo]')) {
      const riesgo = riesgos.get(fila.dataset.riesgo!)
      fila.hidden = !riesgo
      fila.querySelector('[data-con]')!.textContent = !riesgo
        ? ''
        : riesgo.soloAlCruzar
          ? `Solo aparece al juntar ${nombrar(riesgo.con)}.`
          : `Datos mencionados en las fichas de ${nombrar(riesgo.con)}.`
    }
    let fichas = 0
    for (const fila of todos('[data-ficha]')) {
      fila.hidden = !marcadas.includes(fila.dataset.ficha!)
      if (!fila.hidden) fichas++
    }

    $('resultado').hidden = !elegidas.length
    $('borrar').hidden = !elegidas.length
    $('sin-datos').hidden = reunidos.size > 0
    $('sin-riesgos').hidden = riesgos.size > 0
    $('sin-guardar').hidden = guarda
    $('resumen').textContent = elegidas.length
      ? `${plural(elegidas.length, 'entidad marcada', 'entidades marcadas')}: ${plural(fichas, 'ficha', 'fichas')}, ${plural(reunidos.size, 'tipo de dato', 'tipos de datos')} y ${plural(riesgos.size, 'riesgo al cruzarlos', 'riesgos al cruzarlos')}.`
      : 'Todavía no has marcado ninguna entidad.'
  }

  function filtrar() {
    const palabras = normalizar(filtro.value).split(/\s+/).filter(Boolean)
    let visibles = 0
    for (const { fila, texto } of opciones) {
      fila.hidden = !palabras.every((p) => texto.includes(p))
      if (!fila.hidden) visibles++
    }
    $('encontradas').textContent = !palabras.length
      ? ''
      : visibles
        ? plural(visibles, 'entidad encontrada', 'entidades encontradas')
        : 'No tenemos fichas de esa entidad. Puede que no haya casos o que nos falten.'
  }

  const alDia = () => {
    leer()
    pintar()
  }

  $('elegir').addEventListener('submit', (e) => e.preventDefault())
  $('elegir').addEventListener('change', (e) => {
    const casilla = e.target as HTMLInputElement
    if (casilla.type !== 'checkbox') return
    // Se relee antes de cambiar, por si la lista se modificó en otra pestaña.
    leer()
    marcadas = marcadas.filter((id) => id !== casilla.value)
    if (casilla.checked) marcadas.push(casilla.value)
    guardar()
    pintar()
  })
  filtro.addEventListener('input', filtrar)
  $('borrar').addEventListener('click', () => {
    marcadas = []
    guardar()
    filtro.value = ''
    filtrar()
    pintar()
    if (guarda) $('resumen').textContent = 'Borramos tu selección de este navegador.'
    // El botón se oculta: el foco no debe perderse.
    filtro.focus()
  })
  addEventListener('storage', (e) => {
    if (e.key === clave || e.key === null) alDia()
  })
  addEventListener('pageshow', () => {
    alDia()
    filtrar()
  })

  raiz.hidden = false
  alDia()
}

const raiz = document.getElementById('mias')
if (raiz) iniciar(raiz)
