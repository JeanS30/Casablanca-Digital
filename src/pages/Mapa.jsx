// src/pages/Mapa.jsx
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import Navbar from '../components/Navbar';
import MapaInteractivo from '../components/MapaInteractivo';

const Mapa = () => {
  const [hitos, setHitos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarHitos = async () => {
      try {
        const snap = await getDocs(collection(db, 'hitos'));
        const datos = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((h) => h.lat && h.lng)
          .map((h) => ({
            id: h.id,
            rutaId: h.rutaId || 'casco-historico',
            nombre: h.nombre || h.titulo || 'Hito turístico',
            descripcion: h.descripcion || h.contenidoTexto || '',
            categoria: h.categoria || 'patrimonio',
            lat: Number(h.lat),
            lng: Number(h.lng),
            imagen: h.contenidoImagenUrl || h.imagen || '/hero.jpg'
          }));

        if (datos.length > 0) {
          setHitos(datos);
        }
      } catch (error) {
        console.error('Error al cargar hitos en el mapa:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarHitos();
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f0f0f',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Navbar />
      <main style={{ flex: 1 }}>
        {cargando ? (
          <p style={{ color: '#d1d5db', textAlign: 'center', padding: '2rem' }}>
            Cargando mapa del Valle de Casablanca...
          </p>
        ) : (
          <MapaInteractivo hitos={hitos.length > 0 ? hitos : undefined} />
        )}
      </main>
    </div>
  );
};

export default Mapa;