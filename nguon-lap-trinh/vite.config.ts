import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ base: '/so-hanh-trinh/', plugins: [react()], server: { host: '127.0.0.1', proxy: { '/api': process.env.HANH_TRINH_API_URL || 'http://127.0.0.1:3000' } } });
