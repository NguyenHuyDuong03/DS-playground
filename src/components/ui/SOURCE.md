# Nguồn của bản mock

Các file trong `src/components/ui`, `src/lib/utils.ts`, `src/hooks/use-mobile.ts`
và `src/styles/` được copy nguyên bản từ repo của team. Không sửa trực tiếp ở đây.

- Repo: `holoworks` (`packages/webapp`)
- Nhánh: `main`
- Commit: `23485ad271188defb360eb83d5e1a6e54f304b2e` (2026-12-10)
- Cách copy: `git archive origin/main packages/webapp/src/{components/ui,lib/utils.ts,hooks/use-mobile.ts,styles}`

## Chỗ duy nhất đã khác bản gốc

- `src/styles/theme-holoworks.css`: bỏ dòng `@import '@xyflow/react/dist/style.css'`
  (Playground không dùng canvas sơ đồ nên không cài `@xyflow/react`).

Khi team cập nhật component, copy lại bằng lệnh trên rồi sửa commit ở file này.
