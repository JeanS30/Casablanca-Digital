// src/components/MapaInteractivo.jsx
import { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

const crearPin = (categoria) => {
  const estilos = {
    patrimonio: { bg: '#6b1d28', icono: '🏛️' },
    enoturismo: { bg: '#7a1c24', icono: '🍷' },
    naturaleza: { bg: '#4f6d2f', icono: '🌿' },
    costa: { bg: '#1d4e6b', icono: '🌊' }
  };

  const { bg, icono } = estilos[categoria] || estilos.patrimonio;

  return L.divIcon({
    className: 'pin-personalizado',
    html: `
      <div style="
        background-color: ${bg};
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 3px solid #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.4);
      ">
        ${icono}
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });
};

const HITOS_DEMO = [
  {
    id: 'parroquia-santa-barbara',
    rutaId: 'casco-historico',
    nombre: 'Parroquia Santa Bárbara',
    descripcion: 'Iglesia histórica de 1680 con altar de mármol en el centro de Casablanca.',
    categoria: 'patrimonio',
    lat: -33.3198,
    lng: -71.4075,
    imagen: '/hero.jpg'
  },
  {
    id: 'plaza-de-armas',
    rutaId: 'casco-historico',
    nombre: 'Plaza de Armas de Casablanca',
    descripcion: 'Punto de encuentro histórico rodeado de arquitectura patrimonial.',
    categoria: 'naturaleza',
    lat: -33.3206,
    lng: -71.4083,
    imagen: '/hero.jpg'
  },
  {
    id: 'vina-casas-del-bosque',
    rutaId: 'localidades-rurales',
    nombre: 'Viña Casas del Bosque',
    descripcion: 'Viña boutique en la zona más fría del valle, ideal para enoturismo.',
    categoria: 'enoturismo',
    lat: -33.3045,
    lng: -71.4342,
    imagen: '/hero.jpg'
  }
];

const MapaInteractivo = ({ hitos = HITOS_DEMO, altura = 'calc(100vh - 74px)' }) => {
  const [hitoSeleccionado, setHitoSeleccionado] = useState(null);

  return (
    <div style={{ position: 'relative', width: '100%', height: altura }}>
      {/* Tarjeta flotante superior */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          color: '#1a1a1a',
          padding: '0.75rem 1.25rem',
          borderRadius: '14px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
          textAlign: 'center',
          width: '90%',
          maxWidth: '340px'
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 'bold' }}>
          Explora el mapa
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#555' }}>
          Toca un pin para ver el detalle y acceder al hito
        </p>
      </div>

      {/* Mapa Leaflet */}
      <MapContainer
        center={[-33.3198, -71.4075]}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hitos.map((hito) => (
          <Marker
            key={hito.id}
            position={[hito.lat, hito.lng]}
            icon={crearPin(hito.categoria)}
            eventHandlers={{
              click: () => setHitoSeleccionado(hito)
            }}
          />
        ))}
      </MapContainer>

      {/* Tarjeta flotante inferior */}
      {hitoSeleccionado && (
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            backgroundColor: '#ffffff',
            color: '#1a1a1a',
            padding: '1rem',
            borderRadius: '16px',
            boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
            width: '92%',
            maxWidth: '420px'
          }}
        >
          <button
            onClick={() => setHitoSeleccionado(null)}
            aria-label="Cerrar tarjeta"
            style={{
              position: 'absolute',
              top: '10px',
              right: '12px',
              background: 'none',
              border: 'none',
              fontSize: '1.1rem',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ✕
          </button>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', marginBottom: '1rem' }}>
            <img
              src={hitoSeleccionado.imagen || '/hero.jpg'}
              alt={hitoSeleccionado.nombre}
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '10px',
                objectFit: 'cover',
                flexShrink: 0
              }}
            />
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 'bold' }}>
                {hitoSeleccionado.nombre}
              </h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#555', lineHeight: '1.35' }}>
                {hitoSeleccionado.descripcion}
              </p>
            </div>
          </div>

          <Link
            to={`/hito/${hitoSeleccionado.rutaId}/${hitoSeleccionado.id}`}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'center',
              padding: '0.8rem',
              backgroundColor: '#6b1d28',
              color: '#ffffff',
              textDecoration: 'none',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '0.95rem'
            }}
          >
            Ir al Hito
          </Link>
        </div>
      )}
    </div>
  );
};

export default MapaInteractivo;