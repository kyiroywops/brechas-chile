import type { Categoria } from './tipos.ts'

export interface Enlace {
  texto: string
  /** Ruta interna, `tel:` o dirección web. */
  url: string
}
export interface Paso {
  titulo: string
  texto: string
  enlace?: Enlace
}
export interface Guia {
  /** Último tramo de la ruta. */
  clave: string
  /** Nombre corto, para las listas. */
  nombre: string
  titulo: string
  descripcion: string
  /** Categorías del registro que trata la guía. Son las que cuentan en los recuentos. */
  categorias: Categoria[]
  /** Otras categorías para las que también sirve, sin sumarlas al recuento. */
  tambien: Categoria[]
  entrada: string[]
  hoy: Paso[]
  despues: Paso[]
  usados: { titulo: string; pasos: Paso[] }
  evitar: string[]
  canales: Paso[]
  fuentes: Enlace[]
}

/** Día en que se consultaron todas las fuentes (AAAA-MM-DD). */
export const consultaGuias = '2026-12-31'

const url = {
  cedula: 'https://www.chileatiende.gob.cl/fichas/3430',
  claveUnica: 'https://www.chileatiende.gob.cl/fichas/11331',
  portalClaveUnica: 'https://claveunica.gob.cl/',
  informeDeudas: 'https://www.chileatiende.gob.cl/fichas/2614',
  informeDeudasCmf: 'https://www.cmfchile.cl/educa/621/w3-article-27484.html',
  leyFraudesCmf: 'https://www.cmfchile.cl/educa/621/w3-article-29826.html',
  leyFraudesSernac: 'https://www.sernac.cl/portal/604/w3-propertyname-791.html',
  pasosCmf: 'https://www.cmfchile.cl/educa/621/articles-113904_recurso_1.pdf',
  cuentaCmf: 'https://www.cmfchile.cl/educa/621/w3-propertyvalue-29263.html',
  reclamoCmf: 'https://www.cmfchile.cl/cmf/principal/Entidades-Fiscalizadas/28135:Como-se-hace-un-reclamo-ante-la-CMF',
  denuncia: 'https://agenda.minpublico.cl/denuncia/',
  simSernac: 'https://www.sernac.cl/portal/604/w3-article-86565.html',
  simCsirt: 'https://www.subtel.gob.cl/wp-content/uploads/2021/06/SIM-Swapping-2021.pdf',
  reclamoSubtel: 'https://www.subtel.gob.cl/reclamos/',
  ciberlupa: 'https://ciberlupa.anci.gob.cl/',
  reportar: 'https://csirt.gob.cl/reportar/',
  gestor: 'https://anci.gob.cl/ciberconsejos/ciberconsejos-mejor-un-gestor-que-en-el-navegador/',
  dobleFactor: 'https://anci.gob.cl/ciberconsejos/ciberconsejos-usa-2fa-y-evita-que-accedan-a-tus-cuentas/',
  hiceClic: 'https://anci.gob.cl/ciberconsejos/ciberconsejos-y-si-ya-hice-clic/',
  cambiarClaves: 'https://anci.gob.cl/ciberconsejos/ciberconsejos-cuando-cambiar-nuestras-claves/',
  ficha: 'https://www.superdesalud.gob.cl/preguntas-frecuentes/cuales-son-los-derechos-de-las-personas-respecto-de-la-ficha-clinica/',
  derechosSalud: 'https://www.superdesalud.gob.cl/orientacion-en-salud/como-hacer-un-reclamo-por-derechos-y-deberes-en-la-superintendencia-de-salud/',
  reclamoSalud: 'https://www.chileatiende.gob.cl/fichas/134018',
  mandato: 'https://www.sernac.cl/portal/607/w3-article-1436.html',
  bloqueo: 'https://www.bcn.cl/portal/leyfacil/recurso/bloqueo-del-carne-de-identidad',
  reclamoSernac: 'https://www.chileatiende.gob.cl/fichas/4947-reclamo-ante-el-sernac',
  alertaFonasa: 'https://csirt.gob.cl/alertas/acf26-01245/',
} as const

