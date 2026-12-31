import type { Brecha } from '../src/lib/tipos.ts'

/** Ficha ficticia y correcta. Cada prueba cambia solo lo que necesita. */
export const ejemplo = (cambios: Partial<Brecha> = {}): Brecha => ({
  id: 'ejemplo',
  nombre: 'Entidad de Ejemplo',
  sector: 'Servicios',
  publica: null,
  fecha: '2025-03-10',
  incidente: '2025-03-01',
  deteccion: '2025-03-05',
  estado: 'confirmada',
  riesgo: 'Alto',
  riesgoMotivo: 'Incluye RUT y teléfono.',
  titulo: 'Acceso a la base de clientes',
  resumen: 'RUT y teléfonos de clientes.',
  hechos: 'El 1 de marzo de 2025 hubo un acceso no autorizado.',
  datos: 'RUT, nombre y teléfono.',
  expuestos: ['rut', 'telefono'],
  respuesta: 'La entidad avisó a sus clientes.',
  consejo: 'Desconfía de las llamadas inesperadas.',
  vinculoChile: 'La entidad opera en Chile.',
  porConfirmar: null,
  revision: '2025-04-01',
  fuentes: [{ titulo: 'Medio · Titular', url: 'https://medio.example/noticias/2025/03/10/caso', respalda: 'El acceso y su fecha.' }],
  ...cambios,
})
