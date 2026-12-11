// Hiện ⌘ trên Mac, Ctrl ở hệ điều hành khác.
export const modKey =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
