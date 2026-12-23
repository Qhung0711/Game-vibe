import { OUTLINE, shade, roundRect, fillStroke, vGrad, ellipse, star } from './canvasUtils.js';

/** Biểu tượng UI vẽ bằng Canvas2D trên khung 64x64. */
export const ICON_SIZE = 64;

export const ICON_PAINTERS = {
  icon_gold(ctx) {
    ellipse(ctx, 32, 34, 24, 24); fillStroke(ctx, vGrad(ctx, 10, 58, '#ffe27a', '#d48a14'));
    ellipse(ctx, 32, 34, 16, 16); fillStroke(ctx, vGrad(ctx, 18, 50, '#ffc93d', '#ffeaa0'), '#a8650c', 3);
    star(ctx, 32, 34, 5, 9, 4); ctx.fillStyle = '#fff3b8'; ctx.fill();
  },
  icon_diamond(ctx) {
    ctx.beginPath(); ctx.moveTo(14, 24); ctx.lineTo(24, 12); ctx.lineTo(40, 12); ctx.lineTo(50, 24); ctx.lineTo(32, 54); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 12, 54, '#a8f0ff', '#2a8cff'));
    ctx.beginPath(); ctx.moveTo(14, 24); ctx.lineTo(50, 24); ctx.moveTo(24, 12); ctx.lineTo(28, 24); ctx.lineTo(32, 54); ctx.moveTo(40, 12); ctx.lineTo(36, 24); ctx.lineTo(32, 54);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  },
  icon_scroll(ctx) {
    roundRect(ctx, 14, 14, 36, 36, 4); fillStroke(ctx, vGrad(ctx, 14, 50, '#fff3d2', '#e3c48a'));
    ellipse(ctx, 14, 32, 6, 20); fillStroke(ctx, '#c08a3e', OUTLINE, 3);
    ellipse(ctx, 50, 32, 6, 20); fillStroke(ctx, '#c08a3e', OUTLINE, 3);
    star(ctx, 32, 32, 6, 10, 4); fillStroke(ctx, '#c77dff', OUTLINE, 2);
  },
  icon_potion(ctx) {
    roundRect(ctx, 26, 8, 12, 12, 3); fillStroke(ctx, '#b07a4a', OUTLINE, 3);
    ctx.beginPath(); ctx.moveTo(24, 18); ctx.lineTo(40, 18); ctx.lineTo(40, 26);
    ctx.bezierCurveTo(56, 32, 56, 58, 32, 58); ctx.bezierCurveTo(8, 58, 8, 32, 24, 26); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 18, 58, '#d6ffd0', '#2fbf5a'));
    ellipse(ctx, 24, 40, 4, 7, 0.3); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  },
  icon_home(ctx) {
    ctx.beginPath(); ctx.moveTo(8, 32); ctx.lineTo(32, 10); ctx.lineTo(56, 32); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 10, 32, '#ff8a5c', '#c2412a'));
    roundRect(ctx, 14, 30, 36, 26, 3); fillStroke(ctx, vGrad(ctx, 30, 56, '#ffeec8', '#d9b27a'));
    roundRect(ctx, 27, 38, 10, 18, 3); fillStroke(ctx, '#7a4a2a', OUTLINE, 3);
  },
  icon_heroes(ctx) {
    ctx.beginPath(); ctx.arc(32, 34, 22, Math.PI, 0); ctx.lineTo(54, 50); ctx.lineTo(42, 50); ctx.lineTo(42, 38); ctx.lineTo(22, 38); ctx.lineTo(22, 50); ctx.lineTo(10, 50); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 12, 50, '#e8f0ff', '#7d8eb0'));
    roundRect(ctx, 28, 6, 8, 16, 3); fillStroke(ctx, '#ff5a5a', OUTLINE, 3);
    roundRect(ctx, 20, 40, 24, 6, 2); ctx.fillStyle = '#1b2135'; ctx.fill();
  },
  icon_battle(ctx) {
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(32, 34); ctx.rotate(s * 0.78);
      ctx.beginPath(); ctx.moveTo(-4, 10); ctx.lineTo(-4, -22); ctx.lineTo(0, -28); ctx.lineTo(4, -22); ctx.lineTo(4, 10); ctx.closePath();
      fillStroke(ctx, vGrad(ctx, -28, 10, '#ffffff', '#9fb3cc'), OUTLINE, 3);
      roundRect(ctx, -11, 8, 22, 6, 3); fillStroke(ctx, '#f4c95d', OUTLINE, 3);
      roundRect(ctx, -3, 13, 6, 12, 2); fillStroke(ctx, '#6b3d22', OUTLINE, 2);
      ctx.restore();
    }
  },
  icon_dungeon(ctx) {
    roundRect(ctx, 8, 14, 48, 44, 6); fillStroke(ctx, vGrad(ctx, 14, 58, '#9aa3b8', '#4a5068'));
    ctx.beginPath(); ctx.moveTo(20, 58); ctx.lineTo(20, 36); ctx.arc(32, 36, 12, Math.PI, 0); ctx.lineTo(44, 58); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 24, 58, '#2a1a4a', '#7a3dff'), OUTLINE, 3);
    for (const x of [12, 24, 36, 48]) { roundRect(ctx, x - 2, 8, 8, 8, 2); fillStroke(ctx, '#7d859c', OUTLINE, 2); }
  },
  icon_shop(ctx) {
    ctx.beginPath(); ctx.moveTo(10, 24); ctx.lineTo(54, 24); ctx.lineTo(50, 56); ctx.lineTo(14, 56); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 24, 56, '#ffb55c', '#d2661e'));
    ctx.beginPath(); ctx.arc(32, 24, 12, Math.PI, 0); ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffe1a6'; ctx.stroke();
    ellipse(ctx, 32, 40, 8, 8); fillStroke(ctx, '#ffe27a', OUTLINE, 3);
  },
  icon_star(ctx) {
    star(ctx, 32, 34, 5, 26, 12); fillStroke(ctx, vGrad(ctx, 8, 60, '#fff3a0', '#f0a020'));
  },
  icon_star_empty(ctx) {
    star(ctx, 32, 34, 5, 26, 12); fillStroke(ctx, '#3a3352', '#1a1428');
  },
  icon_lock(ctx) {
    ctx.beginPath(); ctx.arc(32, 28, 12, Math.PI, 0); ctx.lineWidth = 9; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#c9d2de'; ctx.stroke();
    roundRect(ctx, 14, 28, 36, 28, 6); fillStroke(ctx, vGrad(ctx, 28, 56, '#ffd66b', '#c98a1a'));
    ellipse(ctx, 32, 40, 4, 4); ctx.fillStyle = OUTLINE; ctx.fill();
  },
  icon_gear(ctx) {
    star(ctx, 32, 32, 8, 26, 19, 0); fillStroke(ctx, vGrad(ctx, 6, 58, '#e3e8f2', '#7d879c'));
    ellipse(ctx, 32, 32, 8, 8); fillStroke(ctx, '#2a2340', OUTLINE, 3);
  },
  icon_upgrade(ctx) {
    ctx.beginPath(); ctx.moveTo(32, 6); ctx.lineTo(56, 32); ctx.lineTo(42, 32); ctx.lineTo(42, 58); ctx.lineTo(22, 58); ctx.lineTo(22, 32); ctx.lineTo(8, 32); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 6, 58, '#b8ff9a', '#27a84a'));
  },
  icon_altar(ctx) {
    roundRect(ctx, 10, 42, 44, 14, 4); fillStroke(ctx, vGrad(ctx, 42, 56, '#b8a0ff', '#5a3dbf'));
    roundRect(ctx, 18, 30, 28, 14, 4); fillStroke(ctx, vGrad(ctx, 30, 44, '#d8c8ff', '#7a5ae0'));
    ctx.save(); ctx.shadowColor = '#c77dff'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(32, 4); ctx.lineTo(42, 18); ctx.lineTo(32, 30); ctx.lineTo(22, 18); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 4, 30, '#ffffff', '#c77dff'), OUTLINE, 3);
    ctx.restore();
  },
  icon_power(ctx) {
    ctx.beginPath(); ctx.moveTo(36, 4); ctx.lineTo(14, 36); ctx.lineTo(30, 36); ctx.lineTo(26, 60); ctx.lineTo(50, 26); ctx.lineTo(34, 26); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 4, 60, '#fff1a0', '#ff8a1e'));
  },
  icon_sword(ctx) {
    ctx.save(); ctx.translate(32, 34); ctx.rotate(0.78);
    ctx.beginPath(); ctx.moveTo(-5, 8); ctx.lineTo(-5, -24); ctx.lineTo(0, -30); ctx.lineTo(5, -24); ctx.lineTo(5, 8); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, -30, 8, '#f3e2c4', '#a8773e'), OUTLINE, 3);
    roundRect(ctx, -12, 6, 24, 7, 3); fillStroke(ctx, '#8a5a2b', OUTLINE, 3);
    roundRect(ctx, -3, 12, 6, 14, 2); fillStroke(ctx, '#5a3a1a', OUTLINE, 2);
    ctx.restore();
  },
  icon_armor(ctx) {
    ctx.beginPath(); ctx.moveTo(18, 10); ctx.lineTo(26, 14); ctx.lineTo(38, 14); ctx.lineTo(46, 10); ctx.lineTo(56, 22); ctx.lineTo(48, 30); ctx.lineTo(48, 56); ctx.lineTo(16, 56); ctx.lineTo(16, 30); ctx.lineTo(8, 22); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 10, 56, '#d9a56a', '#8a5a2b'));
    ctx.beginPath(); ctx.moveTo(32, 16); ctx.lineTo(32, 54); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3; ctx.stroke();
  },
  icon_ring(ctx) {
    ellipse(ctx, 32, 38, 18, 18); ctx.lineWidth = 11; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#ffd34d'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 14); ctx.lineTo(40, 14); ctx.lineTo(32, 26); ctx.closePath(); fillStroke(ctx, '#c77dff', OUTLINE, 3);
  },
  icon_gold_bag(ctx) {
    ctx.beginPath(); ctx.moveTo(24, 16); ctx.lineTo(40, 16); ctx.bezierCurveTo(60, 28, 62, 58, 32, 58); ctx.bezierCurveTo(2, 58, 4, 28, 24, 16); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 16, 58, '#e2b070', '#9a6232'));
    roundRect(ctx, 22, 10, 20, 9, 4); fillStroke(ctx, '#c9863f', OUTLINE, 3);
    ellipse(ctx, 32, 40, 9, 9); fillStroke(ctx, '#ffd84d', OUTLINE, 3);
  },
  icon_chest(ctx) {
    roundRect(ctx, 8, 28, 48, 28, 4); fillStroke(ctx, vGrad(ctx, 28, 56, '#c9803a', '#7a4214'));
    ctx.beginPath(); ctx.moveTo(8, 30); ctx.quadraticCurveTo(32, 4, 56, 30); ctx.closePath();
    fillStroke(ctx, vGrad(ctx, 10, 30, '#e09a4a', '#9a5a20'));
    roundRect(ctx, 26, 26, 12, 14, 3); fillStroke(ctx, '#ffd84d', OUTLINE, 3);
    ctx.beginPath(); ctx.moveTo(8, 30); ctx.lineTo(56, 30); ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 3; ctx.stroke();
  },
  icon_gift(ctx) {
    roundRect(ctx, 10, 26, 44, 30, 4); fillStroke(ctx, vGrad(ctx, 26, 56, '#ff7aa8', '#c22a64'));
    roundRect(ctx, 6, 18, 52, 12, 4); fillStroke(ctx, '#ff9ac0');
    roundRect(ctx, 28, 18, 8, 38, 2); fillStroke(ctx, '#ffd84d', OUTLINE, 3);
    ellipse(ctx, 24, 14, 9, 6, -0.4); fillStroke(ctx, '#ffd84d', OUTLINE, 3);
    ellipse(ctx, 40, 14, 9, 6, 0.4); fillStroke(ctx, '#ffd84d', OUTLINE, 3);
  },
  icon_tower(ctx) {
    roundRect(ctx, 18, 18, 28, 40, 3); fillStroke(ctx, vGrad(ctx, 18, 58, '#b9a0ff', '#5a3dbf'));
    ctx.beginPath(); ctx.moveTo(14, 20); ctx.lineTo(32, 2); ctx.lineTo(50, 20); ctx.closePath(); fillStroke(ctx, '#ff6b8a');
    roundRect(ctx, 27, 42, 10, 16, 3); fillStroke(ctx, '#2a1a4a', OUTLINE, 3);
    ellipse(ctx, 32, 30, 4, 5); fillStroke(ctx, '#ffe27a', OUTLINE, 2);
  },
  icon_exp(ctx) {
    ellipse(ctx, 32, 32, 24, 24); fillStroke(ctx, vGrad(ctx, 8, 56, '#9ad0ff', '#2a5ad6'));
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('XP', 32, 33);
  },
  icon_speed(ctx) {
    for (const x of [8, 28]) {
      ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x + 24, 32); ctx.lineTo(x, 50); ctx.closePath();
      fillStroke(ctx, vGrad(ctx, 14, 50, '#ffffff', '#9ad0ff'), OUTLINE, 3);
    }
  },
  icon_close(ctx) {
    ellipse(ctx, 32, 32, 24, 24); fillStroke(ctx, vGrad(ctx, 8, 56, '#ff8a8a', '#c22a3a'));
    ctx.beginPath(); ctx.moveTo(22, 22); ctx.lineTo(42, 42); ctx.moveTo(42, 22); ctx.lineTo(22, 42);
    ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.stroke();
  },
  icon_auto(ctx) {
    ellipse(ctx, 32, 32, 22, 22); ctx.lineWidth = 9; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#7ad0ff'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46, 8); ctx.lineTo(56, 22); ctx.lineTo(40, 24); ctx.closePath(); fillStroke(ctx, '#7ad0ff', OUTLINE, 3);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', 32, 33);
  }
};

/** Chấm nguyên tố tròn. */
export function paintElementOrb(ctx, color) {
  ellipse(ctx, 32, 32, 24, 24);
  const g = ctx.createRadialGradient(26, 24, 3, 32, 32, 26);
  g.addColorStop(0, shade(color, 0.6)); g.addColorStop(1, shade(color, -0.25));
  fillStroke(ctx, g);
}
