import {
  LayoutGridIcon,
  PanelTopIcon,
  RectangleHorizontalIcon,
  Rows3Icon,
  TagIcon,
  TextCursorInputIcon,
  TypeIcon,
  type LucideIcon,
} from 'lucide-react';

import type { config } from '@/playground/puck.config';

export type ComponentName = keyof typeof config.components;

/** Icon đại diện cho từng component: dùng ở thư viện bên trái và tiêu đề dock. */
export const componentIcons: Record<ComponentName, LucideIcon> = {
  Button: RectangleHorizontalIcon,
  Badge: TagIcon,
  Label: TypeIcon,
  Input: TextCursorInputIcon,
  Stack: Rows3Icon,
  Grid: LayoutGridIcon,
  Card: PanelTopIcon,
};
