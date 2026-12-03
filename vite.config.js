// vite.config.js : configuration de Vite, le build tool du projet.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// defineConfig aide l'éditeur à proposer les options.
// Le plugin react active le support de la syntaxe JSX et le rechargement à chaud (HMR).
export default defineConfig({
  plugins: [react()],
});
