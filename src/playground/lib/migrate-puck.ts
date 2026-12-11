import { newId } from '@/playground/model/tree';
import type { AutoLayout, PNode, Size } from '@/playground/model/types';

/**
 * Chuyển dữ liệu cũ của Puck (file v1–v3) sang cây node (v4).
 *
 * Bố cục Puck vốn xếp theo luồng (từ trên xuống), nên mọi khung được chuyển thành "Tự động":
 * bố cục mở ra trông giống như trước. Muốn kéo tự do thì đổi khung sang "Tự do" ở panel phải.
 * Những gì không chuyển được thì ghi vào `warnings` để báo cho người dùng.
 */

type PuckNode = { type: string; props: Record<string, unknown> };
type PuckData = { root?: { props?: Record<string, unknown> }; content?: unknown[] };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isPuckNode = (value: unknown): value is PuckNode =>
  isRecord(value) && typeof value.type === 'string' && isRecord(value.props);
const asList = (value: unknown): PuckNode[] => (Array.isArray(value) ? value.filter(isPuckNode) : []);

/** Bước khoảng cách cũ lưu dạng chuỗi ("12"); mới lưu dạng số. */
const num = (value: unknown, fallback: number) => (Number.isFinite(Number(value)) ? Number(value) : fallback);

type OldLayout = { width?: 'auto' | 'full'; align?: string };

