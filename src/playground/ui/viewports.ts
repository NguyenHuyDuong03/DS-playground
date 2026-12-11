import { MonitorIcon, SmartphoneIcon, TabletIcon } from 'lucide-react';

/** Khung màn hình của canvas. Desktop dùng 1280px như một màn hình laptop phổ biến. */
export const viewports = {
  desktop: { label: 'Desktop', width: 1280, icon: MonitorIcon },
  tablet: { label: 'Tablet', width: 768, icon: TabletIcon },
  mobile: { label: 'Mobile', width: 375, icon: SmartphoneIcon },
} as const;

export type ViewportId = keyof typeof viewports;
export const viewportIds = Object.keys(viewports) as ViewportId[];
