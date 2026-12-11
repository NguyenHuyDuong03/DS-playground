import {
  ChevronDownIcon,
  FileCodeIcon,
  FileJsonIcon,
  Redo2Icon,
  ShapesIcon,
  Undo2Icon,
  UploadIcon,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { downloadFile, toFileName } from '@/playground/lib/json-file';
import { countFreeFrames } from '@/playground/lib/free-frames';
import { parseLayoutFile, saveLayout, toLayoutFile, type ParsedLayout } from '@/playground/lib/storage';
import { editor, useEditor } from '@/playground/model/store';

import { IconTip } from './IconTip';
import { Kbd } from './Kbd';
import { modKey } from './keys';
import { ThemeToggle } from './ThemeToggle';
import { viewportIds, viewports, type ViewportId } from './viewports';

type TopBarProps = {
  name: string;
  onNameChange: (name: string) => void;
  /** Gọi khi người dùng nhập một file JSON hợp lệ. */
  onImport: (parsed: ParsedLayout) => void;
  viewport: ViewportId;
  onViewportChange: (viewport: ViewportId) => void;
};

/**
 * Thanh trên cùng, chia 3 vùng thẳng hàng với 3 cột bên dưới:
 * trái = tên bố cục + trạng thái lưu, giữa = undo/redo + khung màn hình, phải = theme, xuất, lưu.
 */
export function TopBar({ name, onNameChange, onImport, viewport, onViewportChange }: TopBarProps) {
  const root = useEditor((state) => state.doc);
  const canUndo = useEditor((state) => state.past.length > 0);
  const canRedo = useEditor((state) => state.future.length > 0);
  const fileInput = useRef<HTMLInputElement>(null);

  // Ảnh chụp lần lưu gần nhất; khác với hiện tại nghĩa là "chưa lưu".
  // Mốc ban đầu là dữ liệu vừa mở (lazy initializer: chỉ chạy ở lần render đầu).
  const snapshot = JSON.stringify({ name, root });
  const [saved, setSaved] = useState<{ snapshot: string; at: Date | null }>(() => ({ snapshot, at: null }));
  const dirty = saved.snapshot !== snapshot;

  const currentLayout = useCallback(
    () => toLayoutFile(name.trim() || 'Bố cục chưa đặt tên', editor.getState().doc),
    [name],
  );

  const handleSave = useCallback(() => {
    saveLayout(currentLayout());
    setSaved({ snapshot: JSON.stringify({ name, root: editor.getState().doc }), at: new Date() });
  }, [currentLayout, name]);

  // ⌘S / Ctrl+S để lưu, như mọi công cụ thiết kế.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  const handleExportJson = () => {
    const layout = currentLayout();
    downloadFile(`${toFileName(layout.name)}.json`, JSON.stringify(layout, null, 2), 'application/json');
  };

  const handleExportHtml = async () => {
    const layout = currentLayout();
    try {
      // Tải phần xuất HTML (kèm react-dom/server) chỉ khi cần, cho trang mở nhanh hơn.
      const { buildHtml } = await import('@/playground/lib/export-html');
      const width = viewports[viewport].width;
      downloadFile(`${toFileName(layout.name)}.html`, await buildHtml(layout.name, layout.root, width), 'text/html');
      // Khung Tự do dùng toạ độ px cố định: nhắc người dùng rằng phần đó sẽ không co giãn theo màn hình.
      const free = countFreeFrames(layout.root);
      if (free > 0) {
        toast.warning(`Còn ${free} khung “Tự do”`, {
          description: `Phần này giữ đúng vị trí ở độ rộng ${width}px, nhưng không co giãn theo màn hình. Đổi sang “Tự động” nếu cần responsive.`,
        });
      }
    } catch (error) {
      toast.error('Không xuất được HTML.', { description: (error as Error).message });
    }
  };

  const handleImportJson = async (file: File) => {
    try {
      onImport(parseLayoutFile(await file.text()));
    } catch (error) {
      toast.error('Không nhập được file.', { description: (error as Error).message });
    }
  };

  return (
    <header className="grid h-12 grid-cols-[15rem_minmax(0,1fr)_20rem] items-center border-b bg-sidebar">
      {/* Trái: logo + tên bố cục */}
      <div className="flex min-w-0 items-center gap-2 pr-2 pl-3">
        <div className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
          <ShapesIcon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0">
          <input
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            aria-label="Tên bố cục"
            placeholder="Bố cục chưa đặt tên"
            spellCheck={false}
            className="-mx-1 block h-5 w-full truncate rounded-sm bg-transparent px-1 font-medium outline-none hover:bg-muted focus-visible:bg-background focus-visible:shadow-focus"
          />
          <SaveStatus dirty={dirty} savedAt={saved.at} />
        </div>
      </div>

      {/* Giữa: lịch sử + khung màn hình */}
      <div className="flex items-center justify-center gap-1">
        <IconTip label="Hoàn tác" shortcut={`${modKey}Z`} size="icon-sm" disabled={!canUndo} onClick={editor.undo}>
          <Undo2Icon />
        </IconTip>
        <IconTip
          label="Làm lại"
          shortcut={`${modKey}⇧Z`}
          size="icon-sm"
          disabled={!canRedo}
          onClick={editor.redo}
        >
          <Redo2Icon />
        </IconTip>
        <div className="mx-2 h-4 w-px bg-border" aria-hidden />
        <ToggleGroup
          type="single"
          size="sm"
          value={viewport}
          // Radix trả về "" khi bấm lại nút đang chọn: giữ nguyên lựa chọn cũ.
          onValueChange={(value) => value && onViewportChange(value as ViewportId)}
          aria-label="Khung màn hình"
          className="rounded-lg bg-muted p-0.5"
        >
          {viewportIds.map((id) => {
            const { label, width, icon: Icon } = viewports[id];
            return (
              <Tooltip key={id}>
                <TooltipTrigger asChild>
                  <ToggleGroupItem
                    value={id}
                    aria-label={label}
                    className="px-2 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
                  >
                    <Icon />
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>
                  {label} · {width}px
                </TooltipContent>
              </Tooltip>
            );
          })}
        </ToggleGroup>
      </div>

      {/* Phải: theme, xuất/nhập, lưu */}
      <div className="flex items-center justify-end gap-1.5 pr-3">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Xuất
              <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onSelect={handleExportHtml}>
              <FileCodeIcon />
              Tải file HTML
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleExportJson}>
              <FileJsonIcon />
              Tải file JSON
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
              <UploadIcon />
              Nhập từ file JSON…
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button onClick={handleSave}>
          Lưu
          <Kbd className="-mr-1 bg-primary-foreground/15">{modKey}S</Kbd>
        </Button>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleImportJson(file);
          event.target.value = ''; // cho phép nhập lại cùng một file
        }}
      />
    </header>
  );
}

/** Dòng trạng thái dưới tên bố cục: chấm + chữ, không chỉ dựa vào màu. */
function SaveStatus({ dirty, savedAt }: { dirty: boolean; savedAt: Date | null }) {
  const text = dirty
    ? 'Chưa lưu thay đổi'
    : savedAt
      ? `Đã lưu lúc ${savedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
      : 'Chưa có thay đổi';
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full transition-colors', dirty ? 'bg-warning' : 'bg-success')}
      />
      {text}
    </p>
  );
}
