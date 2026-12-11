import { CopyIcon, Layers2Icon, Trash2Icon, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getCanvasStage } from '@/playground/canvas/stage';
import { spacingOptions, type Spacing } from '@/playground/design/rules';
import { booleanOptions } from '@/playground/lib/options';
import { deleteSelection, duplicateSelection, setLayoutMode } from '@/playground/model/actions';
import { editor, useEditor } from '@/playground/model/store';
import { findNode, findParent, updateNode } from '@/playground/model/tree';
import type { AutoLayout, BlockDef, Field, LayoutMode, PNode, Size } from '@/playground/model/types';
import { getBlock } from '@/playground/registry';

import { FieldRow, NumberControl, Section, Segmented, SelectControl, TextControl } from './controls';
import { IconTip } from './IconTip';
import { modKey } from './keys';

/**
 * Panel phải (inspector): chỉnh khối đang chọn, hoặc cài đặt trang khi chưa chọn gì.
 * Form được SINH TỰ ĐỘNG từ `fields` của block (xem registry.tsx), cộng thêm hai nhóm chung:
 * "Vị trí & kích thước" và "Bố cục" (Tự do / Tự động) cho khung chứa.
 */
export function FieldsPanel() {
  const doc = useEditor((state) => state.doc);
  const selection = useEditor((state) => state.selection);

  if (selection.length > 1) return <MultiPanel count={selection.length} />;

  const node = selection.length === 1 ? findNode(doc, selection[0]) : doc;
  const block = node && getBlock(node.type);
  if (!node || !block) return null;
  const parent = node === doc ? null : findParent(doc, node.id);
  const Icon = block.icon;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b px-3">
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-4" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-medium">{block.label}</h2>
          <p className="truncate text-xs text-muted-foreground">
            {parent ? 'Double-click vào chữ trên canvas để sửa' : 'Cài đặt chung của bố cục'}
          </p>
        </div>
        {parent && (
          <IconTip label="Bỏ chọn" shortcut="Esc" size="icon-sm" onClick={() => editor.select([])}>
            <XIcon />
          </IconTip>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <GeometrySection node={node} parent={parent} />
        {block.container && <LayoutSection node={node} block={block} />}
        <PropsSection node={node} block={block} />
      </div>
    </div>
  );
}

// ---------- Sửa node ----------

const patch = (id: string, fn: (node: PNode) => PNode, mergeKey?: string) =>
  editor.commit((root) => updateNode(root, id, fn), { mergeKey });

/** Đo kích thước đang hiển thị của node trên canvas (để đổi "hug"/"fill" sang số cố định). */
function measure(id: string): { w: number; h: number } | null {
  const el = getCanvasStage()?.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(id)}"]`);
  return el ? { w: el.offsetWidth, h: el.offsetHeight } : null;
}

// ---------- Vị trí & kích thước ----------

function GeometrySection({ node, parent }: { node: PNode; parent: PNode | null }) {
  if (!parent) {
    return (
      <Section title="Khung trang">
        <FieldRow label={node.layout === 'free' ? 'Chiều cao' : 'Chiều cao tối thiểu'}>
          <NumberControl
            label="Chiều cao trang"
            prefix="H"
            min={200}
            value={typeof node.h === 'number' ? node.h : 800}
            onChange={(h) => patch(node.id, (n) => ({ ...n, h }), `${node.id}:h`)}
          />
        </FieldRow>
        <p className="text-xs text-muted-foreground">Độ rộng theo khung màn hình đang chọn ở thanh trên.</p>
      </Section>
    );
  }
  const free = parent.layout === 'free';
  return (
    <Section title={free ? 'Vị trí & kích thước' : 'Kích thước'}>
      {free && (
        <div className="grid grid-cols-2 gap-2">
          <NumberControl label="X" prefix="X" value={node.x} onChange={(x) => patch(node.id, (n) => ({ ...n, x }), `${node.id}:x`)} />
          <NumberControl label="Y" prefix="Y" value={node.y} onChange={(y) => patch(node.id, (n) => ({ ...n, y }), `${node.id}:y`)} />
        </div>
      )}
      <SizeRow node={node} axis="w" allowFill={!free} />
      <SizeRow node={node} axis="h" allowFill={!free} />
    </Section>
  );
}

