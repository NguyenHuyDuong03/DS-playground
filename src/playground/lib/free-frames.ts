import { walk } from '@/playground/model/tree';
import type { PNode } from '@/playground/model/types';
import { getBlock } from '@/playground/registry';

/** Đếm số khung chứa (kể cả trang) đang ở chế độ "Tự do": dùng để cảnh báo khi xuất HTML. */
export function countFreeFrames(root: PNode): number {
  let count = 0;
  walk(root, (node) => {
    if (getBlock(node.type)?.container && node.layout === 'free') count++;
  });
  return count;
}
