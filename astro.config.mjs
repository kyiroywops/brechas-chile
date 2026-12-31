import { defineConfig } from 'astro/config'
import { sitio } from './src/sitio.ts'

// Sitio estático: se puede publicar en cualquier alojamiento de archivos, sin servidor ni base de datos.
export default defineConfig({
  site: sitio.url,
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  // La política de seguridad de public/_headers no permite código en línea.
  vite: { build: { assetsInlineLimit: 0 } },
})
