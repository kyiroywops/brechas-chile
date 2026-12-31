# Cómo aportar

Sirven los casos nuevos, las correcciones y las mejoras de la web. Todo lo que escribas en un issue o una propuesta de cambio es público y puede quedar en el historial aunque lo borres.

## Qué casos entran

- El incidente ya es público y hay al menos una fuente legítima que puede abrir cualquiera.
- Afectó a la confidencialidad de datos personales. Una caída de servicio, por sí sola, no basta.
- Hay un vínculo comprobable con personas en Chile. Que una empresa opere en el país no demuestra que sus clientes chilenos estén afectados.

Si conoces un caso que **no** es público, no lo publiques aquí. Consulta [SECURITY.md](.github/SECURITY.md).

## Fuentes

Prefiere, en este orden:

1. Comunicados de la entidad afectada y documentos de autoridades o tribunales.
2. Prensa con autoría y fecha que identifique de dónde sale la información.
3. Investigadores o empresas de seguridad reconocibles, con método explicado.

Una publicación de quien dice haber robado los datos no prueba el incidente. Si un medio la recoge, el caso puede entrar como `denunciada` y la ficha debe decir qué falta confirmar.

- Abre cada enlace y comprueba que respalda la afirmación concreta. Indícalo en `respalda`.
- Distingue la fecha del incidente, la de detección y la del anuncio. Si una no consta, usa `null`.
- No calcules ni redondees la cantidad de personas afectadas. Registros, cuentas y personas no son lo mismo.
- Resume con tus palabras. No copies párrafos de las fuentes.
- No atribuyas causas, culpas ni delitos que la fuente no acredite.

## Privacidad

No incluyas, ni siquiera tachados o como prueba:

- RUT, nombres de víctimas, correos, teléfonos, direcciones, contraseñas o datos de salud.
- Capturas, muestras o archivos de una filtración.
- Enlaces a filtraciones, foros o canales donde se vendan o publiquen, ni a páginas de grupos de ransomware.
- Términos de búsqueda que ayuden a encontrarlos.

No descargues una filtración para verificar un caso. Trabajamos con lo que cuentan las fuentes públicas.

## Enviar un cambio

1. Crea una rama y haz un cambio acotado. Para una ficha, sigue el [formato y el ejemplo](DEVELOPMENT.md#añadir-una-ficha).
2. Ejecuta las comprobaciones:

   ```bash
   bun run validar
   bun run test
   bun run check
   bun run build
   bun run sitio
   ```

3. Abre la propuesta y completa la plantilla. Si usaste inteligencia artificial para redactar o investigar, dilo y revisa tú cada afirmación y cada fuente.

Una persona distinta de quien propone la ficha debe revisar sus fuentes antes de publicarla. Que las comprobaciones automáticas pasen no significa que los hechos sean correctos.

## Correcciones

Si una ficha tiene un error, indica cuál es, qué debería decir y qué fuente lo respalda. Las entidades mencionadas siguen el mismo proceso. No envíes documentos de identidad ni datos personales para acreditar quién eres.

## Licencia de tu aporte

El código que aportes se publica con la [licencia MIT](LICENSE). La licencia de las fichas está por decidir y debe quedar resuelta antes de aceptar aportes externos de contenido.
