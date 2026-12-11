import { useEffect } from 'react';

import {
  deleteSelection,
  duplicateSelection,
  nudgeSelection,
  reorderSelection,
} from '@/playground/model/actions';
import { editor } from '@/playground/model/store';

const isTyping = (target: EventTarget | null) =>
  target instanceof Element &&
  !!target.closest('input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]');

/** Phím tắt của canvas. Bỏ qua khi đang gõ trong ô nhập liệu (để phím hoạt động bình thường ở đó). */
export function useCanvasShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      const hasSelection = editor.getState().selection.length > 0;

      // Undo / redo: ⌘Z, ⌘⇧Z, Ctrl+Y.
      if (mod && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) editor.redo();
        else editor.undo();
        return;
      }
      if (mod && key === 'y') {
        event.preventDefault();
        editor.redo();
        return;
      }
      if (!hasSelection) return;

      if (event.key === 'Escape') editor.select([]);
      else if (event.key === 'Delete' || event.key === 'Backspace') deleteSelection();
      else if (mod && key === 'd') duplicateSelection();
      // ⌘] / ⌘[: lên/xuống một lớp. Thêm Shift: lên trên cùng / xuống dưới cùng.
      // (Shift+] trên nhiều bàn phím cho ra "}", nên so cả event.code.)
      else if (mod && (event.code === 'BracketRight' || key === ']')) reorderSelection(1, event.shiftKey);
      else if (mod && (event.code === 'BracketLeft' || key === '[')) reorderSelection(-1, event.shiftKey);
      else if (event.key.startsWith('Arrow') && !mod) {
        const step = event.shiftKey ? 10 : 1;
        const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
        const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
        nudgeSelection(dx, dy);
      } else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
