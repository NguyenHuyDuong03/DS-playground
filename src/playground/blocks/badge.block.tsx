import type { ComponentConfig } from '@puckeditor/core';
import type { VariantProps } from 'class-variance-authority';

import { Badge, type badgeVariants } from '@/components/ui/badge';
import { optionsFrom } from '@/playground/lib/options';

import { defaultItemLayout, itemLayoutField, type ItemLayout } from './item-layout';
import { itemChildClass, ItemRow } from './item-row';

// Kiểu variant lấy thẳng từ cva của Badge (components/ui/badge.tsx).
type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

const variantLabels = {
  default: 'default',
  secondary: 'secondary',
  destructive: 'destructive',
  outline: 'outline',
  ghost: 'ghost',
  link: 'link',
} satisfies Record<BadgeVariant, string>;

export type BadgeBlockProps = {
  label: string;
  variant: BadgeVariant;
  layout: ItemLayout;
};

export const BadgeBlock: ComponentConfig<BadgeBlockProps> = {
  label: 'Badge',
  inline: true,
  fields: {
    label: { type: 'text', label: 'Nội dung', contentEditable: true },
    variant: { type: 'select', label: 'Variant', options: optionsFrom(variantLabels) },
    layout: itemLayoutField,
  },
  defaultProps: { label: 'Badge', variant: 'default', layout: defaultItemLayout },
  render: ({ label, variant, layout, puck }) => (
    <ItemRow layout={layout} dragRef={puck.dragRef}>
      <Badge variant={variant} className={itemChildClass}>
        {label}
      </Badge>
    </ItemRow>
  ),
};
