// Construye enlaces internos respetando `base` y `trailingSlash` de astro.config.mjs.
// En desarrollo y en produccion BASE_URL es '/<repo>/'.
const base = import.meta.env.BASE_URL.replace(/\/$/, '')

const esExterno = (destino) => /^(https?:|mailto:|tel:|#)/.test(destino)

// Las paginas se publican como /<ruta>/, asi que se anade la barra final salvo a
// los archivos (favicon.svg, sitemap.xml...), que se sirven con su extension.
const conBarraFinal = (camino) =>
  camino.endsWith('/') || /\.[a-z0-9]+$/i.test(camino) ? camino : `${camino}/`

export function ruta(destino = '/') {
  if (esExterno(destino)) return destino

  // Separa el camino del ancla o la consulta: '/contacto#faq' -> '/contacto/#faq'.
  const corte = destino.search(/[?#]/)
  const camino = corte === -1 ? destino : destino.slice(0, corte)
  const resto = corte === -1 ? '' : destino.slice(corte)
  const absoluto = camino.startsWith('/') ? camino : `/${camino}`

  return `${base}${conBarraFinal(absoluto)}${resto}`
}

// Compara la ruta actual con un destino, ignorando la barra final.
export function esActual(pathname, destino) {
  const normaliza = (valor) => valor.replace(/\/+$/, '') || '/'
  return normaliza(pathname) === normaliza(ruta(destino))
}
