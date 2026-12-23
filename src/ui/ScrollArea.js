import Phaser from 'phaser';

/**
 * Vùng cuộn dọc bằng cảm ứng/chuột (có quán tính và con lăn chuột).
 * Thêm nội dung vào `this.content`, toạ độ tính từ góc trên-trái vùng cuộn.
 */
export default class ScrollArea {
  constructor(scene, x, y, w, h) {
    this.scene = scene;
    this.rect = new Phaser.Geom.Rectangle(x, y, w, h);
    this.content = scene.add.container(x, y);
    this.contentHeight = 0;
    this.scrollY = 0;
    this.velocity = 0;
    this.dragging = false;

    const maskG = scene.make.graphics({ add: false });
    maskG.fillStyle(0xffffff); maskG.fillRect(x, y, w, h);
    this.mask = maskG.createGeometryMask();
    this.content.setMask(this.mask);
    this._maskG = maskG;

    this._onDown = (p) => {
      if (!this.rect.contains(p.x, p.y)) return;
      this.dragging = true; this.lastY = p.y; this.velocity = 0;
    };
    this._onMove = (p) => {
      if (!this.dragging || !p.isDown) return;
      const dy = p.y - this.lastY;
      this.lastY = p.y;
      this.velocity = dy;
      this.setScroll(this.scrollY - dy);
    };
    this._onUp = () => { this.dragging = false; };
    this._onWheel = (p, objs, dx, dy) => {
      if (this.rect.contains(p.x, p.y)) this.setScroll(this.scrollY + dy * 0.8);
    };
    scene.input.on('pointerdown', this._onDown);
    scene.input.on('pointermove', this._onMove);
    scene.input.on('pointerup', this._onUp);
    scene.input.on('wheel', this._onWheel);
    this._onUpdate = () => {
      if (!this.dragging && Math.abs(this.velocity) > 0.2) {
        this.velocity *= 0.92;
        this.setScroll(this.scrollY - this.velocity);
      }
    };
    scene.events.on('update', this._onUpdate);
    scene.events.once('shutdown', () => this.destroy());
  }

  get maxScroll() {
    return Math.max(0, this.contentHeight - this.rect.height);
  }

  setContentHeight(h) {
    this.contentHeight = h;
    this.setScroll(this.scrollY);
  }

  setScroll(v) {
    this.scrollY = Phaser.Math.Clamp(v, 0, this.maxScroll);
    this.content.y = this.rect.y - this.scrollY;
  }

  add(obj) {
    this.content.add(obj);
    return obj;
  }

  clear() {
    this.content.removeAll(true);
  }

  destroy() {
    const s = this.scene;
    s.input.off('pointerdown', this._onDown);
    s.input.off('pointermove', this._onMove);
    s.input.off('pointerup', this._onUp);
    s.input.off('wheel', this._onWheel);
    s.events.off('update', this._onUpdate);
    this._maskG.destroy();
  }
}
