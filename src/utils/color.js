/** Làm sáng (amt>0) hoặc tối (amt<0) màu số nguyên 0xRRGGBB. */
export function tint(color, amt) {
  const r = (color >> 16) & 255, g = (color >> 8) & 255, b = color & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  return (f(r) << 16) | (f(g) << 8) | f(b);
}
