import Phaser from 'phaser';
import EventBus, { EVENTS } from '../core/EventBus.js';
import { LAYOUT } from '../core/config.js';

/**
 * Lớp cơ sở cho 5 màn hình chính: nền, vùng nội dung giữa TopBar và NavBar,
 * và tự hủy đăng ký sự kiện khi scene dừng.
 */
export default class BaseScreen extends Phaser.Scene {
  get W() { return this.scale.width; }
  get H() { return this.scale.height; }
  get contentTop() { return LAYOUT.TOP_BAR_H; }
  get contentBottom() { return this.H - LAYOUT.NAV_BAR_H; }
  get contentHeight() { return this.contentBottom - this.contentTop; }

  addBackground(key) {
    const bg = this.add.image(this.W / 2, 0, key).setOrigin(0.5, 0);
    const scale = Math.max(this.W / bg.width, this.H / bg.height);
    bg.setScale(scale);
    return bg;
  }

  /** Lắng nghe EventBus và tự gỡ khi scene shutdown. */
  listen(event, fn) {
    EventBus.on(event, fn, this);
    this.events.once('shutdown', () => EventBus.off(event, fn, this));
  }

  toast(msg, type = 'info') {
    EventBus.emit(EVENTS.TOAST, msg, type);
  }

  navigate(sceneKey, data) {
    EventBus.emit(EVENTS.NAVIGATE, sceneKey, data);
  }

  /** Hiệu ứng chuyển cảnh nhẹ khi vào màn hình. */
  fadeIn() {
    this.cameras.main.fadeIn(180, 18, 13, 36);
  }
}
