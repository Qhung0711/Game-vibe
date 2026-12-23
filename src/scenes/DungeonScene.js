import BaseScreen from './BaseScreen.js';
import { SCENES } from '../core/SceneKeys.js';
import { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import BattleController from '../battle/BattleController.js';
import { DUNGEONS } from '../data/dungeons.js';
import { rewardEntries } from '../systems/RewardSystem.js';
import DailySystem from '../systems/DailySystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import ScrollArea from '../ui/ScrollArea.js';
import { Button, txt, panel } from '../ui/UIKit.js';
import { COLORS, TEXT } from '../ui/Theme.js';
import { formatNumber } from '../utils/format.js';
import { tint } from '../utils/color.js';

/** DUNGEON: danh sách chế độ phó bản (Mỏ Vàng, Thử Thách, Tháp). */
export default class DungeonScene extends BaseScreen {
  constructor() { super(SCENES.DUNGEON); }

  create() {
    DailySystem.refresh();
    this.addBackground('bg_dungeon');
    const top = this.contentTop;
    txt(this, this.W / 2, top + 44, 'PHÓ BẢN', 36, TEXT.gold);
    txt(this, this.W / 2, top + 84, 'Lượt khiêu chiến làm mới mỗi ngày', 19, TEXT.soft);
    this.scroll = new ScrollArea(this, 0, top + 110, this.W, this.contentBottom - top - 116);
    this.render();
    this.listen(EVENTS.STATE_CHANGED, (reason) => { if (reason === 'daily-reset') this.render(); });
    this.fadeIn();
  }

  render() {
    this.scroll.clear();
    const avail = this.scroll.rect.height;
    const gap = 16;
    const h = Math.max(240, Math.min(280, (avail - gap * 3) / 3));
    let y = 8;
    for (const d of DUNGEONS) {
      this.scroll.add(this.buildCard(d, y, h));
      y += h + gap;
    }
    this.scroll.setContentHeight(y + 8);
  }

  buildCard(d, y, h) {
    const W = this.W;
    const p = GameState.player;
    const cp = p.campaignProgress;
    const state = cp.dungeons[d.id];
    const unlocked = cp.highestCleared >= d.unlockStage;
    const level = BattleController.dungeonLevel(d.id);
    const c = this.add.container(0, y);
    c.add(panel(this, 24, 0, W - 48, h, { fill: tint(d.banner, -0.7), alpha: 0.94, border: unlocked ? d.banner : 0x4a4466, borderWidth: 4, radius: 24 }));
    const band = this.add.graphics();
    band.fillStyle(d.banner, unlocked ? 0.9 : 0.35); band.fillRoundedRect(24, 0, 180, h, { tl: 24, bl: 24, tr: 0, br: 0 });
    band.fillStyle(0xffffff, 0.12); band.fillRoundedRect(28, 4, 172, h * 0.45, { tl: 20, tr: 0, bl: 0, br: 0 });
    c.add(band);
    const icon = this.add.image(114, h / 2 - 10, d.icon).setDisplaySize(120, 120).setAlpha(unlocked ? 1 : 0.4);
    c.add(icon);
    if (unlocked) this.tweens.add({ targets: icon, y: h / 2 - 18, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.easeInOut' });
    else c.add(this.add.image(114, h / 2 - 10, 'icon_lock').setDisplaySize(64, 64));
    const statusStr = d.dailyAttempts > 0 ? `Lượt: ${state.attemptsLeft}/${d.dailyAttempts}` : `Tầng ${state.floor}`;
    c.add(txt(this, 114, h - 30, unlocked ? statusStr : 'Đã khóa', 20, '#ffffff'));

    const x0 = 226;
    c.add(txt(this, x0, 34, d.name, 27, TEXT.gold, { originX: 0 }));
    c.add(txt(this, x0, 82, d.desc, 18, TEXT.soft, { originX: 0, wrap: W - x0 - 50, align: 'left' }));
    // thưởng
    let rx = x0;
    const ry = h - 112;
    c.add(txt(this, rx, ry, `Cấp ${level} · Thưởng:`, 18, '#ffffff', { originX: 0 }));
    rx += 168;
    for (const r of rewardEntries(d.reward(level))) {
      c.add(this.add.image(rx + 14, ry, r.icon).setDisplaySize(30, 30));
      const t = txt(this, rx + 32, ry, formatNumber(r.amount), 18, TEXT.gold, { originX: 0 });
      c.add(t);
      rx += 50 + t.width;
    }
    const noAttempts = d.dailyAttempts > 0 && state.attemptsLeft <= 0;
    const btn = new Button(this, W - 160, h - 52, 220, 72, {
      label: unlocked ? (noAttempts ? 'Hết lượt' : 'Khiêu chiến') : `Mở ở ải ${d.unlockStage}`,
      color: unlocked && !noAttempts ? COLORS.green : COLORS.gray, fontSize: 22,
      clip: this.scroll.rect,
      onClick: () => {
        const mode = { type: 'dungeon', dungeonId: d.id };
        const chk = BattleController.canStart(mode);
        if (!chk.ok && !chk.reason.startsWith('Hãy chọn')) { AudioSystem.play('error'); this.toast(chk.reason, 'error'); return; }
        this.navigate(SCENES.BATTLE, { mode, navTab: SCENES.DUNGEON });
      }
    });
    c.add(btn);
    return c;
  }
}
