// Loads the built package the way Node and server-rendering frameworks do (no bundler) and
// renders one component from each entry point. Catches imports that only a bundler can resolve,
// such as a deep import without its file extension. Run after `npm run build`.
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { Button } from 'jemaylib'
import { DateRangePicker } from 'jemaylib/date-range-picker'

const html = [
  renderToString(createElement(Button, { dataId: 'smoke-button' }, 'Save')),
  renderToString(createElement(DateRangePicker, { dataId: 'smoke-dates', value: { start: '2026-12-01', end: '2026-12-24' } })),
].join('\n')

for (const expected of ['data-id="smoke-button"', 'data-id="smoke-dates"', '01 December 2026 – 24 December 2026']) {
  if (!html.includes(expected)) {
    console.error(`SSR smoke test failed: the rendered HTML has no ${expected}`)
    process.exit(1)
  }
}
console.log('SSR smoke test passed')
