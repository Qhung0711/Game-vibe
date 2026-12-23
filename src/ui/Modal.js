import Phaser from 'phaser';
import { COLORS } from './Theme.js';
import { LAYOUT } from '../core/config.js';
import { drawPanel, txt, makeTappable } from './UIKit.js';

/** Hộp thoại phủ toàn màn hình, chặn thao tác phía sau. */
export default class Modal {
  constructor(scene, { title = '', width = 620, height = 700, onClose = null, closable = true, accent = COLORS.border } = {}) {
    this.scene = scene;
    this.onClose = onClose;
    const W = scene.scale.width, H = scene.scale.height;
    this.width = width; this.height = height;
    this.root = scene.add.container(0, 0).setDepth(1000);

    const overlay = scene.add.rectangle(W / 2, H / 2, W, H, 0x05030d, 0.72).setInteractive();
    overlay.on('pointerup', (p) => {
      // chạm ra ngoài khung để đóng
      if (closable && !this.bounds.contains(p.x, p.y)) this.close();
    });
    this.root.add(overlay);

    // Đặt khung trong vùng giữa TopBar và NavBar, tự thu nhỏ nếu màn hình thấp.
    const areaTop = LAYOUT.TOP_BAR_H + (title ? 44 : 16);
    const areaBottom = H - LAYOUT.NAV_BAR_H - 12;
    this.fit = Math.min(1, (areaBottom - areaTop) / height);
    const dispH = height * this.fit, dispW = width * this.fit;
    this.x = (W - dispW) / 2;
    this.y = areaTop + Math.max(0, (areaBottom - areaTop - dispH) / 2);
    this.bounds = new Phaser.Geom.Rectangle(this.x, this.y - (title ? 34 : 0), dispW, dispH + (title ? 34 : 0));
    this.box = scene.add.container(W / 2, this.y + dispH / 2);
    this.root.add(this.box);

    const g = scene.add.graphics();
    drawPanel(g, -width / 2, -height / 2, width, height, { fill: COLORS.panel, border: accent, borderWidth: 4, radius: 26, glossAlpha: 0.035 });
    this.box.add(g);
    // dải tiêu đề
    if (title) {
      const rib = scene.add.graphics();
      rib.fillStyle(0x000000, 0.35); rib.fillRoundedRect(-width / 2 + 60, -height / 2 - 26, width - 120, 58, 22);
      rib.fillStyle(0x6a3dd6, 1); rib.fillRoundedRect(-width / 2 + 60, -height / 2 - 30, width - 120, 56, 22);
      rib.fillStyle(0xffffff, 0.15); rib.fillRoundedRect(-width / 2 + 66, -height / 2 - 26, width - 132, 22, 12);
      rib.lineStyle(3, accent, 1); rib.strokeRoundedRect(-width / 2 + 60, -height / 2 - 30, width - 120, 56, 22);
      this.box.add(rib);
      this.titleText = txt(scene, 0, -height / 2 - 2, title, 30, '#fff3c4');
      this.box.add(this.titleText);
    }
    if (closable) {
      const close = scene.add.image(width / 2 - 14, -height / 2 + 14, 'icon_close').setDisplaySize(64, 64);
      makeTappable(close, () => this.close());
      this.box.add(close);
    }
    // nội dung: gốc tọa độ ở góc trên-trái của khung
    this.body = scene.add.container(-width / 2, -height / 2);
    this.box.add(this.body);

    this.box.setScale(this.fit * 0.85).setAlpha(0);
    scene.tweens.add({ targets: this.box, scale: this.fit, alpha: 1, duration: 180, ease: 'Back.easeOut' });
    this.closed = false;
  }

  /** Đổi toạ độ trong body sang toạ độ màn hình (đã tính tỉ lệ thu nhỏ). */
  toWorld(bx, by) {
    return { x: this.box.x + (bx - this.width / 2) * this.fit, y: this.box.y + (by - this.height / 2) * this.fit };
  }

  clearBody() {
    this.body.removeAll(true);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.scene.tweens.add({
      targets: this.root, alpha: 0, duration: 140,
      onComplete: () => {
        this.root.destroy();
        this.onClose?.();
      }
    });
  }
}
