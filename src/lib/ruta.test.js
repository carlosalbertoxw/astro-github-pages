import { beforeAll, describe, expect, it, vi } from 'vitest'

// ruta.js lee BASE_URL al cargarse, asi que se fija la base de produccion antes
// de importarlo.
let ruta
let esActual

beforeAll(async () => {
  vi.stubEnv('BASE_URL', '/astro-github-pages/')
  vi.resetModules()
  ;({ ruta, esActual } = await import('./ruta.js'))
})

describe('ruta', () => {
  it('antepone la base y anade la barra final a las paginas', () => {
    expect(ruta('/')).toBe('/astro-github-pages/')
    expect(ruta('/precios')).toBe('/astro-github-pages/precios/')
    expect(ruta('precios')).toBe('/astro-github-pages/precios/')
    expect(ruta('/legal/aviso/')).toBe('/astro-github-pages/legal/aviso/')
  })

  it('conserva el ancla y la consulta detras de la barra final', () => {
    expect(ruta('/contacto#faq')).toBe('/astro-github-pages/contacto/#faq')
    expect(ruta('/#confianza')).toBe('/astro-github-pages/#confianza')
    expect(ruta('/precios?plan=anual')).toBe('/astro-github-pages/precios/?plan=anual')
  })

  it('no anade barra a los archivos', () => {
    expect(ruta('/favicon.svg')).toBe('/astro-github-pages/favicon.svg')
  })

  it('deja intactos los destinos externos y las anclas', () => {
    for (const destino of [
      'https://ejemplo.com',
      'mailto:hola@ejemplo.com',
      'tel:+34900',
      '#faq',
    ]) {
      expect(ruta(destino)).toBe(destino)
    }
  })
})

describe('esActual', () => {
  it('reconoce la pagina actual con o sin barra final', () => {
    expect(esActual('/astro-github-pages/precios/', '/precios')).toBe(true)
    expect(esActual('/astro-github-pages/precios', '/precios')).toBe(true)
    expect(esActual('/astro-github-pages/', '/')).toBe(true)
  })

  it('no confunde paginas distintas', () => {
    expect(esActual('/astro-github-pages/precios/', '/')).toBe(false)
    expect(esActual('/astro-github-pages/', '/precios')).toBe(false)
  })
})
