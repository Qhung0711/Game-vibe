import { vGrad, ellipse, shade } from './canvasUtils.js';

/** Nền phong cảnh fantasy vẽ bằng code. Kích thước 720 x H. */
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

function mountains(ctx, w, baseY, height, color, seed, peaks = 6) {
  const r = rng(seed);
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  const step = w / peaks;
  for (let i = 0; i <= peaks; i++) {
    const x = i * step;
    ctx.lineTo(x - step / 2, baseY - height * (0.4 + r() * 0.6));
    ctx.lineTo(x, baseY - height * (0.15 + r() * 0.3));
  }
  ctx.lineTo(w, baseY + 2000);
  ctx.lineTo(0, baseY + 2000);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function clouds(ctx, w, y, seed, color = 'rgba(255,255,255,0.55)') {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    const cx = r() * w, cy = y + r() * 120, s = 30 + r() * 40;
    ctx.fillStyle = color;
    ellipse(ctx, cx, cy, s * 1.8, s * 0.6); ctx.fill();
    ellipse(ctx, cx - s * 0.6, cy - s * 0.3, s * 0.8, s * 0.55); ctx.fill();
    ellipse(ctx, cx + s * 0.5, cy - s * 0.4, s, s * 0.7); ctx.fill();
  }
}

function stars(ctx, w, h, seed, count = 60) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`;
    ellipse(ctx, r() * w, r() * h, 1 + r() * 1.8, 1 + r() * 1.8); ctx.fill();
  }
}

function castle(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, baseY - 120 * s, 140 * s, 120 * s);
  const towers = [[-20, 190, 40], [60, 240, 34], [130, 200, 40]];
  for (const [tx, th, tw] of towers) {
    ctx.fillRect(x + tx * s, baseY - th * s, tw * s, th * s);
    ctx.beginPath();
    ctx.moveTo(x + (tx - 6) * s, baseY - th * s);
    ctx.lineTo(x + (tx + tw / 2) * s, baseY - (th + 60) * s);
    ctx.lineTo(x + (tx + tw + 6) * s, baseY - th * s);
    ctx.closePath(); ctx.fill();
  }
}

export function paintHomeBackground(ctx, w, h) {
  ctx.fillStyle = vGrad(ctx, 0, h, '#2a1f5c', '#f6b27a');
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, '#22184f'); g.addColorStop(0.45, '#6a3f8f'); g.addColorStop(0.8, '#e88a7a'); g.addColorStop(1, '#ffd29a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h * 0.3, 7, 70);
  // mặt trời lặn
  const sun = ctx.createRadialGradient(520, h * 0.42, 10, 520, h * 0.42, 180);
  sun.addColorStop(0, 'rgba(255,240,190,0.95)'); sun.addColorStop(0.3, 'rgba(255,200,120,0.5)'); sun.addColorStop(1, 'rgba(255,170,120,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, w, h);
  clouds(ctx, w, h * 0.18, 3, 'rgba(255,220,240,0.35)');
  mountains(ctx, w, h * 0.5, 220, '#5a3f86', 11, 5);
  castle(ctx, 420, h * 0.5, 0.8, '#3f2b66');
  mountains(ctx, w, h * 0.58, 160, '#3e2c6a', 23, 7);
  // đồng cỏ
  const grass = ctx.createLinearGradient(0, h * 0.56, 0, h);
  grass.addColorStop(0, '#3f7a4a'); grass.addColorStop(0.4, '#2c5a3a'); grass.addColorStop(1, '#152a22');
  ctx.fillStyle = grass;
  ctx.beginPath(); ctx.moveTo(0, h * 0.6); ctx.quadraticCurveTo(w / 2, h * 0.54, w, h * 0.6); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  clouds(ctx, w, h * 0.32, 9, 'rgba(255,235,220,0.25)');
}

export function paintBattleBackground(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0f2a3a'); g.addColorStop(0.5, '#1f4a3f'); g.addColorStop(1, '#0d1f1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h * 0.25, 5, 40);
  mountains(ctx, w, h * 0.3, 140, '#16394a', 31, 6);
  // rừng thông
  const r = rng(77);
  for (let layer = 0; layer < 2; layer++) {
    const baseY = h * (0.36 + layer * 0.05);
    ctx.fillStyle = layer ? '#123326' : '#1a4433';
    for (let i = 0; i < 14; i++) {
      const x = (i / 13) * w + (r() - 0.5) * 40, th = 90 + r() * 70;
      ctx.beginPath(); ctx.moveTo(x - 34, baseY); ctx.lineTo(x, baseY - th); ctx.lineTo(x + 34, baseY); ctx.closePath(); ctx.fill();
    }
  }
  const ground = ctx.createLinearGradient(0, h * 0.4, 0, h);
  ground.addColorStop(0, '#3a6a3a'); ground.addColorStop(0.5, '#2e5230'); ground.addColorStop(1, '#16281a');
  ctx.fillStyle = ground; ctx.fillRect(0, h * 0.4, w, h);
  // vòng đấu trường
  ctx.strokeStyle = 'rgba(255,230,160,0.18)'; ctx.lineWidth = 6;
  ellipse(ctx, w / 2, h * 0.62, w * 0.44, h * 0.2); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ellipse(ctx, w / 2, h * 0.62, w * 0.44, h * 0.2); ctx.fill();
}

export function paintDungeonBackground(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#120c24'); g.addColorStop(0.6, '#24183f'); g.addColorStop(1, '#0b0716');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const r = rng(13);
  // nhũ đá
  ctx.fillStyle = '#1b1233';
  for (let i = 0; i < 16; i++) {
    const x = r() * w, l = 60 + r() * 160, wd = 20 + r() * 30;
    ctx.beginPath(); ctx.moveTo(x - wd, 0); ctx.lineTo(x, l); ctx.lineTo(x + wd, 0); ctx.closePath(); ctx.fill();
  }
  // tinh thể phát sáng
  for (let i = 0; i < 14; i++) {
    const x = r() * w, y = h * 0.2 + r() * h * 0.75, s = 8 + r() * 16;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, s * 4);
    glow.addColorStop(0, 'rgba(160,110,255,0.45)'); glow.addColorStop(1, 'rgba(160,110,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - s * 4, y - s * 4, s * 8, s * 8);
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.6); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x, y + s * 0.6); ctx.lineTo(x - s * 0.6, y); ctx.closePath();
    ctx.fillStyle = shade('#a070ff', r() * 0.4); ctx.fill();
  }
}

export function paintMenuBackground(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1d1640'); g.addColorStop(0.5, '#2b1f57'); g.addColorStop(1, '#120d26');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, 19, 50);
  // hoa văn ánh sáng
  for (let i = 0; i < 4; i++) {
    const cx = (i % 2 ? 0.8 : 0.2) * w, cy = (0.2 + i * 0.22) * h;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, 'rgba(140,100,255,0.18)'); glow.addColorStop(1, 'rgba(140,100,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  }
}

export function paintShopBackground(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3a1f2a'); g.addColorStop(0.5, '#5a2f2a'); g.addColorStop(1, '#1f1014');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // kệ gỗ
  for (let i = 0; i < 6; i++) {
    const y = h * (0.15 + i * 0.16);
    ctx.fillStyle = 'rgba(120,70,40,0.35)'; ctx.fillRect(0, y, w, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, y + 16, w, 6);
  }
  const lamp = ctx.createRadialGradient(w / 2, 0, 10, w / 2, 0, h * 0.6);
  lamp.addColorStop(0, 'rgba(255,200,120,0.35)'); lamp.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);
}
