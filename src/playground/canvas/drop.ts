import { editor, type Rect } from '@/playground/model/store';
import { findNode, insertNodes, removeNodes, topLevelIds, updateNode } from '@/playground/model/tree';
import type { PNode } from '@/playground/model/types';
import { getBlock } from '@/playground/registry';
import { nodeBoxStyle } from '@/playground/render/layout-style';

/**
 * Tìm khung nhận thả, tính vị trí chèn, và ghi kết quả kéo/thả vào cây.
 * Dùng chung cho kéo phần tử trên canvas (Moveable) và kéo từ thư viện vào (dnd-kit).
 */

export type DropTarget = {
  parentId: string;
  /** Vùng chứa con của khung (DOM), dùng làm mốc toạ độ. */
  content: HTMLElement;
  /** Vị trí chèn trong khung Tự động, tính trên danh sách con KHÔNG gồm phần tử đang kéo. */
  index: number;
  indicator: Rect | null;
};

/**
 * Khung nằm dưới con trỏ, sâu nhất, chấp nhận được các `types` đang kéo.
 * `dragged`: phần tử đang kéo (bỏ qua chúng và mọi thứ bên trong chúng).
 */
export function findDropTarget(
  clientX: number,
  clientY: number,
  dragged: HTMLElement[],
  types: string[],
  stage: HTMLElement,
): DropTarget | null {
  const doc = editor.getState().doc;
  // elementsFromPoint: mọi phần tử dưới con trỏ, từ trên xuống dưới.
  for (const el of document.elementsFromPoint(clientX, clientY)) {
    if (!(el instanceof HTMLElement) || !el.dataset.dropId) continue;
    if (dragged.some((d) => d.contains(el))) continue;
    const parent = findNode(doc, el.dataset.dropId);
    if (!parent) continue;
    const disallow = getBlock(parent.type)?.container?.disallow ?? [];
    if (types.some((type) => disallow.includes(type))) continue;

    if (parent.layout === 'free') return { parentId: parent.id, content: el, index: parent.children.length, indicator: null };
    return { parentId: parent.id, content: el, ...autoInsertPoint(el, parent, dragged, clientX, clientY, stage) };
  }
  return null;
}

/** Trong khung Tự động: chèn trước con đầu tiên nằm "sau" con trỏ theo thứ tự đọc. */
function autoInsertPoint(content: HTMLElement, parent: PNode, dragged: HTMLElement[], x: number, y: number, stage: HTMLElement) {
  const column = parent.auto?.direction === 'column' && !getBlock(parent.type)?.container?.gridClass;
  const children = [...content.children].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && !!el.dataset.nodeId && !dragged.includes(el),
  );
  const rects = children.map((el) => el.getBoundingClientRect());
  let index = rects.findIndex((r) =>
    column ? y < r.top + r.height / 2 : y < r.top || (y < r.bottom && x < r.left + r.width / 2),
  );
  if (index === -1) index = children.length;

  // Vạch báo vị trí chèn, toạ độ tính theo "sân khấu" (stage) chứa canvas.
  const s = stage.getBoundingClientRect();
  const box = content.getBoundingClientRect();
  const before = rects[index];
  const after = rects[index - 1];
  let indicator: Rect;
  if (column) {
    const top = before ? before.top - 1 : after ? after.bottom + 1 : box.top + 4;
    indicator = { x: box.left - s.left, y: top - s.top - 1, w: box.width, h: 2 };
  } else {
    const ref = before ?? after;
    const left = before ? before.left - 1 : after ? after.right + 1 : box.left + 4;
    indicator = { x: left - s.left - 1, y: (ref ? ref.top : box.top) - s.top, w: 2, h: ref ? ref.height : box.height };
  }
  return { index, indicator };
}

/** Ghi style hộp của node thẳng vào DOM, khớp với cái React sắp vẽ (xem giải thích ở finishGesture). */
function writeBoxStyle(el: HTMLElement, node: PNode, parent: PNode) {
  el.style.cssText = '';
  for (const [key, value] of Object.entries(nodeBoxStyle(node, parent))) {
    if (value === undefined) continue;
    el.style.setProperty(key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), typeof value === 'number' ? `${value}px` : String(value));
  }
}

