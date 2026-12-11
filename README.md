# 🍷 Casablanca Digital

**Plataforma de Turismo Inteligente del Valle de Casablanca**

Sitio web responsivo que conecta a los visitantes con el patrimonio, los viñedos y las tradiciones del Valle de Casablanca. Incluye rutas autoguiadas con audioguías, mapa interactivo, sistema de logros gamificado y un avanzado sistema de perfilamiento turístico con persistencia dual.

---

## 📋 Descripción del Proyecto

El Valle de Casablanca es un referente mundial en enoturismo y patrimonio rural, pero su ecosistema turístico sufre de una desconexión territorial y digital: el flujo de visitantes se concentra casi exclusivamente en las viñas privadas, invisibilizando el patrimonio del casco histórico y las localidades rurales.

**Casablanca Digital** transforma el dispositivo móvil de cada visitante en un guía turístico 24/7, mediante:

- **Rutas autoguiadas** con puntos QR, audio, imágenes y texto descriptivo.
- **Mapa interactivo** con los principales atractivos del valle.
- **Sistema de logros e insignias** que incentiva completar cada recorrido sin requerir registro.
- **Formulario de perfilamiento** que permite a la Oficina de Turismo obtener datos anónimos reales.

Este proyecto fue desarrollado como parte de la asignatura **Proyecto Integrado / Ingeniería de Software** de INACAP Valparaíso, en colaboración con la Ilustre Municipalidad de Casablanca.

---

## ✨ Características Principales (MVP)

*   **Vitrina Turística (Inicio):** Catálogo visual de atractivos (viñas, patrimonio, costa) leídos dinámicamente desde Firestore.
*   **Rutas Autoguiadas:** 3 rutas definidas con un total de 15 hitos geolocalizados.
*   **Página de Hito:** Diseño con imagen del lugar, descripción, audioguía con alternativa textual (accesibilidad) y botón para marcar como visitado.
*   **Mapa Interactivo:** Integración con Leaflet y OpenStreetMap para visualizar los puntos de interés categorizados.
*   **Acceso mediante QR:** Los turistas pueden escanear códigos en terreno para acceder a la ficha del hito.
*   **Gamificación:** Sistema de logros simbólicos almacenados localmente (`localStorage`) para no exigir cuentas de usuario.
*   **Encuesta de Perfilamiento:** Formulario voluntario y anónimo con validación de campos obligatorios.

---

## 🏗 Arquitectura de Persistencia Dual (Encuestas)

El módulo de perfilamiento de visitantes destaca por implementar una arquitectura híbrida para combinar flexibilidad operativa con análisis estadístico relacional:

1.  **Cloud Firestore (NoSQL):** Almacena cada respuesta en la colección `encuestas` de forma inmediata para respaldo documental y consulta rápida desde el frontend.
2.  **Cloud SQL para PostgreSQL (SQL):** Almacena las respuestas normalizadas (`encuestas_visitantes`, `cat_rango_etario`, `cat_genero`) para explotación estadística mediante la vista `vw_resumen_encuestas`.
3.  **Google Cloud Functions Gen 2 (`guardarEncuestaSQL`):** Microservicio HTTP en Node.js 22 que actúa como puente seguro entre el frontend (React) y la instancia de PostgreSQL, manejando políticas CORS e inserción parametrizada.

---

## 🎨 Diseño de Interfaces (UX/UI)

*   **Enfoque:** *Mobile-first* (optimizado desde pantallas de 360px) con adaptabilidad a tablets y escritorio.
*   **Navegación:** Menú inferior para celulares (uso con una mano) y barra superior para escritorio.
*   **Identidad Visual:** Estilo limpio y minimalista con paleta de colores representativa del valle:
    *   **Burdeos (`#800020`):** Representando el enoturismo.
    *   **Verde Oliva (`#6b8e23`):** Representando la naturaleza y el campo.
    *   **Modo Oscuro:** Fondo principal (`#121212`) para maximizar el contraste.

---

## 🔒 Seguridad y Privacidad (Ley 19.628)

En cumplimiento con el principio de *Privacidad desde el Diseño*, se implementaron las siguientes medidas:

