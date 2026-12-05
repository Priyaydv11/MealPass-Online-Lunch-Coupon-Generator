import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const api = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } });

const KEYS = ['mealpass_access', 'mealpass_refresh', 'mealpass_user'];
let refreshing = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mealpass_access');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const original = error.config;
    const refresh = localStorage.getItem('mealpass_refresh');

    if (status === 401 && original && !original._retry && refresh) {
      original._retry = true;
      try {
        refreshing = refreshing || axios
          .post(`${baseURL}/auth/token/refresh/`, { refresh })
          .finally(() => { refreshing = null; });
        const { data } = await refreshing;
        localStorage.setItem('mealpass_access', data.access);
        if (data.refresh) localStorage.setItem('mealpass_refresh', data.refresh);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        // refresh token invalid/expired -> fall through to logout
      }
    }
    if (status === 401) {
      KEYS.forEach((k) => localStorage.removeItem(k));
      window.dispatchEvent(new Event('mealpass:logout'));
    }
    return Promise.reject(error);
  }
);

export default api;
