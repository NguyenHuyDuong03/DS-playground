import type { Data } from '@puckeditor/core';

import { defaultPageProps } from '@/playground/puck.config';

/**
 * Toàn bộ việc lưu/đọc bố cục nằm ở file này.
 * Giai đoạn 1 lưu vào localStorage. Khi có backend, chỉ cần đổi phần thân của
 * saveLayout/loadLayout sang gọi API: các component giao diện không phải sửa.
 */

// Tăng số này khi đổi cấu trúc JSON, và thêm bước chuyển đổi trong migrate().
// v1: khối nằm ở data.content. v2: khối nằm trong slot data.root.props.content (cài đặt trang).
export const LAYOUT_VERSION = 3;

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
  if (fromVersion < 3) {
    // v2 → v3: Grid đổi từ một slot chung "items" sang mỗi cột một slot (col1…col4).
    next = mapComponents(next, migrateGridV3);
  }
  return next;
}

type ComponentNode = { type: string; props: Record<string, unknown> };

const isComponentNode = (value: unknown): value is ComponentNode =>
  isRecord(value) && typeof value.type === 'string' && isRecord(value.props);

/** Đi qua mọi khối (kể cả khối lồng trong slot) và thay từng khối bằng kết quả của `fn`. */
function mapComponents(data: Data, fn: (node: ComponentNode) => ComponentNode): Data {
  const walkProps = (props: Record<string, unknown>) =>
    Object.fromEntries(
      Object.entries(props).map(([key, value]) => [
        key,
        Array.isArray(value) && value.every(isComponentNode) ? value.map(walkNode) : value,
      ]),
    );
  const walkNode = (node: ComponentNode): ComponentNode => fn({ ...node, props: walkProps(node.props) });
  const rootProps = (data.root?.props ?? {}) as Record<string, unknown>;
  return {
    ...data,
    root: { ...data.root, props: walkProps(rootProps) },
    content: (data.content as unknown[]).filter(isComponentNode).map(walkNode),
  } as Data;
}

function migrateGridV3(node: ComponentNode): ComponentNode {
  if (node.type !== 'Grid' || !Array.isArray(node.props.items)) return node;
  const { items, columns, ...rest } = node.props as { items: ComponentNode[]; columns?: string };
  if (columns === '1') {
    // Lưới 1 cột thực chất là cột dọc: đổi thành Khung xếp dọc, giữ nguyên thứ tự.
    return {
      type: 'Stack',
      props: { ...rest, direction: 'column', align: 'stretch', justify: 'start', wrap: false, items },
    };
  }
  const count = Number(columns ?? '2');
  // Chia lần lượt theo hàng (khối 1 → cột 1, khối 2 → cột 2…), đúng thứ tự Grid cũ hiển thị.
  const cols: ComponentNode[][] = [[], [], [], []];
  items.forEach((item, index) => cols[index % count].push(item));
  return {
    ...node,
    props: { ...rest, columns: String(count), col1: cols[0], col2: cols[1], col3: cols[2], col4: cols[3] },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
