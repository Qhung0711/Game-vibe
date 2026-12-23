import Phaser from 'phaser';
import { ProgressBar, txt, floatText, burst } from '../ui/UIKit.js';
import { TEXT } from '../ui/Theme.js';
import AudioSystem from '../systems/AudioSystem.js';
import HeroRig from '../heroes/rig/HeroRig.js';
import { getHeroDef } from '../data/heroes.js';
import { projectile, meleeHit, castSkill, soulRelease, skillBanner } from './fx/SkillFX.js';

/**
 * Phát lại kết quả từ BattleSimulator bằng hoạt ảnh.
 * Anh hùng: HeroRig với đủ Idle/Attack/Skill/Hit/Death. Quái: sprite + tween.
 * Địch ở phía trên, đội ta phía dưới (phù hợp màn hình dọc).
 */
const RANGED = { mage: 'orb', archer: 'arrow' };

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
    const enemyScale = Phaser.Math.Clamp(this.rect.height / 1600, 0.45, 0.66);
    const rigScale = Phaser.Math.Clamp(this.rect.height / 1750, 0.48, 0.64);
    for (const u of this.result.units) {
      const p = this.positionFor(u.side, u.index, counts[u.side]);
      const c = s.add.container(p.x, p.y);
      let body, height, rig = null;
      if (u.heroId) {
        // hạt hào quang chỉ bật cho tối đa 3 anh hùng hàng trước để tối ưu
        rig = new HeroRig(s, 0, 0, u.heroId, { scale: rigScale, aura: u.index < 3 });
        rig.play('summon'); // xuất hiện khi vào trận
        body = rig;
        height = 290 * rigScale;
      } else {
        const shadow = s.add.ellipse(0, 0, 110 * enemyScale * 1.6, 26 * enemyScale * 1.6, 0x000000, 0.3);
        body = s.add.image(0, 0, u.texture).setOrigin(0.5, 0.92).setScale(enemyScale).setFlipX(true);
        c.add(shadow);
        height = body.displayHeight;
        s.tweens.add({ targets: body, scaleY: enemyScale * 1.03, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      const barY = -height * 0.98;
      const hp = new ProgressBar(s, 0, barY, 110, 14, u.side === 'hero' ? 0x4fdc6a : 0xff5a5a);
      const name = txt(s, 0, barY - 20, u.name, 16, u.side === 'hero' ? '#ffffff' : '#ffd0d0');
      c.add([body, hp, name]);
      this.root.add(c);
      this.views.set(u.id, { c, body, rig, hp, name, unit: u, home: { x: p.x, y: p.y }, height, baseScale: enemyScale });
    }
    this.root.sort('y');
  }

  chest(v) {
    return { x: v.c.x, y: v.c.y - v.height * 0.5 };
  }

  setSpeed(v) {
    this.speed = v;
    this.scene.tweens.timeScale = v;
    this.scene.time.timeScale = v;
  }

  wait(ms) { return new Promise((res) => this.scene.time.delayedCall(ms, res)); }
  tween(cfg) { return new Promise((res) => this.scene.tweens.add({ ...cfg, onComplete: res })); }

  async play(onRound) {
    await this.wait(400);
    for (const ev of this.result.events) {
      if (!this.scene.sys.isActive()) return null;
      if (this.skipped) { this.applyInstant(ev); continue; }
      if (ev.type === 'round') { onRound?.(ev.round); continue; }
      if (ev.type === 'attack') await this.animAttack(ev);
      else if (ev.type === 'skill') await this.animSkill(ev);
      else if (ev.type === 'heal') await this.animHeal(ev);
    }
    this.finished = true;
    this.setSpeed(1);
    return this.result.winner;
  }

  skip() { this.skipped = true; }

  applyInstant(ev) {
    const setHp = (id, hp, killed) => {
      const t = this.views.get(id);
      t.hp.setValue(hp / t.unit.maxHp);
      if (killed) this.markDead(t, true);
    };
    if (ev.type === 'attack' || ev.type === 'heal') setHp(ev.tgt, ev.hp, ev.killed);
    if (ev.type === 'skill') {
      ev.hits.forEach((h) => setHp(h.tgt, h.hp, h.killed));
      ev.heals.forEach((h) => setHp(h.tgt, h.hp, false));
    }
  }

  markDead(t, instant = false) {
    if (t.dead) return;
    t.dead = true;
    t.hp.setVisible(false); t.name.setAlpha(0.4);
    if (instant) { t.body.setAlpha(0.15); return; }
    if (t.rig) {
      t.rig.play('death', { onEvent: (e) => { if (e === 'soul') soulRelease(this.scene, t.c.x, t.c.y - t.height * 0.5); } });
    } else {
      burst(this.scene, t.c.x, t.c.y - t.height * 0.4, 0x9a8ab0, 10);
      this.scene.tweens.add({ targets: t.body, alpha: 0.12, scaleX: t.baseScale * 0.7, scaleY: t.baseScale * 0.5, y: 10, duration: 420 });
    }
  }

  async animAttack(ev) {
    const a = this.views.get(ev.src);
    const t = this.views.get(ev.tgt);
    const s = this.scene;
    this.root.bringToTop(a.c);
    if (a.rig) {
      const kind = RANGED[a.unit.role];
      if (kind) {
        let shot = null;
        await a.rig.play('attack', {
          onEvent: (e) => { if (e === 'impact') shot = projectile(s, kind, { x: a.c.x + 30, y: a.c.y - a.height * 0.6 }, this.chest(t)).then(() => this.impact(t, ev, a.unit.role)); }
        });
        if (shot) await shot;
      } else {
        const dx = (t.c.x - a.c.x), dy = (t.c.y - a.c.y);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.max(0, dist - 90) / dist;
        const dur = a.rig.clips.attack.dur;
        this.tween({ targets: a.c, x: a.home.x + dx * reach, y: a.home.y + dy * reach, duration: dur * 0.45, ease: 'Quad.easeOut' });
        await a.rig.play('attack', { onEvent: (e) => { if (e === 'impact') { meleeHit(s, a.unit.role, this.chest(t).x, this.chest(t).y); this.impact(t, ev, a.unit.role); } } });
        await this.tween({ targets: a.c, x: a.home.x, y: a.home.y, duration: 200, ease: 'Quad.easeInOut' });
      }
    } else {
      // quái: lao tới / bắn
      const ranged = a.unit.role === 'mage';
      if (ranged) {
        await this.tween({ targets: a.body, scaleX: a.baseScale * 1.1, duration: 90, yoyo: true });
        await projectile(s, 'enemy', this.chest(a), this.chest(t));
        this.impact(t, ev);
      } else {
        const dx = (t.c.x - a.c.x) * 0.7, dy = (t.c.y - a.c.y) * 0.7;
        await this.tween({ targets: a.c, x: a.home.x + dx, y: a.home.y + dy, duration: 170, ease: 'Quad.easeIn' });
        this.impact(t, ev);
        await this.tween({ targets: a.c, x: a.home.x, y: a.home.y, duration: 170, ease: 'Quad.easeOut' });
      }
    }
    await this.wait(80);
  }

  async animSkill(ev) {
    const a = this.views.get(ev.src);
    const s = this.scene;
    const def = getHeroDef(a.unit.heroId);
    const targets = ev.hits.map((h) => this.views.get(h.tgt));
    const allies = ev.heals.map((h) => this.views.get(h.tgt));
    this.root.bringToTop(a.c);
    skillBanner(s, a.c.x, a.c.y - a.height - 30, def?.skill?.name || 'Kỹ năng');
    AudioSystem.play('summon');
    let done = null;
    await a.rig.play('skill', {
      onEvent: (e) => {
        if (e === 'vanish' && targets[0]) {
          // Shadow: dịch chuyển ra sau lưng mục tiêu
          const t = targets[0];
          a.c.setPosition(t.c.x - 70, t.c.y + 30);
        }
        if (e === 'impact') {
          done = castSkill(s, ev.role, this.chest(a), targets.map((t) => this.chest(t)), allies.map((t) => this.chest(t)), (i) => {
            const h = ev.hits[i];
            if (h) this.impact(targets[i], h, ev.role);
          }).then(() => {
            ev.heals.forEach((h, i) => {
              const v = allies[i];
              if (!v) return;
              v.hp.setValue(h.hp / v.unit.maxHp);
              floatText(s, v.c.x, v.c.y - v.height * 0.8, `+${h.amount}`, TEXT.green, 26);
              burst(s, v.c.x, v.c.y - v.height * 0.5, 0x7dff8a, 8);
            });
            if (ev.heals.length) AudioSystem.play('heal');
          });
        }
      }
    });
    if (done) await done;
    if (a.c.x !== a.home.x || a.c.y !== a.home.y) {
      await this.tween({ targets: a.c, alpha: 0, duration: 120 });
      a.c.setPosition(a.home.x, a.home.y);
      await this.tween({ targets: a.c, alpha: 1, duration: 160 });
    }
    await this.wait(120);
  }

  impact(t, ev) {
    const s = this.scene;
    AudioSystem.play('hit');
    if (t.rig) {
      t.rig.flash(0xffffff, 80);
      if (!ev.killed) t.rig.play('hit');
    } else {
      t.body.setTintFill(0xffffff);
      s.time.delayedCall(70, () => t.body.active && t.body.clearTint());
      s.tweens.add({ targets: t.body, x: { from: -8, to: 0 }, duration: 120, ease: 'Bounce.easeOut' });
    }
    t.hp.setValue(ev.hp / t.unit.maxHp);
    const label = ev.crit ? `${ev.dmg}!` : `${ev.dmg}`;
    floatText(s, t.c.x + Phaser.Math.Between(-20, 20), t.c.y - t.height * 0.75, label, ev.crit ? '#ffe14d' : '#ff6b6b', ev.crit ? 34 : 26);
    if (ev.crit) burst(s, t.c.x, t.c.y - t.height * 0.5, 0xffd34d, 8);
    if (ev.killed) this.markDead(t);
  }

  async animHeal(ev) {
    const a = this.views.get(ev.src);
    const t = this.views.get(ev.tgt);
    const s = this.scene;
    AudioSystem.play('heal');
    await this.tween({ targets: a.body, y: -14, duration: 140, yoyo: true });
    burst(s, t.c.x, t.c.y - 60, 0x7dff8a, 10);
    t.hp.setValue(ev.hp / t.unit.maxHp);
    floatText(s, t.c.x, t.c.y - t.height * 0.7, `+${ev.amount}`, TEXT.green, 26);
    await this.wait(260);
  }

  destroy() {
    this.setSpeed(1);
    this.root.destroy();
  }
}