const fuente = {
  cedula: { texto: 'ChileAtiende y Registro Civil · Cédula de identidad: bloqueo y reimpresión', url: url.cedula },
  claveUnica: { texto: 'ChileAtiende y Registro Civil · ClaveÚnica', url: url.claveUnica },
  informeDeudas: { texto: 'ChileAtiende y CMF · Informe de deudas del sistema financiero', url: url.informeDeudas },
  informeDeudasCmf: { texto: 'CMF Educa · Qué es el Informe de Deudas', url: url.informeDeudasCmf },
  leyFraudesCmf: { texto: 'CMF Educa · Ley de Fraudes (Ley 20.009)', url: url.leyFraudesCmf },
  leyFraudesSernac: { texto: 'SERNAC · Especial Ley de Fraudes, phishing y estafas telefónicas', url: url.leyFraudesSernac },
  pasosCmf: { texto: 'CMF Educa · Qué hacer en caso de fraude financiero (PDF)', url: url.pasosCmf },
  cuentaCmf: { texto: 'CMF Educa · Cuenta corriente', url: url.cuentaCmf },
  reclamoCmf: { texto: 'CMF · Cómo se hace un reclamo', url: url.reclamoCmf },
  denuncia: { texto: 'Fiscalía de Chile · Denuncia en línea', url: url.denuncia },
  simSernac: { texto: 'SERNAC · SIM swapping y portabilidad fraudulenta', url: url.simSernac },
  simCsirt: { texto: 'CSIRT y Subtel · SIM swapping, 2021 (PDF)', url: url.simCsirt },
  reclamoSubtel: { texto: 'Subtel · Reclamos contra empresas de telecomunicaciones', url: url.reclamoSubtel },
  ciberlupa: { texto: 'ANCI · Ciberlupa', url: url.ciberlupa },
  reportar: { texto: 'CSIRT Nacional · Reportar un incidente', url: url.reportar },
  gestor: { texto: 'ANCI · Mejor un gestor de contraseñas que el navegador', url: url.gestor },
  dobleFactor: { texto: 'ANCI · Usa un segundo factor', url: url.dobleFactor },
  hiceClic: { texto: 'ANCI · ¿Y si ya hice clic?', url: url.hiceClic },
  cambiarClaves: { texto: 'ANCI · Cuándo cambiar nuestras claves', url: url.cambiarClaves },
  ficha: { texto: 'Superintendencia de Salud · Derechos sobre la ficha clínica', url: url.ficha },
  derechosSalud: { texto: 'Superintendencia de Salud · Reclamo por derechos y deberes', url: url.derechosSalud },
  reclamoSalud: { texto: 'ChileAtiende · Reclamo por la Ley 20.584', url: url.reclamoSalud },
  mandato: { texto: 'SERNAC · Cobros que no reconoces en tarjetas y cuentas', url: url.mandato },
  bloqueo: { texto: 'BCN, Ley Fácil · Bloqueo del carné de identidad', url: url.bloqueo },
  reclamoSernac: { texto: 'ChileAtiende · Reclamo ante el SERNAC', url: url.reclamoSernac },
  alertaFonasa: { texto: 'CSIRT Nacional · Correo fraudulento que suplanta a Fonasa, 30-12-2026', url: url.alertaFonasa },
} satisfies Record<string, Enlace>