export function puckToTree(version: number, data: PuckData): { root: PNode; warnings: string[] } {
  const warnings = new Set<string>();
  const skipped = new Set<string>();
  let lostAlign = 0;

  // ---- Các bước nâng cấp cũ (giữ nguyên logic của storage v1→v3) ----
  let rootProps = { ...(data.root?.props ?? {}) };
  // v1: khối nằm ở data.content thay vì trong slot "content" của trang.
  if (version < 2) rootProps = { ...rootProps, content: data.content ?? [] };

  /** "Bố cục" cũ của khối (độ rộng + vị trí trong khung) → w của node mới. */
  const sizeFrom = (layout: unknown, fallback: OldLayout, parentStretch: boolean): Size => {
    const { width, align } = { ...fallback, ...(isRecord(layout) ? (layout as OldLayout) : {}) };
    if (align === 'start' || align === 'center' || align === 'end') {
      lostAlign++; // Mô hình mới không có căn riêng từng khối: theo căn của khung cha.
      return width === 'full' ? 'fill' : 'hug';
    }
    // Khung cha "Căn nội dung: Kéo giãn" làm mọi khối con giãn hết bề ngang.
    return width === 'full' || align === 'stretch' || parentStretch ? 'fill' : 'hug';
  };

  /** "Căn nội dung" cũ (start/center/end/stretch) → align mới; "stretch" chuyển thành con "Giãn hết". */
  const alignFrom = (value: unknown): { align: AutoLayout['align']; stretch: boolean } => {
    if (value === 'center' || value === 'end') return { align: value, stretch: false };
    return { align: 'start', stretch: value === 'stretch' };
  };

  const convertList = (items: PuckNode[], parentStretch: boolean): PNode[] =>
    items.flatMap((item) => {
      const node = convert(item, parentStretch);
      return node ? [node] : [];
    });

  const base = (type: string, props: Record<string, unknown>, w: Size): PNode => ({
    id: newId(),
    type,
    props,
    layout: 'auto',
    x: 0,
    y: 0,
    w,
    h: 'hug',
    children: [],
  });

  function convert(item: PuckNode, parentStretch: boolean): PNode | null {
    const p = item.props;
    switch (item.type) {
      case 'Button':
      case 'Badge':
      case 'Label':
      case 'Input': {
        const { layout, id, ...props } = p; // id cũ của Puck không dùng nữa: node mới có id riêng
        void id;
        const fallback: OldLayout = item.type === 'Input' ? { width: 'full' } : { width: 'auto' };
        // Khối lá không chứa con: layout không có nghĩa, để "free" giống khối mới tạo.
        return { ...base(item.type, props, sizeFrom(layout, fallback, parentStretch)), layout: 'free' };
      }
      case 'Stack': {
        const { align, stretch } = p.direction === 'column' ? alignFrom(p.align) : alignFrom(p.align === 'stretch' ? 'start' : p.align);
        const auto: AutoLayout = {
          direction: p.direction === 'column' ? 'column' : 'row',
          gap: num(p.gap, 8),
          padding: 0,
          align,
          justify: (['start', 'center', 'end', 'between'] as const).find((v) => v === p.justify) ?? 'start',
          wrap: p.wrap !== false,
        };
        return { ...base('Stack', {}, sizeFrom(p.layout, { width: 'full' }, parentStretch)), auto, children: convertList(asList(p.items), stretch) };
      }
      case 'Grid': {
        // v2: một slot chung "items"; v3: mỗi cột một slot col1…col4.
        const count = ['2', '3', '4'].includes(String(p.columns)) ? Number(p.columns) : 2;
        let columns: PuckNode[][];
        if (Array.isArray(p.items)) {
          if (String(p.columns) === '1') {
            // Lưới 1 cột thực chất là cột dọc.
            return convert({ type: 'Stack', props: { ...p, direction: 'column', align: 'stretch', wrap: false } }, parentStretch);
          }
          columns = Array.from({ length: count }, () => []);
          asList(p.items).forEach((child, i) => columns[i % count].push(child));
        } else {
          columns = ['col1', 'col2', 'col3', 'col4'].slice(0, count).map((key) => asList(p[key]));
        }
        const gap = num(p.gap, 12);
        // Mỗi cột cũ thành một Khung xếp dọc nằm trong Chia cột, giữ đúng nhóm cột.
        const children = columns.map((col) => ({
          ...base('Stack', {}, 'fill' as Size),
          auto: { direction: 'column', gap, padding: 0, align: 'start', justify: 'start', wrap: false } satisfies AutoLayout,
          children: convertList(col, false),
        }));
        return {
          ...base('Grid', { columns: String(count) }, sizeFrom(p.layout, { width: 'full' }, parentStretch)),
          auto: { direction: 'row', gap, padding: 0, align: 'start', justify: 'start', wrap: false },
          children,
        };
      }
      case 'Card': {
        const { align, stretch } = alignFrom(p.align);
        const props = { size: p.size, maxWidth: p.maxWidth, title: p.title, description: p.description };
        return {
          ...base('Card', props, sizeFrom(p.layout, { width: 'full' }, parentStretch)),
          auto: { direction: 'column', gap: num(p.gap, 12), padding: 0, align, justify: 'start', wrap: false },
          children: convertList(asList(p.content), stretch),
        };
      }
      default:
        skipped.add(item.type);
        return null;
    }
  }

  const pageAlign = alignFrom(rootProps.align);
  const root: PNode = {
    id: newId(),
    type: 'Page',
    props: { maxWidth: typeof rootProps.maxWidth === 'string' ? rootProps.maxWidth : 'none' },
    layout: 'auto',
    x: 0,
    y: 0,
    w: 'fill',
    h: 800,
    auto: {
      direction: 'column',
      gap: num(rootProps.gap, 12),
      padding: num(rootProps.padding, 12),
      align: pageAlign.align,
      justify: 'start',
      wrap: false,
    },
    children: convertList(asList(rootProps.content), pageAlign.stretch),
  };

  if (skipped.size) warnings.add(`Bỏ qua component không còn hỗ trợ: ${[...skipped].join(', ')}.`);
  if (lostAlign) {
    warnings.add(`${lostAlign} khối có "Vị trí trong khung" riêng (Trái/Giữa/Phải): nay theo "Căn trục phụ" của khung cha.`);
  }
  return { root, warnings: [...warnings] };
}
