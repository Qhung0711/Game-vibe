/**
 * Bổ sung các trường còn thiếu trong `target` từ `defaults` (đệ quy).
 * Dùng khi nạp save cũ để không mất dữ liệu nhưng vẫn có trường mới.
 */
export function deepFill(target, defaults) {
  if (Array.isArray(defaults)) return Array.isArray(target) ? target : structuredClone(defaults);
  if (defaults === null || typeof defaults !== 'object') return target === undefined ? defaults : target;
  const out = target && typeof target === 'object' && !Array.isArray(target) ? target : {};
  for (const key of Object.keys(defaults)) {
    out[key] = deepFill(out[key], defaults[key]);
  }
  return out;
}
