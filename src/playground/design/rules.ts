/**
 * Rule bố cục của design system, lấy từ DESIGN.md của holoworks (§1 Spacing, §2 Grouping).
 *
 * Mọi field về khoảng cách / căn lề trong Playground CHỈ được chọn trong các bảng dưới đây,
 * nên người dùng đặt khối thoải mái mà vẫn không thể tạo ra giá trị ngoài rule.
 *
 * Lưu ý: class Tailwind phải viết đầy đủ (vd "gap-3"), không ghép chuỗi kiểu `gap-${n}`,
 * vì Tailwind chỉ sinh CSS cho class nó đọc được nguyên văn trong code.
 */

// Bước khoảng cách (px). 8 = giữa một thứ và phần thuộc về nó; 12 = mọi khoảng cách khác.
export const spacingSteps = {
  '0': { label: '0', gap: 'gap-0', padding: 'p-0' },
  '4': { label: '4px · tiêu đề ↔ mô tả', gap: 'gap-1', padding: 'p-1' },
  '8': { label: '8px · thứ thuộc về nhau', gap: 'gap-2', padding: 'p-2' },
  '12': { label: '12px · mặc định', gap: 'gap-3', padding: 'p-3' },
  '16': { label: '16px · lề Card', gap: 'gap-4', padding: 'p-4' },
  '24': { label: '24px · lề Dialog', gap: 'gap-6', padding: 'p-6' },
} as const;
export type Spacing = keyof typeof spacingSteps;

export const spacingOptions = (Object.keys(spacingSteps) as Spacing[]).map((value) => ({
  value,
  label: spacingSteps[value].label,
}));

// Căn các phần tử con theo trục phụ của khung (align-items).
export const alignItems = {
  start: { label: 'Đầu', className: 'items-start' },
  center: { label: 'Giữa', className: 'items-center' },
  end: { label: 'Cuối', className: 'items-end' },
  stretch: { label: 'Kéo giãn', className: 'items-stretch' },
} as const;
export type AlignItems = keyof typeof alignItems;

// Phân bố các phần tử con theo trục chính của khung (justify-content).
export const justifyContent = {
  start: { label: 'Đầu', className: 'justify-start' },
  center: { label: 'Giữa', className: 'justify-center' },
  end: { label: 'Cuối', className: 'justify-end' },
  between: { label: 'Dàn đều 2 đầu', className: 'justify-between' },
} as const;
export type JustifyContent = keyof typeof justifyContent;

// Vị trí của CHÍNH phần tử trong khung chứa nó (align-self). "auto" = theo khung chứa.
// Trang và Card xếp con theo items-start: khối mặc định rộng vừa nội dung, chọn
// "Độ rộng: Toàn bộ" hoặc "Kéo giãn" thì mới rộng hết khung.
export const alignSelf = {
  auto: { label: 'Theo khung', className: '' },
  start: { label: 'Đầu', className: 'self-start' },
  center: { label: 'Giữa', className: 'self-center' },
  end: { label: 'Cuối', className: 'self-end' },
  stretch: { label: 'Kéo giãn', className: 'self-stretch' },
} as const;
export type AlignSelf = keyof typeof alignSelf;

export const widthModes = {
  auto: { label: 'Vừa nội dung', className: '' },
  full: { label: 'Toàn bộ', className: 'w-full' },
} as const;
export type WidthMode = keyof typeof widthModes;

// Độ rộng tối đa của trang / Card.
export const maxWidths = {
  sm: { label: 'Hẹp (384px)', className: 'max-w-sm' },
  md: { label: 'Vừa (448px)', className: 'max-w-md' },
  lg: { label: 'Rộng (512px)', className: 'max-w-lg' },
  '3xl': { label: 'Văn bản (768px)', className: 'max-w-3xl' },
  '5xl': { label: 'Trang (1024px)', className: 'max-w-5xl' },
  none: { label: 'Không giới hạn', className: 'max-w-none' },
} as const;
export type MaxWidth = keyof typeof maxWidths;

/** Biến một bảng rule { key: { label } } thành option cho field select/radio của Puck. */
export function ruleOptions<K extends string>(table: Record<K, { label: string }>) {
  return (Object.keys(table) as K[]).map((value) => ({ value, label: table[value].label }));
}
