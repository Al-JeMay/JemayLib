import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'jemaylib',
    colorPrimary: '#4f46e5',
    colorSecondary: '#4f46e5',
  }),
})
