import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En local la página vive en "/". Para GitHub Pages en un repo de proyecto
// (usuario.github.io/nombre-repo/) el workflow compila con BASE_PATH=/nombre-repo/.
// Si usas un repo usuario.github.io o un dominio propio, deja BASE_PATH vacío.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
})
