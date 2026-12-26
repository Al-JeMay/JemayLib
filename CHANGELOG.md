# jemaylib

## 0.2.0

### Minor Changes

- 99ab279: Add `DateRangePicker`, imported from `jemaylib/date-range-picker`. It is built on MUI's free date pickers:
  installing jemaylib now also installs MUI, emotion and dayjs, so apps never install MUI themselves, and apps that
  import only from `jemaylib` never load them. It takes an optional `label`, works with the keyboard, fits phone
  screens, and works in the Next.js App Router and with `moduleResolution: node`.
