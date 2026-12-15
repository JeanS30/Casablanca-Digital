// src/pages/Vitrina.jsx
import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

// Rutas reales de imágenes de ATRACTIVOS (dentro de /public/imagenes/Rutas Autoguiadas/)
const IMAGENES_ATRACTIVO = {
  'caleta-quintay': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-caleta-quintay.jpg',
  'caleta-de-pescadores-de-quintay': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-caleta-quintay.jpg',
  'museo-maacas': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-museo-maacas.jpg',
  'museo-arqueologico-y-antropologico-maacas': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-museo-maacas.jpg',
  'vina-casas-del-bosque': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-vina-casas.jpg'
};

// Rutas reales de imágenes de RUTAS AUTOGUIADAS
const IMAGENES_RUTA = {
  'casco-historico': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/casco-historico.jpg',
  'localidades-rurales': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/rurales-costero.jpg',
  'museo-casablanca': '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/museo-casablanca.jpg'
};

// Filtros del Hero y palabras clave para empatar con el campo `categoria` de Firestore
const FILTROS_CATEGORIA = [
  { id: 'todos', label: 'Todos', icon: '✨', keywords: [] },
  { id: 'costa', label: 'Borde Costero', icon: '🌊', keywords: ['costa', 'costero', 'playa', 'caleta'] },
  { id: 'enoturismo', label: 'Enoturismo', icon: '🍷', keywords: ['vina', 'enoturismo', 'bodega', 'vino'] },
  { id: 'patrimonio', label: 'Patrimonio', icon: '🏛️', keywords: ['patrimonio', 'museo', 'historico', 'cultura'] }
];

// Contenido de la sección "¿Sabías que...?"
const DATOS_CURIOSOS = [
  {
    icon: '🏛️',
    titulo: 'Un nombre literal',
    texto: "El nombre 'Casablanca' proviene de una gran hacienda colonial identificada por una inmensa casa de adobe pintada de blanco inmaculado."
  },
  {
    icon: '🍷',
    titulo: 'Rey del Blanco',
    texto: 'Uno de los valles más premiados de Chile. Si has tomado un Sauvignon Blanc o Chardonnay de alta gama, probablemente sus uvas nacieron aquí.'
  },
  {
    icon: '🌊',
    titulo: 'Microclima único',
    texto: "Su posición geográfica lo convierte en un 'embudo' natural para los vientos costeros, permitiendo una maduración lenta y perfecta de la uva."
  }
];

const normalizeText = (text = '') =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const getSafeImageUrl = (path) => {
  if (!path || typeof path !== 'string') return '/hero.jpg';
  return encodeURI(path.trim());
};

const obtenerImagenAtractivo = (atractivo) => {
  if (IMAGENES_ATRACTIVO[atractivo.id]) {
    return IMAGENES_ATRACTIVO[atractivo.id];
  }

  const nombre = normalizeText(atractivo.nombre);
  if (nombre.includes('quintay')) {
    return '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/caleta-quintay.jpg';
  }
  if (nombre.includes('museo') || nombre.includes('maacas')) {
    return '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-museo-maacas.jpg';
  }
  if (nombre.includes('casas del bosque') || nombre.includes('vina')) {
    return '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/vinedos-casablanca.jpg';
  }

  return atractivo.imagenUrl || atractivo.imagen || '/hero.jpg';
};

const obtenerImagenRuta = (ruta) => {
  if (IMAGENES_RUTA[ruta.id]) {
    return IMAGENES_RUTA[ruta.id];
  }

  const nombre = normalizeText(ruta.nombre);
  if (nombre.includes('casco')) {
    return '/imagenes/Rutas Autoguiadas/ruta-casco-historico/casco-historico.jpg';
  }
  if (nombre.includes('rurales') || nombre.includes('costero')) {
    return '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/rurales-costero.jpg';
  }
  if (nombre.includes('museo')) {
    return '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/museo-casablanca.jpg';
  }

  return ruta.imagenRuta || ruta.imagenUrl || '/hero.jpg';
};

