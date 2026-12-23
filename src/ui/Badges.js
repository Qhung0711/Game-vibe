import Phaser from 'phaser';
import { RARITIES, CLASSES } from '../data/elements.js';
import { txt } from './UIKit.js';
import { tint } from '../utils/color.js';

/**
 * Bộ huy hiệu đồng nhất phong cách: Rarity, Level, Star, Class, Skill, Equipment.
 */

/** Huy hiệu độ hiếm hình viên ngọc lục giác. size: 'sm' (chữ cái) | 'md' | 'lg'. */
export function rarityBadge(scene, x, y, rarity, { size = 'md' } = {}) {
  const r = RARITIES[rarity];
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const label = size === 'sm' ? r.short : r.name.toUpperCase();
  const fsz = size === 'sm' ? 16 : size === 'lg' ? 22 : 15;
  const t = txt(scene, 0, 0, label, fsz, '#ffffff', { strokeThickness: 4 });
  const w = size === 'sm' ? 30 : t.width + 30, h = size === 'sm' ? 30 : size === 'lg' ? 38 : 28;
  const pts = [[-w / 2, 0], [-w / 2 + h / 2.4, -h / 2], [w / 2 - h / 2.4, -h / 2], [w / 2, 0], [w / 2 - h / 2.4, h / 2], [-w / 2 + h / 2.4, h / 2]];
  const draw = (col) => {
    g.fillStyle(0x000000, 0.45); g.fillPoints(pts.map(([px, py]) => new Phaser.Math.Vector2(px + 1, py + 3)), true);
    g.fillStyle(tint(col, -0.35), 1); g.fillPoints(pts.map(([px, py]) => new Phaser.Math.Vector2(px, py)), true);
    g.fillStyle(col, 1); g.fillPoints(pts.map(([px, py]) => new Phaser.Math.Vector2(px * 0.92, py * 0.8 - 1)), true);
    g.fillStyle(0xffffff, 0.3); g.fillRect(-w / 2 + h / 2.4, -h / 2 + 3, w - h / 1.2, h * 0.22);
    g.lineStyle(2, 0x140a1c, 1); g.strokePoints(pts.map(([px, py]) => new Phaser.Math.Vector2(px, py)), true);
    g.lineStyle(1.5, r.light, 0.9); g.strokePoints(pts.map(([px, py]) => new Phaser.Math.Vector2(px * 0.9, py * 0.75)), true);
  };
  draw(r.color);
  c.add([g, t]);
  if (rarity === 'mythic') {
    // Mythic: màu đỏ-vàng chuyển động
    const shine = scene.add.image(0, 0, 'fx_glow').setTint(0xffd65c).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(w * 1.4, h * 1.8).setAlpha(0.3);
    c.addAt(shine, 0);
    scene.tweens.add({ targets: shine, alpha: 0.7, duration: 700, yoyo: true, repeat: -1 });
  }
  c.setSize(w, h);
  return c;
}

/** Huy hiệu cấp độ hình khiên. */
export function levelBadge(scene, x, y, level, { size = 1 } = {}) {
  const c = scene.add.container(x, y).setScale(size);
  const g = scene.add.graphics();
  const pts = [[-22, -16], [22, -16], [22, 6], [0, 20], [-22, 6]].map(([a, b]) => new Phaser.Math.Vector2(a, b));
  g.fillStyle(0x000000, 0.45); g.fillPoints(pts.map((p) => new Phaser.Math.Vector2(p.x + 1, p.y + 3)), true);
  g.fillStyle(0x2a1f5e, 1); g.fillPoints(pts, true);
  g.fillStyle(0xffffff, 0.12); g.fillRect(-19, -13, 38, 8);
  g.lineStyle(3, 0xf4c95d, 1); g.strokePoints(pts, true);
  c.add(g);
  c.add(txt(scene, 0, -9, 'LV', 10, '#ffd75e', { strokeThickness: 3 }));
  c.add(txt(scene, 0, 4, String(level), 17, '#ffffff', { strokeThickness: 4 }));
  return c;
}

/** Huy hiệu sao trên nền viên thuốc tối. */
export function starBadge(scene, x, y, stars, { max = 5, size = 20, backing = true } = {}) {
  const c = scene.add.container(x, y);
  const step = size * 0.86;
  const total = max * step;
  if (backing) {
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.5); g.fillRoundedRect(-total / 2 - 6, -size / 2 - 3, total + 12, size + 6, (size + 6) / 2);
    c.add(g);
  }
  for (let i = 0; i < max; i++) {
    const on = i < stars;
    const img = scene.add.image(-total / 2 + step * (i + 0.5), 0, on ? 'icon_star' : 'icon_star_empty').setDisplaySize(size, size);
    if (on && stars >= 5) img.setTint(0xffb0a0); // 5 sao: ánh đỏ thần thoại
    c.add(img);
  }
  return c;
}

/** Huy hiệu hệ phái tròn. */
export function classBadge(scene, x, y, role, { size = 40 } = {}) {
  const cls = CLASSES[role];
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.45); g.fillCircle(1, 3, size / 2);
  g.fillStyle(0x1b1238, 1); g.fillCircle(0, 0, size / 2);
  g.lineStyle(2.5, cls ? cls.color : 0xffffff, 1); g.strokeCircle(0, 0, size / 2 - 1);
  c.add(g);
  if (cls) c.add(scene.add.image(0, 0, `class_${role}`).setDisplaySize(size * 0.86, size * 0.86));
  return c;
}

/** Ô kỹ năng (khung vàng bo góc). */
export function skillIcon(scene, x, y, heroId, { size = 72 } = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.45); g.fillRoundedRect(-size / 2 + 2, -size / 2 + 4, size, size, size * 0.2);
  g.fillStyle(0xb9862a, 1); g.fillRoundedRect(-size / 2, -size / 2, size, size, size * 0.2);
  c.add(g);
  c.add(scene.add.image(0, 0, `skill_${heroId}`).setDisplaySize(size * 0.9, size * 0.9));
  const rim = scene.add.graphics();
  rim.lineStyle(3, 0xffe08a, 1); rim.strokeRoundedRect(-size / 2, -size / 2, size, size, size * 0.2);
  rim.lineStyle(1.5, 0x140a1c, 1); rim.strokeRoundedRect(-size / 2 + 3, -size / 2 + 3, size - 6, size - 6, size * 0.17);
  c.add(rim);
  return c;
}

/** Ô trang bị có khung màu theo độ hiếm. */
export function equipmentIcon(scene, x, y, itemDef, { size = 76 } = {}) {
  const r = RARITIES[itemDef.rarity] || RARITIES.common;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.45); g.fillRoundedRect(-size / 2 + 2, -size / 2 + 4, size, size, 14);
  g.fillStyle(tint(r.color, -0.6), 1); g.fillRoundedRect(-size / 2, -size / 2, size, size, 14);
  g.fillStyle(r.color, 0.25); g.fillCircle(0, -4, size * 0.36);
  g.lineStyle(3.5, r.color, 1); g.strokeRoundedRect(-size / 2, -size / 2, size, size, 14);
  g.lineStyle(1.5, r.light, 0.7); g.strokeRoundedRect(-size / 2 + 4, -size / 2 + 4, size - 8, size - 8, 11);
  c.add(g);
  c.add(scene.add.image(0, 0, itemDef.icon).setDisplaySize(size * 0.86, size * 0.86));
  return c;
}
