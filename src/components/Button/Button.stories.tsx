import preview from '../../../.storybook/preview'
import { fn } from 'storybook/test'
import { Button } from './Button'

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { dataId: 'story-button', children: 'Button', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    startIcon: { control: false },
    endIcon: { control: false },
  },
})

export const Primary = meta.story({
  args: { variant: 'primary' },
})

export const Secondary = meta.story({
  args: { variant: 'secondary' },
})

export const Ghost = meta.story({
  args: { variant: 'ghost' },
})

export const Sizes = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Button {...args} dataId="story-button-sm" size="sm">
        Small
      </Button>
      <Button {...args} dataId="story-button-md" size="md">
        Medium
      </Button>
      <Button {...args} dataId="story-button-lg" size="lg">
        Large
      </Button>
    </div>
  ),
})

export const WithIcon = meta.story({
  args: { startIcon: <span aria-hidden="true">+</span>, children: 'Add item' },
})

export const Disabled = meta.story({
  args: { disabled: true },
})
