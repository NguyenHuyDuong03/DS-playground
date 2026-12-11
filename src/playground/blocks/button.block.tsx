import type { VariantProps } from 'class-variance-authority';
import {
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  PlusIcon,
  RectangleHorizontalIcon,
  SearchIcon,
  SettingsIcon,
  Trash2Icon,
  type LucideIcon,
} from 'lucide-react';

import { Button, type buttonVariants } from '@/components/ui/button';
import { booleanOptions, optionsFrom } from '@/playground/lib/options';
import type { BlockDef } from '@/playground/model/types';

import { fillClass } from './fill';

// Kiểu variant/size lấy thẳng từ cva của Button (components/ui/button.tsx).
type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

const variantLabels = {
  default: 'default',
  outline: 'outline',
  secondary: 'secondary',
  ghost: 'ghost',
  destructive: 'destructive',
  link: 'link',
} satisfies Record<ButtonVariant, string>;

// Đủ 9 size của cva. Các size icon-* chỉ hiện icon, không có chữ.
const sizeLabels = {
  default: 'default',
  xs: 'xs',
  sm: 'sm',
  lg: 'lg',
  xl: 'xl',
  icon: 'icon (chỉ icon)',
  'icon-xs': 'icon-xs (chỉ icon)',
  'icon-sm': 'icon-sm (chỉ icon)',
  'icon-lg': 'icon-lg (chỉ icon)',
} satisfies Record<ButtonSize, string>;

// Danh sách icon ngắn để chọn; muốn thêm thì thêm một dòng ở đây.
const icons = {
  none: { label: 'Không có', icon: null },
  plus: { label: 'Plus', icon: PlusIcon },
  arrowRight: { label: 'ArrowRight', icon: ArrowRightIcon },
  check: { label: 'Check', icon: CheckIcon },
  download: { label: 'Download', icon: DownloadIcon },
  search: { label: 'Search', icon: SearchIcon },
  settings: { label: 'Settings', icon: SettingsIcon },
  trash: { label: 'Trash', icon: Trash2Icon },
} satisfies Record<string, { label: string; icon: LucideIcon | null }>;
type IconName = keyof typeof icons;

export type ButtonBlockProps = {
  label: string;
  variant: ButtonVariant;
  size: ButtonSize;
  icon: IconName;
  iconPosition: 'start' | 'end';
  disabled: boolean;
};

export const ButtonBlock: BlockDef<ButtonBlockProps> = {
  label: 'Button',
  icon: RectangleHorizontalIcon,
  fields: {
    // inline: double-click vào chữ trên canvas để sửa trực tiếp.
    label: { type: 'text', label: 'Nội dung', inline: true },
    variant: { type: 'select', label: 'Variant', options: optionsFrom(variantLabels) },
    size: { type: 'select', label: 'Size', options: optionsFrom(sizeLabels) },
    icon: {
      type: 'select',
      label: 'Icon',
      options: (Object.keys(icons) as IconName[]).map((value) => ({ value, label: icons[value].label })),
    },
    iconPosition: {
      type: 'radio',
      label: 'Vị trí icon',
      options: [
        { value: 'start', label: 'Trước chữ' },
        { value: 'end', label: 'Sau chữ' },
      ],
    },
    disabled: { type: 'radio', label: 'Vô hiệu (disabled)', options: booleanOptions },
  },
  defaultProps: {
    label: 'Button',
    variant: 'default',
    size: 'default',
    icon: 'none',
    iconPosition: 'start',
    disabled: false,
  },
  size: { free: { w: 'hug', h: 'hug' }, auto: { w: 'hug', h: 'hug' } },
  render: ({ label, variant, size, icon = 'none', iconPosition = 'start', disabled }, ctx) => {
    const Icon = icons[icon].icon;
    const iconOnly = size.startsWith('icon');
    // data-icon là quy ước của Button team: nó tự bớt padding ở phía có icon.
    const iconNode = Icon && <Icon data-icon={iconOnly ? undefined : `inline-${iconPosition}`} />;
    return (
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        aria-label={iconOnly ? String(label) : undefined}
        className={fillClass(ctx)}
      >
        {iconOnly ? (iconNode ?? <PlusIcon />) : (
          <>
            {iconPosition === 'start' && iconNode}
            {ctx.text('label')}
            {iconPosition === 'end' && iconNode}
          </>
        )}
      </Button>
    );
  },
};
