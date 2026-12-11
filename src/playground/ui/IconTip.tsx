import type { ComponentProps, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { Kbd } from './Kbd';

type IconTipProps = ComponentProps<typeof Button> & {
  /** Nhãn hiện trong tooltip, đồng thời là aria-label của nút. */
  label: string;
  shortcut?: string;
  children: ReactNode;
};

/** Nút chỉ có icon, luôn kèm tooltip và nhãn cho trình đọc màn hình. */
export function IconTip({ label, shortcut, children, variant = 'ghost', size = 'icon', ...props }: IconTipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant={variant} size={size} aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>
        {label}
        {shortcut && <Kbd className="bg-background/15">{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}
