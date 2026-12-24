import { defineConfig } from 'rolldown'
import { dts } from 'rolldown-plugin-dts'

// Bundles the public types into dist/index.d.ts and dist/date-range-picker.d.ts, so consumers get clean
// types whatever moduleResolution they use. Runs after `vite build`.
export default defineConfig({
  input: ['src/index.ts', 'src/date-range-picker.ts'],
  external: [/^react($|\/)/, /^react-dom($|\/)/, /^@mui\//, /^@emotion\//, /^dayjs($|\/)/, /\.css$/],
  plugins: [dts({ tsconfig: 'tsconfig.build.json', dtsOnly: true })],
  output: { dir: 'dist' },
})
