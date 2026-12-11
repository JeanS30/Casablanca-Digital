# 🍷 Casablanca Digital

**Plataforma de turismo del Valle de Casablanca** · Proyecto Integrado (TIHV43) · INACAP Valparaíso · 2026

Sitio web responsivo (mobile-first) que convierte el celular del visitante en una guía turística: vitrina de atractivos, rutas autoguiadas con audioguías, mapa interactivo, logros simbólicos y una encuesta voluntaria para la Oficina de Turismo de la Ilustre Municipalidad de Casablanca. El turista **no necesita crear cuenta**.

---

## Contexto

El Valle de Casablanca es un referente del enoturismo, pero el flujo de visitantes se concentra en las viñas privadas y deja fuera el casco histórico y las localidades rurales. Casablanca Digital busca visibilizar ese patrimonio y entregar a la Municipalidad datos anónimos para decidir mejor.

## Funcionalidades

| Historia | Descripción | Responsable |
|---|---|---|
| US-01 Vitrina | Atractivos, rutas y mapa sin registro; carga menor a 3 s en 4G; responsive desde 360 px | Gabriel |
| US-02 Mapa | Mapa interactivo con Leaflet y OpenStreetMap | Andrés |
| US-03 Rutas QR | Rutas autoguiadas con acceso por código QR | Andrés |
| US-04 Encuesta voluntaria | Cuatro campos: nacionalidad, rango etario, género y motivación | Gabriel |
| US-05 Avatar | Selector de 15 avatares, guardado en el dispositivo, sin login | Gabriel |
| US-06 Logros | Insignias y progreso por ruta | Jean |

El progreso, los logros y el avatar se guardan en `localStorage`.

---

## Rutas de la aplicación

| URL | Pantalla |
|---|---|
| `/` | Bienvenida |
| `/rutas` | Vitrina (atractivos, rutas autoguiadas y datos curiosos) |
| `/ruta/:rutaId` | Ruta autoguiada |
| `/hito/:rutaId/:hitoId` | Página de hito (imagen, texto y audioguía) |
| `/mapa` | Mapa interactivo |
| `/mis-logros` | Logros, avatar y progreso |
| `/perfilamiento` | Encuesta voluntaria |

---

## Stack

- **Frontend:** React 19, Vite, React Router, Leaflet y React-Leaflet. Estilos en línea (objetos de estilo) más `index.css` y `App.css`.
- **Datos:** Firebase SDK y Cloud Firestore.
- **Calidad:** oxlint (`npm run lint`).
- **Metodología:** Scrum, con sprints de dos semanas.

---

## Instalación y uso

Requisitos: Node.js 18 o superior y npm.

```bash
git clone https://github.com/JeanS30/Casablanca-Digital.git
cd Casablanca-Digital
npm install
```

Cree un archivo `.env.local` en la raíz con las credenciales de Firebase (pídaselas a Jean; **no lo suba al repositorio**):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

| Comando | Uso |
|---|---|
| `npm run dev` | Desarrollo en `http://localhost:5173` |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build en `http://localhost:4173` |
| `npm run lint` | Revisión con oxlint |

> **Para medir rendimiento use siempre `build` + `preview`.** El modo `dev` sirve los módulos sin empaquetar y entrega cifras muy superiores a las reales.

---

## Estructura del proyecto

```
├── index.html
├── public/
│   ├── audio/          Audioguías (.mp3)
│   ├── avatares/       15 avatares en WebP (320 px)
│   ├── imagenes/       Fotos de atractivos e hitos
│   ├── favicon.svg
│   ├── hero.jpg
│   └── logo.png
└── src/
    ├── App.jsx         Rutas con carga diferida (React.lazy + Suspense)
    ├── index.css       Foco visible, enlace de salto, .sr-only, reduced-motion
    ├── App.css
    ├── components/     Navbar.jsx, MapaInteractivo.jsx
    ├── hooks/          useLogros.js
    ├── pages/          Bienvenida, Vitrina, RutaAutoguiada, PaginaHito,
    │                   Mapa, MisLogros, Perfilamiento
    └── services/       firebase.js, avatar.js
```

---

## Frontend, experiencia de usuario y accesibilidad (Gabriel Villaseca)

### Rendimiento (meta US-01: menos de 3 s en 4G)

| Elemento | Antes | Después |
|---|---|---|
| Avatares (15 imágenes) | ~30 MB (PNG) | ~0,34 MB (WebP de 320 px) |
| `public/` completo | ~40 MB | 4,06 MB |
| JavaScript principal | ~947 kB en un bloque | 254,4 kB, más un bloque por vista |

- Cada página se carga bajo demanda (`React.lazy`). Mapa, Vitrina, Mis Logros, Encuesta, Hito, Bienvenida y Firebase quedan en bloques separados.
- Imágenes fuera de la primera pantalla con `loading="lazy"` y `decoding="async"`.

Medición en Chrome (incógnito, `build` + `preview`, perfil Fast 4G, "Disable cache", Firestore sin datos):