// Pasos y canales que se repiten en varias guías.
const denunciar: Paso = {
  titulo: 'Denuncia',
  texto:
    'Puedes hacerlo en la PDI, Carabineros o la Fiscalía. La Fiscalía recibe por internet denuncias de estafas y de uso fraudulento de tarjetas, con ClaveÚnica. Si ocurrió hace menos de 24 horas, acude directamente a Carabineros o a la PDI.',
  enlace: { texto: 'Denuncia en línea de la Fiscalía', url: url.denuncia },
}
const reclamarBanco: Paso[] = [
  {
    titulo: 'Reclama por escrito al banco o emisor',
    texto:
      'Avisar para bloquear no reemplaza el reclamo. Tienes 30 días hábiles desde el aviso, y puedes incluir operaciones de hasta 60 días antes de ese aviso. Pueden pedirte una declaración jurada simple.',
    enlace: { texto: 'Ley de Fraudes, explicada por la CMF', url: url.leyFraudesCmf },
  },
  {
    titulo: 'Denuncia y entrega el comprobante',
    texto:
      'Debe ser una denuncia formal en la PDI, Carabineros, la Fiscalía o un tribunal con competencia criminal; una constancia no basta. El plazo para entregar el comprobante es de 30 días corridos. Cuéntalos desde el día del aviso para no pasarte: si no lo entregas, se entiende que desististe del reclamo.',
    enlace: { texto: 'Denuncia en línea de la Fiscalía', url: url.denuncia },
  },
  {
    titulo: 'Anota cuándo deben responderte',
    texto:
      'Hasta 35 UF, el plazo para anular el cargo o devolver el dinero es de 10 días hábiles desde el reclamo, o de 15 si fueron giros en cajero o avances en efectivo. Lo que supere las 35 UF tiene 7 días hábiles más. El banco puede pedir a un juez que suspenda la devolución si cree que hubo dolo o culpa grave.',
  },
]
const canalBloqueo: Paso = {
  titulo: 'Tu banco o emisor',
  texto: 'Debe tener un canal gratuito, disponible las 24 horas, para avisar de un fraude. La CMF indica también el 1212 para bloquear el producto.',
  enlace: { texto: 'Llamar al 1212', url: 'tel:1212' },
}
const canalCmf: Paso = {
  titulo: 'CMF',
  texto: 'Recibe reclamos contra bancos y otras entidades que supervisa, después de haber reclamado ante ellas. Los conflictos sobre contratos o perjuicios los resuelven los tribunales.',
  enlace: { texto: 'Cómo reclamar ante la CMF', url: url.reclamoCmf },
}
const canalSernac: Paso = {
  titulo: 'SERNAC',
  texto: 'Recibe reclamos contra comercios y empresas de servicios, con ClaveÚnica o clave SERNAC. También atiende en el 800 700 100.',
  enlace: { texto: 'Cómo reclamar ante el SERNAC', url: url.reclamoSernac },
}
const canalAnci: Paso = {
  titulo: 'ANCI y CSIRT Nacional',
  texto: 'Para reportar un incidente o un mensaje fraudulento. No necesitas identificarte.',
  enlace: { texto: 'Llamar al 1510', url: 'tel:1510' },
}
const canalRegistroCivil: Paso = {
  titulo: 'Registro Civil',
  texto: 'Atiende el bloqueo de la cédula en la opción uno. Desde el extranjero, el número es +56 2 2712 06 90.',
  enlace: { texto: 'Llamar al 600 370 2000', url: 'tel:6003702000' },
}
const canalClaveUnica: Paso = {
  titulo: 'Ayuda de ClaveÚnica',
  texto: 'Si no puedes entrar o no reconoces un cambio en tu cuenta.',
  enlace: { texto: 'Llamar al 600 360 33 03', url: 'tel:6003603303' },
}
const canalPolicia: Paso = {
  titulo: 'Carabineros y PDI',
  texto: 'Llama al 133 (Carabineros) o al 134 (PDI) solo si hay una emergencia o un peligro en curso. Para denunciar un fraude ya ocurrido, acude a una unidad.',
}