const Vitrina = () => {
  const [atractivos, setAtractivos] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [filtroActivo, setFiltroActivo] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const cargarDatos = async () => {
      try {
        setError(null);
        const [atractivosRes, rutasRes] = await Promise.all([
          getDocs(collection(db, 'atractivos')),
          getDocs(collection(db, 'rutas'))
        ]);

        if (!isMounted) return;

        setAtractivos(atractivosRes.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setRutas(rutasRes.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error('Error al cargar vitrina:', err);
        if (isMounted) {
          setError('No pudimos cargar el contenido de la vitrina. Intenta recargar la página.');
        }
      } finally {
        if (isMounted) setCargando(false);
      }
    };

    cargarDatos();
    return () => {
      isMounted = false;
    };
  }, []);

  const atractivosFiltrados = useMemo(() => {
    if (filtroActivo === 'todos') return atractivos;

    const filtro = FILTROS_CATEGORIA.find((item) => item.id === filtroActivo);
    if (!filtro) return atractivos;

    return atractivos.filter((atractivo) => {
      const categoriaNormalizada = normalizeText(atractivo.categoria);
      return filtro.keywords.some((keyword) => categoriaNormalizada.includes(keyword));
    });
  }, [atractivos, filtroActivo]);

  if (cargando) {
    return (
      <div style={styles.page}>
        <Navbar />
        <p role="status" style={{ padding: '3rem 1rem', textAlign: 'center', color: '#9ca3af' }}>
          Cargando vitrina...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Navbar />

      {/* HERO */}
      <section style={styles.hero}>
        <div style={styles.heroOverlay} />
        <div style={styles.heroContent}>
          <p style={styles.heroEyebrow}>🏛️ VALLE DE CASABLANCA</p>
          <h1 style={styles.heroTitle}>
            Donde la Brisa del Océano Despierta los Sentidos
          </h1>
          <p style={styles.heroParagraph}>
            Imagina un lugar donde la brisa fría del Océano Pacífico se cuela entre los cerros para acariciar viñedos de clase mundial. Estratégicamente ubicado a medio camino entre Santiago y Valparaíso, el Valle de Casablanca no es solo un punto en el mapa: es un destino que invita a detener el tiempo.
          </p>
          <p style={styles.heroParagraph}>
            Epicentro del enoturismo y la gastronomía de origen en Chile, ofreciendo una transición perfecta entre la majestuosidad del valle central y el encanto de la costa.
          </p>

          {/* PILLS DE FILTRO */}
          <div style={styles.filterGroup} role="group" aria-label="Filtrar atractivos por categoría">
            {FILTROS_CATEGORIA.map((filtro) => {
              const isActive = filtroActivo === filtro.id;
              return (
                <button
                  key={filtro.id}
                  type="button"
                  onClick={() => setFiltroActivo(filtro.id)}
                  aria-pressed={isActive}
                  style={{
                    ...styles.filterPill,
                    ...(isActive ? styles.filterPillActive : {})
                  }}
                >
                  <span>{filtro.icon}</span>
                  <span>{filtro.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main style={styles.main}>
        {error && (
          <div role="alert" style={styles.errorBanner}>
            {error}
          </div>
        )}

        {/* ATRACTIVOS TURÍSTICOS */}
        <section aria-labelledby="heading-atractivos" style={styles.section}>
          <h2 id="heading-atractivos" style={styles.sectionTitle}>
            Atractivos Turísticos
          </h2>
          <p style={styles.sectionSubtitle}>
            Descubre los lugares imperdibles de la comuna.
          </p>

          {atractivosFiltrados.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={{ margin: '0 0 0.75rem 0', color: '#9ca3af' }}>
                No hay atractivos disponibles para esta categoría en este momento.
              </p>
              <button
                type="button"
                onClick={() => setFiltroActivo('todos')}
                style={styles.resetButton}
              >
                Ver todos los atractivos
              </button>
            </div>
          ) : (
            <div style={styles.cardGrid}>
              {atractivosFiltrados.map((atractivo) => {
                const imagen = getSafeImageUrl(obtenerImagenAtractivo(atractivo));
                return (
                  <article key={atractivo.id} style={styles.card}>
                    <div
                      style={{
                        ...styles.cardImage,
                        backgroundImage: `url("${imagen}")`
                      }}
                    />
                    <div style={styles.cardBody}>
                      <p style={styles.cardEyebrow}>
                        {atractivo.categoria || 'Atractivo'}
                      </p>
                      <h3 style={styles.cardTitle}>{atractivo.nombre}</h3>
                      <p style={styles.cardDescription}>{atractivo.descripcion}</p>
                      <Link to="/mapa" style={styles.cardLink}>
                        Ver en el mapa →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* RUTAS AUTOGUIADAS */}
        <section aria-labelledby="heading-rutas" style={styles.section}>
          <h2 id="heading-rutas" style={styles.sectionTitle}>
            Rutas Autoguiadas
          </h2>
          <p style={styles.sectionSubtitle}>
            Recorre el valle a tu ritmo, con audioguías e hitos interactivos.
          </p>

          <div style={styles.cardGrid}>
            {rutas.map((ruta, index) => {
              const imagen = getSafeImageUrl(obtenerImagenRuta(ruta));
              const codigoRuta = ruta.codigo || `RUTA ${String(index + 1).padStart(2, '0')}`;
              const duracion = ruta.duracion || ruta.duracionEstimada;

              return (
                <article key={ruta.id} style={styles.card}>
                  <div
                    style={{
                      ...styles.routeImage,
                      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.05) 45%, rgba(20,20,20,0.95) 100%), url("${imagen}")`
                    }}
                  />
                  <div style={styles.cardBody}>
                    <p style={styles.cardEyebrow}>{codigoRuta}</p>
                    <h3 style={styles.cardTitle}>{ruta.nombre}</h3>
                    <p style={styles.routeDescription}>{ruta.descripcion}</p>

                    {duracion && (
                      <p style={styles.routeMeta}>
                        ⏱ Duración: {duracion}
                      </p>
                    )}

                    <Link to={`/ruta/${ruta.id}`} style={styles.routeButton}>
                      Explorar Ruta →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* ¿SABÍAS QUE...? */}
      <section aria-labelledby="heading-curiosidades" style={styles.curiosidadesSection}>
        <div style={styles.curiosidadesInner}>
          <h2 id="heading-curiosidades" style={styles.curiosidadesTitle}>
            💡 ¿Sabías que...?
          </h2>
          <div style={styles.cardGrid}>
            {DATOS_CURIOSOS.map((item) => (
              <article key={item.titulo} style={styles.curiosidadCard}>
                <div style={styles.curiosidadIcon}>{item.icon}</div>
                <h3 style={styles.curiosidadCardTitle}>{item.titulo}</h3>
                <p style={styles.curiosidadCardText}>{item.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={styles.footer}>
        <p style={styles.footerPrimary}>
          Casablanca Digital · Plataforma de Turismo Inteligente del Valle de Casablanca
        </p>
        <p style={styles.footerSecondary}>
          Proyecto académico INACAP · 2026
        </p>
      </footer>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#0e0e0e',
    color: '#ffffff',
    fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
    display: 'flex',
    flexDirection: 'column'
  },
  hero: {
    backgroundImage: 'url("/hero.jpg")',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    padding: '4.5rem 1.5rem 3.5rem',
    textAlign: 'center',
    position: 'relative',
    borderBottom: '1px solid #1f1f1f'
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(180deg, rgba(10,14,20,0.82) 0%, rgba(14,14,14,0.92) 100%)'
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
    maxWidth: '760px',
    margin: '0 auto'
  },
  heroEyebrow: {
    color: '#c9a24b',
    fontSize: '0.72rem',
    fontWeight: 700,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    margin: '0 0 0.75rem 0'
  },
  heroTitle: {
    fontSize: 'clamp(1.75rem, 3.6vw, 2.5rem)',
    fontWeight: 800,
    lineHeight: 1.2,
    margin: '0 0 1.25rem 0',
    color: '#ffffff'
  },
  heroParagraph: {
    color: '#cbd5e1',
    fontSize: '0.9rem',
    lineHeight: 1.65,
    margin: '0 auto 0.9rem',
    maxWidth: '680px'
  },
  filterGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '0.6rem',
    marginTop: '1.75rem'
  },
  filterPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.48rem 0.95rem',
    borderRadius: '999px',
    border: '1px solid #333333',
    backgroundColor: 'rgba(20, 20, 20, 0.85)',
    color: '#d1d5db',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease'
  },
  filterPillActive: {
    backgroundColor: '#d49017',
    borderColor: '#d49017',
    color: '#111111'
  },
  main: {
    width: '100%',
    maxWidth: '1060px',
    margin: '0 auto',
    padding: '3rem 1.25rem 2.5rem',
    boxSizing: 'border-box',
    flex: 1
  },
  errorBanner: {
    backgroundColor: '#3b1216',
    border: '1px solid #7a1c24',
    color: '#fecaca',
    padding: '0.9rem 1.1rem',
    borderRadius: '8px',
    marginBottom: '2rem',
    textAlign: 'center',
    fontSize: '0.9rem'
  },
  section: {
    marginBottom: '3.75rem'
  },
  sectionTitle: {
    color: '#d4a017',
    textAlign: 'center',
    fontSize: '1.5rem',
    fontWeight: 700,
    margin: '0 0 0.4rem 0'
  },
  sectionSubtitle: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '0.88rem',
    margin: '0 0 2rem 0'
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.25rem'
  },
  card: {
    backgroundColor: '#161616',
    border: '1px solid #262626',
    borderRadius: '10px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  cardImage: {
    height: '180px',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  },
  routeImage: {
    height: '185px',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  },
  cardBody: {
    padding: '1.2rem 1.25rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1
  },
  cardEyebrow: {
    color: '#d4a017',
    fontSize: '0.68rem',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    margin: '0 0 0.45rem 0'
  },
  cardTitle: {
    margin: '0 0 0.55rem 0',
    fontSize: '1.05rem',
    fontWeight: 700,
    lineHeight: 1.35,
    color: '#ffffff'
  },
  cardDescription: {
    color: '#9ca3af',
    fontSize: '0.83rem',
    lineHeight: 1.55,
    flex: 1,
    margin: '0 0 1.15rem 0'
  },
  cardLink: {
    color: '#d4a017',
    textDecoration: 'none',
    fontSize: '0.82rem',
    fontWeight: 600,
    alignSelf: 'flex-start'
  },
  routeDescription: {
    color: '#9ca3af',
    fontSize: '0.82rem',
    lineHeight: 1.55,
    flex: 1,
    margin: '0 0 1rem 0',
    display: '-webkit-box',
    WebkitLineClamp: 4,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  routeMeta: {
    color: '#cbd5e1',
    fontSize: '0.76rem',
    margin: '0 0 0.9rem 0'
  },
  routeButton: {
    backgroundColor: '#7a1c24',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '0.65rem 1rem',
    borderRadius: '6px',
    fontWeight: 700,
    textAlign: 'center',
    fontSize: '0.85rem',
    display: 'block'
  },
  emptyState: {
    backgroundColor: '#161616',
    border: '1px solid #262626',
    borderRadius: '10px',
    padding: '2rem',
    textAlign: 'center'
  },
  resetButton: {
    backgroundColor: '#d49017',
    color: '#111111',
    border: 'none',
    borderRadius: '6px',
    padding: '0.55rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  curiosidadesSection: {
    backgroundColor: '#111111',
    borderTop: '1px solid #1f1f1f',
    padding: '2.75rem 1.25rem'
  },
  curiosidadesInner: {
    maxWidth: '1060px',
    margin: '0 auto'
  },
  curiosidadesTitle: {
    color: '#d4a017',
    textAlign: 'center',
    fontSize: '1.15rem',
    fontWeight: 700,
    margin: '0 0 1.5rem 0'
  },
  curiosidadCard: {
    backgroundColor: '#161616',
    border: '1px solid #262626',
    borderRadius: '10px',
    padding: '1.15rem 1.25rem'
  },
  curiosidadIcon: {
    fontSize: '1rem',
    marginBottom: '0.45rem'
  },
  curiosidadCardTitle: {
    margin: '0 0 0.4rem 0',
    fontSize: '0.92rem',
    fontWeight: 700,
    color: '#ffffff'
  },
  curiosidadCardText: {
    margin: 0,
    color: '#9ca3af',
    fontSize: '0.8rem',
    lineHeight: 1.55
  },
  footer: {
    borderTop: '1px solid #1f1f1f',
    backgroundColor: '#0b0b0b',
    padding: '1.6rem 1rem',
    textAlign: 'center'
  },
  footerPrimary: {
    margin: '0 0 0.3rem 0',
    color: '#71717a',
    fontSize: '0.78rem'
  },
  footerSecondary: {
    margin: 0,
    color: '#52525b',
    fontSize: '0.72rem'
  }
};

export default Vitrina;