import type { ComponentConfig, Slot } from '@puckeditor/core';

import { cn } from '@/lib/utils';
import { spacingOptions, spacingSteps, type Spacing } from '@/playground/design/rules';

import { defaultItemLayout, itemLayoutClass, itemLayoutField, type ItemLayout } from './item-layout';

// Số cột co lại theo bề ngang (media query chạy trong iframe canvas, nên khung Mobile/Tablet thấy đúng).
const columnClasses = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 sm:grid-cols-2',
  '3': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const;
type Columns = keyof typeof columnClasses;

export type GridBlockProps = {
  columns: Columns;
  gap: Spacing;
  items: Slot;
  layout: ItemLayout;
};

/** Lưới: chia khối thành các cột bằng nhau, tự giảm số cột khi màn hình hẹp. */
export const GridBlock: ComponentConfig<GridBlockProps> = {
  label: 'Lưới (Grid)',
  inline: true,
  fields: {
    columns: {
      type: 'radio',
      label: 'Số cột',
      options: (Object.keys(columnClasses) as Columns[]).map((value) => ({ value, label: value })),
    },
    gap: { type: 'select', label: 'Khoảng cách', options: spacingOptions },
    items: { type: 'slot', label: 'Nội dung' },
    layout: itemLayoutField,
  },
  defaultProps: {
    columns: '2',
    gap: '12',
    items: [],
    layout: { ...defaultItemLayout, width: 'full' },
  },
  render: ({ columns, gap, items: Items, layout, puck }) => (
    <div ref={puck.dragRef} className={cn('min-w-0', itemLayoutClass(layout))}>
      <Items
        className={cn('grid', columnClasses[columns], spacingSteps[gap].gap, puck.isEditing && 'min-h-10')}
      />
    </div>
  ),
};
