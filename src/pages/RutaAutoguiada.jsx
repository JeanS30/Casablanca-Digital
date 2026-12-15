// src/pages/RutaAutoguiada.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, getDocs, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import Navbar from '../components/Navbar';

const IMAGENES_HITO = {
  // Ruta Localidades Rurales y Borde Costero
  'hito-caleta-quintay': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-caleta-quintay.jpg',
  'hito-ex-ballenera': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-ex-ballenera.jpg',
  'hito-playa-grande': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-playa-grande.jpg',
  'hito-santuario-lo-vasquez': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-santuario-lo-vasquez.jpg',
  'hito-vina-casas': '/imagenes/Rutas Autoguiadas/ruta-localidades-rurales/hito-vina-casas.jpg',

  // Ruta Casco Histórico
  'hito-centro-cultural': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-centro-cultural.jpg',
  'hito-compania-bomberos': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-compania-bomberos.jpg',
  'hito-municipalidad': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-municipalidad.jpg',
  'hito-parroquia': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-parroquia.jpg',
  'hito-plaza-armas': '/imagenes/Rutas Autoguiadas/ruta-casco-historico/hito-plaza-armas.jpg',

  // Ruta Museo de Casablanca (MAACas)
  'maacas-hito-1': '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/maacas-hito-1.jpg',
  'maacas-hito-2': '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/maacas-hito-2.jpg',
  'maacas-hito-3': '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/maacas-hito-3.jpg',
  'maacas-hito-4': '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/maacas-hito-4.jpg',
  'maacas-hito-5': '/imagenes/Rutas Autoguiadas/ruta-museo-casablanca/maacas-hito-5.jpg'
};

