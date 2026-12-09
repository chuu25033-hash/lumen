import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' で相対パスにし、GitHub Pages のサブパス（/<repo>/）でもそのまま動くようにする
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });
