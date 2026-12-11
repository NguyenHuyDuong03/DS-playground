import { useEffect, type ReactNode } from 'react';

import { useDeselect } from './use-deselect';

// Những chỗ bấm vào KHÔNG tính là "ra ngoài": chính các khối, thanh thao tác và khung viền của Puck.
const KEEP_SELECTION = '[data-puck-component], [data-puck-overlay], [data-puck-overlay-portal]';

/**
 * Bọc iframe canvas (dùng qua `overrides.iframe` của Puck): bấm vào chỗ trống trong trang
 * thì bỏ chọn khối.
 *
 * Vì sao nghe ở cấp document: khi bấm trúng một khối, Puck chặn sự kiện lan tiếp
 * (stopPropagation) để chọn khối đó. Nên cú bấm nào lên được tới document là cú bấm
 * KHÔNG trúng khối nào, tức là "bấm ra ngoài".
 */
export function DeselectOnBlankClick({ children, document }: { children: ReactNode; document?: Document }) {
  const deselect = useDeselect();
  useEffect(() => {
    if (!document) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.(KEEP_SELECTION)) return;
      deselect();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [deselect, document]);
  return <>{children}</>;
}