export const guias: Guia[] = [
  {
    clave: 'rut',
    nombre: 'RUT y cédula',
    titulo: 'Qué hacer si se expuso tu RUT o tu cédula',
    descripcion: 'Cómo revisar si alguien pidió un crédito a tu nombre, cuándo bloquear o reimprimir la cédula y dónde denunciar una suplantación en Chile.',
    categorias: ['rut', 'documento'],
    tambien: ['nacimiento', 'biometricos'],
    entrada: [
      'Tu RUT circula en boletas, contratos y trámites, y no se puede cambiar por una filtración. Por sí solo no prueba tu identidad, pero junto a tu nombre, tu fecha de nacimiento o una foto de la cédula ayuda a hacerse pasar por ti.',
      'Fíjate en qué se expuso: no es lo mismo el RUT que el número de documento o una copia de la cédula completa.',
    ],
    hoy: [
      {
        titulo: 'Guarda el aviso',
        texto: 'Conserva el correo o la carta de la entidad y anota la fecha. Sirve para explicar de dónde pudieron salir tus datos si aparece una deuda o un contrato que no es tuyo.',
      },
      {
        titulo: 'Pide tu informe de deudas',
        texto: 'Muestra lo que figura a tu nombre en las entidades que supervisa la CMF. Se pide con ClaveÚnica y un código que llega a tu correo, o en persona con tu cédula. Los datos tienen un desfase de entre 10 y 20 días.',
        enlace: { texto: 'Informe de deudas en ChileAtiende', url: url.informeDeudas },
      },
      {
        titulo: 'Bloquea la cédula si te la robaron o la perdiste',
        texto: 'Es gratis: en línea con ClaveÚnica, por teléfono o en una oficina del Registro Civil. El bloqueo temporal dura dos días hábiles: antes de que venza, pide el definitivo o renuévalo. El definitivo no se revierte y te obliga a pedir otra cédula.',
        enlace: { texto: 'Bloqueo de cédula en ChileAtiende', url: url.cedula },
      },
      {
        titulo: 'Evalúa reimprimirla si se expuso una copia',
        texto: 'Puedes pedir una reimpresión por voluntad propia. Mantiene tus datos y el vencimiento, pero cambia el número de documento. Tiene costo y requisitos, así que revísalos antes de pedir hora.',
        enlace: { texto: 'Requisitos de la reimpresión', url: url.cedula },
      },
      {
        titulo: 'Refuerza tu ClaveÚnica',
        texto: 'Activa la doble autenticación. Así, saber tu RUT y tu clave no basta para entrar.',
        enlace: { texto: 'Guía de contraseñas y ClaveÚnica', url: '/guias/contrasena/' },
      },
    ],
    despues: [
      {
        titulo: 'Repite el informe de deudas',
        texto: 'Por el desfase, un crédito reciente puede no salir todavía. Vuelve a pedirlo en unas semanas y revisa también los créditos y líneas disponibles que no reconozcas.',
      },
      {
        titulo: 'Fíjate en cobros y contratos ajenos',
        texto: 'Una cuenta de teléfono, una tarjeta de una tienda o una cobranza que no reconoces puede ser la primera señal de una suplantación.',
      },
      {
        titulo: 'Consulta Ciberlupa',
        texto: 'La herramienta de la ANCI permite buscar filtraciones asociadas a tu RUN o a tu correo. Solo incluye las que la agencia detectó y analizó desde mediados de 2025, así que un resultado vacío no garantiza nada.',
        enlace: { texto: 'Abrir Ciberlupa', url: url.ciberlupa },
      },
    ],
    usados: {
      titulo: 'Si alguien ya usó tu identidad',
      pasos: [
        {
          titulo: 'Avisa de inmediato a la entidad',
          texto: 'Dile por un canal oficial que no contrataste ese producto y pide un número de seguimiento. Reclama también por escrito y guarda una copia.',
        },
        denunciar,
        {
          titulo: 'Si hubo cargos o transferencias',
          texto: 'La Ley de Fraudes fija plazos para reclamar y para que te devuelvan el dinero.',
          enlace: { texto: 'Pasos y plazos en la guía de tarjeta', url: '/guias/tarjeta/' },
        },
      ],
    },
    evitar: [
      'No envíes fotos de tu cédula a quien ofrezca «comprobar» si estás en una filtración.',
      'No pagues una deuda ajena solo para que dejen de llamar. Primero pide los antecedentes y reclama.',
      'No bloquees la cédula de forma definitiva solo porque se expuso el RUT: el RUT seguirá siendo el mismo.',
    ],
    canales: [canalRegistroCivil, canalCmf, canalSernac, canalPolicia],
    fuentes: [fuente.cedula, fuente.bloqueo, fuente.informeDeudas, fuente.informeDeudasCmf, fuente.reclamoCmf, fuente.reclamoSernac, fuente.ciberlupa, fuente.leyFraudesSernac, fuente.denuncia],
  },
  {
    clave: 'tarjeta',
    nombre: 'Tarjeta',
    titulo: 'Qué hacer si se expuso tu tarjeta',
    descripcion: 'Cuándo bloquear la tarjeta, cómo reclamar un cargo que no reconoces y qué plazos fija en Chile la Ley de Fraudes.',
    categorias: ['tarjeta'],
    tambien: [],
    entrada: [
      'Depende de lo que se expuso. Con el número completo, el vencimiento y el código de seguridad, alguien puede intentar comprar por internet.',
      'Con los últimos cuatro dígitos no se puede pagar, pero sirven para que una llamada falsa de «tu banco» parezca real.',
    ],
    hoy: [
      {
        titulo: 'Bloquéala si se expuso el número completo',
        texto: 'Hazlo desde la aplicación del banco o emisor, o por su teléfono oficial, y pide una nueva. No esperes a ver un cargo.',
      },
      {
        titulo: 'Pide el número de aviso',
        texto: 'El emisor debe darte un número de recepción con fecha y hora. Guárdalo: el emisor es responsable de las operaciones posteriores a tu aviso.',
      },
      { titulo: 'Revisa los movimientos', texto: 'Mira también los montos pequeños y las compras pendientes de facturar.' },
      { titulo: 'Activa las notificaciones de compra', texto: 'Así verás al momento un cargo que no hiciste.' },
    ],
    despues: [
      { titulo: 'Compara cada estado de cuenta', texto: 'Hazlo durante los meses siguientes. Si aparece un cargo desconocido, avisa el mismo día.' },
      { titulo: 'Actualiza tus pagos automáticos', texto: 'Cambia la tarjeta en tus suscripciones entrando tú a cada sitio, no desde un enlace que te llegue.' },
    ],
    usados: {
      titulo: 'Si ya te hicieron un cargo',
      pasos: [
        { titulo: 'Avisa y bloquea', texto: 'Cada minuto cuenta. Usa la aplicación o el teléfono de emergencias del emisor y pide el código de seguimiento.' },
        ...reclamarBanco,
      ],
    },
    evitar: [
      'No apruebes en tu aplicación una compra que no reconoces, aunque te digan que es para anularla.',
      'No dictes el código de seguridad, tus claves ni un código recibido por SMS a quien te llame.',
      'No des por hecho el reclamo porque bloqueaste la tarjeta: son dos gestiones distintas.',
    ],
    canales: [canalBloqueo, canalCmf, canalPolicia],
    fuentes: [fuente.leyFraudesCmf, fuente.leyFraudesSernac, fuente.pasosCmf, fuente.reclamoCmf, fuente.denuncia],
  },
  {
    clave: 'cuenta',
    nombre: 'Cuenta bancaria',
    titulo: 'Qué hacer si se expuso tu cuenta bancaria',
    descripcion: 'Qué riesgo hay si se conoce tu número de cuenta, cómo reconocer una llamada falsa del banco y cómo reclamar una transferencia que no hiciste.',
    categorias: ['cuenta'],
    tambien: ['financieros'],
    entrada: [
      'El número de cuenta se comparte a diario para recibir transferencias. Conocerlo no equivale a tener tus claves.',
      'El mayor riesgo es el engaño: quien sabe tu banco, tu cuenta o tus deudas puede hacerse pasar por un ejecutivo con mucha credibilidad.',
    ],
    hoy: [
      { titulo: 'Revisa los movimientos', texto: 'Entra desde la aplicación o escribe tú la dirección del banco. Busca transferencias, cargos y destinatarios que no reconozcas.' },
      { titulo: 'Activa los avisos', texto: 'Configura una notificación por cada transferencia y cada cargo.' },
      {
        titulo: 'Cambia la clave si también se expuso',
        texto: 'Si la usabas en otros sitios, cámbiala también allí.',
        enlace: { texto: 'Guía de contraseñas', url: '/guias/contrasena/' },
      },
      { titulo: 'Corta si te llama «tu banco»', texto: 'El número que ves en pantalla se puede falsificar. Llama tú al teléfono de su sitio oficial.' },
    ],
    despues: [
      { titulo: 'Mira tus pagos automáticos', texto: 'El banco solo puede hacer pagos desde tu cuenta si firmaste un mandato que lo autorice. Si no reconoces uno, pide que te lo muestre y reclama.' },
      {
        titulo: 'Pide tu informe de deudas',
        texto: 'Te permite ver si figura un crédito que no pediste.',
        enlace: { texto: 'Informe de deudas en ChileAtiende', url: url.informeDeudas },
      },
    ],
    usados: {
      titulo: 'Si salió dinero de tu cuenta',
      pasos: [
        { titulo: 'Avisa y bloquea', texto: 'Usa el canal de emergencias del banco. Pide el número de recepción del aviso, con fecha y hora.' },
        ...reclamarBanco,
      ],
    },
    evitar: [
      'No muevas tu dinero a una «cuenta segura»: es una excusa habitual de las estafas telefónicas.',
      'No instales aplicaciones de soporte remoto porque alguien te lo pida por teléfono.',
      'No cierres la cuenta por reflejo. Si quieres cambiarla, habla antes con tu banco y revisa los pagos automáticos y cheques pendientes.',
    ],
    canales: [canalBloqueo, canalCmf, canalPolicia],
    fuentes: [fuente.leyFraudesCmf, fuente.leyFraudesSernac, fuente.pasosCmf, fuente.cuentaCmf, fuente.mandato, fuente.informeDeudas, fuente.reclamoCmf, fuente.denuncia],
  },
  {
    clave: 'contrasena',
    nombre: 'Contraseña y ClaveÚnica',
    titulo: 'Qué hacer si se expuso tu contraseña o tu ClaveÚnica',
    descripcion: 'Qué claves cambiar primero, cómo recuperar la ClaveÚnica y activar su doble autenticación, y qué revisar si alguien ya entró en una cuenta.',
    categorias: ['contrasena'],
    tambien: [],
    entrada: [
      'El riesgo no termina en el sitio afectado: quien consigue una contraseña la prueba también en tu correo, tus redes y otros servicios.',
      'La ClaveÚnica merece atención especial, porque abre trámites, servicios y beneficios del Estado a tu nombre.',
    ],
    hoy: [
      { titulo: 'Cambia la clave en el sitio afectado', texto: 'Escribe tú la dirección. No uses el enlace de un mensaje, aunque parezca el aviso de la entidad.' },
      { titulo: 'Cámbiala donde la repetías', texto: 'Empieza por tu correo: desde ahí se recuperan casi todas las demás cuentas.' },
      {
        titulo: 'Actualiza tu ClaveÚnica si era la misma o se expuso',
        texto: 'Entra al portal ciudadano. Desde ahí puedes recuperarla o cambiarla cuando lo necesites.',
        enlace: { texto: 'Portal de ClaveÚnica', url: url.portalClaveUnica },
      },
      {
        titulo: 'Activa la doble autenticación de ClaveÚnica',
        texto: 'En el portal, abre «Seguridad» y elige «Configurar aplicación». Escanea el código QR con una aplicación de autenticación e ingresa el código temporal. Después te pedirá uno nuevo en cada ingreso.',
        enlace: { texto: 'Instrucciones en ChileAtiende', url: url.claveUnica },
      },
      {
        titulo: 'Suma un segundo factor a tus otras cuentas',
        texto: 'Prioriza el correo, el banco y las redes. SERNAC recomienda una aplicación de autenticación en lugar de los SMS.',
        enlace: { texto: 'Consejos de la ANCI', url: url.dobleFactor },
      },
    ],
    despues: [
      {
        titulo: 'Usa un gestor de contraseñas',
        texto: 'Recuerda una clave distinta para cada sitio y tú solo memorizas una. La ANCI lo considera más seguro que guardarlas en el navegador.',
        enlace: { texto: 'Gestores que menciona la ANCI', url: url.gestor },
      },
      { titulo: 'Atiende los avisos de ingreso', texto: 'Un código que no pediste o un correo de «cambio de contraseña» que no iniciaste indica que alguien lo está intentando.' },
      {
        titulo: 'Busca tu correo en Ciberlupa',
        texto: 'Es un servicio de la ANCI. Cubre filtraciones detectadas desde mediados de 2025, no todas las que existen.',
        enlace: { texto: 'Abrir Ciberlupa', url: url.ciberlupa },
      },
    ],
    usados: {
      titulo: 'Si ya entraron en una cuenta',
      pasos: [
        { titulo: 'Cierra las demás sesiones', texto: 'Cambia la clave y busca en los ajustes de seguridad la opción de cerrar todas las sesiones.' },
        { titulo: 'Revisa los datos de recuperación', texto: 'Comprueba que el teléfono y el correo alternativo sean los tuyos. En tu correo, mira también si hay reenvíos o filtros que no creaste.' },
        { titulo: 'Avisa a tus contactos', texto: 'Pueden recibir mensajes en tu nombre pidiendo dinero o códigos.' },
        { titulo: 'Si usaron tu ClaveÚnica', texto: 'Recupera el acceso, guarda los comprobantes de lo que no hiciste y avisa a la institución donde se hizo el trámite. Si hubo un delito, denuncia; puedes hacerlo en persona si no tienes acceso a tu ClaveÚnica.' },
      ],
    },
    evitar: [
      'No escribas tu contraseña en un sitio que prometa decirte si se filtró. Para esa consulta basta el correo.',
      'No reutilices la clave anterior con un número o un signo al final.',
      'No prestes tu ClaveÚnica, tampoco a quien ofrezca hacerte un trámite.',
      'Si crees que tu equipo tiene un virus, no cambies las claves desde él. Usa otro dispositivo.',
    ],
    canales: [canalClaveUnica, canalAnci],
    fuentes: [fuente.claveUnica, fuente.dobleFactor, fuente.gestor, fuente.cambiarClaves, fuente.hiceClic, fuente.simSernac, fuente.ciberlupa],
  },
  {
    clave: 'telefono',
    nombre: 'Teléfono, correo o dirección',
    titulo: 'Qué hacer si se expuso tu teléfono, correo o dirección',
    descripcion: 'Cómo reconocer mensajes y llamadas falsas tras una filtración, y qué hacer si tu celular pierde la señal por un SIM swapping en Chile.',
    categorias: ['telefono', 'correo', 'direccion'],
    tambien: ['compras', 'viajes'],
    entrada: [
      'Estos datos se usan sobre todo para engañar. Un mensaje falso puede llevar tu nombre, tu RUT o tu última compra y parecer auténtico.',
      'También pueden servir para pedir a tu compañía un duplicado de la SIM o una portabilidad en tu nombre y recibir tus códigos. Es lo que se conoce como SIM swapping.',
    ],
    hoy: [
      { titulo: 'Desconfía aunque acierten', texto: 'Que sepan tu nombre, tu dirección o tu RUT no demuestra que sean tu banco, una tienda o un servicio público.' },
      { titulo: 'No abras el enlace', texto: 'Entra tú a la aplicación o escribe la dirección. Si el aviso es cierto, debería aparecer también allí o confirmártelo la entidad.' },
      {
        titulo: 'Cambia los SMS por una aplicación',
        texto: 'Usa una aplicación de autenticación en las cuentas que lo permitan. Los códigos por SMS llegan a quien controle tu número.',
      },
      {
        titulo: 'Pregunta a tu compañía cómo proteger la línea',
        texto: 'SERNAC aconseja consultar si ofrece bloqueo preventivo de portabilidad o de reposición de SIM, y activar un PIN para las gestiones.',
        enlace: { texto: 'Recomendaciones de SERNAC', url: url.simSernac },
      },
    ],
    despues: [
      { titulo: 'Atiende a la señal del celular', texto: 'Si se queda sin red o en «solo llamadas de emergencia» sin explicación, o recibes un aviso de portabilidad que no pediste, actúa de inmediato.' },
      { titulo: 'Reconoce las señales de un correo falso', texto: 'Urgencia, amenazas, premios, remitentes alterados, archivos inesperados y peticiones de claves o tarjetas.' },
      { titulo: 'No bajes la guardia con el tiempo', texto: 'Los datos expuestos pueden usarse mucho después del aviso.' },
    ],
    usados: {
      titulo: 'Si perdiste la línea o caíste en el engaño',
      pasos: [
        {
          titulo: 'Si perdiste la señal',
          texto: 'Desde otro teléfono, llama primero a tu banco para bloquear tus productos y luego a tu compañía para recuperar el número. Después cambia las claves de tu correo, banco y redes.',
        },
        {
          titulo: 'Si entregaste datos del banco',
          texto: 'Llama a tu banco, bloquea el producto y cambia la clave.',
          enlace: { texto: 'Plazos para reclamar', url: '/guias/tarjeta/' },
        },
        {
          titulo: 'Si entregaste una contraseña',
          texto: 'Cámbiala en esa cuenta y en todas donde la repetías.',
          enlace: { texto: 'Guía de contraseñas', url: '/guias/contrasena/' },
        },
        { titulo: 'Guarda las pruebas', texto: 'Haz capturas del mensaje, el remitente, el número y la dirección del sitio antes de borrarlos.' },
        denunciar,
      ],
    },
    evitar: [
      'No compartas un código recibido por SMS, tampoco con alguien que diga ser de tu compañía o de tu banco.',
      'No respondas al mensaje ni llames al número que trae para verificarlo.',
      'No publiques juntos tu número y tu RUT.',
      'No necesitas cambiar de número o de correo por una filtración, salvo que los mensajes te impidan usarlos.',
    ],
    canales: [
      {
        titulo: 'Tu compañía telefónica',
        texto: 'El 105 está definido para presentar reclamos. Si no responde en 15 días o no estás conforme, puedes insistir ante Subtel; tienes 10 días desde la respuesta.',
        enlace: { texto: 'Reclamos en Subtel', url: url.reclamoSubtel },
      },
      canalAnci,
      canalPolicia,
    ],
    fuentes: [fuente.leyFraudesSernac, fuente.simSernac, fuente.simCsirt, fuente.hiceClic, fuente.reclamoSubtel, fuente.reportar, fuente.denuncia],
  },
  {
    clave: 'salud',
    nombre: 'Datos de salud',
    titulo: 'Qué hacer si se expusieron tus datos de salud',
    descripcion: 'Qué preguntar a la clínica, el hospital o el laboratorio, cómo reclamar si no se resguardó tu ficha clínica y cómo responder a un chantaje.',
    categorias: ['salud'],
    tambien: [],
    entrada: [
      'Un diagnóstico, una receta o un examen no se cambian como una clave. Por eso conviene saber exactamente qué se expuso y estar atento a quien intente usarlo.',
      'En Chile, la información de la ficha clínica es un dato sensible y reservado. Quien no participa en tu atención no puede acceder a ella, salvo las excepciones que fija la ley.',
    ],
    hoy: [
      { titulo: 'Pregunta qué se expuso', texto: 'Escribe al prestador por un canal oficial. Pide que te diga si están tus datos, cuáles, de qué fechas y qué medidas tomó. Guarda la respuesta.' },
      { titulo: 'Mira qué más iba con ellos', texto: 'Los registros de salud suelen incluir RUT, teléfono y correo. Si es tu caso, sigue también esas guías.', enlace: { texto: 'Guía de RUT y cédula', url: '/guias/rut/' } },
      { titulo: 'Protege tus accesos', texto: 'Cambia la clave del portal de pacientes si se expuso o la repetías en otros sitios.', enlace: { texto: 'Guía de contraseñas', url: '/guias/contrasena/' } },
    ],
    despues: [
      { titulo: 'Desconfía de quien mencione tu atención', texto: 'Una llamada que conoce tu médico, tu examen o tu previsión puede ser falsa. Corta y contacta tú a la institución. El 30 de diciembre de 2026, el CSIRT alertó de un correo que suplantaba a Fonasa.', enlace: { texto: 'Alerta del CSIRT', url: url.alertaFonasa } },
      { titulo: 'Revisa tus prestaciones', texto: 'Mira en tu isapre, Fonasa o seguro si aparecen atenciones o reembolsos que no reconoces, y consúltalos por sus canales oficiales.' },
    ],
    usados: {
      titulo: 'Si no resguardaron tu ficha o te amenazan',
      pasos: [
        {
          titulo: 'Reclama primero ante el prestador',
          texto: 'La reserva de la ficha clínica es uno de los derechos de la Ley 20.584. Presenta el reclamo por escrito: el prestador tiene 15 días hábiles para responder.',
          enlace: { texto: 'Derechos y reclamo, en la Superintendencia', url: url.derechosSalud },
        },
        {
          titulo: 'Sigue en la Superintendencia de Salud',
          texto: 'Puedes acudir si la respuesta no te satisface o no llega a tiempo. Hazlo rápido: el plazo es de 5 días hábiles desde la respuesta o desde que venció el plazo del prestador. Adjunta tu reclamo y la respuesta, si la hubo.',
          enlace: { texto: 'Requisitos en ChileAtiende', url: url.reclamoSalud },
        },
        { titulo: 'Si te piden dinero para no publicarlos', texto: 'Guarda los mensajes, no negocies y denuncia en Carabineros o la PDI.' },
      ],
    },
    evitar: [
      'No busques ni descargues la filtración para comprobar si estás: expones a otras personas y puedes instalar un virus.',
      'No pagues a quien amenace con publicar tus datos: pagar no asegura que los borre.',
      'No suspendas un tratamiento ni dejes de atenderte por la filtración.',
      'No envíes exámenes ni recetas a quien te contacte para «verificar» tu caso.',
    ],
    canales: [
      {
        titulo: 'Superintendencia de Salud',
        texto: 'Recibe reclamos en línea, en sus oficinas o por carta, después de haber reclamado ante el prestador.',
        enlace: { texto: 'Cómo presentar el reclamo', url: url.derechosSalud },
      },
      canalAnci,
      canalPolicia,
    ],
    fuentes: [fuente.ficha, fuente.derechosSalud, fuente.reclamoSalud, fuente.alertaFonasa, fuente.leyFraudesSernac, fuente.reportar],
  },
]

export const rutaGuia = (guia: Pick<Guia, 'clave'>) => `/guias/${guia.clave}/`

/** Ruta de la guía que sirve para una categoría, o null si ninguna la trata. */
export function guiaDe(categoria: Categoria): string | null {
  const guia = guias.find((g) => g.categorias.includes(categoria) || g.tambien.includes(categoria))
  return guia ? rutaGuia(guia) : null
}

/** Las fichas que exponen alguna de las categorías de la guía. Cada una cuenta una sola vez. */
export const casosDe = <T extends { expuestos: Categoria[] }>(guia: Guia, fichas: T[]) =>
  fichas.filter((f) => f.expuestos.some((e) => guia.categorias.includes(e)))
