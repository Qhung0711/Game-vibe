/**
 * Khung xương chung cho mọi anh hùng (đơn vị rig, gốc toạ độ ở chân).
 * Nhân vật cao ~300 đơn vị: đầu ~1/3 chiều cao (chibi cân đối).
 */
export const ART_RES = 2; // độ phân giải texture so với đơn vị rig

export const SKELETON = {
  body: { x: 0, y: -70 },     // khớp hông (gốc thân)
  legB: { x: -9, y: -71 },
  legF: { x: 11, y: -71 },
  back: { x: 0, y: -66 },     // điểm treo áo choàng (tính từ hông)
  head: { x: 2, y: -72 },     // cổ (tính từ hông)
  armB: { x: -20, y: -62 },   // vai sau
  armF: { x: 22, y: -62 },    // vai trước
  hand: { x: 0, y: 48 }       // bàn tay trong hệ toạ độ cánh tay
};

/** Khung texture tĩnh toàn thân (hero_<id>). */
export const COMPOSITE = { w: 290, h: 375, ox: 125, oy: 360 };

/** Vị trí tâm đầu trong hệ toạ độ gốc (để cắt chân dung). */
export const HEAD_CENTER = { x: 6, y: -200 };

/** Tỉ lệ bộ phận: đầu to vừa phải, chân ngắn gọn kiểu chibi. */
export const PART_SCALE = { head: { sx: 1.12, sy: 1.12 }, legB: { sx: 1.08, sy: 0.88 }, legF: { sx: 1.08, sy: 0.88 } };

export const DEFAULT_REST = { af: -15, ab: 10, wf: 0, wb: 0, hr: 0, cr: 0, ll: 0, lf: 0 };

const DEG = Math.PI / 180;
export const deg = (d) => d * DEG;
