// src/pages/PaginaHito.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, getDocs, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import Navbar from '../components/Navbar';
import { marcarHitoVisitado } from '../hooks/useLogros';
import { Html5QrcodeScanner } from 'html5-qrcode';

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

const PaginaHito = () => {
  const { rutaId, hitoId } = useParams();
  const [hito, setHito] = useState(null);
  const [ruta, setRuta] = useState(null);
  const [otrosHitos, setOtrosHitos] = useState([]);
  const [desbloqueado, setDesbloqueado] = useState(false);
  const [mostrarEscaner, setMostrarEscaner] = useState(false);
  const [mostrarModalCompletada, setMostrarModalCompletada] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(true);
  const [leyendo, setLeyendo] = useState(false);

  const esMovil = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        setErrorMsg('');
        setLeyendo(false);
        setMostrarModalCompletada(false);
        window.speechSynthesis.cancel();

        const hitoRef = doc(db, 'hitos', hitoId);
        const hitoSnap = await getDoc(hitoRef);
        if (!hitoSnap.exists()) {
          setErrorMsg('Hito no encontrado en la base de datos.');
          setCargando(false);
          return;
        }
        setHito({ id: hitoSnap.id, ...hitoSnap.data() });

        const rutaRef = doc(db, 'rutas', rutaId);
        const rutaSnap = await getDoc(rutaRef);
        if (rutaSnap.exists()) {
          setRuta({ id: rutaSnap.id, ...rutaSnap.data() });
        }

        // Cargar los demás hitos de esta misma ruta para la grilla inferior
        const todosSnap = await getDocs(collection(db, 'hitos'));
        const relacionados = todosSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((item) => String(item.rutaId || '').trim() === rutaId.trim() && item.id !== hitoId)
          .sort((a, b) => (a.orden || 99) - (b.orden || 99));
        setOtrosHitos(relacionados);

        const logrosGuardados = JSON.parse(localStorage.getItem('casablanca_logros')) || { hitosVisitados: [] };
        setDesbloqueado(logrosGuardados.hitosVisitados.includes(`${rutaId}/${hitoId}`));
      } catch (error) {
        console.error('Error al cargar el hito:', error);
        setErrorMsg('Error al conectar con la base de datos.');
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
    return () => window.speechSynthesis.cancel();
  }, [rutaId, hitoId]);

  const registrarDesbloqueo = () => {
    setDesbloqueado(true);
    setMostrarEscaner(false);

    const logrosGuardados = JSON.parse(localStorage.getItem('casablanca_logros')) || {
      hitosVisitados: [],
      logros: []
    };

    const claveHito = `${rutaId}/${hitoId}`;
    const totalHitosRuta = otrosHitos.length + 1;

    const visitadosAntes = logrosGuardados.hitosVisitados.filter((item) =>
      item.startsWith(`${rutaId}/`)
    ).length;

    if (!logrosGuardados.hitosVisitados.includes(claveHito)) {
      logrosGuardados.hitosVisitados.push(claveHito);
      localStorage.setItem('casablanca_logros', JSON.stringify(logrosGuardados));
    }

    const visitadosDespues = logrosGuardados.hitosVisitados.filter((item) =>
      item.startsWith(`${rutaId}/`)
    ).length;

    const logroIdRuta = ruta?.logroId || `logro-${rutaId}`;
    marcarHitoVisitado(rutaId, hitoId, logroIdRuta, totalHitosRuta);

    // Si acaba de completar el último hito de la ruta (ej. pasó de 4 a 5)
    if (visitadosAntes < totalHitosRuta && visitadosDespues >= totalHitosRuta) {
      setMostrarModalCompletada(true);
    }
  };

  const handleEscaneoExitoso = (textoQR) => {
    if (textoQR.includes(hitoId.toUpperCase()) || textoQR.includes('CASABLANCA')) {
      registrarDesbloqueo();
    } else {
      setErrorMsg('El código QR no corresponde a este lugar.');
    }
  };

  useEffect(() => {
    if (mostrarEscaner && esMovil) {
      const scanner = new Html5QrcodeScanner('reader', {
        qrbox: { width: 250, height: 250 },
        fps: 5
      });
      scanner.render(handleEscaneoExitoso, () => {});
      return () => scanner.clear().catch((e) => console.error(e));
    }
  }, [mostrarEscaner, esMovil]);

  const leerResena = () => {
    if (leyendo) {
      window.speechSynthesis.cancel();
      setLeyendo(false);
      return;
    }
    const textoALeer = `${hito.nombre}. ${hito.descripcion}. Reseña histórica: ${hito.resenaHistorica || 'Sin reseña disponible.'}`;
    const utterance = new SpeechSynthesisUtterance(textoALeer);
    utterance.lang = 'es-CL';
    utterance.rate = 0.9;
    utterance.onend = () => setLeyendo(false);
    window.speechSynthesis.speak(utterance);
    setLeyendo(true);
  };

  if (cargando) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <p style={{ padding: '2rem', textAlign: 'center' }}>Cargando hito...</p>
      </div>
    );
  }

  if (!hito) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <h1>Hito no encontrado</h1>
          <p style={{ color: '#f87171' }}>{errorMsg}</p>
          <Link to={`/ruta/${rutaId}`} style={{ color: '#d4a017' }}>
            ← Volver a la ruta
          </Link>
        </div>
      </div>
    );
  }

  const imagenHito = hito.imagen || hito.imagenUrl || IMAGENES_HITO[hitoId] || '/hero.jpg';

  return (
    <div style={pageStyle}>
      <Navbar />

      <main style={{ maxWidth: '720px', margin: '0 auto', padding: '2rem 1rem 3rem', width: '100%' }}>
        {!desbloqueado ? (
          <>
            <Link to={`/ruta/${rutaId}`} style={{ color: '#d4a017', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 500 }}>
              ← Volver a la ruta
            </Link>

            <div style={lockedCardStyle}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }} aria-hidden="true">🔒</div>
              <h1 style={{ color: '#d4a017', margin: '0 0 1rem 0' }}>Hito Bloqueado</h1>
              <p style={{ color: '#d1d5db', lineHeight: '1.6', marginBottom: '2rem' }}>
                Para descubrir la historia de <strong>{hito.nombre}</strong> y desbloquear el logro, escanea el código QR oficial en el lugar.
              </p>

              {esMovil ? (
                <button type="button" onClick={() => setMostrarEscaner(true)} style={btnPrimarioStyle}>
                  📷 Abrir Cámara y Escanear QR
                </button>
              ) : (
                <div style={{ backgroundColor: '#252525', padding: '1.5rem', borderRadius: '10px', width: '100%', maxWidth: '520px' }}>
                  <p style={{ color: '#fff', marginBottom: '1.1rem', lineHeight: '1.5' }}>
                    Estás en un computador. Para validar este hito, abre esta página en tu celular y escanea el QR en el lugar.
                  </p>
                  <button
                    type="button"
                    onClick={registrarDesbloqueo}
                    style={{
                      minHeight: '44px',
                      padding: '0.65rem 1.25rem',
                      backgroundColor: '#2f2f37',
                      color: '#f3f4f6',
                      border: '1px dashed #9ca3af',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: 600
                    }}
                  >
                    [Modo Demostración] Simular escaneo
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Tarjeta principal del Hito */}
            <article style={mainCardStyle}>
              <div
                style={{
                  width: '100%',
                  aspectRatio: '16 / 10',
                  maxHeight: '420px',
                  backgroundColor: '#18181b',
                  borderBottom: '1px solid #2c2c32',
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
                    filter: 'blur(20px) brightness(0.45)',
                    transform: 'scale(1.15)'
                  }}
                />
                <img
                  src={encodeURI(imagenHito)}
                  alt={hito.nombre}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    display: 'block'
                  }}
                />
              </div>

              <div style={{ padding: '1.75rem' }}>
                <p style={{ margin: '0 0 0.35rem', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em', color: '#7ba637', textTransform: 'uppercase' }}>
                  HITO DE LA RUTA
                </p>

                <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.85rem', color: '#ffffff' }}>
                  {hito.nombre}
                </h1>

                <p style={{ margin: '0 0 1.5rem', color: '#d1d5db', fontSize: '0.95rem', lineHeight: '1.55' }}>
                  {hito.descripcion}
                </p>

                {/* Reseña Histórica */}
                <section style={{ marginBottom: '1.5rem' }}>
                  <h2 style={sectionHeadingStyle}>📖 Reseña Histórica</h2>
                  <p style={{ margin: 0, color: '#d1d5db', fontSize: '0.92rem', lineHeight: '1.65' }}>
                    {hito.resenaHistorica || 'Sin reseña disponible.'}
                  </p>
                </section>

                {/* Audioguía del lugar */}
                <section style={{ marginBottom: '1.5rem' }}>
                  <h2 style={sectionHeadingStyle}>🎧 Audioguía del lugar</h2>
                  <button
                    type="button"
                    onClick={leerResena}
                    style={{
                      minHeight: '44px',
                      backgroundColor: leyendo ? '#7a1c24' : '#d4a017',
                      color: leyendo ? '#ffffff' : '#111111',
                      border: 'none',
                      padding: '0.7rem 1.4rem',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '0.92rem',
                      width: '100%'
                    }}
                  >
                    {leyendo ? '⏹️ Detener Audio' : '▶️ Escuchar Reseña Histórica'}
                  </button>
                </section>

                {/* ¿Cómo llegar? */}
                <section>
                  <h2 style={sectionHeadingStyle}>🚗 ¿Cómo llegar?</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                    <div style={infoBoxStyle}>
                      <strong style={{ display: 'block', marginBottom: '0.25rem', color: '#ffffff', fontSize: '0.92rem' }}>
                        Desde Valparaíso
                      </strong>
                      <span style={{ display: 'block', color: '#9ca3af', fontSize: '0.82rem', marginBottom: '0.35rem' }}>
                        Distancia: {hito.distanciaValparaiso || '~45 km'}
                      </span>
                      <span style={{ color: '#e5e7eb', fontSize: '0.84rem' }}>
                        ⏱️ {hito.tiempoValparaiso || '40 - 50 min en auto'}
                      </span>
                    </div>

                    <div style={infoBoxStyle}>
                      <strong style={{ display: 'block', marginBottom: '0.25rem', color: '#ffffff', fontSize: '0.92rem' }}>
                        Desde Santiago
                      </strong>
                      <span style={{ display: 'block', color: '#9ca3af', fontSize: '0.82rem', marginBottom: '0.35rem' }}>
                        Distancia: {hito.distanciaSantiago || '~75 km'}
                      </span>
                      <span style={{ color: '#e5e7eb', fontSize: '0.84rem' }}>
                        ⏱️ {hito.tiempoSantiago || '1h - 1h 15 min en auto'}
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </article>

            {/* Otros hitos de esta ruta */}
            {otrosHitos.length > 0 && (
              <section style={{ marginTop: '2.25rem' }}>
                <h2 style={{ textAlign: 'center', color: '#7ba637', fontSize: '1.15rem', marginBottom: '1rem' }}>
                  Otros hitos de esta ruta
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
                  {otrosHitos.map((otro) => (
                    <Link key={otro.id} to={`/hito/${rutaId}/${otro.id}`} style={relatedCardStyle}>
                      <strong style={{ display: 'block', color: '#ffffff', fontSize: '0.95rem', marginBottom: '0.25rem' }}>
                        {otro.nombre}
                      </strong>
                      <span style={{ color: '#9ca3af', fontSize: '0.82rem', lineHeight: '1.4' }}>
                        {otro.descripcion}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to={`/ruta/${rutaId}`} style={{ color: '#d4a017', textDecoration: 'none', fontWeight: 600, fontSize: '0.92rem' }}>
                ← Volver a la ruta
              </Link>
            </div>
          </>
        )}
      </main>

      {mostrarEscaner && (
        <div style={modalStyle}>
          <h2 style={{ color: '#fff', marginBottom: '1rem' }}>Escanea el código QR</h2>
          <div id="reader" style={{ width: '300px', backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden' }} />
          {errorMsg && <p style={{ color: '#ff6b6b', marginTop: '1rem' }}>{errorMsg}</p>}
          <button type="button" onClick={() => setMostrarEscaner(false)} style={btnPrimarioStyle}>
            Cancelar
          </button>
        </div>
      )}

      {mostrarModalCompletada && (
        <div style={modalStyle} role="dialog" aria-modal="true" aria-labelledby="titulo-ruta-completada">
          <div
            style={{
              backgroundColor: '#18181b',
              border: '2px solid #d4a017',
              borderRadius: '16px',
              padding: '2.25rem 1.75rem',
              maxWidth: '440px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 16px 40px rgba(0,0,0,0.75)'
            }}
          >
            <div style={{ fontSize: '3.5rem', marginBottom: '0.75rem' }} aria-hidden="true">
              🏆
            </div>

            <p
              style={{
                margin: '0 0 0.35rem',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#7ba637',
                textTransform: 'uppercase'
              }}
            >
              ¡Ruta 100% Completada!
            </p>

            <h2
              id="titulo-ruta-completada"
              style={{ margin: '0 0 0.75rem', fontSize: '1.5rem', color: '#ffffff' }}
            >
              ¡Felicidades!
            </h2>

            <p style={{ margin: '0 0 1.75rem', color: '#d1d5db', fontSize: '0.95rem', lineHeight: '1.55' }}>
              Has completado los {otrosHitos.length + 1} hitos de la{' '}
              <strong style={{ color: '#d4a017' }}>{ruta?.nombre || 'ruta autoguiada'}</strong> y
              desbloqueado tu insignia oficial.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link
                to="/logros"
                style={{
                  minHeight: '44px',
                  backgroundColor: '#d4a017',
                  color: '#111111',
                  textDecoration: 'none',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  fontSize: '0.95rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                🏅 Ver Mis Logros
              </Link>

              <Link
                to="/rutas"
                style={{
                  minHeight: '44px',
                  backgroundColor: '#25252b',
                  color: '#ffffff',
                  border: '1px solid #3f3f46',
                  textDecoration: 'none',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                🗺️ Explorar otras rutas
              </Link>

              <button
                type="button"
                onClick={() => setMostrarModalCompletada(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                  padding: '0.5rem',
                  marginTop: '0.25rem'
                }}
              >
                Seguir leyendo este hito
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const pageStyle = {
  minHeight: '100vh',
  backgroundColor: '#0f0f0f',
  color: '#fff',
  display: 'flex',
  flexDirection: 'column'
};

const mainCardStyle = {
  backgroundColor: '#18181b',
  border: '1px solid #2c2c32',
  borderRadius: '14px',
  overflow: 'hidden'
};

const sectionHeadingStyle = {
  margin: '0 0 0.55rem',
  fontSize: '0.95rem',
  fontWeight: 700,
  color: '#7ba637'
};

const infoBoxStyle = {
  backgroundColor: '#121215',
  border: '1px solid #2c2c32',
  borderRadius: '10px',
  padding: '0.9rem 1rem'
};

const relatedCardStyle = {
  display: 'block',
  backgroundColor: '#18181b',
  border: '1px solid #2c2c32',
  borderRadius: '10px',
  padding: '0.9rem 1rem',
  textDecoration: 'none'
};

const lockedCardStyle = {
  backgroundColor: '#1a1a1a',
  border: '1px solid #333',
  borderRadius: '16px',
  padding: '3rem 2rem',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  marginTop: '2rem'
};

const btnPrimarioStyle = {
  minHeight: '44px',
  backgroundColor: '#7a1c24',
  color: 'white',
  border: 'none',
  padding: '0.85rem 2rem',
  fontSize: '1.05rem',
  fontWeight: 'bold',
  borderRadius: '8px',
  cursor: 'pointer',
  marginTop: '1rem'
};

const modalStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.95)',
  zIndex: 9999,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem'
};

export default PaginaHito;