import { TextCursorInputIcon } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { booleanOptions, optionsFrom } from '@/playground/lib/options';
import type { BlockDef } from '@/playground/model/types';

import { fillClass } from './fill';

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
};

export const InputBlock: BlockDef<InputBlockProps> = {
  label: 'Input',
  icon: TextCursorInputIcon,
  fields: {
    type: { type: 'select', label: 'Kiểu (type)', options: optionsFrom(typeLabels) },
    // Placeholder là thuộc tính của thẻ input, không gõ trên canvas được: sửa ở panel.
    placeholder: { type: 'text', label: 'Placeholder' },
    required: { type: 'radio', label: 'Bắt buộc (required)', options: booleanOptions },
    readOnly: { type: 'radio', label: 'Chỉ đọc (readOnly)', options: booleanOptions },
    disabled: { type: 'radio', label: 'Vô hiệu (disabled)', options: booleanOptions },
  },
  defaultProps: {
    type: 'text',
    placeholder: 'Nhập nội dung…',
    required: false,
    readOnly: false,
    disabled: false,
  },
  // Input của team mặc định rộng hết khung (w-full), nên trong khung Tự do cần một độ rộng cố định.
  size: { free: { w: 240, h: 'hug' }, auto: { w: 'fill', h: 'hug' } },
  render: ({ type, placeholder, disabled, readOnly, required }, ctx) => (
    <Input
      type={type}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      // Khi đang chỉnh sửa, không cho focus/gõ vào input: cú bấm dùng để chọn và kéo khối.
      tabIndex={ctx.editing ? -1 : undefined}
      className={fillClass(ctx)}
    />
  ),
};
