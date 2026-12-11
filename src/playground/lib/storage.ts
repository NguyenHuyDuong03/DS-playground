import { newId } from '@/playground/model/tree';
import type { PNode } from '@/playground/model/types';
import { getBlock } from '@/playground/registry';

import { puckToTree } from './migrate-puck';

/**
 * Toàn bộ việc lưu/đọc bố cục nằm ở file này.
 * Giai đoạn 1 lưu vào localStorage. Khi có backend, chỉ cần đổi phần thân của
 * saveLayout/loadLayout sang gọi API: các component giao diện không phải sửa.
 */

// v1–v3: dữ liệu của Puck (`data`). v4: cây node tự dựng (`root`), xem model/types.ts.
export const LAYOUT_VERSION = 4;

const STORAGE_KEY = 'ds-playground:layout';

export type LayoutFile = {
  version: typeof LAYOUT_VERSION;
  name: string;
  root: PNode;
  savedAt: string;
};

/** Kết quả đọc file: bố cục + các cảnh báo khi chuyển dữ liệu cũ (nếu có). */
export type ParsedLayout = { layout: LayoutFile; warnings: string[] };

export const emptyPage = (): PNode => ({
  id: newId(),
  type: 'Page',
  props: { maxWidth: 'none' },
  layout: 'free',
  x: 0,
  y: 0,
  w: 'fill',
  h: 800,
  auto: { ...getBlock('Page')!.container!.auto },
  children: [],
});

export const emptyLayout = (): LayoutFile => ({
  version: LAYOUT_VERSION,
  name: 'Bố cục chưa đặt tên',
  root: emptyPage(),
  savedAt: new Date().toISOString(),
});

export function toLayoutFile(name: string, root: PNode): LayoutFile {
  return { version: LAYOUT_VERSION, name, root, savedAt: new Date().toISOString() };
}

export function saveLayout(layout: LayoutFile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
}

export function loadLayout(): ParsedLayout | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return parseLayoutFile(raw);
  } catch {
    // Dữ liệu hỏng thì bỏ qua và mở bố cục trống, không làm sập trang.
    return null;
  }
}

/** Đọc và kiểm tra một chuỗi JSON bố cục (từ localStorage hoặc file người dùng nhập). */
export function parseLayoutFile(text: string): ParsedLayout {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('File không phải JSON hợp lệ.');
  }
  if (!isRecord(value)) throw new Error('File không đúng định dạng bố cục của DS Playground.');
  if (typeof value.version !== 'number' || value.version < 1 || value.version > LAYOUT_VERSION) {
    throw new Error(`Phiên bản bố cục ${String(value.version)} chưa được hỗ trợ.`);
  }
  const name = typeof value.name === 'string' ? value.name : emptyLayout().name;
  const savedAt = typeof value.savedAt === 'string' ? value.savedAt : new Date().toISOString();

  // File cũ của Puck (v1–v3): chuyển sang cây node.
  if (value.version < 4) {
    if (!isRecord(value.data)) throw new Error('File không đúng định dạng bố cục của DS Playground.');
    const { root, warnings } = puckToTree(value.version, value.data);
    return { layout: { version: LAYOUT_VERSION, name, root, savedAt }, warnings };
  }

  const warnings: string[] = [];
  const root = readNode(value.root, warnings);
  if (!root || root.type !== 'Page') throw new Error('File không có trang gốc (Page).');
  return { layout: { version: LAYOUT_VERSION, name, root, savedAt }, warnings };
}

/** Kiểm tra từng node; node sai cấu trúc hoặc type không có trong registry thì bỏ và ghi cảnh báo. */
function readNode(value: unknown, warnings: string[]): PNode | null {
  if (!isRecord(value) || typeof value.type !== 'string') {
    warnings.push('Bỏ qua một node sai cấu trúc.');
    return null;
  }
  const block = getBlock(value.type);
  if (!block) {
    warnings.push(`Bỏ qua component không còn hỗ trợ: ${value.type}.`);
    return null;
  }
  const size = (v: unknown) => (typeof v === 'number' || v === 'hug' || v === 'fill' ? v : 'hug');
  return {
    id: typeof value.id === 'string' ? value.id : newId(),
    type: value.type,
    props: isRecord(value.props) ? value.props : {},
    layout: value.layout === 'auto' ? 'auto' : 'free',
    x: Number(value.x) || 0,
    y: Number(value.y) || 0,
    w: size(value.w),
    h: size(value.h),
    auto: block.container ? { ...block.container.auto, ...(isRecord(value.auto) ? value.auto : {}) } : undefined,
    children: Array.isArray(value.children)
      ? value.children.map((child) => readNode(child, warnings)).filter((n) => n !== null)
      : [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
