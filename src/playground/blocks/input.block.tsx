import type { ComponentConfig } from '@puckeditor/core';

import { Input } from '@/components/ui/input';
import { booleanOptions, optionsFrom } from '@/playground/lib/options';

import { itemLayoutField, type ItemLayout } from './item-layout';
import { itemChildClass, ItemRow } from './item-row';

const fullWidth: ItemLayout = { width: 'full', align: 'auto' };

// Input của team không có cva: chỉ nhận các thuộc tính gốc của thẻ <input>.
const typeLabels = {
  text: 'text',
  email: 'email',
  password: 'password',
  number: 'number',
  search: 'search',
} as const;

export type InputBlockProps = {
  type: keyof typeof typeLabels;
  placeholder: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  layout: ItemLayout;
};

export const InputBlock: ComponentConfig<InputBlockProps> = {
  label: 'Input',
  inline: true,
  fields: {
    type: { type: 'select', label: 'Kiểu (type)', options: optionsFrom(typeLabels) },
    // Placeholder là thuộc tính của thẻ input, không gõ trên canvas được: sửa ở dock.
    placeholder: { type: 'text', label: 'Placeholder' },
    required: { type: 'radio', label: 'Bắt buộc (required)', options: booleanOptions },
    readOnly: { type: 'radio', label: 'Chỉ đọc (readOnly)', options: booleanOptions },
    disabled: { type: 'radio', label: 'Vô hiệu (disabled)', options: booleanOptions },
    layout: itemLayoutField,
  },
  defaultProps: {
    type: 'text',
    placeholder: 'Nhập nội dung…',
    required: false,
    readOnly: false,
    disabled: false,
    // Input của team mặc định đã rộng hết khung (w-full).
    layout: fullWidth,
  },
  render: ({ type, placeholder, disabled, readOnly, required, layout, puck }) => (
    <ItemRow layout={layout} fallback={fullWidth} dragRef={puck.dragRef}>
      <Input
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        // Khi đang chỉnh sửa, không cho gõ vào input để cú bấm dùng cho việc chọn khối.
        tabIndex={puck.isEditing ? -1 : undefined}
        className={itemChildClass}
      />
    </ItemRow>
  ),
};
