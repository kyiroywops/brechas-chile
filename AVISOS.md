# Avisos y atribuciones

Brechas Chile es una adaptación independiente. No es un proyecto oficial de brechas.es ni de ninguna autoridad.

## Código de brechas.es

- Origen: [midudev/brechas.es](https://github.com/midudev/brechas.es), de Miguel Ángel Durán (midudev).
- Licencia: MIT. El aviso de copyright original se conserva en [LICENSE](LICENSE).
- Punto de partida: commit `7ec9c3ff222139586de16cf53afb749f5304983d`, del 31 de diciembre de 2026.

Qué se conserva: el diseño, las hojas de estilo, los iconos de la interfaz, las banderas y parte del marcado.

Qué se adaptó:

- El sitio es estático. Se quitaron el Worker de Cloudflare, la base de datos D1, el formulario cifrado, el servidor MCP, las tarjetas generadas y la versión en catalán.
- Las fichas son archivos JSON en `datos/brechas/`, con un formato propio.
- Los textos, las categorías de datos y las referencias legales se rehicieron para Chile.
- No se copiaron las fichas del registro español ni los logotipos de empresas.

## Íconos de las entidades

Los archivos de `public/logos` provienen de los sitios oficiales de cada entidad, adaptados a 96 × 96 px. Son marcas de sus titulares y se usan solo para identificar las fichas. La licencia MIT no se aplica a ellos.

## Fuentes tipográficas

Los archivos de `src/fonts` son subconjuntos de Inter (`RegistroSans.woff2`) y Source Serif 4 (`RegistroSerif.woff2`), tal como los distribuye brechas.es. Usan la SIL Open Font License 1.1. El texto completo y los avisos de copyright están en [src/fonts/OFL.txt](src/fonts/OFL.txt). La licencia MIT del código no se aplica a ellas.

## Contenido de las fichas

Cada ficha resume y enlaza fuentes públicas. Los artículos, comunicados y documentos enlazados pertenecen a sus autores. Los nombres de empresas y organismos se usan solo para identificar los casos y pertenecen a sus titulares.

La licencia de reutilización de los textos y datos propios está **por decidir**. Mientras no se indique otra cosa, la licencia MIT cubre el código, no las fichas.

## Otros proyectos

[brechas.cl](https://brechas.cl/) es un proyecto chileno independiente y anterior a este. Se consultó su código público para comparar enfoques. No se copiaron sus textos ni su identidad visual.
