import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, inside, face, headBase, gem, legShape, armShape } from './artKit.js';

/** BLAZE KNIGHT – Warrior: đại kiếm lửa, giáp đỏ đen. */
const C = {
  red: '#c8262b', black: '#2b1d27', steel: '#3d2f3a', gold: '#f2b33d', fire: '#ff7a1f', skin: '#ffd7bd',
  hair1: '#ffd34a', hair2: '#ff6a1a', hair3: '#b3121b', eye: '#ffa21f', cape: '#8a1420'
};

const flame = (ctx, x, y, s) => {
  ctx.beginPath();
  ctx.moveTo(x, y + 12 * s);
  ctx.bezierCurveTo(x - 11 * s, y + 4 * s, x - 6 * s, y - 8 * s, x - 1 * s, y - 16 * s);
  ctx.bezierCurveTo(x + 1 * s, y - 8 * s, x + 4 * s, y - 6 * s, x + 4 * s, y - 12 * s);
  ctx.bezierCurveTo(x + 12 * s, y - 2 * s, x + 10 * s, y + 8 * s, x, y + 12 * s);
  ctx.closePath();
};

export default {
  id: 'blaze_knight',
  fx: { aura: 'ember', color: 0xff7a1f, glow: 0xff5a1a },
  rest: { af: -20, ab: 10, wf: 55, wb: 0 },
  parts: {
    back: {
      w: 150, h: 210, ax: 90, ay: 60,
      draw(ctx) {
        poly(ctx, [[-22, -70], [18, -70], [14, -20], [8, 40], [-4, 30], [-10, 56], [-20, 38], [-32, 58], [-42, 34], [-56, 50], [-52, 8], [-38, -36]]);
        fs(ctx, lin(ctx, 0, -70, -40, 60, [[0, sh(C.cape, 0.1)], [0.6, C.cape], [1, '#2a0508']]));
        inside(ctx, () => poly(ctx, [[-22, -70], [18, -70], [14, -20], [8, 40], [-4, 30], [-10, 56], [-20, 38], [-32, 58], [-42, 34], [-56, 50], [-52, 8], [-38, -36]]), () => {
          ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-60, -70, 30, 140);
          // viền than hồng
          ctx.save(); ctx.shadowColor = C.fire; ctx.shadowBlur = 10;
          poly(ctx, [[8, 40], [-4, 30], [-10, 56], [-20, 38], [-32, 58], [-42, 34], [-56, 50]], false);
          stroke(ctx, C.fire, 4, 0.9);
          ctx.restore();
        });
        poly(ctx, [[8, 40], [-4, 30], [-10, 56], [-20, 38], [-32, 58], [-42, 34], [-56, 50]], false);
        stroke(ctx, '#ffd34a', 1.6, 0.8);
      }
    },
    leg: {
      w: 60, h: 95, ax: 22, ay: 8,
      draw(ctx) {
        legShape(ctx, { pants: C.black, kneePlate: C.red, boot: C.steel, bootMetal: true, bootTrim: C.gold, width: 11.5 });
        poly(ctx, [[-8, 12], [8, 12], [6, 26], [-6, 26]]); fs(ctx, metal(ctx, -8, 12, 8, 26, C.steel), 2.4);
      }
    },
    torso: {
      w: 110, h: 170, ax: 55, ay: 95,
      draw(ctx) {
        // lớp lót
        blob(ctx, [[-24, -66], [26, -66], [28, -40], [22, -6], [-20, -6], [-25, -40]]); fs(ctx, C.black);
        // váy giáp (tassets)
        poly(ctx, [[-25, -8], [-7, -8], [-9, 22], [-24, 17]]); fs(ctx, metal(ctx, -25, -8, -7, 22, C.red));
        poly(ctx, [[-7, -8], [11, -8], [11, 25], [-7, 25]]); fs(ctx, metal(ctx, -7, -8, 11, 25, C.steel));
        poly(ctx, [[11, -8], [27, -8], [26, 17], [13, 22]]); fs(ctx, metal(ctx, 11, -8, 27, 22, C.red));
        poly(ctx, [[-7, 22], [11, 22]], false); stroke(ctx, C.gold, 2.4);
        // ngực giáp
        const chest = () => blob(ctx, [[-23, -70], [25, -70], [30, -46], [22, -24], [1, -17], [-19, -24], [-26, -46]]);
        chest(); fs(ctx, metal(ctx, -24, -70, 24, -18, C.red), 3.6);
        inside(ctx, chest, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-30, -72, 18, 60);
          ctx.beginPath(); ctx.moveTo(1, -70); ctx.lineTo(1, -18); stroke(ctx, 'rgba(0,0,0,0.35)', 2);
        });
        // viền vàng
        ctx.beginPath(); ctx.moveTo(-22, -67); ctx.quadraticCurveTo(1, -60, 24, -67); stroke(ctx, C.gold, 3);
        ctx.beginPath(); ctx.moveTo(-19, -25); ctx.quadraticCurveTo(1, -16, 22, -25); stroke(ctx, C.gold, 3);
        // biểu tượng lửa
        ctx.save(); ctx.shadowColor = C.fire; ctx.shadowBlur = 12;
        flame(ctx, 2, -44, 1.15); fs(ctx, lin(ctx, 0, -62, 0, -30, [[0, '#fff2a0'], [0.4, '#ffb13a'], [1, '#e03a12']]), 2.4);
        ctx.restore();
        // bụng giáp
        rrect(ctx, -18, -21, 38, 7, 3); fs(ctx, metal(ctx, -18, -21, 20, -14, C.steel), 2.4);
        rrect(ctx, -19, -15, 40, 7, 3); fs(ctx, metal(ctx, -19, -15, 21, -8, C.steel), 2.4);
        // thắt lưng
        rrect(ctx, -25, -10, 52, 9, 3); fs(ctx, '#3a2418', 2.8);
        rrect(ctx, -6, -12, 14, 13, 3); fs(ctx, metal(ctx, -6, -12, 8, 1, C.gold), 2.4);
        gem(ctx, 1, -5.5, 3.6, '#ff3a3a');
        // cổ giáp
        rrect(ctx, -13, -79, 28, 13, 5); fs(ctx, metal(ctx, -13, -79, 15, -66, C.steel), 3);
      }
    },
    head: {
      w: 170, h: 210, ax: 85, ay: 160,
      draw(ctx) {
        const cx = 4, cy = -52;
        // tóc sau
        poly(ctx, [[cx - 36, cy + 16], [cx - 64, cy + 6], [cx - 46, cy - 6], [cx - 74, cy - 28], [cx - 44, cy - 30], [cx - 58, cy - 58], [cx - 28, cy - 44]]);
        fs(ctx, lin(ctx, cx - 70, cy - 50, cx - 30, cy + 16, [[0, C.hair1], [0.5, C.hair2], [1, C.hair3]]));
        headBase(ctx, cx, cy, C.skin);
        face(ctx, cx, cy, { iris: C.eye, brows: '#8a1a10', browAngle: 3.5, mouth: 'grin' });
        // vết sẹo nhỏ
        ctx.beginPath(); ctx.moveTo(cx + 30, cy + 20); ctx.lineTo(cx + 36, cy + 12); stroke(ctx, 'rgba(160,60,60,0.6)', 1.8);
        // tóc lửa trước
        const hair = () => poly(ctx, [
          [cx - 40, cy + 6], [cx - 46, cy - 22], [cx - 34, cy - 50], [cx - 22, cy - 84], [cx - 8, cy - 58], [cx + 6, cy - 92],
          [cx + 16, cy - 58], [cx + 36, cy - 82], [cx + 34, cy - 50], [cx + 58, cy - 56], [cx + 44, cy - 30], [cx + 52, cy - 16],
          [cx + 38, cy - 14], [cx + 34, cy - 26], [cx + 26, cy - 8], [cx + 18, cy - 28], [cx + 8, cy - 10], [cx, cy - 30],
          [cx - 12, cy - 12], [cx - 18, cy - 30], [cx - 28, cy - 6]
        ]);
        hair();
        fs(ctx, lin(ctx, 0, cy - 92, 0, cy, [[0, C.hair1], [0.35, C.hair2], [1, C.hair3]]), 3.6);
        inside(ctx, hair, () => {
          ctx.save(); ctx.globalAlpha = 0.55;
          for (const [x, y] of [[cx - 10, cy - 60], [cx + 14, cy - 64], [cx + 34, cy - 54], [cx - 28, cy - 50]]) {
            flame(ctx, x, y, 0.9); ctx.fillStyle = '#ffe680'; ctx.fill();
          }
          ctx.restore();
          ctx.fillStyle = 'rgba(80,0,10,0.25)'; ctx.fillRect(cx - 50, cy - 26, 110, 30);
        });
        // băng trán kim loại
        ctx.beginPath(); ctx.moveTo(cx - 38, cy - 12); ctx.quadraticCurveTo(cx, cy - 26, cx + 42, cy - 14);
        stroke(ctx, INK, 7.5); ctx.beginPath(); ctx.moveTo(cx - 38, cy - 12); ctx.quadraticCurveTo(cx, cy - 26, cx + 42, cy - 14); stroke(ctx, '#4a3a46', 4.5);
        gem(ctx, cx + 4, cy - 19, 4.5, '#ff3a2a');
      }
    },
    arm: {
      w: 70, h: 90, ax: 35, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: C.black, bracer: C.steel, bracerMetal: true, bracerTrim: C.red, glove: '#5a1a1e', pauldron: C.red, pauldronLayer: C.steel, pauldronTrim: C.gold, pauldronSize: 19 });
      }
    },
    weapon: {
      w: 80, h: 200, ax: 40, ay: 170,
      draw(ctx) {
        // chuôi
        rrect(ctx, -4.5, -8, 9, 26, 3); fs(ctx, '#2a1a16', 2.6);
        for (let y = -4; y < 16; y += 5) { ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(4, y + 3); stroke(ctx, '#8a2a1a', 1.6); }
        gem(ctx, 0, 23, 5.5, '#ff4a2a');
        // lưỡi
        const blade = () => poly(ctx, [[-12, -14], [12, -14], [10, -120], [0, -158], [-10, -120]]);
        blade(); fs(ctx, metal(ctx, -12, -14, 12, -150, '#6a6f80'), 3.6);
        inside(ctx, blade, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-14, -160, 13, 150);
        });
        // lõi lửa phát sáng
        ctx.save(); ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = 16;
        poly(ctx, [[-4, -22], [4, -22], [3, -118], [0, -138], [-3, -118]]);
        fs(ctx, lin(ctx, 0, -138, 0, -22, [[0, '#fff6c0'], [0.4, '#ffb22e'], [1, '#ff4a12']]), 0);
        ctx.restore();
        // ngọn lửa mép lưỡi
        ctx.save(); ctx.globalAlpha = 0.9;
        for (const [y, s] of [[-40, 0.7], [-72, 0.85], [-104, 0.7]]) {
          flame(ctx, 14, y, s); fs(ctx, lin(ctx, 0, y - 16, 0, y + 10, [[0, '#ffe680'], [1, '#ff5a12']]), 1.6);
        }
        ctx.restore();
        // chắn tay hình cánh rồng
        poly(ctx, [[-30, -20], [-18, -10], [-6, -16], [0, -10], [6, -16], [18, -10], [30, -20], [24, -6], [0, -2], [-24, -6]]);
        fs(ctx, metal(ctx, -30, -22, 30, -2, C.steel), 3.2);
        ctx.beginPath(); ctx.moveTo(-24, -7); ctx.lineTo(24, -7); stroke(ctx, C.gold, 2.2);
        gem(ctx, 0, -10, 5, '#ff3a2a');
      }
    }
  }
};
