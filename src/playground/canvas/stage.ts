/**
 * Phần tử "sân khấu" (stage) của canvas: phần tử bọc khung trang và lớp phủ.
 * Panel phải và thư viện cần nó để đo vị trí trên DOM (đổi Tự do/Tự động, thả từ thư viện).
 */
let stage: HTMLElement | null = null;

export const setCanvasStage = (el: HTMLElement | null) => {
  stage = el;
};
export const getCanvasStage = () => stage;
