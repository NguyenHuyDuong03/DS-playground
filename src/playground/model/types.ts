import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * Mô hình dữ liệu của bố cục: một CÂY node.
 *
 * - `layout` nói cách node XẾP CON của nó (chỉ có nghĩa với khung chứa):
 *   "free" = con đặt theo x, y (position absolute); "auto" = con xếp bằng flex/grid.
 * - `x`, `y` chỉ dùng khi node CHA đang "free".
 * - `w`, `h`: số px (cố định), "hug" (vừa nội dung) hoặc "fill" (giãn hết, chỉ trong khung "auto").
 */
export type Size = number | 'hug' | 'fill';

export type LayoutMode = 'free' | 'auto';

export type AutoLayout = {
  direction: 'row' | 'column';
  gap: number;
  padding: number;
  /** Căn theo trục phụ (align-items). */
  align: 'start' | 'center' | 'end';
  /** Phân bố theo trục chính (justify-content). */
  justify: 'start' | 'center' | 'end' | 'between';
  /** Tự xuống dòng (chỉ với hàng ngang). */
  wrap: boolean;
};

export type PNode = {
  id: string;
  type: string;
  props: Record<string, unknown>;
  layout: LayoutMode;
  x: number;
  y: number;
  w: Size;
  h: Size;
  auto?: AutoLayout;
  children: PNode[];
};

// ---------- Định nghĩa field: dùng để sinh panel thuộc tính bên phải ----------

export type FieldOption<V = string | boolean> = { value: V; label: string };

export type Field =
  | { type: 'text'; label: string; inline?: boolean }
  | { type: 'textarea'; label: string; inline?: boolean }
  | { type: 'select'; label: string; options: FieldOption[] }
  | { type: 'radio'; label: string; options: FieldOption[] };

export type Fields<P> = { [K in keyof P]?: Field };

// ---------- Định nghĩa block (một component trong thư viện) ----------

/** Những gì block cần để tự vẽ. Canvas và file HTML xuất ra dùng CHUNG hàm render này. */
export type RenderContext = {
  /** true khi vẽ trên canvas (đang chỉnh sửa), false khi xuất HTML. */
  editing: boolean;
  /** Node đang có kích thước cố định / giãn: component bên trong phải lấp đầy khung node. */
  fillWidth: boolean;
  fillHeight: boolean;
  /** Chữ sửa được: trên canvas thì double-click để sửa, khi xuất thì là chữ thường. */
  text: (field: string) => ReactNode;
  /** Vùng chứa con (chỉ khung chứa mới có). Block đặt nó vào đúng chỗ của mình. */
  content: ReactNode;
};

export type SizeDefaults = { w: Size; h: Size };

export type BlockDef<P extends Record<string, unknown> = Record<string, unknown>> = {
  label: string;
  icon: LucideIcon;
  fields: Fields<P>;
  defaultProps: P;
  /** Kích thước khi mới thả vào khung Tự do / khung Tự động. */
  size: { free: SizeDefaults; auto: SizeDefaults };
  /** Chỉ khung chứa mới có: cách xếp con mặc định và các loại không được thả vào. */
  container?: {
    layout: LayoutMode;
    auto: AutoLayout;
    disallow?: string[];
    /** Khung Tự động xếp con bằng CSS grid (Chia cột) thay vì flex. Trả về class số cột. */
    gridClass?: (props: P) => string;
    /** Class thêm cho vùng chứa con khi ở chế độ Tự động (vd độ rộng tối đa của trang). */
    autoClass?: (props: P) => string;
  };
  render: (props: P, ctx: RenderContext) => ReactNode;
};
