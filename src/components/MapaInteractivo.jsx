// src/components/MapaInteractivo.jsx
import { useState, useEffect, useMemo, useRef } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  CircleMarker,
  Circle,
  useMap
} from 'react-leaflet';
import L from 'leaflet';

const CASABLANCA_CENTER = [-33.3198, -71.4075];

const CATEGORY_STYLES = {
  patrimonio: { bg: '#6b1d28', icon: '🏛️', label: 'Patrimonio' },
  enoturismo: { bg: '#7a1c24', icon: '🍷', label: 'Enoturismo' },
  naturaleza: { bg: '#4f6d2f', icon: '🌿', label: 'Naturaleza' },
  costa: { bg: '#1d4e6b', icon: '🌊', label: 'Costa' },
  iglesia: { bg: '#4a3b32', icon: '⛪', label: 'Iglesia' },
  caleta: { bg: '#1b7a8c', icon: '🐟', label: 'Caleta' }
};

const LOCAL_HITO_IMAGES = {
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
const resolveHitoImage = (hito) => {
  if (!hito) return null;
  const rawPath =
    hito.imagen ||
    hito.imagenUrl ||
    hito.image ||
    hito.foto ||
    hito.img ||
    hito.urlImagen ||
    LOCAL_HITO_IMAGES[hito.id] ||
    '/hero.jpg';
  return encodeURI(rawPath);
};

const createCustomPin = (categoria, isSelected = false) => {
  const key = categoria ? categoria.toLowerCase().trim() : 'default';
  const { bg, icon } = CATEGORY_STYLES[key] || { bg: '#555555', icon: '📍' };
  const size = isSelected ? 46 : 38;
  const border = isSelected ? '3px solid #f5b942' : '3px solid #ffffff';

  return L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="
        background-color: ${bg};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: ${border};
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${isSelected ? 21 : 18}px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.45);
      ">
        ${icon}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
};

const formatDistance = (meters) => {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
};

