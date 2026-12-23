import Phaser from 'phaser';
import { RARITIES } from '../../data/elements.js';

/**
 * Hiệu ứng ánh sáng & xuất hiện theo độ hiếm.
 *  - addCardAura: ánh sáng phía sau thẻ (Rare tĩnh, Epic nhịp thở, Legendary tia sáng xoay, Mythic tia kép + tàn lửa)
 *  - playAppear : hiệu ứng triệu hồi/xuất hiện riêng cho từng độ hiếm
 */
export function addCardAura(scene, container, w, h, rarity, { animate = true } = {}) {
  const rar = RARITIES[rarity];
  const objs = [];
  const size = Math.max(w, h);
  if (rarity === 'common') return objs;
  const glow = scene.add.image(0, 0, 'fx_glow').setTint(rar.color).setBlendMode(Phaser.BlendModes.ADD)
    .setDisplaySize(w * 1.55, h * 1.35).setAlpha(rarity === 'rare' ? 0.35 : 0.5);
  objs.push(glow);
  if (animate && rarity !== 'rare') {
    scene.tweens.add({ targets: glow, alpha: rarity === 'epic' ? 0.25 : 0.3, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (rarity === 'legendary' || rarity === 'mythic') {
    const rays = scene.add.image(0, -h * 0.08, 'fx_rays').setTint(rarity === 'mythic' ? 0xff4a3a : 0xffd65c)
      .setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(size * 1.3, size * 1.3).setAlpha(0.45);
    objs.unshift(rays);
    if (animate) scene.tweens.add({ targets: rays, angle: 360, duration: 14000, repeat: -1 });
    if (rarity === 'mythic') {
      const rays2 = scene.add.image(0, -h * 0.08, 'fx_rays').setTint(0xffd65c).setBlendMode(Phaser.BlendModes.ADD)
        .setDisplaySize(size * 1.05, size * 1.05).setAlpha(0.35);
      objs.unshift(rays2);
      if (animate) scene.tweens.add({ targets: rays2, angle: -360, duration: 10000, repeat: -1 });
    }
  }
  container.addAt(objs, 0);
  return objs;
}

/** Lấp lánh nhỏ trên thẻ Legendary/Mythic (trước khung). */
export function addCardTwinkles(scene, container, w, h, rarity) {
  if (rarity !== 'legendary' && rarity !== 'mythic') return [];
  const color = rarity === 'mythic' ? 0xffb07a : 0xfff1b0;
  const pts = [[-w * 0.36, -h * 0.4], [w * 0.38, -h * 0.12], [-w * 0.3, h * 0.12]];
  return pts.map(([x, y], i) => {
    const s = scene.add.image(x, y, 'fx_star4').setTint(color).setBlendMode(Phaser.BlendModes.ADD).setScale(0.2).setAlpha(0);
    scene.tweens.add({ targets: s, alpha: { from: 0, to: 1 }, scale: { from: 0.2, to: 0.75 }, duration: 600, yoyo: true, repeat: -1, delay: i * 700, repeatDelay: 1200 });
    container.add(s);
    return s;
  });
}

function tweenP(scene, cfg) {
  return new Promise((res) => scene.tweens.add({ ...cfg, onComplete: () => { cfg.targets.destroy?.(); res(); } }));
}

function sparks(scene, x, y, color, count, dist, depth, tex = 'fx_spark') {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = dist * (0.5 + Math.random() * 0.7);
    const s = scene.add.image(x, y, tex).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setScale(0.5 + Math.random() * 0.7).setDepth(depth);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, scale: 0.05, duration: 520 + Math.random() * 380, ease: 'Cubic.easeOut', onComplete: () => s.destroy() });
  }
}

/** Hiệu ứng xuất hiện riêng cho từng độ hiếm. scale = kích thước tương đối (1 ≈ ô 150px). */
export function playAppear(scene, x, y, rarity, { scale = 1, depth = 860 } = {}) {
  const rar = RARITIES[rarity] || RARITIES.common;
  const c = rar.color;
  const ps = [];
  const add = (key, tint, blend = true) => {
    const o = scene.add.image(x, y, key).setTint(tint).setDepth(depth);
    if (blend) o.setBlendMode(Phaser.BlendModes.ADD);
    return o;
  };
  // vòng sóng (mọi độ hiếm)
  const ring = add('fx_ring', c).setScale(0.2 * scale);
  ps.push(tweenP(scene, { targets: ring, scale: 1.6 * scale, alpha: 0, duration: 560, ease: 'Cubic.easeOut' }));
  if (rarity === 'common') {
    const puff = add('fx_smoke', 0xd9dee8, false).setScale(0.6 * scale).setAlpha(0.8);
    ps.push(tweenP(scene, { targets: puff, scale: 1.6 * scale, alpha: 0, duration: 520 }));
    sparks(scene, x, y, 0xdfe5ee, 8, 60 * scale, depth);
    return Promise.all(ps);
  }
  // cột sáng
  const beam = add('fx_beam', c).setOrigin(0.5, 1).setPosition(x, y + 40 * scale).setDisplaySize(90 * scale, 10).setAlpha(0.95);
  ps.push(tweenP(scene, { targets: beam, displayHeight: 420 * scale, alpha: 0, duration: 760, ease: 'Cubic.easeOut' }));
  sparks(scene, x, y, c, rarity === 'rare' ? 12 : 18, 90 * scale, depth);
  if (rarity === 'epic' || rarity === 'mythic') {
    const rune = add('fx_rune', c).setScale(0.3 * scale, 0.12 * scale).setPosition(x, y + 34 * scale).setAlpha(0.9);
    ps.push(tweenP(scene, { targets: rune, scaleX: 0.8 * scale, scaleY: 0.32 * scale, angle: 180, alpha: 0, duration: 1000, ease: 'Cubic.easeOut' }));
  }
  if (rarity === 'legendary' || rarity === 'mythic') {
    const rays = add('fx_rays', rarity === 'mythic' ? 0xff4a3a : 0xffd65c).setScale(0.3 * scale).setAlpha(0.9);
    ps.push(tweenP(scene, { targets: rays, scale: 1.8 * scale, angle: 90, alpha: 0, duration: 1100, ease: 'Cubic.easeOut' }));
    const ring2 = add('fx_ring', 0xffffff).setScale(0.1 * scale);
    ps.push(tweenP(scene, { targets: ring2, scale: 2.2 * scale, alpha: 0, duration: 800, delay: 150, ease: 'Cubic.easeOut' }));
    sparks(scene, x, y, 0xfff1b0, 14, 150 * scale, depth, 'fx_star4');
    const cam = scene.cameras.main;
    // chớp sáng nhẹ + rung màn hình (Mythic mạnh hơn Legendary)
    if (rarity === 'mythic') cam.flash(160, 255, 170, 140, false);
    else cam.flash(120, 255, 244, 200, false);
    cam.shake(rarity === 'mythic' ? 320 : 180, rarity === 'mythic' ? 0.01 : 0.005);
  }
  if (rarity === 'mythic') {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const sh = add('fx_shard', i % 2 ? 0xffd65c : 0xff3b4f).setScale(0.6 * scale).setRotation(a + Math.PI / 2);
      ps.push(tweenP(scene, { targets: sh, x: x + Math.cos(a) * 170 * scale, y: y + Math.sin(a) * 170 * scale, alpha: 0, duration: 700, ease: 'Cubic.easeOut' }));
    }
    sparks(scene, x, y, 0xff7a3a, 16, 130 * scale, depth, 'fx_ember');
  }
  return Promise.all(ps);
}
