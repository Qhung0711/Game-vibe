import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, inside, face, headBase, gem, starPath, legShape, armShape } from './artKit.js';

/** AEGIS – Paladin: kiếm & khiên vàng, giáp thánh, ánh sáng. */
const C = {
  white: '#f3f1ea', gold: '#f2c14e', gold2: '#b9862a', blue: '#3b6fd8', skin: '#ffe1c9',
  hair1: '#fff4c0', hair2: '#ffd86a', hair3: '#c9932a', eye: '#3aa8ff', light: '#fff3b0'
};

const sun = (ctx, x, y, r) => {
  starPath(ctx, x, y, 12, r, r * 0.62, 0); fs(ctx, metal(ctx, x - r, y - r, x + r, y + r, C.gold), 2);
  ell(ctx, x, y, r * 0.5, r * 0.5); fs(ctx, metal(ctx, x - r, y - r, x + r, y + r, C.white), 2);
};

const wing = (ctx, x, y, s, dir = -1) => {
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const ox = x + dir * i * 7 * s, oy = y + i * 5 * s;
    ctx.moveTo(ox, oy);
    ctx.quadraticCurveTo(ox + dir * 24 * s, oy - 14 * s, ox + dir * 34 * s, oy - 30 * s);
    ctx.quadraticCurveTo(ox + dir * 14 * s, oy - 18 * s, ox, oy - 6 * s);
    ctx.closePath();
    fs(ctx, lin(ctx, ox, oy - 30 * s, ox, oy, [[0, '#ffffff'], [1, '#d9e2f2']]), 2.4);
  }
};

