import { getHeroDef } from '../data/heroes.js';
import { ELEMENTS, RARITIES } from '../data/elements.js';
import { tint } from '../utils/color.js';
import { txt, starRow } from './UIKit.js';

/**
 * Thẻ anh hùng dùng ở HEROES và BATTLE.
 * owned = bản ghi trong heroCollection (hoặc null nếu chưa sở hữu, khi đó truyền heroId).
 */
export function createHeroCard(scene, x, y, w, h, { owned = null, heroId = null, selected = false, compact = false } = {}) {
  const def = getHeroDef(owned ? owned.heroId : heroId);
  const el = ELEMENTS[def.element];
  const rar = RARITIES[def.rarity];
  const locked = !owned;
  const c = scene.add.container(x, y);

  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.4); g.fillRoundedRect(-w / 2 + 2, -h / 2 + 6, w, h, 16);
  g.fillStyle(locked ? 0x221d3a : tint(el.color, -0.55), 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
  if (!locked) {
    g.fillStyle(el.color, 0.35); g.fillCircle(0, -h * 0.12, w * 0.42);
    g.fillStyle(0xffffff, 0.08); g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.4, 12);
  }
  g.fillStyle(0x000000, 0.55); g.fillRoundedRect(-w / 2, h / 2 - (compact ? 46 : 70), w, compact ? 46 : 70, { tl: 0, tr: 0, bl: 16, br: 16 });
  g.lineStyle(selected ? 5 : 3, selected ? 0x7dff8a : locked ? 0x4a4466 : rar.color, 1);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
  c.add(g);

  const img = scene.add.image(0, -h * 0.1, `hero_${def.id}`);
  const scale = Math.min((w * 0.95) / img.width, (h * (compact ? 0.78 : 0.72)) / img.height);
  img.setScale(scale);
  if (locked) img.setTint(0x4a4466).setAlpha(0.8);
  c.add(img);

  // nhãn độ hiếm + nguyên tố
  const rarTag = scene.add.graphics();
  rarTag.fillStyle(locked ? 0x4a4466 : rar.color, 1); rarTag.fillRoundedRect(-w / 2 + 6, -h / 2 + 6, 46, 24, 8);
  rarTag.lineStyle(2, 0x1a1030, 1); rarTag.strokeRoundedRect(-w / 2 + 6, -h / 2 + 6, 46, 24, 8);
  c.add(rarTag);
  c.add(txt(scene, -w / 2 + 29, -h / 2 + 18, def.rarity, 15, '#ffffff'));
  c.add(scene.add.image(w / 2 - 20, -h / 2 + 20, `element_${def.element}`).setDisplaySize(28, 28));

  if (locked) {
    c.add(scene.add.image(0, -h * 0.1, 'icon_lock').setDisplaySize(52, 52));
    c.add(txt(scene, 0, h / 2 - 46, def.name, compact ? 17 : 21, '#9a94b8'));
    c.add(txt(scene, 0, h / 2 - 20, 'Chưa sở hữu', 15, '#7a7496'));
  } else if (compact) {
    c.add(txt(scene, 0, h / 2 - 34, def.name, 17, '#ffffff'));
    c.add(txt(scene, 0, h / 2 - 13, `Lv ${owned.level}`, 15, '#ffd75e'));
  } else {
    c.add(txt(scene, 0, h / 2 - 54, def.name, 22, '#ffffff'));
    c.add(txt(scene, -w / 2 + 12, h / 2 - 22, `Lv ${owned.level}`, 17, '#ffd75e', { originX: 0 }));
    c.add(starRow(scene, w / 2 - 54, h / 2 - 22, owned.stars, 5, 18));
  }
  if (selected) {
    const tick = scene.add.graphics();
    tick.fillStyle(0x2fbf5a, 1); tick.fillCircle(w / 2 - 18, h / 2 - (compact ? 62 : 90), 14);
    tick.lineStyle(4, 0xffffff, 1);
    tick.beginPath();
    const ty = h / 2 - (compact ? 62 : 90);
    tick.moveTo(w / 2 - 25, ty); tick.lineTo(w / 2 - 19, ty + 6); tick.lineTo(w / 2 - 10, ty - 5); tick.strokePath();
    c.add(tick);
  }
  c.setSize(w, h);
  return c;
}
