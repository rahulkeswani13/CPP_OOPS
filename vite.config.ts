import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // BrowserRouter lesson URLs need root-based assets when opened directly.
  base: '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5222,
    strictPort: true,
  },
})
