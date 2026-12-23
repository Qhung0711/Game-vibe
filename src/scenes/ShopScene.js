import BaseScreen from './BaseScreen.js';
import { SCENES } from '../core/SceneKeys.js';
import { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import ShopSystem from '../systems/ShopSystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import { rewardEntries } from '../systems/RewardSystem.js';
import { DAILY_GIFT } from '../data/shop.js';
import ScrollArea from '../ui/ScrollArea.js';
import { Button, txt, panel, burst, floatText } from '../ui/UIKit.js';
import { COLORS, TEXT } from '../ui/Theme.js';
import { formatNumber } from '../utils/format.js';

/** SHOP: quà hằng ngày + mua vàng, cuộn triệu hồi, bình kinh nghiệm. */
export default class ShopScene extends BaseScreen {
  constructor() { super(SCENES.SHOP); }

  create() {
    this.addBackground('bg_shop');
    const top = this.contentTop;
    txt(this, this.W / 2, top + 44, 'CỬA HÀNG', 36, TEXT.gold);
    this.scroll = new ScrollArea(this, 0, top + 80, this.W, this.contentBottom - top - 86);
    this.render();
    this.listen(EVENTS.STATE_CHANGED, (reason) => { if (reason === 'shop-refresh') this.render(); });
    this.fadeIn();
  }

  render() {
    const keep = this.scroll.scrollY;
    this.scroll.clear();
    const W = this.W;
    let y = 8;
    // Quà hằng ngày
    const can = ShopSystem.canClaimDaily();
    const gift = this.add.container(0, y);
    gift.add(panel(this, 24, 0, W - 48, 170, { fill: 0x5a1f3a, border: 0xff7aa8, borderWidth: 4, radius: 24 }));
    const gIcon = this.add.image(100, 85, 'icon_gift').setDisplaySize(112, 112);
    if (can) this.tweens.add({ targets: gIcon, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 500 });
    gift.add(gIcon);
    gift.add(txt(this, 176, 40, 'Quà miễn phí mỗi ngày', 25, TEXT.gold, { originX: 0 }));
    let rx = 176;
    for (const r of rewardEntries(DAILY_GIFT)) {
      gift.add(this.add.image(rx + 16, 90, r.icon).setDisplaySize(36, 36));
      const t = txt(this, rx + 38, 90, formatNumber(r.amount), 21, '#ffffff', { originX: 0 });
      gift.add(t);
      rx += 60 + t.width;
    }
    gift.add(txt(this, 176, 136, can ? 'Sẵn sàng nhận!' : 'Đã nhận hôm nay · quay lại ngày mai', 17, can ? TEXT.green : TEXT.soft, { originX: 0 }));
    gift.add(new Button(this, W - 112, 130, 140, 62, {
      label: can ? 'Nhận' : 'Đã nhận', color: can ? COLORS.green : COLORS.gray, fontSize: 24, clip: this.scroll.rect,
      onClick: () => {
        const r = ShopSystem.claimDaily();
        if (!r.ok) { this.toast(r.reason, 'info'); return; }
        AudioSystem.play('coin');
        burst(this, 100, this.scroll.content.y + 85, 0xff7aa8, 18);
        this.toast('Đã nhận quà hằng ngày!', 'reward');
        this.render();
      }
    }));
    this.scroll.add(gift);
    y += 190;

    // Lưới vật phẩm
    const cols = 2, cw = 322, ch = 250, gap = 18;
    const startX = (W - (cols * cw + gap)) / 2;
    ShopSystem.items().forEach((item, i) => {
      const x = startX + (i % cols) * (cw + gap);
      const cy = y + Math.floor(i / cols) * (ch + gap);
      this.scroll.add(this.buildItemCard(item, x, cy, cw, ch));
    });
    y += Math.ceil(ShopSystem.items().length / cols) * (ch + gap);
    this.scroll.setContentHeight(y + 10);
    this.scroll.setScroll(keep);
  }

  buildItemCard(item, x, y, w, h) {
    const c = this.add.container(x, y);
    c.add(panel(this, 0, 0, w, h, { fill: 0x2a1a3a, border: COLORS.border, radius: 22 }));
    const glow = this.add.image(w / 2, 86, 'fx_glow').setScale(0.6).setAlpha(0.35).setTint(item.currency === 'diamond' ? 0x9ad0ff : 0xffd34d);
    c.add(glow);
    c.add(this.add.image(w / 2, 82, item.icon).setDisplaySize(104, 104));
    if (item.tag) {
      const tg = this.add.graphics();
      tg.fillStyle(COLORS.red, 1); tg.fillRoundedRect(w - 78, 10, 66, 30, 10);
      c.add(tg);
      c.add(txt(this, w - 45, 25, item.tag, 17, '#ffffff'));
    }
    c.add(txt(this, w / 2, 150, item.name, 23, '#ffffff'));
    const rw = rewardEntries(item.reward)[0];
    c.add(txt(this, w / 2, 178, `Nhận x${formatNumber(rw.amount)}`, 18, TEXT.gold));
    const affordable = item.currency === 'diamond' ? GameState.diamond >= item.price : GameState.gold >= item.price;
    const btn = new Button(this, w / 2, h - 34, w - 60, 56, {
      label: formatNumber(item.price), icon: item.currency === 'diamond' ? 'icon_diamond' : 'icon_gold', iconSize: 38,
      color: affordable ? COLORS.blue : COLORS.gray, fontSize: 24, clip: this.scroll.rect,
      onClick: () => {
        const r = ShopSystem.buy(item.id);
        if (!r.ok) { AudioSystem.play('error'); this.toast(r.reason, 'error'); return; }
        AudioSystem.play('coin');
        const wx = x + w / 2, wy = this.scroll.content.y + y + 82;
        burst(this, wx, wy, 0xffe08a, 12);
        floatText(this, wx, wy - 30, `+${formatNumber(rw.amount)}`, TEXT.gold, 30, rw.icon);
        this.toast(`Đã mua ${item.name}`, 'success');
        this.render();
      }
    });
    c.add(btn);
    return c;
  }
}
