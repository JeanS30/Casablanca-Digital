// src/services/avatar.js
export const AVATARES = [
  { id: 'explorador', nombre: 'Explorador', imagen: '/avatares/explorador.png' },
  { id: 'enologo', nombre: 'Amante del Vino', imagen: '/avatares/enologo.png' },
  { id: 'naturaleza', nombre: 'Naturaleza', imagen: '/avatares/naturaleza.png' },
  { id: 'historiador', nombre: 'Historiador', imagen: '/avatares/historiador.png' },
  { id: 'costero', nombre: 'Costero', imagen: '/avatares/costero.png' },
  { id: 'sommelier', nombre: 'Sommelier', imagen: '/avatares/sommelier.png' },
  { id: 'vinatero', nombre: 'Viñatero', imagen: '/avatares/vinatero.png' },
  { id: 'barrica', nombre: 'Maestro Barrica', imagen: '/avatares/barrica.png' },
  { id: 'fotografo', nombre: 'Fotógrafo', imagen: '/avatares/fotografo.png' },
  { id: 'uva', nombre: 'Uvita', imagen: '/avatares/uva.png' },
  { id: 'zorro', nombre: 'Zorro', imagen: '/avatares/zorro.png' },
  { id: 'perro', nombre: 'Aventurero', imagen: '/avatares/perro.png' },
  { id: 'gato', nombre: 'Gato Viñatero', imagen: '/avatares/gato.png' },
  { id: 'buho', nombre: 'Búho Sabio', imagen: '/avatares/buho.png' },
  { id: 'ecoexplorador', nombre: 'Ecoexplorador', imagen: '/avatares/ecoexplorador.png' }
];

const STORAGE_KEY = 'casablanca_avatar';

export const getAvatarActual = () => {
  const idGuardado = localStorage.getItem(STORAGE_KEY);
  return AVATARES.find((a) => a.id === idGuardado) || AVATARES[0];
};

export const guardarAvatar = (id) => {
  localStorage.setItem(STORAGE_KEY, id);
  window.dispatchEvent(new Event('avatar-actualizado'));
}; 