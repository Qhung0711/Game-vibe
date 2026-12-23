import Phaser from 'phaser';
import { burst, floatText } from '../../ui/UIKit.js';

/**
 * Hiệu ứng kỹ năng & đạn bay trong trận (dùng lại texture fx_* chung).
 * Mọi hàm trả về Promise để BattleArena đồng bộ thời điểm gây sát thương.
 */
let D = 70; // depth hiệu ứng

/** Cho phép phát hiệu ứng phía trên hộp thoại (xem trước animation trong Hero Detail). */
export function setFxDepth(d = 70) { D = d; }

const wait = (scene, ms) => new Promise((r) => scene.time.delayedCall(ms, r));
const tw = (scene, cfg) => new Promise((r) => scene.tweens.add({ ...cfg, onComplete: r }));

function img(scene, x, y, key, tint, add = true) {
  const o = scene.add.image(x, y, key).setDepth(D);
  if (tint !== undefined) o.setTint(tint);
  if (add) o.setBlendMode(Phaser.BlendModes.ADD);
  return o;
}

export function slash(scene, x, y, color, { scale = 1, angle = -20 } = {}) {
  const s = img(scene, x, y, 'fx_slash', color).setScale(0.5 * scale, 0.6 * scale).setAngle(angle).setAlpha(1);
  scene.tweens.add({ targets: s, scaleX: 1.25 * scale, scaleY: 0.9 * scale, alpha: 0, duration: 320, ease: 'Cubic.easeOut', onComplete: () => s.destroy() });
}

export function ring(scene, x, y, color, scale = 1) {
  const r = img(scene, x, y, 'fx_ring', color).setScale(0.2 * scale);
  scene.tweens.add({ targets: r, scale: 1.3 * scale, alpha: 0, duration: 450, ease: 'Cubic.easeOut', onComplete: () => r.destroy() });
}

function puff(scene, x, y, color = 0x2a1a44, n = 5) {
  for (let i = 0; i < n; i++) {
    const p = scene.add.image(x + Phaser.Math.Between(-30, 30), y + Phaser.Math.Between(-30, 20), 'fx_smoke').setTint(color).setAlpha(0.8).setScale(0.5).setDepth(D);
    scene.tweens.add({ targets: p, scale: 1.4, alpha: 0, y: p.y - 30, duration: 600 + i * 60, onComplete: () => p.destroy() });
  }
}

/** Đạn bay của đòn đánh thường. kind: arrow | orb | soul | enemy */
export async function projectile(scene, kind, from, to) {
  const ang = Phaser.Math.Angle.Between(from.x, from.y, to.x, to.y);
  let o;
  if (kind === 'arrow') o = img(scene, from.x, from.y, 'fx_arrow', 0xb8ff9a).setRotation(ang).setScale(0.9);
  else if (kind === 'soul') o = img(scene, from.x, from.y, 'fx_soul', 0x6dffd8).setRotation(ang + Math.PI / 2).setScale(0.9);
  else if (kind === 'orb') { o = img(scene, from.x, from.y, 'fx_glow', 0xb46bff).setScale(0.22); }
  else o = img(scene, from.x, from.y, 'fx_spark', 0xff9a7a).setScale(1.3);
  const trail = scene.time.addEvent({
    delay: 40, repeat: 8, callback: () => {
      const t = img(scene, o.x, o.y, 'fx_spark', kind === 'arrow' ? 0x9dff7a : kind === 'soul' ? 0x6dffd8 : 0xc38bff).setScale(0.6);
      scene.tweens.add({ targets: t, alpha: 0, scale: 0.1, duration: 300, onComplete: () => t.destroy() });
    }
  });
  await tw(scene, { targets: o, x: to.x, y: to.y, duration: kind === 'arrow' ? 200 : 260, ease: kind === 'arrow' ? 'Linear' : 'Quad.easeIn' });
  trail.remove();
  o.destroy();
}

/** Hiệu ứng chém cận chiến theo hệ phái. */
export function meleeHit(scene, role, x, y) {
  const color = { warrior: 0xff8a2a, paladin: 0xffe08a, assassin: 0xc05cff, necromancer: 0x6dffd8 }[role] || 0xffffff;
  slash(scene, x, y, color, { angle: role === 'assassin' ? 35 : -25 });
  if (role === 'assassin') slash(scene, x, y, color, { angle: -35, scale: 0.9 });
}

/**
 * Kỹ năng theo hệ phái. caster/targets/allies: {x, y} (toạ độ ngực).
 * onHit(i) được gọi khi hiệu ứng chạm mục tiêu thứ i.
 */
