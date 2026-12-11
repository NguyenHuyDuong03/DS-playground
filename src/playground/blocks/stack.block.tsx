import type { ComponentConfig, Slot } from '@puckeditor/core';

import { cn } from '@/lib/utils';
import {
  alignItems,
  contentAligns,
  justifyContent,
  ruleOptions,
  spacingOptions,
  spacingSteps,
  type AlignItems,
  type JustifyContent,
  type Spacing,
} from '@/playground/design/rules';
import { booleanOptions } from '@/playground/lib/options';

import { defaultItemLayout, itemLayoutClass, itemLayoutField, type ItemLayout } from './item-layout';

export type StackBlockProps = {
  direction: 'row' | 'column';
  gap: Spacing;
  align: AlignItems;
  justify: JustifyContent;
  wrap: boolean;
  items: Slot;
  layout: ItemLayout;
};

/** Khung xếp (giống Auto Layout của Figma): đặt các khối theo hàng ngang hoặc cột dọc. */
export const StackBlock: ComponentConfig<StackBlockProps> = {
  label: 'Khung xếp (Stack)',
  // inline: Puck không bọc thêm div, mà gắn vào thẳng phần tử qua puck.dragRef.
  // Nhờ vậy DOM trên canvas và trong file HTML xuất ra giống hệt nhau.
  inline: true,
  fields: {
    direction: {
      type: 'radio',
      label: 'Hướng',
      options: [
        { value: 'row', label: 'Hàng ngang' },
        { value: 'column', label: 'Cột dọc' },
      ],
    },
    gap: { type: 'select', label: 'Khoảng cách', options: spacingOptions },
    align: { type: 'select', label: 'Căn trục phụ', options: ruleOptions(alignItems) },
    justify: { type: 'select', label: 'Phân bố trục chính', options: ruleOptions(justifyContent) },
    wrap: { type: 'radio', label: 'Tự xuống dòng', options: booleanOptions },
    items: { type: 'slot', label: 'Nội dung' },
    layout: itemLayoutField,
  },
  defaultProps: {
    direction: 'row',
    gap: '8',
    align: 'center',
    justify: 'start',
    wrap: true,
    items: [],
    layout: { ...defaultItemLayout, width: 'full' },
  },
  render: ({ direction, gap, align, justify, wrap, items: Items, layout, puck }) => (
    <div ref={puck.dragRef} className={cn('min-w-0', itemLayoutClass(layout))}>
      <Items
        className={cn(
          'flex',
          direction === 'row' ? 'flex-row' : 'flex-col',
          wrap && direction === 'row' && 'flex-wrap',
          spacingSteps[gap].gap,
          // Cột dọc: kéo giãn hàng của từng khối con (dễ thả trúng), căn bên trong hàng.
          // Hàng ngang: căn theo trục phụ như cũ; đặt lại --ds-fill để khối con không giãn.
          direction === 'column'
            ? cn('items-stretch', contentAligns[align].className)
            : cn(alignItems[align].className, '[--ds-fill:0_1_auto]'),
          justifyContent[justify].className,
          // Khung rỗng vẫn cần chỗ để thả khối vào khi đang chỉnh sửa.
          puck.isEditing && 'min-h-10',
        )}
      />
    </div>
  ),
};
