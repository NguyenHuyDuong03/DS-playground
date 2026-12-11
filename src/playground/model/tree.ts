import type { PNode } from './types';

/**
 * Hàm thuần (pure) để đọc/sửa cây node. Mọi hàm sửa đều trả về cây MỚI và giữ nguyên
 * các nhánh không đổi (cùng object) — nhờ vậy React bỏ qua được nhánh không đổi,
 * và lịch sử undo chỉ cần giữ tham chiếu tới cây cũ.
 */

export const newId = () => `n_${crypto.randomUUID().slice(0, 8)}`;

export function findNode(root: PNode, id: string): PNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

export function findParent(root: PNode, id: string): PNode | null {
  for (const child of root.children) {
    if (child.id === id) return root;
    const found = findParent(child, id);
    if (found) return found;
  }
  return null;
}

/** true nếu `id` là chính `ancestorId` hoặc nằm bên trong nó. */
export function isInside(root: PNode, id: string, ancestorId: string): boolean {
  const ancestor = findNode(root, ancestorId);
  return !!ancestor && !!findNode(ancestor, id);
}

/** Thay node `id` bằng kết quả của `fn`. */
export function updateNode(root: PNode, id: string, fn: (node: PNode) => PNode): PNode {
  if (root.id === id) return fn(root);
  let changed = false;
  const children = root.children.map((child) => {
    const next = updateNode(child, id, fn);
    if (next !== child) changed = true;
    return next;
  });
  return changed ? { ...root, children } : root;
}

export function removeNodes(root: PNode, ids: Set<string>): PNode {
  const children = root.children.filter((child) => !ids.has(child.id)).map((child) => removeNodes(child, ids));
  const same = children.length === root.children.length && children.every((child, i) => child === root.children[i]);
  return same ? root : { ...root, children };
}

/** Chèn `nodes` vào cha `parentId` ở vị trí `index` (mặc định: cuối, tức nằm trên cùng). */
export function insertNodes(root: PNode, parentId: string, nodes: PNode[], index?: number): PNode {
  return updateNode(root, parentId, (parent) => {
    const children = [...parent.children];
    children.splice(index ?? children.length, 0, ...nodes);
    return { ...parent, children };
  });
}

/** Chép sâu một node với id mới cho nó và mọi con. */
export function cloneWithNewIds(node: PNode): PNode {
  return { ...node, id: newId(), children: node.children.map(cloneWithNewIds) };
}

/** Bỏ các id nằm bên trong một id khác cũng đang chọn (chọn Card thì không cần chọn con của nó). */
export function topLevelIds(root: PNode, ids: string[]): string[] {
  return ids.filter((id) => !ids.some((other) => other !== id && isInside(root, id, other)));
}

/** Đi qua mọi node. */
export function walk(node: PNode, fn: (node: PNode, parent: PNode | null) => void, parent: PNode | null = null) {
  fn(node, parent);
  node.children.forEach((child) => walk(child, fn, node));
}
