// Manejamos token JWT, userId y username en un solo lugar.
// Todos los componentes que necesiten saber si el usuario está logueado deben usar este hook en lugar de acceder a localStorage directamente.

import { useState } from 'react';

export function useAuth() {
  const [user, setUser] = useState(() => {
    const token    = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const userId   = localStorage.getItem('userId');
    return token ? { token, username, userId } : null;
  });

  // Llamar después de login o signup exitoso
  const login = (data) => {
    localStorage.setItem('token',    data.token);
    localStorage.setItem('userId',   String(data.userId));
    localStorage.setItem('username', data.username);
    setUser({
      token:    data.token,
      userId:   String(data.userId),
      username: data.username,
    });
  };

  // Llamar al cerrar sesión
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    setUser(null);
  };

  return { user, login, logout };
}
