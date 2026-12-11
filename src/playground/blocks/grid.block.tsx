import type { ComponentConfig, Slot } from '@puckeditor/core';

import { cn } from '@/lib/utils';
import { spacingOptions, spacingSteps, type Spacing } from '@/playground/design/rules';

import { defaultItemLayout, itemLayoutClass, itemLayoutField, type ItemLayout } from './item-layout';

// Số cột: grid-cols-N của Tailwind chính là `repeat(N, minmax(0, 1fr))`, tức N cột bằng nhau
// và không cột nào bị nội dung đẩy phình ra. Màn hẹp thì giảm cột (media query chạy trong
// iframe canvas, nên khung Mobile/Tablet thấy đúng như file HTML xuất ra).
const columnClasses = {
  '2': 'grid-cols-1 sm:grid-cols-2',
  '3': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const;
export type GridColumns = keyof typeof columnClasses;

// Mỗi cột là một slot riêng. Puck cần khai báo slot cố định, nên luôn có đủ 4 slot;
// chỉ N slot đầu được hiển thị. Giảm số cột thì nội dung cột bị ẩn vẫn còn trong dữ liệu,
// tăng lại là hiện ra.
export const columnSlots = ['col1', 'col2', 'col3', 'col4'] as const;

export type GridBlockProps = {
  columns: GridColumns;
  gap: Spacing;
  col1: Slot;
  col2: Slot;
  col3: Slot;
  col4: Slot;
  layout: ItemLayout;
};

/** Chia cột: N cột bằng nhau, mỗi cột là một vùng thả riêng (kể cả khi trống). */
export const GridBlock: ComponentConfig<GridBlockProps> = {
  label: 'Chia cột (Grid)',
  inline: true,
  fields: {
    columns: {
      type: 'radio',
      label: 'Số cột',
      options: (Object.keys(columnClasses) as GridColumns[]).map((value) => ({ value, label: `${value} cột` })),
    },
    gap: { type: 'select', label: 'Khoảng cách', options: spacingOptions },
    col1: { type: 'slot', label: 'Cột 1' },
    col2: { type: 'slot', label: 'Cột 2' },
    col3: { type: 'slot', label: 'Cột 3' },
    col4: { type: 'slot', label: 'Cột 4' },
    layout: itemLayoutField,
  },
  defaultProps: {
    columns: '2',
    gap: '12',
    col1: [],
    col2: [],
    col3: [],
    col4: [],
    layout: { ...defaultItemLayout, width: 'full' },
  },
  render: ({ columns = '2', gap = '12', layout, puck, ...slots }) => {
    const count = Number(columns);
    return (
      <div
        ref={puck.dragRef}
        className={cn('grid min-w-0', columnClasses[columns], spacingSteps[gap].gap, itemLayoutClass(layout))}
      >
        {columnSlots.slice(0, count).map((key) => {
          const Column = slots[key];
          return (
            <Column
              key={key}
              // minEmptyHeight: cột trống vẫn cao 96px trong editor để thả vào được
              // (Puck chỉ dùng giá trị này khi chỉnh sửa, file HTML xuất ra không có).
              minEmptyHeight={96}
              className={cn(
                'flex w-full min-w-0 flex-col items-stretch',
                spacingSteps[gap].gap,
                // Khối trong cột không kế thừa "Căn nội dung" của khung ngoài: luôn bắt đầu từ trái.
                '[--ds-fill:0_1_auto] [--ds-justify:flex-start]',
                // Card đứng một mình trong cột thì cao hết cột: các Card cạnh nhau cao bằng nhau.
                '[&>[data-slot=card]:only-child]:flex-1',
              )}
            />
          );
        })}
      </div>
    );
  },
};
