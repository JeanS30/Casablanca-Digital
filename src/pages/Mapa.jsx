// src/pages/Mapa.jsx
import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import Navbar from '../components/Navbar';
import MapaInteractivo from '../components/MapaInteractivo';

const Mapa = () => {
  const [hitosFirebase, setHitosFirebase] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const traerHitos = useCallback(async () => {
    setCargando(true);
    setErrorCarga('');

    try {
      const querySnapshot = await getDocs(collection(db, 'hitos'));

      const datos = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          lat: parseFloat(data.latitud ?? data.lat),
          lng: parseFloat(data.longitud ?? data.lng)
        };
      });

      setHitosFirebase(datos);
    } catch (error) {
      console.error('Error al traer los hitos de Firebase:', error);
      setErrorCarga('No pudimos cargar los puntos del mapa. Revisa tu conexión e intenta nuevamente.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    traerHitos();
  }, [traerHitos]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: '#121216',
        overflow: 'hidden'
      }}
    >
      <Navbar />

      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {cargando ? (
          <div
            style={{
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#ffffff'
            }}
          >
            <p style={{ fontSize: '1.05rem' }}>Cargando mapa y datos...</p>
          </div>
        ) : errorCarga ? (
          <div
            role="alert"
            style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
              padding: '1.5rem',
              textAlign: 'center',
              color: '#ffffff'
            }}
          >
            <p style={{ margin: 0, maxWidth: '420px', color: '#f3c6c6' }}>{errorCarga}</p>
            <button
              type="button"
              onClick={traerHitos}
              style={{
                minHeight: '44px',
                padding: '0.65rem 1.4rem',
                backgroundColor: '#6b1d28',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Reintentar
            </button>
          </div>
        ) : (
          <MapaInteractivo hitos={hitosFirebase} altura="100%" />
        )}
      </div>
    </div>
  );
};

export default Mapa;