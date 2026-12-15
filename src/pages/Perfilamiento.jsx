// src/pages/Perfilamiento.jsx
import { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const TEXT_ONLY_FIELDS = new Set(['nacionalidad', 'motivacion']);

// Permite únicamente letras (con tildes/ñ) y espacios simples
const sanitizeOnlyLetters = (value) =>
  value
    .replace(/[^A-Za-zÁÉÍÓÚÜáéíóúüÑñ\s]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trimStart();

// Valida longitud mínima, presencia de vocales y bloquea repeticiones sin sentido (ej. "aaaa")
const isValidText = (value, minLen = 3) => {
  const clean = value.trim();
  if (clean.length < minLen) return false;
  if (!/[aeiouáéíóúü]/i.test(clean)) return false;
  if (/(.)\1{3,}/i.test(clean)) return false;
  return true;
};

const Perfilamiento = () => {
  const [formData, setFormData] = useState({
    nacionalidad: '',
    rangoEtario: '',
    genero: '',
    motivacion: ''
  });
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    const cleanValue = TEXT_ONLY_FIELDS.has(name) ? sanitizeOnlyLetters(value) : value;

    setFormData((prev) => ({ ...prev, [name]: cleanValue }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanNacionalidad = formData.nacionalidad.trim();
    const cleanMotivacion = formData.motivacion.trim();

    if (!cleanNacionalidad || !formData.rangoEtario || !formData.genero) {
      setErrorMsg('Por favor, completa todos los campos obligatorios marcados con (*).');
      return;
    }

    if (!isValidText(cleanNacionalidad, 3)) {
      setErrorMsg('Ingresa una nacionalidad válida (solo letras, mínimo 3 caracteres).');
      return;
    }

    if (cleanMotivacion !== '' && !isValidText(cleanMotivacion, 4)) {
      setErrorMsg('La motivación de viaje debe contener solo letras y ser legible.');
      return;
    }

    if (!aceptaPrivacidad) {
      setErrorMsg('Debes confirmar que participas voluntariamente antes de enviar.');
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        nacionalidad: cleanNacionalidad,
        rangoEtario: formData.rangoEtario,
        genero: formData.genero,
        motivacion: cleanMotivacion || 'No especificada'
      };

      // 1. Registro en base de datos NoSQL (Cloud Firestore)
      await addDoc(collection(db, 'encuestas'), {
        ...payload,
        fecha: new Date()
      });

      // 2. Registro en base de datos relacional (Cloud SQL PostgreSQL vía Cloud Function)
      const sqlEndpoint = import.meta.env.VITE_ENCUESTA_SQL_URL;
      if (sqlEndpoint) {
        const responseSql = await fetch(sqlEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!responseSql.ok) {
          const errData = await responseSql.json().catch(() => ({}));
          throw new Error(errData.error || 'No se pudo registrar en PostgreSQL.');
        }
      }

      setEnviado(true);
    } catch (error) {
      console.error('Error al guardar el perfil:', error);
      setErrorMsg('No pudimos guardar tus respuestas. Verifica tu conexión e inténtalo nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <main style={{ ...containerStyle, textAlign: 'center', paddingTop: '4rem' }}>
          <div style={cardStyle}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }} aria-hidden="true">✅</div>
            <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.75rem' }}>¡Gracias por participar!</h1>
            <p style={{ color: '#d1d5db', lineHeight: '1.6', marginBottom: '2rem' }}>
              Tus respuestas anónimas nos ayudarán a mejorar las rutas y la promoción turística de la comuna de Casablanca.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/rutas" style={btnPrimario}>
                Explorar Vitrina
              </Link>
              <Link to="/mapa" style={btnSecundario}>
                Ir al Mapa
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Navbar />

      <main style={containerStyle}>
        <Link to="/rutas" style={{ color: '#d4a017', textDecoration: 'none', fontWeight: '500', fontSize: '0.95rem' }}>
          ← Volver a la vitrina
        </Link>

        <h1 style={{ marginTop: '1rem', marginBottom: '0.5rem', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
          Encuesta de Perfil de Visitante
        </h1>
        <p style={{ color: '#d1d5db', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          Ayúdanos a conocer mejor a quienes visitan el Valle de Casablanca.
        </p>

        {/* AVISO DE PRIVACIDAD Y VOLUNTARIEDAD (US-04 / RNF-04) */}
        <section
          aria-label="Aviso de privacidad y voluntariedad"
          style={{
            backgroundColor: 'rgba(122, 28, 36, 0.18)',
            border: '1px solid #7a1c24',
            borderRadius: '10px',
            padding: '1rem 1.25rem',
            marginBottom: '1.75rem',
            fontSize: '0.9rem',
            lineHeight: '1.55',
            color: '#f3f4f6'
          }}
        >
          <strong style={{ color: '#d4a017', display: 'block', marginBottom: '0.35rem' }}>
            🔒 Información sobre privacidad y uso de datos
          </strong>
          Esta encuesta es <strong>100% voluntaria y anónima</strong>. No solicitamos tu nombre, RUT, correo ni datos que permitan identificarte. La información se utiliza únicamente con fines estadísticos para mejorar la oferta turística de la Municipalidad de Casablanca. Si prefieres no responder, puedes continuar usando la plataforma sin restricciones.
        </section>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label htmlFor="nacionalidad" style={labelStyle}>
              Nacionalidad <span style={{ color: '#d4a017' }}>*</span>
            </label>
            <input
              id="nacionalidad"
              name="nacionalidad"
              type="text"
              value={formData.nacionalidad}
              placeholder="Ej. Chilena, Argentina, Brasileña..."
              onChange={handleChange}
              maxLength={50}
              required
              style={inputStyle}
            />
            <small style={helperStyle}>Solo letras y espacios (sin números ni símbolos).</small>
          </div>

          <div>
            <label htmlFor="rangoEtario" style={labelStyle}>
              Rango de edad <span style={{ color: '#d4a017' }}>*</span>
            </label>
            <select
              id="rangoEtario"
              name="rangoEtario"
              value={formData.rangoEtario}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">Selecciona tu rango de edad</option>
              <option value="18-25">18 - 25 años</option>
              <option value="26-35">26 - 35 años</option>
              <option value="36-45">36 - 45 años</option>
              <option value="46-60">46 - 60 años</option>
              <option value="60+">Más de 60 años</option>
            </select>
          </div>

          <div>
            <label htmlFor="genero" style={labelStyle}>
              Género <span style={{ color: '#d4a017' }}>*</span>
            </label>
            <select
              id="genero"
              name="genero"
              value={formData.genero}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">Selecciona una opción</option>
              <option value="Femenino">Femenino</option>
              <option value="Masculino">Masculino</option>
              <option value="Otro">Otro</option>
              <option value="Prefiero no responder">Prefiero no responder</option>
            </select>
          </div>

          <div>
            <label htmlFor="motivacion" style={labelStyle}>
              Motivación de viaje <span style={{ color: '#9ca3af', fontWeight: 'normal' }}>(opcional)</span>
            </label>
            <input
              id="motivacion"
              name="motivacion"
              type="text"
              value={formData.motivacion}
              placeholder="Ej. Enoturismo, patrimonio, gastronomía, descanso..."
              onChange={handleChange}
              maxLength={200}
              style={inputStyle}
            />
            <small style={helperStyle}>Solo letras y espacios (opcional).</small>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              cursor: 'pointer',
              fontSize: '0.9rem',
              color: '#e5e7eb',
              marginTop: '0.25rem'
            }}
          >
            <input
              type="checkbox"
              checked={aceptaPrivacidad}
              onChange={(e) => {
                setAceptaPrivacidad(e.target.checked);
                if (errorMsg) setErrorMsg('');
              }}
              style={{ width: '20px', height: '20px', marginTop: '2px', accentColor: '#7a1c24', flexShrink: 0 }}
            />
            <span>
              Comprendo que mi participación es voluntaria y acepto el envío anónimo de estas respuestas con fines estadísticos.
            </span>
          </label>

          {errorMsg && (
            <div
              role="alert"
              style={{
                backgroundColor: 'rgba(220, 38, 38, 0.15)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                fontSize: '0.9rem'
              }}
            >
              ⚠️ {errorMsg}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <button
              type="submit"
              disabled={enviando}
              style={{
                ...btnPrimario,
                flex: '1 1 200px',
                opacity: enviando ? 0.7 : 1,
                cursor: enviando ? 'not-allowed' : 'pointer'
              }}
            >
              {enviando ? 'Enviando...' : 'Enviar Encuesta'}
            </button>

            <Link
              to="/rutas"
              style={{
                ...btnSecundario,
                flex: '1 1 180px'
              }}
            >
              Continuar sin responder
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
};

const pageStyle = {
  minHeight: '100vh',
  backgroundColor: '#0f0f0f',
  color: '#ffffff',
  display: 'flex',
  flexDirection: 'column'
};

const containerStyle = {
  padding: 'clamp(1.5rem, 4vw, 2.5rem) clamp(1rem, 4vw, 2rem)',
  width: '100%',
  maxWidth: '720px',
  margin: '0 auto'
};

const cardStyle = {
  backgroundColor: '#1a1a1a',
  border: '1px solid #2e2e2e',
  borderRadius: '14px',
  padding: '2.5rem 1.5rem'
};

const labelStyle = {
  display: 'block',
  marginBottom: '0.45rem',
  fontSize: '0.92rem',
  fontWeight: '600',
  color: '#f3f4f6'
};

const helperStyle = {
  display: 'block',
  marginTop: '0.35rem',
  fontSize: '0.78rem',
  color: '#9ca3af'
};

const inputStyle = {
  width: '100%',
  minHeight: '44px',
  padding: '0.7rem 0.9rem',
  borderRadius: '8px',
  border: '1px solid #3f3f46',
  backgroundColor: '#18181b',
  color: '#ffffff',
  fontSize: '0.95rem'
};

const btnPrimario = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '46px',
  padding: '0.75rem 1.5rem',
  backgroundColor: '#7a1c24',
  color: '#ffffff',
  border: 'none',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '1rem',
  fontWeight: 'bold'
};

const btnSecundario = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '46px',
  padding: '0.75rem 1.5rem',
  backgroundColor: 'transparent',
  color: '#e5e7eb',
  border: '1px solid #4b5563',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '0.95rem',
  fontWeight: '600'
};

export default Perfilamiento;