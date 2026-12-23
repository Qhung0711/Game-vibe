import Phaser from 'phaser';
import BaseScreen from './BaseScreen.js';
import { SCENES } from '../core/SceneKeys.js';
import { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import FormationSystem, { FORMATION_SIZE } from '../battle/FormationSystem.js';
import BattleController from '../battle/BattleController.js';
import BattleArena from '../battle/BattleArena.js';
import { enemyTeamPower } from '../battle/EnemyFactory.js';
import HeroCollection from '../heroes/HeroCollection.js';
import { computeHeroPower } from '../heroes/HeroStats.js';
import { getHeroDef } from '../data/heroes.js';
import { ELEMENTS } from '../data/elements.js';
import { rewardEntries } from '../systems/RewardSystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import { createHeroCard } from '../ui/HeroCard.js';
import { heroPortrait } from '../ui/HeroVisuals.js';
import { cardFrameKey, cardBgKey } from '../ui/rarity/CardFrames.js';
import ScrollArea from '../ui/ScrollArea.js';
import Modal from '../ui/Modal.js';
import { Button, txt, panel, makeTappable, burst } from '../ui/UIKit.js';
import { COLORS, TEXT } from '../ui/Theme.js';
import { formatNumber } from '../utils/format.js';
import { tint } from '../utils/color.js';

/**
 * BATTLE: xem đội địch, chọn đội hình 5 vị trí, chiến đấu tự động.
 * Dùng chung cho chiến dịch và phó bản (data.mode).
 */
export default class BattleScene extends BaseScreen {
  constructor() { super(SCENES.BATTLE); }

  init(data) {
    this.mode = data?.mode || { type: 'campaign' };
    this.navTab = data?.navTab;
  }

  create() {
    this.tweens.timeScale = 1;
    this.time.timeScale = 1;
    this.arena = null;
    this.info = BattleController.describe(this.mode);
    this.addBackground(this.info.background);
    this.setup = this.add.container(0, 0);
    this.buildEnemyPanel();
    this.buildFormationPanel();
    this.buildPicker();
    this.buildButtons();
    this.refresh();
    this.listen(EVENTS.STATE_CHANGED, (reason) => {
      if (reason === 'formation' && !this.arena) this.refresh();
    });
    this.fadeIn();
  }

  // ---------- Bảng địch ----------
  buildEnemyPanel() {
    const top = this.contentTop + 12;
    const h = 236;
    this.enemyPanelBottom = top + h;
    const p = panel(this, 20, top, this.W - 40, h, { fill: 0x2a0f1e, alpha: 0.88, border: 0xff6b6b, radius: 22 });
    const title = txt(this, 44, top + 30, this.info.title, 26, TEXT.gold, { originX: 0 });
    const enemyPow = enemyTeamPower(this.info.enemies);
    const powT = txt(this, this.W - 44, top + 30, `Địch ${formatNumber(enemyPow)}`, 22, '#ffb0b0', { originX: 1 });
    this.setup.add([p, title, powT]);
    const n = this.info.enemies.length;
    const spacing = Math.min(130, (this.W - 100) / n);
    this.info.enemies.forEach((e, i) => {
      const x = this.W / 2 + (i - (n - 1) / 2) * spacing;
      const img = this.add.image(x, top + 166, e.texture).setOrigin(0.5, 0.92).setScale(0.48).setFlipX(true);
      this.tweens.add({ targets: img, y: top + 162, yoyo: true, repeat: -1, duration: 800 + i * 90, ease: 'Sine.easeInOut' });
      this.setup.add(img);
    });
    // phần thưởng
    const rewards = rewardEntries(this.info.reward);
    let rx = 44;
    this.setup.add(txt(this, rx, top + 208, 'Thưởng:', 19, TEXT.soft, { originX: 0 }));
    rx += 88;
    for (const r of rewards) {
      this.setup.add(this.add.image(rx + 14, top + 208, r.icon).setDisplaySize(30, 30));
      const t = txt(this, rx + 32, top + 208, formatNumber(r.amount), 19, '#ffffff', { originX: 0 });
      this.setup.add(t);
      rx += 52 + t.width;
    }
  }

  // ---------- Đội hình ----------
  buildFormationPanel() {
    const top = this.enemyPanelBottom + 12;
    const h = 214;
    this.formationBottom = top + h;
    this.setup.add(panel(this, 20, top, this.W - 40, h, { fill: 0x0f2230, alpha: 0.9, border: 0x5ad0ff, radius: 22 }));
    this.formTitle = txt(this, 44, top + 28, '', 24, TEXT.gold, { originX: 0 });
    this.powerText = txt(this, this.W - 44, top + 28, '', 22, TEXT.blue, { originX: 1 });
    this.setup.add([this.formTitle, this.powerText]);
    this.slotLayer = this.add.container(0, 0);
    this.setup.add(this.slotLayer);
    this.formTop = top;
  }

  renderSlots() {
    this.slotLayer.removeAll(true);
    const heroes = FormationSystem.heroes();
    const size = 118, gap = 12;
    const total = FORMATION_SIZE * size + (FORMATION_SIZE - 1) * gap;
    const y = this.formTop + 124;
    heroes.forEach((h, i) => {
      const x = (this.W - total) / 2 + size / 2 + i * (size + gap);
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      if (h) {
        const def = getHeroDef(h.heroId);
        c.add(this.add.image(0, 0, cardBgKey(this, def.element, def.rarity, size, size)).setScale(0.5));
        c.add(heroPortrait(this, 0, -4, h.heroId, size - 10));
        g.fillStyle(0x0a0614, 0.7); g.fillRect(-size / 2 + 6, size / 2 - 26, size - 12, 20);
        c.add(g);
        c.add(this.add.image(0, 0, cardFrameKey(this, def.rarity, size, size)).setScale(0.5));
        c.add(txt(this, 0, size / 2 - 16, `Lv ${h.level}`, 15, TEXT.gold));
      } else {
        g.fillStyle(0x000000, 0.45); g.fillRoundedRect(-size / 2, -size / 2, size, size, 16);
        g.lineStyle(2, 0x5ad0ff, 0.6); g.strokeRoundedRect(-size / 2, -size / 2, size, size, 16);
        g.fillStyle(0x5ad0ff, 0.35); g.fillRect(-3, -16, 6, 32); g.fillRect(-16, -3, 32, 6);
        c.add(g);
      }
      c.add(txt(this, 0, -size / 2 - 14, i < 2 ? 'Trước' : 'Sau', 14, i < 2 ? '#ffcf8a' : '#9ad0ff'));
      c.setSize(size, size);
      makeTappable(c, () => {
        if (h) { FormationSystem.removeAt(i); }
        else this.toast('Chạm vào anh hùng bên dưới để thêm vào đội', 'info');
      });
      this.slotLayer.add(c);
    });
  }

  // ---------- Danh sách chọn ----------
  buildPicker() {
    const top = this.formationBottom + 12;
    const bottom = this.contentBottom - 112;
    this.setup.add(panel(this, 20, top, this.W - 40, bottom - top, { fill: 0x120d2a, alpha: 0.88, border: COLORS.borderSoft, radius: 22 }));
    this.scroll = new ScrollArea(this, 24, top + 6, this.W - 48, bottom - top - 12);
  }

  renderPicker() {
    this.scroll.clear();
    const heroes = HeroCollection.sortedByPower();
    const cols = 4, cw = 146, ch = 186, gap = 14;
    const startX = (this.scroll.rect.width - (cols * cw + (cols - 1) * gap)) / 2 + cw / 2;
    heroes.forEach((h, i) => {
      const x = startX + (i % cols) * (cw + gap);
      const y = 10 + ch / 2 + Math.floor(i / cols) * (ch + gap);
      const card = createHeroCard(this, x, y, cw, ch, { owned: h, selected: FormationSystem.isInTeam(h.uid), compact: true });
      makeTappable(card, () => {
        const r = FormationSystem.toggle(h.uid);
        if (!r.ok) this.toast(r.reason, 'error');
      }, { clip: this.scroll.rect });
      this.scroll.add(card);
    });
    this.scroll.setContentHeight(20 + Math.ceil(heroes.length / cols) * (ch + gap));
  }

  // ---------- Nút ----------
  buildButtons() {
    const y = this.contentBottom - 56;
    const isDungeon = this.mode.type === 'dungeon';
    if (isDungeon) {
      this.setup.add(new Button(this, 110, y, 180, 88, {
        label: 'Quay lại', color: COLORS.gray, fontSize: 22,
        onClick: () => this.navigate(SCENES.DUNGEON)
      }));
    }
    this.setup.add(new Button(this, isDungeon ? 300 : 150, y, isDungeon ? 180 : 240, 88, {
      label: 'Tự động', icon: 'icon_auto', iconSize: 42, color: COLORS.blue, fontSize: 22,
      onClick: () => { FormationSystem.autoFill(); this.toast('Đã xếp đội hình mạnh nhất', 'success'); }
    }));
    this.fightBtn = new Button(this, isDungeon ? 560 : 470, y, isDungeon ? 280 : 360, 96, {
      label: 'CHIẾN ĐẤU', icon: 'icon_battle', iconSize: 52, color: COLORS.red, fontSize: 30, glow: true,
      onClick: () => this.startBattle()
    });
    this.setup.add(this.fightBtn);
  }

  refresh() {
    this.formTitle.setText(`Đội hình ${FormationSystem.count()}/${FORMATION_SIZE}`);
    this.powerText.setText(`Lực chiến ${formatNumber(FormationSystem.teamPower())}`);
    this.renderSlots();
    this.renderPicker();
    this.fightBtn.setEnabled(FormationSystem.count() > 0);
  }

  // ---------- Chiến đấu ----------
  startBattle() {
    const run = BattleController.run(this.mode);
    if (!run.ok) { AudioSystem.play('error'); this.toast(run.reason, 'error'); return; }
    this.setup.setVisible(false);
    this.scroll.content.setVisible(false);
    const rect = new Phaser.Geom.Rectangle(0, this.contentTop + 60, this.W, this.contentHeight - 170);
    this.arena = new BattleArena(this, rect, run.result);

    // HUD trận đấu
    this.hud = this.add.container(0, 0).setDepth(80);
    const roundT = txt(this, this.W / 2, this.contentTop + 36, 'Lượt 1', 28, TEXT.gold);
    const y = this.contentBottom - 56;
    const speedBtn = new Button(this, 150, y, 200, 80, {
      label: 'x1', icon: 'icon_speed', iconSize: 40, color: COLORS.blue, fontSize: 26,
      onClick: () => {
        const v = this.arena.speed === 1 ? 2 : this.arena.speed === 2 ? 3 : 1;
        this.arena.setSpeed(v);
        speedBtn.setLabel(`x${v}`);
      }
    });
    const skipBtn = new Button(this, this.W - 150, y, 200, 80, {
      label: 'Bỏ qua', color: COLORS.gray, fontSize: 24,
      onClick: () => this.arena.skip()
    });
    this.hud.add([roundT, speedBtn, skipBtn]);
    this.arena.play((r) => roundT.setText(`Lượt ${r}`)).then((winner) => {
      if (!winner || !this.sys.isActive()) return;
      const reward = BattleController.applyResult(this.mode, run.info, winner);
      this.showResult(winner, reward);
    });
  }

  showResult(winner, reward) {
    const win = winner === 'hero';
    AudioSystem.play(win ? 'win' : 'lose');
    AudioSystem.vibrate(win ? 60 : 120);
    const isDungeon = this.mode.type === 'dungeon';
    const m = new Modal(this, {
      title: win ? 'CHIẾN THẮNG' : 'THẤT BẠI', width: 580, height: 560, closable: false,
      accent: win ? COLORS.border : 0xff6b6b
    });
    const W = 580;
    m.body.add(this.add.image(W / 2, 140, win ? 'icon_star' : 'icon_battle').setDisplaySize(140, 140).setAlpha(win ? 1 : 0.6));
    if (win) { const wp = m.toWorld(W / 2, 140); burst(this, wp.x, wp.y, 0xffd34d, 24); }
    if (win && reward) {
      m.body.add(txt(this, W / 2, 250, 'Phần thưởng', 24, TEXT.soft));
      const entries = rewardEntries(reward);
      const spacing = 130;
      entries.forEach((r, i) => {
        const x = W / 2 + (i - (entries.length - 1) / 2) * spacing;
        m.body.add(this.add.image(x, 320, r.icon).setDisplaySize(70, 70));
        m.body.add(txt(this, x, 372, `+${formatNumber(r.amount)}`, 24, TEXT.gold));
      });
    } else {
      m.body.add(txt(this, W / 2, 300, 'Hãy nâng cấp anh hùng, hợp nhất để tăng sao\nhoặc thay đổi đội hình rồi thử lại!', 22, '#ffffff', { wrap: 500 }));
    }
    const again = () => { m.close(); this.scene.restart({ mode: this.mode, navTab: this.navTab }); };
    if (isDungeon) {
      m.body.add(new Button(this, 150, 480, 220, 84, { label: 'Về Dungeon', color: COLORS.gray, fontSize: 24, onClick: () => { m.close(); this.navigate(SCENES.DUNGEON); } }));
      m.body.add(new Button(this, 430, 480, 220, 84, { label: 'Tiếp tục', color: COLORS.green, fontSize: 26, onClick: again }));
    } else {
      m.body.add(new Button(this, 150, 480, 220, 84, { label: 'Về HOME', color: COLORS.gray, fontSize: 24, onClick: () => { m.close(); this.navigate(SCENES.HOME); } }));
      m.body.add(new Button(this, 430, 480, 220, 84, { label: win ? 'Ải tiếp theo' : 'Thử lại', color: COLORS.green, fontSize: 26, onClick: again }));
    }
  }
}
