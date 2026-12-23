import { INK, sh, poly, blob, ell, rrect, fs, stroke, lin, rad, metal, cloth, inside, face, headBase, gem, starPath, legShape, armShape } from './artKit.js';

/** LUNA WITCH – Mage: trượng phép, trang phục tím, năng lượng ma thuật. */
const C = {
  purple: '#6b3fc9', deep: '#2b1452', lav: '#b79bff', gold: '#f5cf6a', skin: '#ffe3d2',
  hair1: '#f4eeff', hair2: '#c3b2f5', hair3: '#8a74d6', eye: '#b46bff', magic: '#7ff3ff'
};

const sparkle = (ctx, x, y, r, color) => { starPath(ctx, x, y, 4, r, r * 0.3); ctx.fillStyle = color; ctx.fill(); };

export default {
  id: 'luna_witch',
  fx: { aura: 'arcane', color: 0xc38bff, glow: 0x9b6bff },
  rig: { hover: true },
  rest: { af: -28, ab: 14, wf: 30 },
  parts: {
    back: {
      w: 150, h: 210, ax: 90, ay: 60,
      draw(ctx) {
        // mái tóc dài phía sau
        const hair = () => blob(ctx, [[-24, -86], [18, -86], [24, -50], [16, -8], [6, 12], [-14, 18], [-36, 8], [-48, -24], [-40, -64]]);
        hair(); fs(ctx, lin(ctx, 0, -86, -20, 18, [[0, C.hair2], [1, C.hair3]]));
        inside(ctx, hair, () => {
          for (const x of [-30, -16, -2]) { ctx.beginPath(); ctx.moveTo(x, -70); ctx.quadraticCurveTo(x - 8, -20, x - 4, 14); stroke(ctx, 'rgba(255,255,255,0.35)', 2); }
        });
      }
    },
    leg: {
      w: 60, h: 95, ax: 22, ay: 8,
      draw(ctx) {
        legShape(ctx, { pants: '#3a1e6a', boot: '#3b1d5e', bootTrim: C.gold, width: 9.5, bootTop: 44 });
        inside(ctx, () => blob(ctx, [[-10, -2], [10, -2], [9, 34], [8, 46], [-8, 46], [-9, 34]]), () => {
          for (let y = 4; y < 46; y += 9) { ctx.fillStyle = 'rgba(200,170,255,0.55)'; ctx.fillRect(-12, y, 24, 4); }
        });
        // mũi giày cong
        ctx.beginPath(); ctx.moveTo(18, 70); ctx.quadraticCurveTo(32, 66, 30, 58); stroke(ctx, INK, 5); ctx.beginPath(); ctx.moveTo(18, 70); ctx.quadraticCurveTo(32, 66, 30, 58); stroke(ctx, '#3b1d5e', 2.6);
        gem(ctx, 0, 50, 3.5, C.magic);
      }
    },
    torso: {
      w: 110, h: 170, ax: 55, ay: 95,
      draw(ctx) {
        // váy xòe nhiều lớp
        const skirt2 = () => blob(ctx, [[-14, -16], [16, -16], [38, 30], [22, 40], [2, 34], [-20, 42], [-38, 30]]);
        skirt2(); fs(ctx, cloth(ctx, -30, -10, 30, 40, C.lav));
        const skirt = () => blob(ctx, [[-15, -18], [17, -18], [33, 20], [18, 30], [1, 26], [-18, 32], [-34, 20]]);
        skirt(); fs(ctx, cloth(ctx, -30, -18, 30, 32, C.deep));
        inside(ctx, skirt, () => {
          for (const [x, y] of [[-18, 4], [6, 10], [20, 0], [-6, -6], [-24, 18], [14, 22]]) sparkle(ctx, x, y, 3.2, C.gold);
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-40, -20, 16, 60);
        });
        ctx.beginPath(); ctx.moveTo(-34, 20); ctx.quadraticCurveTo(-18, 34, 1, 26); ctx.quadraticCurveTo(18, 32, 33, 20);
        stroke(ctx, C.gold, 2.6);
        // thân áo corset
        const bod = () => blob(ctx, [[-20, -68], [22, -68], [22, -42], [15, -14], [-13, -14], [-20, -42]]);
        bod(); fs(ctx, cloth(ctx, -20, -68, 22, -14, C.purple));
        inside(ctx, bod, () => { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-24, -70, 12, 60); });
        // dây đan vàng
        ctx.beginPath();
        for (let i = 0; i < 5; i++) { const y = -56 + i * 8; ctx.moveTo(-3, y); ctx.lineTo(7, y + 5); ctx.moveTo(7, y); ctx.lineTo(-3, y + 5); }
        stroke(ctx, C.gold, 1.8);
        // thắt lưng trăng khuyết
        rrect(ctx, -16, -18, 34, 7, 3); fs(ctx, C.deep, 2.4);
        ctx.save(); ctx.shadowColor = C.magic; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(2, -14.5, 6, 0.6, Math.PI * 2 - 0.6); ctx.arc(5, -14.5, 4.5, Math.PI * 2 - 0.9, 0.9, true); ctx.closePath();
        fs(ctx, C.gold, 1.8);
        ctx.restore();
        // cổ áo bèo trắng
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) { const x = -18 + i * 6.5; ctx.arc(x, -68, 4.2, Math.PI, 0); }
        ctx.lineTo(22, -64); ctx.lineTo(-22, -64); ctx.closePath();
        fs(ctx, '#f6f0ff', 2.2);
        gem(ctx, 2, -62, 4, C.magic);
      }
    },
    head: {
      w: 190, h: 250, ax: 95, ay: 200,
      draw(ctx) {
        const cx = 4, cy = -52;
        headBase(ctx, cx, cy, C.skin);
        face(ctx, cx, cy, { iris: C.eye, brows: '#7a62c4', browAngle: -1, mouth: 'smirk' });
        // tóc mái lệch
        const hair = () => poly(ctx, [
          [cx - 42, cy + 18], [cx - 44, cy - 14], [cx - 30, cy - 38], [cx + 2, cy - 46], [cx + 34, cy - 36], [cx + 46, cy - 8],
          [cx + 44, cy + 36], [cx + 36, cy + 4], [cx + 30, cy - 14], [cx + 18, cy - 2], [cx + 10, cy - 20], [cx - 6, cy - 6], [cx - 12, cy - 22], [cx - 28, cy - 2], [cx - 32, cy + 22]
        ]);
        hair(); fs(ctx, lin(ctx, 0, cy - 46, 0, cy + 36, [[0, C.hair1], [0.5, C.hair2], [1, C.hair3]]));
        inside(ctx, hair, () => { ctx.beginPath(); ctx.arc(cx, cy - 6, 36, 1.15 * Math.PI, 1.55 * Math.PI); stroke(ctx, '#ffffff', 4, 0.6); });
        // mũ phù thủy
        const brim = () => ell(ctx, cx - 2, cy - 36, 68, 16, -0.1);
        brim(); fs(ctx, cloth(ctx, cx - 60, cy - 52, cx + 60, cy - 20, sh(C.deep, 0.1)));
        const cone = () => {
          ctx.beginPath();
          ctx.moveTo(cx - 38, cy - 40);
          ctx.bezierCurveTo(cx - 30, cy - 80, cx - 20, cy - 108, cx - 46, cy - 128);
          ctx.quadraticCurveTo(cx - 62, cy - 134, cx - 62, cy - 120);
          ctx.quadraticCurveTo(cx - 48, cy - 122, cx - 46, cy - 112);
          ctx.bezierCurveTo(cx - 8, cy - 100, cx + 30, cy - 70, cx + 36, cy - 42);
          ctx.closePath();
        };
        cone(); fs(ctx, lin(ctx, cx - 40, cy - 130, cx + 30, cy - 40, [[0, sh(C.purple, 0.25)], [0.6, C.purple], [1, C.deep]]));
        inside(ctx, cone, () => {
          for (const [x, y] of [[cx - 14, cy - 80], [cx + 6, cy - 62], [cx - 26, cy - 100]]) sparkle(ctx, x, y, 4, '#ffe9a0');
          ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(cx - 60, cy - 140, 30, 110);
        });
        // dải mũ + ghim trăng
        ctx.beginPath(); ctx.moveTo(cx - 37, cy - 42); ctx.quadraticCurveTo(cx, cy - 34, cx + 35, cy - 44); stroke(ctx, INK, 9);
        ctx.beginPath(); ctx.moveTo(cx - 37, cy - 42); ctx.quadraticCurveTo(cx, cy - 34, cx + 35, cy - 44); stroke(ctx, C.gold, 5.5);
        ctx.save(); ctx.shadowColor = C.magic; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(cx + 12, cy - 46, 10, 0.5, Math.PI * 2 - 0.5); ctx.arc(cx + 17, cy - 46, 7.5, Math.PI * 2 - 0.85, 0.85, true); ctx.closePath();
        fs(ctx, lin(ctx, 0, cy - 56, 0, cy - 36, [[0, '#fffbe0'], [1, C.gold]]), 2.2);
        ctx.restore();
        gem(ctx, cx + 22, cy - 46, 3.5, C.magic);
      }
    },
    arm: {
      w: 70, h: 90, ax: 35, ay: 26,
      draw(ctx) {
        armShape(ctx, { sleeve: C.purple, skin: C.skin });
        // tay áo loe
        poly(ctx, [[-9, 22], [9, 22], [18, 44], [-18, 44]]); fs(ctx, cloth(ctx, -18, 22, 18, 44, C.deep), 3);
        ctx.beginPath(); ctx.moveTo(-18, 43); ctx.lineTo(18, 43); stroke(ctx, C.gold, 3);
        ell(ctx, 0, 49, 8.5, 8.5); fs(ctx, C.skin);
      }
    },
    weapon: {
      w: 90, h: 250, ax: 45, ay: 180,
      draw(ctx) {
        // thân trượng
        rrect(ctx, -4.5, -128, 9, 196, 4); fs(ctx, lin(ctx, -4, 0, 4, 0, [[0, '#6a3f86'], [1, '#2a1240']]), 3);
        for (const y of [-118, -20, 40]) { rrect(ctx, -6.5, y, 13, 6, 2); fs(ctx, metal(ctx, -6, y, 6, y + 6, C.gold), 2); }
        // khung trăng khuyết
        ctx.beginPath(); ctx.arc(0, -150, 26, 0.35 * Math.PI, 2.05 * Math.PI); ctx.arc(-6, -150, 20, 2.0 * Math.PI, 0.45 * Math.PI, true); ctx.closePath();
        fs(ctx, metal(ctx, -26, -176, 26, -124, C.gold), 3);
        // quả cầu pha lê
        ctx.save(); ctx.shadowColor = C.magic; ctx.shadowBlur = 24;
        ell(ctx, 2, -150, 13, 13);
        fs(ctx, rad(ctx, 2, -150, 1, 14, [[0, '#ffffff'], [0.35, '#bff8ff'], [0.75, '#a46bff'], [1, '#5a2aa8']], -2, -155), 2.4);
        ctx.restore();
        ell(ctx, -2, -155, 4, 3); ctx.fillStyle = '#fff'; ctx.fill();
        // tua & ngọc treo
        ctx.beginPath(); ctx.moveTo(-22, -136); ctx.quadraticCurveTo(-28, -120, -24, -104); stroke(ctx, C.gold, 2);
        gem(ctx, -24, -100, 4.5, '#c06bff');
      }
    }
  }
};
