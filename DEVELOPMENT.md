# Desarrollo

Brechas Chile es un sitio estático hecho con [Astro](https://astro.build/). No tiene servidor, base de datos ni variables de entorno.

## Requisitos

- Node.js 22.18 o posterior. Las herramientas y las pruebas son archivos `.ts` que Node ejecuta directamente.
- Bun, en la versión que indica `packageManager` en `package.json`. Se usa para instalar y lanzar los scripts.

```bash
bun install --frozen-lockfile --ignore-scripts
bun run dev
```

`--frozen-lockfile` impide que cambie `bun.lock` y `--ignore-scripts` evita ejecutar los scripts de instalación de las dependencias.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `bun run dev` | Abre el sitio en local y recarga los cambios. |
| `bun run validar` | Comprueba las fichas de `datos/brechas/`. |
| `bun run test` | Ejecuta con Node las pruebas de `pruebas/`. |
| `bun run check` | Revisa los tipos y las plantillas de Astro. |
| `bun run build` | Valida las fichas y genera el sitio en `dist/`. |
| `bun run sitio` | Revisa el sitio generado. Ejecuta antes `build`. |
| `bun run preview` | Sirve `dist/` en local. |
| `bun run enlaces` | Comprueba los enlaces de las fuentes. Necesita conexión y no forma parte de la CI. |

Usa `bun run test` y no `bun test`: el segundo busca pruebas propias de Bun, que este proyecto no tiene.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `datos/brechas/` | Una ficha por archivo JSON. |
| `src/sitio.ts` | Nombre, dominio, repositorio y correo. |
| `src/lib/` | Tipos, carga del registro, filtros y formato de textos. |
| `src/components/` | Piezas de la interfaz. |
| `src/pages/` | Páginas, RSS y descargas. |
| `src/data/` | Iconos, banderas y proyectos de otros países. |
| `src/scripts/` | JavaScript del navegador. |
| `src/styles/` | Estilos de brechas.es y los propios, en `chile.css`. |
| `public/` | Archivos que se copian sin cambios, incluido `_headers`. |
| `herramientas/` | Validación y comprobaciones. |
| `pruebas/` | Pruebas automáticas. |

La política de seguridad no permite estilos ni scripts en línea. Usa clases CSS y archivos de `src/scripts/`, y `<Externo>` para los enlaces a otras webs.

## Añadir una ficha

Lee antes las [reglas de fuentes y privacidad](CONTRIBUTING.md). El archivo se llama `datos/brechas/<id>-<fecha>.json`, con la misma `id` y la misma `fecha` que lleva dentro. El formato completo está en `src/lib/tipos.ts`.

**Este ejemplo es FICTICIO.** La empresa, los hechos y los enlaces no existen. No lo guardes en `datos/brechas/`.

```json
{
  "id": "empresaficticia",
  "nombre": "Empresa Ficticia",
  "sector": "Comercio",
  "publica": null,
  "fecha": "2026-01-15",
  "incidente": "2026-01-10",
  "deteccion": null,
  "estado": "confirmada",
  "riesgo": "Medio",
  "riesgoMotivo": "Los datos de contacto permiten enviar mensajes falsos creíbles. No constan contraseñas ni datos de pago.",
  "titulo": "Empresa Ficticia informa de un acceso a datos de contacto",
  "resumen": "La tienda inventada de este ejemplo avisó a sus clientes de un acceso a nombres y correos.",
  "hechos": "Según su comunicado ficticio, el acceso ocurrió el 10 de enero y se cerró el mismo día.",
  "datos": "Nombre y correo electrónico.",
  "expuestos": ["nombre", "correo"],
  "respuesta": "La empresa del ejemplo dice que avisó a las personas afectadas.",
  "consejo": "Desconfía de los mensajes que mencionen una compra y entra a la tienda escribiendo tú la dirección.",
  "vinculoChile": "El comunicado ficticio está dirigido a sus clientes en Chile.",
  "porConfirmar": "No se informó cuántas personas están afectadas.",
  "revision": "2026-01-16",
  "fuentes": [
    {
      "titulo": "Empresa Ficticia · Aviso a clientes",
      "url": "https://example.com/aviso-ficticio",
      "respalda": "La fecha, los datos expuestos y el vínculo con Chile."
    }
  ]
}
```

- `id` usa solo letras de la `a` a la `z` y números. Repite la misma en todos los casos de una entidad.
- `fecha` es el día en que el caso se conoció. `incidente` y `deteccion` llevan `null` si no constan.
- `publica` es `"empresa"`, `"organismo"` o `null` si la entidad es privada.
- `estado` es `confirmada` si lo reconoce la entidad o una autoridad, y `denunciada` si solo lo informan otras fuentes públicas.
- `sector`, `riesgo` y `expuestos` solo aceptan los valores de `src/lib/tipos.ts`.

Después ejecuta `bun run validar`, revisa la ficha con `bun run dev` y pide a otra persona que contraste las fuentes.

## Traer cambios de brechas.es

El remoto `upstream` apunta al proyecto original. Si tu copia no lo tiene:

```bash
git remote add upstream https://github.com/midudev/brechas.es.git
git remote set-url --push upstream DISABLED
```

La segunda línea evita subir algo allí por error. Para ver qué cambió en las partes que compartimos desde el último ancestro común:

```bash
git fetch upstream
git log --oneline HEAD..upstream/main -- src/styles src/components src/data
```

Las dos versiones ya son muy distintas, así que conviene traer cambios concretos en una rama aparte:

```bash
git switch -c traer-de-upstream
git cherry-pick -x <commit>
```

`-x` anota el commit original. Si hay conflicto en un archivo que aquí se eliminó, quítalo con `git rm <archivo>` y sigue con `git cherry-pick --continue`. Para abandonar, usa `git cherry-pick --abort`. Revisa que no vuelvan referencias a España, al Worker o a D1, y pasa todas las comprobaciones.

En un fork de GitHub, no uses **Sync fork → Discard commits**: reemplaza la rama por la de brechas.es y descarta la versión chilena.

## Desplegar

El resultado de `bun run build` es la carpeta `dist/`. Sirve cualquier alojamiento de archivos estáticos.

### Cloudflare Pages

| Ajuste | Valor |
| --- | --- |
| Comando de compilación | `bun run build` |
| Carpeta de salida | `dist` |
| `NODE_VERSION` | `26`, igual que en la CI |
| `BUN_VERSION` | La de `packageManager` en `package.json` |

Cloudflare Pages lee `dist/_headers`, copiado desde `public/_headers`, y [aplica esas cabeceras](https://developers.cloudflare.com/pages/configuration/headers/), incluida la política de seguridad.

### Vercel

Usa el mismo comando y la misma carpeta de salida. **Vercel no aplica `_headers`.** Sin otra configuración, el sitio quedaría publicado sin su política de seguridad de contenido. Antes de usarlo, crea un `vercel.json` y traslada ahí todas las reglas de `public/_headers`:

```json
{
  "trailingSlash": true,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [{ "key": "X-Content-Type-Options", "value": "nosniff" }]
    }
  ]
}
```

El ejemplo muestra solo el formato y una de las cabeceras. Consulta la [referencia de Vercel](https://vercel.com/docs/project-configuration/vercel-json).

### Después de desplegar

Comprueba las cabeceras reales, sobre todo `Content-Security-Policy`:

```bash
curl -sI https://<dominio>/
```

## Cambiar el dominio

1. Cambia `dominio` en `src/sitio.ts`. De ahí salen las URL canónicas, el RSS y los demás archivos generados.
2. Busca restos del anterior con `git grep brechascl.com`.
3. Ejecuta `bun run build` y `bun run sitio`.
4. Configura el dominio en el alojamiento y comprueba HTTPS antes de anunciarlo.

## Antes de publicar

- [ ] Una persona revisó **cada ficha** y abrió todas sus fuentes. No basta con `bun run validar`.
- [ ] Hay una persona o un equipo responsable, y la web dice quién es.
- [ ] `correo` en `src/sitio.ts` tiene una dirección que alguien lee, para correcciones y solicitudes.
- [ ] El dominio está comprado, a nombre de quien corresponde y con renovación controlada.
- [ ] `repositorio` en `src/sitio.ts` tiene la URL real, si el código ya es público.
- [ ] La licencia de los textos y datos está decidida y figura en `AVISOS.md` y en la web.
- [ ] Alguien con conocimientos legales revisó el aviso legal y las páginas sobre derechos.
- [ ] Los iconos de `public/`, incluidos los PNG y `favicon.ico`, son los de Brechas Chile.
- [ ] Las comprobaciones pasan y las cabeceras funcionan en el alojamiento elegido.
- [ ] Se revisó en móvil, en modo oscuro y solo con el teclado.
- [ ] El canal privado de `SECURITY.md` está activo.
