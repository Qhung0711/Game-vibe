import { OUTLINE, shade, roundRect, fillStroke, vGrad, ellipse, star } from '../assets/canvasUtils.js';

/** (Giai đoạn 2: chỉ còn dùng để vẽ quái vật)
 * Vẽ nhân vật chibi fantasy bằng Canvas2D theo mô tả `art`.
 * Toàn bộ hình ảnh được tạo bằng code => không phụ thuộc tài nguyên có bản quyền.
 */
export const CHAR_W = 220;
export const CHAR_H = 260;

export function drawCharacter(ctx, art) {
  ctx.save();
  ctx.clearRect(0, 0, CHAR_W, CHAR_H);
  ctx.translate(10, 14);
  // Bóng dưới chân
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ellipse(ctx, 100, 230, 58, 11);
  ctx.fill();

  if (art.type === 'slime') drawSlime(ctx, art);
  else drawChibi(ctx, art);
  ctx.restore();
}

function drawChibi(ctx, a) {
  const hairDark = shade(a.hair, -0.35);
  // ---- Lớp phía sau ----
  if (a.hairStyle === 'long') drawLongHairBack(ctx, a, hairDark);
  if (a.hairStyle === 'hood') {
    ellipse(ctx, 100, 92, 66, 64);
    fillStroke(ctx, vGrad(ctx, 26, 156, shade(a.outfit, 0.1), a.outfit2));
    // vạt áo choàng sau lưng
    ctx.beginPath();
    ctx.moveTo(62, 130); ctx.lineTo(138, 130); ctx.lineTo(156, 214); ctx.lineTo(44, 214); ctx.closePath();
    fillStroke(ctx, a.outfit2);
  }
  if (a.extra === 'scarf') {
    ctx.beginPath();
    ctx.moveTo(118, 132); ctx.quadraticCurveTo(158, 140, 176, 172); ctx.lineTo(160, 178); ctx.quadraticCurveTo(146, 154, 114, 146); ctx.closePath();
    fillStroke(ctx, shade(a.accent, -0.1));
  }
  if (a.weapon === 'staff') drawStaff(ctx, a);
  if (a.weapon === 'hammer') drawHammer(ctx, a);

  // ---- Chân ----
  roundRect(ctx, 76, 196, 20, 28, 7); fillStroke(ctx, shade(a.outfit2, -0.15));
  roundRect(ctx, 104, 196, 20, 28, 7); fillStroke(ctx, shade(a.outfit2, -0.15));
  roundRect(ctx, 70, 214, 28, 16, 7); fillStroke(ctx, '#4a2f22');
  roundRect(ctx, 102, 214, 28, 16, 7); fillStroke(ctx, '#4a2f22');

  // ---- Thân ----
  ctx.beginPath();
  ctx.moveTo(70, 132); ctx.lineTo(130, 132);
  ctx.quadraticCurveTo(144, 168, 148, 204);
  ctx.quadraticCurveTo(100, 212, 52, 204);
  ctx.quadraticCurveTo(56, 168, 70, 132);
  ctx.closePath();
  fillStroke(ctx, vGrad(ctx, 132, 208, shade(a.outfit, 0.12), a.outfit2));
  // cổ áo + thắt lưng
  ctx.beginPath(); ctx.moveTo(84, 134); ctx.lineTo(100, 156); ctx.lineTo(116, 134); ctx.closePath();
  fillStroke(ctx, a.accent, OUTLINE, 3);
  roundRect(ctx, 60, 176, 80, 11, 5); fillStroke(ctx, shade(a.accent, -0.2), OUTLINE, 3);
  roundRect(ctx, 93, 174, 14, 15, 3); fillStroke(ctx, a.accent, OUTLINE, 3);

  if (a.extra === 'scarf') {
    roundRect(ctx, 70, 124, 60, 16, 8); fillStroke(ctx, a.accent);
  }

  if (a.weapon === 'sword') drawSword(ctx, a);
  if (a.weapon === 'dagger') drawDagger(ctx, a);
  if (a.weapon === 'wand') drawWand(ctx, a);

  // ---- Tay ----
  ellipse(ctx, 64, 160, 12, 24, 0.25); fillStroke(ctx, shade(a.outfit, 0.05));
  ellipse(ctx, 136, 160, 12, 24, -0.25); fillStroke(ctx, shade(a.outfit, 0.05));
  if (a.weapon === 'bow') drawBow(ctx, a);
  ellipse(ctx, 60, 182, 10, 10); fillStroke(ctx, a.skin);
  ellipse(ctx, 140, 182, 10, 10); fillStroke(ctx, a.skin);
  if (a.weapon === 'shield') drawShield(ctx, a);

  // ---- Tai, đầu ----
  if (a.extra === 'elfEars') {
    ctx.beginPath(); ctx.moveTo(56, 88); ctx.lineTo(22, 70); ctx.lineTo(54, 110); ctx.closePath(); fillStroke(ctx, a.skin);
    ctx.beginPath(); ctx.moveTo(144, 88); ctx.lineTo(178, 70); ctx.lineTo(146, 110); ctx.closePath(); fillStroke(ctx, a.skin);
  }
  ellipse(ctx, 100, 90, 52, 50);
  const skinGrad = ctx.createRadialGradient(92, 78, 10, 100, 92, 60);
  skinGrad.addColorStop(0, shade(a.skin, 0.25));
  skinGrad.addColorStop(1, shade(a.skin, -0.08));
  fillStroke(ctx, skinGrad);

  drawFace(ctx, a);
  drawHairFront(ctx, a, hairDark);
  drawExtras(ctx, a);
}