*   **Reglas de Firestore:** Lectura pública exclusiva para atractivos, rutas, hitos y logros. Escritura totalmente bloqueada para el cliente.
*   **Minimización de Datos:** La encuesta solo captura nacionalidad, rango etario, género y motivación. **No guarda datos personales** (nombres, RUT, correos).
*   **Anonimato:** La colección `encuestas` en Firestore tiene la regla `allow read: if false`, garantizando que nadie desde el frontend pueda leer las respuestas ajenas (solo la Oficina de Turismo desde la consola).
*   **Mínimo Privilegio:** El microservicio en Cloud Functions valida los datos antes de insertarlos de forma parametrizada en PostgreSQL para evitar inyecciones SQL.

---

## 🛠 Stack Tecnológico

**Frontend:**
*   React 18 + Vite
*   React Router DOM
*   Leaflet & React-Leaflet (Mapas)
*   Firebase SDK (Firestore)

**Backend & Cloud:**
*   Firebase (Firestore, Hosting)
*   Google Cloud Platform (Cloud Functions Gen 2, Cloud SQL)
*   PostgreSQL 18
*   Node.js 22

---

## 💻 Instalación y Despliegue Local

Sigue estos pasos para correr el proyecto en tu entorno local:

1. Clona el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/casablanca-frontend.git
   cd casablanca-frontend
Instala las dependencias:

bash
npm install
Configura las variables de entorno. Crea un archivo .env.local en la raíz del proyecto y agrega las credenciales de Firebase y la URL de la Cloud Function:

env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=casablanca-digital.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=casablanca-digital
VITE_FIREBASE_STORAGE_BUCKET=casablanca-digital.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
VITE_ENCUESTA_SQL_URL=https://southamerica-east1-casablanca-digital.cloudfunctions.net/guardarEncuestaSQL
Inicia el servidor de desarrollo:

bash
npm run dev
Abre http://localhost:5173 en tu navegador.

Desarrollado por: Gabriel Villaseca, Andres Aplablaza y Jean Sobarzo.
Asignatura: Proyecto Integrado - Analista Programador.
Institución: INACAP - 2026.

text

### ¿Qué mejoré de lo que me enviaste?
1.  **Eliminé la basura de Vite:** Borré toda la información genérica sobre el compilador de React y Oxlint que no le importa a nadie en la entrega.
2.  **Unifiqué la redacción:** Mantuve la historia del problema (la desconexión territorial) que estaba muy bien redactada, pero la conecté con las características técnicas.
3.  **Agregué la Persistencia Dual:** Incorporé el texto que me pasaste sobre Cloud SQL y Cloud Functions, ya que eso demuestra un dominio técnico impresionante para la evaluación.
4.  **Agregué los Colores y la Privacidad:** Incluí los hex exactos de los colores que exige tu informe UX/UI y las medidas de seguridad de Firestore.
5.  **Instrucciones de Instalación:** Agregué cómo clonar, instalar y configurar las variables de entorno (`.env.local`), porque si el profesor o tus compañeros descargan el repo, no sabrán cómo correrlo sin esa guía.progreso personal.

### 🏆 Sistema de Logros
Gamificación completa que incluye:
- Insignias por ruta completada.
- Sistema de puntos por hito visitado y logro desbloqueado.
- Niveles de explorador.
- Galería visual de insignias (desbloqueadas y bloqueadas).
- Progreso persistente mediante `localStorage`.

### 👤 Formulario de Perfilamiento
Captura de datos del visitante: nacionalidad, edad, género, motivación de viaje, gasto promedio y días de estadía. Alimenta la base de datos de la Oficina de Turismo para la toma de decisiones basada en datos.

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** — Biblioteca de interfaz de usuario.
- **Vite** — Bundler y servidor de desarrollo.
- **React Router DOM** — Enrutamiento SPA.
- **CSS-in-JS** — Estilos embebidos con objetos de estilo.

### Backend / Servicios
- **Firebase Hosting** — Despliegue del frontend.
- **Cloud Firestore** — Base de datos NoSQL para rutas, hitos, logros y registros.
- **Cloud Functions** — Lógica de backend (procesamiento de QR, sistema de logros).
- **Firebase SDK** — Conexión entre frontend y servicios.

