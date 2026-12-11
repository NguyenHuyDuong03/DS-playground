import { Drawer } from '@puckeditor/core';
import { SearchIcon } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { config } from '@/playground/puck.config';

type ComponentName = keyof typeof config.components;

/** Cột trái: thư viện component, có ô tìm kiếm và chia nhóm theo config.categories. */
export function ComponentLibrary() {
  const [query, setQuery] = useState('');
  const keyword = normalize(query);

  const groups = Object.entries(config.categories ?? {}).map(([id, category]) => {
    const names = (category.components ?? []) as ComponentName[];
    return {
      id,
      title: category.title ?? id,
      total: names.length,
      // Lọc theo tên hiển thị (label) và tên kỹ thuật (key) của component.
      names: names.filter((name) =>
        normalize(`${config.components[name].label ?? ''} ${name}`).includes(keyword),
      ),
    };
  });
  const hasResult = groups.some((group) => group.names.length > 0);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm component…"
            aria-label="Tìm component"
            className="pl-8"
          />
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-3">
        {groups.map((group) => {
          // Khi đang tìm, ẩn các nhóm không có kết quả cho gọn.
          if (keyword && group.names.length === 0) return null;
          return (
            <section key={group.id} className="space-y-2">
              <h3 className="flex items-center justify-between text-xs font-medium text-muted-foreground uppercase">
                {group.title}
                <span className="tabular-nums">{group.total}</span>
              </h3>
              {group.names.length > 0 ? (
                // Drawer + Drawer.Item là phần kéo được của Puck: kéo thả thẳng vào canvas.
                <Drawer>
                  {group.names.map((name) => (
                    <Drawer.Item key={name} name={name} label={config.components[name].label} />
                  ))}
                </Drawer>
              ) : (
                <p className="rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
                  Chưa có component trong nhóm này.
                </p>
              )}
            </section>
          );
        })}
        {keyword && !hasResult && (
          <p className="text-center text-xs text-muted-foreground">Không tìm thấy “{query}”.</p>
        )}
      </div>
    </div>
  );
}

// So khớp không phân biệt hoa/thường và dấu tiếng Việt ("nut" khớp "Nút").
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
}
