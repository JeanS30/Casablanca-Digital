// src/components/MapaInteractivo.jsx
import { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

const crearPin = (categoria) => {
  const estilos = {
    patrimonio: { bg: '#6b1d28', icono: '🏛️' },
    enoturismo: { bg: '#7a1c24', icono: '🍷' },
    naturaleza: { bg: '#4f6d2f', icono: '🌿' },
    costa: { bg: '#1d4e6b', icono: '🌊' },
    iglesia: { bg: '#4a3b32', icono: '⛪' },
    caleta: { bg: '#1b7a8c', icono: '🐟' }
  };

  // Si no hay categoría o no coincide, usa un ícono gris genérico
  const catLimpia = categoria ? categoria.toLowerCase() : 'default';
  const { bg, icono } = estilos[catLimpia] || { bg: '#555555', icono: '📍' };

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

const MapaInteractivo = ({ hitos = [], altura = 'calc(100vh - 74px)', onVerHito }) => {
  const [hitoSeleccionado, setHitoSeleccionado] = useState(null);

  // Si aún no cargan los datos de Firebase
  if (!hitos || hitos.length === 0) {
    return (
      <div style={{ height: altura, display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#1a1a1a', color: '#fff' }}>
        <p>Cargando hitos desde Firebase...</p>
      </div>
    );
  }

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
          Toca un pin para ver el detalle del hito
        </p>
      </div>

      {/* Mapa Leaflet */}
      <MapContainer
        center={[-33.3198, -71.4075]}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hitos.map((hito) => {
          // Validación para que no falle si falta una coordenada
          if (isNaN(hito.lat) || isNaN(hito.lng)) return null;

          return (
            <Marker
              key={hito.id}
              position={[hito.lat, hito.lng]}
              icon={crearPin(hito.categoria)}
              eventHandlers={{
                click: () => setHitoSeleccionado(hito)
              }}
            />
          );
        })}
      </MapContainer>

      {/* Tarjeta flotante inferior (Detalle del Hito) */}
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
            {/* Si no hay imagen en Firebase, muestra un cuadro gris con texto */}
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '10px',
                backgroundColor: '#eee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                overflow: 'hidden'
              }}
            >
              {hitoSeleccionado.imagen ? (
                <img
                  src={hitoSeleccionado.imagen}
                  alt={hitoSeleccionado.nombre}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span style={{ fontSize: '10px', color: '#888', textAlign: 'center' }}>Sin foto</span>
              )}
            </div>
            
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 'bold' }}>
                {hitoSeleccionado.nombre}
              </h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#555', lineHeight: '1.35' }}>
                {hitoSeleccionado.descripcion}
              </p>
            </div>
          </div>

          {/* Botón que reemplaza al Link para no usar URLs */}
          <button
            onClick={() => {
              if (onVerHito) {
                onVerHito(hitoSeleccionado);
              } else {
                alert("Falta conectar la función para ver el detalle");
              }
            }}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'center',
              padding: '0.8rem',
              backgroundColor: '#6b1d28',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '0.95rem'
            }}
          >
            Ver detalle del Hito
          </button>
        </div>
      )}
    </div>
  );
};

export default MapaInteractivo;