import type { ObjectField } from '@puckeditor/core';

import { cn } from '@/lib/utils';
import {
  alignSelf,
  ruleOptions,
  widthModes,
  type AlignSelf,
  type WidthMode,
} from '@/playground/design/rules';

/** Nhóm "Bố cục" dùng chung cho mọi block: vị trí của khối trong khung chứa nó. */
export type ItemLayout = {
  width: WidthMode;
  align: AlignSelf;
};

export const defaultItemLayout: ItemLayout = { width: 'auto', align: 'auto' };

export const itemLayoutField: ObjectField<ItemLayout> = {
  type: 'object',
  label: 'Bố cục',
  collapsible: true,
  objectFields: {
    width: { type: 'radio', label: 'Độ rộng', options: ruleOptions(widthModes) },
    align: { type: 'select', label: 'Vị trí trong khung', options: ruleOptions(alignSelf) },
  },
};

/**
 * Đổi lựa chọn bố cục thành class Tailwind.
 * `fallback` dùng cho dữ liệu cũ chưa có field này (mỗi block có mặc định riêng).
 */
export function itemLayoutClass(
  layout: Partial<ItemLayout> | undefined,
  fallback: ItemLayout = defaultItemLayout,
): string {
  const { width, align } = { ...fallback, ...layout };
  return cn(widthModes[width].className, alignSelf[align].className);
}
