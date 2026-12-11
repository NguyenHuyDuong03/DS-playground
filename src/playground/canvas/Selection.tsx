import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import Moveable from 'react-moveable';
import Selecto from 'react-selecto';

import { editor, useEditor } from '@/playground/model/store';
import { findNode, findParent, topLevelIds } from '@/playground/model/tree';

import { findDropTarget, finishGesture, type DropTarget } from './drop';

const ALL_DIRECTIONS = { top: true, left: true, bottom: true, right: true, center: true, middle: true };

type Gesture = { el: HTMLElement; startW: number; startH: number };

/**
 * Lớp tương tác trên canvas:
 * - Moveable: khung chọn, kéo, resize 8 hướng, snap + đường gióng + khoảng cách px.
 * - Selecto: kéo vùng chọn (marquee) từ chỗ trống.
 *
 * Mọi cú kéo đều do Canvas bắt đầu (gọi `dragStart`), Moveable không tự nghe chuột trên node
 * (`dragTarget` trỏ vào một phần tử ẩn). Nhờ vậy bấm vào khối con bên trong một Card đang chọn
 * sẽ chọn khối con, chứ không kéo cả Card.
 */
export function Selection({
  stage,
  viewport,
  moveableRef,
}: {
  stage: HTMLElement;
  viewport: HTMLElement;
  moveableRef: RefObject<Moveable | null>;
}) {
  const doc = useEditor((state) => state.doc);
  const selection = useEditor((state) => state.selection);
  const editingText = useEditor((state) => state.editingText);
  const [dummy, setDummy] = useState<HTMLDivElement | null>(null);
  const gestures = useRef<Gesture[]>([]);
  const drop = useRef<DropTarget | null>(null);

  // Truyền cho Moveable SELECTOR thay vì phần tử DOM: node đổi khung thì React tạo phần tử mới,
  // còn selector theo id vẫn đúng — Moveable tự tìm lại mỗi lần render.
  const nodeSelector = (id: string) => `[data-node-id="${CSS.escape(id)}"]`;
  const targets = editingText ? [] : selection.map(nodeSelector);

  // Đường gióng: các phần tử cùng khung (trừ chính chúng) + chính vùng chứa của khung (mép, tâm).
  const parent = selection[0] ? findParent(doc, selection[0]) : null;
  const guidelines = parent
    ? [
        ...parent.children.filter((child) => !selection.includes(child.id)).map((child) => nodeSelector(child.id)),
        `[data-drop-id="${CSS.escape(parent.id)}"]`,
      ]
    : [];

  // Sau mỗi lần cây đổi: tìm lại phần tử theo selector (node đổi khung thì phần tử DOM là phần tử
  // MỚI, selector giữ nguyên nên Moveable không tự biết) rồi đo lại khung chọn.
  useLayoutEffect(() => {
    moveableRef.current?.updateSelectors();
    moveableRef.current?.updateRect();
  }, [doc, selection, moveableRef]);

  // Chỉ snap khi mọi phần tử đang chọn nằm trong khung Tự do (khung Tự động tự xếp, snap vô nghĩa).
  const freeParent = selection.every((id) => findParent(doc, id)?.layout === 'free');

  const startGestures = (els: HTMLElement[]) => {
    gestures.current = els.map((el) => ({ el, startW: el.offsetWidth, startH: el.offsetHeight }));
  };

  const trackDrop = (clientX: number, clientY: number) => {
    const types = gestures.current.map((g) => findNode(doc, g.el.dataset.nodeId!)?.type ?? '');
    drop.current = findDropTarget(clientX, clientY, gestures.current.map((g) => g.el), types, stage);
    editor.setDrop(drop.current?.parentId ?? null, drop.current?.indicator ?? null);
  };

  return (
    <>
      <div ref={setDummy} hidden />
      <Moveable
        ref={moveableRef}
        // Một phần tử: khung chọn thường. Nhiều phần tử: Moveable tự chuyển sang chế độ nhóm.
        target={targets.length === 1 ? targets[0] : targets}
        dragTarget={dummy}
        draggable
        resizable
        renderDirections={['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']}
        origin={false}
        throttleDrag={1}
        throttleResize={1}
        // Snap vào mép/tâm phần tử khác và của khung, hiện đường gióng + khoảng cách (px).
        snappable={freeParent}
        snapThreshold={6}
        snapDirections={ALL_DIRECTIONS}
        elementSnapDirections={ALL_DIRECTIONS}
        elementGuidelines={guidelines}
        isDisplaySnapDigit
        isDisplayInnerSnapDigit
        snapGap
        snapDigit={0}
        // ---- Kéo 1 phần tử ----
        onDragStart={({ target }) => startGestures([target as HTMLElement])}
        onDrag={({ target, transform, clientX, clientY }) => {
          target.style.transform = transform;
          trackDrop(clientX, clientY);
        }}
        onDragEnd={({ isDrag }) => isDrag && finishGesture(gestures.current, drop.current, 'drag')}
        // ---- Kéo nhiều phần tử ----
        onDragGroupStart={({ targets: els }) => startGestures(els as HTMLElement[])}
        onDragGroup={({ events, clientX, clientY }) => {
          events.forEach((ev) => (ev.target.style.transform = ev.transform));
          trackDrop(clientX, clientY);
        }}
        onDragGroupEnd={({ isDrag }) => isDrag && finishGesture(gestures.current, drop.current, 'drag')}
        // ---- Resize ----
        onResizeStart={({ target }) => startGestures([target as HTMLElement])}
        onResize={({ target, width, height, drag }) => {
          target.style.width = `${width}px`;
          target.style.height = `${height}px`;
          target.style.transform = drag.transform;
        }}
        onResizeEnd={({ isDrag }) => isDrag && finishGesture(gestures.current, null, 'resize')}
        onResizeGroupStart={({ targets: els }) => startGestures(els as HTMLElement[])}
        onResizeGroup={({ events }) =>
          events.forEach((ev) => {
            ev.target.style.width = `${ev.width}px`;
            ev.target.style.height = `${ev.height}px`;
            ev.target.style.transform = ev.drag.transform;
          })
        }
        onResizeGroupEnd={({ isDrag }) => isDrag && finishGesture(gestures.current, null, 'resize')}
      />
      <Selecto
        container={viewport}
        dragContainer={viewport}
        // Kéo vùng chọn lấy các khối ở cấp đầu tiên của trang.
        selectableTargets={[`[data-parent-id="${CSS.escape(doc.id)}"]`]}
        hitRate={0}
        selectByClick={false}
        selectFromInside={false}
        // Chỉ bắt đầu kéo vùng chọn khi bấm vào chỗ trống (nền canvas hoặc nền trang).
        dragCondition={(e) => {
          const target = e.inputEvent.target as Element;
          if (target.closest('.moveable-control-box, [data-canvas-label]')) return false;
          return !target.closest('[data-node-id]');
        }}
        onSelectEnd={(e) => {
          if (e.isClick) return;
          const picked = e.selected.map((el) => (el as HTMLElement).dataset.nodeId!);
          const shift = (e.inputEvent as MouseEvent).shiftKey;
          const current = editor.getState().selection;
          editor.select(topLevelIds(doc, shift ? [...new Set([...current, ...picked])] : picked));
        }}
      />
    </>
  );
}
