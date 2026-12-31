# jemaylib

## 0.4.0

### Minor Changes

- f945fc2: Add `Homebar`, a narrow bar on the far left that switches between products. At the bottom it holds the user's avatar,
  which opens a user panel with a Log out button, and any extra buttons, such as Help, each opening a panel of its own.
  Panels open over the page and close on Escape or an outside click. New theme tokens: `--jm-color-rail`,
  `--jm-color-rail-panel` and `--jm-color-on-rail`.

## 0.3.0

### Minor Changes

- f1afc4b: Add `Navbar`, a side navigation bar that collapses to icons and expands to show labels and nested groups. It can push
  the page aside or open over it (`overlay`), filter its entries with a search box (`searchable`), and render links
  with your router's link component (`renderLink`). `dist/jemaylib.js` now starts with `'use client'`, so Next.js App
  Router can import the Navbar.

## 0.2.0

### Minor Changes

- 99ab279: Add `DateRangePicker`, imported from `jemaylib/date-range-picker`. It is built on MUI's free date pickers:
  installing jemaylib now also installs MUI, emotion and dayjs, so apps never install MUI themselves, and apps that
  import only from `jemaylib` never load them. It takes an optional `label`, works with the keyboard, fits phone
  screens, and works in the Next.js App Router and with `moduleResolution: node`.
