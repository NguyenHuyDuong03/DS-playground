import { useGetPuck } from '@puckeditor/core';
import { DownloadIcon, FileCodeIcon, SaveIcon, UploadIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { downloadFile, toFileName } from '@/playground/lib/json-file';
import { parseLayoutFile, saveLayout, toLayoutFile, type LayoutFile } from '@/playground/lib/storage';

type TopBarProps = {
  name: string;
  onNameChange: (name: string) => void;
  /** Gọi khi người dùng nhập một file JSON hợp lệ. */
  onImport: (layout: LayoutFile) => void;
};

/** Thanh trên cùng: tên bố cục, Lưu, Xuất/Nhập JSON, Xuất HTML. */
export function TopBar({ name, onNameChange, onImport }: TopBarProps) {
  // useGetPuck đọc dữ liệu MỚI NHẤT lúc bấm nút, không làm TopBar render lại mỗi lần kéo thả.
  const getPuck = useGetPuck();
  const fileInput = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);

  const currentLayout = () => toLayoutFile(name.trim() || 'Bố cục chưa đặt tên', getPuck().appState.data);

  const handleSave = () => {
    const layout = currentLayout();
    saveLayout(layout);
    toast.success('Đã lưu bố cục vào trình duyệt.', {
      description: new Date(layout.savedAt).toLocaleTimeString('vi-VN'),
    });
  };

  const handleExportJson = () => {
    const layout = currentLayout();
    downloadFile(`${toFileName(layout.name)}.json`, JSON.stringify(layout, null, 2), 'application/json');
  };

  const handleImportJson = async (file: File) => {
    try {
      const layout = parseLayoutFile(await file.text());
      onImport(layout);
      toast.success(`Đã nhập “${layout.name}”.`);
    } catch (error) {
      toast.error('Không nhập được file.', { description: (error as Error).message });
    }
  };

  const handleExportHtml = async () => {
    setExporting(true);
    try {
      const layout = currentLayout();
      // Tải phần xuất HTML (kèm react-dom/server) chỉ khi bấm nút, cho trang mở nhanh hơn.
      const { buildHtml } = await import('@/playground/lib/export-html');
      downloadFile(`${toFileName(layout.name)}.html`, await buildHtml(layout.name, layout.data), 'text/html');
    } catch (error) {
      toast.error('Không xuất được HTML.', { description: (error as Error).message });
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="flex items-center gap-3 border-b px-4 py-2">
      <span className="font-semibold whitespace-nowrap">DS Playground</span>
      <Separator orientation="vertical" className="h-5" />
      <Input
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        aria-label="Tên bố cục"
        placeholder="Tên bố cục"
        className="max-w-72"
      />

      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" onClick={() => fileInput.current?.click()}>
          <UploadIcon data-icon="inline-start" />
          Nhập JSON
        </Button>
        <Button variant="ghost" onClick={handleExportJson}>
          <DownloadIcon data-icon="inline-start" />
          Xuất JSON
        </Button>
        <Separator orientation="vertical" className="h-5" />
        <Button variant="outline" onClick={handleExportHtml} disabled={exporting}>
          <FileCodeIcon data-icon="inline-start" />
          {exporting ? 'Đang xuất…' : 'Xuất HTML'}
        </Button>
        <Button onClick={handleSave}>
          <SaveIcon data-icon="inline-start" />
          Lưu bố cục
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
