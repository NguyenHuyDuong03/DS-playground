import { useDraggable } from '@dnd-kit/core';
import { ChevronRightIcon, SearchIcon, XIcon } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';
import { addNode, createNode } from '@/playground/model/actions';
import { editor } from '@/playground/model/store';
import { findNode, findParent } from '@/playground/model/tree';
import { categories, getBlock, registry, type ComponentName } from '@/playground/registry';

/** Cột trái: thư viện component, có ô tìm kiếm và nhóm thu gọn được. Kéo ô vào canvas để thêm. */
export function ComponentLibrary() {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const keyword = normalize(query);

  const groups = categories.map((category) => ({
    ...category,
    total: category.components.length,
    // Lọc theo tên hiển thị (label) và tên kỹ thuật (key) của component.
    names: category.components.filter((name) => normalize(`${labelOf(name)} ${name}`).includes(keyword)),
  }));
  const hasResult = groups.some((group) => group.names.length > 0);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 items-center px-3">
        <h2 className="font-medium">Thành phần</h2>
      </div>

      <div className="px-3 pb-2">
        <label className="flex h-7 items-center gap-2 rounded-md border bg-background px-2 text-muted-foreground focus-within:shadow-focus">
          <SearchIcon className="size-3.5 shrink-0" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
            placeholder="Tìm thành phần"
            aria-label="Tìm thành phần"
            className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              className="-mr-1 grid size-5 place-items-center rounded-sm hover:bg-foreground/10"
            >
              <XIcon className="size-3" />
            </button>
          )}
        </label>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((group) => {
          // Khi đang tìm, ẩn các nhóm không có kết quả cho gọn.
          if (keyword && group.names.length === 0) return null;
          const open = keyword ? true : !collapsed[group.id];
          return (
            <section key={group.id} className="pt-2">
              <button
                type="button"
                onClick={() => setCollapsed((state) => ({ ...state, [group.id]: open }))}
                aria-expanded={open}
                className="-mx-1 flex h-7 w-[calc(100%+0.5rem)] items-center gap-1 rounded-md px-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ChevronRightIcon
                  className={cn('size-3.5 transition-transform duration-150 ease-out', open && 'rotate-90')}
                  aria-hidden
                />
                <span className="font-medium">{group.title}</span>
                <span className="ml-auto tabular-nums">{group.total}</span>
              </button>

              {open &&
                (group.names.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {group.names.map((name) => (
                      <Tile key={name} name={name} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-md border border-dashed px-3 py-3 text-xs text-muted-foreground">
                    Chưa có thành phần. Table sẽ được thêm ở giai đoạn sau.
                  </p>
                ))}
            </section>
          );
        })}

        {keyword && !hasResult && (
          <p className="px-1 pt-6 text-center text-xs text-muted-foreground">
            Không có thành phần nào khớp “{query}”.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Một ô trong thư viện: kéo vào canvas để thêm (dnd-kit), hoặc bấm để thêm vào khung đang chọn.
 * `id` của draggable là tên component; PlaygroundPage xử lý lúc thả.
 */
function Tile({ name }: { name: ComponentName }) {
  const Icon = registry[name].icon;
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: `library:${name}`, data: { type: name } });
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onClick={() => addByClick(name)}
      title={`Kéo “${labelOf(name)}” vào canvas, hoặc bấm để thêm`}
      className={cn(
        'group flex h-16 cursor-grab flex-col items-center justify-center gap-1.5 rounded-lg border bg-background text-muted-foreground transition-colors duration-150 select-none hover:border-foreground/20 hover:text-foreground focus-visible:shadow-focus focus-visible:outline-none active:cursor-grabbing',
        isDragging && 'opacity-50',
      )}
    >
      <Icon className="size-4.5" strokeWidth={1.75} aria-hidden />
      <span className="max-w-full truncate px-1 text-xs text-foreground">{shortLabel(name)}</span>
    </button>
  );
}

/** Bấm (hoặc Enter) vào ô: thêm vào khung đang chọn, hoặc vào trang. Dùng được bằng bàn phím. */
function addByClick(name: ComponentName) {
  const { doc, selection } = editor.getState();
  const selected = selection.length === 1 ? findNode(doc, selection[0]) : null;
  // Khung đang chọn thì thả vào đó; khối lá thì thả vào khung cha của nó; cuối cùng là trang.
  let parent = selected && getBlock(selected.type)?.container ? selected : selected && findParent(doc, selected.id);
  if (!parent || getBlock(parent.type)?.container?.disallow?.includes(name)) parent = doc;
  // Trong khung Tự do: xếp lệch dần để các khối mới không chồng khít lên nhau.
  const offset = 24 + (parent.children.length % 8) * 16;
  addNode(parent.id, createNode(name, parent.layout, offset, offset));
}

const labelOf = (name: ComponentName) => registry[name].label;
// Ô nhỏ chỉ hiện tên ngắn: "Khung xếp (Stack)" → "Khung xếp".
const shortLabel = (name: ComponentName) => labelOf(name).replace(/\s*\(.*\)$/, '');

// So khớp không phân biệt hoa/thường và dấu tiếng Việt ("khung" khớp "Khung xếp").
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
}
