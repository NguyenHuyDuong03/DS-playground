import { Puck } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { useState } from 'react';

import { Toaster } from '@/components/ui/sonner';
import { emptyLayout, loadLayout, type LayoutFile } from '@/playground/lib/storage';
import { config } from '@/playground/puck.config';
import { Canvas } from '@/playground/ui/Canvas';
import { ComponentLibrary } from '@/playground/ui/ComponentLibrary';
import { FieldsPanel } from '@/playground/ui/FieldsPanel';
import { TopBar } from '@/playground/ui/TopBar';

export function PlaygroundPage() {
  // Mở lại bố cục đã lưu (nếu có) ngay lần render đầu.
  const [layout, setLayout] = useState<LayoutFile>(() => loadLayout() ?? emptyLayout());
  const [name, setName] = useState(layout.name);
  // Prop `data` của <Puck> chỉ là dữ liệu BAN ĐẦU. Khi nhập file mới, đổi `key`
  // để React dựng lại editor từ đầu với dữ liệu mới (và xóa lịch sử undo cũ).
  const [editorKey, setEditorKey] = useState(0);

  const handleImport = (next: LayoutFile) => {
    setLayout(next);
    setName(next.name);
    setEditorKey((key) => key + 1);
  };

  return (
    <>
      <Puck key={editorKey} config={config} data={layout.data} iframe={{ enabled: true }}>
        {/* Truyền children vào <Puck> = tự dựng giao diện, thay cho layout mặc định của Puck.
            Editor cần tối thiểu ~1100px: màn hình hẹp hơn thì cuộn ngang, không ép vỡ 3 cột. */}
        <div className="h-svh overflow-x-auto bg-background">
          <div className="grid h-full min-w-[1100px] grid-rows-[auto_minmax(0,1fr)]">
            <TopBar name={name} onNameChange={setName} onImport={handleImport} />
            <div className="grid min-h-0 grid-cols-[16rem_minmax(0,1fr)_22rem]">
              <aside className="min-h-0 border-r" aria-label="Thư viện component">
                <ComponentLibrary />
              </aside>
              <main className="min-h-0" aria-label="Canvas">
                <Canvas />
              </main>
              <aside className="min-h-0 border-l" aria-label="Dock chỉnh sửa">
                <FieldsPanel />
              </aside>
            </div>
          </div>
        </div>
      </Puck>
      <Toaster position="bottom-right" />
    </>
  );
}
