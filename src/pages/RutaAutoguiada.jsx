// src/pages/RutaAutoguiada.jsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import Navbar from '../components/Navbar';
import { getLogrosDesbloqueados } from '../hooks/useLogros';

const RutaAutoguiada = () => {
  const { rutaId } = useParams();
  const navigate = useNavigate();
  const [rutaInfo, setRutaInfo] = useState(null);
  const [hitos, setHitos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [estadoLogros, setEstadoLogros] = useState(getLogrosDesbloqueados());
  const [mostrarTranscripcionRuta, setMostrarTranscripcionRuta] = useState(false);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const rutaDoc = await getDoc(doc(db, 'rutas', rutaId));
        if (rutaDoc.exists()) {
          setRutaInfo({ id: rutaDoc.id, ...rutaDoc.data() });
        }

        const hitosRef = collection(db, 'hitos');
        const q = query(hitosRef, where('rutaId', '==', rutaId));
        const querySnapshot = await getDocs(q);
        const hitosData = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        hitosData.sort((a, b) => (a.orden || 0) - (b.orden || 0));

        setHitos(hitosData);
      } catch (error) {
        console.error('Error al cargar la ruta:', error);
      } finally {
        setCargando(false);
      }
    };
    obtenerDatos();
  }, [rutaId]);

  useEffect(() => {
    const refrescar = () => setEstadoLogros(getLogrosDesbloqueados());
    window.addEventListener('focus', refrescar);
    return () => window.removeEventListener('focus', refrescar);
  }, []);

  const handleEscanearQR = (hito) => {
    navigate(`/hito/${rutaId}/${hito.id}`);
  };

  if (cargando) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <p style={{ padding: '2rem', textAlign: 'center', color: '#d1d5db' }}>Cargando ruta...</p>
      </div>
    );
  }

  if (!rutaInfo) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <div style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
          <p style={{ color: '#fca5a5', marginBottom: '1.5rem' }}>Ruta no encontrada.</p>
          <Link to="/rutas" style={btnVolver}>← Volver a la vitrina</Link>
        </div>
      </div>
    );
  }

  const transcripcionRuta =
    rutaInfo.transcripcion ||
    rutaInfo.textoAudio ||
    `Transcripción de la audioguía: Bienvenido a ${rutaInfo.nombre}. ${rutaInfo.descripcion || ''}`;

  return (
    <div style={pageStyle}>
      <Navbar />

      <main style={{ padding: 'clamp(1rem, 4vw, 2rem)', maxWidth: '960px', margin: '0 auto', width: '100%' }}>
        {/* TARJETA DE CABECERA DE LA RUTA */}
        <section
          style={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #2e2e2e',
            borderLeft: '4px solid #7a1c24',
            borderRadius: '12px',
            padding: 'clamp(1.25rem, 4vw, 2.25rem)',
            marginTop: '1rem',
            marginBottom: '2.5rem',
            textAlign: 'center'
          }}
        >
          <p
            style={{
              color: '#d4a017',
              letterSpacing: '2px',
              fontSize: '0.78rem',
              fontWeight: 'bold',
              marginBottom: '0.75rem',
              textTransform: 'uppercase'
            }}
          >
            Ruta Autoguiada
          </p>

          <h1
            style={{
              fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)',
              lineHeight: '1.25',
              margin: '0 auto 1rem auto',
              fontWeight: '700',
              color: '#ffffff',
              maxWidth: '750px'
            }}
          >
            {rutaInfo.nombre}
          </h1>

          <p
            style={{
              color: '#d1d5db',
              lineHeight: '1.65',
              fontSize: '1rem',
              margin: '0 auto 1.5rem auto',
              maxWidth: '750px'
            }}
          >
            {rutaInfo.descripcion}
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
              marginBottom: rutaInfo.audioRuta ? '1.75rem' : 0
            }}
          >
            <span style={chipMeta}>
              ⏱️ {rutaInfo.duracion || rutaInfo.duracionEstimada || 'Duración por confirmar'}
            </span>
            <span style={chipMeta}>📍 {hitos.length} hitos</span>
          </div>

          {/* AUDIOGUÍA + ALTERNATIVA TEXTUAL (WCAG 2.2 AA) */}
          {rutaInfo.audioRuta && (
            <div
              style={{
                padding: '1rem 1.25rem',
                backgroundColor: '#222222',
                border: '1px solid #3a3a3a',
                borderRadius: '10px',
                textAlign: 'left'
              }}
            >
              <p
                style={{
                  fontWeight: 'bold',
                  marginBottom: '0.75rem',
                  color: '#9acd32',
                  fontSize: '0.92rem',
                  letterSpacing: '0.5px',
                  textAlign: 'center'
                }}
              >
                🎧 Audioguía de la ruta
              </p>

              <audio controls src={rutaInfo.audioRuta} style={{ width: '100%', borderRadius: '8px' }}>
                Tu navegador no soporta el elemento de audio.
              </audio>

              <div style={{ marginTop: '0.85rem', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => setMostrarTranscripcionRuta(!mostrarTranscripcionRuta)}
                  aria-expanded={mostrarTranscripcionRuta}
                  style={{
                    minHeight: '44px',
                    padding: '0.5rem 1rem',
                    backgroundColor: 'transparent',
                    color: '#d4a017',
                    border: '1px solid #d4a017',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                    fontWeight: '600'
                  }}
                >
                  {mostrarTranscripcionRuta ? '▲ Ocultar transcripción' : '📄 Ver transcripción textual'}
                </button>
              </div>

              {mostrarTranscripcionRuta && (
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: '#161616',
                    borderLeft: '3px solid #9acd32',
                    borderRadius: '6px',
                    color: '#e5e7eb',
                    fontSize: '0.92rem',
                    lineHeight: '1.65'
                  }}
                >
                  {transcripcionRuta}
                </div>
              )}
            </div>
          )}
        </section>

        {/* LISTADO DE HITOS */}
        <h2 style={{ marginTop: '2rem', marginBottom: '1.25rem', textAlign: 'center', color: '#9acd32' }}>
          Hitos de la ruta
        </h2>

        {hitos.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#9ca3af' }}>No hay hitos registrados para esta ruta todavía.</p>
        ) : (
          <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {hitos.map((hito, index) => {
              const visitado = estadoLogros.hitosVisitados.includes(`${rutaId}/${hito.id}`);
              const tituloHito = hito.nombre || hito.titulo || `Parada ${index + 1}`;

              return (
                <li
                  key={hito.id}
                  style={{
                    border: visitado ? '1px solid #6b8e23' : '1px solid #333',
                    padding: 'clamp(1.25rem, 3vw, 1.75rem)',
                    marginBottom: '1.25rem',
                    borderRadius: '10px',
                    backgroundColor: visitado ? '#182114' : '#1a1a1a',
                    textAlign: 'center',
                    position: 'relative'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.75rem',
                      gap: '0.5rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: '#262626',
                        color: '#d4a017',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        padding: '0.25rem 0.7rem',
                        borderRadius: '12px',
                        border: '1px solid #3f3f46'
                      }}
                    >
                      Parada {hito.orden || index + 1} de {hitos.length}
                    </span>

                    {visitado && (
                      <span
                        style={{
                          backgroundColor: '#4f6d2f',
                          color: '#ffffff',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          letterSpacing: '0.5px',
                          padding: '0.25rem 0.7rem',
                          borderRadius: '12px'
                        }}
                      >
                        ✓ VISITADO
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: '0.25rem 0 0.5rem', color: '#ffffff', fontSize: '1.2rem' }}>
                    {tituloHito}
                  </h3>
                  <p style={{ color: '#d1d5db', lineHeight: '1.6', marginBottom: '1rem' }}>
                    {hito.descripcion || hito.contenidoTexto}
                  </p>

                  {hito.contenidoImagenUrl && (
                    <img
                      src={hito.contenidoImagenUrl}
                      alt={tituloHito}
                      style={{
                        maxWidth: '100%',
                        height: 'auto',
                        borderRadius: '8px',
                        margin: '1rem auto',
                        display: 'block'
                      }}
                    />
                  )}

                  {hito.contenidoAudioUrl && (
                    <div style={{ margin: '1rem 0', textAlign: 'left' }}>
                      <audio controls src={hito.contenidoAudioUrl} style={{ width: '100%' }}>
                        Tu navegador no soporta el elemento de audio.
                      </audio>
                      {hito.transcripcion && (
                        <details style={{ marginTop: '0.5rem', color: '#d1d5db', fontSize: '0.88rem' }}>
                          <summary style={{ cursor: 'pointer', color: '#d4a017', fontWeight: '600' }}>
                            Ver transcripción del hito
                          </summary>
                          <p style={{ marginTop: '0.5rem', lineHeight: '1.55' }}>{hito.transcripcion}</p>
                        </details>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => handleEscanearQR(hito)}
                    style={{
                      minHeight: '44px',
                      padding: '0.65rem 1.4rem',
                      backgroundColor: visitado ? '#3f3f46' : '#4f6d2f',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      marginTop: '0.5rem',
                      fontWeight: 'bold',
                      fontSize: '0.95rem'
                    }}
                  >
                    {visitado ? '✓ Ver ficha del hito' : '📷 Escanear QR'}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: '2.5rem',
            marginBottom: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid #2e2e2e'
          }}
        >
          <Link to="/rutas" style={btnVolver}>
            ← Volver a la vitrina
          </Link>
        </div>
      </main>
    </div>
  );
};

const pageStyle = {
  fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
  color: '#ffffff',
  backgroundColor: '#0f0f0f',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column'
};

const chipMeta = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
  padding: '0.35rem 0.85rem',
  backgroundColor: '#252525',
  border: '1px solid #444',
  borderRadius: '20px',
  color: '#e5e7eb',
  fontSize: '0.9rem'
};

const btnVolver = {
  minHeight: '44px',
  padding: '0.75rem 2rem',
  backgroundColor: '#1a1a1a',
  border: '1px solid #444',
  color: '#ffffff',
  textDecoration: 'none',
  borderRadius: '8px',
  fontSize: '0.95rem',
  fontWeight: 'bold',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem'
};

export default RutaAutoguiada;