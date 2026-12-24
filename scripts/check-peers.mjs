// jemaylib promises that apps never install MUI themselves, so every required peer dependency of the
// packages jemaylib depends on must be supplied by jemaylib (or be React, which the app brings).
import { readFileSync } from 'node:fs'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const own = read('../package.json')
const supplied = new Set([...Object.keys(own.dependencies ?? {}), ...Object.keys(own.peerDependencies ?? {})])

const missing = []
for (const name of Object.keys(own.dependencies ?? {})) {
  const pkg = read(`../node_modules/${name}/package.json`)
  for (const peer of Object.keys(pkg.peerDependencies ?? {})) {
    const optional = pkg.peerDependenciesMeta?.[peer]?.optional
    if (!optional && !supplied.has(peer)) missing.push(`${peer} (needed by ${name})`)
  }
}

if (missing.length > 0) {
  console.error(`Peer check failed: add to dependencies: ${missing.join(', ')}`)
  process.exit(1)
}
console.log('Peer check passed')
