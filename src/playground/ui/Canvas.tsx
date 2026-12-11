import { Puck } from '@puckeditor/core';
import { MonitorIcon, SmartphoneIcon, TabletIcon } from 'lucide-react';
import { useState } from 'react';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

// Các khung màn hình của canvas. Desktop chiếm toàn bộ bề ngang cột giữa.
const viewports = {
  desktop: { label: 'Desktop', width: '100%', icon: MonitorIcon },
  tablet: { label: 'Tablet', width: '768px', icon: TabletIcon },
  mobile: { label: 'Mobile', width: '375px', icon: SmartphoneIcon },
} as const;

type ViewportId = keyof typeof viewports;

/** Cột giữa: thanh chọn khung màn hình + vùng kéo thả của Puck. */
export function Canvas() {
  const [viewport, setViewport] = useState<ViewportId>('desktop');
  const current = viewports[viewport];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-center gap-3 border-b px-3 py-2">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={viewport}
          // Radix trả về "" khi bấm lại nút đang chọn: giữ nguyên lựa chọn cũ.
          onValueChange={(value) => value && setViewport(value as ViewportId)}
          aria-label="Khung màn hình"
        >
          {(Object.keys(viewports) as ViewportId[]).map((id) => {
            const { label, icon: Icon } = viewports[id];
            return (
              <ToggleGroupItem key={id} value={id} aria-label={label}>
                <Icon />
                {label}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
        <span className="w-16 text-xs text-muted-foreground tabular-nums">
          {current.width === '100%' ? 'Tự co giãn' : current.width}
        </span>
      </div>

      <div className="flex-1 overflow-auto bg-muted p-6">
        {/* Canvas chạy trong iframe, nên media query trong component phản ứng đúng theo bề ngang khung này. */}
        <div
          className="mx-auto h-full max-w-full overflow-hidden rounded-lg bg-background shadow-sm ring-1 ring-foreground/10 transition-[width]"
          style={{ width: current.width }}
        >
          <Puck.Preview />
        </div>
      </div>
    </div>
  );
}