export async function castSkill(scene, role, caster, targets, allies, onHit) {
  const cam = scene.cameras.main;
  switch (role) {
    case 'warrior': {
      const t = targets[0];
      slash(scene, t.x, t.y, 0xff6a1a, { scale: 1.8, angle: -30 });
      slash(scene, t.x, t.y, 0xffd34a, { scale: 1.3, angle: -30 });
      burst(scene, t.x, t.y, 0xff7a1f, 22, D + 1);
      ring(scene, t.x, t.y, 0xff6a1a, 1.4);
      cam.shake(200, 0.008);
      onHit(0);
      break;
    }
    case 'mage': {
      const rune = img(scene, caster.x, caster.y + 60, 'fx_rune', 0xc38bff).setScale(0.5, 0.2).setAlpha(0.9);
      scene.tweens.add({ targets: rune, angle: 180, alpha: 0, duration: 1100, onComplete: () => rune.destroy() });
      await Promise.all(targets.map(async (t, i) => {
        await wait(scene, i * 90);
        const star = img(scene, t.x + 60, t.y - 260, 'fx_star4', 0xe0c8ff).setScale(1.4);
        const glow = img(scene, star.x, star.y, 'fx_glow', 0x9b6bff).setScale(0.3);
        await Promise.all([
          tw(scene, { targets: star, x: t.x, y: t.y, angle: 360, duration: 320, ease: 'Quad.easeIn' }),
          tw(scene, { targets: glow, x: t.x, y: t.y, duration: 320, ease: 'Quad.easeIn' })
        ]);
        star.destroy(); glow.destroy();
        burst(scene, t.x, t.y, 0xc38bff, 12, D + 1);
        ring(scene, t.x, t.y, 0x7ff3ff, 1);
        onHit(i);
      }));
      break;
    }
    case 'archer': {
      const arrow = img(scene, caster.x, caster.y, 'fx_arrow', 0xb8ff9a).setScale(1.6, 1.3);
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        arrow.setRotation(Phaser.Math.Angle.Between(arrow.x, arrow.y, t.x, t.y));
        await tw(scene, { targets: arrow, x: t.x, y: t.y, duration: 170 });
        burst(scene, t.x, t.y, 0x9dff7a, 12, D + 1);
        onHit(i);
      }
      await tw(scene, { targets: arrow, alpha: 0, x: arrow.x + Math.cos(arrow.rotation) * 120, y: arrow.y + Math.sin(arrow.rotation) * 120, duration: 200 });
      arrow.destroy();
      break;
    }
    case 'assassin': {
      const t = targets[0];
      puff(scene, t.x, t.y, 0x2a1a44, 6);
      slash(scene, t.x, t.y, 0xc05cff, { scale: 1.6, angle: 40 });
      slash(scene, t.x, t.y, 0xff3d5a, { scale: 1.6, angle: -40 });
      ring(scene, t.x, t.y, 0xb25cff, 1.2);
      cam.shake(150, 0.006);
      onHit(0);
      break;
    }
    case 'paladin': {
      const rays = img(scene, caster.x, caster.y - 40, 'fx_rays', 0xffd65c).setScale(0.3).setAlpha(0.9);
      scene.tweens.add({ targets: rays, scale: 1.3, angle: 60, alpha: 0, duration: 900, onComplete: () => rays.destroy() });
      for (const a of allies) {
        const b = img(scene, a.x, a.y + 70, 'fx_beam', 0xfff1b0).setOrigin(0.5, 1).setDisplaySize(70, 10);
        scene.tweens.add({ targets: b, displayHeight: 260, alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => b.destroy() });
      }
      await wait(scene, 200);
      const t = targets[0];
      if (t) { slash(scene, t.x, t.y, 0xffe08a, { scale: 1.2 }); burst(scene, t.x, t.y, 0xffe08a, 10, D + 1); onHit(0); }
      break;
    }
    case 'necromancer': {
      const circ = img(scene, caster.x, caster.y + 60, 'fx_rune', 0x6dffd8).setScale(0.45, 0.18).setAlpha(0.9);
      scene.tweens.add({ targets: circ, angle: -180, alpha: 0, duration: 1100, onComplete: () => circ.destroy() });
      await Promise.all(targets.map(async (t, i) => {
        await wait(scene, i * 70);
        const s = img(scene, caster.x, caster.y - 40, 'fx_soul', 0x6dffd8).setScale(1.1);
        const mid = { x: (caster.x + t.x) / 2 + Phaser.Math.Between(-90, 90), y: Math.min(caster.y, t.y) - 80 };
        const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(caster.x, caster.y - 40), new Phaser.Math.Vector2(mid.x, mid.y), new Phaser.Math.Vector2(t.x, t.y));
        const prog = { v: 0 };
        await tw(scene, {
          targets: prog, v: 1, duration: 380, ease: 'Quad.easeIn',
          onUpdate: () => { const p = curve.getPoint(prog.v); const p2 = curve.getPoint(Math.min(1, prog.v + 0.05)); s.setPosition(p.x, p.y).setRotation(Phaser.Math.Angle.Between(p.x, p.y, p2.x, p2.y) + Math.PI / 2); }
        });
        s.destroy();
        burst(scene, t.x, t.y, 0x6dffd8, 10, D + 1);
        onHit(i);
      }));
      break;
    }
    default:
      targets.forEach((t, i) => { burst(scene, t.x, t.y, 0xffffff, 10); onHit(i); });
  }
}

/** Linh hồn bay lên khi anh hùng gục ngã. */
export function soulRelease(scene, x, y, color = 0xbfe8ff) {
  const s = img(scene, x, y, 'fx_soul', color).setScale(0.9).setAlpha(0.9);
  scene.tweens.add({ targets: s, y: y - 120, alpha: 0, duration: 1100, ease: 'Sine.easeOut', onComplete: () => s.destroy() });
  burst(scene, x, y, color, 8, D + 1);
}

/** Tên kỹ năng hiện trên đầu nhân vật. */
export function skillBanner(scene, x, y, name, color = '#ffe08a') {
  const t = floatText(scene, x, y, name, color, 26);
  t.setDepth(D + 5);
  return t;
}
