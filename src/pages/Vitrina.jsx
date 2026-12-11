// src/pages/Vitrina.jsx
import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const IMAGENES_RESPALDO_ATRACTIVO = {
  'caleta-quintay': '/hero.jpg',
  'museo-casablanca': '/imagenes/museo-casablanca.jpg',
  'vina-casas-del-bosque': '/imagenes/vinedos-casablanca.jpg'
};

const IMAGENES_RUTAS = {
  'casco-historico': '/imagenes/casco-historico.jpg',
  'localidades-rurales': '/imagenes/rurales-costero.jpg', 
  'museo-casablanca': '/imagenes/museo-casablanca.jpg'
};

const DURACION_POR_DEFECTO = {
  'casco-historico': '45 min aprox.',
  'localidades-rurales': '1 h 30 min aprox.',
  'museo-casablanca': '40 min aprox.'
};

const CATEGORIAS = [
  { id: 'todas', etiqueta: '✨ Todos' },
  { id: 'costa', etiqueta: '🌊 Borde Costero' },
  { id: 'enoturismo', etiqueta: '🍇 Enoturismo' },
  { id: 'patrimonio', etiqueta: '🏛️ Patrimonio' },
  { id: 'tradicion', etiqueta: '⛪ Fe y Tradición' }
];

const Vitrina = () => {
  const [rutas, setRutas] = useState([]);
  const [atractivos, setAtractivos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('todas');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const [querySnapshotRutas, querySnapshotAtractivos] = await Promise.all([
          getDocs(collection(db, 'rutas')),
          getDocs(collection(db, 'atractivos'))
        ]);

        const rutasData = querySnapshotRutas.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setRutas(rutasData);

        const atractivosData = querySnapshotAtractivos.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setAtractivos(atractivosData);
      } catch (error) {
        console.error('Error al obtener los datos:', error);
      } finally {
        setCargando(false);
      }
    };
    obtenerDatos();
  }, []);

  const obtenerImagenAtractivo = (atractivo) => {
    if (atractivo.imagenUrl) return atractivo.imagenUrl;
    if (IMAGENES_RESPALDO_ATRACTIVO[atractivo.id]) {
      return IMAGENES_RESPALDO_ATRACTIVO[atractivo.id];
    }
    const cat = (atractivo.categoria || '').toLowerCase();
    if (cat.includes('viña') || cat.includes('vino') || cat.includes('eno')) {
      return '/imagenes/vinedos-casablanca.jpg';
    }
    if (cat.includes('museo') || cat.includes('patrimonio') || cat.includes('hist')) {
      return '/imagenes/museo-casablanca.jpg';
    }
    if (cat.includes('plaza') || cat.includes('parroquia')) {
      return '/imagenes/plaza-de-armas.jpg';
    }
    return '/hero.jpg';
  };

  const obtenerImagenRuta = (ruta) => {
    if (ruta.imagenUrl) return ruta.imagenUrl;
    return IMAGENES_RUTAS[ruta.id] || '/hero.jpg';
  };

  const atractivosFiltrados = atractivos.filter((atractivo) => {
    if (categoriaActiva === 'todas') return true;
    const cat = (atractivo.categoria || '').toLowerCase();
    if (categoriaActiva === 'costa') {
      return cat.includes('costa') || cat.includes('caleta') || cat.includes('playa');
    }
    if (categoriaActiva === 'enoturismo') {
      return cat.includes('viña') || cat.includes('vino') || cat.includes('eno');
    }
    if (categoriaActiva === 'patrimonio') {
      return cat.includes('patrimonio') || cat.includes('museo') || cat.includes('hist');
    }
    if (categoriaActiva === 'tradicion') {
      return cat.includes('fe') || cat.includes('tradición') || cat.includes('tradicion') || cat.includes('iglesia');
    }
    return true;
  });

  if (cargando) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <p style={{ padding: '2rem', textAlign: 'center', color: '#d1d5db' }}>
          Cargando datos de Casablanca...
        </p>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Navbar />

      {/* HERO */}
      <section
        style={{
          padding: 'clamp(2.5rem, 6vw, 4rem) clamp(1rem, 4vw, 2rem) 2.5rem',
          textAlign: 'center',
          background: 'linear-gradient(180deg, #1a2332 0%, #0f0f0f 100%)',
          borderBottom: '1px solid #262626'
        }}
      >
        <p
          style={{
            color: '#d4a017',
            letterSpacing: '2px',
            fontSize: '0.85rem',
            marginBottom: '0.75rem',
            fontWeight: 'bold'
          }}
        >
          🍷 VALLE DE CASABLANCA
        </p>
        <h1
          style={{
            fontSize: 'clamp(1.75rem, 4.5vw, 2.5rem)',
            marginBottom: '1rem',
            color: '#ffffff',
            lineHeight: '1.2'
          }}
        >
          Donde la Brisa del Océano Despierta los Sentidos
        </h1>
        <p
          style={{
            maxWidth: '800px',
            margin: '0 auto 1.25rem auto',
            color: '#e5e7eb',
            lineHeight: '1.7',
            fontSize: '1rem'
          }}
        >
          Imagina un lugar donde la brisa fría del Océano Pacífico se cuela entre los cerros para acariciar viñedos de clase mundial. Estratégicamente ubicado a medio camino entre Santiago y Valparaíso, el Valle de Casablanca no es solo un punto en el mapa: es un destino que invita a detener el tiempo.
        </p>
        <p
          style={{
            maxWidth: '800px',
            margin: '0 auto',
            color: '#d1d5db',
            lineHeight: '1.7',
            fontSize: '0.95rem'
          }}
        >
          Epicentro del enoturismo y la gastronomía de origen en Chile, ofreciendo una transición perfecta entre la majestuosidad del valle central y el encanto de la costa.
        </p>

        {/* FILTROS POR TEMÁTICA */}
        <div
          role="group"
          aria-label="Filtrar atractivos por temática"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '0.6rem',
            flexWrap: 'wrap',
            marginTop: '2rem'
          }}
        >
          {CATEGORIAS.map((cat) => {
            const activa = categoriaActiva === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaActiva(cat.id)}
                aria-pressed={activa}
                style={{
                  minHeight: '42px',
                  padding: '0.45rem 0.95rem',
                  backgroundColor: activa ? '#7a1c24' : '#1f1f1f',
                  border: activa ? '1px solid #d4a017' : '1px solid #3f3f46',
                  borderRadius: '20px',
                  fontSize: '0.88rem',
                  fontWeight: activa ? 'bold' : '500',
                  color: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                {cat.etiqueta}
              </button>
            );
          })}
        </div>
      </section>

      {/* ATRACTIVOS TURÍSTICOS */}
      <section style={{ padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem)', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <h2
          style={{
            fontSize: 'clamp(1.4rem, 3.5vw, 1.8rem)',
            marginBottom: '0.4rem',
            textAlign: 'center',
            color: '#9acd32'
          }}
        >
          Atractivos Turísticos
        </h2>
        <p style={{ textAlign: 'center', color: '#d1d5db', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Descubre los lugares imperdibles de la comuna.
        </p>

        {atractivosFiltrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#161616', borderRadius: '12px', border: '1px solid #2b2b2b' }}>
            <p style={{ color: '#d1d5db', marginBottom: '1rem' }}>
              No hay atractivos registrados en esta categoría por ahora.
            </p>
            <button
              type="button"
              onClick={() => setCategoriaActiva('todas')}
              style={{
                minHeight: '44px',
                padding: '0.6rem 1.2rem',
                backgroundColor: '#7a1c24',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Ver todos los atractivos
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.5rem' }}>
            {atractivosFiltrados.map((atractivo) => {
              const imagenSrc = obtenerImagenAtractivo(atractivo);
              return (
                <article
                  key={atractivo.id}
                  style={{
                    border: '1px solid #2e2e2e',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    backgroundColor: '#1a1a1a',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <img
                    src={imagenSrc}
                    alt={atractivo.nombre || 'Atractivo turístico de Casablanca'}
                    style={{ width: '100%', height: '185px', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <span
                      style={{
                        color: '#d4a017',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '0.45rem',
                        fontWeight: 'bold'
                      }}
                    >
                      {atractivo.categoria || 'Casablanca'}
                    </span>
                    <h3 style={{ fontSize: '1.15rem', marginTop: 0, marginBottom: '0.6rem', color: '#ffffff' }}>
                      {atractivo.nombre}
                    </h3>
                    <p style={{ color: '#d1d5db', lineHeight: '1.6', fontSize: '0.9rem', margin: '0 0 1.25rem 0', flexGrow: 1 }}>
                      {atractivo.descripcion}
                    </p>
                    <Link
                      to="/mapa"
                      style={{
                        alignSelf: 'flex-start',
                        display: 'inline-flex',
                        alignItems: 'center',
                        minHeight: '40px',
                        color: '#d4a017',
                        textDecoration: 'none',
                        fontSize: '0.88rem',
                        fontWeight: 'bold'
                      }}
                    >
                      Ver en el mapa →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* RUTAS */}
      <section
        style={{
          padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem)',
          maxWidth: '1200px',
          margin: '0 auto',
          borderTop: '1px solid #222',
          width: '100%'
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(1.4rem, 3.5vw, 1.8rem)',
            marginBottom: '0.4rem',
            textAlign: 'center',
            color: '#9acd32'
          }}
        >
          Rutas Autoguiadas
        </h2>
        <p style={{ textAlign: 'center', color: '#d1d5db', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Recorre el valle a tu ritmo, con audioguías e hitos interactivos.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {rutas.map((ruta, index) => {
            const duracionTexto =
              ruta.duracion ||
              ruta.duracionEstimada ||
              DURACION_POR_DEFECTO[ruta.id] ||
              '45 min aprox.';

            return (
              <div
                key={ruta.id}
                style={{
                  border: '1px solid #2e2e2e',
                  borderRadius: '12px',
                  backgroundColor: '#1a1a1a',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                {/* Imagen de la Ruta */}
                <img
                  src={obtenerImagenRuta(ruta)}
                  alt={ruta.nombre || 'Ruta de Casablanca'}
                  style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }}
                />

                {/* Contenido de la Ruta */}
                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <p
                    style={{
                      color: '#d4a017',
                      fontSize: '0.8rem',
                      letterSpacing: '1px',
                      marginBottom: '0.5rem',
                      fontWeight: 'bold'
                    }}
                  >
                    RUTA {String(index + 1).padStart(2, '0')}
                  </p>
                  <h3 style={{ fontSize: '1.25rem', marginTop: 0, marginBottom: '0.75rem', color: '#ffffff' }}>
                    {ruta.nombre || 'Ruta sin nombre'}
                  </h3>
                  
                  {/* Texto limitado a 4 líneas */}
                  <p style={{ 
                    color: '#d1d5db', 
                    lineHeight: '1.6', 
                    fontSize: '0.95rem', 
                    marginBottom: '1rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flexGrow: 1
                  }}>
                    {ruta.descripcion || 'Sin descripción disponible.'}
                  </p>

                  <p style={{ color: '#9ca3af', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
                    ⏱️ <strong style={{ color: '#e5e7eb' }}>Duración:</strong> {duracionTexto}
                  </p>

                  <Link
                    to={`/ruta/${ruta.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '44px',
                      padding: '0.75rem 1rem',
                      backgroundColor: '#7a1c24',
                      color: '#ffffff',
                      textDecoration: 'none',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      border: '1px solid #96242e',
                      marginTop: 'auto'
                    }}
                  >
                    Explorar Ruta →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CURIOSIDADES */}
      <section style={{ padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem)', backgroundColor: '#141414', borderTop: '1px solid #222' }}>
        <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem', color: '#ffffff' }}>
          💡 ¿Sabías que...?
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            maxWidth: '1100px',
            margin: '0 auto'
          }}
        >
          <CuriosidadCard
            icono="🏠"
            titulo="Un nombre literal"
            texto="El nombre 'Casablanca' proviene de una gran hacienda colonial identificada por una inmensa casa de adobe pintada de blanco inmaculado."
          />
          <CuriosidadCard
            icono="🍾"
            titulo="Rey del Blanco"
            texto="Uno de los valles más premiados de Chile. Si has tomado un Sauvignon Blanc o Chardonnay de alta gama, probablemente sus uvas nacieron aquí."
          />
          <CuriosidadCard
            icono="🌬️"
            titulo="Microclima único"
            texto="Su posición geográfica lo convierte en un 'embudo' natural para los vientos costeros, permitiendo una maduración lenta y perfecta de la uva."
          />
        </div>
      </section>

      <footer
        style={{
          padding: '2rem 1rem',
          textAlign: 'center',
          color: '#9ca3af',
          fontSize: '0.85rem',
          borderTop: '1px solid #222'
        }}
      >
        <p style={{ margin: '0 0 0.35rem' }}>
          Casablanca Digital — Plataforma de Turismo Inteligente del Valle de Casablanca
        </p>
        <p style={{ margin: 0 }}>Proyecto académico INACAP — 2026</p>
      </footer>
    </div>
  );
};

const pageStyle = {
  minHeight: '100vh',
  backgroundColor: '#0f0f0f',
  color: '#ffffff',
  display: 'flex',
  flexDirection: 'column'
};

const CuriosidadCard = ({ icono, titulo, texto }) => (
  <div
    style={{
      padding: '1.25rem',
      borderLeft: '3px solid #6b8e23',
      backgroundColor: '#1a1a1a',
      borderRadius: '6px'
    }}
  >
    <p style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0' }} aria-hidden="true">
      {icono}
    </p>
    <h3 style={{ fontSize: '1.05rem', margin: '0 0 0.5rem 0', color: '#ffffff' }}>{titulo}</h3>
    <p style={{ color: '#d1d5db', fontSize: '0.9rem', lineHeight: '1.5', margin: 0 }}>{texto}</p>
  </div>
);

export default Vitrina;