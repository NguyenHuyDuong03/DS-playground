import { ThemeProvider } from 'next-themes';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@/styles/app.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Theme sáng/tối của khung editor: next-themes gắn class .dark lên <html>. */}
    <ThemeProvider attribute="class" defaultTheme="light" storageKey="ds-playground:theme" disableTransitionOnChange>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
