import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import '../src/styles/index.css'

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  // Every component gets an automatic Docs page built from its props and stories.
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // Check WCAG 2.1 A and AA rules only.
      options: { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    },
    options: {
      storySort: { order: ['Getting Started', 'Components', '*'] },
    },
  },
})
