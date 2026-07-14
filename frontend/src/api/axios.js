import axios from "axios";

// Set VITE_API_URL in your .env file (frontend/.env) and in Vercel's
// environment variables when you deploy. Example:
//   VITE_API_URL=https://your-backend.onrender.com/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// Attach token from localStorage as a fallback for environments where
// cross-site cookies get blocked (Render + Vercel are different domains).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
