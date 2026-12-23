import { RARITIES, ELEMENTS } from '../../data/elements.js';
import { sh, lin, rad, rrect, fs, stroke, gem, poly, blob, starPath } from '../../heroes/art/artKit.js';

/**
 * Khung thẻ & nền thẻ theo độ hiếm – vẽ 1 lần cho mỗi kích thước rồi lưu cache texture.
 * Common: thép xám · Rare: bạc xanh + ngọc góc · Epic: tím + hoa văn
 * Legendary: vàng chạm khắc + vương miện · Mythic: đỏ thẫm viền vàng + sừng lửa.
 */
const RES = 2;

/** Thêm hình chữ nhật bo góc vào path hiện tại (không reset path) – dùng cho fill evenodd. */
function addRR(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

const STYLE = {
  common: { a: '#c9d0da', b: '#6b7280', c: '#3a404c', inner: '#e8edf3', gem: null },
  rare: { a: '#cfe6ff', b: '#3d8bff', c: '#173a80', inner: '#a8d0ff', gem: '#5ab0ff' },
  epic: { a: '#ecd2ff', b: '#a64dff', c: '#3f1677', inner: '#dcb6ff', gem: '#c77dff' },
  legendary: { a: '#fff4c0', b: '#ffc93d', c: '#8a5a0a', inner: '#fff1b0', gem: '#ff6a3d' },
  mythic: { a: '#ffd0a0', b: '#ff3b4f', c: '#4a0612', inner: '#ffd65c', gem: '#ff2a3a' }
};

function makeTex(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return key;
  const pad = 14;
  const t = scene.textures.createCanvas(key, (w + pad * 2) * RES, (h + pad * 2) * RES);
  const ctx = t.getContext();
  ctx.scale(RES, RES);
  ctx.translate(pad, pad);
  paint(ctx);
  t.refresh();
  return key;
}

/** Trả về key texture khung (kích thước hiển thị w×h, vẽ thêm lề 14 cho trang trí tràn viền). */
export function cardFrameKey(scene, rarity, w, h) {
  const key = `frame_${rarity}_${w}x${h}`;
  const st = STYLE[rarity] || STYLE.common;
  return makeTex(scene, key, w, h, (ctx) => {
    const r = Math.min(18, w * 0.1);
    const bw = rarity === 'common' ? 5 : rarity === 'rare' ? 6 : 7;
    // viền kim loại
    ctx.save();
    ctx.beginPath();
    addRR(ctx, 0, 0, w, h, r);
    addRR(ctx, bw, bw, w - bw * 2, h - bw * 2, Math.max(4, r - bw));
    ctx.fillStyle = lin(ctx, 0, 0, w, h, [[0, st.a], [0.3, st.b], [0.55, st.a], [0.8, st.b], [1, st.c]]);
    ctx.fill('evenodd');
    ctx.restore();
    rrect(ctx, 0, 0, w, h, r); stroke(ctx, '#140a1c', 2.6);
    rrect(ctx, bw, bw, w - bw * 2, h - bw * 2, Math.max(4, r - bw)); stroke(ctx, '#140a1c', 2);
    rrect(ctx, bw + 2.5, bw + 2.5, w - bw * 2 - 5, h - bw * 2 - 5, Math.max(3, r - bw - 2)); stroke(ctx, st.inner, 1.4, 0.8);

    const corner = (fn) => {
      for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy); fn(); ctx.restore();
      }
    };
    if (rarity === 'common') {
      corner(() => { ctx.beginPath(); ctx.arc(9, 9, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#e8edf3'; ctx.fill(); });
    }
    if (rarity === 'rare') {
      corner(() => gem(ctx, 9, 9, 6, st.gem, false));
    }
    if (rarity === 'epic') {
      corner(() => {
        ctx.beginPath(); ctx.moveTo(4, 26); ctx.quadraticCurveTo(4, 4, 26, 4); ctx.quadraticCurveTo(14, 10, 12, 18); ctx.quadraticCurveTo(8, 14, 4, 26);
        fs(ctx, lin(ctx, 0, 0, 26, 26, [[0, st.a], [1, st.b]]), 1.8, '#140a1c');
        gem(ctx, 9, 9, 5, st.gem, false);
      });
      gem(ctx, w / 2, 3, 7, st.gem, false);
    }
    if (rarity === 'legendary' || rarity === 'mythic') {
      corner(() => {
        poly(ctx, [[-4, 34], [-4, -4], [34, -4], [22, 6], [12, 6], [6, 12], [6, 22]]);
        fs(ctx, lin(ctx, -4, -4, 34, 34, [[0, '#fff6d0'], [0.5, rarity === 'mythic' ? '#ffb02e' : '#ffd65c'], [1, '#8a5a0a']]), 2, '#140a1c');
        gem(ctx, 6, 6, 5.5, st.gem, false);
      });
      // vương miện / sừng trên đỉnh
      ctx.save(); ctx.translate(w / 2, 2);
      if (rarity === 'legendary') {
        poly(ctx, [[-24, 6], [-28, -12], [-14, -4], [0, -18], [14, -4], [28, -12], [24, 6]]);
        fs(ctx, lin(ctx, 0, -18, 0, 6, [[0, '#fff6d0'], [1, '#d8961a']]), 2.2, '#140a1c');
        gem(ctx, 0, -2, 6, '#ff6a3d', false);
      } else {
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(s * 10, 6); ctx.quadraticCurveTo(s * 34, -2, s * 40, -22); ctx.quadraticCurveTo(s * 26, -6, s * 6, -2); ctx.closePath();
          fs(ctx, lin(ctx, 0, -22, 0, 6, [[0, '#ffe08a'], [1, '#b3121b']]), 2, '#140a1c');
        }
        poly(ctx, [[-16, 6], [0, -20], [16, 6]]); fs(ctx, lin(ctx, 0, -20, 0, 6, [[0, '#ffd65c'], [1, '#8a0a1a']]), 2, '#140a1c');
        gem(ctx, 0, -2, 7, '#ff2a3a', false);
      }
      ctx.restore();
      if (rarity === 'mythic') {
        // lửa chạy dọc hai cạnh
        for (const x of [0, w]) {
          for (let y = 40; y < h - 40; y += 34) {
            ctx.save(); ctx.translate(x, y); ctx.scale(x ? 1 : -1, 1);
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(10, -2, 7, -14); ctx.quadraticCurveTo(14, 0, 0, 8); ctx.closePath();
            fs(ctx, lin(ctx, 0, -14, 0, 8, [[0, '#ffe08a'], [1, '#ff3b2f']]), 1.4, '#140a1c');
            ctx.restore();
          }
        }
        gem(ctx, w / 2, h - 2, 6, '#ff2a3a', false);
      }
    }
  });
}

/** Nền thẻ theo nguyên tố (bên trong khung). */
export function cardBgKey(scene, element, rarity, w, h) {
  const key = `cardbg_${element}_${rarity}_${w}x${h}`;
  const el = ELEMENTS[element];
  const rar = RARITIES[rarity];
  return makeTex(scene, key, w, h, (ctx) => {
    const r = Math.min(18, w * 0.1);
    rrect(ctx, 2, 2, w - 4, h - 4, r);
    ctx.save(); ctx.clip();
    ctx.fillStyle = rad(ctx, w / 2, h * 0.38, 4, Math.max(w, h) * 0.75, [[0, hex(el.light)], [0.35, hex(el.color)], [0.75, sh(hex(el.dark), -0.2)], [1, '#0d0818']]);
    ctx.fillRect(0, 0, w, h);
    // vệt sáng chéo
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffffff';
    for (let i = -2; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * 40, 0); ctx.lineTo(i * 40 + 16, 0); ctx.lineTo(i * 40 - 60, h); ctx.lineTo(i * 40 - 76, h); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1;
    // ánh màu độ hiếm ở đáy
    ctx.fillStyle = lin(ctx, 0, h * 0.55, 0, h, [[0, 'rgba(0,0,0,0)'], [1, sh(hex(rar.dark), -0.3)]]);
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  });
}

export const FRAME_PAD = 14;