const formatDuration = (seconds) => {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} h ${mins} min` : `${hours} h`;
};

const MapController = ({ validHitos, flyTarget, routeBounds, fitTrigger }) => {
  const map = useMap();
  const hasFittedInitially = useRef(false);

  useEffect(() => {
    if (validHitos.length === 0) return;
    if (!hasFittedInitially.current || fitTrigger > 0) {
      const bounds = L.latLngBounds(validHitos.map((h) => [h.lat, h.lng]));
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 14 });
      hasFittedInitially.current = true;
    }
  }, [validHitos, fitTrigger, map]);

  useEffect(() => {
    if (flyTarget && Number.isFinite(flyTarget.lat) && Number.isFinite(flyTarget.lng)) {
      map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom || 15, { duration: 0.8 });
    }
  }, [flyTarget, map]);

  useEffect(() => {
    if (routeBounds && routeBounds.length >= 2) {
      map.fitBounds(L.latLngBounds(routeBounds), { padding: [70, 70], maxZoom: 16 });
    }
  }, [routeBounds, map]);

  return null;
};

const MapActionControls = ({
  onLocateUser,
  isLocating,
  onRecenter,
  mapStyle,
  onToggleMapStyle
}) => {
  const map = useMap();

  const btnStyle = {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(20, 20, 24, 0.92)',
    color: '#ffffff',
    fontSize: '1.15rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.35)'
  };

  return (
    <div
      style={{
        position: 'absolute',
        right: '14px',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 500,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}
    >
      <button type="button" onClick={() => map.zoomIn()} aria-label="Acercar mapa" title="Acercar" style={btnStyle}>
        +
      </button>
      <button type="button" onClick={() => map.zoomOut()} aria-label="Alejar mapa" title="Alejar" style={btnStyle}>
        −
      </button>
      <button
        type="button"
        onClick={onLocateUser}
        disabled={isLocating}
        aria-label="Centrar en mi ubicación actual"
        title="Mi ubicación"
        style={{
          ...btnStyle,
          backgroundColor: isLocating ? '#1a73e8' : btnStyle.backgroundColor
        }}
      >
        {isLocating ? '⏳' : '🎯'}
      </button>
      <button type="button" onClick={onRecenter} aria-label="Ver todos los hitos de Casablanca" title="Ver todos los hitos" style={btnStyle}>
        🗺️
      </button>
      <button
        type="button"
        onClick={onToggleMapStyle}
        aria-label={mapStyle === 'standard' ? 'Cambiar a vista satélite' : 'Cambiar a vista mapa'}
        title={mapStyle === 'standard' ? 'Vista Satélite' : 'Vista Mapa'}
        style={{
          ...btnStyle,
          borderColor: mapStyle === 'satellite' ? '#f5b942' : 'rgba(255,255,255,0.15)'
        }}
      >
        {mapStyle === 'standard' ? '🛰️' : '🧭'}
      </button>
    </div>
  );
};

const MapaInteractivo = ({ hitos = [], altura = '100%' }) => {
  const [selectedHito, setSelectedHito] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [mapStyle, setMapStyle] = useState('standard');
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [flyTarget, setFlyTarget] = useState(null);
  const [fitTrigger, setFitTrigger] = useState(0);

  const [travelMode, setTravelMode] = useState('driving');
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  const validHitos = useMemo(() => {
    const salasInternasMaacas = [
      'maacas-hito-2',
      'maacas-hito-3',
      'maacas-hito-4',
      'maacas-hito-5'
    ];

    return hitos.filter(
      (h) =>
        Number.isFinite(h.lat) &&
        Number.isFinite(h.lng) &&
        !salasInternasMaacas.includes(h.id)
    );
    }, [hitos]);

  const availableCategories = useMemo(() => {
    const set = new Set();
    validHitos.forEach((h) => {
      if (h.categoria) set.add(h.categoria.toLowerCase().trim());
    });
    return Array.from(set);
  }, [validHitos]);

  const filteredHitos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return validHitos.filter((h) => {
      const cat = (h.categoria || '').toLowerCase().trim();
      const matchesCategory = selectedCategory === 'todos' || cat === selectedCategory;
      const matchesQuery =
        !query ||
        (h.nombre || '').toLowerCase().includes(query) ||
        (h.descripcion || '').toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [validHitos, searchQuery, selectedCategory]);

  const requestUserLocation = (onSuccessCallback) => {
    if (!navigator.geolocation) {
      setLocationError('Tu navegador no soporta geolocalización GPS.');
      return;
    }

    setIsLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setUserLocation(loc);
        setIsLocating(false);
        if (onSuccessCallback) {
          onSuccessCallback(loc);
        } else {
          setFlyTarget({ lat: loc.lat, lng: loc.lng, zoom: 15, ts: Date.now() });
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Activa el permiso de ubicación para trazar rutas desde tu posición.');
        } else {
          setLocationError('No pudimos obtener tu ubicación GPS. Intenta nuevamente.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const fetchRouteToHito = async (origin, destination, mode) => {
    setIsLoadingRoute(true);
    setLocationError('');

    try {
      const profile = mode === 'foot' ? 'foot' : 'driving';
      const url = `https://router.project-osrm.org/route/v1/${profile}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('OSRM service unavailable');

      const data = await response.json();
      if (!data.routes || data.routes.length === 0) throw new Error('No route found');

      const route = data.routes[0];
      const latLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      setRouteCoords(latLngs);
      setRouteInfo({
        distance: formatDistance(route.distance),
        duration: formatDuration(route.duration),
        isFallback: false
      });
    } catch {
      const directMeters = L.latLng(origin.lat, origin.lng).distanceTo(
        L.latLng(destination.lat, destination.lng)
      );
      setRouteCoords([
        [origin.lat, origin.lng],
        [destination.lat, destination.lng]
      ]);
      setRouteInfo({
        distance: formatDistance(directMeters),
        duration: 'Línea recta',
        isFallback: true
      });
    } finally {
      setIsLoadingRoute(false);
    }
  };

  const handleTraceRoute = (modeOverride) => {
    if (!selectedHito) return;
    const modeToUse = modeOverride || travelMode;

    if (userLocation) {
      fetchRouteToHito(userLocation, selectedHito, modeToUse);
    } else {
      requestUserLocation((loc) => fetchRouteToHito(loc, selectedHito, modeToUse));
    }
  };

  const handleSelectHito = (hito) => {
    setSelectedHito(hito);
    setImgFailed(false);
    setRouteCoords([]);
    setRouteInfo(null);
    setSearchQuery('');
    setFlyTarget({ lat: hito.lat, lng: hito.lng, zoom: 16, ts: Date.now() });
  };

  const handleClearRoute = () => {
    setRouteCoords([]);
    setRouteInfo(null);
  };

  const selectedImage = resolveHitoImage(selectedHito);
  const selectedCategoryInfo =
    CATEGORY_STYLES[(selectedHito?.categoria || '').toLowerCase().trim()] || {
      bg: '#2a2a32',
      icon: '📍'
    };

  if (!validHitos.length) {
    return (
      <div
        style={{
          height: altura,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#121216',
          color: '#fff'
        }}
      >
        <p>Cargando hitos desde Firebase...</p>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: altura, overflow: 'hidden' }}>
      {/* Buscador y filtros flotantes */}
      <div
        style={{
          position: 'absolute',
          top: '14px',
          left: '14px',
          right: '14px',
          zIndex: 500,
          maxWidth: '520px',
          margin: '0 auto',
          pointerEvents: 'none'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'rgba(20, 20, 24, 0.94)',
            border: '1px solid rgba(245, 185, 66, 0.35)',
            borderRadius: '14px',
            padding: '0.45rem 0.85rem',
            boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
            pointerEvents: 'auto'
          }}
        >
          <span aria-hidden="true" style={{ marginRight: '8px', fontSize: '1rem' }}>
            🔍
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar hito o atractivo en Casablanca..."
            aria-label="Buscar hito o atractivo en el mapa"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              fontSize: '0.92rem',
              outline: 'none',
              minHeight: '32px'
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              style={{
                background: 'none',
                border: 'none',
                color: '#bbb',
                cursor: 'pointer',
                fontSize: '1rem',
                padding: '4px 8px'
              }}
            >
              ✕
            </button>
          )}
        </div>

        {searchQuery.trim().length > 0 && (
          <div
            style={{
              marginTop: '6px',
              backgroundColor: 'rgba(20, 20, 24, 0.96)',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.12)',
              maxHeight: '220px',
              overflowY: 'auto',
              boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
              pointerEvents: 'auto'
            }}
          >
            {filteredHitos.length === 0 ? (
              <div style={{ padding: '0.75rem 1rem', color: '#aaa', fontSize: '0.85rem' }}>
                No se encontraron hitos para "{searchQuery}"
              </div>
            ) : (
              filteredHitos.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleSelectHito(h)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.7rem 1rem',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{h.nombre}</span>
                  <span style={{ fontSize: '0.75rem', color: '#f5b942' }}>
                    {h.categoria || 'Hito'}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '6px',
            marginTop: '8px',
            pointerEvents: 'auto'
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedCategory('todos')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600,
              backgroundColor: selectedCategory === 'todos' ? '#f5b942' : 'rgba(20,20,24,0.88)',
              color: selectedCategory === 'todos' ? '#141418' : '#ffffff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.25)'
            }}
          >
            Todos ({validHitos.length})
          </button>

          {availableCategories.map((cat) => {
            const styleInfo = CATEGORY_STYLES[cat] || { icon: '📍', label: cat };
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: '999px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  backgroundColor: active ? '#f5b942' : 'rgba(20,20,24,0.88)',
                  color: active ? '#141418' : '#ffffff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.25)'
                }}
              >
                {styleInfo.icon} {styleInfo.label}
              </button>
            );
          })}
        </div>

        {locationError && (
          <div
            role="alert"
            style={{
              marginTop: '6px',
              padding: '0.55rem 0.85rem',
              borderRadius: '10px',
              backgroundColor: 'rgba(139, 28, 42, 0.95)',
              color: '#fff',
              fontSize: '0.8rem',
              pointerEvents: 'auto'
            }}
          >
            {locationError}
          </div>
        )}
      </div>

      {/* Mapa Leaflet */}
      <MapContainer
        center={CASABLANCA_CENTER}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        {mapStyle === 'standard' ? (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        ) : (
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        )}

        <MapController
          validHitos={filteredHitos}
          flyTarget={flyTarget}
          routeBounds={routeCoords}
          fitTrigger={fitTrigger}
        />

        <MapActionControls
          onLocateUser={() => requestUserLocation()}
          isLocating={isLocating}
          onRecenter={() => {
            handleClearRoute();
            setFitTrigger((n) => n + 1);
          }}
          mapStyle={mapStyle}
          onToggleMapStyle={() =>
            setMapStyle((prev) => (prev === 'standard' ? 'satellite' : 'standard'))
          }
        />

        {userLocation && (
          <>
            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={Math.min(userLocation.accuracy || 50, 300)}
              pathOptions={{ color: '#1a73e8', fillColor: '#1a73e8', fillOpacity: 0.15, weight: 1 }}
            />
            <CircleMarker
              center={[userLocation.lat, userLocation.lng]}
              radius={8}
              pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }}
            />
          </>
        )}

        {routeCoords.length > 0 && (
          <Polyline
            positions={routeCoords}
            pathOptions={{
              color: '#1a73e8',
              weight: 5,
              opacity: 0.9,
              dashArray: routeInfo?.isFallback ? '8, 8' : undefined
            }}
          />
        )}

        {filteredHitos.map((hito) => (
          <Marker
            key={hito.id}
            position={[hito.lat, hito.lng]}
            icon={createCustomPin(hito.categoria, selectedHito?.id === hito.id)}
            eventHandlers={{
              click: () => handleSelectHito(hito)
            }}
          />
        ))}
      </MapContainer>

      {/* Tarjeta inferior */}
      {selectedHito && (
        <div
          style={{
            position: 'absolute',
            bottom: '18px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 500,
            backgroundColor: '#18181d',
            color: '#ffffff',
            border: '1px solid rgba(245, 185, 66, 0.35)',
            padding: '1rem',
            borderRadius: '16px',
            boxShadow: '0 10px 28px rgba(0,0,0,0.5)',
            width: '92%',
            maxWidth: '440px'
          }}
        >
          <button
            type="button"
            onClick={() => {
              setSelectedHito(null);
              handleClearRoute();
            }}
            aria-label="Cerrar tarjeta de hito"
            style={{
              position: 'absolute',
              top: '10px',
              right: '12px',
              background: 'none',
              border: 'none',
              fontSize: '1.15rem',
              cursor: 'pointer',
              color: '#aaa',
              minWidth: '32px',
              minHeight: '32px'
            }}
          >
            ✕
          </button>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', marginBottom: '0.9rem' }}>
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '12px',
                backgroundColor: selectedCategoryInfo.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.12)'
              }}
            >
              {selectedImage && !imgFailed ? (
                <img
                  src={selectedImage}
                  alt={selectedHito.nombre}
                  onError={() => setImgFailed(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span aria-hidden="true" style={{ fontSize: '2rem' }}>
                  {selectedCategoryInfo.icon}
                </span>
              )}
            </div>

            <div style={{ paddingRight: '22px' }}>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: '#f5b942',
                  marginBottom: '2px'
                }}
              >
                {selectedHito.categoria || 'Atractivo turístico'}
              </span>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.02rem', fontWeight: 'bold' }}>
                {selectedHito.nombre}
              </h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#ccc', lineHeight: '1.35' }}>
                {selectedHito.descripcion}
              </p>
            </div>
          </div>

          {routeInfo && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'rgba(26, 115, 232, 0.16)',
                border: '1px solid rgba(26, 115, 232, 0.45)',
                borderRadius: '10px',
                padding: '0.5rem 0.75rem',
                marginBottom: '0.75rem',
                fontSize: '0.82rem'
              }}
            >
              <span>
                <strong>{routeInfo.duration}</strong> · {routeInfo.distance}
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setTravelMode('driving');
                    handleTraceRoute('driving');
                  }}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: travelMode === 'driving' ? '#1a73e8' : '#2c2c34',
                    color: '#fff',
                    fontSize: '0.78rem'
                  }}
                >
                  🚗 En auto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTravelMode('foot');
                    handleTraceRoute('foot');
                  }}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: travelMode === 'foot' ? '#1a73e8' : '#2c2c34',
                    color: '#fff',
                    fontSize: '0.78rem'
                  }}
                >
                  🚶 Caminando
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleTraceRoute()}
              disabled={isLoadingRoute}
              style={{
                minHeight: '44px',
                padding: '0.6rem',
                backgroundColor: '#1a73e8',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.86rem'
              }}
            >
              {isLoadingRoute ? 'Calculando...' : '📍 Trazar ruta'}
            </button>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedHito.lat},${selectedHito.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                minHeight: '44px',
                padding: '0.6rem',
                backgroundColor: '#2a2a34',
                color: '#f5b942',
                border: '1px solid rgba(245, 185, 66, 0.4)',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.86rem',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              🧭 Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapaInteractivo;