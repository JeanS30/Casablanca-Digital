// src/pages/Mapa.jsx
import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import MapaInteractivo from '../components/MapaInteractivo';

const Mapa = () => {
  const [hitosFirebase, setHitosFirebase] = useState([]);
  const [cargando, setCargando] = useState(true);
  
  // Estado para mostrar el detalle sin cambiar de URL
  const [hitoDetalle, setHitoDetalle] = useState(null);

  useEffect(() => {
    const traerHitos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'hitos')); 
        
        const datos = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            // Mapeamos 'latitud' y 'longitud' de Firebase a 'lat' y 'lng' para Leaflet
            lat: parseFloat(data.latitud), 
            lng: parseFloat(data.longitud)
          };
        });
        
        setHitosFirebase(datos);
      } catch (error) {
        console.error("Error al traer los hitos de Firebase: ", error);
      } finally {
        setCargando(false);
      }
    };

    traerHitos();
  }, []);

  if (cargando) {
    return (
      <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a1a', color: '#fff' }}>
        <h2>Cargando mapa y datos...</h2>
      </div>
    );
  }

  return (
    <div>
      {hitoDetalle ? (
        /* Vista de detalle sin cambiar la URL */
        <div style={{ padding: '2rem', color: '#fff', minHeight: '100vh', backgroundColor: '#111' }}>
          <button 
            onClick={() => setHitoDetalle(null)}
            style={{ marginBottom: '1rem', padding: '0.5rem 1rem', cursor: 'pointer', backgroundColor: '#6b1d28', color: '#fff', border: 'none', borderRadius: '5px' }}
          >
            ← Volver al Mapa
          </button>
          <h1>{hitoDetalle.nombre}</h1>
          {hitoDetalle.imagen && (
            <img 
              src={hitoDetalle.imagen} 
              alt={hitoDetalle.nombre} 
              style={{ maxWidth: '400px', borderRadius: '10px', marginBottom: '1rem' }} 
            />
          )}
          <p>{hitoDetalle.descripcion}</p>
          {/* Aquí puedes agregar más campos de tu Firebase si los tienes */}
        </div>
      ) : (
        /* Vista del Mapa */
        <MapaInteractivo 
          hitos={hitosFirebase} 
          onVerHito={(hito) => setHitoDetalle(hito)} 
        />
      )}
    </div>
  );
};

export default Mapa;