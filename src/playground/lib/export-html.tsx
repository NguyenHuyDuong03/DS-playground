import { renderToStaticMarkup } from 'react-dom/server';

import type { PNode } from '@/playground/model/types';
import { StaticPage } from '@/playground/render/StaticTree';
import exportCss from '@/playground/styles/export.css?inline';

/**
 * Dựng file HTML hoàn chỉnh (có sẵn CSS) từ cây node.
 * - Khung "Tự do": con là position absolute, khung có độ rộng cố định (`width` = khung màn hình đang chọn).
 * - Khung "Tự động": con xếp bằng flex/grid, co giãn theo màn hình.
 */
export async function buildHtml(name: string, root: PNode, width: number): Promise<string> {
  const body = renderToStaticMarkup(<StaticPage page={root} width={width} />);
  const css = await inlineCssUrls(exportCss);

  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(name)}</title>
<style>
${css}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

/**
 * CSS có url(...) trỏ tới file font trên máy chủ dev/build. File HTML tải về
 * không mở được các đường dẫn đó, nên đổi từng url thành data URI (nhúng thẳng nội dung).
 */
async function inlineCssUrls(css: string): Promise<string> {
  const urls = new Set<string>();
  for (const match of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    if (!match[2].startsWith('data:') && !match[2].startsWith('#')) urls.add(match[2]);
  }

  const dataUris = new Map<string, string>();
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        const response = await fetch(new URL(url, window.location.href));
        if (response.ok) dataUris.set(url, await blobToDataUri(await response.blob()));
      } catch {
        // Không tải được thì giữ nguyên url; trình duyệt sẽ dùng font dự phòng.
      }
    }),
  );

  return css.replace(/url\((['"]?)([^'")]+)\1\)/g, (whole, _quote, url: string) => {
    const dataUri = dataUris.get(url);
    return dataUri ? `url("${dataUri}")` : whole;
  });
}

function blobToDataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
