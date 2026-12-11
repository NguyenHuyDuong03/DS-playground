import { ThemeProvider } from 'next-themes';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@/styles/app.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Theme sáng/tối của khung editor: next-themes gắn class .dark lên <html>.
        scriptProps: script chống nháy theme chỉ cần khi render phía server; app này là SPA,
        nên đánh dấu nó là dữ liệu (application/json) để React 19 không báo lỗi "script tag". */}
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      storageKey="ds-playground:theme"
      disableTransitionOnChange
      scriptProps={{ type: 'application/json' }}
    >
      <App />
    </ThemeProvider>
  </StrictMode>,
);
