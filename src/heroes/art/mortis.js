import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, inside, face, headBase, gem, legShape, armShape } from './artKit.js';

/** MORTIS – Necromancer: lưỡi hái, áo choàng tím đen, linh hồn. */
const C = {
  robe: '#2a1638', robe2: '#4b2470', trim: '#9b59ff', soul: '#6dffd8', bone: '#efe6d0', skin: '#e3dcee',
  hair1: '#ffffff', hair2: '#d9d4f0', eye: '#4dffd2'
};

const skull = (ctx, x, y, s) => {
  blob(ctx, [[x - 8 * s, y + 2 * s], [x - 8 * s, y - 6 * s], [x, y - 10 * s], [x + 8 * s, y - 6 * s], [x + 8 * s, y + 2 * s], [x + 4 * s, y + 8 * s], [x - 4 * s, y + 8 * s]]);
  fs(ctx, lin(ctx, x, y - 10 * s, x, y + 8 * s, [[0, '#ffffff'], [1, '#bfb6a0']]), 2);
  ell(ctx, x - 3.2 * s, y - 1 * s, 2.4 * s, 2.6 * s); ctx.fillStyle = INK; ctx.fill();
  ell(ctx, x + 3.2 * s, y - 1 * s, 2.4 * s, 2.6 * s); ctx.fill();
};

