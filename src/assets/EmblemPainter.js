import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, gem, starPath } from '../heroes/art/artKit.js';

/**
 * Biểu tượng 96x96: hệ phái (class_*), kỹ năng (skill_*), trang bị (equip_*).
 * Cùng phong cách viền đậm + đổ bóng kim loại như nhân vật.
 */
const S = 96;

const sword = (ctx, len, w, base, glow) => {
  poly(ctx, [[-w, 0], [w, 0], [w * 0.8, -len * 0.82], [0, -len], [-w * 0.8, -len * 0.82]]);
  fs(ctx, metal(ctx, -w, 0, w, -len, base), 2.6);
  if (glow) { poly(ctx, [[-1.5, -4], [1.5, -4], [1, -len * 0.8], [0, -len * 0.9], [-1, -len * 0.8]]); fs(ctx, glow, 0); }
};

const CLASS = {
  warrior(ctx) {
    ctx.translate(48, 80); ctx.rotate(0.6);
    sword(ctx, 62, 8, '#9aa3b8', '#ff8a2a');
    rrect(ctx, -16, -2, 32, 7, 3); fs(ctx, metal(ctx, -16, -2, 16, 5, '#f2b33d'), 2.4);
    rrect(ctx, -3.5, 4, 7, 14, 2); fs(ctx, '#4a2a1a', 2);
  },
  mage(ctx) {
    ctx.translate(48, 48); ctx.rotate(0.5);
    rrect(ctx, -3.5, -20, 7, 58, 3); fs(ctx, '#6a3f86', 2.4);
    ctx.save(); ctx.shadowColor = '#c38bff'; ctx.shadowBlur = 12;
    ell(ctx, 0, -28, 12, 12); fs(ctx, rad(ctx, -3, -32, 1, 13, [[0, '#ffffff'], [0.5, '#c9a0ff'], [1, '#6a2ad6']]), 2.6);
    ctx.restore();
  },
  archer(ctx) {
    ctx.translate(48, 48); ctx.rotate(0.78);
    ctx.beginPath(); ctx.arc(-10, 0, 34, -1.2, 1.2); stroke(ctx, INK, 9); ctx.beginPath(); ctx.arc(-10, 0, 34, -1.2, 1.2); stroke(ctx, '#5fd16a', 5);
    ctx.beginPath(); ctx.moveTo(2, -31); ctx.lineTo(2, 31); stroke(ctx, '#eaffd8', 1.8);
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(30, 0); stroke(ctx, INK, 5); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(30, 0); stroke(ctx, '#e8d8b0', 2.4);
    poly(ctx, [[38, 0], [26, -7], [29, 0], [26, 7]]); fs(ctx, '#dfe6f2', 2);
  },
  assassin(ctx) {
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(48, 52); ctx.rotate(s * 0.7);
      ctx.beginPath(); ctx.moveTo(-4, 8); ctx.quadraticCurveTo(-6, -20, 8, -40); ctx.quadraticCurveTo(4, -18, 4, 8); ctx.closePath();
      fs(ctx, metal(ctx, -6, -40, 8, 8, '#7a7f98'), 2.4);
      rrect(ctx, -8, 6, 16, 5, 2); fs(ctx, '#b25cff', 2);
      rrect(ctx, -3, 10, 6, 12, 2); fs(ctx, '#2f2842', 2);
      ctx.restore();
    }
  },
  paladin(ctx) {
    ctx.translate(48, 50);
    ctx.beginPath(); ctx.moveTo(-26, -30); ctx.quadraticCurveTo(0, -40, 26, -30); ctx.lineTo(24, 4); ctx.quadraticCurveTo(18, 30, 0, 42); ctx.quadraticCurveTo(-18, 30, -24, 4); ctx.closePath();
    fs(ctx, metal(ctx, -26, -40, 26, 42, '#f2c14e'), 3);
    starPath(ctx, 0, 0, 12, 14, 8, 0); fs(ctx, '#fff6d0', 1.8);
    gem(ctx, 0, 0, 5, '#5ab0ff', false);
  },
  necromancer(ctx) {
    ctx.translate(48, 50); ctx.rotate(0.3);
    rrect(ctx, -3, -34, 6, 72, 3); fs(ctx, '#3a2a48', 2.2);
    ctx.beginPath(); ctx.moveTo(-2, -36); ctx.bezierCurveTo(20, -48, 46, -40, 50, -16); ctx.bezierCurveTo(38, -32, 18, -32, 2, -26); ctx.closePath();
    fs(ctx, metal(ctx, 0, -48, 50, -16, '#5a6078'), 2.6);
    ctx.save(); ctx.shadowColor = '#6dffd8'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(4, -28); ctx.bezierCurveTo(22, -34, 40, -30, 48, -18); stroke(ctx, '#6dffd8', 2.2); ctx.restore();
  }
};

