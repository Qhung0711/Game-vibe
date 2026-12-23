import Phaser from 'phaser';
import { ProgressBar, txt, floatText, burst } from '../ui/UIKit.js';
import { TEXT } from '../ui/Theme.js';
import AudioSystem from '../systems/AudioSystem.js';

/**
 * Phát lại kết quả từ BattleSimulator bằng hoạt ảnh (tween).
 * Địch ở phía trên, đội ta phía dưới (phù hợp màn hình dọc).
 */
export default class BattleArena {
  constructor(scene, rect, result) {
    this.scene = scene;
    this.rect = rect;
    this.result = result;
    this.root = scene.add.container(0, 0).setDepth(50);
    this.views = new Map();
    this.speed = 1;
    this.skipped = false;
    this.finished = false;
    this.buildUnits();
  }

  positionFor(side, index, count) {
    const { x, y, width, height } = this.rect;
    const front = index < 2;
    const rowCount = front ? Math.min(2, count) : Math.max(0, count - 2);
    const posInRow = front ? index : index - 2;
    const spacing = front ? 230 : 200;
    const px = x + width / 2 + (posInRow - (rowCount - 1) / 2) * spacing;
    const mid = y + height * 0.5;
    let py;
    if (side === 'enemy') py = front ? mid - height * 0.06 : mid - height * 0.3;
    else py = front ? mid + height * 0.22 : mid + height * 0.45;
    return { x: px, y: py };
  }

  buildUnits() {
    const s = this.scene;
    const counts = {
      hero: this.result.units.filter((u) => u.side === 'hero').length,
      enemy: this.result.units.filter((u) => u.side === 'enemy').length
    };
    const scale = Phaser.Math.Clamp(this.rect.height / 1700, 0.42, 0.6);
    for (const u of this.result.units) {
      const p = this.positionFor(u.side, u.index, counts[u.side]);
      const c = s.add.container(p.x, p.y);
      const shadow = s.add.ellipse(0, 0, 110 * scale * 1.6, 26 * scale * 1.6, 0x000000, 0.3);
      const img = s.add.image(0, 0, u.texture).setOrigin(0.5, 0.92).setScale(scale);
      if (u.side === 'enemy') img.setFlipX(true);
      const barY = -img.displayHeight * 0.95;
      const hp = new ProgressBar(s, 0, barY, 110, 14, u.side === 'hero' ? 0x4fdc6a : 0xff5a5a);
      const name = txt(s, 0, barY - 20, u.name, 16, u.side === 'hero' ? '#ffffff' : '#ffd0d0');
      c.add([shadow, img, hp, name]);
      this.root.add(c);
      const view = { c, img, hp, unit: u, home: { x: p.x, y: p.y }, baseScale: scale };
      this.views.set(u.id, view);
      // hoạt ảnh thở
      s.tweens.add({ targets: img, scaleY: scale * 1.03, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    this.root.sort('y');
  }

  setSpeed(v) {
    this.speed = v;
    this.scene.tweens.timeScale = v;
    this.scene.time.timeScale = v;
  }

  wait(ms) {
    return new Promise((res) => this.scene.time.delayedCall(ms, res));
  }

  tween(cfg) {
    return new Promise((res) => this.scene.tweens.add({ ...cfg, onComplete: res }));
  }

  async play(onRound) {
    await this.wait(400);
    for (const ev of this.result.events) {
      if (!this.scene.sys.isActive()) return null;
      if (this.skipped) { this.applyInstant(ev); continue; }
      if (ev.type === 'round') { onRound?.(ev.round); continue; }
      if (ev.type === 'attack') await this.animAttack(ev);
      else if (ev.type === 'heal') await this.animHeal(ev);
    }
    this.finished = true;
    this.setSpeed(1);
    return this.result.winner;
  }

  skip() {
    this.skipped = true;
  }

  applyInstant(ev) {
    if (ev.type === 'attack' || ev.type === 'heal') {
      const t = this.views.get(ev.tgt);
      t.hp.setValue(ev.hp / t.unit.maxHp);
      if (ev.killed) t.c.setAlpha(0.15);
    }
  }

  async animAttack(ev) {
    const a = this.views.get(ev.src);
    const t = this.views.get(ev.tgt);
    const s = this.scene;
    const ranged = ['mage', 'archer', 'healer'].includes(a.unit.role);
    if (ranged) {
      const proj = s.add.image(a.c.x, a.c.y - 60, 'fx_spark').setScale(1.4).setDepth(60).setBlendMode(Phaser.BlendModes.ADD)
        .setTint(a.unit.side === 'hero' ? 0x9ad0ff : 0xff9a7a);
      await this.tween({ targets: a.img, scaleX: a.baseScale * 1.1, duration: 90, yoyo: true });
      await this.tween({ targets: proj, x: t.c.x, y: t.c.y - 60, duration: 220, ease: 'Quad.easeIn' });
      proj.destroy();
    } else {
      const dx = (t.c.x - a.c.x) * 0.7, dy = (t.c.y - a.c.y) * 0.7;
      this.root.bringToTop(a.c);
      await this.tween({ targets: a.c, x: a.home.x + dx, y: a.home.y + dy, duration: 170, ease: 'Quad.easeIn' });
    }
    this.impact(t, ev);
    if (!ranged) await this.tween({ targets: a.c, x: a.home.x, y: a.home.y, duration: 170, ease: 'Quad.easeOut' });
    else await this.wait(120);
    if (ev.killed) {
      await this.tween({ targets: t.c, alpha: 0.15, scale: 0.85, duration: 260 });
    }
    await this.wait(60);
  }

  impact(t, ev) {
    const s = this.scene;
    AudioSystem.play('hit');
    t.img.setTintFill(0xffffff);
    s.time.delayedCall(70, () => t.img.clearTint());
    s.tweens.add({ targets: t.img, x: { from: -8, to: 0 }, duration: 120, ease: 'Bounce.easeOut' });
    t.hp.setValue(ev.hp / t.unit.maxHp);
    const label = ev.crit ? `${ev.dmg}!` : `${ev.dmg}`;
    floatText(s, t.c.x + Phaser.Math.Between(-20, 20), t.c.y - t.img.displayHeight * 0.7, label, ev.crit ? '#ffe14d' : '#ff6b6b', ev.crit ? 34 : 26);
    if (ev.crit) burst(s, t.c.x, t.c.y - 60, 0xffd34d, 8);
  }

  async animHeal(ev) {
    const a = this.views.get(ev.src);
    const t = this.views.get(ev.tgt);
    const s = this.scene;
    AudioSystem.play('heal');
    await this.tween({ targets: a.img, y: -14, duration: 140, yoyo: true });
    burst(s, t.c.x, t.c.y - 60, 0x7dff8a, 10);
    t.hp.setValue(ev.hp / t.unit.maxHp);
    floatText(s, t.c.x, t.c.y - t.img.displayHeight * 0.7, `+${ev.amount}`, TEXT.green, 26);
    await this.wait(260);
  }

  destroy() {
    this.setSpeed(1);
    this.root.destroy();
  }
}
