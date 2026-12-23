import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, inside, face, headBase, gem, legShape, armShape } from './artKit.js';

/** SHADOW – Assassin: song đao, áo choàng đen, hiệu ứng bóng tối. */
const C = {
  black: '#1d1828', char: '#2f2842', strap: '#4a3a52', violet: '#b25cff', crimson: '#b3213a', skin: '#f0d2c4',
  hair: '#2b2b52', wrap: '#cbbfa8', steel: '#9aa6bd'
};

export default {
  id: 'shadow',
  fx: { aura: 'smoke', color: 0x6a3dd6, glow: 0xb25cff },
  rest: { af: -22, ab: 24, wf: -16, wb: 10, hr: 3 },
  parts: {
    back: {
      w: 170, h: 220, ax: 110, ay: 70,
      draw(ctx) {
        // khăn quàng đỏ bay
        poly(ctx, [[-6, -78], [-46, -92], [-84, -84], [-62, -76], [-92, -64], [-52, -66], [-10, -66]]);
        fs(ctx, lin(ctx, -10, -80, -90, -70, [[0, C.crimson], [1, '#5a0a18']]));
        // áo choàng rách
        const cloak = () => poly(ctx, [[-22, -72], [18, -72], [12, -20], [6, 30], [-6, 20], [-14, 44], [-24, 26], [-38, 50], [-44, 22], [-60, 36], [-52, -8], [-38, -48]]);
        cloak(); fs(ctx, lin(ctx, 0, -72, -40, 50, [[0, C.char], [1, '#0c0914']]));
        inside(ctx, cloak, () => {
          ctx.save(); ctx.shadowColor = C.violet; ctx.shadowBlur = 10;
          poly(ctx, [[6, 30], [-6, 20], [-14, 44], [-24, 26], [-38, 50], [-44, 22], [-60, 36]], false);
          stroke(ctx, C.violet, 3, 0.8);
          ctx.restore();
        });
      }
    },
    leg: {
      w: 60, h: 95, ax: 22, ay: 8,
      draw(ctx) {
        legShape(ctx, { pants: C.char, boot: C.black, width: 10, bootTop: 50 });
        // băng quấn ống chân
        for (let y = 30; y < 52; y += 5) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(9, y + 3); stroke(ctx, C.wrap, 2.4); }
        rrect(ctx, -11, 12, 22, 5, 2); fs(ctx, C.strap, 1.8);
      }
    },
    torso: {
      w: 110, h: 170, ax: 55, ay: 95,
      draw(ctx) {
        // vạt vải ngang hông
        poly(ctx, [[-20, -10], [22, -10], [20, 22], [10, 12], [2, 26], [-8, 12], [-18, 24]]); fs(ctx, cloth(ctx, -20, -10, 22, 26, C.black));
        // áo giáp nhẹ ôm sát
        const vest = () => blob(ctx, [[-20, -68], [22, -68], [21, -40], [16, -8], [-15, -8], [-20, -40]]);
        vest(); fs(ctx, cloth(ctx, -20, -68, 22, -8, C.char));
        inside(ctx, vest, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-24, -70, 12, 64);
          ctx.save(); ctx.shadowColor = C.violet; ctx.shadowBlur = 6;
          ctx.beginPath(); ctx.moveTo(2, -66); ctx.lineTo(2, -12); stroke(ctx, C.violet, 1.6, 0.9);
          ctx.restore();
        });
        // dây chéo X
        for (const s of [1, -1]) {
          poly(ctx, [[-18 * s, -64], [-12 * s, -66], [18 * s, -14], [12 * s, -12]]);
          fs(ctx, C.strap, 2.2);
        }
        rrect(ctx, -3, -44, 10, 10, 2); fs(ctx, metal(ctx, -3, -44, 7, -34, C.steel), 2);
        // thắt lưng + dao ném
        rrect(ctx, -21, -12, 44, 8, 3); fs(ctx, C.strap, 2.4);
        for (const x of [-14, -8]) { poly(ctx, [[x, -12], [x + 4, -12], [x + 2, -24]]); fs(ctx, metal(ctx, x, -24, x + 4, -12, C.steel), 1.6); }
        rrect(ctx, 8, -11, 6, 6, 1); fs(ctx, C.violet, 1.4);
      }
    },
    head: {
      w: 180, h: 220, ax: 90, ay: 165,
      draw(ctx) {
        const cx = 4, cy = -52;
        // mũ trùm phía sau
        blob(ctx, [[cx - 50, cy + 30], [cx - 56, cy - 20], [cx - 30, cy - 54], [cx + 10, cy - 60], [cx + 44, cy - 40], [cx + 50, cy], [cx + 36, cy + 36]]);
        fs(ctx, lin(ctx, 0, cy - 60, 0, cy + 36, [[0, '#3a3254'], [1, C.black]]));
        headBase(ctx, cx, cy, C.skin, { ear: false });
        face(ctx, cx, cy, { iris: C.violet, sharp: true, glow: '#d08bff', mouth: false });
        // bóng tối phần trán dưới mũ
        ell(ctx, cx + 4, cy - 18, 40, 16); ctx.fillStyle = 'rgba(20,10,40,0.35)'; ctx.fill();
        // tóc mái
        poly(ctx, [[cx - 22, cy - 34], [cx + 38, cy - 34], [cx + 34, cy - 10], [cx + 26, cy - 22], [cx + 20, cy - 6], [cx + 12, cy - 24], [cx + 4, cy - 12], [cx - 4, cy - 26], [cx - 12, cy - 10], [cx - 20, cy - 24]]);
        fs(ctx, lin(ctx, 0, cy - 34, 0, cy - 6, [[0, '#3a3a6a'], [1, '#15142a']]), 2.4);
        // vành mũ trùm
        const rim = () => {
          ctx.beginPath();
          ctx.moveTo(cx - 52, cy + 34);
          ctx.bezierCurveTo(cx - 60, cy - 30, cx - 20, cy - 66, cx + 20, cy - 60);
          ctx.bezierCurveTo(cx + 46, cy - 54, cx + 56, cy - 26, cx + 50, cy - 8);
          ctx.bezierCurveTo(cx + 40, cy - 30, cx + 20, cy - 42, cx, cy - 40);
          ctx.bezierCurveTo(cx - 26, cy - 38, cx - 40, cy - 10, cx - 34, cy + 30);
          ctx.closePath();
        };
        rim(); fs(ctx, lin(ctx, cx - 50, cy - 60, cx + 40, cy, [[0, '#4a4068'], [0.5, C.char], [1, C.black]]));
        // khăn che mặt
        const mask = () => {
          ctx.beginPath();
          ctx.moveTo(cx - 34, cy + 10);
          ctx.quadraticCurveTo(cx + 10, cy + 2, cx + 46, cy + 10);
          ctx.quadraticCurveTo(cx + 40, cy + 40, cx + 12, cy + 46);
          ctx.quadraticCurveTo(cx - 24, cy + 44, cx - 34, cy + 10);
          ctx.closePath();
        };
        mask(); fs(ctx, lin(ctx, 0, cy + 4, 0, cy + 46, [[0, sh(C.crimson, 0.15)], [1, '#5a0a18']]));
        for (const y of [cy + 20, cy + 30]) { ctx.beginPath(); ctx.moveTo(cx - 20, y); ctx.quadraticCurveTo(cx + 10, y + 4, cx + 38, y - 2); stroke(ctx, 'rgba(0,0,0,0.35)', 1.8); }
      }
    },
    arm: {
      w: 70, h: 90, ax: 35, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: C.char, bracer: C.wrap, glove: C.black });
        for (let y = 28; y < 42; y += 4) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(9, y + 2); stroke(ctx, '#8a7f6a', 1.3); }
      }
    },
    weapon: {
      w: 70, h: 110, ax: 25, ay: 22,
      draw(ctx) {
        // dao găm cầm ngược – lưỡi cong hướng xuống
        const blade = () => {
          ctx.beginPath();
          ctx.moveTo(-5, 10);
          ctx.quadraticCurveTo(-4, 40, 14, 70);
          ctx.quadraticCurveTo(10, 44, 7, 10);
          ctx.closePath();
        };
        blade(); fs(ctx, metal(ctx, -5, 10, 14, 70, '#5a5f78'), 3);
        ctx.save(); ctx.shadowColor = C.violet; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(-3, 14); ctx.quadraticCurveTo(-2, 40, 13, 66); stroke(ctx, '#d9a8ff', 1.8);
        ctx.restore();
        rrect(ctx, -9, 4, 18, 6, 2); fs(ctx, metal(ctx, -9, 4, 9, 10, C.steel), 2.2);
        rrect(ctx, -4, -14, 8, 18, 3); fs(ctx, C.strap, 2.2);
        gem(ctx, 0, -16, 3.5, C.violet);
      }
    },
    weaponB: 'same'
  }
};
