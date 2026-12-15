# 🍷 Casablanca Digital

**Plataforma de turismo del Valle de Casablanca** · Proyecto Integrado (TIHV43) · INACAP Valparaíso · 2026

🌐 **Aplicación desplegada:** https://casablanca-digital.web.app

Sitio web responsivo (*mobile-first*) que convierte el celular del visitante en una guía turística: vitrina de atractivos, rutas autoguiadas con audioguías, mapa interactivo con trazado de rutas, logros simbólicos, postales digitales descargables y una encuesta voluntaria para la Oficina de Turismo de la Ilustre Municipalidad de Casablanca. El turista no necesita crear cuenta.

---

## 📋 Contexto

El Valle de Casablanca es un referente del enoturismo, pero el flujo de visitantes se concentra en las viñas privadas y deja fuera el casco histórico y las localidades rurales. **Casablanca Digital** busca visibilizar ese patrimonio, facilitar recorridos autoguiados sin depender de guías presenciales y entregar a la Municipalidad datos anónimos para apoyar la toma de decisiones.

---

## ✨ Funcionalidades (MVP)

| Historia | Descripción | Responsable |
| --- | --- | --- |
| **US-01 Vitrina** | Atractivos, rutas y datos curiosos sin registro; carga menor a 3 s en 4G; responsivo desde 360 px | Gabriel |
| **US-02 Mapa** | Mapa interactivo con Leaflet, OpenStreetMap, vista Satélite, buscador, filtros, GPS y trazado de rutas (OSRM + Google Maps) sobre 11 puntos físicos clave (agrupando las salas del MAACas en su acceso principal) | Andrés / Jean |
| **US-03 Rutas QR** | 3 rutas autoguiadas y 15 hitos con validación presencial por cámara QR (`html5-qrcode`), Modo Demostración en escritorio, audioguía por voz (`es-CL`), duración/modalidad por ruta y modal de felicitación al completar el 100% | Andrés / Jean |
| **US-04 Encuesta voluntaria** | 4 campos anónimos (nacionalidad, rango etario, género y motivación) con sanitización en tiempo real (solo letras) y persistencia híbrida Firestore + PostgreSQL | Gabriel / Jean |
| **US-05 Avatar** | Selector de 15 avatares en WebP guardados en el dispositivo sin inicio de sesión | Gabriel |
| **US-06 Logros** | Insignias simbólicas, progreso por ruta, niveles y postales digitales descargables | Jean |

> El progreso, los logros y el avatar se almacenan localmente en el dispositivo (`localStorage`).

---

## 🗺️ Rutas y Hitos (MVP)

El proyecto cuenta con **3 rutas autoguiadas y 15 hitos (5 por ruta)**:

* **Ruta del Casco Histórico (`casco-historico`)** · *45 min aprox. · Apto para caminar:*
  Centro Cultural, Compañía de Bomberos, Municipalidad de Casablanca, Parroquia Santa Bárbara y Plaza de Armas.
* **Ruta de Localidades Rurales y Borde Costero (`localidades-rurales`)** · *3 a 4 horas aprox. · Requiere vehículo:*
  Caleta de Pescadores de Quintay, Ex Ballenera de Quintay, Playa Grande de Quintay, Santuario Lo Vásquez y Viña Casas del Bosque.
* **Ruta del Museo de Casablanca (`museo-casablanca`)** · *45 min aprox. · Apto para caminar:*
  5 estaciones interiores del Museo Arqueológico y Antropológico de Casablanca (`maacas-hito-1` a `maacas-hito-5`), desde *Acceso MAACas y Paleontología* hasta *Memoria Local y Biogeografía*.

---

## 🎮 Gamificación y Postales Digitales

* **Insignias:** 3 insignias simbólicas (una por cada ruta completada), con modal de felicitación inmediato al desbloquear el 5.º hito de una ruta.
* **Postales Digitales:** Al completar cada ruta se desbloquea una postal ilustrada descargable. Al completar los 15 hitos se desbloquea la **Postal Maestra del Valle de Casablanca**.
* **Niveles:** Nivel máximo 4 (nivel 1 base + 3 rutas completadas).

---

## 🧭 Rutas de la aplicación

