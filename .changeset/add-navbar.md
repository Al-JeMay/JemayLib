---
'jemaylib': minor
---

Add `Navbar`, a side navigation bar that collapses to icons and expands to show labels and nested groups. It can push
the page aside or open over it (`overlay`), filter its entries with a search box (`searchable`), and render links
with your router's link component (`renderLink`). `dist/jemaylib.js` now starts with `'use client'`, so Next.js App
Router can import the Navbar.
