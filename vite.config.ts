/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds the package in library mode: one ES module (dist/jemaylib.js) and one
// stylesheet (dist/style.css). The bundled type file (dist/index.d.ts) is built
// afterwards by rolldown.dts.config.ts.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'jemaylib',
      cssFileName: 'style',
    },
    rolldownOptions: {
      // React comes from the consumer's app, never from this bundle.
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
