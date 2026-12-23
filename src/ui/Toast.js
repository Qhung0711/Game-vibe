import { LAYOUT } from '../core/config.js';
import { txt } from './UIKit.js';

/** Thông báo ngắn xếp chồng dưới thanh trên cùng. */
export default class Toast {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
  }

  show(message, type = 'info') {
    const s = this.scene;
    const W = s.scale.width;
    const colors = { info: 0x2c2466, success: 0x1f7a44, error: 0x8a2234, reward: 0x7a5a12 };
    const c = s.add.container(W / 2, LAYOUT.TOP_BAR_H + 50).setDepth(2000);
    const t = txt(s, 0, 0, message, 24, '#ffffff', { wrap: W - 140 });
    const w = Math.min(W - 60, t.width + 56), h = t.height + 28;
    const g = s.add.graphics();
    g.fillStyle(0x000000, 0.4); g.fillRoundedRect(-w / 2 + 2, -h / 2 + 5, w, h, 18);
    g.fillStyle(colors[type] || colors.info, 0.96); g.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
    g.lineStyle(2, 0xf4c95d, 0.9); g.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
    c.add([g, t]);
    c.h = h;
    this.items.push(c);
    if (this.items.length > 3) this.items.shift().destroy();
    this.layout();
    c.setAlpha(0).setScale(0.9);
    s.tweens.add({ targets: c, alpha: 1, scale: 1, duration: 160, ease: 'Back.easeOut' });
    s.time.delayedCall(2200, () => {
      if (!c.active) return;
      s.tweens.add({
        targets: c, alpha: 0, y: c.y - 20, duration: 260,
        onComplete: () => { this.items = this.items.filter((i) => i !== c); c.destroy(); this.layout(); }
      });
    });
  }

  layout() {
    let y = LAYOUT.TOP_BAR_H + 44;
    for (const it of this.items) {
      it.y = y + it.h / 2;
      y += it.h + 8;
    }
  }
}