| URL | Pantalla |
| --- | --- |
| `/` | Bienvenida |
| `/rutas` | Vitrina (atractivos, rutas autoguiadas y datos curiosos) |
| `/ruta/:rutaId` | Ruta autoguiada (introducción con audio, duración/modalidad y lista de 5 hitos) |
| `/hito/:rutaId/:hitoId` | Ficha de hito (validación QR / Modo Demostración, foto, reseña histórica, audioguía, referencias de viaje, modal de ruta completada y otros hitos) |
| `/mapa` | Mapa interactivo (11 puntos físicos, buscador, filtros, GPS, trazado OSRM, vista Satélite y acceso a Google Maps) |
| `/mis-logros` | Logros, avatar, progreso por ruta y postales descargables |
| `/perfilamiento` | Encuesta voluntaria y anónima |

---

## 🛠️ Stack Tecnológico

* **Frontend:** React 19, Vite, React Router, Leaflet, React-Leaflet, `html5-qrcode`, Web Speech API (`es-CL`).
* **Mapas y Ruteo:** OpenStreetMap, Esri World Imagery (satélite), OSRM (cálculo de rutas en auto y caminando) y enlaces directos a Google Maps.
* **Datos NoSQL:** Firebase SDK y Cloud Firestore (`atractivos`, `rutas`, `hitos`, `logros`, `encuestas`).
* **Datos SQL:** PostgreSQL 18 en Google Cloud SQL (base de datos `casablanca_encuestas`, normalizada en 3FN: `cat_genero`, `cat_rango_etario`, `encuestas_visitantes`).
* **Backend sin servidor:** Google Cloud Functions / Cloud Run (Node.js 22) para `guardarEncuestaSQL`.
* **Calidad y Seguridad:** `oxlint` (`npm run lint`), Lighthouse (Accesibilidad 100), WCAG 2.2 AA, OWASP Top 10 y `firestore.rules` con denegación por defecto.
* **Metodología:** Scrum (sprints de dos semanas) apoyado con tablero Kanban.

---

## ⚙️ Instalación y uso

**Requisitos:** Node.js 18 o superior y npm.

