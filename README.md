# astro-github-pages

Sitio estático de demostración hecho con **Astro** y publicado en **GitHub Pages**
mediante GitHub Actions.

Es la web de _Cauce_, una empresa ficticia de analítica operativa: cinco páginas
(inicio, servicios, precios, casos y contacto) más una 404, con menú responsive,
conmutador de precios, formulario validado en el navegador y animaciones de
aparición al hacer scroll. Todo el contenido y las cifras son inventados.

## Requisitos

- Node.js 24.16 o superior (la versión está fijada en `.nvmrc`)
- Una cuenta de GitHub

## Desarrollo local

```bash
npm install
npm run dev
```

Ojo: como `base` no es `/`, el sitio en desarrollo vive en
http://localhost:4321/astro-github-pages/ (la raíz devuelve 404).

| Comando            | Qué hace                                                          |
| ------------------ | ----------------------------------------------------------------- |
| `npm run dev`      | Servidor de desarrollo con recarga en caliente                    |
| `npm run build`    | Genera el sitio estático en `dist/`                               |
| `npm run preview`  | Sirve `dist/` para revisarlo antes de publicar                    |
| `npm run lint`     | Revisa el código con ESLint                                       |
| `npm run format`   | Formatea el código con Prettier (`format:check` solo comprueba)   |
| `npm test`         | Pruebas unitarias con Vitest                                      |
| `npm run test:e2e` | Pruebas E2E con Playwright sobre `dist/` (antes, `npm run build`) |

Para las pruebas E2E en local hace falta el navegador de Playwright, una sola vez:
`npx playwright install chromium`.

## Estructura

```
├── astro.config.mjs          # site + base + CSP (¡edítalo antes de publicar!)
├── public/
│   └── favicon.svg           # se copia tal cual a la raíz del sitio
├── src/
│   ├── layouts/
│   │   └── Base.astro        # <head>, cabecera, pie y carga de los scripts
│   ├── components/
│   │   ├── Cabecera.astro    # menú + marca del enlace activo
│   │   ├── Pie.astro
│   │   ├── Marca.astro       # logotipo + nombre (cabecera y pie)
│   │   └── Caso.astro        # ficha de caso: props + <slot> para el relato
│   ├── pages/                # cada archivo = una ruta
│   │   ├── index.astro       # /
│   │   ├── servicios.astro   # /servicios
│   │   ├── precios.astro     # /precios
│   │   ├── casos.astro       # /casos
│   │   ├── contacto.astro    # /contacto
│   │   └── 404.astro         # lo sirve GitHub Pages ante rutas desconocidas
│   ├── scripts/              # JS de cliente, uno por comportamiento
│   │   ├── navegacion.js     # menú desplegable en móvil
│   │   ├── revelado.js       # aparición progresiva (IntersectionObserver)
│   │   ├── precios.js        # conmutador mensual / anual
│   │   ├── formulario.js     # validación del formulario de contacto
│   │   └── anio.js           # año del pie
│   ├── styles/
│   │   └── global.css        # hoja única: tokens, layout y componentes
│   └── lib/
│       └── ruta.js           # enlaces internos que respetan `base`
├── e2e/                      # pruebas E2E (Playwright)
├── scripts/
│   └── servidor-pages.mjs    # sirve dist/ como GitHub Pages para las E2E
├── .nvmrc                    # versión de Node (la usa también el workflow)
└── .github/
    ├── workflows/deploy.yml  # valida, despliega y fusiona los PR de Dependabot
    └── dependabot.yml        # actualizaciones mensuales de dependencias y Actions
```

### Cómo encaja cada pieza

- **`Base.astro`** envuelve todas las páginas. Recibe `titulo`, `descripcion` y
  un `canonica` opcional (la 404 lo pone a `false`), escribe la URL canónica y
  Open Graph, e incluye un único `<script>` que importa los módulos de
  `src/scripts/`. Astro los empaqueta y les pone hash automáticamente.
- **No se indexa**: todas las páginas llevan `noindex`, porque la empresa y sus
  datos de contacto son ficticios.
- **Funciona sin JavaScript**: un script en el `<head>` añade la clase `js` a
  `<html>`, y el CSS solo oculta lo que aparece al hacer scroll, o convierte el
  menú móvil en desplegable, cuando esa clase existe.
- **CSP**: GitHub Pages no permite cabeceras HTTP, así que `security.csp` de
  `astro.config.mjs` escribe la política en un `<meta>` con los hashes de los
  scripts de cada página. Por eso no hay atributos `style` en línea.
- **Cada módulo se autodesactiva** si su HTML no está en la página, así que el
  mismo script sirve para el inicio, precios o contacto sin comprobaciones extra.
