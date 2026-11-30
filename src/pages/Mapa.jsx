// src/pages/Mapa.jsx
import Navbar from '../components/Navbar';
import MapaInteractivo from '../components/MapaInteractivo';

const Mapa = () => {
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
        <MapaInteractivo />
      </main>
    </div>
  );
};

export default Mapa;