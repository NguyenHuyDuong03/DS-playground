import type { VariantProps } from 'class-variance-authority';
import { TagIcon } from 'lucide-react';

import { Badge, type badgeVariants } from '@/components/ui/badge';
import { optionsFrom } from '@/playground/lib/options';
import type { BlockDef } from '@/playground/model/types';

import { fillClass } from './fill';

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
};

export const BadgeBlock: BlockDef<BadgeBlockProps> = {
  label: 'Badge',
  icon: TagIcon,
  fields: {
    label: { type: 'text', label: 'Nội dung', inline: true },
    variant: { type: 'select', label: 'Variant', options: optionsFrom(variantLabels) },
  },
  defaultProps: { label: 'Badge', variant: 'default' },
  size: { free: { w: 'hug', h: 'hug' }, auto: { w: 'hug', h: 'hug' } },
  render: ({ variant }, ctx) => (
    <Badge variant={variant} className={fillClass(ctx)}>
      {ctx.text('label')}
    </Badge>
  ),
};
