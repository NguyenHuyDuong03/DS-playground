import { FileIcon } from 'lucide-react';

import { maxWidths, ruleOptions, type MaxWidth } from '@/playground/design/rules';
import type { BlockDef } from '@/playground/model/types';

export type PageBlockProps = {
  maxWidth: MaxWidth;
};

/**
 * Trang: node gốc của cây, cũng là khung (artboard) của file HTML xuất ra.
 * Không nằm trong thư viện; hiện ở panel phải khi chưa chọn khối nào.
 */
export const PageBlock: BlockDef<PageBlockProps> = {
  label: 'Trang',
  icon: FileIcon,
  fields: {
    maxWidth: { type: 'select', label: 'Độ rộng tối đa của nội dung (Tự động)', options: ruleOptions(maxWidths) },
  },
  defaultProps: { maxWidth: 'none' },
  size: { free: { w: 'fill', h: 800 }, auto: { w: 'fill', h: 800 } },
  container: {
    layout: 'free',
    // DESIGN.md: lề canvas 12px, khoảng cách giữa các phần của trang 12px.
    auto: { direction: 'column', gap: 12, padding: 12, align: 'start', justify: 'start', wrap: false },
    autoClass: ({ maxWidth = 'none' }) => `mx-auto ${maxWidths[maxWidth].className}`,
  },
  render: (_props, ctx) => (
    <div className="@container flex w-full flex-1 flex-col bg-background text-foreground">{ctx.content}</div>
  ),
};
