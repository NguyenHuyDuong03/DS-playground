import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// globals.css adds a spacing step (`control`) and three shadows (`focus`,
// `focus-danger`, `popover`). tailwind-merge knows only the default scale, so
// without them a caller's `h-auto` or `shadow-none` would not replace the
// primitive's class and both would apply.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ['control'],
      shadow: ['focus', 'focus-danger', 'popover'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
