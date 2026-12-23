import Phaser from 'phaser';
import { HERO_ART } from '../art/index.js';
import { PART_META } from '../HeroTextureBuilder.js';
import { SKELETON, ART_RES, DEFAULT_REST, deg } from './RigConfig.js';
import { buildClips, samplePose, BASE_POSE } from './clips.js';
import { getHeroDef } from '../../data/heroes.js';
import { createAuraEmitter } from '../../assets/AuraParticles.js';

/**
 * Nhân vật ghép từ nhiều bộ phận (cutout animation): thân, đầu, 2 tay, 2 chân, áo choàng, vũ khí.
 * Animation: idle / attack / skill / hit / death / summon – nội suy keyframe trong update,
 * không tạo tween cho từng bộ phận (nhẹ khi có nhiều nhân vật cùng lúc).
 */
export default class HeroRig extends Phaser.GameObjects.Container {
  constructor(scene, x, y, heroId, opts = {}) {
    super(scene, x, y);
    this.heroId = heroId;
    this.def = getHeroDef(heroId);
    this.art = HERO_ART[heroId];
    this.rest = { ...BASE_POSE, ...DEFAULT_REST, ...(this.art.rest || {}) };
    if (this.art.rig?.hover) this.rest.ry = -6;
    this.clips = buildClips(this.def.role, this.rest);
    this.pose = { ...this.rest };
    this.images = [];
    this.speed = 1;
    this.paused = false;
    this.hoverT = Math.random() * 10;

    this.shadowEll = scene.add.ellipse(0, 0, 120, 24, 0x000000, 0.32);
    this.add(this.shadowEll);
    this.inner = scene.add.container(0, 0);
    this.add(this.inner);
    this.build(opts);
    this.setScale(opts.scale ?? 1);
    scene.add.existing(this);

    this.play('idle');
    this._onUpdate = (t, dt) => this.tick(dt);
    scene.events.on('update', this._onUpdate);
    this.once('destroy', () => scene.events.off('update', this._onUpdate));
  }

  part(name) {
    const m = PART_META[`${this.heroId}:${name}`];
    if (!m) return null;
    const img = this.scene.add.image(0, 0, m.key).setOrigin(m.ax / m.w, m.ay / m.h).setScale(1 / ART_RES);
    this.images.push(img);
    return img;
  }

  build(opts) {
    const s = this.scene, S = SKELETON, art = this.art;
    const fx = art.fx || {};
    // hào quang phía sau
    this.aura = s.add.image(0, -130, 'fx_glow').setTint(fx.glow ?? 0xffffff).setBlendMode(Phaser.BlendModes.ADD).setScale(1.1, 1.5).setAlpha(0.25);
    this.inner.add(this.aura);
    if (opts.aura !== false && fx.aura) {
      this.emitterBack = createAuraEmitter(s, fx.aura, fx.color, 'back');
      if (this.emitterBack) this.inner.add(this.emitterBack);
    }
    this.backC = s.add.container(S.body.x + S.back.x, S.body.y + S.back.y);
    const back = this.part('back');
    if (back) this.backC.add(back);
    this.inner.add(this.backC);
    this.legB = this.part('legB').setPosition(S.legB.x, S.legB.y);
    this.legF = this.part('legF').setPosition(S.legF.x, S.legF.y);
    this.inner.add([this.legB, this.legF]);

    this.bodyC = s.add.container(S.body.x, S.body.y);
    this.inner.add(this.bodyC);
    // tay sau + vật cầm tay phụ
    this.armB = s.add.container(S.armB.x, S.armB.y);
    const held = this.part(PART_META[`${this.heroId}:offhand`] ? 'offhand' : 'weaponB');
    const armBImg = this.part('armB');
    if (held) held.setPosition(S.hand.x, S.hand.y);
    if (held && !art.rig?.offhandOver) this.armB.add(held);
    this.armB.add(armBImg);
    if (held && art.rig?.offhandOver) this.armB.add(held);
    this.heldB = held;
    // tay trước + vũ khí
    this.armF = s.add.container(S.armF.x, S.armF.y);
    this.weapon = this.part('weapon');
    if (this.weapon) { this.weapon.setPosition(S.hand.x, S.hand.y); this.armF.add(this.weapon); }
    this.armF.add(this.part('armF'));
    this.torso = this.part('torso');
    this.headC = s.add.container(S.head.x, S.head.y);
    this.headC.add(this.part('head'));
    if (art.rig?.armBackInFront) this.bodyC.add([this.torso, this.armB, this.headC, this.armF]);
    else this.bodyC.add([this.armB, this.torso, this.headC, this.armF]);

    this.fxFront = s.add.container(0, 0);
    this.inner.add(this.fxFront);
    if (opts.aura !== false && fx.aura) {
      this.emitterFront = createAuraEmitter(s, fx.aura, fx.color, 'front');
      if (this.emitterFront) this.fxFront.add(this.emitterFront);
    }
  }

