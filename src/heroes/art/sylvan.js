import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, inside, face, headBase, gem, legShape, armShape } from './artKit.js';

/** SYLVAN – Archer: cung xanh, trang phục rừng, ánh sáng tự nhiên. */
const C = {
  green: '#3f9a4a', dark: '#1f5a2c', leather: '#8a5a32', leather2: '#5a3a1e', gold: '#e8c25a', skin: '#f9d7b6',
  hair1: '#f2f59a', hair2: '#c8dc5a', hair3: '#6f9a2a', eye: '#2fcf7a', glow: '#b8ff9a'
};

const leaf = (ctx, x, y, s, rot) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, -12 * s); ctx.quadraticCurveTo(8 * s, -2 * s, 0, 12 * s); ctx.quadraticCurveTo(-8 * s, -2 * s, 0, -12 * s); ctx.closePath();
  ctx.restore();
};

export default {
  id: 'sylvan',
  fx: { aura: 'leaf', color: 0x9dff7a, glow: 0x5cff8a },
  rig: { armBackInFront: true },
  rest: { af: -6, ab: -28, wb: 18 },
  parts: {
    back: {
      w: 150, h: 210, ax: 90, ay: 60,
      draw(ctx) {
        // ống tên
        ctx.save(); ctx.translate(-14, -46); ctx.rotate(-0.45);
        for (const [x, c] of [[-5, '#6fe07a'], [1, '#9df27a'], [7, '#5ccf5a']]) {
          ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x, -44); stroke(ctx, '#d9c79a', 2.4);
          poly(ctx, [[x, -58], [x + 4, -46], [x, -42], [x - 4, -46]]); fs(ctx, c, 1.8);
        }
        rrect(ctx, -10, -30, 22, 64, 7); fs(ctx, cloth(ctx, -10, -30, 12, 34, C.leather), 3);
        rrect(ctx, -11, -30, 24, 7, 3); fs(ctx, metal(ctx, -11, -30, 13, -23, C.gold), 2.2);
        rrect(ctx, -11, 20, 24, 5, 2); fs(ctx, metal(ctx, -11, 20, 13, 25, C.gold), 2);
        ctx.restore();
        // áo choàng lá ngắn
        for (const [x, y, r] of [[-22, -40, 0.4], [-30, -26, 0.6], [-18, -22, 0.2], [-26, -10, 0.5]]) {
          leaf(ctx, x, y, 1.5, r); fs(ctx, lin(ctx, x, y - 16, x, y + 16, [[0, '#7fd85a'], [1, C.dark]]), 2.4);
        }
      }
    },
    leg: {
      w: 60, h: 95, ax: 22, ay: 8,
      draw(ctx) {
        legShape(ctx, { pants: '#2f6a38', boot: C.leather, bootTrim: C.gold, width: 10, bootTop: 28 });
        for (let y = 34; y < 60; y += 7) { ctx.beginPath(); ctx.moveTo(-6, y); ctx.lineTo(6, y + 3); stroke(ctx, C.leather2, 1.6); }
        leaf(ctx, -9, 26, 0.8, -0.6); fs(ctx, '#7fd85a', 1.8);
      }
    },
    torso: {
      w: 110, h: 170, ax: 55, ay: 95,
      draw(ctx) {
        // áo dài có vạt
        const tunic = () => poly(ctx, [[-20, -66], [22, -66], [23, -30], [25, 6], [22, 24], [12, 14], [4, 26], [-4, 14], [-14, 24], [-23, 8], [-21, -30]]);
        tunic(); fs(ctx, cloth(ctx, -22, -66, 24, 24, C.green));
        inside(ctx, tunic, () => { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-26, -70, 12, 100); });
        // áo gilê da
        const vest = () => blob(ctx, [[-19, -66], [6, -66], [10, -40], [8, -18], [-17, -18], [-21, -40]]);
        vest(); fs(ctx, cloth(ctx, -20, -66, 10, -18, C.leather));
        for (let y = -58; y < -22; y += 8) { ell(ctx, 7, y, 1.6, 1.6); ctx.fillStyle = C.gold; ctx.fill(); }
        // dây đeo chéo
        poly(ctx, [[14, -68], [22, -64], [-14, -12], [-22, -16]]); fs(ctx, cloth(ctx, -20, -64, 20, -12, C.leather2), 2.6);
        for (const t of [0.25, 0.5, 0.75]) { const x = 18 - 36 * t, y = -66 + 52 * t; ell(ctx, x, y, 2.2, 2.2); fs(ctx, C.gold, 1.2); }
        // thắt lưng + túi
        rrect(ctx, -23, -16, 48, 8, 3); fs(ctx, C.leather2, 2.6);
        rrect(ctx, 10, -12, 14, 15, 4); fs(ctx, cloth(ctx, 10, -12, 24, 3, C.leather), 2.4);
        leaf(ctx, -2, -12, 0.75, Math.PI / 2); fs(ctx, metal(ctx, -10, -16, 6, -8, C.gold), 1.8);
        // cổ áo
        poly(ctx, [[-10, -70], [12, -70], [8, -60], [1, -56], [-6, -60]]); fs(ctx, sh(C.green, 0.2), 2.4);
      }
    },
    head: {
      w: 190, h: 220, ax: 105, ay: 165,
      draw(ctx) {
        const cx = 4, cy = -52;
        // tóc đuôi ngựa
        const tail = () => blob(ctx, [[cx - 26, cy - 34], [cx - 58, cy - 30], [cx - 86, cy + 4], [cx - 84, cy + 46], [cx - 66, cy + 20], [cx - 54, cy + 40], [cx - 46, cy + 6], [cx - 30, cy - 6]]);
        tail(); fs(ctx, lin(ctx, cx - 30, cy - 34, cx - 80, cy + 40, [[0, C.hair2], [1, C.hair3]]));
        rrect(ctx, cx - 40, cy - 36, 12, 14, 4); fs(ctx, metal(ctx, cx - 40, cy - 36, cx - 28, cy - 22, C.gold), 2);
        headBase(ctx, cx, cy, C.skin, { elfEar: true });
        face(ctx, cx, cy, { iris: C.eye, brows: '#7a8a2a', browAngle: 1.5, mouth: 'grin' });
        // tóc trước
        const hair = () => poly(ctx, [
          [cx - 40, cy + 6], [cx - 40, cy - 22], [cx - 22, cy - 42], [cx + 8, cy - 46], [cx + 34, cy - 34], [cx + 46, cy - 6], [cx + 42, cy + 10],
          [cx + 34, cy - 8], [cx + 30, cy - 22], [cx + 18, cy - 6], [cx + 12, cy - 24], [cx - 2, cy - 8], [cx - 8, cy - 26], [cx - 22, cy - 10], [cx - 30, cy + 4]
        ]);
        hair(); fs(ctx, lin(ctx, 0, cy - 46, 0, cy + 10, [[0, C.hair1], [0.6, C.hair2], [1, C.hair3]]));
        inside(ctx, hair, () => { ctx.beginPath(); ctx.arc(cx, cy - 4, 36, 1.2 * Math.PI, 1.6 * Math.PI); stroke(ctx, '#ffffff', 4, 0.55); });
        // vòng lá trên trán
        ctx.beginPath(); ctx.moveTo(cx - 38, cy - 18); ctx.quadraticCurveTo(cx, cy - 34, cx + 40, cy - 22); stroke(ctx, INK, 6);
        ctx.beginPath(); ctx.moveTo(cx - 38, cy - 18); ctx.quadraticCurveTo(cx, cy - 34, cx + 40, cy - 22); stroke(ctx, C.gold, 3);
        for (const [x, y, r] of [[cx - 22, cy - 26, -0.6], [cx + 26, cy - 28, 0.6], [cx - 8, cy - 30, -0.3], [cx + 12, cy - 31, 0.3]]) {
          leaf(ctx, x, y, 0.75, r); fs(ctx, '#7fe05a', 1.8);
        }
        gem(ctx, cx + 2, cy - 30, 4.5, '#5cff8a');
      }
    },
    arm: {
      w: 70, h: 90, ax: 35, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: C.green, bracer: C.leather, bracerTrim: C.gold, glove: C.leather2 });
      }
    },
    armB: {
      w: 70, h: 90, ax: 35, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: C.green, bracer: C.leather, bracerTrim: C.gold, glove: C.leather2 });
        // giáp vai hình lá
        leaf(ctx, -2, -2, 1.45, -0.3); fs(ctx, lin(ctx, 0, -18, 0, 16, [[0, '#9df27a'], [1, '#2f7a3a']]), 2.8);
        ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(2, 12); stroke(ctx, '#1f5a2c', 1.6);
      }
    },
    offhand: {
      w: 70, h: 190, ax: 30, ay: 95,
      draw(ctx) {
        // dây cung phát sáng
        ctx.save(); ctx.shadowColor = C.glow; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.moveTo(-14, -74); ctx.lineTo(-14, 74); stroke(ctx, '#eaffd8', 1.8);
        ctx.restore();
        // thân cung (recurve)
        const limb = () => {
          ctx.beginPath();
          ctx.moveTo(-14, -76);
          ctx.bezierCurveTo(-4, -78, 0, -70, -2, -62);
          ctx.bezierCurveTo(18, -40, 14, -14, 4, -8);
          ctx.lineTo(4, 8);
          ctx.bezierCurveTo(14, 14, 18, 40, -2, 62);
          ctx.bezierCurveTo(0, 70, -4, 78, -14, 76);
          ctx.bezierCurveTo(-6, 70, -8, 62, -10, 60);
          ctx.bezierCurveTo(8, 38, 8, 16, -4, 8);
          ctx.lineTo(-4, -8);
          ctx.bezierCurveTo(8, -16, 8, -38, -10, -60);
          ctx.bezierCurveTo(-8, -62, -6, -70, -14, -76);
          ctx.closePath();
        };
        limb(); fs(ctx, lin(ctx, -10, -76, 16, 76, [[0, '#b8ff9a'], [0.5, '#3fbf4a'], [1, '#1f6a2c']]), 3);
        // tay cầm + dây leo
        rrect(ctx, -6, -12, 12, 24, 4); fs(ctx, cloth(ctx, -6, -12, 6, 12, C.leather), 2.4);
        for (const y of [-34, -46, 30, 42]) leaf(ctx, 10, y, 0.6, y < 0 ? 0.8 : -0.8), fs(ctx, '#7fe05a', 1.4);
        gem(ctx, 0, 0, 4, '#5cff8a');
        for (const y of [-74, 74]) { ell(ctx, -14, y, 3.5, 3.5); fs(ctx, C.gold, 1.6); }
      }
    }
  }
};