const iconBg = (ctx, c1, c2) => {
  rrect(ctx, 4, 4, 88, 88, 18);
  ctx.fillStyle = rad(ctx, 48, 40, 4, 70, [[0, c1], [1, c2]]); ctx.fill();
};

const SKILL = {
  blaze_knight(ctx) {
    iconBg(ctx, '#ffb347', '#5a0a0a');
    ctx.save(); ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(14, 70); ctx.quadraticCurveTo(46, 6, 84, 18); ctx.quadraticCurveTo(52, 22, 26, 76); ctx.closePath();
    fs(ctx, lin(ctx, 14, 70, 84, 18, [[0, '#ff4a12'], [0.6, '#ffd34a'], [1, '#ffffff']]), 2.4);
    ctx.restore();
    for (const [x, y] of [[30, 30], [66, 58], [48, 76]]) { starPath(ctx, x, y, 4, 6, 2); ctx.fillStyle = '#ffe680'; ctx.fill(); }
  },
  luna_witch(ctx) {
    iconBg(ctx, '#9b6bff', '#1a0a3a');
    ctx.save(); ctx.shadowColor = '#7ff3ff'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(52, 40, 22, 0.6, Math.PI * 2 - 0.6); ctx.arc(60, 36, 18, Math.PI * 2 - 1, 1, true); ctx.closePath();
    fs(ctx, lin(ctx, 30, 18, 70, 62, [[0, '#fffbe0'], [1, '#f5cf6a']]), 2.4);
    ctx.restore();
    for (const [x, y, l] of [[22, 58, 18], [40, 72, 14], [74, 70, 16]]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.6, y - l); stroke(ctx, 'rgba(200,240,255,0.8)', 3);
      starPath(ctx, x, y, 4, 7, 2.4); ctx.fillStyle = '#ffffff'; ctx.fill();
    }
  },
  sylvan(ctx) {
    iconBg(ctx, '#9dff7a', '#0f3a1a');
    ctx.save(); ctx.translate(48, 48); ctx.rotate(-0.78);
    ctx.shadowColor = '#b8ff9a'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(28, 0); stroke(ctx, '#eaffd8', 5);
    poly(ctx, [[40, 0], [24, -10], [28, 0], [24, 10]]); fs(ctx, '#ffffff', 2);
    for (const x of [-34, -28]) { poly(ctx, [[x, 0], [x - 8, -9], [x - 2, 0], [x - 8, 9]]); fs(ctx, '#5cff8a', 1.6); }
    ctx.restore();
  },
  shadow(ctx) {
    iconBg(ctx, '#6a3dd6', '#0a0614');
    ctx.save(); ctx.shadowColor = '#c05cff'; ctx.shadowBlur = 12;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(48 - s * 30, 18); ctx.quadraticCurveTo(48, 48, 48 + s * 30, 78); stroke(ctx, '#e0b0ff', 5); }
    ctx.restore();
    ell(ctx, 48, 48, 14, 8); fs(ctx, '#1a0f22', 2);
    ell(ctx, 48, 48, 4, 7); ctx.fillStyle = '#ff3d5a'; ctx.fill();
  },
  aegis(ctx) {
    iconBg(ctx, '#fff1b0', '#8a5a0a');
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(48, 48); ctx.rotate((i / 12) * Math.PI * 2); poly(ctx, [[-3, -14], [3, -14], [0, -44]]); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); ctx.restore(); }
    ctx.translate(48, 50); ctx.scale(0.75, 0.75);
    ctx.beginPath(); ctx.moveTo(-26, -30); ctx.quadraticCurveTo(0, -40, 26, -30); ctx.lineTo(24, 4); ctx.quadraticCurveTo(18, 30, 0, 42); ctx.quadraticCurveTo(-18, 30, -24, 4); ctx.closePath();
    fs(ctx, metal(ctx, -26, -40, 26, 42, '#f2c14e'), 3.4);
    gem(ctx, 0, 0, 8, '#5ab0ff', false);
  },
  mortis(ctx) {
    iconBg(ctx, '#3a8a7a', '#120818');
    ctx.save(); ctx.shadowColor = '#6dffd8'; ctx.shadowBlur = 14;
    blob(ctx, [[30, 50], [30, 30], [48, 18], [66, 30], [66, 50], [58, 64], [38, 64]]);
    fs(ctx, lin(ctx, 0, 18, 0, 64, [[0, '#ffffff'], [1, '#bfe8dc']]), 2.6);
    ctx.restore();
    ell(ctx, 40, 44, 6, 7); ctx.fillStyle = '#0a2a2a'; ctx.fill(); ell(ctx, 56, 44, 6, 7); ctx.fill();
    ell(ctx, 40, 45, 2, 2); ctx.fillStyle = '#6dffd8'; ctx.fill(); ell(ctx, 56, 45, 2, 2); ctx.fill();
    for (const x of [42, 48, 54]) { rrect(ctx, x - 2, 60, 4, 8, 1); fs(ctx, '#ffffff', 1.4); }
    for (const [x, y] of [[18, 26], [78, 30], [74, 74]]) { ell(ctx, x, y, 5, 7); ctx.fillStyle = 'rgba(109,255,216,0.7)'; ctx.fill(); }
  }
};

