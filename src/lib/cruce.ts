import { categorias, type Categoria } from './tipos.ts'

/** Una entidad con las categorías que sus fichas mencionan como expuestas. */
export interface Cruzable {
  id: string
  datos: Categoria[]
}

export interface Combinacion {
  id: string
  titulo: string
  /** Se cumple si hay al menos una categoría de cada grupo. */
  grupos: Categoria[][]
  riesgo: string
  consejo: string
}

/** De la más urgente a la menos. */
export const combinaciones: Combinacion[] = [
  {
    id: 'acceso',
    titulo: 'Entrar a tus otras cuentas',
    grupos: [['contrasena'], ['correo', 'rut', 'telefono']],
    riesgo: 'Si repites la contraseña, alguien podría probarla con tu correo, RUT o teléfono en otros servicios.',
    consejo: 'Cambia esa contraseña en todos los sitios donde la uses y activa la verificación en dos pasos.',
  },
  {
    id: 'suplantacion',
    titulo: 'Una suplantación creíble',
    grupos: [['rut', 'documento'], ['telefono', 'correo']],
    riesgo: 'Quien te llame o te escriba y ya sepa tu RUT o los datos de tu cédula puede hacerse pasar por tu banco o por una institución.',
    consejo: 'Que sepan tu RUT no prueba quiénes son. Corta y llama tú al número oficial.',
  },
  {
    id: 'banco',
    titulo: 'Un falso aviso de tu banco',
    grupos: [['tarjeta', 'cuenta', 'financieros'], ['telefono', 'correo']],
    riesgo: 'Un mensaje que menciona tu tarjeta, tu cuenta o tus finanzas parece auténtico aunque no lo sea.',
    consejo: 'No entregues claves ni códigos a quien te contacte. Entra a tu banco escribiendo tú la dirección.',
  },
  {
    id: 'tramites',
    titulo: 'Trámites a tu nombre',
    grupos: [['rut', 'documento'], ['nacimiento', 'direccion']],
    riesgo: 'El RUT o la cédula junto a tu fecha de nacimiento o tu dirección pueden servir para responder preguntas de verificación.',
    consejo: 'Revisa si aparecen deudas, contratos o cuentas que no reconoces y reclama por escrito.',
  },
  {
    id: 'intimidad',
    titulo: 'Información delicada ligada a ti',
    grupos: [['salud', 'judiciales', 'sensibles'], ['nombre', 'rut', 'documento', 'telefono', 'correo']],
    riesgo: 'Un dato de salud, judicial o sensible, como tu militancia política o tu pueblo originario, unido a algo que te identifica podría usarse para presionarte o discriminarte.',
    consejo: 'Si alguien te amenaza con difundirlo, no pagues, guarda las pruebas y denuncia.',
  },
  {
    id: 'biometria',
    titulo: 'Una imagen o rasgo que no puedes cambiar',
    grupos: [['biometricos'], ['rut', 'documento', 'nombre']],
    riesgo: 'Tu fotografía o tus datos biométricos, unidos a tu identidad, podrían usarse para aparentar que eres tú.',
    consejo: 'Desconfía si te avisan de verificaciones de identidad que no pediste.',
  },
  {
    id: 'domicilio',
    titulo: 'Saber dónde vives',
    grupos: [['direccion'], ['nombre', 'telefono']],
    riesgo: 'Tu dirección con tu nombre o teléfono da pie a cartas, entregas o visitas falsas.',
    consejo: 'No abras ni pagues por visitas o entregas que no esperas sin comprobarlas antes.',
  },
  {
    id: 'pedidos',
    titulo: 'Un falso problema con tu compra o viaje',
    grupos: [['compras', 'viajes'], ['telefono', 'correo']],
    riesgo: 'Un mensaje con detalles reales de una compra o un viaje puede llevarte a pagar un cobro falso.',
    consejo: 'Revisa el pedido o la reserva en la web oficial, no desde el enlace del mensaje.',
  },
  {
    id: 'trabajo',
    titulo: 'Un engaño sobre tu trabajo o tus estudios',
    grupos: [['laborales'], ['telefono', 'correo']],
    riesgo: 'Saber dónde trabajas o estudias ayuda a imitar a tu jefatura, a tu institución o a un reclutador.',
    consejo: 'Confirma por otro canal cualquier petición urgente de dinero, claves o documentos.',
  },
]

export interface DatoReunido {
  dato: Categoria
  /** Identificadores de las entidades que lo mencionan. */
  con: string[]
}

/** Categorías que suman las entidades marcadas, en el orden de `categorias`. */
export const reunir = (marcadas: Cruzable[]): DatoReunido[] =>
  (Object.keys(categorias) as Categoria[])
    .map((dato) => ({ dato, con: marcadas.filter((e) => e.datos.includes(dato)).map((e) => e.id) }))
    .filter(({ con }) => con.length)

export interface Hallazgo {
  id: string
  /** Entidades que aportan alguno de los datos. */
  con: string[]
  /** Si ninguna entidad basta por sí sola: el riesgo solo aparece al juntarlas. */
  soloAlCruzar: boolean
}

export function buscarRiesgos(marcadas: Cruzable[], reglas = combinaciones): Hallazgo[] {
  const cumple = (datos: Categoria[], { grupos }: Combinacion) => grupos.every((g) => g.some((d) => datos.includes(d)))
  const todos = marcadas.flatMap((e) => e.datos)
  return reglas
    .filter((regla) => cumple(todos, regla))
    .map((regla) => {
      const utiles = regla.grupos.flat()
      return {
        id: regla.id,
        con: marcadas.filter((e) => e.datos.some((d) => utiles.includes(d))).map((e) => e.id),
        soloAlCruzar: !marcadas.some((e) => cumple(e.datos, regla)),
      }
    })
}

/** Lee una lista guardada: descarta lo corrupto, lo repetido y las entidades que ya no están en el registro. */
export function interpretar(guardado: string | null, existentes: ReadonlySet<string>): string[] {
  try {
    const lista: unknown = JSON.parse(guardado ?? '[]')
    if (!Array.isArray(lista)) return []
    return [...new Set(lista.filter((id): id is string => typeof id === 'string' && existentes.has(id)))]
  } catch {
    return []
  }
}

/** `data-datos` de una entidad, sin las claves que no conocemos. */
export const leerDatos = (texto = ''): Categoria[] =>
  texto.split(' ').filter((d): d is Categoria => Object.hasOwn(categorias, d))
