import { TypeIcon } from 'lucide-react';

import { Label } from '@/components/ui/label';
import type { BlockDef } from '@/playground/model/types';

import { fillClass } from './fill';

// Label của team không có variant: chỉ chỉnh chữ.
export type LabelBlockProps = {
  text: string;
};

export const LabelBlock: BlockDef<LabelBlockProps> = {
  label: 'Label',
  icon: TypeIcon,
  fields: {
    text: { type: 'text', label: 'Nội dung', inline: true },
  },
  defaultProps: { text: 'Label' },
  size: { free: { w: 'hug', h: 'hug' }, auto: { w: 'hug', h: 'hug' } },
  render: (_props, ctx) => <Label className={fillClass(ctx)}>{ctx.text('text')}</Label>,
};
