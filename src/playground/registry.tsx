import type { BlockDef } from '@/playground/model/types';

import { BadgeBlock } from './blocks/badge.block';
import { ButtonBlock } from './blocks/button.block';
import { CardBlock } from './blocks/card.block';
import { GridBlock } from './blocks/grid.block';
import { InputBlock } from './blocks/input.block';
import { LabelBlock } from './blocks/label.block';
import { PageBlock } from './blocks/page.block';
import { StackBlock } from './blocks/stack.block';

/**
 * Danh sách component của Playground.
 * Tên key (`Button`…) được lưu trong JSON bố cục (`node.type`): đổi tên sẽ làm hỏng bố cục cũ.
 */
export const registry = {
  Page: PageBlock,
  Button: ButtonBlock,
  Badge: BadgeBlock,
  Input: InputBlock,
  Label: LabelBlock,
  Stack: StackBlock,
  Grid: GridBlock,
  Card: CardBlock,
} as const;

export type ComponentName = Exclude<keyof typeof registry, 'Page'>;

/** Nhóm hiển thị ở thư viện bên trái. Thứ tự ở đây là thứ tự trên giao diện. */
export const categories: { id: string; title: string; components: ComponentName[] }[] = [
  { id: 'basic', title: 'Cơ bản', components: ['Button', 'Badge', 'Label', 'Input'] },
  { id: 'layout', title: 'Bố cục', components: ['Stack', 'Grid', 'Card'] },
  { id: 'data', title: 'Dữ liệu', components: [] },
];

/**
 * Tra định nghĩa block theo type đọc từ JSON (có thể là type lạ).
 * Ép về BlockDef chung: props trong JSON là dữ liệu không rõ kiểu, mỗi block tự đặt giá trị mặc định.
 */
export function getBlock(type: string): BlockDef | undefined {
  return (registry as unknown as Record<string, BlockDef | undefined>)[type];
}
