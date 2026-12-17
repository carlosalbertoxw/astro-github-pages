// @ts-check
import { defineConfig } from 'astro/config'

// En GitHub Pages el sitio se publica en <dominio>/<repo>/, asi que los enlaces
// y los assets deben resolverse contra /<repo>/. Astro aplica `base` tambien en
// desarrollo: el sitio vive en http://localhost:4321/astro-github-pages/
const repo = 'astro-github-pages'

// https://astro.build/config
export default defineConfig({
  // Dominio publico del sitio. La cuenta usa un dominio propio, asi que
  // <usuario>.github.io redirige aqui. Sin dominio propio seria
  // https://<usuario>.github.io. Se usa para la URL canonica y Open Graph.
  site: 'https://carlosalbertoxw.com',

  // Sitio de proyecto -> '/<repo>/'. Sitio de usuario (<usuario>.github.io) -> '/'.
  base: `/${repo}/`,

  // Cada pagina se genera como <ruta>/index.html y GitHub Pages la sirve en
  // /<ruta>/. Con 'always' los enlaces ya llevan la barra final y no pasan por
  // la redireccion 301 que haria Pages desde /<ruta>.
  trailingSlash: 'always',

  // El sitio no usa Markdown. Shiki, el resaltador por defecto, escribe estilos en
  // linea que la CSP bloquearia, y Astro avisa de ello al construir.
  markdown: { syntaxHighlight: false },

  security: {
    // GitHub Pages no permite cabeceras HTTP, asi que Astro escribe la CSP en un
    // <meta> con los hashes de los scripts y estilos de cada pagina.
    // frame-ancestors no funciona desde un <meta>, por eso no aparece.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
})
