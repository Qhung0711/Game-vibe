import Phaser from 'phaser';
import { FONT } from '../core/config.js';
import { COLORS, TEXT } from './Theme.js';
import { tint } from '../utils/color.js';
import AudioSystem from '../systems/AudioSystem.js';

/** Tạo chữ có viền phong cách game. */
export function txt(scene, x, y, str, size = 26, color = TEXT.white, opts = {}) {
  const t = scene.add.text(x, y, str, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    fontStyle: opts.weight || 'bold',
    color,
    stroke: opts.stroke ?? TEXT.stroke,
    strokeThickness: opts.strokeThickness ?? Math.max(2, Math.round(size / 6)),
    align: opts.align || 'center',
    wordWrap: opts.wrap ? { width: opts.wrap, useAdvancedWrap: true } : undefined,
    lineSpacing: opts.lineSpacing ?? 2
  });
  t.setOrigin(opts.originX ?? 0.5, opts.originY ?? 0.5);
  if (opts.shadow !== false) t.setShadow(0, 3, 'rgba(0,0,0,0.45)', 2, true, true);
  return t;
}

/** Vẽ khung panel bo góc. */
export function drawPanel(g, x, y, w, h, o = {}) {
  const r = Math.min(o.radius ?? 20, h / 2, w / 2);
  if (o.shadow !== false) {
    g.fillStyle(0x000000, 0.35);
    g.fillRoundedRect(x + 3, y + 7, w, h, r);
  }
  g.fillStyle(o.fill ?? COLORS.panel, o.alpha ?? 0.94);
  g.fillRoundedRect(x, y, w, h, r);
  if (o.gloss !== false) {
    const gr = Math.max(2, r - 4);
    g.fillStyle(0xffffff, o.glossAlpha ?? 0.06);
    g.fillRoundedRect(x + 4, y + 4, w - 8, Math.max(8, h * 0.42), { tl: gr, tr: gr, bl: 6, br: 6 });
  }
  if ((o.borderWidth ?? 3) > 0) {
    g.lineStyle(o.borderWidth ?? 3, o.border ?? COLORS.borderSoft, o.borderAlpha ?? 1);
    g.strokeRoundedRect(x, y, w, h, r);
  }
  return g;
}

export function panel(scene, x, y, w, h, o = {}) {
  return drawPanel(scene.add.graphics(), x, y, w, h, o);
}

/**
 * Gắn hành vi chạm (tap) an toàn cho đối tượng: có hiệu ứng nhấn,
 * bỏ qua khi người dùng đang kéo cuộn, và tùy chọn vùng cắt `clip` (Rectangle).
 */
export function makeTappable(obj, onTap, o = {}) {
  const baseScale = obj.scale;
  obj.setInteractive({ useHandCursor: true });
  obj.on('pointerdown', () => {
    obj._pressed = true;
    if (o.press !== false) obj.setScale(baseScale * 0.95);
  });
  const release = () => {
    obj._pressed = false;
    if (o.press !== false) obj.setScale(baseScale);
  };
  obj.on('pointerout', release);
  obj.on('pointerup', (pointer) => {
    const was = obj._pressed;
    release();
    if (!was) return;
    const moved = Phaser.Math.Distance.Between(pointer.downX, pointer.downY, pointer.upX, pointer.upY);
    if (moved > 14) return;
    if (o.clip && !o.clip.contains(pointer.x, pointer.y)) return;
    if (o.sound !== false) AudioSystem.play('click');
    onTap(pointer);
  });
  return obj;
}

/** Nút bấm có icon, nhãn chính và nhãn phụ. */
export class Button extends Phaser.GameObjects.Container {
  constructor(scene, x, y, w, h, o = {}) {
    super(scene, x, y);
    this.w = w; this.h = h; this.o = o;
    this.color = o.color ?? COLORS.orange;
    this.enabled = true;
    this.bg = scene.add.graphics();
    this.add(this.bg);
    const hasIcon = !!o.icon;
    const iconSize = o.iconSize ?? Math.min(h * 0.62, 56);
    const textX = hasIcon && o.label ? iconSize / 2 + 4 : 0;
    if (hasIcon) {
      const ix = o.label ? -w / 2 + 18 + iconSize / 2 : 0;
      this.icon = scene.add.image(ix, o.sub ? -4 : 0, o.icon).setDisplaySize(iconSize, iconSize);
      this.add(this.icon);
    }
    const labelY = o.sub ? -h * 0.14 : 0;
    this.label = txt(scene, textX, labelY, o.label || '', o.fontSize ?? Math.round(h * 0.3));
    this.add(this.label);
    if (o.sub !== undefined) {
      this.subIcon = o.subIcon ? scene.add.image(0, h * 0.2, o.subIcon).setDisplaySize(h * 0.26, h * 0.26) : null;
      this.sub = txt(scene, textX, h * 0.2, o.sub, o.subSize ?? Math.round(h * 0.2), '#fff6d0');
      if (this.subIcon) this.add(this.subIcon);
      this.add(this.sub);
      this.layoutSub();
    }
    this.draw();
    this.setSize(w, h);
    if (o.onClick) makeTappable(this, () => o.onClick(this), { clip: o.clip });
    scene.add.existing(this);
  }

  layoutSub() {
    if (!this.subIcon) return;
    const textX = this.icon && this.o.label ? (this.o.iconSize ?? Math.min(this.h * 0.62, 56)) / 2 + 4 : 0;
    const total = this.subIcon.displayWidth + 6 + this.sub.width;
    this.subIcon.x = textX - total / 2 + this.subIcon.displayWidth / 2;
    this.sub.x = this.subIcon.x + this.subIcon.displayWidth / 2 + 6 + this.sub.width / 2;
  }

