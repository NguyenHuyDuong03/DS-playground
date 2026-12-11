import { useState, type ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import type { FieldOption } from '@/playground/model/types';

/**
 * Các ô điều khiển nhỏ của panel phải, dựng từ component của team (components/ui).
 * Giá trị option có thể là string hoặc boolean; Select/ToggleGroup chỉ làm việc với string,
 * nên đổi qua lại bằng String() và tìm lại option gốc.
 */

export function FieldRow({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <span className="text-xs font-medium text-foreground">{label}</span>
      {children}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-b px-3 py-3 last:border-b-0">
      <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

const findOption = <V,>(options: FieldOption<V>[], raw: string) => options.find((o) => String(o.value) === raw);

export function SelectControl<V extends string | boolean>({
  value,
  options,
  onChange,
  label,
}: {
  value: V;
  options: FieldOption<V>[];
  onChange: (value: V) => void;
  label: string;
}) {
  return (
    <Select
      value={String(value)}
      onValueChange={(raw) => {
        const option = findOption(options, raw);
        if (option) onChange(option.value);
      }}
    >
      <SelectTrigger aria-label={label} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={String(option.value)} value={String(option.value)}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Radio dạng "segmented control": nền muted, mục đang chọn nổi lên. */
export function Segmented<V extends string | boolean>({
  value,
  options,
  onChange,
  label,
}: {
  value: V;
  options: FieldOption<V>[];
  onChange: (value: V) => void;
  label: string;
}) {
  return (
    <ToggleGroup
      type="single"
      size="sm"
      spacing={0}
      value={String(value)}
      // Radix trả về "" khi bấm lại mục đang chọn: giữ nguyên.
      onValueChange={(raw) => {
        const option = findOption(options, raw);
        if (option) onChange(option.value);
      }}
      aria-label={label}
      className="w-full rounded-lg bg-muted p-0.5"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={String(option.value)}
          value={String(option.value)}
          className="flex-1 rounded-md! text-xs text-muted-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function TextControl({
  value,
  onChange,
  multiline,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  label: string;
}) {
  return multiline ? (
    <Textarea aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} />
  ) : (
    <Input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} />
  );
}

/**
 * Ô số: gõ tự do, lưu khi Enter / rời ô. Mũi tên lên/xuống: ±1 (Shift: ±10), lưu ngay.
 * Giữ bản nháp riêng để gõ dở (vd "-") không bị ép về số.
 */
export function NumberControl({
  value,
  onChange,
  label,
  prefix,
  min,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  prefix?: string;
  min?: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (raw: string) => {
    setDraft(null);
    const number = Math.round(Number(raw));
    if (raw.trim() !== '' && Number.isFinite(number)) onChange(min === undefined ? number : Math.max(min, number));
  };
  return (
    <label className="flex h-control items-center gap-1.5 rounded-lg border border-input bg-input/20 px-2 focus-within:shadow-focus dark:bg-input/30">
      {prefix && <span className="w-3 shrink-0 text-xs text-muted-foreground">{prefix}</span>}
      <input
        aria-label={label}
        inputMode="numeric"
        value={draft ?? String(value)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => draft !== null && commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit(event.currentTarget.value);
          if (event.key === 'Escape') setDraft(null);
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            const step = (event.shiftKey ? 10 : 1) * (event.key === 'ArrowUp' ? 1 : -1);
            commit(String(Number(draft ?? value) + step));
          }
        }}
        className="min-w-0 flex-1 bg-transparent text-sm tabular-nums outline-none"
      />
    </label>
  );
}
