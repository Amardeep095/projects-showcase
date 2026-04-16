import axios from 'axios';

// Dev:  Vite proxy forwards /api → http://localhost:5000  (no env var needed)
// Prod: Set VITE_API_URL=https://folio-backend.onrender.com/api on Vercel
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  withCredentials: true,   // always send cookies (required for auth)
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    let msg = 'Something went wrong';

    if (err.code === 'ECONNABORTED') {
      msg = 'Request timed out — is the server running?';
    } else if (err.code === 'ERR_NETWORK' || !err.response) {
      msg = 'Cannot reach server — check your connection';
    } else {
      msg = err.response?.data?.error || err.message || msg;
    }

    return Promise.reject(new Error(msg));
  }
);

export default api;
