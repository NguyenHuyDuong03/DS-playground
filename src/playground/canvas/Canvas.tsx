import { MousePointerClickIcon } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type Moveable from 'react-moveable';

import { editor, useEditor } from '@/playground/model/store';
import { findNode, topLevelIds } from '@/playground/model/tree';
import { pageStyle } from '@/playground/render/layout-style';
import { viewports, type ViewportId } from '@/playground/ui/viewports';

import { NodeView } from './NodeView';
import { Selection } from './Selection';
import { setCanvasStage } from './stage';
import { useCanvasShortcuts } from './use-shortcuts';

/**
 * Cột giữa: nền chấm lưới + khung trang (artboard) rộng đúng khung màn hình đang chọn.
 * Khung không bị co lại: khung Tự do dùng toạ độ px, co lại sẽ làm lệch mọi vị trí.
 */
export function Canvas({ viewport }: { viewport: ViewportId }) {
  const { label, width } = viewports[viewport];
  const doc = useEditor((state) => state.doc);
  const [viewportEl, setViewportEl] = useState<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const moveableRef = useRef<Moveable>(null);

  useCanvasShortcuts();

  useEffect(() => {
    setCanvasStage(stage);
    return () => setCanvasStage(null);
  }, [stage]);

  // Bấm chuột: chọn khối (Shift = thêm/bớt) và bắt đầu kéo ngay trong cùng một cú bấm, như Figma.
  const onMouseDown = (event: MouseEvent) => {
    if (event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('.moveable-control-box, [contenteditable="plaintext-only"]')) return;
    const nodeEl = target.closest<HTMLElement>('[data-node-id]');
    const { selection, doc: root } = editor.getState();

    if (!nodeEl) {
      // Chỗ trống (nền trang / nền canvas): bỏ chọn; Selecto sẽ lo kéo vùng chọn.
      if (!event.shiftKey) editor.select([]);
      return;
    }
    const id = nodeEl.dataset.nodeId!;
    if (event.shiftKey) {
      editor.select(selection.includes(id) ? selection.filter((s) => s !== id) : topLevelIds(root, [...selection, id]));
      return;
    }
    const moveable = moveableRef.current;
    if (selection.includes(id)) {
      moveable?.dragStart(event.nativeEvent);
    } else {
      editor.select([id]);
      // Chờ Moveable nhận phần tử mới rồi mới bắt đầu kéo.
      void moveable?.waitToChangeTarget().then(() => moveable.dragStart(event.nativeEvent));
    }
  };

  // Double-click vào chữ: sửa chữ trực tiếp.
  const onDoubleClick = (event: MouseEvent) => {
    const field = (event.target as Element).closest<HTMLElement>('[data-inline-field]');
    const nodeEl = field?.closest<HTMLElement>('[data-node-id]');
    if (!field || !nodeEl) return;
    const node = findNode(editor.getState().doc, nodeEl.dataset.nodeId!);
    if (!node) return;
    editor.select([node.id]);
    editor.setEditingText({ id: node.id, field: field.dataset.inlineField! });
  };

  return (
    <div ref={setViewportEl} className="ds-canvas-bg h-full overflow-auto" onMouseDown={onMouseDown} onDoubleClick={onDoubleClick}>
      <div ref={setStage} className="ds-stage relative flex min-h-full min-w-fit flex-col items-center px-8 pt-6 pb-10">
        <div>
          {/* Nhãn khung như trong Figma: tên khung + bề ngang. */}
          <div data-canvas-label className="flex items-baseline gap-2 pb-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{label}</span>
            <span className="tabular-nums">{width}px</span>
            <span className="ml-auto">{doc.layout === 'free' ? 'Tự do' : 'Tự động'}</span>
          </div>
          <div
            data-canvas-frame
            className="rounded-lg bg-background shadow-md ring-1 ring-foreground/8"
            style={pageStyle(doc, width)}
          >
            <NodeView node={doc} parent={null} />
            {doc.children.length === 0 && <EmptyHint />}
          </div>
        </div>
        <DropIndicator />
        {stage && viewportEl && <Selection stage={stage} viewport={viewportEl} moveableRef={moveableRef} />}
      </div>
    </div>
  );
}

/** Vạch báo vị trí chèn khi thả vào khung Tự động. */
function DropIndicator() {
  const rect = useEditor((state) => state.dropIndicator);
  if (!rect) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 rounded-full bg-primary"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    />
  );
}

/** Gợi ý khi trang chưa có khối nào: dạy cách dùng thay vì để khung trắng. */
function EmptyHint() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center p-8">
      <div className="max-w-xs text-center">
        <MousePointerClickIcon className="mx-auto mb-3 size-5 text-muted-foreground" aria-hidden />
        <p className="font-medium">Kéo một thành phần vào đây</p>
        <p className="mt-1 text-xs text-pretty text-muted-foreground">
          Thả ở đâu nằm ở đó. Kéo vào Card hoặc Khung xếp để gom nhóm; đổi khung sang “Tự động” để tự xếp hàng.
        </p>
      </div>
    </div>
  );
}
