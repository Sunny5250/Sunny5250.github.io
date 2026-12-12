import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  optimizeDeps: { include: ['@ui-sdk/react/dialog', '@ui-sdk/react/alert-dialog', '@ui-sdk/react/toast'] },
  build: {
    rollupOptions: {
      output: {
        // Let returning readers reuse the framework across updates to the page.
        manualChunks: { react: ['react', 'react-dom/client'] },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
