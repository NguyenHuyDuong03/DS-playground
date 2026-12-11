import { createUsePuck, Puck } from '@puckeditor/core';
import { FileIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { config, type PlaygroundConfig } from '@/playground/puck.config';

const usePuck = createUsePuck<PlaygroundConfig>();

/**
 * Dock phải: chỉnh nội dung, variant và bố cục của khối đang chọn.
 * Khi chưa chọn khối nào, dock hiện cài đặt của cả trang (lề, khoảng cách, độ rộng).
 */
export function FieldsPanel() {
  const selectedType = usePuck((state) => state.selectedItem?.type);
  const dispatch = usePuck((state) => state.dispatch);
  const title = selectedType ? (config.components[selectedType].label ?? selectedType) : 'Trang';

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start gap-2 border-b px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 truncate font-semibold">
            {!selectedType && <FileIcon className="size-4 text-muted-foreground" />}
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">
            {selectedType
              ? 'Sửa chữ ở đây hoặc bấm thẳng vào chữ trên canvas.'
              : 'Chưa chọn khối nào: đang chỉnh cài đặt của cả trang.'}
          </p>
        </div>
        {selectedType && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Bỏ chọn, quay về cài đặt trang"
            title="Bỏ chọn"
            onClick={() => dispatch({ type: 'setUi', ui: { itemSelector: null } })}
          >
            <XIcon />
          </Button>
        )}
      </div>
      {/* Puck.Fields tự sinh form từ `fields` của khối đang chọn (hoặc của root khi chưa chọn). */}
      <div className="flex-1 overflow-y-auto">
        <Puck.Fields />
      </div>
    </div>
  );
}
