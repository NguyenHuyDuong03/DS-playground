import type { ReactNode, Ref } from 'react';

import { cn } from '@/lib/utils';
import { alignSelf, widthModes } from '@/playground/design/rules';

import { defaultItemLayout, type ItemLayout } from './item-layout';

/**
 * "Hàng" bọc quanh một khối lá (Button, Badge, Label, Input).
 *
 * Vì sao cần: Puck chỉ nhận thả vào một khung khi khung còn TRỐNG. Khung đã có khối thì
 * con trỏ phải chạm vào chính các khối con. Nếu Button co về bên trái, phần trống bên
 * phải không nhận thả → rất khó thêm khối thứ 2. Hàng này rộng hết khung (khung dọc kéo
 * giãn con), nên rê chuột ở đâu trên hàng cũng trúng; còn Button bên trong vẫn rộng vừa
 * nội dung và được căn trái/giữa/phải bằng biến --ds-justify.
 *
 * Hàng được render cả trên canvas lẫn khi xuất HTML, nên hai nơi vẫn giống hệt nhau.
 */
export function ItemRow({
  layout,
  fallback = defaultItemLayout,
  dragRef,
  children,
}: {
  layout: Partial<ItemLayout> | undefined;
  fallback?: ItemLayout;
  dragRef: Ref<HTMLDivElement> | null;
  children: ReactNode;
}) {
  const { width, align } = { ...fallback, ...layout };
  return (
    <div
      ref={dragRef ?? undefined}
      className={cn(
        'flex min-w-0 [justify-content:var(--ds-justify,flex-start)]',
        alignSelf[align].row,
        // "Toàn bộ": hàng rộng hết (cả trong Khung xếp ngang) và khối bên trong giãn theo.
        width === 'full' && cn(widthModes.full.className, '[--ds-fill:1_1_0%]'),
      )}
    >
      {children}
    </div>
  );
}

/** Class cho khối nằm trong ItemRow: giãn ra khi --ds-fill bật, mặc định giữ kích thước nội dung. */
export const itemChildClass = 'min-w-0 [flex:var(--ds-fill,0_1_auto)]';
