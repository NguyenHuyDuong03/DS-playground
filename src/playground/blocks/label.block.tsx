import type { ComponentConfig } from '@puckeditor/core';

import { Label } from '@/components/ui/label';

import { defaultItemLayout, itemLayoutClass, itemLayoutField, type ItemLayout } from './item-layout';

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
    <Label ref={puck.dragRef} className={itemLayoutClass(layout)}>
      {text}
    </Label>
  ),
};
