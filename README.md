# Brechas Chile

Registro ciudadano de brechas de seguridad y exposición de datos personales en Chile. Cada ficha explica qué pasó, qué datos quedaron expuestos, qué puedes hacer y qué fuentes públicas lo respaldan.

> **Estado: primera versión.** Las fichas se investigaron y contrastaron con ayuda de inteligencia artificial y falta que una persona las revise todas. Todavía no hay correo de contacto.

## Relación con otros proyectos

- **[brechas.es](https://brechas.es/)**, de Miguel Ángel Durán (midudev), es el proyecto original. Brechas Chile parte de su código, con licencia MIT, y lo adapta a un sitio estático. Es una adaptación independiente, sin respaldo oficial de brechas.es.
- **[brechas.cl](https://brechas.cl/)** es otro proyecto chileno, independiente y anterior a este. Su [código es abierto](https://github.com/brechas-cl/brechas.cl) y también recibe aportes. Compartimos el propósito, pero no somos el mismo equipo ni hablamos en su nombre.

## Ejecutar en tu equipo

Necesitas Node.js 22.18 o posterior y la versión de Bun indicada en `packageManager`, dentro de `package.json`.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run dev
```

La terminal muestra la dirección local. Los demás comandos, el formato de las fichas y el despliegue están en [DEVELOPMENT.md](DEVELOPMENT.md).

## Aportar

Puedes proponer un caso **ya público**, corregir una ficha o mejorar la web. Lee antes [CONTRIBUTING.md](CONTRIBUTING.md).

Nunca incluyas datos personales filtrados, muestras ni enlaces a filtraciones. Para problemas de seguridad, sigue [SECURITY.md](.github/SECURITY.md).

## Licencia

El código usa la [licencia MIT](LICENSE) y conserva el copyright de midudev. Las fuentes tipográficas tienen su propia licencia. La de los textos y datos de las fichas está por decidir. El detalle está en [AVISOS.md](AVISOS.md).
