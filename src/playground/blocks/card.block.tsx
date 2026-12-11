import { PanelTopIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { maxWidths, ruleOptions, type MaxWidth } from '@/playground/design/rules';
import { optionsFrom } from '@/playground/lib/options';
import type { BlockDef } from '@/playground/model/types';

// Card không dùng cva: size được khai báo thẳng trong kiểu props của component.
type CardSize = NonNullable<ComponentProps<typeof Card>['size']>;

const sizeLabels = {
  default: 'default (lề 16px)',
  sm: 'sm (lề 12px)',
} satisfies Record<CardSize, string>;

export type CardBlockProps = {
  size: CardSize;
  maxWidth: MaxWidth;
  title: string;
  description: string;
};

export const CardBlock: BlockDef<CardBlockProps> = {
  label: 'Card',
  icon: PanelTopIcon,
  fields: {
    title: { type: 'text', label: 'Tiêu đề', inline: true },
    description: { type: 'textarea', label: 'Mô tả', inline: true },
    size: { type: 'select', label: 'Size', options: optionsFrom(sizeLabels) },
    maxWidth: { type: 'select', label: 'Độ rộng tối đa', options: ruleOptions(maxWidths) },
  },
  defaultProps: {
    size: 'default',
    maxWidth: 'none',
    title: 'Tiêu đề Card',
    description: 'Mô tả ngắn cho Card.',
  },
  size: { free: { w: 360, h: 'hug' }, auto: { w: 'fill', h: 'hug' } },
  container: {
    layout: 'auto',
    auto: { direction: 'column', gap: 12, padding: 0, align: 'start', justify: 'start', wrap: false },
    // One-Card-Deep Rule (DESIGN.md §2): không đặt Card trực tiếp trong Card.
    disallow: ['Card'],
  },
  render: ({ size, maxWidth = 'none', title, description }, ctx) => (
    // Card luôn lấp đầy khung node (size-full): độ rộng/cao do node quyết định.
    <Card size={size} className={cn('size-full', maxWidths[maxWidth].className)}>
      {(title || description) && (
        <CardHeader>
          {title && <CardTitle>{ctx.text('title')}</CardTitle>}
          {description && <CardDescription>{ctx.text('description')}</CardDescription>}
        </CardHeader>
      )}
      {/* flex-1: vùng chứa con giãn hết phần còn lại của Card (cần cho chế độ Tự do). */}
      <CardContent className="flex min-h-0 flex-1 flex-col">{ctx.content}</CardContent>
    </Card>
  ),
};
