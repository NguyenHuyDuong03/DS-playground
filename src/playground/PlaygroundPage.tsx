import { Puck } from '@puckeditor/core';
import { useState } from 'react';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { emptyLayout, loadLayout, type LayoutFile } from '@/playground/lib/storage';
import { config } from '@/playground/puck.config';
import '@/playground/styles/editor.css';
import { Canvas } from '@/playground/ui/Canvas';
import { ComponentLibrary } from '@/playground/ui/ComponentLibrary';
import { DeselectOnBlankClick } from '@/playground/ui/deselect';
import { FieldsPanel } from '@/playground/ui/FieldsPanel';
import { TopBar } from '@/playground/ui/TopBar';
import type { ViewportId } from '@/playground/ui/viewports';

export function PlaygroundPage() {
  // Mở lại bố cục đã lưu (nếu có) ngay lần render đầu.
  const [layout, setLayout] = useState<LayoutFile>(() => loadLayout() ?? emptyLayout());
  const [name, setName] = useState(layout.name);
  const [viewport, setViewport] = useState<ViewportId>('desktop');
  // Prop `data` của <Puck> chỉ là dữ liệu BAN ĐẦU. Khi nhập file mới, đổi `key`
  // để React dựng lại editor từ đầu với dữ liệu mới (và xóa lịch sử undo cũ).
  const [editorKey, setEditorKey] = useState(0);

  const handleImport = (next: LayoutFile) => {
    setLayout(next);
    setName(next.name);
    setEditorKey((key) => key + 1);
  };

  return (
    <TooltipProvider delayDuration={400}>
      <Puck
        key={editorKey}
        config={config}
        data={layout.data}
        iframe={{ enabled: true }}
        overrides={{ iframe: DeselectOnBlankClick }}
      >
        {/* Truyền children vào <Puck> = tự dựng giao diện, thay cho layout mặc định của Puck.
            Editor cần tối thiểu ~1100px: màn hình hẹp hơn thì cuộn ngang, không ép vỡ 3 cột. */}
        <div className="h-svh overflow-x-auto bg-background text-foreground">
          <div className="grid h-full min-w-[1100px] grid-rows-[auto_minmax(0,1fr)]">
            <TopBar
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
              <aside className="min-h-0 border-l bg-sidebar" aria-label="Dock chỉnh sửa">
                <FieldsPanel />
              </aside>
            </div>
          </div>
        </div>
      </Puck>
      <Toaster position="bottom-center" />
    </TooltipProvider>
  );
}