  /** Phát animation. Trả về Promise khi kết thúc (idle lặp vô hạn nên trả về ngay). */
  play(name, { onEvent = null, speed = 1 } = {}) {
    const clip = this.clips[name];
    if (!clip) return Promise.resolve();
    if (this.current?.resolve) this.current.resolve();
    return new Promise((resolve) => {
      this.current = { name, clip, t: 0, onEvent, fired: new Set(), resolve: clip.loop ? null : resolve, speed };
      if (clip.loop) resolve();
    });
  }

  tick(dt) {
    if (!this.active || this.paused || !this.current) return;
    if (!this.visible) return;
    const c = this.current;
    const ts = this.scene.time.timeScale || 1;
    c.t += dt * this.speed * c.speed * ts;
    const clip = c.clip;
    let u = c.t / clip.dur;
    // sự kiện trong clip
    for (const ev of ['impact', 'vanish', 'appear', 'soul']) {
      if (clip[ev] !== undefined && u >= clip[ev] && !c.fired.has(ev)) {
        c.fired.add(ev);
        c.onEvent?.(ev, this);
      }
    }
    if (u >= 1) {
      if (clip.loop) { c.t %= clip.dur; u = c.t / clip.dur; }
      else if (clip.hold) { u = 1; }
      else {
        const res = c.resolve;
        this.current = null;
        this.play('idle');
        res?.();
        return;
      }
    }
    samplePose(clip, this.rest, Math.min(1, u), this.pose);
    if (clip.hold && u >= 1 && c.resolve) { const r = c.resolve; c.resolve = null; r(); }
    this.hoverT += dt / 1000;
    this.applyPose(this.pose);
  }

  applyPose(p) {
    const S = SKELETON;
    const hover = this.art.rig?.hover ? Math.sin(this.hoverT * 2.2) * 3 : 0;
    this.inner.setPosition(p.rx, p.ry + hover);
    this.inner.rotation = deg(p.rr);
    this.inner.alpha = p.ra;
    this.inner.setScale(p.rs);
    this.bodyC.setPosition(S.body.x + p.bx, S.body.y + p.by);
    this.bodyC.rotation = deg(p.br);
    this.bodyC.scaleY = p.bsy;
    this.backC.setPosition(S.body.x + S.back.x + p.bx, S.body.y + S.back.y * p.bsy + p.by);
    this.backC.rotation = deg(p.br + p.cr);
    this.headC.rotation = deg(p.hr);
    this.armF.rotation = deg(p.af);
    this.armB.rotation = deg(p.ab);
    if (this.weapon) this.weapon.rotation = deg(p.wf);
    if (this.heldB) this.heldB.rotation = deg(p.wb);
    this.legB.rotation = deg(p.ll);
    this.legF.rotation = deg(p.lf);
    this.aura.setAlpha(Math.min(0.9, 0.18 * p.glow));
    this.aura.setScale(1 + p.glow * 0.08, 1.4 + p.glow * 0.1);
    // bóng đổ co lại khi bay lên
    const lift = Math.max(0, -(p.ry + hover));
    this.shadowEll.setScale(Math.max(0.4, 1 - lift / 120) * p.rs).setAlpha(p.ra);
  }

  /** Nháy màu khi trúng đòn. */
  flash(color = 0xffffff, ms = 90) {
    for (const img of this.images) img.setTintFill(color);
    this.scene.time.delayedCall(ms, () => { if (this.active) for (const img of this.images) img.clearTint(); });
  }

  setPaused(v) { this.paused = v; return this; }

  /** Trạng thái chết giữ nguyên tư thế cuối; gọi revive để hồi sinh. */
  revive() { return this.play('summon'); }
}
