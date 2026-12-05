import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
const KEYS = ['mealpass_access', 'mealpass_refresh', 'mealpass_user'];

function readUser() {
  try {
    if (!localStorage.getItem('mealpass_access')) return null;
    const raw = localStorage.getItem('mealpass_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('mealpass:logout', onLogout);

    if (localStorage.getItem('mealpass_access')) {
      api
        .get('/auth/profile/')
        .then(({ data }) => {
          localStorage.setItem('mealpass_user', JSON.stringify(data));
          setUser(data);
        })
        .catch(() => {
          // Handled by api interceptor on 401; keep cached user on transient network errors.
        });
    }

    return () => window.removeEventListener('mealpass:logout', onLogout);
  }, []);

  const save = (data) => {
    const u = data.user || data;
    if (data.access) localStorage.setItem('mealpass_access', data.access);
    if (data.refresh) localStorage.setItem('mealpass_refresh', data.refresh);
    localStorage.setItem('mealpass_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login/', { email, password });
    return save(data);
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register/', form);
    return save(data);
  };

  const logout = () => {
    setUser(null);
    KEYS.forEach((k) => localStorage.removeItem(k));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
