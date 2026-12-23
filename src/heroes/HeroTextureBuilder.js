import { HERO_ART } from './art/index.js';
import { ART_RES, SKELETON, COMPOSITE, HEAD_CENTER, DEFAULT_REST, PART_SCALE, deg } from './rig/RigConfig.js';
import { ELEMENTS, RARITIES } from '../data/elements.js';
import { getHeroDef } from '../data/heroes.js';

/**
 * Sinh texture cho anh hùng từ các bộ phận vẽ bằng Canvas:
 *  - rig_<id>_<part> : từng bộ phận để ghép animation (HeroRig)
 *  - hero_<id>       : sprite toàn thân tư thế nghỉ (thẻ, danh sách)
 *  - portrait_<id>   : chân dung bán thân (ô merge, đội hình, thẻ nhỏ)
 *  - avatar_<id>     : avatar tròn (TopBar, cài đặt)
 * Texture được tạo 1 lần lúc khởi động và tái sử dụng mọi nơi.
 */
export const PART_META = {};

function createCanvasTexture(scene, key, w, h) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  return scene.textures.createCanvas(key, Math.ceil(w), Math.ceil(h));
}

/** Danh sách bộ phận thực tế (tự dùng lại 'leg'/'arm' cho chân/tay sau). */
export function resolveParts(art) {
  const p = art.parts;
  return {
    back: p.back || null,
    legB: scaledPart('legB', p.legB || p.leg),
    legF: scaledPart('legF', p.legF || p.leg),
    torso: p.torso,
    head: scaledPart('head', p.head),
    armB: p.armB || p.arm,
    armF: p.armF || p.arm,
    weapon: p.weapon || null,
    weaponB: p.weaponB === 'same' ? p.weapon : p.weaponB || null,
    offhand: p.offhand || null
  };
}

function partKey(id, name, art) {
  const p = art.parts;
  // tái sử dụng texture khi bộ phận dùng chung hình vẽ
  if ((name === 'legB' && !p.legB) || (name === 'legF' && !p.legF)) return `rig_${id}_leg${name === 'legB' ? 'B' : ''}`;
  if ((name === 'armB' && !p.armB) || (name === 'armF' && !p.armF)) return `rig_${id}_arm${name === 'armB' ? 'B' : ''}`;
  if (name === 'weaponB' && p.weaponB === 'same') return `rig_${id}_weapon`;
  return `rig_${id}_${name}`;
}

function scaledPart(name, part) {
  const k = PART_SCALE[name];
  if (!part || !k) return part;
  return { ...part, w: part.w * k.sx, h: part.h * k.sy, ax: part.ax * k.sx, ay: part.ay * k.sy, k };
}

function drawPartCanvas(part, shade) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(part.w * ART_RES);
  c.height = Math.ceil(part.h * ART_RES);
  const ctx = c.getContext('2d');
  ctx.scale(ART_RES, ART_RES);
  ctx.translate(part.ax, part.ay);
  if (part.k) ctx.scale(part.k.sx, part.k.sy);
  part.draw(ctx);
  if (shade) {
    // bộ phận phía sau tối hơn để tạo chiều sâu
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(20,8,30,0.22)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-over';
  }
  return c;
}

/** Vẽ toàn bộ bộ phận + ảnh toàn thân ra canvas (không phụ thuộc Phaser – dùng cho công cụ xem trước). */
export function renderHeroCanvases(id) {
  const art = HERO_ART[id];
  const parts = resolveParts(art);
  const canvases = {};
  const meta = {};
  for (const [name, part] of Object.entries(parts)) {
    if (!part) continue;
    const key = partKey(id, name, art);
    if (!canvases[key]) {
      const shade = (name === 'legB') || (name === 'armB' && !art.rig?.armBackInFront);
      canvases[key] = drawPartCanvas(part, shade);
    }
    meta[name] = { key, w: part.w, h: part.h, ax: part.ax, ay: part.ay };
  }
  const full = renderComposite(id, art, parts, canvases);
  return { art, parts, canvases, meta, full, id };
}

export function buildHeroTextures(scene, id) {
  const { canvases, meta, full } = renderHeroCanvases(id);
  for (const [key, src] of Object.entries(canvases)) {
    const tex = createCanvasTexture(scene, key, src.width, src.height);
    tex.getContext().drawImage(src, 0, 0);
    tex.refresh();
  }
  for (const [name, m] of Object.entries(meta)) PART_META[`${id}:${name}`] = m;
  const fullTex = createCanvasTexture(scene, `hero_${id}`, full.width, full.height);
  fullTex.getContext().drawImage(full, 0, 0);
  fullTex.refresh();
  buildPortrait(scene, id, full);
}

