// src/pages/RutaAutoguiada.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import Navbar from '../components/Navbar';
import { getLogrosDesbloqueados } from '../hooks/useLogros';

const RutaAutoguiada = () => {
  const { rutaId } = useParams();
  const [ruta, setRuta] = useState(null);
  const [hitos, setHitos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  
  // Estados para el reproductor de audio
  const [leyendo, setLeyendo] = useState(false);

  useEffect(() => {
    const cargarRutaYHitos = async () => {
      try {
        setCargando(true);
        setError(null);

        // 1. Cargar datos de la ruta
        const rutaRef = doc(db, 'rutas', rutaId);
        const rutaSnap = await getDoc(rutaRef);

        if (!rutaSnap.exists()) {
          throw new Error("La ruta no existe.");
        }
        
        const dataRuta = { id: rutaSnap.id, ...rutaSnap.data() };
        setRuta(dataRuta);

        // 2. Cargar los hitos de esta ruta
        const q = query(collection(db, 'hitos'), where("rutaId", "==", rutaId));
        const querySnapshot = await getDocs(q);
        const hitosData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Ordenar los hitos por un campo 'orden' si lo tienes, si no, por nombre
        hitosData.sort((a, b) => (a.orden || 0) - (b.orden || 0));
        
        setHitos(hitosData);

      } catch (err) {
        console.error("Error al cargar la ruta:", err);
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarRutaYHitos();
  }, [rutaId]);

  // Función para leer en voz alta la introducción de la ruta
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
        <Link to="/vitrina" style={{ color: '#b8860b' }}>← Volver a la vitrina</Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#121212', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
      <Navbar />

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
        
        {/* --- ENCABEZADO ENRIQUECIDO --- */}
        <div style={{ 
          backgroundColor: '#1a1a1a', 
          border: '1px solid #333', 
          borderRadius: '12px', 
          padding: '2rem', 
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          <p style={{ color: '#d4a017', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '0.5rem' }}>
            RUTA AUTOGUIADA
          </p>
          <h1 style={{ fontSize: '2rem', margin: '0 0 1rem 0', color: '#fff' }}>{ruta.nombre}</h1>
          <p style={{ color: '#ccc', fontSize: '1rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            {ruta.descripcion}
          </p>

          {/* Nuevos datos útiles para el turista */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: '1.5rem', 
            flexWrap: 'wrap',
            marginBottom: '1.5rem',
            color: '#9ca3af',
            fontSize: '0.9rem'
          }}>
            <span>⏱️ Duración: {ruta.duracion || '45 min aprox.'}</span>
            <span>📍 {hitos.length} hitos</span>
            <span>🚶 Apto para caminar</span>
          </div>

          {/* Reproductor de Audio General de la Ruta */}
          <div style={{ 
            backgroundColor: '#252525', 
            borderRadius: '8px', 
            padding: '1.25rem',
            border: '1px solid #444'
          }}>
            <p style={{ margin: '0 0 0.75rem 0', fontWeight: 'bold', color: '#fff', fontSize: '0.95rem' }}>
              🎧 Audio de Bienvenida a la Ruta
            </p>
            <p style={{ margin: '0 0 1rem 0', color: '#aaa', fontSize: '0.85rem', lineHeight: '1.4' }}>
              Escucha una breve introducción sobre lo que encontrarás en este recorrido antes de comenzar.
            </p>
            <button 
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

        {/* --- LISTA DE HITOS --- */}
        <h2 style={{ color: '#d4a017', textAlign: 'center', fontSize: '1.5rem', marginBottom: '1.5rem' }}>
          Hitos de la ruta
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {hitos.map((hito, index) => (
            <div 
              key={hito.id}
              style={{ 
                backgroundColor: '#1a1a1a', 
                border: '1px solid #333', 
                borderRadius: '10px', 
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative'
              }}
            >
              {/* Etiqueta de número de hito */}
              <span style={{ 
                position: 'absolute', 
                top: '15px', 
                left: '15px', 
                backgroundColor: '#333', 
                color: '#d4a017', 
                fontSize: '0.75rem', 
                fontWeight: 'bold',
                padding: '0.2rem 0.6rem',
                borderRadius: '12px'
              }}>
                Hito {index + 1} de {hitos.length}
              </span>

              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: '#fff', marginTop: '1rem' }}>
                {hito.nombre}
              </h3>
              <p style={{ color: '#ccc', fontSize: '0.9rem', marginBottom: '1rem', maxWidth: '600px' }}>
                {hito.descripcion}
              </p>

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
                Escuchar en el lugar →
              </Link>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/vitrina" style={{ color: '#b8860b', textDecoration: 'none', fontWeight: 'bold' }}>
            ← Volver a todas las rutas
          </Link>
        </div>

      </div>
    </div>
  );
};

export default RutaAutoguiada;