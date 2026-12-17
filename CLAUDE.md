# CLAUDE.md — Portafolio y Tarjeta Digital de Sergio Garduño Jardón

Este repositorio contiene el sitio estático personal de **Sergio Garduño Jardón** (Ingeniero Mecatrónico y Desarrollador Full Stack), publicado en GitHub Pages bajo el dominio personalizado **`sergiogj.uk`** (configurado en `CNAME`).

No utiliza frameworks ni paso de compilación: es **HTML5, CSS3 y JavaScript vanilla** ligero.

---

## Estructura y páginas del proyecto

- **`index.html`** (`https://sergiogj.uk/`) — **Portafolio y CV completo**.
  - Bilingüe (Español / Inglés) mediante `js/index.js`.
  - Modo oscuro / claro persistido con `js/theme.js` y `css/theme-toggle.css`.
  - Menú lateral expandible, perfil profesional, carta de presentación desplegable, proyectos (EcoGuía SOS y Sistema IoT para Techos Verdes), experiencia laboral, logros, cursos, formación académica, tecnologías y herramientas, contacto y botones para **ver/descargar el CV en PDF**.
- **`TD.html`** (`https://sergiogj.uk/TD`) — **Tarjeta Digital**.
  - Vista compacta pensada para móvil y compartir contacto rápido: avatar con flip a código QR (`img/QRTD.png`), copiar datos de contacto, compartir enlace, enlace al Portafolio Digital (`./`), breve perfil y accesos directos de contacto y redes sociales.
- **Visores y páginas auxiliares**:
  - `cv_viewer.html` / `cv_viewer_eu.html` — Visores de CV en español e inglés.
  - `tesis_viewer.html` — Visor de la tesis del sistema IoT para techos verdes.
  - `certificados.html` — Página de certificados.
- **Carpetas principales**:
  - `css/` — `index.css`, `td.css`, `theme-toggle.css`.
  - `js/` — `index.js`, `td.js`, `theme.js`, `ui-sounds.js`.
  - `img/` y `Gif/` — Imágenes, códigos QR y animaciones de Haku.
  - `PDF/` — Documentos PDF del CV, carta de presentación y tesis.

---

## Cómo correr y probar localmente

No requiere `npm install` ni build. Para servir el sitio en local (necesario para probar enlaces relativos, rutas limpias y `localStorage`):

```bash
# Opción 1 (Node / npx)
npx -y serve -p 3000

# Opción 2 (Python)
python -m http.server 3000
```

Luego abre en el navegador:
- Portafolio: `http://localhost:3000/`
- Tarjeta Digital: `http://localhost:3000/TD` (o `http://localhost:3000/TD.html` según el servidor estático)

---

## Reglas obligatorias del proyecto (Sergio)

1. **Tarjeta Digital SIN enlace al CV**
   - `TD.html` (`sergiogj.uk/TD`) debe quedarse **sin enlace directo al CV** ni descarga de PDF del CV.
   - Quien quiera ver o descargar el CV entra al Portafolio (`/`), al cual sí enlaza la Tarjeta Digital mediante el botón *Portafolio Digital*.

2. **Identidad de Haku (logo y mascota)**
   - **Haku** es el schnauzer blanco de Sergio y es su logo personal.
   - La versión aprobada es la de la pantalla de carga del perfil: **schnauzer blanco de perfil, orejas caídas, patita en su pelota rosa** (`Gif/hakuball.webp` / `Gif/hakuball.gif`, junto con los assets oficiales en `Gif/hakuwalk.webp` y `img/haku-logo.png`).
   - **Nunca** sustituir a Haku por un schnauzer genérico, silueta stock ni ilustración genérica de perro.

3. **Sonidos de interfaz (`js/ui-sounds.js`)**
   - Todos los sonidos se sintetizan en el navegador usando **Web Audio API** directamente, **sin archivos de audio** y **sin librerías externas**.
   - Volumen bajo, tonos cortos y agradables:
     - *Tick* de hover apenas perceptible en botones, enlaces y tarjetas (solo con mouse real / `pointer: fine`, nunca en pantallas táctiles, con límite de frecuencia de ~70 ms y sin repetirse mientras el cursor sigue sobre el mismo elemento).
     - *Click* suave en botones, enlaces y tarjetas.
     - *Whoosh* corto en transiciones de sección y al abrir/cerrar elementos (`<details>`, menú lateral, cambio de tema, flip avatar ↔ QR).
     - *Pop* de confirmación en acciones clave (copiar contacto/carta, compartir, abrir WhatsApp o correo).
   - El `AudioContext` se crea de forma perezosa en el **primer gesto del usuario** (respetando políticas de autoplay).
   - Debe existir siempre un **botón visible** para encender/apagar los sonidos (`#sound-toggle-btn`), guardando la preferencia en `localStorage` (`sgj-ui-sounds`).
   - **Respetar `prefers-reduced-motion: reduce`**: cuando está activo y el usuario no ha guardado una preferencia manual, los sonidos arrancan **apagados por defecto**.
   - **Hover sutil solo con puntero fino (`pointer: fine`)**: desactivado en dispositivos táctiles.

4. **Flujo de trabajo local — Sin push ni deploy automático**
   - Trabajar siempre en local y **no ejecutar `git commit`, `git push` ni deploy** hasta que Sergio haya revisado y aprobado los cambios explícitamente.
