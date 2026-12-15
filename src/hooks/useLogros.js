// src/hooks/useLogros.js
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'casablanca_logros';

// Lee los logros desbloqueados del localStorage
export const getLogrosDesbloqueados = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : { hitosVisitados: [], logros: [] };
  } catch (error) {
    return { hitosVisitados: [], logros: [] };
  }
};

// Marca un hito como visitado y verifica si se completó la ruta
export const marcarHitoVisitado = (rutaId, hitoId, logroIdRuta, totalHitosRuta) => {
  const estado = getLogrosDesbloqueados();
  const claveHito = `${rutaId}/${hitoId}`;

  // 1. Agregar el hito si no está
  if (!estado.hitosVisitados.includes(claveHito)) {
    estado.hitosVisitados.push(claveHito);
  }

  // 2. Contar cuántos hitos de esta ruta se han visitado (usando includes para evitar errores)
  const hitosDeLaRuta = estado.hitosVisitados.filter(h => h.includes(rutaId));

  let logroNuevo = null;
  
  // 3. Si se completaron todos los hitos y no tiene el logro, se lo damos
  if (
    logroIdRuta &&
    !estado.logros.includes(logroIdRuta) &&
    hitosDeLaRuta.length >= totalHitosRuta
  ) {
    estado.logros.push(logroIdRuta);
    logroNuevo = logroIdRuta;
  }

  // 4. Guardar en localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));

  return {
    logroNuevo,
    hitosVisitados: hitosDeLaRuta.length,
    totalHitos: totalHitosRuta
  };
};

// Hook para usar en componentes que necesitan reaccionar a cambios
export const useLogros = () => {
  const [estado, setEstado] = useState(getLogrosDesbloqueados());

  useEffect(() => {
    const actualizar = () => setEstado(getLogrosDesbloqueados());
    window.addEventListener('storage', actualizar);
    return () => window.removeEventListener('storage', actualizar);
  }, []);

  return estado;
};

// Reinicia todo (útil para pruebas)
export const reiniciarLogros = () => {
  localStorage.removeItem(STORAGE_KEY);
};