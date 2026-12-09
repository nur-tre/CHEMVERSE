import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', port: 5173,
    headers: { 'Cache-Control': 'no-store' },
    proxy: { '/api': 'http://localhost:5000' },
  },
  build: {
    rollupOptions: { output: { manualChunks: { three: ['three', '@react-three/fiber', '@react-three/drei'], motion: ['framer-motion', 'gsap'], react: ['react', 'react-dom', 'react-router-dom'] } } },
  },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/tests/setup.js', exclude: ['tests/e2e/**'] },
});