| Ruta | Transferido | DOMContentLoaded / Load | Finish |
|---|---|---|---|
| `/` | 391 kB | 498 ms / 498 ms | 1,22 s |
| `/perfilamiento` | 324 kB | 522 ms / 522 ms | 1,16 s |
| `/mis-logros` | 555 kB | sin registrar | sin registrar |

La medición debe repetirse con Firestore con datos reales.

### Accesibilidad (meta WCAG 2.2 AA)

- `index.html` con `lang="es"`, descripción, `theme-color` y favicon SVG; el zoom del navegador no está bloqueado.
- Enlace «Saltar al contenido principal» como primer elemento; un único `<main id="contenido" tabIndex="-1">` por página.
- Un solo `<h1>` por ruta y sin saltos de nivel (el mapa lleva un `<h1>` visible solo para lectores de pantalla).
- Imágenes informativas con `alt` descriptivo; decorativas con `alt=""`; emojis decorativos con `aria-hidden`.
- Foco visible con anillo dorado de 3 px (`:focus-visible`); todo `:hover` tiene su equivalente en foco.
- Contraste revisado con la fórmula WCAG (mínimo 4,5:1 en texto normal y 3:1 en texto grande y componentes). Textos de 0,75 rem como mínimo.
- Objetivos táctiles de al menos 44 × 44 px, incluidos los pines del mapa; la tarjeta del mapa se cierra con Escape.
- Bloques con texto usan `minHeight`, no alturas fijas. Se respeta `prefers-reduced-motion`.
- Reflow comprobado a 320 px y con zoom del navegador de 200 % y 400 %, sin desplazamiento horizontal en las vistas revisadas.
- `npx oxlint`: 0 avisos y 0 errores en 15 archivos. Lighthouse, categoría Accesibilidad: 100.

### Paleta (colores usados en el código)

| Uso | Color |
|---|---|
| Fondo principal | `#0F0F0F` |
| Tarjetas | `#252525` |
| Burdeos (botones, identidad) | `#7A1C24` |
| Dorado (acentos, botones) | `#D4A017` |
| Anillo de foco | `#F5C542` |
| Texto principal | `#FFFFFF` |
| Texto secundario | `#D1D5DB` y `#9CA3AF` |

No usar `#4B5563` sobre fondo oscuro (2,5:1); solo sobre fondo claro. No usar dorado sobre burdeos en texto pequeño (4,4:1).

### Pendiente de verificar

- Prueba con lector de pantalla (NVDA o TalkBack) y con teclado en todo el flujo.
- Prueba de usabilidad con 5 a 8 personas (meta: SUS de 70 o más). Es una meta, aún no un resultado.
- Lighthouse y medición de red con Firestore con datos reales, y tiempo de carga de `/mis-logros`.

---

## Datos y privacidad

- **Minimización de datos:** la encuesta captura solo nacionalidad, rango etario, género y motivación. No se guardan nombres, RUT ni correos.
- **Sin cuentas:** el turista no inicia sesión; el avatar y los logros viven solo en su dispositivo.
- **Almacenamiento de la encuesta:** el frontend escribe en la colección `encuestas` de Cloud Firestore.
- **Reglas de Firestore (objetivo de diseño):** lectura pública de atractivos, rutas, hitos y logros; las respuestas de la encuesta no se pueden leer desde el cliente. Las reglas vigentes las administra Jean.

> **Por alinear con el equipo:** el diseño original contempla además guardar la encuesta en Cloud SQL mediante la función `guardarEncuestaSQL`. El frontend actual **no** invoca esa función. Debe decidirse si se implementa o se retira de esta documentación. Del mismo modo, el informe de la Unidad 2 nombra `registrosTuristas` a la colección que el código llama `encuestas`, y la Vitrina lee una colección `atractivos` que aún no figura en el modelo de datos.

---

## Arquitectura

Se sigue el modelo 4+1 de Kruchten (documentado en los informes de la Unidad 2). Capas: frontend React, Firebase (Firestore y Hosting) y lógica de servidor en funciones.

---

## Flujo de trabajo con Git

1. `git pull` antes de empezar.
2. Trabajar en una rama propia (por ejemplo `frontend-gabriel`); no subir directamente a `main`.
3. Antes de abrir el Pull Request: `npm run build`, `npm run preview` y `npm run lint` sin errores.
4. Pull Request hacia `main`, revisado por otro integrante. Ante conflictos, conservar la lógica ajena y aplicar encima los cambios propios.
5. No subir `.env.local`, `node_modules` ni `dist`.

---

## Equipo

| Integrante | Área |
|---|---|
| Gabriel Villaseca | Frontend, vitrina, experiencia de usuario y accesibilidad |
| Andrés Aplablaza | Geolocalización, rutas QR y contenido |
| Jean Sobarzo | Backend, seguridad, Firebase, gamificación y documentación técnica |

**Docente:** Jocelyn Oriana González Cortés
**Asignatura:** Proyecto Integrado, Analista Programador
**Institución:** INACAP Valparaíso, 2026
