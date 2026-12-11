import { Rows3Icon } from 'lucide-react';

import type { BlockDef } from '@/playground/model/types';

export type StackBlockProps = Record<string, never>;

/**
 * Khung xếp: một khung trống để gom khối. Ở chế độ Tự động nó giống Auto Layout của Figma
 * (hướng, khoảng cách, lề trong, căn chỉnh nằm ở `node.auto`, chỉnh trong nhóm "Bố cục").
 */
export const StackBlock: BlockDef<StackBlockProps> = {
  label: 'Khung xếp (Stack)',
  icon: Rows3Icon,
  fields: {},
  defaultProps: {},
  size: { free: { w: 320, h: 'hug' }, auto: { w: 'fill', h: 'hug' } },
  container: {
    layout: 'auto',
    auto: { direction: 'row', gap: 8, padding: 0, align: 'center', justify: 'start', wrap: true },
  },
  // Khung xếp không có giao diện riêng: chính vùng chứa con là khung.
  render: (_props, ctx) => ctx.content,
};
