import type { CSSProperties } from 'react';

import { cn } from '@/lib/utils';
import { getBlock } from '@/playground/registry';
import type { PNode, Size } from '@/playground/model/types';

/**
 * Đổi dữ liệu bố cục (layout, x, y, w, h, auto) thành CSS.
 * Canvas và file HTML xuất ra dùng CHUNG các hàm này, nên hai bên luôn giống nhau.
 */

const px = (size: Size) => (typeof size === 'number' ? `${size}px` : undefined);

/** Style của khung bọc một node, tuỳ theo khung CHA xếp con kiểu gì. */
export function nodeBoxStyle(node: PNode, parent: PNode): CSSProperties {
  // Cha "Tự do": đặt tuyệt đối theo x, y. "hug" = để trình duyệt tự co theo nội dung.
  if (parent.layout === 'free') {
    return {
      position: 'absolute',
      left: node.x,
      top: node.y,
      width: node.w === 'fill' ? '100%' : px(node.w),
      height: node.h === 'fill' ? '100%' : px(node.h),
    };
  }

  // Cha "Tự động" dạng lưới (Chia cột): mỗi con là một ô.
  if (getBlock(parent.type)?.container?.gridClass) {
    return {
      minWidth: 0,
      width: node.w === 'hug' ? 'fit-content' : px(node.w),
      justifySelf: node.w === 'hug' || typeof node.w === 'number' ? 'start' : undefined,
      height: px(node.h),
      alignSelf: node.h === 'fill' ? 'stretch' : undefined,
    };
  }

  // Cha "Tự động" dạng flex: trục chính và trục phụ đổi vai theo hướng xếp.
  const row = (parent.auto?.direction ?? 'column') === 'row';
  const main = row ? node.w : node.h;
  const cross = row ? node.h : node.w;
  const style: CSSProperties = {};
  // Trục chính: "fill" = chia phần còn trống; số = cố định; "hug" = theo nội dung.
  if (main === 'fill') Object.assign(style, { flex: '1 1 0%', [row ? 'minWidth' : 'minHeight']: 0 });
  else style.flex = 'none';
  if (typeof main === 'number') style[row ? 'width' : 'height'] = main;
  // Trục phụ: "fill" = kéo giãn theo khung cha.
  if (cross === 'fill') style.alignSelf = 'stretch';
  else if (typeof cross === 'number') style[row ? 'height' : 'width'] = cross;
  else if (!row) style.maxWidth = '100%';
  return style;
}

/** Class + style của vùng chứa con trong một khung chứa. */
export function contentLayout(node: PNode): { className: string; style: CSSProperties } {
  const block = getBlock(node.type);
  const container = block?.container;
  if (node.layout === 'free' || !container) {
    // Vùng Tự do: mốc toạ độ (relative) cho các con absolute; giãn hết khung.
    return { className: 'relative w-full flex-1 min-h-12', style: {} };
  }
  const auto = node.auto ?? container.auto;
  const props = { ...block.defaultProps, ...node.props };
  const grid = container.gridClass?.(props as never);
  return {
    className: cn('w-full flex-1 min-h-10', grid ? cn('grid', grid) : 'flex', container.autoClass?.(props as never)),
    style: {
      flexDirection: grid ? undefined : auto.direction,
      flexWrap: !grid && auto.direction === 'row' && auto.wrap ? 'wrap' : undefined,
      gap: auto.gap,
      padding: auto.padding || undefined,
      alignItems: auto.align === 'start' ? 'flex-start' : auto.align === 'end' ? 'flex-end' : auto.align,
      justifyContent: grid ? undefined : justifyValues[auto.justify],
    },
  };
}

const justifyValues = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' } as const;

/** Chiều cao của trang Tự do: không cắt mất khối nằm dưới mép (chỉ tính được khối có chiều cao số). */
export function pageHeight(page: PNode): number {
  const base = typeof page.h === 'number' ? page.h : 800;
  if (page.layout !== 'free') return base;
  return Math.max(base, ...page.children.map((child) => child.y + (typeof child.h === 'number' ? child.h : 40)));
}

const pageBase: CSSProperties = { position: 'relative', display: 'flex', flexDirection: 'column' };

/** Style của khung trang (artboard). */
export function pageStyle(page: PNode, width: number): CSSProperties {
  return page.layout === 'free'
    ? { ...pageBase, width, height: pageHeight(page), overflow: 'hidden' }
    : { ...pageBase, width, minHeight: typeof page.h === 'number' ? page.h : 800 };
}
