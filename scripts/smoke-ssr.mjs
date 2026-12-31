// Loads the built package the way Node and server-rendering frameworks do (no bundler) and
// renders one component from each entry point. Catches imports that only a bundler can resolve,
// such as a deep import without its file extension. Run after `npm run build`.
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { Button, Homebar, Navbar } from 'jemaylib'
import { DateRangePicker } from 'jemaylib/date-range-picker'

const html = [
  renderToString(createElement(Button, { dataId: 'smoke-button' }, 'Save')),
  renderToString(createElement(Navbar, { dataId: 'smoke-nav', defaultExpanded: true, items: [{ id: 'home', label: 'Home', href: '/' }] })),
  renderToString(
    createElement(Homebar, {
      dataId: 'smoke-home',
      products: [{ id: 'docs', label: 'Documents', href: '/docs', current: true }],
      user: { name: 'Jamie Rivera' },
    })
  ),
  renderToString(createElement(DateRangePicker, { dataId: 'smoke-dates', value: { start: '2026-12-01', end: '2026-12-24' } })),
].join('\n')

for (const expected of [
  'data-id="smoke-button"',
  'data-id="smoke-nav-item-home"',
  'data-id="smoke-home-button-user"',
  'data-id="smoke-dates"',
  '01 December 2026 – 24 December 2026',
]) {
  if (!html.includes(expected)) {
    console.error(`SSR smoke test failed: the rendered HTML has no ${expected}`)
    process.exit(1)
  }
}
// Next.js App Router needs the directive at the very top of each built file, not just in the source.
for (const file of ['jemaylib.js', 'date-range-picker.js']) {
  const firstLine = readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8').split('\n')[0]
  if (!/^['"]use client['"];?$/.test(firstLine.trim())) {
    console.error(`SSR smoke test failed: dist/${file} does not start with 'use client' (found: ${firstLine})`)
    process.exit(1)
  }
}

console.log('SSR smoke test passed')
