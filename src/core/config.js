// Kích thước thiết kế: chiều rộng cố định 720, chiều cao co giãn theo tỉ lệ màn hình (tối thiểu 9:16).
export const DESIGN_WIDTH = 720;
export const MIN_HEIGHT = 1180;
export const BASE_HEIGHT = 1280;
export const MAX_HEIGHT = 1600;

export const LAYOUT = {
  TOP_BAR_H: 124,
  NAV_BAR_H: 136,
  PADDING: 24
};

export const FONT = '"Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif';

export const SAVE_KEY = 'heromerge_legends_save_v1';
export const SAVE_VERSION = 2;
export const AUTOSAVE_INTERVAL_MS = 15000;

/** Tính chiều cao logic từ kích thước vùng chứa (đã trừ safe-area). */
export function computeGameHeight(container) {
  const w = Math.max(1, container?.clientWidth || window.innerWidth);
  const h = Math.max(1, container?.clientHeight || window.innerHeight);
  const ratio = h / w;
  const height = Math.round(DESIGN_WIDTH * ratio);
  return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, height));
}