- **El contenido repetido vive en arrays** dentro del frontmatter de cada página
  (planes, pasos, métricas, preguntas frecuentes) y se recorre con `.map()`.
- **El año del pie** sale del build como valor inicial y `anio.js` lo actualiza en
  el navegador, para que no se quede congelado hasta el siguiente despliegue.

### Enlaces internos y `base`

Con `base` distinto de `/`, un `href="/precios"` escrito a mano funciona en local
y se rompe al publicar. Por eso todos los enlaces internos pasan por el ayudante
de `src/lib/ruta.js`:

```astro
---
import { ruta } from '../lib/ruta.js'
---

<a href={ruta('/precios')}>Ver precios</a>
```

Añade la barra final que exige `trailingSlash: 'always'` (`/precios` →
`/astro-github-pages/precios/`), así que los enlaces no pasan por la redirección
de GitHub Pages. Devuelve el destino tal cual si es externo (`https:`, `mailto:`,
`tel:`, `#`).

### El formulario de contacto

GitHub Pages es hosting estático: no hay servidor que reciba el POST. El
formulario valida y confirma en el navegador, a modo de demostración. Para
recibir los mensajes de verdad, apunta el `action` a un servicio externo
(Formspree, Basin, Getform…), añádelo a `form-action` en la CSP de
`astro.config.mjs` y quita el `evento.preventDefault()` y el `console.info` de
`src/scripts/formulario.js`.

## Publicar en GitHub Pages

### 1. Ajusta `astro.config.mjs`

```js
const repo = 'astro-github-pages'

export default defineConfig({
  site: 'https://TU-USUARIO.github.io', // o tu dominio propio
  base: `/${repo}/`,
})
```

- **Sitio de proyecto** (`https://tu-usuario.github.io/mi-repo`): `base: '/mi-repo/'`.
- **Sitio de usuario** (repo llamado `tu-usuario.github.io`): `base: '/'`.
- **Dominio propio**: si la cuenta tiene uno, `site` es ese dominio (aquí
  `https://carlosalbertoxw.com`); `<usuario>.github.io` redirige a él.

Cambia también `SITIO` en `e2e/sitio.spec.js` y `base` en `playwright.config.js`.

### 2. Sube el repositorio

```bash
git init -b main
git add .
git commit -m "Sitio estático con Astro"
git remote add origin https://github.com/TU-USUARIO/astro-github-pages.git
git push -u origin main
```

### 3. Activa Pages

En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

A partir de ahí, cada `push` a `main` dispara `.github/workflows/deploy.yml`. El
job `build` pasa el lint, el formato y las pruebas unitarias, construye el sitio,
ejecuta las pruebas E2E sobre el resultado y lo sube; `deploy` lo publica. El
progreso se ve en la pestaña **Actions** y la URL final aparece en
**Settings → Pages**.

En los pull requests solo se ejecuta `build`, sin desplegar.

### 4. Merge automático de Dependabot

Dependabot propone las actualizaciones una vez al mes: parches y menores juntos
en un PR, y cada versión mayor en el suyo. Cuando `build` pasa en un PR de
parches o menores de npm, el job `dependabot` lo fusiona con squash y lanza el
despliegue de `main`. Las mayores se quedan abiertas para revisarlas a mano.

Para que nada se fusione con el CI en rojo, `main` necesita una regla
(**Settings → Rules → Rulesets**) que exija el check `build`. Conviene activar
también **Automatically delete head branches** en **Settings → General**.

### 5. Versiones forzadas (`overrides`)

`package.json` fuerza `css-what` 8 y `domutils` 4. Astro 7.5 los trae a través de
`svgo` y `css-select` 6, que piden versiones anteriores con vulnerabilidades
(GHSA-4x64-245j-54h4 y GHSA-qx47-vpjg-465w). Dependabot no puede corregirlas: la
única salida que encuentra es bajar Astro a la 5, y su actualización falla.

Se pueden quitar cuando `svgo` pida `css-select` 7. Para comprobarlo:
`npm view svgo dependencies.css-select`.

## Añadir páginas

Crea un archivo en `src/pages/`; la ruta sale del nombre del archivo:

- `src/pages/blog.astro` → `/blog`
- `src/pages/legal/aviso.astro` → `/legal/aviso`

Empieza copiando la cabecera de cualquier página existente:

```astro
---
import Base from '../layouts/Base.astro'
---

<Base titulo="Título — Cauce" descripcion="Resumen para buscadores.">
  <section class="seccion">
    <div class="contenedor">…</div>
  </section>
</Base>
```

Añádela también al array `enlaces` de `src/components/Cabecera.astro` para que
salga en el menú, y a `RUTAS` en `e2e/sitio.spec.js` si quieres probarla.

## Licencia

[MIT](LICENSE)
