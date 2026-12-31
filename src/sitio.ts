/**
 * Identidad del sitio. Es el único lugar donde cambiar el dominio, el nombre o el repositorio.
 */
const dominio = 'brechascl.com'

export const sitio = {
  nombre: 'Brechas Chile',
  dominio,
  url: `https://${dominio}`,
  lema: 'Registro ciudadano de brechas de seguridad y exposición de datos personales en Chile',
  /** URL del repositorio público, o null mientras no exista. Sin ella no se muestran sus enlaces. */
  repositorio: 'https://github.com/kyiroywops/brechas-chile' as string | null,
  /** Correo público de contacto, o null mientras no exista. */
  correo: null as string | null,
  original: { nombre: 'brechas.es', url: 'https://brechas.es/', codigo: 'https://github.com/midudev/brechas.es', autor: 'Miguel Ángel Durán (midudev)' },
  /** Otro registro chileno, independiente de este. */
  hermanoLocal: { nombre: 'brechas.cl', url: 'https://brechas.cl/' },
} as const