export default {
  id: 'mortis',
  fx: { aura: 'soul', color: 0x6dffd8, glow: 0x9b59ff },
  rig: { hover: true },
  rest: { af: -32, ab: 16, wf: 30 },
  parts: {
    back: {
      w: 170, h: 230, ax: 100, ay: 80,
      draw(ctx) {
        // gai xương sau cổ
        for (const [x, h, r] of [[-18, 40, -0.35], [-4, 50, -0.1], [10, 40, 0.2]]) {
          ctx.save(); ctx.translate(x, -70); ctx.rotate(r);
          poly(ctx, [[-5, 0], [0, -h], [5, 0]]); fs(ctx, lin(ctx, 0, -h, 0, 0, [[0, '#ffffff'], [1, C.bone]]), 2.4);
          ctx.restore();
        }
        const robe = () => poly(ctx, [[-24, -72], [20, -72], [22, 0], [18, 72], [6, 62], [-4, 80], [-16, 64], [-28, 80], [-38, 60], [-52, 74], [-54, 30], [-42, -30]]);
        robe(); fs(ctx, lin(ctx, 0, -72, -30, 80, [[0, C.robe2], [1, '#12081c']]));
        inside(ctx, robe, () => {
          ctx.save(); ctx.shadowColor = C.soul; ctx.shadowBlur = 10;
          poly(ctx, [[18, 72], [6, 62], [-4, 80], [-16, 64], [-28, 80], [-38, 60], [-52, 74]], false);
          stroke(ctx, C.soul, 3, 0.7);
          ctx.restore();
        });
      }
    },
    leg: {
      w: 60, h: 95, ax: 22, ay: 8,
      draw(ctx) {
        legShape(ctx, { pants: '#1a0f26', boot: '#2a1a3a', bootTrim: C.trim, width: 9.5, bootTop: 50 });
        poly(ctx, [[18, 70], [34, 64], [24, 74]]); fs(ctx, C.bone, 1.8);
      }
    },
    torso: {
      w: 120, h: 190, ax: 60, ay: 100,
      draw(ctx) {
        // áo choàng dài phía trước
        const robe = () => poly(ctx, [[-22, -68], [22, -68], [26, -20], [34, 40], [30, 72], [18, 62], [8, 76], [-4, 64], [-16, 76], [-26, 62], [-28, 20], [-24, -30]]);
        robe(); fs(ctx, lin(ctx, -20, -68, 30, 76, [[0, sh(C.robe2, 0.12)], [0.55, C.robe], [1, '#100818']]));
        inside(ctx, robe, () => {
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-30, -70, 12, 150);
          ctx.save(); ctx.shadowColor = C.soul; ctx.shadowBlur = 8;
          ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(6, 66); stroke(ctx, C.trim, 3);
          for (const y of [10, 30, 50]) { ctx.beginPath(); ctx.moveTo(-2, y); ctx.lineTo(4, y - 6); ctx.lineTo(10, y); stroke(ctx, C.soul, 1.6, 0.85); }
          ctx.restore();
        });
        poly(ctx, [[30, 72], [18, 62], [8, 76], [-4, 64], [-16, 76], [-26, 62]], false); stroke(ctx, C.trim, 2.2);
        // khung xương sườn trang trí
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(-14 + i, -58 + i * 9); ctx.quadraticCurveTo(2, -50 + i * 9, 18 - i, -58 + i * 9);
          stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(-14 + i, -58 + i * 9); ctx.quadraticCurveTo(2, -50 + i * 9, 18 - i, -58 + i * 9); stroke(ctx, C.bone, 3.2);
        }
        rrect(ctx, 0, -64, 4, 32, 2); fs(ctx, C.bone, 1.8);
        // thắt lưng + khóa đầu lâu
        rrect(ctx, -24, -14, 50, 9, 3); fs(ctx, cloth(ctx, -24, -14, 26, -5, C.trim), 2.6);
        skull(ctx, 2, -10, 1.05);
        // cổ áo nhọn
        poly(ctx, [[-22, -64], [-30, -84], [-8, -70], [2, -76], [12, -70], [30, -84], [24, -64]]); fs(ctx, cloth(ctx, -30, -84, 30, -64, C.robe2), 2.6);
      }
    },
    head: {
      w: 190, h: 230, ax: 95, ay: 175,
      draw(ctx) {
        const cx = 4, cy = -52;
        // tóc trắng dài phía sau
        blob(ctx, [[cx - 36, cy - 20], [cx - 50, cy + 20], [cx - 44, cy + 56], [cx - 22, cy + 46], [cx - 26, cy + 10]]);
        fs(ctx, lin(ctx, 0, cy - 20, 0, cy + 56, [[0, C.hair1], [1, C.hair2]]));
        // mũ trùm nhọn (phía sau)
        blob(ctx, [[cx - 52, cy + 30], [cx - 58, cy - 24], [cx - 40, cy - 62], [cx - 30, cy - 96], [cx + 8, cy - 62], [cx + 46, cy - 40], [cx + 52, cy + 4], [cx + 38, cy + 34]]);
        fs(ctx, lin(ctx, 0, cy - 96, 0, cy + 34, [[0, C.robe2], [1, '#12081c']]));
        headBase(ctx, cx, cy, C.skin, { ear: false });
        // quầng mắt tím
        ell(ctx, cx + 15, cy + 2, 26, 13); ctx.fillStyle = 'rgba(90,40,140,0.22)'; ctx.fill();
        face(ctx, cx, cy, { iris: C.eye, sharp: true, glow: C.soul, brows: '#c9c4e0', browAngle: 3, mouth: 'smirk' });
        // tóc mái trắng
        poly(ctx, [[cx - 30, cy - 34], [cx + 40, cy - 34], [cx + 46, cy + 4], [cx + 36, cy - 14], [cx + 28, cy - 6], [cx + 20, cy - 22], [cx + 10, cy - 10], [cx, cy - 24], [cx - 10, cy - 10], [cx - 20, cy - 22], [cx - 32, cy + 10]]);
        fs(ctx, lin(ctx, 0, cy - 30, 0, cy + 8, [[0, '#ffffff'], [1, C.hair2]]), 2.8);
        // vành mũ trùm trước
        ctx.beginPath();
        ctx.moveTo(cx - 54, cy + 34);
        ctx.bezierCurveTo(cx - 62, cy - 30, cx - 40, cy - 70, cx - 30, cy - 100);
        ctx.bezierCurveTo(cx - 14, cy - 70, cx + 40, cy - 62, cx + 52, cy - 14);
        ctx.bezierCurveTo(cx + 36, cy - 34, cx + 14, cy - 44, cx - 6, cy - 40);
        ctx.bezierCurveTo(cx - 32, cy - 36, cx - 44, cy - 6, cx - 38, cy + 32);
        ctx.closePath();
        fs(ctx, lin(ctx, cx - 50, cy - 100, cx + 40, cy, [[0, sh(C.robe2, 0.25)], [0.6, C.robe2], [1, C.robe]]));
        ctx.beginPath(); ctx.moveTo(cx - 38, cy + 30); ctx.bezierCurveTo(cx - 44, cy - 6, cx - 32, cy - 36, cx - 6, cy - 40); stroke(ctx, C.trim, 2.4);
        skull(ctx, cx + 30, cy - 38, 0.9);
      }
    },
    arm: {
      w: 80, h: 90, ax: 40, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: C.robe2, skin: '#bdb3c8' });
        // tay áo rộng rách
        poly(ctx, [[-10, 14], [10, 14], [22, 42], [14, 36], [8, 46], [0, 38], [-8, 46], [-14, 36], [-22, 42]]);
        fs(ctx, lin(ctx, 0, 14, 0, 46, [[0, C.robe2], [1, C.robe]]), 3);
        // găng tay xương
        ell(ctx, 0, 50, 8.5, 8); fs(ctx, '#bdb3c8');
        for (const x of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x + 1, 61); stroke(ctx, INK, 3.2); ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x + 1, 60); stroke(ctx, C.bone, 1.8); }
      }
    },
    weapon: {
      w: 170, h: 270, ax: 40, ay: 195,
      draw(ctx) {
        // cán lưỡi hái
        rrect(ctx, -4.5, -158, 9, 226, 4); fs(ctx, lin(ctx, -4, 0, 4, 0, [[0, '#4a3a52'], [1, '#1a1020']]), 3);
        for (const y of [-120, -60, 20]) { rrect(ctx, -6, y, 12, 7, 2); fs(ctx, C.bone, 2); }
        // lưỡi hái lớn
        const blade = () => {
          ctx.beginPath();
          ctx.moveTo(-2, -168);
          ctx.bezierCurveTo(40, -190, 104, -178, 122, -128);
          ctx.bezierCurveTo(98, -156, 52, -160, 2, -146);
          ctx.closePath();
        };
        blade(); fs(ctx, metal(ctx, 0, -190, 120, -130, '#4f5468'), 3.4);
        ctx.save(); ctx.shadowColor = C.soul; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(6, -149); ctx.bezierCurveTo(52, -158, 96, -152, 118, -132); stroke(ctx, C.soul, 3);
        ctx.restore();
        // đầu lâu nối
        skull(ctx, 0, -160, 1.4);
        ctx.save(); ctx.shadowColor = C.soul; ctx.shadowBlur = 8;
        ell(ctx, -4.5, -161, 2, 2); ctx.fillStyle = C.soul; ctx.fill(); ell(ctx, 4.5, -161, 2, 2); ctx.fill();
        ctx.restore();
        // xích treo
        for (let i = 0; i < 4; i++) { ell(ctx, -10 - i * 2, -140 + i * 9, 3, 4.5); stroke(ctx, '#9aa0b0', 2); }
        ctx.save(); ctx.shadowColor = C.soul; ctx.shadowBlur = 12; gem(ctx, -18, -100, 5, C.soul); ctx.restore();
      }
    }
  }
};
