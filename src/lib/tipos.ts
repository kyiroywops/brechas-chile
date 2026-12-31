export const riesgos = ['Muy alto', 'Alto', 'Medio', 'Bajo'] as const
export type Riesgo = (typeof riesgos)[number]

export const sectores = [
  'Administración', 'Alimentación', 'Banca', 'Comercio', 'Deporte', 'Educación', 'Energía', 'Juego', 'Ocio',
  'Pagos', 'Política', 'Salud', 'Seguros', 'Servicios', 'Tecnología', 'Telecomunicaciones', 'Transporte', 'Turismo',
] as const
export type Sector = (typeof sectores)[number]

/** Categorías de datos expuestos: clave estable en las URL y los archivos, y nombre visible. */
export const categorias = {
  rut: 'RUT',
  documento: 'Cédula o pasaporte',
  nombre: 'Nombre',
  correo: 'Correo',
  telefono: 'Teléfono',
  direccion: 'Dirección',
  nacimiento: 'Fecha de nacimiento',
  contrasena: 'Contraseña',
  tarjeta: 'Tarjeta',
  cuenta: 'Cuenta bancaria',
  financieros: 'Datos financieros',
  salud: 'Salud',
  laborales: 'Trabajo o estudios',
  judiciales: 'Datos judiciales',
  biometricos: 'Biometría o fotografía',
  mensajes: 'Mensajes o documentos',
  compras: 'Compras',
  viajes: 'Viajes',
  ubicacion: 'IP o ubicación',
  sensibles: 'Otros datos sensibles',
  otros: 'Otros datos',
} as const
export type Categoria = keyof typeof categorias

/** confirmada: la reconoce la entidad o una autoridad. denunciada: la informan fuentes públicas, sin ese reconocimiento. */
export type Estado = 'confirmada' | 'denunciada'

export interface Fuente {
  /** «Medio · Titular». */
  titulo: string
  url: string
  /** Qué afirmación de la ficha respalda. */
  respalda: string
}

/** Una ficha: un archivo `datos/brechas/<id>-<fecha>.json`. */
export interface Brecha {
  /** Identificador de la entidad: solo a-z y 0-9. */
  id: string
  nombre: string
  sector: Sector
  /** Empresa pública, organismo público o null si es privada. */
  publica: 'empresa' | 'organismo' | null
  /** Día en que se conoció públicamente (AAAA-MM-DD). */
  fecha: string
  /** Día del incidente y de su detección, o null si no constan. */
  incidente: string | null
  deteccion: string | null
  estado: Estado
  riesgo: Riesgo
  riesgoMotivo: string
  titulo: string
  resumen: string
  hechos: string
  datos: string
  expuestos: Categoria[]
  respuesta: string
  consejo: string
  /** Qué acredita que afectó a personas en Chile. */
  vinculoChile: string
  /** Qué sigue sin confirmarse, o null. */
  porConfirmar: string | null
  /** Última revisión editorial (AAAA-MM-DD). */
  revision: string
  fuentes: Fuente[]
}
