import { LAYOUT } from '../core/config.js';
import { NAV_TABS } from '../core/SceneKeys.js';
import { COLORS, TEXT } from './Theme.js';
import { txt, makeTappable } from './UIKit.js';

/** Thanh điều hướng cố định ở đáy màn hình (5 tab, thao tác một tay). */
export default class NavBar {
  constructor(scene, onSelect) {
    this.scene = scene;
    const W = scene.scale.width;
    const H = scene.scale.height;
    const BH = LAYOUT.NAV_BAR_H;
    const top = H - BH;
    this.root = scene.add.container(0, 0).setDepth(500);

    const bg = scene.add.graphics();
    bg.fillStyle(0x000000, 0.35); bg.fillRect(0, top - 8, W, 8);
    bg.fillStyle(0x0d0a22, 0.97); bg.fillRect(0, top, W, BH);
    bg.fillStyle(0x2a1f5e, 0.55); bg.fillRect(0, top, W, BH * 0.45);
    bg.fillStyle(COLORS.border, 1); bg.fillRect(0, top, W, 4);
    const blocker = scene.add.rectangle(W / 2, top + BH / 2, W, BH, 0, 0).setInteractive();
    this.root.add([bg, blocker]);

    this.highlight = scene.add.graphics();
    this.root.add(this.highlight);
    const tabW = W / NAV_TABS.length;
    this.tabW = tabW;
    this.top = top;
    this.tabs = NAV_TABS.map((tab, i) => {
      const cx = tabW * i + tabW / 2;
      const c = scene.add.container(cx, top + BH / 2);
      const icon = scene.add.image(0, -14, tab.icon).setDisplaySize(64, 64);
      const label = txt(scene, 0, 38, tab.label, 18, TEXT.soft);
      c.add([icon, label]);
      c.setSize(tabW, BH);
      makeTappable(c, () => onSelect(tab.key), { press: false });
      this.root.add(c);
      return { ...tab, c, icon, label, cx };
    });
  }

  setActive(key) {
    const BH = LAYOUT.NAV_BAR_H;
    this.highlight.clear();
    for (const t of this.tabs) {
      const active = t.key === key;
      if (active) {
        const x = t.cx - this.tabW / 2 + 6;
        this.highlight.fillStyle(0x000000, 0.35); this.highlight.fillRoundedRect(x, this.top - 10, this.tabW - 12, BH + 4, 20);
        this.highlight.fillStyle(0x6a3dd6, 1); this.highlight.fillRoundedRect(x, this.top - 14, this.tabW - 12, BH, 20);
        this.highlight.fillStyle(0xffffff, 0.15); this.highlight.fillRoundedRect(x + 4, this.top - 10, this.tabW - 20, BH * 0.38, 16);
        this.highlight.lineStyle(3, COLORS.border, 1); this.highlight.strokeRoundedRect(x, this.top - 14, this.tabW - 12, BH, 20);
      }
      t.c.y = this.top + BH / 2 - (active ? 12 : 0);
      t.icon.setDisplaySize(active ? 78 : 60, active ? 78 : 60).setAlpha(active ? 1 : 0.8);
      t.label.setColor(active ? TEXT.gold : TEXT.soft);
      if (active) this.scene.tweens.add({ targets: t.icon, angle: { from: -8, to: 0 }, duration: 260, ease: 'Back.easeOut' });
    }
  }
}
