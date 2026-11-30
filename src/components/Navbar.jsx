// src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { pathname } = useLocation();

  const esActiva = (ruta) => {
    if (ruta === '/') return pathname === '/';
    return pathname.startsWith(ruta);
  };

  return (
    <>
      {/* BARRA SUPERIOR (Escritorio completa / Móvil solo marca) */}
      <header className="navbar-top">
        <Link to="/" className="navbar-brand">
          <img
            src="/logo.png"
            alt="Logo Valle de Casablanca"
            className="navbar-logo"
          />
          <div className="navbar-brand-text">
            <span className="navbar-title">Casablanca</span>
            <span className="navbar-subtitle">Digital</span>
          </div>
        </Link>

        {/* Enlaces visibles solo en escritorio */}
        <nav className="navbar-desktop-links" aria-label="Navegación principal">
          <Link to="/" className={`nav-link ${esActiva('/') ? 'active' : ''}`}>
            Inicio
          </Link>
          <Link to="/rutas" className={`nav-link ${esActiva('/rutas') || esActiva('/ruta') ? 'active' : ''}`}>
            Vitrina
          </Link>
          <Link to="/mapa" className={`nav-link ${esActiva('/mapa') ? 'active' : ''}`}>
            Mapa
          </Link>
          <Link to="/mis-logros" className={`nav-link ${esActiva('/mis-logros') ? 'active' : ''}`}>
            🏆 Mis Logros
          </Link>
          <Link to="/perfilamiento" className="nav-cta">
            Encuesta
          </Link>
        </nav>
      </header>

      {/* MENÚ INFERIOR FIJO (Solo visible en celulares <= 768px) */}
      <nav className="navbar-bottom" aria-label="Navegación móvil">
        <Link to="/" className={`bottom-link ${esActiva('/') ? 'active' : ''}`}>
          <span className="bottom-icon" aria-hidden="true">🏠</span>
          <span>Inicio</span>
        </Link>
        <Link to="/rutas" className={`bottom-link ${esActiva('/rutas') || esActiva('/ruta') ? 'active' : ''}`}>
          <span className="bottom-icon" aria-hidden="true">🧭</span>
          <span>Vitrina</span>
        </Link>
        <Link to="/mapa" className={`bottom-link ${esActiva('/mapa') ? 'active' : ''}`}>
          <span className="bottom-icon" aria-hidden="true">🗺️</span>
          <span>Mapa</span>
        </Link>
        <Link to="/mis-logros" className={`bottom-link ${esActiva('/mis-logros') ? 'active' : ''}`}>
          <span className="bottom-icon" aria-hidden="true">🏆</span>
          <span>Logros</span>
        </Link>
        <Link to="/perfilamiento" className={`bottom-link ${esActiva('/perfilamiento') ? 'active' : ''}`}>
          <span className="bottom-icon" aria-hidden="true">📝</span>
          <span>Encuesta</span>
        </Link>
      </nav>
    </>
  );
};

export default Navbar;