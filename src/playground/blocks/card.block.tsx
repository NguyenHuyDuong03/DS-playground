import type { ComponentConfig, Slot } from '@puckeditor/core';
import type { ComponentProps } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  contentAligns,
  maxWidths,
  ruleOptions,
  spacingOptions,
  spacingSteps,
  type ContentAlign,
  type MaxWidth,
  type Spacing,
} from '@/playground/design/rules';
import { optionsFrom } from '@/playground/lib/options';

import { itemLayoutClass, itemLayoutField, type ItemLayout } from './item-layout';

const fullWidth: ItemLayout = { width: 'full', align: 'auto' };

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
  gap: Spacing;
  align: ContentAlign;
  // Slot: vùng thả component khác vào bên trong Card.
  content: Slot;
  layout: ItemLayout;
};

export const CardBlock: ComponentConfig<CardBlockProps> = {
  label: 'Card',
  inline: true,
  fields: {
    title: { type: 'text', label: 'Tiêu đề', contentEditable: true },
    description: { type: 'textarea', label: 'Mô tả', contentEditable: true },
    size: { type: 'select', label: 'Size', options: optionsFrom(sizeLabels) },
    maxWidth: { type: 'select', label: 'Độ rộng tối đa', options: ruleOptions(maxWidths) },
    gap: { type: 'select', label: 'Khoảng cách bên trong', options: spacingOptions },
    align: { type: 'radio', label: 'Căn nội dung', options: ruleOptions(contentAligns) },
    // One-Card-Deep Rule (DESIGN.md §2): không đặt Card trực tiếp trong Card.
    content: { type: 'slot', label: 'Nội dung', disallow: ['Card'] },
    layout: itemLayoutField,
  },
  defaultProps: {
    size: 'default',
    maxWidth: 'none',
    title: 'Tiêu đề Card',
    description: 'Mô tả ngắn cho Card.',
    gap: '12',
    align: 'start',
    content: [],
    layout: fullWidth,
  },
  render: ({ size, maxWidth = 'none', title, description, gap = '12', align = 'start', content: Content, layout, puck }) => (
    <Card
      ref={puck.dragRef}
      size={size}
      className={cn(itemLayoutClass(layout, fullWidth), maxWidths[maxWidth].className)}
    >
      {(title || description) && (
        <CardHeader>
          {title && <CardTitle>{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent>
        {/* items-stretch: mỗi khối con là một hàng rộng hết Card, rê chuột chỗ nào trên hàng
            cũng thả được; "Căn nội dung" đặt vị trí trái/giữa/phải bên trong hàng. */}
        <Content
          className={cn(
            'flex flex-col items-stretch',
            spacingSteps[gap].gap,
            contentAligns[align].className,
            puck.isEditing && 'min-h-12',
          )}
        />
      </CardContent>
    </Card>
  ),
};