/** Vẽ tư thế nghỉ, mô phỏng đúng cây phân cấp của HeroRig. */
function renderComposite(id, art, parts, canvases) {
  const c = document.createElement('canvas');
  c.width = COMPOSITE.w * ART_RES;
  c.height = COMPOSITE.h * ART_RES;
  const ctx = c.getContext('2d');
  ctx.scale(ART_RES, ART_RES);
  ctx.translate(COMPOSITE.ox, COMPOSITE.oy);
  drawPose(ctx, id, art, parts, canvases, { ...DEFAULT_REST, ...(art.rest || {}) });
  return c;
}

/**
 * Vẽ nhân vật ở một tư thế bất kỳ (dùng cho ảnh tĩnh và công cụ xem trước animation).
 * pose: { bx,by,br,bsy,hr,af,ab,wf,wb,ll,lf,cr,rx,ry,rr,ra,rs }
 */
export function drawPose(ctx, id, art, parts, canvases, pose) {
  const P = { bx: 0, by: 0, br: 0, bsy: 1, hr: 0, af: 0, ab: 0, wf: 0, wb: 0, ll: 0, lf: 0, cr: 0, rx: 0, ry: 0, rr: 0, ra: 1, rs: 1, ...pose };
  const draw = (name, x, y, rot) => {
    const part = parts[name];
    if (!part) return;
    const key = partKey(id, name, art);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(deg(rot || 0));
    ctx.drawImage(canvases[key], -part.ax, -part.ay, part.w, part.h);
    ctx.restore();
  };
  const S = SKELETON;
  const drawArm = (side) => {
    const isF = side === 'F';
    const pos = isF ? S.armF : S.armB;
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(deg(isF ? P.af : P.ab));
    const held = isF ? 'weapon' : (parts.offhand ? 'offhand' : 'weaponB');
    const heldRot = isF ? P.wf : P.wb;
    const over = !isF && art.rig?.offhandOver;
    if (!over) draw(held, S.hand.x, S.hand.y, heldRot);
    draw(isF ? 'armF' : 'armB', 0, 0, 0);
    if (over) draw(held, S.hand.x, S.hand.y, heldRot);
    ctx.restore();
  };
  ctx.save();
  ctx.globalAlpha *= P.ra;
  ctx.translate(P.rx, P.ry);
  ctx.rotate(deg(P.rr));
  ctx.scale(P.rs, P.rs);
  // áo choàng
  ctx.save(); ctx.translate(S.body.x + S.back.x + P.bx, S.body.y + S.back.y * P.bsy + P.by); draw('back', 0, 0, P.br + P.cr); ctx.restore();
  draw('legB', S.legB.x, S.legB.y, P.ll);
  draw('legF', S.legF.x, S.legF.y, P.lf);
  ctx.save();
  ctx.translate(S.body.x + P.bx, S.body.y + P.by);
  ctx.rotate(deg(P.br));
  ctx.scale(1, P.bsy);
  if (!art.rig?.armBackInFront) drawArm('B');
  draw('torso', 0, 0, 0);
  if (art.rig?.armBackInFront) drawArm('B');
  draw('head', S.head.x, S.head.y, P.hr);
  drawArm('F');
  ctx.restore();
  ctx.restore();
}

/** Chân dung bán thân + avatar tròn. */
function buildPortrait(scene, id, full) {
  const def = getHeroDef(id);
  const el = ELEMENTS[def.element];
  const P = 256;
  const crop = 175; // đơn vị rig
  const sx = (COMPOSITE.ox + HEAD_CENTER.x - crop / 2) * ART_RES;
  const sy = (COMPOSITE.oy + HEAD_CENTER.y - crop * 0.42) * ART_RES;
  const portrait = createCanvasTexture(scene, `portrait_${id}`, P, P);
  const pctx = portrait.getContext();
  pctx.drawImage(full, sx, sy, crop * ART_RES, crop * ART_RES, 0, 0, P, P);
  portrait.refresh();

  const A = 128;
  const av = createCanvasTexture(scene, `avatar_${id}`, A, A);
  const actx = av.getContext();
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');
  actx.save();
  actx.beginPath(); actx.arc(A / 2, A / 2, A / 2 - 3, 0, Math.PI * 2); actx.closePath();
  const bg = actx.createRadialGradient(A / 2, A * 0.35, 6, A / 2, A / 2, A / 2);
  bg.addColorStop(0, hex(el.light)); bg.addColorStop(0.6, hex(el.color)); bg.addColorStop(1, hex(el.dark));
  actx.fillStyle = bg; actx.fill();
  actx.clip();
  actx.drawImage(portrait.getSourceImage(), 0, 0, P, P, -6, 2, A + 12, A + 12);
  actx.restore();
  actx.lineWidth = 5; actx.strokeStyle = hex(RARITIES[def.rarity].color);
  actx.beginPath(); actx.arc(A / 2, A / 2, A / 2 - 3, 0, Math.PI * 2); actx.stroke();
  av.refresh();
}
