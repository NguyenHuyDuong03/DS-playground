import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** Phím tắt hiển thị cạnh nhãn, ví dụ ⌘S. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex h-4 min-w-4 items-center justify-center rounded-sm px-1 font-sans text-[0.6875rem] leading-none tabular-nums opacity-70',
        className,
      )}
      {...props}
    />
  );
}
