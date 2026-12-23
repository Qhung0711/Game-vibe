/**
 * Bộ công cụ vẽ nhân vật Premium Fantasy Cartoon (Canvas2D).
 * Mọi toạ độ tính theo "đơn vị rig" (nhân vật cao ~290 đơn vị, gốc tại chân).
 */
export const INK = '#1a0f22';
export const LW = 3.4;

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Làm sáng (amt>0) / tối (amt<0) màu hex. */
export function sh(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

export function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Đa giác qua các điểm. */
export function poly(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

/** Đường cong mượt qua các điểm (spline bậc 2 qua trung điểm). */
export function blob(ctx, pts, close = true) {
  ctx.beginPath();
  const n = pts.length;
  if (!close) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
    return;
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  ctx.moveTo(start[0], start[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  ctx.closePath();
}

export function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

export function rrect(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** Tô + viền đậm sắc nét. */
export function fs(ctx, fill, lw = LW, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function stroke(ctx, color, lw, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lw;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

export function rad(ctx, x, y, r0, r1, stops, fx = x, fy = y) {
  const g = ctx.createRadialGradient(fx, fy, r0, x, y, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

/** Gradient kim loại có dải phản quang. */
export function metal(ctx, x0, y0, x1, y1, base) {
  return lin(ctx, x0, y0, x1, y1, [[0, sh(base, 0.55)], [0.35, sh(base, 0.15)], [0.5, sh(base, 0.6)], [0.62, base], [1, sh(base, -0.45)]]);
}

/** Gradient vải: sáng trên-trái, tối dưới-phải. */
export function cloth(ctx, x0, y0, x1, y1, base) {
  return lin(ctx, x0, y0, x1, y1, [[0, sh(base, 0.22)], [0.55, base], [1, sh(base, -0.35)]]);
}

/** Vẽ tô có clip để thêm bóng/viền sáng bên trong một hình. */
export function inside(ctx, pathFn, paint) {
  ctx.save();
  pathFn();
  ctx.clip();
  paint();
  ctx.restore();
}

/** Mắt anime 3/4 (nhìn sang phải). */
export function eye(ctx, x, y, o = {}) {
  const rx = o.rx ?? 8.5, ry = o.ry ?? 11.5, iris = o.iris ?? '#3a8cff';
  if (o.closed) {
    ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.quadraticCurveTo(x, y + 5, x + rx, y);
    stroke(ctx, INK, 3.2);
    return;
  }
  ell(ctx, x, y, rx, ry); fs(ctx, '#ffffff', 0);
  // mống mắt
  ell(ctx, x + (o.look ?? 1.5), y + 1.5, rx * 0.82, ry * 0.86);
  ctx.fillStyle = lin(ctx, 0, y - ry, 0, y + ry, [[0, sh(iris, -0.55)], [0.55, iris], [1, sh(iris, 0.45)]]);
  ctx.fill();
  ell(ctx, x + (o.look ?? 1.5) + 0.5, y + 2.5, rx * 0.38, ry * 0.42); ctx.fillStyle = sh(iris, -0.75); ctx.fill();
  if (o.glow) {
    ctx.save(); ctx.shadowColor = o.glow; ctx.shadowBlur = 10;
    ell(ctx, x + (o.look ?? 1.5), y + 1.5, rx * 0.82, ry * 0.86); ctx.strokeStyle = o.glow; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  // phản quang
  ell(ctx, x - rx * 0.25, y - ry * 0.35, rx * 0.34, ry * 0.28); ctx.fillStyle = '#ffffff'; ctx.fill();
  ell(ctx, x + rx * 0.35, y + ry * 0.45, rx * 0.16, ry * 0.12); ctx.fill();
  // mi trên dày
  ctx.beginPath();
  ctx.moveTo(x - rx - 2, y - ry * 0.25);
  ctx.quadraticCurveTo(x - rx * 0.2, y - ry - 4, x + rx + 2.5, y - ry * 0.55 + (o.sharp ? 3 : 0));
  stroke(ctx, INK, o.sharp ? 4.2 : 3.6);
  ctx.beginPath(); ctx.moveTo(x - rx * 0.6, y + ry * 0.95); ctx.lineTo(x + rx * 0.5, y + ry * 0.9);
  stroke(ctx, sh(iris, -0.6), 1.4, 0.6);
}

/** Lông mày. angle>0: nhíu (quyết tâm). */
export function brow(ctx, x, y, w, angle, color) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + angle);
  ctx.quadraticCurveTo(x, y - 3, x + w / 2, y - angle);
  stroke(ctx, color, 3.4);
}

/** Khuôn mặt 3/4 hướng phải, tâm đầu (cx, cy). */
export function face(ctx, cx, cy, o = {}) {
  const iris = o.iris ?? '#3a8cff';
  ctx.fillStyle = 'rgba(255,120,140,0.28)';
  ell(ctx, cx - 2, cy + 16, 7, 4); ctx.fill();
  ell(ctx, cx + 33, cy + 15, 5, 3.5); ctx.fill();
  eye(ctx, cx + 3, cy + 4, { iris, rx: 8.5, ry: 11.5, sharp: o.sharp, glow: o.glow, closed: o.closed });
  eye(ctx, cx + 27, cy + 4, { iris, rx: 7, ry: 11, sharp: o.sharp, glow: o.glow, closed: o.closed });
  if (o.brows) {
    brow(ctx, cx + 3, cy - 12, 15, o.browAngle ?? 0, o.brows);
    brow(ctx, cx + 28, cy - 13, 12, o.browAngle ?? 0, o.brows);
  }
  // mũi nhỏ
  ctx.beginPath(); ctx.moveTo(cx + 37, cy + 12); ctx.lineTo(cx + 39, cy + 16); ctx.lineTo(cx + 36, cy + 17);
  stroke(ctx, 'rgba(120,60,60,0.55)', 1.6);
  if (o.mouth !== false) {
    ctx.beginPath();
    if (o.mouth === 'grin') { ctx.moveTo(cx + 14, cy + 24); ctx.quadraticCurveTo(cx + 24, cy + 32, cx + 32, cy + 23); ctx.closePath(); fs(ctx, '#7a2a3a', 2.4); }
    else if (o.mouth === 'smirk') { ctx.moveTo(cx + 16, cy + 26); ctx.quadraticCurveTo(cx + 25, cy + 27, cx + 31, cy + 22); stroke(ctx, INK, 2.6); }
    else { ctx.moveTo(cx + 17, cy + 25); ctx.quadraticCurveTo(cx + 23, cy + 29, cx + 29, cy + 25); stroke(ctx, INK, 2.6); }
  }
}

/** Đầu (da) 3/4 + cổ + tai, tâm (cx, cy). */
export function headBase(ctx, cx, cy, skin, o = {}) {
  // cổ
  rrect(ctx, -7, -16, 16, 20, 5); fs(ctx, sh(skin, -0.18));
  // tai sau
  if (o.elfEar) {
    poly(ctx, [[cx - 30, cy - 2], [cx - 62, cy - 22], [cx - 32, cy + 14]]); fs(ctx, skin);
    poly(ctx, [[cx - 34, cy + 1], [cx - 54, cy - 15], [cx - 35, cy + 9]]); fs(ctx, sh(skin, -0.15), 0);
  } else if (o.ear !== false) {
    ell(ctx, cx - 31, cy + 6, 7, 10); fs(ctx, skin);
  }
  // hộp sọ tròn + cằm hơi nhọn lệch phải (góc 3/4)
  blob(ctx, [[cx - 40, cy - 4], [cx - 36, cy - 34], [cx, cy - 42], [cx + 36, cy - 32], [cx + 42, cy + 2], [cx + 34, cy + 28], [cx + 18, cy + 40], [cx - 6, cy + 38], [cx - 30, cy + 26]]);
  fs(ctx, rad(ctx, cx + 8, cy - 6, 6, 50, [[0, sh(skin, 0.28)], [0.7, skin], [1, sh(skin, -0.14)]]));
}

/** Ngôi sao n cánh. */
export function starPath(ctx, cx, cy, n, R, r, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r : R;
    const a = rot + (i * Math.PI) / n;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

/** Viên ngọc phát sáng. */
export function gem(ctx, x, y, r, color, glow = true) {
  ctx.save();
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = r * 1.6; }
  poly(ctx, [[x, y - r], [x + r * 0.85, y], [x, y + r], [x - r * 0.85, y]]);
  fs(ctx, lin(ctx, x - r, y - r, x + r, y + r, [[0, '#ffffff'], [0.35, sh(color, 0.3)], [1, sh(color, -0.4)]]), 2);
  ctx.restore();
}

/** Chân chuẩn: gốc ở khớp hông (0,0), bàn chân hướng phải, chạm đất y=78. */
export function legShape(ctx, o) {
  const w = o.width ?? 11;
  // đùi + cẳng
  blob(ctx, [[-w, -2], [w, -2], [w - 0.5, 34], [w - 2, 56], [-w + 2, 56], [-w + 0.5, 34]]);
  fs(ctx, cloth(ctx, -w, 0, w, 56, o.pants));
  if (o.kneePlate) {
    ell(ctx, 1, 33, 10, 9); fs(ctx, metal(ctx, -9, 24, 9, 42, o.kneePlate), 2.6);
  }
  // giày
  const bt = o.bootTop ?? 44;
  poly(ctx, [[-w - 1, bt], [w + 1, bt], [w + 2, 64], [24, 69], [25, 78], [-w - 1, 78]]);
  fs(ctx, o.bootMetal ? metal(ctx, -w, bt, 24, 78, o.boot) : cloth(ctx, -w, bt, 24, 78, o.boot));
  if (o.bootTrim) {
    rrect(ctx, -w - 2, bt - 2, w * 2 + 4, 7, 3); fs(ctx, o.bootTrim, 2.2);
  }
  ctx.beginPath(); ctx.moveTo(-w, 74); ctx.lineTo(24, 74); stroke(ctx, 'rgba(0,0,0,0.35)', 3);
}

/** Cánh tay chuẩn: gốc ở vai (0,0), tay thả xuống, bàn tay ở (0,48). */
export function armShape(ctx, o) {
  blob(ctx, [[-8.5, -4], [8.5, -4], [8, 24], [7, 42], [-7, 42], [-8, 24]]);
  fs(ctx, cloth(ctx, -9, 0, 9, 44, o.sleeve));
  if (o.bracer) {
    rrect(ctx, -9.5, 26, 19, 16, 4); fs(ctx, o.bracerMetal ? metal(ctx, -9, 26, 9, 42, o.bracer) : cloth(ctx, -9, 26, 9, 42, o.bracer), 2.6);
    if (o.bracerTrim) { ctx.beginPath(); ctx.moveTo(-9, 29); ctx.lineTo(9, 29); stroke(ctx, o.bracerTrim, 2.2); }
  }
  ell(ctx, 0, 49, 9.5, 9); fs(ctx, o.glove ? cloth(ctx, -9, 40, 9, 58, o.glove) : o.skin);
  if (o.pauldron) {
    const pr = o.pauldronSize ?? 17;
    blob(ctx, [[-pr, 6], [-pr + 2, -8], [0, -pr + 2], [pr - 2, -8], [pr, 6], [0, 12]]);
    fs(ctx, metal(ctx, -pr, -pr, pr, 12, o.pauldron));
    if (o.pauldronTrim) {
      ctx.beginPath(); ctx.moveTo(-pr + 1, 5); ctx.quadraticCurveTo(0, 13, pr - 1, 5);
      stroke(ctx, o.pauldronTrim, 3.2);
    }
    if (o.pauldronLayer) {
      blob(ctx, [[-pr + 3, 14], [-pr + 4, 6], [0, 4], [pr - 4, 6], [pr - 3, 14], [0, 19]]);
      fs(ctx, metal(ctx, -pr, 4, pr, 19, o.pauldronLayer), 2.6);
    }
  }
}
