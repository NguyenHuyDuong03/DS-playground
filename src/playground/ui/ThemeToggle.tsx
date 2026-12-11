import { MoonIcon, SunIcon } from 'lucide-react';
import { useTheme } from 'next-themes';

import { IconTip } from './IconTip';

/** Chuyển sáng/tối cho khung editor. Canvas giữ theme của bố cục (iframe không nhận class .dark). */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  return (
    <IconTip
      label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </IconTip>
  );
}
