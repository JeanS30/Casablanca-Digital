// src/pages/MisLogros.jsx
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getLogrosDesbloqueados } from '../hooks/useLogros';
import { AVATARES, getAvatarActual, guardarAvatar } from '../services/avatar';

// --- CORRECCIÓN AQUÍ: Asegúrate de que estos nombres coincidan con tus archivos en /public/imagenes/ ---
const IMAGENES_RUTA = {
  'casco-historico': '/imagenes/casco-historico.jpg', 
  'localidades-rurales': '/imagenes/rurales-costero.jpg', 
  'museo-casablanca': '/imagenes/museo-casablanca.jpg'
};
// -----------------------------------------------------------------------------------------------------

const PUNTOS_POR_HITO = 10;
const PUNTOS_POR_LOGRO = 100;

const MisLogros = () => {
  const [rutas, setRutas] = useState([]);
  const [logros, setLogros] = useState([]);
  const [hitosPorRuta, setHitosPorRuta] = useState({});
  const [estado] = useState(getLogrosDesbloqueados());
  const [cargando, setCargando] = useState(true);

  // Estado sincronizado del Avatar (US-05)
  const [avatarActual, setAvatarActual] = useState(() => getAvatarActual());
  const [mostrarSelectorAvatar, setMostrarSelectorAvatar] = useState(false);

  const handleSeleccionarAvatar = (avatar) => {
    guardarAvatar(avatar.id);
    setAvatarActual(avatar);
    setMostrarSelectorAvatar(false);
  };

  useEffect(() => {
    const cargar = async () => {
      try {
        const [rutasRes, hitosRes, logrosRes] = await Promise.allSettled([
          getDocs(collection(db, 'rutas')),
          getDocs(collection(db, 'hitos')),
          getDocs(collection(db, 'logros'))
        ]);

        const rutasData =
          rutasRes.status === 'fulfilled'
            ? rutasRes.value.docs.map((d) => ({ id: d.id, ...d.data() }))
            : [];

        const hitosData =
          hitosRes.status === 'fulfilled'
            ? hitosRes.value.docs.map((d) => ({ id: d.id, ...d.data() }))
            : [];

        let logrosData =
          logrosRes.status === 'fulfilled'
            ? logrosRes.value.docs.map((d) => ({ id: d.id, ...d.data() }))
            : [];

        if (logrosData.length === 0 && rutasData.length > 0) {
          logrosData = rutasData.map((r) => ({
            id: r.logroId || `logro-${r.id}`,
            nombre: `Maestro de ${r.nombre}`,
            descripcion: `Completa todos los hitos de ${r.nombre}.`,
            icono: '🏅',
            rutaId: r.id
          }));
        }

        const mapaHitos = {};
        hitosData.forEach((hito) => {
          if (hito.rutaId) {
            mapaHitos[hito.rutaId] = (mapaHitos[hito.rutaId] || 0) + 1;
          }
        });

        setRutas(rutasData);
        setLogros(logrosData);
        setHitosPorRuta(mapaHitos);
      } catch (error) {
        console.error('Error al cargar logros:', error);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const handleReiniciar = () => {
    if (
      window.confirm(
        '¿Seguro quieres reiniciar tu progreso? Se borrarán todos los hitos visitados y logros desbloqueados.'
      )
    ) {
      localStorage.removeItem('casablanca_logros');
      window.location.reload();
    }
  };

  const totalLogros = logros.length;
  const logrosObtenidos = estado.logros.length;
  const hitosTotales = Object.values(hitosPorRuta).reduce((a, b) => a + b, 0);
  const hitosVisitados = estado.hitosVisitados.length;
  const puntos = hitosVisitados * PUNTOS_POR_HITO + logrosObtenidos * PUNTOS_POR_LOGRO;
  const porcentajeGlobal = hitosTotales > 0 ? Math.round((hitosVisitados / hitosTotales) * 100) : 0;
  const nivel = logrosObtenidos + 1;

  const proximoLogroRuta = rutas.find(
    (r) => !estado.logros.includes(r.logroId || `logro-${r.id}`)
  );
  const proximoLogro = proximoLogroRuta
    ? logros.find(
        (l) => l.id === proximoLogroRuta.logroId || l.rutaId === proximoLogroRuta.id
      )
    : null;

  if (cargando) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <p style={{ padding: '2rem', textAlign: 'center', color: '#d1d5db' }}>
          Cargando logros...
        </p>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Navbar />

      {/* HERO con imagen de fondo */}
      <section
        style={{
          position: 'relative',
          padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem) 3rem',
          backgroundImage: 'url("/hero.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderBottom: '1px solid #222'
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.6) 60%, rgba(15,15,15,1) 100%)',
            zIndex: 0
          }}
        />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '1200px', margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.25rem',
              flexWrap: 'wrap',
              marginBottom: '1.5rem'
            }}
          >
            {/* AVATAR ILUSTRADO */}
            <button
              type="button"
              onClick={() => setMostrarSelectorAvatar(!mostrarSelectorAvatar)}
              aria-label="Cambiar avatar"
              title="Toca para cambiar tu avatar"
              style={{
                width: '88px',
                height: '88px',
                padding: 0,
                borderRadius: '50%',
                backgroundColor: '#1f1f1f',
                border: '3px solid #d4a017',
                cursor: 'pointer',
                position: 'relative',
                flexShrink: 0
              }}
            >
              <img
                src={avatarActual.imagen}
                alt={avatarActual.nombre}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: '-4px',
                  right: '-4px',
                  backgroundColor: '#7a1c24',
                  color: '#fff',
                  fontSize: '0.7rem',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  border: '1px solid #fff'
                }}
              >
                ✏️
              </span>
            </button>

            <div>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#fff' }}>Visitante</h2>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginTop: '0.35rem',
                  flexWrap: 'wrap'
                }}
              >
                <span style={{ color: '#d4a017', fontSize: '0.92rem', fontWeight: 'bold' }}>
                  {avatarActual.nombre} de Casablanca
                </span>
                <span
                  style={{
                    padding: '0.2rem 0.65rem',
                    backgroundColor: '#7a1c24',
                    color: '#fff',
                    fontSize: '0.75rem',
                    borderRadius: '10px',
                    fontWeight: 'bold'
                  }}
                >
                  Nivel {nivel}
                </span>
                <button
                  type="button"
                  onClick={() => setMostrarSelectorAvatar(!mostrarSelectorAvatar)}
                  style={{
                    minHeight: '36px',
                    padding: '0.25rem 0.75rem',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: '#f3f4f6',
                    border: '1px solid #555',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  {mostrarSelectorAvatar ? 'Cerrar avatares' : 'Cambiar avatar'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <MiniStat icono="⭐" valor={puntos} label="Puntos" />
                <MiniStat icono="🏆" valor={logrosObtenidos} label="Insignias" />
                <MiniStat icono="📍" valor={hitosVisitados} label="Hitos visitados" />
              </div>
            </div>
          </div>

          {/* SELECTOR DE AVATARES ILUSTRADOS (US-05) */}
          {mostrarSelectorAvatar && (
            <div
              style={{
                backgroundColor: 'rgba(20, 20, 20, 0.95)',
                border: '1px solid #d4a017',
                borderRadius: '12px',
                padding: '1.25rem',
                marginBottom: '1.5rem'
              }}
            >
              <p style={{ margin: '0 0 0.85rem', fontSize: '0.92rem', color: '#f3f4f6', fontWeight: '600' }}>
                Elige tu avatar de recorrido (se guarda en tu dispositivo, sin registro):
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {AVATARES.map((av) => {
                  const seleccionado = av.id === avatarActual.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => handleSeleccionarAvatar(av)}
                      style={{
                        minHeight: '52px',
                        padding: '0.45rem 0.9rem',
                        borderRadius: '12px',
                        border: seleccionado ? '2px solid #d4a017' : '1px solid #444',
                        backgroundColor: seleccionado ? 'rgba(212, 160, 23, 0.2)' : '#1a1a1a',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        fontWeight: seleccionado ? 'bold' : 'normal'
                      }}
                    >
                      <img
                        src={av.imagen}
                        alt={av.nombre}
                        style={{ width: '34px', height: '34px', borderRadius: '50%' }}
                      />
                      <span>{av.nombre}</span>
                      {seleccionado && <span style={{ color: '#d4a017' }}>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ marginTop: '1.5rem' }}>
            <h1
              style={{
                fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              🏆 Mis Logros
            </h1>
            <p style={{ color: '#d1d5db', marginTop: '0.5rem', fontSize: '1rem' }}>
              Cada lugar que visitas te acerca a descubrir el Valle de Casablanca.
            </p>
          </div>
        </div>
      </section>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: 'clamp(1rem, 4vw, 2rem)', width: '100%' }}>
        {/* TU PROGRESO */}
        <div
          style={{
            backgroundColor: '#141414',
            border: '1px solid #2a2a2a',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '2.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '1.3rem' }}>🎯</span>
            <div>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.1rem' }}>Tu progreso</h3>
              <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.85rem' }}>
                Completa las rutas y gana insignias simbólicas
              </p>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ height: '8px', backgroundColor: '#252525', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${porcentajeGlobal}%`,
                  height: '100%',
                  backgroundColor: '#d4a017',
                  transition: 'width 0.5s'
                }}
              />
            </div>
            <p style={{ color: '#9ca3af', fontSize: '0.82rem', marginTop: '0.5rem', marginBottom: 0 }}>
              {porcentajeGlobal}% completado
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
            <ProgresoItem icono="🗺️" valor={`${logrosObtenidos} / ${totalLogros}`} label="rutas completadas" />
            <ProgresoItem icono="📍" valor={`${hitosVisitados} / ${hitosTotales}`} label="hitos visitados" />
            <ProgresoItem icono="⭐" valor={puntos} label={`puntos · Nivel ${nivel}`} />
          </div>
        </div>

        {/* PROGRESO POR RUTA */}
        <section style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.3rem' }}>🗺️</span>
            <h2 style={{ margin: 0, fontSize: '1.45rem' }}>Progreso por ruta</h2>
          </div>
          <p style={{ color: '#9ca3af', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Explora, visita y completa cada ruta para desbloquear nuevas insignias.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {rutas.map((ruta) => {
              const totalRuta = hitosPorRuta[ruta.id] || 0;
              const visitadosRuta = estado.hitosVisitados.filter((h) => h.startsWith(`${ruta.id}/`)).length;
              const completada = ruta.logroId && estado.logros.includes(ruta.logroId);
              // Usamos la imagen de Firebase, o la local de respaldo
              const imagen = ruta.imagenRuta || IMAGENES_RUTA[ruta.id] || '/hero.jpg';

              return (
                <div
                  key={ruta.id}
                  style={{
                    backgroundColor: '#141414',
                    border: '1px solid #2a2a2a',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div
                    style={{
                      height: '150px',
                      backgroundImage: `url("${imagen}")`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative'
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(15,15,15,0.95) 100%)'
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        padding: '0.3rem 0.75rem',
                        backgroundColor: 'rgba(0,0,0,0.75)',
                        border: '1px solid #d4a017',
                        color: '#d4a017',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        borderRadius: '20px'
                      }}
                    >
                      {visitadosRuta}/{totalRuta}
                    </span>
                    {completada && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          padding: '0.3rem 0.75rem',
                          backgroundColor: '#4f6d2f',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          borderRadius: '20px'
                        }}
                      >
                        ✓ COMPLETADA
                      </span>
                    )}
                  </div>

                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', color: '#fff' }}>
                      {ruta.nombre}
                    </h3>
                    <p style={{ color: '#d1d5db', fontSize: '0.85rem', lineHeight: '1.5', flex: 1 }}>
                      {ruta.descripcion}
                    </p>
                    <Link
                      to={`/ruta/${ruta.id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '44px',
                        padding: '0.6rem 1rem',
                        backgroundColor: 'transparent',
                        color: '#d4a017',
                        textDecoration: 'none',
                        border: '1px solid #d4a017',
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                        marginTop: '1rem'
                      }}
                    >
                      Explorar ruta →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* GALERÍA DE INSIGNIAS */}
        <section style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.3rem' }}>🏅</span>
            <h2 style={{ margin: 0, fontSize: '1.45rem' }}>Galería de insignias</h2>
          </div>
          <p style={{ color: '#9ca3af', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Completa las rutas y desbloquea las 3 insignias simbólicas del Valle de Casablanca.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.25rem' }}>
            {logros.map((logro) => {
              const desbloqueado = estado.logros.includes(logro.id);
              const rutaAsociada = rutas.find(
                (r) => r.logroId === logro.id || r.id === logro.rutaId
              );
              const totalHitos = rutaAsociada ? hitosPorRuta[rutaAsociada.id] || 0 : 0;
              const visitadosLogro = rutaAsociada
                ? estado.hitosVisitados.filter((h) => h.startsWith(`${rutaAsociada.id}/`)).length
                : 0;

              return (
                <div
                  key={logro.id}
                  style={{
                    padding: '1.5rem',
                    textAlign: 'center',
                    backgroundColor: '#141414',
                    border: desbloqueado ? '1px solid #d4a017' : '1px solid #2a2a2a',
                    borderRadius: '12px',
                    opacity: desbloqueado ? 1 : 0.8
                  }}
                >
                  <div
                    style={{
                      width: '84px',
                      height: '84px',
                      borderRadius: '50%',
                      margin: '0 auto 1rem auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2.3rem',
                      backgroundColor: desbloqueado ? 'rgba(212, 160, 23, 0.15)' : '#1a1a1a',
                      border: desbloqueado ? '2px solid #d4a017' : '2px solid #333',
                      filter: desbloqueado ? 'none' : 'grayscale(100%)'
                    }}
                  >
                    {logro.icono || '🏅'}
                  </div>

                  <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1rem', color: desbloqueado ? '#fff' : '#d1d5db' }}>
                    {logro.nombre}
                  </h3>

                  {logro.descripcion && (
                    <p style={{ color: '#9ca3af', fontSize: '0.8rem', margin: '0 0 0.75rem 0', lineHeight: '1.4' }}>
                      {logro.descripcion}
                    </p>
                  )}

                  <div style={{ height: '5px', backgroundColor: '#252525', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.6rem' }}>
                    <div
                      style={{
                        width: `${totalHitos > 0 ? (visitadosLogro / totalHitos) * 100 : 0}%`,
                        height: '100%',
                        backgroundColor: '#d4a017'
                      }}
                    />
                  </div>

                  <p style={{ color: '#9ca3af', fontSize: '0.8rem', margin: '0 0 0.5rem 0' }}>
                    {visitadosLogro} / {totalHitos} hitos
                  </p>

                  <p
                    style={{
                      color: desbloqueado ? '#d4a017' : '#9ca3af',
                      fontSize: '0.82rem',
                      margin: 0,
                      fontWeight: 'bold'
                    }}
                  >
                    {desbloqueado ? '✓ Desbloqueada' : '🔒 Bloqueada'}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* TU PRÓXIMO LOGRO */}
        {proximoLogro && proximoLogroRuta && (
          <section
            style={{
              backgroundColor: '#141414',
              border: '1px solid #d4a017',
              borderRadius: '12px',
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              alignItems: 'stretch'
            }}
          >
            <div
              style={{
                minHeight: '160px',
                backgroundImage: `url("${proximoLogroRuta.imagenRuta || IMAGENES_RUTA[proximoLogroRuta.id] || '/hero.jpg'}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.2rem' }}>🎯</span>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#fff' }}>Tu próximo logro</h3>
              </div>
              <p style={{ color: '#d4a017', fontWeight: 'bold', margin: '0 0 0.35rem 0' }}>
                {proximoLogro.nombre}
              </p>
              <p style={{ color: '#d1d5db', fontSize: '0.9rem', margin: '0 0 1rem 0' }}>
                {proximoLogro.descripcion}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 140px' }}>
                  <div style={{ height: '6px', backgroundColor: '#252525', borderRadius: '3px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(estado.hitosVisitados.filter((h) => h.startsWith(`${proximoLogroRuta.id}/`)).length / (hitosPorRuta[proximoLogroRuta.id] || 1)) * 100}%`,
                        height: '100%',
                        backgroundColor: '#d4a017'
                      }}
                    />
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: '0.78rem', margin: '0.4rem 0 0 0' }}>
                    {estado.hitosVisitados.filter((h) => h.startsWith(`${proximoLogroRuta.id}/`)).length} / {hitosPorRuta[proximoLogroRuta.id] || 0} hitos
                  </p>
                </div>
                <Link
                  to={`/ruta/${proximoLogroRuta.id}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '44px',
                    padding: '0.65rem 1.25rem',
                    backgroundColor: '#7a1c24',
                    color: '#fff',
                    textDecoration: 'none',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Continuar ruta →
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* BOTÓN REINICIAR */}
        <div style={{ textAlign: 'center', marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #222' }}>
          <button
            onClick={handleReiniciar}
            style={{
              minHeight: '44px',
              padding: '0.6rem 1.5rem',
              backgroundColor: 'transparent',
              color: '#9ca3af',
              border: '1px solid #444',
              borderRadius: '8px',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            🔄 Reiniciar progreso (para pruebas)
          </button>
        </div>
      </main>

      <footer
        style={{
          padding: '1.5rem',
          textAlign: 'center',
          color: '#9ca3af',
          fontSize: '0.8rem',
          borderTop: '1px solid #222',
          marginTop: '2rem'
        }}
      >
        <p style={{ margin: 0 }}>Valle de Casablanca © 2026 | Valparaíso, Chile</p>
      </footer>
    </div>
  );
};

const pageStyle = {
  minHeight: '100vh',
  backgroundColor: '#0f0f0f',
  color: '#fff',
  fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
  display: 'flex',
  flexDirection: 'column'
};

const MiniStat = ({ icono, valor, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
    <span style={{ fontSize: '1.1rem' }}>{icono}</span>
    <div>
      <p style={{ margin: 0, fontWeight: 'bold', color: '#fff', fontSize: '1rem' }}>{valor}</p>
      <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.75rem' }}>{label}</p>
    </div>
  </div>
);

const ProgresoItem = ({ icono, valor, label }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '1rem',
      backgroundColor: '#1a1a1a',
      borderRadius: '10px',
      border: '1px solid #252525'
    }}
  >
    <span style={{ fontSize: '1.5rem' }}>{icono}</span>
    <div>
      <p style={{ margin: 0, fontWeight: 'bold', color: '#fff', fontSize: '1.2rem' }}>{valor}</p>
      <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.8rem' }}>{label}</p>
    </div>
  </div>
);

export default MisLogros;