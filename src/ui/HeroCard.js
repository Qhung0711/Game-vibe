import { getHeroDef } from '../data/heroes.js';
import { RARITIES } from '../data/elements.js';
import { txt } from './UIKit.js';
import { cardFrameKey, cardBgKey, FRAME_PAD } from './rarity/CardFrames.js';
import { addCardAura, addCardTwinkles } from './rarity/RarityFX.js';
import { rarityBadge, levelBadge, starBadge, classBadge } from './Badges.js';
import { heroSprite, heroPortrait } from './HeroVisuals.js';

/**
 * Thẻ anh hùng (Giai đoạn 2): nền nguyên tố + khung độ hiếm + ánh sáng độ hiếm
 * + sprite toàn thân (thẻ lớn) hoặc chân dung (thẻ nhỏ) + huy hiệu Rarity/Level/Star/Class.
 */
export function createHeroCard(scene, x, y, w, h, { owned = null, heroId = null, selected = false, compact = false, aura = true } = {}) {
  const def = getHeroDef(owned ? owned.heroId : heroId);
  const rar = RARITIES[def.rarity];
  const locked = !owned;
  const c = scene.add.container(x, y);
  const RES = 2;

  // nền
  const bg = scene.add.image(0, 0, cardBgKey(scene, def.element, def.rarity, w, h)).setScale(1 / RES);
  c.add(bg);

  // nhân vật
  const plateH = compact ? 44 : 64;
  if (compact) {
    const size = Math.min(w - 10, h - plateH + 6);
    const p = heroPortrait(scene, 0, -h / 2 + 6 + size / 2, def.id, size);
    c.add(p);
  } else {
    const feetY = h / 2 - plateH + 6;
    const sp = heroSprite(scene, -w * 0.06, feetY, def.id, (h - plateH) * 0.9);
    c.add(sp);
  }
  if (locked) {
    // phủ tối (hoạt động cả với Canvas renderer, không phụ thuộc tint)
    const veil = scene.add.graphics();
    veil.fillStyle(0x0d0a1e, 0.62); veil.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 14);
    c.add(veil);
  }

  // bảng tên
  const g = scene.add.graphics();
  g.fillStyle(0x0a0614, 0.82); g.fillRect(-w / 2 + 6, h / 2 - plateH, w - 12, plateH - 6);
  g.fillStyle(rar.color, locked ? 0.25 : 0.55); g.fillRect(-w / 2 + 6, h / 2 - plateH, w - 12, 3);
  c.add(g);

  // khung độ hiếm
  const frame = scene.add.image(0, 0, cardFrameKey(scene, def.rarity, w, h)).setScale(1 / RES);
  c.add(frame);

  // ánh sáng độ hiếm phía sau thẻ
  if (!locked && aura) addCardAura(scene, c, w, h, def.rarity, { animate: !compact });
  if (!locked && !compact) addCardTwinkles(scene, c, w, h, def.rarity);

  // huy hiệu
  c.add(rarityBadge(scene, -w / 2 + 22, -h / 2 + 22, def.rarity, { size: 'sm' }));
  c.add(classBadge(scene, w / 2 - 22, -h / 2 + 22, def.role, { size: compact ? 30 : 36 }));

  if (locked) {
    const lock = scene.add.image(0, -h * 0.1, 'icon_lock').setDisplaySize(52, 52);
    c.add(lock);
    c.add(txt(scene, 0, h / 2 - plateH / 2 - 12, def.name, compact ? 16 : 20, '#b8b2d0'));
    c.add(txt(scene, 0, h / 2 - plateH / 2 + 10, 'Chưa sở hữu', 14, '#8a84a6'));
  } else if (compact) {
    c.add(txt(scene, 0, h / 2 - plateH / 2 - 7, def.name, 16, '#ffffff'));
    c.add(txt(scene, 0, h / 2 - plateH / 2 + 11, `Lv ${owned.level}`, 14, '#ffd75e'));
  } else {
    c.add(txt(scene, 16, h / 2 - plateH / 2 - 12, def.name, w > 250 ? 24 : 19, '#ffffff'));
    c.add(starBadge(scene, 16, h / 2 - plateH / 2 + 14, owned.stars, { size: w > 250 ? 20 : 16, backing: false }));
    c.add(levelBadge(scene, -w / 2 + 30, h / 2 - plateH / 2, owned.level, { size: w > 250 ? 1.15 : 0.95 }));
  }

  if (selected) {
    const tick = scene.add.graphics();
    const ty = h / 2 - plateH - 16;
    tick.fillStyle(0x000000, 0.4); tick.fillCircle(w / 2 - 20, ty + 2, 15);
    tick.fillStyle(0x2fbf5a, 1); tick.fillCircle(w / 2 - 20, ty, 15);
    tick.lineStyle(2, 0xffffff, 1); tick.strokeCircle(w / 2 - 20, ty, 15);
    tick.lineStyle(4, 0xffffff, 1);
    tick.beginPath(); tick.moveTo(w / 2 - 27, ty); tick.lineTo(w / 2 - 21, ty + 6); tick.lineTo(w / 2 - 12, ty - 5); tick.strokePath();
    c.add(tick);
  }
  c.setSize(w, h);
  c.framePad = FRAME_PAD;
  return c;
}