export default {
  id: 'aegis',
  fx: { aura: 'light', color: 0xfff3b0, glow: 0xffd65c },
  rig: { armBackInFront: true, offhandOver: true },
  rest: { af: -12, ab: -44, wf: 42, wb: 44 },
  parts: {
    back: {
      w: 150, h: 210, ax: 90, ay: 60,
      draw(ctx) {
        const cape = () => poly(ctx, [[-24, -70], [20, -70], [14, 0], [8, 54], [-14, 58], [-38, 52], [-48, 10], [-38, -40]]);
        cape(); fs(ctx, lin(ctx, 0, -70, -30, 58, [[0, '#ffffff'], [1, '#c9cfe0']]));
        inside(ctx, cape, () => {
          poly(ctx, [[-38, -40], [-48, 10], [-38, 52], [-28, 52], [-36, 0]]); ctx.fillStyle = C.blue; ctx.fill();
          ctx.beginPath(); ctx.moveTo(8, 50); ctx.lineTo(-14, 54); ctx.lineTo(-38, 48); stroke(ctx, C.gold, 7);
        });
      }
    },
    leg: {
      w: 60, h: 95, ax: 22, ay: 8,
      draw(ctx) {
        legShape(ctx, { pants: '#d9dbe6', kneePlate: C.gold, boot: C.white, bootMetal: true, bootTrim: C.gold, width: 11.5, bootTop: 40 });
        poly(ctx, [[-10, 4], [10, 4], [8, 24], [-8, 24]]); fs(ctx, metal(ctx, -10, 4, 10, 24, C.white), 2.4);
      }
    },
    torso: {
      w: 110, h: 170, ax: 55, ay: 95,
      draw(ctx) {
        // tấm vải tabard xanh phía trước
        const tab = () => poly(ctx, [[-12, -14], [14, -14], [16, 34], [1, 40], [-14, 34]]);
        tab(); fs(ctx, cloth(ctx, -12, -14, 16, 40, C.blue));
        ctx.beginPath(); ctx.moveTo(-14, 33); ctx.lineTo(1, 39); ctx.lineTo(16, 33); stroke(ctx, C.gold, 3);
        starPath(ctx, 1, 14, 4, 9, 3); fs(ctx, C.gold, 1.6);
        // váy giáp hai bên
        poly(ctx, [[-25, -10], [-12, -10], [-13, 18], [-24, 14]]); fs(ctx, metal(ctx, -25, -10, -12, 18, C.white), 2.6);
        poly(ctx, [[14, -10], [27, -10], [26, 14], [15, 18]]); fs(ctx, metal(ctx, 14, -10, 27, 18, C.white), 2.6);
        // giáp ngực thánh
        const chest = () => blob(ctx, [[-23, -70], [25, -70], [30, -44], [22, -22], [1, -15], [-19, -22], [-26, -44]]);
        chest(); fs(ctx, metal(ctx, -24, -70, 24, -16, C.white), 3.6);
        inside(ctx, chest, () => { ctx.fillStyle = 'rgba(80,90,140,0.25)'; ctx.fillRect(-30, -72, 16, 60); });
        ctx.beginPath(); ctx.moveTo(-22, -67); ctx.quadraticCurveTo(1, -59, 24, -67); stroke(ctx, C.gold, 3.4);
        ctx.beginPath(); ctx.moveTo(-19, -24); ctx.quadraticCurveTo(1, -15, 22, -24); stroke(ctx, C.gold, 3.4);
        ctx.save(); ctx.shadowColor = C.light; ctx.shadowBlur = 14; sun(ctx, 2, -44, 13); ctx.restore();
        gem(ctx, 2, -44, 4.5, '#5ab0ff');
        // thắt lưng vàng
        rrect(ctx, -25, -14, 52, 9, 3); fs(ctx, metal(ctx, -25, -14, 27, -5, C.gold), 2.8);
        gem(ctx, 1, -9.5, 3.6, '#5ab0ff');
        rrect(ctx, -12, -79, 28, 12, 5); fs(ctx, metal(ctx, -12, -79, 16, -67, C.gold), 3);
      }
    },
    head: {
      w: 190, h: 220, ax: 100, ay: 165,
      draw(ctx) {
        const cx = 4, cy = -52;
        // tóc sau gáy
        blob(ctx, [[cx - 40, cy - 10], [cx - 46, cy + 20], [cx - 34, cy + 44], [cx - 16, cy + 36], [cx - 24, cy + 10]]);
        fs(ctx, lin(ctx, 0, cy - 10, 0, cy + 44, [[0, C.hair2], [1, C.hair3]]));
        headBase(ctx, cx, cy, C.skin, { ear: false });
        face(ctx, cx, cy, { iris: C.eye, brows: '#b9862a', browAngle: 1, mouth: 'smile' });
        // tóc mái vàng
        poly(ctx, [[cx - 30, cy - 22], [cx + 40, cy - 26], [cx + 42, cy - 6], [cx + 32, cy - 14], [cx + 26, cy - 2], [cx + 16, cy - 16], [cx + 8, cy - 2], [cx - 2, cy - 16], [cx - 10, cy - 2], [cx - 20, cy - 14], [cx - 30, cy]]);
        fs(ctx, lin(ctx, 0, cy - 26, 0, cy, [[0, C.hair1], [1, C.hair2]]), 2.8);
        // mũ giáp có cánh
        wing(ctx, cx - 36, cy - 14, 1.2, -1);
        const helm = () => {
          ctx.beginPath();
          ctx.moveTo(cx - 44, cy + 22);
          ctx.lineTo(cx - 44, cy - 12);
          ctx.bezierCurveTo(cx - 42, cy - 58, cx + 34, cy - 62, cx + 44, cy - 18);
          ctx.lineTo(cx + 40, cy - 18);
          ctx.bezierCurveTo(cx + 26, cy - 30, cx - 10, cy - 34, cx - 30, cy - 18);
          ctx.lineTo(cx - 30, cy + 18);
          ctx.closePath();
        };
        helm(); fs(ctx, metal(ctx, cx - 44, cy - 60, cx + 44, cy + 20, C.white), 3.6);
        ctx.beginPath(); ctx.moveTo(cx - 32, cy - 20); ctx.bezierCurveTo(cx - 10, cy - 36, cx + 26, cy - 32, cx + 42, cy - 18); stroke(ctx, C.gold, 4);
        ctx.beginPath(); ctx.moveTo(cx - 4, cy - 56); ctx.quadraticCurveTo(cx + 6, cy - 44, cx + 4, cy - 32); stroke(ctx, C.gold, 4);
        ctx.save(); ctx.shadowColor = C.light; ctx.shadowBlur = 10; gem(ctx, cx + 6, cy - 34, 5, '#5ab0ff'); ctx.restore();
        wing(ctx, cx - 30, cy - 26, 1, -1);
      }
    },
    arm: {
      w: 70, h: 90, ax: 35, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: '#d9dbe6', bracer: C.gold, bracerMetal: true, bracerTrim: C.white, glove: C.gold2, pauldron: C.gold, pauldronLayer: C.white, pauldronTrim: C.blue, pauldronSize: 20 });
      }
    },
    weapon: {
      w: 70, h: 190, ax: 35, ay: 160,
      draw(ctx) {
        rrect(ctx, -4, -6, 8, 22, 3); fs(ctx, C.blue, 2.4);
        gem(ctx, 0, 20, 5, '#5ab0ff');
        const blade = () => poly(ctx, [[-8, -12], [8, -12], [7, -122], [0, -140], [-7, -122]]);
        blade(); fs(ctx, metal(ctx, -8, -12, 8, -140, '#dfe6f2'), 3.2);
        ctx.save(); ctx.shadowColor = C.light; ctx.shadowBlur = 12;
        poly(ctx, [[-2, -18], [2, -18], [2, -118], [0, -126], [-2, -118]]); fs(ctx, '#ffe9a0', 0);
        ctx.restore();
        // chắn tay hình cánh
        poly(ctx, [[-26, -22], [-12, -10], [0, -14], [12, -10], [26, -22], [20, -6], [0, -2], [-20, -6]]);
        fs(ctx, metal(ctx, -26, -22, 26, -2, C.gold), 3);
        gem(ctx, 0, -8, 4, '#5ab0ff');
      }
    },
    offhand: {
      w: 110, h: 150, ax: 52, ay: 66,
      draw(ctx) {
        // khiên diều vàng
        const shield = () => {
          ctx.beginPath();
          ctx.moveTo(-34, -44);
          ctx.quadraticCurveTo(0, -58, 38, -44);
          ctx.lineTo(36, 6);
          ctx.quadraticCurveTo(30, 50, 2, 72);
          ctx.quadraticCurveTo(-28, 50, -34, 6);
          ctx.closePath();
        };
        shield(); fs(ctx, metal(ctx, -34, -58, 38, 72, C.gold), 4);
        ctx.save(); ctx.translate(2, 4); ctx.scale(0.8, 0.82); shield(); ctx.restore();
        fs(ctx, lin(ctx, -30, -50, 30, 60, [[0, '#ffffff'], [1, '#cfd6e6']]), 2.6);
        ctx.save(); ctx.translate(2, 4); ctx.scale(0.8, 0.82);
        inside(ctx, shield, () => { ctx.fillStyle = C.blue; ctx.fillRect(-8, -60, 20, 140); ctx.fillRect(-40, -12, 84, 18); });
        ctx.restore();
        ctx.save(); ctx.shadowColor = C.light; ctx.shadowBlur = 16; sun(ctx, 3, -2, 17); ctx.restore();
        gem(ctx, 3, -2, 6, '#5ab0ff');
        for (const [x, y] of [[-26, -36], [30, -36], [2, 56]]) { ell(ctx, x, y, 3, 3); fs(ctx, '#fff6d0', 1.6); }
      }
    }
  }
};
