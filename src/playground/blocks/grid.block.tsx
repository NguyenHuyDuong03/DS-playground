import { LayoutGridIcon } from 'lucide-react';

import type { BlockDef } from '@/playground/model/types';

// Số cột theo độ rộng của CHÍNH khung (container query `@…:`), không theo màn hình.
// Nhờ vậy khung Mobile/Tablet trên canvas thấy đúng như file HTML xuất ra, mà không cần iframe.
// grid-cols-N = `repeat(N, minmax(0, 1fr))`: N cột bằng nhau, không cột nào bị nội dung đẩy phình.
const columnClasses = {
  '2': 'grid-cols-1 @lg:grid-cols-2',
  '3': 'grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3',
  '4': 'grid-cols-1 @lg:grid-cols-2 @4xl:grid-cols-4',
} as const;
export type GridColumns = keyof typeof columnClasses;

export type GridBlockProps = {
  columns: GridColumns;
};

/** Chia cột: ở chế độ Tự động, các khối con chia đều vào N cột. */
export const GridBlock: BlockDef<GridBlockProps> = {
  label: 'Chia cột (Grid)',
  icon: LayoutGridIcon,
  fields: {
    columns: {
      type: 'radio',
      label: 'Số cột',
      options: (Object.keys(columnClasses) as GridColumns[]).map((value) => ({ value, label: `${value} cột` })),
    },
  },
  defaultProps: { columns: '2' },
  size: { free: { w: 640, h: 'hug' }, auto: { w: 'fill', h: 'hug' } },
  container: {
    layout: 'auto',
    auto: { direction: 'row', gap: 12, padding: 0, align: 'start', justify: 'start', wrap: false },
    gridClass: ({ columns = '2' }) => columnClasses[columns],
  },
  // @container: đánh dấu khung này là mốc cho container query của số cột.
  render: (_props, ctx) => <div className="@container size-full">{ctx.content}</div>,
};
