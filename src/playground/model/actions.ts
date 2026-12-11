import { getBlock } from '@/playground/registry';

import { editor } from './store';
import { cloneWithNewIds, findNode, findParent, insertNodes, newId, removeNodes, topLevelIds, updateNode } from './tree';
import type { LayoutMode, PNode } from './types';

/** Các thao tác của editor (dùng chung cho phím tắt, panel, menu). */

const selected = () => {
  const { doc, selection } = editor.getState();
  return topLevelIds(doc, selection);
};

export function deleteSelection() {
  const ids = selected();
  if (ids.length) editor.commit((root) => removeNodes(root, new Set(ids)), { select: [] });
}

/** Nhân bản: bản sao nằm ngay trên bản gốc (lớp kế tiếp), lệch 10px nếu khung là Tự do. */
export function duplicateSelection() {
  const ids = selected();
  if (!ids.length) return;
  const copies: string[] = [];
  editor.commit(
    (root) =>
      ids.reduce((acc, id) => {
        const parent = findParent(acc, id);
        const node = findNode(acc, id);
        if (!parent || !node) return acc;
        const copy = cloneWithNewIds(node);
        if (parent.layout === 'free') Object.assign(copy, { x: node.x + 10, y: node.y + 10 });
        copies.push(copy.id);
        return insertNodes(acc, parent.id, [copy], parent.children.indexOf(node) + 1);
      }, root),
    { select: copies },
  );
}

/** Nhích bằng phím mũi tên (chỉ phần tử trong khung Tự do). */
export function nudgeSelection(dx: number, dy: number) {
  const { doc } = editor.getState();
  const ids = selected().filter((id) => findParent(doc, id)?.layout === 'free');
  if (!ids.length) return;
  editor.commit(
    (root) => ids.reduce((acc, id) => updateNode(acc, id, (n) => ({ ...n, x: n.x + dx, y: n.y + dy })), root),
    { mergeKey: `nudge:${ids.join(',')}` },
  );
}

/** Đổi lớp: +1 = lên một lớp, -1 = xuống một lớp; `toEdge` = lên trên cùng / xuống dưới cùng. */
export function reorderSelection(direction: 1 | -1, toEdge = false) {
  const ids = selected();
  if (!ids.length) return;
  editor.commit((root) =>
    ids.reduce((acc, id) => {
      const parent = findParent(acc, id);
      if (!parent) return acc;
      const children = [...parent.children];
      const from = children.findIndex((c) => c.id === id);
      const to = toEdge ? (direction > 0 ? children.length - 1 : 0) : from + direction;
      if (to < 0 || to >= children.length || to === from) return acc;
      const [moved] = children.splice(from, 1);
      children.splice(to, 0, moved);
      return updateNode(acc, parent.id, (p) => ({ ...p, children }));
    }, root),
  );
}

/** Tạo node mới từ định nghĩa block, kích thước mặc định theo kiểu khung sẽ chứa nó. */
export function createNode(type: string, parentLayout: LayoutMode, x = 0, y = 0): PNode {
  const block = getBlock(type)!;
  const size = block.size[parentLayout];
  return {
    id: newId(),
    type,
    props: structuredClone(block.defaultProps),
    layout: block.container?.layout ?? 'free',
    x: Math.round(x),
    y: Math.round(y),
    w: size.w,
    h: size.h,
    auto: block.container ? { ...block.container.auto } : undefined,
    children: [],
  };
}

export function addNode(parentId: string, node: PNode, index?: number) {
  editor.commit((root) => insertNodes(root, parentId, [node], index), { select: [node.id] });
}

/**
 * Đổi khung giữa Tự do / Tự động, giữ nguyên chỗ các con đang hiển thị (giống Figma):
 * - Sang Tự do: đo vị trí/kích thước hiện tại của từng con trên DOM rồi ghi thành x, y, w, h.
 * - Sang Tự động: sắp con theo vị trí (trên→dưới hoặc trái→phải) để thứ tự xếp khớp mắt nhìn.
 */
export function setLayoutMode(id: string, mode: LayoutMode, stage: HTMLElement | null) {
  const { doc } = editor.getState();
  const node = findNode(doc, id);
  if (!node || node.layout === mode) return;
  const content = stage?.querySelector<HTMLElement>(`[data-drop-id="${CSS.escape(id)}"]`);
  const wrapper = stage?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(id)}"]`);

  let next: PNode;
  if (mode === 'free') {
    const base = content?.getBoundingClientRect();
    const children = node.children.map((child) => {
      const el = content?.querySelector<HTMLElement>(`:scope > [data-node-id="${CSS.escape(child.id)}"]`);
      if (!el || !base) return child;
      const r = el.getBoundingClientRect();
      return {
        ...child,
        x: Math.round(r.left - base.left),
        y: Math.round(r.top - base.top),
        w: child.w === 'fill' ? Math.round(r.width) : child.w,
        h: child.h === 'fill' ? Math.round(r.height) : child.h,
      };
    });
    // Khung Tự do không tự cao theo con (con nằm absolute): chốt kích thước hiện tại thành số.
    next = {
      ...node,
      layout: 'free',
      children,
      w: node.w === 'hug' && wrapper ? Math.round(wrapper.offsetWidth) : node.w,
      h: node.h === 'hug' && wrapper ? Math.round(wrapper.offsetHeight) : node.h,
    };
  } else {
    const row = (node.auto ?? getBlock(node.type)?.container?.auto)?.direction === 'row';
    const children = [...node.children].sort((a, b) => (row ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x));
    next = { ...node, layout: 'auto', children };
  }
  editor.commit((root) => updateNode(root, id, () => next));
}
