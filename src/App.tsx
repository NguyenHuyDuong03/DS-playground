import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { PlaygroundPage } from '@/playground/PlaygroundPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/playground" element={<PlaygroundPage />} />
        {/* Giai đoạn 1 chỉ có một trang, nên "/" chuyển thẳng sang Playground. */}
        <Route path="*" element={<Navigate to="/playground" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
