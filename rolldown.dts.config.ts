import { defineConfig } from 'rolldown'
import { dts } from 'rolldown-plugin-dts'

// Bundles every public type into a single dist/index.d.ts, so consumers get clean
// types whatever moduleResolution they use. Runs after `vite build`.
export default defineConfig({
  input: 'src/index.ts',
  external: [/^react($|\/)/, /^react-dom($|\/)/, /\.css$/],
  plugins: [dts({ tsconfig: 'tsconfig.build.json', dtsOnly: true })],
  output: { dir: 'dist' },
})
