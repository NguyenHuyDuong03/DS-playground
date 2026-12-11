import { createUsePuck, Puck } from '@puckeditor/core';
import { FileIcon, XIcon } from 'lucide-react';
import { useEffect } from 'react';

import { config, type PlaygroundConfig } from '@/playground/puck.config';

import { componentIcons } from './component-meta';
import { IconTip } from './IconTip';

const usePuck = createUsePuck<PlaygroundConfig>();

/**
 * Dock phải (inspector): chỉnh nội dung, variant và bố cục của khối đang chọn.
 * Khi chưa chọn khối nào, dock hiện cài đặt của cả trang (lề, khoảng cách, độ rộng).
 */
export function FieldsPanel() {
  const selectedType = usePuck((state) => state.selectedItem?.type);
  const dispatch = usePuck((state) => state.dispatch);

  // Esc để bỏ chọn khối (trừ khi đang gõ trong một ô nhập liệu).
  useEffect(() => {
    if (!selectedType) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest('input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]');
      if (event.key === 'Escape' && !typing) dispatch({ type: 'setUi', ui: { itemSelector: null } });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, selectedType]);

  const Icon = selectedType ? componentIcons[selectedType] : FileIcon;
  const title = selectedType ? (config.components[selectedType].label ?? selectedType) : 'Trang';
  const subtitle = selectedType ? 'Sửa chữ ở đây hoặc ngay trên canvas' : 'Cài đặt chung của bố cục';

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b px-3">
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <Icon className="size-4" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-medium">{title}</h2>
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {selectedType && (
          <IconTip
            label="Bỏ chọn"
            shortcut="Esc"
            size="icon-sm"
            onClick={() => dispatch({ type: 'setUi', ui: { itemSelector: null } })}
          >
            <XIcon />
          </IconTip>
        )}
      </div>
      {/* Puck.Fields tự sinh form từ `fields` của khối đang chọn (hoặc của root khi chưa chọn).
          Giao diện form được chỉnh qua biến --puck-* trong styles/editor.css. */}
      <div className="ds-inspector flex-1 overflow-y-auto">
        <Puck.Fields />
      </div>
    </div>
  );
}
