# DS Playground

Tool nội bộ để kéo thả các component của team (`src/components/ui`) lên canvas,
chỉnh props, lưu bố cục và xuất ra HTML. Canvas tự dựng theo kiểu Figma:
kéo thả tự do có snap, và khung chứa bật được Auto Layout.

Thư viện dùng:
[`react-moveable`](https://www.npmjs.com/package/react-moveable) (kéo, resize, snap, đường gióng),
[`react-selecto`](https://www.npmjs.com/package/react-selecto) (kéo vùng chọn),
[`@dnd-kit/core`](https://www.npmjs.com/package/@dnd-kit/core) (kéo từ thư viện vào canvas).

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
├─ PlaygroundPage.tsx    Khung 3 cột + DndContext (thả từ thư viện vào canvas)
├─ registry.tsx          Danh sách component + nhóm ở thư viện
├─ design/rules.ts       Rule bố cục theo DESIGN.md: bước khoảng cách, độ rộng tối đa
├─ model/
│  ├─ types.ts           Kiểu node (cây bố cục), field, block
│  ├─ tree.ts            Hàm thuần đọc/sửa cây (tìm, chèn, xoá, nhân bản)
│  ├─ store.ts           Store của editor: cây + vùng chọn + undo/redo
│  └─ actions.ts         Thao tác: xoá, nhân bản, nhích, đổi lớp, đổi Tự do/Tự động
├─ blocks/               Mỗi component một file: field chỉnh được + cách render
├─ render/
│  ├─ layout-style.ts    Dữ liệu bố cục → CSS (dùng chung cho canvas và file xuất)
│  └─ StaticTree.tsx     Vẽ cây thành HTML tĩnh (khi xuất)
├─ canvas/
│  ├─ Canvas.tsx         Cột giữa: khung trang, bấm để chọn + kéo, double-click sửa chữ
│  ├─ NodeView.tsx       Vẽ một node trên canvas (kèm data-* cho kéo thả)
│  ├─ Selection.tsx      Moveable (kéo/resize/snap) + Selecto (kéo vùng chọn)
│  ├─ drop.ts            Tìm khung nhận thả, vị trí chèn, ghi kết quả kéo vào cây
│  └─ use-shortcuts.ts   Phím tắt
├─ ui/
│  ├─ TopBar.tsx         Tên bố cục, undo/redo, khung màn hình, Lưu, Xuất/Nhập
│  ├─ ComponentLibrary.tsx  Cột trái: tìm kiếm + nhóm; kéo vào canvas hoặc bấm để thêm
│  ├─ FieldsPanel.tsx    Panel phải: sinh form từ `fields` của block
│  └─ controls.tsx       Ô điều khiển của panel (dựng từ components/ui)
├─ lib/
│  ├─ storage.ts         Lưu/đọc bố cục (localStorage). Đổi sang API ở đây khi có backend
│  ├─ migrate-puck.ts    Chuyển file Puck cũ (v1–v3) sang cây node (v4)
│  ├─ export-html.tsx    renderToStaticMarkup + CSS -> file .html
│  └─ json-file.ts       Tải file xuống, đặt tên file
└─ styles/
   ├─ editor.css         Giao diện riêng của editor (viền rê chuột, vùng thả, Moveable)
   └─ export.css         CSS nhúng vào file HTML xuất ra (import bằng `?inline`)
```

`src/components/ui` là **bản copy** từ repo team, xem `src/components/ui/SOURCE.md`.
Không sửa các file đó; Playground chỉ import để dùng.

## Cách dùng canvas

| Thao tác | Cách làm |
|---|---|
| Thêm khối | Kéo ô ở thư viện vào canvas, hoặc bấm ô (thêm vào khung đang chọn) |
| Chọn / kéo | Bấm vào khối rồi kéo luôn trong cùng một cú bấm |
| Chọn nhiều | Shift + bấm, hoặc kéo vùng chọn từ chỗ trống |
| Resize | Kéo một trong 8 tay nắm |
| Nhích | Mũi tên: 1px · Shift + mũi tên: 10px (khối trong khung Tự do) |
| Nhân bản / Xoá | `⌘D` / `Delete` |
| Đổi lớp | `⌘]` lên một lớp · `⌘[` xuống một lớp · thêm Shift: lên trên cùng / xuống dưới cùng |
| Sửa chữ | Double-click vào chữ trên canvas, Enter để lưu, Esc để huỷ |
| Undo / Redo | `⌘Z` / `⌘⇧Z` |
| Bỏ chọn | `Esc` hoặc bấm chỗ trống |

**Snap:** khi kéo trong khung Tự do, khối tự hít vào mép/tâm của khối khác và của khung,
kèm đường gióng và khoảng cách (px).

**Khung chứa** (Trang, Card, Khung xếp, Chia cột) có công tắc trong nhóm **Bố cục**:

- **Tự do**: con đặt theo x, y bên trong khung. Đổi sang Tự do thì vị trí hiện tại được giữ nguyên.
- **Tự động**: con xếp theo hướng, khoảng cách, lề trong, căn (giống Auto Layout của Figma).
  Chia cột ở chế độ này chia đều con vào N cột, tự giảm cột khi khung hẹp.
- Kéo khối vào/ra khỏi khung được. Khung đang nhận thả có viền màu nhấn;
  khung Tự động hiện thêm vạch báo vị trí chèn.
- Khoảng cách và lề chỉ chọn được trong bước của DESIGN.md (`design/rules.ts`).
- Card không nhận Card trực tiếp bên trong (One-Card-Deep Rule).

**Kích thước** của khối: Cố định (px), Vừa nội dung, hoặc Giãn hết (chỉ trong khung Tự động).

## Xuất HTML

- Khung **Tự động** → flex/grid, co giãn theo màn hình.
- Khung **Tự do** → con `position: absolute` trong khung có độ rộng cố định
  (độ rộng của khung màn hình đang chọn khi xuất).
- Nếu còn khung Tự do, sau khi xuất sẽ hiện cảnh báo nhỏ: phần đó không responsive.

## Đăng ký thêm một component mới

Ví dụ: thêm `Switch` (từ `src/components/ui/switch.tsx`).

**1. Đọc component để biết props thật.** Có `cva(...)` thì variant nằm trong `variants`;
không có thì đọc kiểu props của hàm component (vd `size?: "default" | "sm"`).

**2. Tạo file block** `src/playground/blocks/switch.block.tsx`:

```tsx
import { ToggleRightIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Switch } from '@/components/ui/switch';
import { booleanOptions, optionsFrom } from '@/playground/lib/options';
import type { BlockDef } from '@/playground/model/types';

import { fillClass } from './fill';

// Lấy kiểu từ chính component, KHÔNG tự gõ tay danh sách giá trị.
type SwitchSize = NonNullable<ComponentProps<typeof Switch>['size']>;

// `satisfies` bắt lỗi nếu bảng này thiếu hoặc thừa giá trị so với component.
const sizeLabels = { default: 'default', sm: 'sm' } satisfies Record<SwitchSize, string>;

export type SwitchBlockProps = { size: SwitchSize; checked: boolean };

export const SwitchBlock: BlockDef<SwitchBlockProps> = {
  label: 'Switch',
  icon: ToggleRightIcon,
  // `fields` sinh form ở panel phải. Kiểu field: text, textarea, select, radio.
  fields: {
    size: { type: 'select', label: 'Size', options: optionsFrom(sizeLabels) },
    checked: { type: 'radio', label: 'Bật', options: booleanOptions },
  },
  defaultProps: { size: 'default', checked: false },
  // Kích thước khi mới thả vào khung Tự do / khung Tự động.
  size: { free: { w: 'hug', h: 'hug' }, auto: { w: 'hug', h: 'hug' } },
  // fillClass: khối có kích thước cố định/giãn thì component lấp đầy khung node.
  render: ({ size, checked }, ctx) => <Switch size={size} checked={checked} className={fillClass(ctx)} />,
};
```

- Chữ cần sửa được trên canvas: thêm `inline: true` vào field và render bằng `ctx.text('tenField')`.
- Component chứa component khác: thêm `container: { layout, auto, disallow? }` và đặt
  `ctx.content` vào đúng chỗ (xem `card.block.tsx`).

**3. Đăng ký trong `registry.tsx`:** thêm vào `registry` và vào một nhóm trong `categories`.

**4. Kiểm tra:** `npm run typecheck && npm run lint`, rồi mở `/playground`.

> **Tên key** (`Switch`) được lưu trong JSON bố cục (`node.type`). Đổi tên sẽ làm bố cục
> cũ không hiển thị được component đó (khi mở sẽ bị bỏ qua kèm cảnh báo).

## Định dạng file JSON (v4)

```json
{
  "version": 4, "name": "Tên bố cục", "savedAt": "2026-12-11T…",
  "root": {
    "id": "n_1a2b3c4d", "type": "Page", "props": { "maxWidth": "none" },
    "layout": "free", "x": 0, "y": 0, "w": "fill", "h": 800,
    "auto": { "direction": "column", "gap": 12, "padding": 12, "align": "start", "justify": "start", "wrap": false },
    "children": [
      { "id": "n_…", "type": "Button", "props": { "label": "Lưu" },
        "layout": "free", "x": 24, "y": 24, "w": "hug", "h": "hug", "children": [] }
    ]
  }
}
```

- `layout`: cách node xếp CON của nó (`free` / `auto`). `x`, `y` chỉ dùng khi node CHA là `free`.
- `w`, `h`: số px, `"hug"` (vừa nội dung) hoặc `"fill"` (giãn hết, trong khung `auto`).
- Thứ tự trong `children` = thứ tự lớp (sau nằm trên) và thứ tự xếp trong khung `auto`.

File Puck cũ (v1–v3, có `data` thay vì `root`) được tự chuyển sang v4 khi mở hoặc nhập:
mọi khung thành **Tự động** nên trông giống như trước; mỗi cột của Chia cột thành một
Khung xếp dọc. Phần không chuyển được (component lạ, "Vị trí trong khung" riêng từng khối)
được báo bằng thông báo. `examples/trang-cai-dat.json` là một file v2 để thử việc này.

Khi đổi cấu trúc JSON, tăng `LAYOUT_VERSION` trong `lib/storage.ts` và thêm bước chuyển đổi.
