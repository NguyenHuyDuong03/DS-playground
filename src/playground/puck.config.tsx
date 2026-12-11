import type { Config, Slot } from '@puckeditor/core';

import { cn } from '@/lib/utils';
import {
  contentAligns,
  maxWidths,
  ruleOptions,
  spacingOptions,
  spacingSteps,
  type ContentAlign,
  type MaxWidth,
  type Spacing,
} from '@/playground/design/rules';

import { BadgeBlock, type BadgeBlockProps } from './blocks/badge.block';
import { ButtonBlock, type ButtonBlockProps } from './blocks/button.block';
import { CardBlock, type CardBlockProps } from './blocks/card.block';
import { GridBlock, type GridBlockProps } from './blocks/grid.block';
import { InputBlock, type InputBlockProps } from './blocks/input.block';
import { LabelBlock, type LabelBlockProps } from './blocks/label.block';
import { StackBlock, type StackBlockProps } from './blocks/stack.block';

// Tên component (key) được lưu trong JSON bố cục: đổi tên sẽ làm hỏng bố cục cũ.
type Components = {
  Button: ButtonBlockProps;
  Badge: BadgeBlockProps;
  Input: InputBlockProps;
  Label: LabelBlockProps;
  Stack: StackBlockProps;
  Grid: GridBlockProps;
  Card: CardBlockProps;
};

/** Cài đặt của cả trang: hiện ở dock khi chưa chọn khối nào. */
export type PageProps = {
  padding: Spacing;
  gap: Spacing;
  maxWidth: MaxWidth;
  align: ContentAlign;
  // Nội dung trang cũng là một slot, để trang được dàn như một khung xếp dọc.
  content: Slot;
};

export const defaultPageProps: Omit<PageProps, 'content'> = {
  padding: '12', // DESIGN.md: lề canvas 12px
  gap: '12', // DESIGN.md: khoảng cách giữa các phần của trang 12px
  maxWidth: 'none',
  align: 'start',
};

type Categories = ['basic', 'layout', 'data'];

export type PlaygroundConfig = Config<{
  components: Components;
  root: PageProps;
  categories: Categories;
}>;

export const config: PlaygroundConfig = {
  // Nhóm hiển thị ở cột trái. Thứ tự ở đây là thứ tự trên giao diện.
  categories: {
    basic: { title: 'Cơ bản', components: ['Button', 'Badge', 'Label', 'Input'] },
    layout: { title: 'Bố cục', components: ['Stack', 'Grid', 'Card'] },
    data: { title: 'Dữ liệu', components: [] },
  },
  components: {
    Button: ButtonBlock,
    Badge: BadgeBlock,
    Input: InputBlock,
    Label: LabelBlock,
    Stack: StackBlock,
    Grid: GridBlock,
    Card: CardBlock,
  },
  root: {
    label: 'Trang',
    fields: {
      padding: { type: 'select', label: 'Lề trang', options: spacingOptions },
      gap: { type: 'select', label: 'Khoảng cách giữa các khối', options: spacingOptions },
      maxWidth: { type: 'select', label: 'Độ rộng tối đa', options: ruleOptions(maxWidths) },
      align: { type: 'radio', label: 'Căn nội dung', options: ruleOptions(contentAligns) },
      content: { type: 'slot', label: 'Nội dung' },
    },
    defaultProps: { ...defaultPageProps, content: [] },
    // Khung ngoài cùng của canvas, cũng là khung của file HTML xuất ra.
    render: ({ padding = '12', gap = '12', maxWidth = 'none', align = 'start', content: Content }) => (
      <div className={cn('flex min-h-svh flex-col bg-background text-foreground', spacingSteps[padding].padding)}>
        {/* flex-1: vùng thả giãn hết trang. items-stretch: mỗi khối là một hàng rộng hết trang
            (dễ thả trúng); vị trí trái/giữa/phải do "Căn nội dung" quyết định. */}
        <Content
          className={cn(
            'mx-auto flex w-full flex-1 flex-col items-stretch',
            spacingSteps[gap].gap,
            maxWidths[maxWidth].className,
            contentAligns[align].className,
          )}
        />
      </div>
    ),
  },
};
