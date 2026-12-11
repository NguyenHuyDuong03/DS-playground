import type { ComponentConfig } from '@puckeditor/core';

import { Label } from '@/components/ui/label';

import { defaultItemLayout, itemLayoutField, type ItemLayout } from './item-layout';
import { itemChildClass, ItemRow } from './item-row';

// Label của team không có variant: chỉnh chữ và vị trí.
export type LabelBlockProps = {
  text: string;
  layout: ItemLayout;
};

export const LabelBlock: ComponentConfig<LabelBlockProps> = {
  label: 'Label',
  inline: true,
  fields: {
    text: { type: 'text', label: 'Nội dung', contentEditable: true },
    layout: itemLayoutField,
  },
  defaultProps: { text: 'Label', layout: defaultItemLayout },
  render: ({ text, layout, puck }) => (
    <ItemRow layout={layout} dragRef={puck.dragRef}>
      <Label className={itemChildClass}>{text}</Label>
    </ItemRow>
  ),
};