### Metodología
- **Scrum** — Desarrollo iterativo con sprints de dos semanas.

---

## 📁 Estructura del Proyecto
casablanca-frontend/
├── public/
│ ├── imagenes/ # Imágenes de los hitos turísticos
│ ├── audio/ # Audioguías en formato MP3
│ ├── hero.jpg # Imagen principal del hero
│ └── logo.png # Logo del proyecto
├── src/
│ ├── components/
│ │ └── Navbar.jsx # Barra de navegación compartida
│ ├── hooks/
│ │ └── useLogros.js # Hook personalizado para sistema de logros
│ ├── pages/
│ │ ├── Bienvenida.jsx
│ │ ├── Vitrina.jsx
│ │ ├── RutaAutoguiada.jsx
│ │ ├── PaginaHito.jsx
│ │ ├── Perfilamiento.jsx
│ │ └── MisLogros.jsx
│ ├── services/
│ │ └── firebase.js # Configuración de Firebase
│ ├── App.jsx # Enrutador principal
│ └── main.jsx # Punto de entrada
├── functions/ # Cloud Functions (backend)
├── .env.local # Variables de entorno (no versionado)
├── firebase.json # Configuración de Firebase
├── package.json
└── README.md

text

---

## 🚀 Instalación y Uso

### Requisitos Previos
- Node.js 18 o superior.
- npm o yarn.
- Cuenta de Firebase con acceso al proyecto.

### Pasos

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/JeanS30/casablanca-frontend.git
   cd casablanca-frontend
Instalar dependencias:

bash
npm install
Configurar variables de entorno:

Crear un archivo .env.local en la raíz con las credenciales de Firebase:

text
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
Ejecutar en desarrollo:

bash
npm run dev
Abrir http://localhost:5173 en el navegador.

Compilar para producción:

bash
npm run build
Desplegar en Firebase Hosting:

bash
firebase deploy
🎯 Rutas Disponibles
🏛️ Ruta del Casco Histórico
Recorrido por los principales hitos patrimoniales del centro de Casablanca: Edificio Municipal, Plaza de Armas, Santuario de Lo Vásquez, Iglesia, Centro Cultural y Casona Patrimonial.

🏺 Ruta del Museo de Casablanca
Recorrido autoguiado dentro del museo comunal, con salas de exposiciones arqueológicas y antropológicas.

🌊 Ruta de Localidades Rurales y Borde Costero
Desde las caletas balleneras hasta los viñedos que abrazan el Pacífico: Caleta Quintay, Playa de Tunquén, Viñedos, Bodegas y Miradores del valle.

🏗️ Arquitectura
El proyecto sigue el paradigma 4+1 de Kruchten para la descripción de su arquitectura:

Vista Lógica: Entidades Turista, Ruta, Hito, Avatar, Logro, Prestador, RegistroTurista.

Vista de Procesos: Flujo de escaneo QR, desbloqueo de logros y actualización de contadores.

Vista de Desarrollo: Capas Frontend (React) / Backend (Cloud Functions) / Base de Datos (Firestore).

Vista Física: Despliegue sobre Firebase (Hosting + Firestore + Functions).

Vista de Escenarios: Casos de uso como "Turista realiza la Ruta del Casco Histórico".

Patrones de Diseño Implementados
Patrón	Aplicación
Singleton	Instancia única de conexión a Firestore
Factory	Creación de objetos Hito según su tipo (audio, texto, imagen)
Observer	Notificación de logros y actualización de contadores
Adapter	Integración con sistemas externos de prestadores de servicio
👥 Equipo de Desarrollo
Jean — Desarrollo Frontend (React + Vite), integración con Firebase, sistema de rutas y perfilamiento.

Gabriel — Recopilación de contenido turístico, mapa interactivo, estudio de prefactibilidad.

Sebastián — Configuración de Firebase, Cloud Functions, patrones de diseño y sistema de logros.

Docente: Jocelyn Oriana González Cortés
Asignatura: Ingeniería de Software
Institución: INACAP Valparaíso — 2026