```bash
git clone [https://github.com/JeanS30/Casablanca-Digital.git](https://github.com/JeanS30/Casablanca-Digital.git)
cd Casablanca-Digital
npm install
Crea un archivo .env.local en la raíz con las credenciales de Firebase y la URL de la función SQL (no subir este archivo al repositorio):

env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_ENCUESTA_SQL_URL=[https://us-central1-casablanca-digital.cloudfunctions.net/guardarEncuestaSQL](https://us-central1-casablanca-digital.cloudfunctions.net/guardarEncuestaSQL)
Comando	Uso
npm run dev	Desarrollo local en http://localhost:5173
npm run build	Build de producción en dist/
npm run preview	Sirve el build en http://localhost:4173
npm run lint	Revisión estática con oxlint
firebase deploy --only firestore:rules,hosting	Publica reglas de seguridad y frontend en Firebase Hosting
Para medir rendimiento utiliza siempre npm run build + npm run preview. El modo dev sirve los módulos sin empaquetar y entrega cifras mayores a las reales.

📁 Estructura del proyecto
text
├── index.html                  lang="es" translate="no" + meta notranslate
├── firestore.rules             Reglas de seguridad con denegación por defecto y regex
├── public/
│   ├── audio/                  Audioguías (.mp3)
│   ├── avatares/               15 avatares en WebP (320 px)
│   ├── imagenes/
│   │   ├── postales/           Postales digitales (general, casco, rural, museo)
│   │   └── Rutas Autoguiadas/  Fotografías organizadas por ruta e hito
│   ├── favicon.svg
│   ├── hero.jpg
│   └── logo.png
└── src/
    ├── App.jsx                 Rutas con carga diferida (React.lazy + Suspense)
    ├── index.css               Foco visible, enlace de salto, .sr-only, reduced-motion
    ├── App.css
    ├── components/             Navbar.jsx, MapaInteractivo.jsx
    ├── hooks/                  useLogros.js
    ├── pages/                  Bienvenida, Vitrina, RutaAutoguiada, PaginaHito,
    │                           Mapa, MisLogros, Perfilamiento
    └── services/               firebase.js, avatar.js
Directorio backend serverless:

text
casablanca-sql-fn/
├── index.js                    Cloud Function guardarEncuestaSQL
├── package.json
└── node_modules/
🎨 Frontend, Experiencia de Usuario y Accesibilidad (Gabriel Villaseca)
Rendimiento (meta US-01: menos de 3 s en 4G)

Elemento	Antes	Después
Avatares (15 imágenes)	~30 MB (PNG)	~0,34 MB (WebP de 320 px)
public/ completo	~40 MB	4,06 MB
JavaScript principal	~947 kB en un bloque	254,4 kB + bloques por vista (React.lazy)
Carga diferida (React.lazy) por vista e imágenes fuera de la primera pantalla con loading="lazy" y decoding="async".

Medición en Chrome (incógnito, build + preview, perfil Fast 4G, Disable cache):

Ruta	Transferido	DOMContentLoaded / Load	Finish
/	391 kB	498 ms / 498 ms	1,22 s
/perfilamiento	324 kB	522 ms / 522 ms	1,16 s
/mis-logros	555 kB	Pendiente	Pendiente
Accesibilidad (meta WCAG 2.2 AA)

index.html configurado con lang="es" translate="no", <meta name="google" content="notranslate" />, título oficial Casablanca Digital y favicon SVG sin bloquear zoom.

Enlace «Saltar al contenido principal», un único <main> y jerarquía limpia de encabezados (<h1>) por vista.

Imágenes con alt descriptivo, emojis decorativos con aria-hidden="true", foco visible dorado (:focus-visible) y respeto a prefers-reduced-motion.

Contraste verificado según WCAG (mínimo 4,5:1 en texto normal y 3:1 en componentes) y objetivos táctiles de al menos 44 × 44 px.

npx oxlint: 0 avisos y 0 errores. Lighthouse Accesibilidad: 100.

Paleta de colores

Uso	Color
Fondo principal	#0F0F0F
Tarjetas	#18181B / #252525
Burdeos (botones, identidad)	#7A1C24 / #6B1D28
Dorado (acentos, botones)	#D4A017 / #F5B942
Verde oliva (etiquetas, rutas)	#6B8E23 / #7BA637
Texto principal	#FFFFFF
Texto secundario	#D1D5DB y #9CA3AF
⚠️ No usar #4B5563 sobre fondo oscuro (2,5:1) ni dorado sobre burdeos en texto pequeño (4,4:1).

Pendiente de verificar (post-MVP)

Prueba completa con lector de pantalla (NVDA / TalkBack) y navegación solo con teclado.

Prueba de usabilidad con 5 a 8 usuarios reales (meta SUS ≥ 70).

Medición de red y Lighthouse con datos productivos en /mis-logros.

🔐 Datos, Seguridad y Privacidad
Marco normativo: Alineado con Ley N.º 19.628, principios de minimización y finalidad de la Ley N.º 21.719 (vigencia postergada por Ley N.º 21.855) y protocolos de la Ley N.º 21.663.

Minimización de datos: La encuesta captura únicamente nacionalidad, rango etario, género y motivación (opcional). No se solicitan nombres, RUT ni correos.

Validación estricta (OWASP A03): Los campos de texto de la encuesta bloquean números y símbolos especiales en tiempo real en el frontend y se validan con expresiones regulares en firestore.rules, además de usar consultas SQL parametrizadas en PostgreSQL.

Almacenamiento híbrido:

Cloud Firestore (NoSQL): Lectura pública de atractivos, rutas, hitos y logros; permiso create-only en encuestas (sin lectura, edición ni borrado desde el cliente).

PostgreSQL en Cloud SQL (3FN): Inserción vía guardarEncuestaSQL en encuestas_visitantes con integridad referencial hacia cat_genero y cat_rango_etario.

🏗️ Arquitectura
Se sigue el modelo 4+1 de Kruchten:

Frontend: React + Vite (SPA responsiva con carga diferida alojada en Firebase Hosting).

Backend Serverless: Google Cloud Functions / Cloud Run (guardarEncuestaSQL).

Persistencia NoSQL: Firebase Cloud Firestore (southamerica-east1 / southamerica-west1).

Persistencia Relacional: PostgreSQL 18 en Google Cloud SQL (casablanca_encuestas).

🌿 Flujo de trabajo con Git
Ejecutar git pull antes de comenzar.

Trabajar en una rama propia (por ejemplo frontend-gabriel); no subir cambios directamente a main.

Antes de abrir el Pull Request, verificar npm run build, npm run preview y npm run lint sin errores.

Abrir Pull Request hacia main para revisión cruzada.

No versionar .env.local, node_modules/ ni dist/.

👥 Equipo
Integrante	Área
Gabriel Villaseca	Frontend, vitrina, experiencia de usuario y accesibilidad
Andrés Aplablaza	Geolocalización, rutas QR, aseguramiento de calidad (QA) y contenido
Jean Sobarzo	Backend, seguridad, Firebase, PostgreSQL, mapa interactivo, gamificación y documentación técnica
Docente: Jocelyn Oriana González Cortés

Asignatura: Proyecto Integrado — Analista Programador

Institución: INACAP Valparaíso, 2026
