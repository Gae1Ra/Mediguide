// ─── URL base del backend ─────────────────────────────────────────────────────
// En desarrollo web:  VITE_API_URL=http://localhost:3001
// En desarrollo móvil: VITE_API_URL=http://192.168.1.X:3001  ← IP de tu PC
// En producción:      VITE_API_URL=https://tu-dominio.com

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default API_URL;