function SizeRow({ node, axis, allowFill }: { node: PNode; axis: 'w' | 'h'; allowFill: boolean }) {
  const value = node[axis];
  const mode = typeof value === 'number' ? 'fixed' : value;
  const options = [
    { value: 'fixed', label: 'Cố định' },
    { value: 'hug', label: 'Vừa nội dung' },
    ...(allowFill ? [{ value: 'fill', label: 'Giãn hết' }] : []),
  ];
  const label = axis === 'w' ? 'Rộng' : 'Cao';
  const setSize = (size: Size) => patch(node.id, (n) => ({ ...n, [axis]: size }), `${node.id}:${axis}`);
  return (
    <FieldRow label={label}>
      <div className="grid grid-cols-[1fr_6rem] gap-2">
        <SelectControl
          label={`Kiểu ${label.toLowerCase()}`}
          value={mode}
          options={options}
          onChange={(next) => {
            if (next === 'fixed') setSize(Math.round(measure(node.id)?.[axis] ?? 100));
            else setSize(next as Size);
          }}
        />
        {typeof value === 'number' ? (
          <NumberControl label={label} prefix={axis.toUpperCase()} min={1} value={value} onChange={setSize} />
        ) : (
          <span className="grid h-control place-items-center rounded-lg bg-muted text-xs text-muted-foreground">Tự tính</span>
        )}
      </div>
    </FieldRow>
  );
}

// ---------- Bố cục của khung chứa: Tự do / Tự động ----------

const layoutOptions: { value: LayoutMode; label: string }[] = [
  { value: 'free', label: 'Tự do' },
  { value: 'auto', label: 'Tự động' },
];
const directionOptions = [
  { value: 'column', label: 'Cột dọc' },
  { value: 'row', label: 'Hàng ngang' },
];
const alignOptions = [
  { value: 'start', label: 'Đầu' },
  { value: 'center', label: 'Giữa' },
  { value: 'end', label: 'Cuối' },
];
const justifyOptions = [
  { value: 'start', label: 'Đầu' },
  { value: 'center', label: 'Giữa' },
  { value: 'end', label: 'Cuối' },
  { value: 'between', label: 'Dàn đều 2 đầu' },
];
// Khoảng cách chỉ chọn trong bước của DESIGN.md (design/rules.ts), lưu vào JSON dạng số px.
const spacingValues = new Set<string>(spacingOptions.map((o) => o.value));
const toSpacing = (px: number) => (spacingValues.has(String(px)) ? String(px) : '12') as Spacing;

