// src/pages/PaginaHito.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import Navbar from '../components/Navbar';
import { marcarHitoVisitado, getLogrosDesbloqueados } from '../hooks/useLogros';

const PaginaHito = () => {
  const { rutaId, hitoId } = useParams();
  const [hito, setHito] = useState(null);
  const [otrosHitos, setOtrosHitos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [visitado, setVisitado] = useState(false);

  useEffect(() => {
    const cargarHito = async () => {
      try {
        setCargando(true);
        setError(null);

        const hitoRef = doc(db, 'hitos', hitoId);
        const hitoSnap = await getDoc(hitoRef);

        if (!hitoSnap.exists()) {
          throw new Error("El hito no existe en la base de datos.");
        }
        
        const dataHito = { id: hitoSnap.id, ...hitoSnap.data() };
        setHito(dataHito);

        // --- PARA DEBUG: Mira la consola del navegador (F12) ---
        console.log("DATOS RECIBIDOS DE FIREBASE:", dataHito);
        // -------------------------------------------------------

        const logrosActuales = getLogrosDesbloqueados();
        setVisitado(logrosActuales.hitosVisitados.includes(`${rutaId}/${hitoId}`));

        const q = query(collection(db, 'hitos'), where("rutaId", "==", rutaId));
        const querySnapshot = await getDocs(q);
        const todosLosHitos = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        setOtrosHitos(todosLosHitos.filter(h => h.id !== hitoId));

      } catch (err) {
        console.error("Error al cargar el hito:", err);
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarHito();
  }, [rutaId, hitoId]);

  const handleMarcarVisitado = () => {
    marcarHitoVisitado(rutaId, hitoId);
    setVisitado(true);
    alert("¡Hito marcado como visitado!");
  };

  if (cargando) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff' }}>
        <Navbar />
        <p style={{ padding: '2rem', textAlign: 'center' }}>Cargando información del hito...</p>
      </div>
    );
  }

  if (error || !hito) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff', textAlign: 'center', paddingTop: '4rem' }}>
        <Navbar />
        <h1 style={{ color: '#ff4d4d' }}>⚠️ No pudimos cargar este hito</h1>
        <p style={{ color: '#aaa' }}>{error || "Hito no encontrado."}</p>
        <Link to={`/ruta/${rutaId}`} style={{ display: 'inline-block', marginTop: '1rem', padding: '0.75rem 1.5rem', backgroundColor: '#b8860b', color: '#fff', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
          ← Volver a la ruta
        </Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
      <Navbar />

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
        
        <div style={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '12px', overflow: 'hidden', marginBottom: '2rem' }}>
          {hito.contenidoImagenUrl ? (
            <img src={hito.contenidoImagenUrl} alt={hito.nombre} style={{ width: '100%', height: '300px', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '200px', backgroundColor: '#252525', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
              Sin imagen disponible
            </div>
          )}
          
          <div style={{ padding: '2rem' }}>
            <p style={{ color: '#6b8e23', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Hito de la Ruta
            </p>
            <h1 style={{ fontSize: '2rem', marginTop: 0, marginBottom: '1rem', color: '#fff' }}>{hito.nombre}</h1>
            
            <p style={{ color: '#ccc', lineHeight: '1.7', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
              {hito.descripcion || hito.contenidoTexto || "Sin descripción disponible."}
            </p>

            {hito.contenidoAudioUrl && (
              <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#252525', borderRadius: '8px' }}>
                <p style={{ fontWeight: 'bold', color: '#b8860b', marginBottom: '0.5rem' }}>🎧 Audioguía del lugar</p>
                <audio controls src={hito.contenidoAudioUrl} style={{ width: '100%' }}>
                  Tu navegador no soporta el elemento de audio.
                </audio>
              </div>
            )}

            {/* ========================================== */}
            {/* BLOQUE DE RESEÑA E INFO LOGÍSTICA          */}
            {/* ========================================== */}
            <div style={{ marginBottom: '2rem' }}>
              
              {hito.resenaHistorica && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ color: '#6b8e23', fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    📖 Reseña Histórica
                  </h3>
                  <p style={{ color: '#bbb', lineHeight: '1.6', fontSize: '0.95rem', textAlign: 'justify', margin: 0 }}>
                    {hito.resenaHistorica}
                  </p>
                </div>
              )}

              {(hito.tiempoValparaiso || hito.tiempoSantiago) && (
                <div>
                  <h3 style={{ color: '#6b8e23', fontSize: '1.1rem', marginBottom: '0.8rem' }}>
                    🚗 ¿Cómo llegar?
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    
                    <div style={{ backgroundColor: '#252525', padding: '1rem', borderRadius: '8px', border: '1px solid #444' }}>
                      <h4 style={{ color: '#fff', fontSize: '0.95rem', margin: '0 0 0.5rem 0' }}>Desde Valparaíso</h4>
                      <p style={{ color: '#888', fontSize: '0.8rem', margin: '0 0 0.5rem 0' }}>Distancia: {hito.distanciaValparaiso || 'No especificada'}</p>
                      <p style={{ color: '#ccc', fontSize: '0.9rem', margin: 0, fontWeight: 'bold' }}>
                        ⏱️ {hito.tiempoValparaiso || 'No especificado'}
                      </p>
                    </div>
                    
                    <div style={{ backgroundColor: '#252525', padding: '1rem', borderRadius: '8px', border: '1px solid #444' }}>
                      <h4 style={{ color: '#fff', fontSize: '0.95rem', margin: '0 0 0.5rem 0' }}>Desde Santiago</h4>
                      <p style={{ color: '#888', fontSize: '0.8rem', margin: '0 0 0.5rem 0' }}>Distancia: {hito.distanciaSantiago || 'No especificada'}</p>
                      <p style={{ color: '#ccc', fontSize: '0.9rem', margin: 0, fontWeight: 'bold' }}>
                        ⏱️ {hito.tiempoSantiago || 'No especificado'}
                      </p>
                    </div>

                  </div>
                </div>
              )}
            </div>
            {/* ========================================== */}

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                onClick={handleMarcarVisitado}
                disabled={visitado}
                style={{
                  padding: '0.75rem 2rem',
                  backgroundColor: visitado ? '#444' : '#6b8e23',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: visitado ? 'not-allowed' : 'pointer',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  transition: 'background-color 0.2s'
                }}
              >
                {visitado ? '✓ Hito ya visitado' : '📍 Marcar como visitado'}
              </button>
            </div>
          </div>
        </div>

        {otrosHitos.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 style={{ fontSize: '1.5rem', textAlign: 'center', color: '#6b8e23', marginBottom: '1.5rem' }}>Otros hitos de esta ruta</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              {otrosHitos.map(otro => (
                <Link key={otro.id} to={`/hito/${rutaId}/${otro.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', padding: '1rem', transition: 'border 0.2s' }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', color: '#fff', fontSize: '1.1rem' }}>{otro.nombre}</h3>
                    <p style={{ margin: 0, color: '#aaa', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {otro.descripcion}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '3rem', marginBottom: '2rem' }}>
          <Link to={`/ruta/${rutaId}`} style={{ color: '#b8860b', textDecoration: 'none', fontWeight: 'bold' }}>
            ← Volver a la ruta
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PaginaHito;