  draw() {
    const { w, h } = this;
    const g = this.bg;
    const c = this.enabled ? this.color : COLORS.gray;
    const r = Math.min(this.o.radius ?? 18, h / 2);
    g.clear();
    g.fillStyle(0x000000, 0.4); g.fillRoundedRect(-w / 2 + 2, -h / 2 + 7, w, h, r);
    g.fillStyle(tint(c, -0.35), 1); g.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, r);
    g.fillStyle(c, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h - 4, r);
    g.fillStyle(tint(c, 0.25), 1); g.fillRoundedRect(-w / 2 + 5, -h / 2 + 4, w - 10, h * 0.4, { tl: r - 3, tr: r - 3, bl: 6, br: 6 });
    g.lineStyle(3, 0x1a1030, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    if (this.o.glow && this.enabled) { g.lineStyle(3, 0xfff1b0, 0.9); g.strokeRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, r + 4); }
  }

  setEnabled(v) {
    this.enabled = v;
    this.draw();
    this.label.setAlpha(v ? 1 : 0.75);
    return this;
  }

  setLabel(s) { this.label.setText(s); return this; }
  setSub(s) { if (this.sub) { this.sub.setText(s); this.layoutSub(); } return this; }
  setColor(c) { this.color = c; this.draw(); return this; }
}

/** Ô hiển thị tài nguyên (icon + số). */
export function resourcePill(scene, x, y, w, icon, value, onClick) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.45); g.fillRoundedRect(-w / 2, -22, w, 44, 22);
  g.lineStyle(2, COLORS.borderSoft, 1); g.strokeRoundedRect(-w / 2, -22, w, 44, 22);
  const ic = scene.add.image(-w / 2 + 20, 0, icon).setDisplaySize(50, 50);
  const t = txt(scene, 6, 0, value, 24, TEXT.white);
  c.add([g, ic, t]);
  c.valueText = t;
  if (onClick) {
    const plus = scene.add.graphics();
    plus.fillStyle(COLORS.green, 1); plus.fillCircle(w / 2 - 20, 0, 15);
    plus.lineStyle(2, 0x1a1030, 1); plus.strokeCircle(w / 2 - 20, 0, 15);
    plus.fillStyle(0xffffff, 1); plus.fillRect(w / 2 - 27, -2.5, 14, 5); plus.fillRect(w / 2 - 22.5, -7, 5, 14);
    c.add(plus);
    c.setSize(w, 44);
    makeTappable(c, onClick);
  }
  return c;
}

/** Thanh tiến trình. */
export class ProgressBar extends Phaser.GameObjects.Container {
  constructor(scene, x, y, w, h, color = COLORS.green, bgColor = 0x000000) {
    super(scene, x, y);
    this.w = w; this.h = h; this.color = color;
    this.g = scene.add.graphics();
    this.bgColor = bgColor;
    this.add(this.g);
    this.value = 1;
    this.draw();
    scene.add.existing(this);
  }
  setValue(v) { this.value = Phaser.Math.Clamp(v, 0, 1); this.draw(); return this; }
  setBarColor(c) { this.color = c; this.draw(); return this; }
  draw() {
    const { w, h, g } = this;
    const r = h / 2;
    g.clear();
    g.fillStyle(this.bgColor, 0.6); g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    const fw = Math.max(0, (w - 4) * this.value);
    if (fw > 2) {
      g.fillStyle(this.color, 1); g.fillRoundedRect(-w / 2 + 2, -h / 2 + 2, fw, h - 4, Math.min(r - 2, fw / 2));
      g.fillStyle(0xffffff, 0.3); g.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, Math.max(1, fw - 2), (h - 4) * 0.4, Math.min(r - 3, fw / 2));
    }
    g.lineStyle(2, 0x1a1030, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
  }
}

/** Hàng sao. */
export function starRow(scene, x, y, count, max = 5, size = 22) {
  const c = scene.add.container(x, y);
  const total = max * size * 0.85;
  for (let i = 0; i < max; i++) {
    const img = scene.add.image(-total / 2 + size * 0.85 * (i + 0.5), 0, i < count ? 'icon_star' : 'icon_star_empty').setDisplaySize(size, size);
    c.add(img);
  }
  return c;
}

/** Chữ bay lên rồi mờ dần. */
export function floatText(scene, x, y, str, color = TEXT.gold, size = 28, icon = null) {
  const c = scene.add.container(x, y).setDepth(900);
  const t = txt(scene, icon ? 14 : 0, 0, str, size, color);
  c.add(t);
  if (icon) c.add(scene.add.image(-t.width / 2 - 4, 0, icon).setDisplaySize(size * 1.1, size * 1.1));
  scene.tweens.add({ targets: c, y: y - 70, alpha: { from: 1, to: 0 }, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => c.destroy() });
  return c;
}

/** Hiệu ứng tia sáng nổ tung. */
export function burst(scene, x, y, color = 0xffe08a, count = 14, depth = 850) {
  const glow = scene.add.image(x, y, 'fx_glow').setTint(color).setScale(0.2).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: glow, scale: 1.1, alpha: 0, duration: 520, ease: 'Cubic.easeOut', onComplete: () => glow.destroy() });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const d = 60 + Math.random() * 70;
    const s = scene.add.image(x, y, 'fx_spark').setTint(color).setScale(0.6 + Math.random() * 0.8).setDepth(depth + 1).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, scale: 0.1, duration: 500 + Math.random() * 300, ease: 'Cubic.easeOut', onComplete: () => s.destroy() });
  }
}