function LayoutSection({ node, block }: { node: PNode; block: BlockDef }) {
  const container = block.container!;
  const auto = node.auto ?? container.auto;
  const grid = !!container.gridClass;
  const setAuto = (change: Partial<AutoLayout>) => patch(node.id, (n) => ({ ...n, auto: { ...auto, ...change } }));

  return (
    <Section title="Bố cục">
      <Segmented
        label="Cách xếp con"
        value={node.layout}
        options={layoutOptions}
        onChange={(mode) => setLayoutMode(node.id, mode, getCanvasStage())}
      />
      <p className="-mt-1 text-xs text-pretty text-muted-foreground">
        {node.layout === 'free'
          ? 'Kéo con tới vị trí bất kỳ, có snap và đường gióng.'
          : grid
            ? 'Con chia đều vào các cột, giống Auto Layout dạng lưới.'
            : 'Con tự xếp hàng theo hướng, giống Auto Layout của Figma.'}
      </p>
      {node.layout === 'auto' && (
        <>
          {!grid && (
            <FieldRow label="Hướng">
              <Segmented label="Hướng" value={auto.direction} options={directionOptions} onChange={(direction) => setAuto({ direction: direction as AutoLayout['direction'] })} />
            </FieldRow>
          )}
          <div className="grid grid-cols-2 gap-2">
            <FieldRow label="Khoảng cách">
              <SelectControl label="Khoảng cách" value={toSpacing(auto.gap)} options={spacingOptions} onChange={(v) => setAuto({ gap: Number(v) })} />
            </FieldRow>
            <FieldRow label="Lề trong">
              <SelectControl label="Lề trong" value={toSpacing(auto.padding)} options={spacingOptions} onChange={(v) => setAuto({ padding: Number(v) })} />
            </FieldRow>
          </div>
          <FieldRow label="Căn trục phụ">
            <Segmented label="Căn trục phụ" value={auto.align} options={alignOptions} onChange={(align) => setAuto({ align: align as AutoLayout['align'] })} />
          </FieldRow>
          {!grid && (
            <FieldRow label="Phân bố trục chính">
              <SelectControl label="Phân bố trục chính" value={auto.justify} options={justifyOptions} onChange={(justify) => setAuto({ justify: justify as AutoLayout['justify'] })} />
            </FieldRow>
          )}
          {!grid && auto.direction === 'row' && (
            <FieldRow label="Tự xuống dòng">
              <Segmented label="Tự xuống dòng" value={auto.wrap} options={booleanOptions} onChange={(wrap) => setAuto({ wrap })} />
            </FieldRow>
          )}
        </>
      )}
    </Section>
  );
}

// ---------- Thuộc tính riêng của component (sinh từ `fields`) ----------

function PropsSection({ node, block }: { node: PNode; block: BlockDef }) {
  const entries = Object.entries(block.fields) as [string, Field][];
  if (entries.length === 0) return null;
  const props = { ...block.defaultProps, ...node.props };
  const setProp = (key: string, value: unknown, merge = false) =>
    patch(node.id, (n) => ({ ...n, props: { ...n.props, [key]: value } }), merge ? `${node.id}:${key}` : undefined);

  return (
    <Section title="Thuộc tính">
      {entries.map(([key, field]) => (
        <FieldRow key={key} label={field.label}>
          {field.type === 'text' || field.type === 'textarea' ? (
            <TextControl
              label={field.label}
              multiline={field.type === 'textarea'}
              value={String(props[key] ?? '')}
              onChange={(value) => setProp(key, value, true)}
            />
          ) : field.type === 'select' ? (
            <SelectControl label={field.label} value={props[key] as string} options={field.options} onChange={(v) => setProp(key, v)} />
          ) : (
            <Segmented label={field.label} value={props[key] as string} options={field.options} onChange={(v) => setProp(key, v)} />
          )}
        </FieldRow>
      ))}
    </Section>
  );
}

// ---------- Chọn nhiều ----------

function MultiPanel({ count }: { count: number }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b px-3">
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <Layers2Icon className="size-4" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-medium">{count} phần tử đang chọn</h2>
          <p className="truncate text-xs text-muted-foreground">Kéo, nhích bằng phím mũi tên hoặc resize cùng lúc</p>
        </div>
        <IconTip label="Bỏ chọn" shortcut="Esc" size="icon-sm" onClick={() => editor.select([])}>
          <XIcon />
        </IconTip>
      </div>
      <div className="grid gap-2 p-3">
        <Button variant="outline" onClick={duplicateSelection}>
          <CopyIcon data-icon="inline-start" />
          Nhân bản
          <span className="ml-auto text-xs text-muted-foreground">{modKey}D</span>
        </Button>
        <Button variant="outline" onClick={deleteSelection}>
          <Trash2Icon data-icon="inline-start" />
          Xoá
          <span className="ml-auto text-xs text-muted-foreground">Delete</span>
        </Button>
      </div>
    </div>
  );
}