type Gesture = {
  el: HTMLElement;
  /** Kích thước lúc bắt đầu, để biết trục nào thật sự bị resize (trục không đổi giữ "hug"/"fill"). */
  startW: number;
  startH: number;
};

/**
 * Kết thúc một lần kéo hoặc resize: đo vị trí/kích thước cuối trên DOM rồi ghi vào cây.
 *
 * Vì sao phải "writeBoxStyle": trong lúc kéo, Moveable sửa thẳng style của phần tử
 * (transform, width, height) mà React không biết. React chỉ cập nhật DOM khi PROPS đổi,
 * nên nếu giá trị mới trùng giá trị cũ (vd thả về chỗ cũ), style do Moveable để lại sẽ
 * còn nguyên. Ghi lại style đúng như React sẽ vẽ giúp DOM và React luôn khớp nhau.
 */
export function finishGesture(gestures: Gesture[], drop: DropTarget | null, mode: 'drag' | 'resize') {
  const { doc } = editor.getState();
  const items = gestures
    .map((g) => {
      const id = g.el.dataset.nodeId!;
      const node = findNode(doc, id);
      const parent = node && findNode(doc, g.el.dataset.parentId!);
      return node && parent ? { ...g, id, node, parent } : null;
    })
    .filter((item) => item !== null);

  // Thả ra ngoài trang: trả mọi thứ về chỗ cũ.
  if (mode === 'drag' && !drop) {
    items.forEach(({ el, node, parent }) => writeBoxStyle(el, node, parent));
    editor.setDrop(null);
    return;
  }

  const target = drop ? findNode(doc, drop.parentId) : null;
  const contentRect = drop?.content.getBoundingClientRect();

  // Đo trước khi sửa DOM.
  const measured = items.map((item) => {
    const rect = item.el.getBoundingClientRect();
    const resizedW = mode === 'resize' && Math.round(item.el.offsetWidth) !== Math.round(item.startW);
    const resizedH = mode === 'resize' && Math.round(item.el.offsetHeight) !== Math.round(item.startH);
    const newParent = mode === 'drag' && target ? target : item.parent;
    // Vị trí trong khung Tự do = cạnh phần tử trừ cạnh vùng chứa con.
    const base = mode === 'drag' && contentRect ? contentRect : (item.el.parentElement as HTMLElement).getBoundingClientRect();
    const toFree = newParent.layout === 'free';
    const next: PNode = {
      ...item.node,
      x: toFree ? Math.round(rect.left - base.left) : item.node.x,
      y: toFree ? Math.round(rect.top - base.top) : item.node.y,
      // "fill" không có nghĩa trong khung Tự do: đổi sang số đo thực tế.
      w: resizedW || (toFree && item.node.w === 'fill') ? Math.round(item.el.offsetWidth) : item.node.w,
      h: resizedH || (toFree && item.node.h === 'fill') ? Math.round(item.el.offsetHeight) : item.node.h,
    };
    return { ...item, next, newParent };
  });

  measured.forEach(({ el, next, newParent }) => writeBoxStyle(el, next, newParent));
  editor.setDrop(null);

  const ids = measured.map((m) => m.id);
  const sameParent = measured.every((m) => m.parent.id === (target?.id ?? m.parent.id));
  editor.commit(
    (root) => {
      // Ở yên trong khung Tự do cũ: chỉ cập nhật toạ độ, giữ nguyên thứ tự lớp.
      if (mode === 'resize' || (sameParent && target?.layout === 'free') || !target) {
        return measured.reduce((acc, m) => updateNode(acc, m.id, () => m.next), root);
      }
      // Đổi chỗ / đổi khung: gỡ ra rồi chèn vào vị trí mới (theo thứ tự trên cây).
      const ordered = topLevelIds(root, ids).map((id) => measured.find((m) => m.id === id)!.next);
      return insertNodes(removeNodes(root, new Set(ids)), target.id, ordered, drop!.index);
    },
    { select: ids },
  );
}
