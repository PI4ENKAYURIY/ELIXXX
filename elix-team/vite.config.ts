import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// У режимі розробки Vite працює на :5173 і проксує /api та /uploads на Express (:3001).
const API = 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // доступ з локальної мережі
    port: 5173,
    proxy: { '/api': API, '/uploads': API, '/maps': API },
  },
});