const RutaAutoguiada = () => {
  const { rutaId } = useParams();
  const [ruta, setRuta] = useState(null);
  const [hitos, setHitos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [leyendo, setLeyendo] = useState(false);

  useEffect(() => {
    const cargarRutaYHitos = async () => {
      try {
        setCargando(true);
        setError(null);

        const rutaRef = doc(db, 'rutas', rutaId);
        const rutaSnap = await getDoc(rutaRef);
        if (!rutaSnap.exists()) throw new Error('La ruta no existe.');
        setRuta({ id: rutaSnap.id, ...rutaSnap.data() });

        const querySnapshot = await getDocs(collection(db, 'hitos'));
        const todosLosHitos = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

        const hitosFiltrados = todosLosHitos.filter((h) => {
          const rutaHito = h.rutaId ? String(h.rutaId).trim() : '';
          return rutaHito === rutaId.trim();
        });

        hitosFiltrados.sort((a, b) => {
          if (a.orden && b.orden) return a.orden - b.orden;
          if (a.orden) return -1;
          if (b.orden) return 1;
          return a.id.localeCompare(b.id);
        });

        setHitos(hitosFiltrados);
      } catch (err) {
        console.error('Error al cargar la ruta:', err);
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarRutaYHitos();
    return () => window.speechSynthesis.cancel();
  }, [rutaId]);

  const leerIntroduccion = () => {
    if (leyendo) {
      window.speechSynthesis.cancel();
      setLeyendo(false);
      return;
    }
    const textoALeer = `Bienvenido a la ${ruta.nombre}. ${ruta.descripcion}. En esta ruta encontrarás ${hitos.length} hitos. ¡Disfruta tu recorrido!`;
    const utterance = new SpeechSynthesisUtterance(textoALeer);
    utterance.lang = 'es-CL';
    utterance.rate = 0.9;
    utterance.onend = () => setLeyendo(false);
    window.speechSynthesis.speak(utterance);
    setLeyendo(true);
  };

  if (cargando) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff' }}>
        <Navbar />
        <p style={{ padding: '2rem', textAlign: 'center' }}>Cargando ruta...</p>
      </div>
    );
  }

  if (error || !ruta) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff', textAlign: 'center', paddingTop: '4rem' }}>
        <Navbar />
        <h1 style={{ color: '#ff4d4d' }}>⚠️ Ruta no encontrada</h1>
        <Link to="/rutas" style={{ color: '#b8860b' }}>
          ← Volver a la vitrina
        </Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
      <Navbar />

      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1rem' }}>
        <div style={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '12px', padding: '2rem', marginBottom: '2rem', textAlign: 'center' }}>
          <p style={{ color: '#d4a017', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '0.5rem' }}>
            RUTA AUTOGUIADA
          </p>
          <h1 style={{ fontSize: '2rem', margin: '0 0 1rem 0', color: '#fff' }}>{ruta.nombre}</h1>
          <p style={{ color: '#ccc', fontSize: '1rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>{ruta.descripcion}</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', color: '#9ca3af', fontSize: '0.9rem' }}>
            <span>
              ⏱️ Duración: {ruta.duracion || (rutaId === 'localidades-rurales' ? '3 a 4 horas aprox.' : '45 min aprox.')}
            </span>
            <span style={{ color: '#d4a017', fontWeight: 'bold' }}>📍 {hitos.length} hitos</span>
            <span>
              {ruta.modalidad || (rutaId === 'localidades-rurales' ? '🚗 Requiere vehículo' : '🚶 Apto para caminar')}
            </span>
          </div>

          <div style={{ backgroundColor: '#252525', borderRadius: '8px', padding: '1.25rem', border: '1px solid #444' }}>
            <p style={{ margin: '0 0 0.75rem 0', fontWeight: 'bold', color: '#fff', fontSize: '0.95rem' }}>
              🎧 Audio de Bienvenida a la Ruta
            </p>
            <button
              type="button"
              onClick={leerIntroduccion}
              style={{
                backgroundColor: leyendo ? '#7a1c24' : '#d4a017',
                color: leyendo ? '#fff' : '#111',
                border: 'none',
                padding: '0.6rem 1.5rem',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: '0 auto'
              }}
            >
              {leyendo ? '⏹️ Detener Audio' : '▶️ Escuchar Introducción'}
            </button>
          </div>
        </div>

        <h2 style={{ color: '#d4a017', textAlign: 'center', fontSize: '1.5rem', marginBottom: '1.5rem' }}>
          Hitos de la ruta
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {hitos.map((hito, index) => {
            const imagenHito = hito.imagen || hito.imagenUrl || IMAGENES_HITO[hito.id] || '/hero.jpg';

            return (
              <div
                key={hito.id}
                style={{
                  backgroundColor: '#1a1a1a',
                  border: '1px solid #333',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '16 / 10',
                    backgroundColor: '#18181b',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <img
                    src={encodeURI(imagenHito)}
                    alt=""
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      filter: 'blur(18px) brightness(0.45)',
                      transform: 'scale(1.15)'
                    }}
                  />
                  <img
                    src={encodeURI(imagenHito)}
                    alt={hito.nombre}
                    loading="lazy"
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      display: 'block'
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      zIndex: 2,
                      top: '12px',
                      left: '12px',
                      backgroundColor: 'rgba(0,0,0,0.8)',
                      color: '#d4a017',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '12px'
                    }}
                  >
                    Hito {index + 1} de {hitos.length}
                  </span>
                </div>

                <div
                  style={{
                    padding: '1.5rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flex: 1
                  }}
                >
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#fff' }}>{hito.nombre}</h3>
                    <p style={{ color: '#ccc', fontSize: '0.9rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                      {hito.descripcion}
                    </p>
                  </div>

                  <div>
                    <Link
                      to={`/hito/${rutaId}/${hito.id}`}
                      style={{
                        backgroundColor: '#6b8e23',
                        color: '#fff',
                        textDecoration: 'none',
                        padding: '0.6rem 2rem',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        display: 'inline-block'
                      }}
                    >
                      Escanear QR →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/rutas" style={{ color: '#b8860b', textDecoration: 'none', fontWeight: 'bold' }}>
            ← Volver a todas las rutas
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RutaAutoguiada;