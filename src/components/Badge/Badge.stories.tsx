import preview from '../../../.storybook/preview'
import { Badge } from './Badge'

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  args: { dataId: 'story-badge', children: 'Active' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warning', 'danger'] },
  },
})

export const Default = meta.story({})

export const Tones = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Badge dataId="story-badge-neutral" tone="neutral">
        Draft
      </Badge>
      <Badge dataId="story-badge-info" tone="info">
        Pending
      </Badge>
      <Badge dataId="story-badge-success" tone="success">
        Active
      </Badge>
      <Badge dataId="story-badge-warning" tone="warning">
        Review
      </Badge>
      <Badge dataId="story-badge-danger" tone="danger">
        Closed
      </Badge>
    </div>
  ),
})
