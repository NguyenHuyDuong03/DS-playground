import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Canvas } from '@/playground/canvas/Canvas';
import { findDropTarget } from '@/playground/canvas/drop';
import { getCanvasStage } from '@/playground/canvas/stage';
import { emptyLayout, loadLayout, type ParsedLayout } from '@/playground/lib/storage';
import { addNode, createNode } from '@/playground/model/actions';
import { editor } from '@/playground/model/store';
import { findNode } from '@/playground/model/tree';
import { registry, type ComponentName } from '@/playground/registry';
import '@/playground/styles/editor.css';
import { ComponentLibrary } from '@/playground/ui/ComponentLibrary';
import { FieldsPanel } from '@/playground/ui/FieldsPanel';
import { TopBar } from '@/playground/ui/TopBar';
import type { ViewportId } from '@/playground/ui/viewports';

/** Báo những gì không chuyển được khi mở bố cục cũ. */
function showWarnings(warnings: string[]) {
  if (warnings.length) toast.warning('Đã chuyển bố cục cũ sang định dạng mới', { description: warnings.join(' ') });
}

export function PlaygroundPage() {
  // Mở lại bố cục đã lưu (nếu có) ngay lần render đầu.
  const [initial] = useState<ParsedLayout>(() => {
    const parsed = loadLayout() ?? { layout: emptyLayout(), warnings: [] };
    editor.reset(parsed.layout.root);
    return parsed;
  });
  const [name, setName] = useState(initial.layout.name);
  const [viewport, setViewport] = useState<ViewportId>('desktop');
  // Đổi `key` của TopBar khi nhập file để mốc "đã lưu" được tính lại từ bố cục mới.
  const [fileKey, setFileKey] = useState(0);
  const [dragging, setDragging] = useState<ComponentName | null>(null);

  useEffect(() => showWarnings(initial.warnings), [initial]);

  const handleImport = ({ layout, warnings }: ParsedLayout) => {
    editor.reset(layout.root);
    setName(layout.name);
    setFileKey((key) => key + 1);
    showWarnings(warnings);
  };

  // ---- Kéo từ thư viện vào canvas (dnd-kit) ----
  // distance 4: phải rê chuột 4px mới tính là kéo, nên bấm thường vẫn là "click để thêm".
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  /** Vị trí con trỏ = toạ độ lúc nhấn chuột + quãng đường đã kéo. */
  const pointer = (event: DragMoveEvent | DragEndEvent) => {
    const start = event.activatorEvent as PointerEvent;
    return { x: start.clientX + event.delta.x, y: start.clientY + event.delta.y };
  };

  const dropTargetAt = (event: DragMoveEvent | DragEndEvent) => {
    const stage = getCanvasStage();
    const type = event.active.data.current?.type as ComponentName | undefined;
    if (!stage || !type) return null;
    const { x, y } = pointer(event);
    return { type, target: findDropTarget(x, y, [], [type], stage), x, y };
  };

  const onDragMove = (event: DragMoveEvent) => {
    const hit = dropTargetAt(event);
    editor.setDrop(hit?.target?.parentId ?? null, hit?.target?.indicator ?? null);
  };

  const onDragEnd = (event: DragEndEvent) => {
    setDragging(null);
    const hit = dropTargetAt(event);
    editor.setDrop(null);
    if (!hit?.target) return;
    const parent = findNode(editor.getState().doc, hit.target.parentId);
    if (!parent) return;
    // Khung Tự do: góc trên-trái của khối mới nằm ở chỗ thả. Khung Tự động: chèn vào vị trí vạch báo.
    const box = hit.target.content.getBoundingClientRect();
    const node = createNode(hit.type, parent.layout, hit.x - box.left - 8, hit.y - box.top - 8);
    addNode(parent.id, node, parent.layout === 'auto' ? hit.target.index : undefined);
  };

  return (
    <TooltipProvider delayDuration={400}>
      <DndContext
        sensors={sensors}
        onDragStart={(event: DragStartEvent) => setDragging(event.active.data.current?.type ?? null)}
        onDragMove={onDragMove}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setDragging(null);
          editor.setDrop(null);
        }}
      >
        {/* Editor cần tối thiểu ~1100px: màn hình hẹp hơn thì cuộn ngang, không ép vỡ 3 cột. */}
        <div className="h-svh overflow-x-auto bg-background text-foreground">
          <div className="grid h-full min-w-[1100px] grid-rows-[auto_minmax(0,1fr)]">
            <TopBar
              key={fileKey}
              name={name}
              onNameChange={setName}
              onImport={handleImport}
              viewport={viewport}
              onViewportChange={setViewport}
            />
            <div className="grid min-h-0 grid-cols-[15rem_minmax(0,1fr)_20rem]">
              <aside className="min-h-0 border-r bg-sidebar" aria-label="Thư viện thành phần">
                <ComponentLibrary />
              </aside>
              <main className="min-h-0" aria-label="Canvas">
                <Canvas viewport={viewport} />
              </main>
              <aside className="min-h-0 border-l bg-sidebar" aria-label="Panel thuộc tính">
                <FieldsPanel />
              </aside>
            </div>
          </div>
        </div>
        {/* Bóng mờ đi theo con trỏ khi kéo từ thư viện. */}
        <DragOverlay dropAnimation={null}>
          {dragging && <DragGhost name={dragging} />}
        </DragOverlay>
      </DndContext>
      <Toaster position="bottom-center" />
    </TooltipProvider>
  );
}

function DragGhost({ name }: { name: ComponentName }) {
  const Icon = registry[name].icon;
  return (
    <div className="flex h-8 w-max items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs shadow-md">
      <Icon className="size-3.5 text-muted-foreground" aria-hidden />
      {registry[name].label}
    </div>
  );
}
