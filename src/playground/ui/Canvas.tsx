import { createUsePuck, Puck } from '@puckeditor/core';
import { MousePointerClickIcon } from 'lucide-react';

import type { PlaygroundConfig } from '@/playground/puck.config';

import { useDeselect } from './use-deselect';
import { viewports, type ViewportId } from './viewports';

const usePuck = createUsePuck<PlaygroundConfig>();

/**
 * Cột giữa: nền chấm lưới + một "frame" có bề ngang đúng khung màn hình đang chọn.
 * Frame hẹp hơn chỗ trống thì nằm giữa; rộng hơn thì co lại vừa cột (max-w-full).
 */
export function Canvas({ viewport }: { viewport: ViewportId }) {
  const { label, width } = viewports[viewport];
  const isEmpty = usePuck((state) => {
    const content = state.appState.data.root.props?.content;
    return !Array.isArray(content) || content.length === 0;
  });

  const deselect = useDeselect();

  return (
    // Bấm vào nền chấm lưới (ngoài frame) cũng bỏ chọn khối, như bấm ra ngoài artboard trong Figma.
    <div
      className="ds-canvas-bg h-full overflow-auto"
      onClick={(event) => {
        if (!(event.target as Element).closest('[data-canvas-frame]')) deselect();
      }}
    >
      <div className="flex min-h-full flex-col px-8 pt-6 pb-10">
        <div className="mx-auto flex w-full flex-1 flex-col" style={{ maxWidth: width }}>
          {/* Nhãn frame như trong Figma: tên khung + bề ngang. */}
          <div className="flex items-baseline gap-2 pb-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{label}</span>
            <span className="tabular-nums">{width}px</span>
          </div>

          {/* grid: phần tử con (khung Preview của Puck) giãn hết chiều cao, iframe 100% mới có chỗ. */}
          <div
            data-canvas-frame
            className="relative grid flex-1 overflow-hidden rounded-lg bg-background shadow-md ring-1 ring-foreground/8"
          >
            {/* Canvas chạy trong iframe, nên media query của component phản ứng đúng theo bề ngang frame. */}
            <Puck.Preview />
            {isEmpty && <EmptyHint />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Gợi ý khi trang chưa có khối nào: dạy cách dùng thay vì để frame trắng. */
function EmptyHint() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center p-8">
      <div className="max-w-xs text-center">
        <MousePointerClickIcon className="mx-auto mb-3 size-5 text-muted-foreground" aria-hidden />
        <p className="font-medium">Kéo một thành phần vào đây</p>
        <p className="mt-1 text-xs text-pretty text-muted-foreground">
          Bắt đầu bằng Khung xếp hoặc Chia cột để dàn bố cục, rồi thả Button, Input, Card vào trong.
        </p>
      </div>
    </div>
  );
}
