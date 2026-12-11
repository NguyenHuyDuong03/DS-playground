import { useSyncExternalStore } from 'react';

import { findNode } from './tree';
import type { PNode } from './types';

/**
 * Store của editor: cây node + vùng chọn + lịch sử undo/redo.
 *
 * Tự viết (khoảng 100 dòng) thay vì thêm thư viện: React có sẵn `useSyncExternalStore`
 * để component "đăng ký nghe" một store ngoài React và chỉ render lại khi phần nó đọc thay đổi.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export type EditorState = {
  doc: PNode;
  selection: string[];
  past: PNode[];
  future: PNode[];
  /** Khung đang nhận thả khi kéo (để highlight). */
  dropTargetId: string | null;
  /** Vạch báo vị trí chèn trong khung Tự động (toạ độ trong lớp phủ canvas). */
  dropIndicator: Rect | null;
  /** Chữ đang được sửa trực tiếp trên canvas. */
  editingText: { id: string; field: string } | null;
};

const HISTORY_LIMIT = 100;
// Các lần sửa liên tiếp cùng `mergeKey` trong khoảng này gộp thành MỘT bước undo
// (vd gõ chữ ở panel: không muốn mỗi phím là một bước).
const MERGE_WINDOW_MS = 800;

type Listener = () => void;

function createEditorStore(initial: PNode) {
  let state: EditorState = {
    doc: initial,
    selection: [],
    past: [],
    future: [],
    dropTargetId: null,
    dropIndicator: null,
    editingText: null,
  };
  let lastMerge: { key: string; at: number } | null = null;
  const listeners = new Set<Listener>();

  const set = (patch: Partial<EditorState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  // Sau undo/redo, bỏ khỏi vùng chọn những node không còn tồn tại.
  const keepExisting = (doc: PNode, ids: string[]) => ids.filter((id) => findNode(doc, id));

  return {
    getState: () => state,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Sửa cây và ghi một bước lịch sử. */
    commit(fn: (doc: PNode) => PNode, options: { select?: string[]; mergeKey?: string } = {}) {
      const next = fn(state.doc);
      if (next === state.doc) {
        if (options.select) set({ selection: options.select });
        return;
      }
      const now = Date.now();
      const merge = options.mergeKey && lastMerge?.key === options.mergeKey && now - lastMerge.at < MERGE_WINDOW_MS;
      lastMerge = options.mergeKey ? { key: options.mergeKey, at: now } : null;
      set({
        doc: next,
        past: merge ? state.past : [...state.past, state.doc].slice(-HISTORY_LIMIT),
        future: [],
        selection: options.select ?? keepExisting(next, state.selection),
      });
    },

    undo() {
      const previous = state.past.at(-1);
      if (!previous) return;
      lastMerge = null;
      set({
        doc: previous,
        past: state.past.slice(0, -1),
        future: [state.doc, ...state.future],
        selection: keepExisting(previous, state.selection),
        editingText: null,
      });
    },

    redo() {
      const next = state.future[0];
      if (!next) return;
      lastMerge = null;
      set({
        doc: next,
        past: [...state.past, state.doc],
        future: state.future.slice(1),
        selection: keepExisting(next, state.selection),
        editingText: null,
      });
    },

    /** Mở bố cục khác: xoá lịch sử. */
    reset(doc: PNode) {
      lastMerge = null;
      set({ doc, selection: [], past: [], future: [], dropTargetId: null, dropIndicator: null, editingText: null });
    },

    select(ids: string[]) {
      set({ selection: ids });
    },

    setDrop(dropTargetId: string | null, dropIndicator: Rect | null = null) {
      if (dropTargetId === state.dropTargetId && sameRect(dropIndicator, state.dropIndicator)) return;
      set({ dropTargetId, dropIndicator });
    },

    setEditingText(editingText: EditorState['editingText']) {
      set({ editingText });
    },
  };
}

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h);

export type EditorStore = ReturnType<typeof createEditorStore>;

// Một editor cho cả trang, nên dùng một store chung (singleton).
// Gốc tạm thời; PlaygroundPage gọi reset() với bố cục thật ngay lần render đầu.
export const editor = createEditorStore({
  id: 'page',
  type: 'Page',
  props: {},
  layout: 'free',
  x: 0,
  y: 0,
  w: 'fill',
  h: 800,
  children: [],
});

/** Đọc một phần state; component chỉ render lại khi giá trị `selector` trả về đổi. */
export function useEditor<T>(selector: (state: EditorState) => T): T {
  return useSyncExternalStore(editor.subscribe, () => selector(editor.getState()));
}
