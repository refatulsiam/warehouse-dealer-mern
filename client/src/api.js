import axios from 'axios';

// Vercel: relative /api (same origin). Local dev: Vite proxies /api to :5000.
// Set VITE_API_URL only if the API lives on a different origin.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.response.use(
  (r) => r,
  (e) => {
    const msg = e.response?.data?.error || e.message || 'নেটওয়ার্ক সমস্যা হয়েছে';
    return Promise.reject(new Error(msg));
  }
);

export const fmt = (n) => '৳' + (Number(n) || 0).toLocaleString('en-IN');
export const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

export default api;
