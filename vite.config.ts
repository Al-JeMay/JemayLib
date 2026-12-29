/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds the package in library mode: two ES modules (dist/jemaylib.js and
// dist/date-range-picker.js) and one stylesheet (dist/style.css). The bundled type
// files are built afterwards by rolldown.dts.config.ts.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    lib: {
      entry: {
        jemaylib: 'src/index.ts',
        'date-range-picker': 'src/date-range-picker.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
      cssFileName: 'style',
    },
    rolldownOptions: {
      // React comes from the consumer's app. MUI, emotion and dayjs are dependencies of
      // jemaylib, so npm installs them for the app; they stay out of this bundle too.
      external: ['react', 'react-dom', 'react/jsx-runtime', /^@mui\//, /^@emotion\//, /^dayjs($|\/)/],
      output: {
        // Both entry points hold components that use hooks (Navbar, DateRangePicker), so Next.js App Router
        // must treat them as client modules. A directive in the source would be dropped by the bundler, so it
        // is added to every output file instead.
        banner: "'use client';",
      },
    },
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