function drawFace(ctx, a) {
  // má hồng
  ctx.fillStyle = 'rgba(255,110,130,0.35)';
  ellipse(ctx, 70, 114, 9, 5); ctx.fill();
  ellipse(ctx, 130, 114, 9, 5); ctx.fill();
  for (const x of [80, 120]) {
    ellipse(ctx, x, 100, 11, 14); fillStroke(ctx, '#ffffff', OUTLINE, 3);
    ellipse(ctx, x, 102, 8.5, 11.5);
    ctx.fillStyle = vGrad(ctx, 90, 114, shade(a.eye, -0.35), shade(a.eye, 0.25));
    ctx.fill();
    ellipse(ctx, x, 103, 4, 6); ctx.fillStyle = '#1a0f1f'; ctx.fill();
    ellipse(ctx, x - 3, 96, 3.4, 3.4); ctx.fillStyle = '#ffffff'; ctx.fill();
    ellipse(ctx, x + 3.5, 107, 1.8, 1.8); ctx.fill();
  }
  if (a.extra !== 'mask') {
    ctx.beginPath();
    ctx.arc(100, 114, 6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function drawLongHairBack(ctx, a, hairDark) {
  ctx.beginPath();
  ctx.moveTo(48, 80);
  ctx.bezierCurveTo(30, 130, 34, 170, 52, 184);
  ctx.quadraticCurveTo(100, 196, 148, 184);
  ctx.bezierCurveTo(166, 170, 170, 130, 152, 80);
  ctx.closePath();
  fillStroke(ctx, vGrad(ctx, 70, 190, a.hair, hairDark));
}

function drawHairFront(ctx, a, hairDark) {
  const grad = vGrad(ctx, 24, 120, shade(a.hair, 0.2), hairDark);
  const cx = 100, cy = 88;
  ctx.beginPath();
  switch (a.hairStyle) {
    case 'spiky': {
      const n = 7;
      for (let i = 0; i <= n * 2; i++) {
        const ang = Math.PI + (i / (n * 2)) * Math.PI;
        const r = i % 2 ? 74 : 52;
        ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r - (i % 2 ? 4 : 0));
      }
      [[154, 96], [140, 80], [130, 98], [116, 80], [102, 98], [88, 80], [74, 98], [62, 80], [46, 96]].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      fillStroke(ctx, grad);
      break;
    }
    case 'bob':
    case 'long': {
      const sideBottom = a.hairStyle === 'long' ? 150 : 122;
      ctx.moveTo(44, sideBottom);
      ctx.lineTo(44, 88);
      ctx.arc(cx, cy, 56, Math.PI, Math.PI * 2);
      ctx.lineTo(156, sideBottom);
      ctx.quadraticCurveTo(150, sideBottom + 6, 142, sideBottom - 4);
      ctx.lineTo(142, 92);
      [[130, 94], [120, 78], [108, 96], [96, 76], [84, 94], [72, 80], [60, 92]].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(58, sideBottom - 4);
      ctx.quadraticCurveTo(50, sideBottom + 6, 44, sideBottom);
      ctx.closePath();
      fillStroke(ctx, grad);
      // ánh tóc
      ctx.beginPath(); ctx.arc(cx, cy, 44, 1.15 * Math.PI, 1.45 * Math.PI);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5; ctx.stroke();
      break;
    }
    case 'hood': {
      // tóc mái lộ ra
      [[60, 84], [74, 96], [86, 80], [100, 96], [114, 80], [126, 96], [140, 84]].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.lineTo(140, 64); ctx.lineTo(60, 64); ctx.closePath();
      fillStroke(ctx, grad, OUTLINE, 3);
      // vành mũ trùm
      ctx.beginPath();
      ctx.arc(cx, 92, 66, 0.92 * Math.PI, 2.08 * Math.PI);
      ctx.arc(cx, 96, 50, 2.0 * Math.PI, 1.0 * Math.PI, true);
      ctx.closePath();
      fillStroke(ctx, vGrad(ctx, 26, 110, shade(a.outfit, 0.2), a.outfit));
      ctx.beginPath(); ctx.moveTo(100, 26); ctx.lineTo(100, 46); ctx.strokeStyle = shade(a.outfit2, -0.1); ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case 'helmet': {
      ctx.arc(cx, 90, 58, Math.PI, Math.PI * 2);
      ctx.lineTo(158, 128); ctx.quadraticCurveTo(150, 134, 144, 126); ctx.lineTo(144, 90);
      ctx.lineTo(56, 90); ctx.lineTo(56, 126); ctx.quadraticCurveTo(50, 134, 42, 128);
      ctx.closePath();
      fillStroke(ctx, vGrad(ctx, 30, 130, shade(a.accent, 0.35), shade(a.accent, -0.35)));
      roundRect(ctx, 46, 78, 108, 14, 6); fillStroke(ctx, shade(a.outfit, 0.05), OUTLINE, 3);
      // chóp mũ
      ctx.beginPath(); ctx.moveTo(100, 30); ctx.quadraticCurveTo(124, 10, 140, 26); ctx.quadraticCurveTo(122, 22, 104, 40); ctx.closePath();
      fillStroke(ctx, a.hair === '#20162e' ? '#ff4f6d' : shade(a.outfit, 0.25), OUTLINE, 3);
      ctx.beginPath(); ctx.arc(cx, 90, 46, 1.2 * Math.PI, 1.42 * Math.PI);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.stroke();
      break;
    }
    default:
      break;
  }
}

function drawExtras(ctx, a) {
  switch (a.extra) {
    case 'halo':
      ctx.save();
      ctx.shadowColor = a.accent; ctx.shadowBlur = 16;
      ellipse(ctx, 100, 22, 34, 9);
      ctx.lineWidth = 6; ctx.strokeStyle = a.accent; ctx.stroke();
      ctx.restore();
      break;
    case 'horns':
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(100 + s * 30, 46);
        ctx.quadraticCurveTo(100 + s * 58, 30, 100 + s * 56, 4);
        ctx.quadraticCurveTo(100 + s * 46, 30, 100 + s * 18, 40);
        ctx.closePath();
        fillStroke(ctx, vGrad(ctx, 4, 46, '#fff1d6', '#8b6a55'), OUTLINE, 3);
      }
      break;
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(76, 44); ctx.lineTo(72, 18); ctx.lineTo(88, 32); ctx.lineTo(100, 10); ctx.lineTo(112, 32); ctx.lineTo(128, 18); ctx.lineTo(124, 44); ctx.closePath();
      fillStroke(ctx, vGrad(ctx, 10, 44, '#fff2a8', '#e0a020'), OUTLINE, 3);
      ellipse(ctx, 100, 34, 5, 5); fillStroke(ctx, '#ff4f6d', OUTLINE, 2);
      break;
    case 'wizardHat':
      ellipse(ctx, 100, 50, 66, 15); fillStroke(ctx, shade(a.outfit, -0.1));
      ctx.beginPath();
      ctx.moveTo(62, 48); ctx.quadraticCurveTo(84, 0, 136, -8); ctx.quadraticCurveTo(118, 14, 138, 48); ctx.closePath();
      fillStroke(ctx, vGrad(ctx, -8, 50, shade(a.outfit, 0.15), a.outfit2));
      roundRect(ctx, 66, 36, 70, 10, 4); fillStroke(ctx, a.accent, OUTLINE, 3);
      star(ctx, 112, 22, 5, 7, 3); fillStroke(ctx, '#fff6a0', OUTLINE, 2);
      break;
    case 'mask':
      ctx.beginPath();
      ctx.moveTo(56, 110); ctx.quadraticCurveTo(100, 104, 144, 110);
      ctx.quadraticCurveTo(140, 134, 100, 140); ctx.quadraticCurveTo(60, 134, 56, 110); ctx.closePath();
      fillStroke(ctx, vGrad(ctx, 104, 140, shade(a.outfit, 0.1), a.outfit2), OUTLINE, 3);
      break;
    case 'shell':
      ctx.save(); ctx.translate(144, 64); ctx.rotate(0.4);
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.arc(0, 0, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath();
      fillStroke(ctx, '#ffd6e6', OUTLINE, 3);
      ctx.restore();
      break;
    default:
      break;
  }
}

// ---------------- Vũ khí ----------------
function drawSword(ctx, a) {
  ctx.save();
  ctx.translate(142, 180); ctx.rotate(0.55);
  ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-7, -84); ctx.lineTo(0, -100); ctx.lineTo(7, -84); ctx.lineTo(7, -14); ctx.closePath();
  const g = ctx.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#9fb3cc');
  fillStroke(ctx, g, OUTLINE, 3);
  roundRect(ctx, -18, -18, 36, 9, 4); fillStroke(ctx, a.accent, OUTLINE, 3);
  roundRect(ctx, -4, -10, 8, 20, 3); fillStroke(ctx, '#6b3d22', OUTLINE, 3);
  ellipse(ctx, 0, 13, 5, 5); fillStroke(ctx, a.accent, OUTLINE, 2);
  ctx.restore();
}

function drawDagger(ctx, a) {
  ctx.save();
  ctx.translate(142, 182); ctx.rotate(0.9);
  ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(0, -52); ctx.lineTo(5, -10); ctx.closePath();
  fillStroke(ctx, '#dfe7f2', OUTLINE, 3);
  roundRect(ctx, -12, -12, 24, 6, 3); fillStroke(ctx, a.accent, OUTLINE, 3);
  ctx.restore();
}

function drawWand(ctx, a) {
  ctx.beginPath(); ctx.moveTo(140, 190); ctx.lineTo(162, 128);
  ctx.lineWidth = 10; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = '#f7e7c4'; ctx.stroke();
  ctx.save(); ctx.shadowColor = a.accent; ctx.shadowBlur = 18;
  star(ctx, 164, 122, 5, 16, 7); fillStroke(ctx, a.accent, OUTLINE, 3);
  ctx.restore();
}

function drawStaff(ctx, a) {
  ctx.beginPath(); ctx.moveTo(150, 222); ctx.lineTo(150, 62);
  ctx.lineWidth = 12; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = '#8a5a34'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 70); ctx.quadraticCurveTo(170, 50, 150, 34); ctx.quadraticCurveTo(130, 50, 150, 70);
  fillStroke(ctx, '#6b4426', OUTLINE, 3);
  ctx.save(); ctx.shadowColor = a.accent; ctx.shadowBlur = 22;
  ellipse(ctx, 150, 50, 13, 13);
  const g = ctx.createRadialGradient(146, 46, 2, 150, 50, 14); g.addColorStop(0, '#ffffff'); g.addColorStop(1, a.accent);
  fillStroke(ctx, g, OUTLINE, 3);
  ctx.restore();
}

function drawHammer(ctx, a) {
  ctx.save();
  ctx.translate(142, 184); ctx.rotate(0.35);
  roundRect(ctx, -5, -100, 10, 104, 4); fillStroke(ctx, '#5a3a24', OUTLINE, 3);
  roundRect(ctx, -30, -124, 60, 36, 8);
  fillStroke(ctx, vGrad(ctx, -124, -88, '#c9d2de', '#5d6878'), OUTLINE, 4);
  roundRect(ctx, -8, -118, 16, 24, 4); fillStroke(ctx, a.accent, OUTLINE, 2);
  ctx.restore();
}

function drawBow(ctx, a) {
  ctx.beginPath();
  ctx.arc(104, 164, 62, 0.72 * Math.PI, 1.28 * Math.PI);
  ctx.lineWidth = 11; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = a.accent; ctx.stroke();
  const p1 = { x: 104 + Math.cos(0.72 * Math.PI) * 62, y: 164 + Math.sin(0.72 * Math.PI) * 62 };
  const p2 = { x: 104 + Math.cos(1.28 * Math.PI) * 62, y: 164 + Math.sin(1.28 * Math.PI) * 62 };
  ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
  ctx.lineWidth = 2; ctx.strokeStyle = '#f5f0e0'; ctx.stroke();
}

function drawShield(ctx, a) {
  ctx.beginPath();
  ctx.moveTo(34, 146); ctx.quadraticCurveTo(58, 138, 82, 146);
  ctx.lineTo(80, 186); ctx.quadraticCurveTo(70, 210, 58, 218); ctx.quadraticCurveTo(46, 210, 36, 186);
  ctx.closePath();
  fillStroke(ctx, vGrad(ctx, 138, 218, shade(a.accent, 0.3), shade(a.accent, -0.35)));
  star(ctx, 58, 174, 4, 14, 5, 0); fillStroke(ctx, shade(a.outfit, 0.2), OUTLINE, 3);
}

// ---------------- Slime ----------------
function drawSlime(ctx, a) {
  ctx.beginPath();
  ctx.moveTo(34, 214);
  ctx.bezierCurveTo(20, 150, 62, 80, 100, 80);
  ctx.bezierCurveTo(138, 80, 180, 150, 166, 214);
  ctx.quadraticCurveTo(100, 232, 34, 214);
  ctx.closePath();
  const g = ctx.createRadialGradient(84, 120, 10, 100, 160, 100);
  g.addColorStop(0, shade(a.body, 0.45)); g.addColorStop(0.6, a.body); g.addColorStop(1, a.body2);
  fillStroke(ctx, g);
  ellipse(ctx, 74, 116, 14, 8, -0.6); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
  for (const x of [80, 120]) {
    ellipse(ctx, x, 156, 11, 14); fillStroke(ctx, '#ffffff', OUTLINE, 3);
    ellipse(ctx, x + 1, 159, 6, 8); ctx.fillStyle = a.eye; ctx.fill();
    ellipse(ctx, x - 2, 153, 2.8, 2.8); ctx.fillStyle = '#fff'; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(100, 178, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE; ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,150,0.35)';
  ellipse(ctx, 64, 176, 8, 4); ctx.fill(); ellipse(ctx, 136, 176, 8, 4); ctx.fill();
}
