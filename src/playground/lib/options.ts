/**
 * Biến một bảng { giá trị: nhãn } thành danh sách option cho field select/radio của panel thuộc tính.
 *
 * Dùng kèm `satisfies Record<KiểuVariant, string>` ở chỗ khai báo: TypeScript sẽ báo lỗi
 * nếu bảng THIẾU hoặc THỪA một variant so với `cva` trong components/ui.
 * Nhờ vậy danh sách variant luôn khớp code thật, không tự bịa được.
 */
export function optionsFrom<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

export const booleanOptions = [
  { value: false, label: 'Không' },
  { value: true, label: 'Có' },
];
