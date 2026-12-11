import type { Data } from '@puckeditor/core';

import { defaultPageProps } from '@/playground/puck.config';

/**
 * Toàn bộ việc lưu/đọc bố cục nằm ở file này.
 * Giai đoạn 1 lưu vào localStorage. Khi có backend, chỉ cần đổi phần thân của
 * saveLayout/loadLayout sang gọi API: các component giao diện không phải sửa.
 */

// Tăng số này khi đổi cấu trúc JSON, và thêm bước chuyển đổi trong migrate().
// v1: khối nằm ở data.content. v2: khối nằm trong slot data.root.props.content (cài đặt trang).
export const LAYOUT_VERSION = 2;

const STORAGE_KEY = 'ds-playground:layout';

export type LayoutFile = {
  version: typeof LAYOUT_VERSION;
  name: string;
  data: Data;
  savedAt: string;
};

export const emptyLayout = (): LayoutFile => ({
  version: LAYOUT_VERSION,
  name: 'Bố cục chưa đặt tên',
  data: { root: { props: { ...defaultPageProps, content: [] } }, content: [] } as Data,
  savedAt: new Date().toISOString(),
});

export function toLayoutFile(name: string, data: Data): LayoutFile {
  return { version: LAYOUT_VERSION, name, data, savedAt: new Date().toISOString() };
}

export function saveLayout(layout: LayoutFile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
}

export function loadLayout(): LayoutFile | null {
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
export function parseLayoutFile(text: string): LayoutFile {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('File không phải JSON hợp lệ.');
  }
  if (!isRecord(value) || !isRecord(value.data) || !Array.isArray(value.data.content)) {
    throw new Error('File không đúng định dạng bố cục của DS Playground.');
  }
  if (typeof value.version !== 'number' || value.version < 1 || value.version > LAYOUT_VERSION) {
    throw new Error(`Phiên bản bố cục ${String(value.version)} chưa được hỗ trợ.`);
  }
  return {
    version: LAYOUT_VERSION,
    name: typeof value.name === 'string' ? value.name : emptyLayout().name,
    data: migrate(value.version, value.data as Data),
    savedAt: typeof value.savedAt === 'string' ? value.savedAt : new Date().toISOString(),
  };
}

/** Nâng dữ liệu bố cục cũ lên phiên bản hiện tại, từng bước một. */
function migrate(fromVersion: number, data: Data): Data {
  let next = data;
  if (fromVersion < 2) {
    // v1 → v2: chuyển các khối ở gốc vào slot "content" của trang, thêm cài đặt trang mặc định.
    const rootProps = (next.root?.props ?? {}) as Record<string, unknown>;
    next = {
      ...next,
      root: { ...next.root, props: { ...defaultPageProps, ...rootProps, content: next.content } },
      content: [],
    } as Data;
  }
  return next;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
