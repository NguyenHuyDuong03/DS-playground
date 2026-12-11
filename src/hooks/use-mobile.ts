// HoloWorks is a desktop-only app, so the sidebar should never flip to the
// off-canvas Sheet layout that shadcn uses for narrow viewports. Returning
// false at every window size keeps the desktop sidebar.
export function useIsMobile() {
  return false;
}
