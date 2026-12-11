# DS Playground

Tool nội bộ để kéo thả các component của team (`src/components/ui`) lên canvas,
chỉnh props, lưu bố cục và xuất ra HTML. Editor dùng thư viện
[Puck](https://www.npmjs.com/package/@puckeditor/core) (`@puckeditor/core`).

## Chạy

```bash
npm install
npm run dev        # mở http://127.0.0.1:5180/playground
```

Các lệnh kiểm tra khác:

```bash
npm run typecheck  # kiểm tra kiểu TypeScript
npm run lint       # ESLint
npm run build      # build bản production vào dist/
```

## Cấu trúc

```
src/playground/
├─ PlaygroundPage.tsx    Khung 3 cột, giữ bố cục đang mở
├─ puck.config.tsx       Đăng ký component, chia nhóm, cài đặt trang (root)
├─ design/rules.ts       Rule bố cục theo DESIGN.md: bước khoảng cách, căn lề, độ rộng
├─ blocks/               Mỗi component một file: field chỉnh được + cách render
│  ├─ item-layout.ts     Nhóm "Bố cục" dùng chung (độ rộng, vị trí trong khung)
│  ├─ stack.block.tsx    Khung xếp hàng ngang / cột dọc (Auto Layout)
│  └─ grid.block.tsx     Lưới 1–4 cột, tự co theo màn hình
├─ examples/             Bố cục mẫu để thử nút "Nhập JSON"
├─ ui/
│  ├─ TopBar.tsx         Tên bố cục, Lưu, Xuất/Nhập JSON, Xuất HTML
│  ├─ ComponentLibrary.tsx  Cột trái: tìm kiếm + nhóm, kéo vào canvas
│  ├─ Canvas.tsx         Cột giữa: chọn khung Desktop/Tablet/Mobile + vùng kéo thả
│  └─ FieldsPanel.tsx    Dock phải: chỉnh khối đang chọn, hoặc cài đặt trang khi chưa chọn
├─ lib/
│  ├─ storage.ts         Lưu/đọc bố cục (localStorage). Đổi sang API ở đây khi có backend
│  ├─ json-file.ts       Tải file xuống, đặt tên file
│  ├─ export-html.tsx    renderToStaticMarkup + CSS -> file .html
│  └─ options.ts         Helper tạo option cho field select/radio
└─ styles/export.css     CSS nhúng vào file HTML xuất ra (import bằng `?inline`)
```

`src/components/ui` là **bản copy** từ repo team, xem `src/components/ui/SOURCE.md`.
Không sửa các file đó; Playground chỉ import để dùng.

## Cách dàn trang (Auto Layout)

- Kéo **Khung xếp (Stack)** hoặc **Lưới (Grid)** vào canvas, rồi thả khối khác vào trong.
  Các khung lồng nhau thoải mái, giống Auto Layout của Figma.
- Khoảng cách và căn lề **chỉ chọn được trong rule** ở `design/rules.ts`
  (4 / 8 / 12 / 16 / 24px theo DESIGN.md), nên không thể tạo giá trị lệch rule.
- Không chọn khối nào thì dock phải hiện **cài đặt trang** (lề, khoảng cách, độ rộng tối đa).
- Sửa chữ ở dock, hoặc bấm thẳng vào chữ trên canvas (Button, Badge, Label, tiêu đề/mô tả Card).
- Card không nhận Card trực tiếp bên trong (One-Card-Deep Rule).

## Đăng ký thêm một component mới

Ví dụ: thêm `Switch` (từ `src/components/ui/switch.tsx`).

**1. Đọc component để biết props thật.**
Mở file trong `src/components/ui`. Có hai trường hợp:

- Có `cva(...)` (như Button, Badge): variant nằm trong `variants` của `cva`.
- Không có `cva` (như Card, Input): đọc kiểu props của hàm component,
  ví dụ `size?: "default" | "sm"`.

**2. Tạo file block** `src/playground/blocks/switch.block.tsx`:

```tsx
import type { ComponentConfig } from '@puckeditor/core';
import type { ComponentProps } from 'react';

import { Switch } from '@/components/ui/switch';
import { booleanOptions, optionsFrom } from '@/playground/lib/options';

import { defaultItemLayout, itemLayoutClass, itemLayoutField, type ItemLayout } from './item-layout';

// Lấy kiểu từ chính component, KHÔNG tự gõ tay danh sách giá trị.
type SwitchSize = NonNullable<ComponentProps<typeof Switch>['size']>;

// `satisfies` bắt lỗi nếu bảng này thiếu hoặc thừa giá trị so với component.
const sizeLabels = { default: 'default', sm: 'sm' } satisfies Record<SwitchSize, string>;

export type SwitchBlockProps = { size: SwitchSize; checked: boolean; layout: ItemLayout };

export const SwitchBlock: ComponentConfig<SwitchBlockProps> = {
  label: 'Switch',
  // inline: Puck không bọc thêm div. BẮT BUỘC gắn ref={puck.dragRef} vào phần tử ngoài cùng.
  inline: true,
  fields: {
    size: { type: 'select', label: 'Size', options: optionsFrom(sizeLabels) },
    checked: { type: 'radio', label: 'Bật', options: booleanOptions },
    layout: itemLayoutField, // nhóm "Bố cục" dùng chung
  },
  defaultProps: { size: 'default', checked: false, layout: defaultItemLayout },
  render: ({ size, checked, layout, puck }) => (
    <Switch ref={puck.dragRef} size={size} checked={checked} className={itemLayoutClass(layout)} />
  ),
};
```

(Với component dùng `cva`, lấy kiểu bằng
`NonNullable<VariantProps<typeof xxxVariants>['variant']>`, xem `button.block.tsx`.)

**3. Đăng ký trong `puck.config.tsx`:**

```tsx
type Components = {
  // ...
  Switch: SwitchBlockProps;           // 1) thêm kiểu
};

categories: {
  basic: { title: 'Cơ bản', components: [/* ... */, 'Switch'] },  // 2) thêm vào một nhóm
},
components: {
  // ...
  Switch: SwitchBlock,                // 3) thêm config
},
```

**4. Kiểm tra:** `npm run typecheck && npm run lint`, rồi mở `/playground`.

### Lưu ý

- **Tên key** (`Switch`) được lưu trong JSON bố cục. Đổi tên key sẽ làm bố cục cũ
  không hiển thị được component đó.
- **Component chứa component khác** (như Card): dùng field `{ type: 'slot' }`,
  rồi render prop đó như một component: `<Content />`. Xem `card.block.tsx`.
- **Luôn dùng `inline: true` + `ref={puck.dragRef}`.** Nếu không, Puck bọc khối bằng
  một `div` trong editor nhưng KHÔNG bọc khi xuất HTML, và căn lề hai bên sẽ lệch nhau.
- Field chữ hiển thị trên canvas thì thêm `contentEditable: true` để sửa trực tiếp được.
- Khoảng cách / căn lề: dùng bảng trong `design/rules.ts`, đừng gõ class tùy ý.

## Định dạng file JSON

```json
{ "version": 2, "name": "Tên bố cục", "savedAt": "2026-12-11T…",
  "data": { "root": { "props": { "padding": "12", "gap": "12", "maxWidth": "none", "content": [] } }, "content": [] } }
```

`data` là dữ liệu gốc của Puck; các khối nằm trong `root.props.content`.
Khi đổi cấu trúc, tăng `LAYOUT_VERSION` trong `lib/storage.ts` và thêm một bước
trong `migrate()`. File v1 cũ được tự nâng lên v2 khi mở hoặc nhập.