const EQUIP = {
  wooden_sword(ctx) {
    ctx.translate(48, 78); ctx.rotate(0.72);
    poly(ctx, [[-7, 0], [7, 0], [6, -52], [0, -64], [-6, -52]]);
    fs(ctx, lin(ctx, -7, 0, 7, -64, [[0, '#f0d29a'], [0.5, '#c8954e'], [1, '#7a4f22']]), 2.6);
    for (const y of [-14, -30, -46]) { ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(3, y - 4); stroke(ctx, 'rgba(90,50,20,0.6)', 1.4); }
    rrect(ctx, -15, -2, 30, 7, 3); fs(ctx, '#6b4426', 2.2);
    rrect(ctx, -3.5, 4, 7, 14, 2); fs(ctx, '#3a2412', 2);
    ell(ctx, 0, 20, 4.5, 4.5); fs(ctx, '#8a5a32', 1.8);
  },
  leather_armor(ctx) {
    ctx.translate(48, 50);
    poly(ctx, [[-26, -30], [-14, -36], [-6, -28], [6, -28], [14, -36], [26, -30], [32, -14], [22, -8], [22, 32], [-22, 32], [-22, -8], [-32, -14]]);
    fs(ctx, cloth(ctx, -32, -36, 32, 32, '#a8703e'), 3);
    poly(ctx, [[-6, -28], [6, -28], [0, -12]]); fs(ctx, '#5a3a1e', 2);
    for (let y = -4; y < 30; y += 8) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); stroke(ctx, 'rgba(70,40,20,0.5)', 1.6); }
    rrect(ctx, -22, 12, 44, 7, 2); fs(ctx, '#5a3a1e', 2);
    rrect(ctx, -5, 11, 10, 9, 2); fs(ctx, metal(ctx, -5, 11, 5, 20, '#d9b24a'), 1.6);
  },
  apprentice_ring(ctx) {
    ctx.translate(48, 56);
    ell(ctx, 0, 0, 24, 22); stroke(ctx, INK, 13);
    ell(ctx, 0, 0, 24, 22); stroke(ctx, '#d9a62a', 8);
    ell(ctx, -6, -6, 20, 18); stroke(ctx, 'rgba(255,240,180,0.7)', 2);
    ctx.save(); ctx.shadowColor = '#c77dff'; ctx.shadowBlur = 14; gem(ctx, 0, -24, 11, '#b46bff', false); ctx.restore();
  }
};

function makeAll(scene, prefix, table) {
  for (const [id, paint] of Object.entries(table)) {
    const key = `${prefix}_${id}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, S, S);
    const ctx = t.getContext();
    ctx.save(); paint(ctx); ctx.restore();
    t.refresh();
  }
}

export function generateEmblems(scene) {
  makeAll(scene, 'class', CLASS);
  makeAll(scene, 'skill', SKILL);
  makeAll(scene, 'equip', EQUIP);
}
