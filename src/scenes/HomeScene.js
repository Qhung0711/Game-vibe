import Phaser from 'phaser';
import BaseScreen from './BaseScreen.js';
import { SCENES } from '../core/SceneKeys.js';
import { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import MergeSystem, { BOARD_COLS, BOARD_ROWS, BOARD_SIZE } from '../systems/MergeSystem.js';
import SummonSystem from '../systems/SummonSystem.js';
import AltarSystem from '../systems/AltarSystem.js';
import IdleIncomeSystem from '../systems/IdleIncomeSystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import Inventory from '../inventory/InventorySystem.js';
import FormationSystem from '../battle/FormationSystem.js';
import { stageLabel } from '../battle/EnemyFactory.js';
import { getHeroDef } from '../data/heroes.js';
import { ELEMENTS, RARITIES, TIER_COLORS, TIER_NAMES } from '../data/elements.js';
import { IDLE_TICK_SECONDS, idleGoldPerTick, MAX_TIER } from '../data/progression.js';
import { Button, txt, panel, makeTappable, starRow, floatText, burst } from '../ui/UIKit.js';
import HeroRig from '../heroes/rig/HeroRig.js';
import { heroPortrait } from '../ui/HeroVisuals.js';
import { cardFrameKey, cardBgKey } from '../ui/rarity/CardFrames.js';
import { playAppear } from '../ui/rarity/RarityFX.js';
import { rarityBadge } from '../ui/Badges.js';
import { openAltarModal } from '../ui/AltarModal.js';
import { COLORS, TEXT } from '../ui/Theme.js';
import { formatNumber } from '../utils/format.js';
import { tint } from '../utils/color.js';

const MAX_CELL = 150;
const MIN_CELL = 112;
const SHOWCASE_MIN = 280;
const GAP = 12;
const PAD = 18;
const HEADER = 34;

/** HOME: khu trưng bày đội hình + bàn hợp nhất + Triệu hồi/Nâng cấp. */
export default class HomeScene extends BaseScreen {
  constructor() { super(SCENES.HOME); }

  create() {
    this.addBackground('bg_home');
    this.computeLayout();
    this.buildShowcase();
    this.buildBoard();
    this.buildActions();
    this.renderUnits();
    this.refreshUI();

    this.listen(EVENTS.STATE_CHANGED, () => this.refreshUI());
    this.listen(EVENTS.IDLE_INCOME, (e) => this.showIncome(e));
    this.fadeIn();
  }

  computeLayout() {
    this.btnY = this.contentBottom - 74;
    const gridBottomPre = this.btnY - 66 - 40;
    const availGrid = gridBottomPre - (this.contentTop + SHOWCASE_MIN);
    this.cell = Math.floor(Phaser.Math.Clamp((availGrid - (BOARD_ROWS - 1) * GAP - PAD * 2 - HEADER) / BOARD_ROWS, MIN_CELL, MAX_CELL));
    const CELL = this.cell;
    this.gridW = BOARD_COLS * CELL + (BOARD_COLS - 1) * GAP + PAD * 2;
    this.gridH = BOARD_ROWS * CELL + (BOARD_ROWS - 1) * GAP + PAD * 2 + HEADER;
    this.gridX = (this.W - this.gridW) / 2;
    const gridBottom = this.btnY - 66 - 40;
    this.gridY = gridBottom - this.gridH;
  }

  slotCenter(i) {
    const CELL = this.cell;
    const col = i % BOARD_COLS, row = Math.floor(i / BOARD_COLS);
    return {
      x: this.gridX + PAD + CELL / 2 + col * (CELL + GAP),
      y: this.gridY + HEADER + PAD + CELL / 2 + row * (CELL + GAP)
    };
  }

  slotAt(x, y) {
    const CELL = this.cell;
    for (let i = 0; i < BOARD_SIZE; i++) {
      const c = this.slotCenter(i);
      if (Math.abs(x - c.x) <= (CELL + GAP) / 2 && Math.abs(y - c.y) <= (CELL + GAP) / 2) return i;
    }
    return -1;
  }

  // ---------------- Khu trưng bày ----------------
  buildShowcase() {
    const top = this.contentTop;
    // Biểu ngữ ải hiện tại -> sang BATTLE
    this.stageBtn = new Button(this, 190, top + 52, 320, 70, {
      label: stageLabel(GameState.player.campaignProgress.currentStage), icon: 'icon_battle', iconSize: 46, color: 0x7a3dd6, fontSize: 24,
      onClick: () => this.navigate(SCENES.BATTLE)
    });
    this.incomePanel = this.add.container(this.W - 150, top + 52);
    const ig = this.add.graphics();
    ig.fillStyle(0x000000, 0.5); ig.fillRoundedRect(-120, -28, 240, 56, 28);
    ig.lineStyle(2, COLORS.border, 0.8); ig.strokeRoundedRect(-120, -28, 240, 56, 28);
    this.incomeText = txt(this, 14, 0, '', 22, TEXT.gold);
    this.incomePanel.add([ig, this.add.image(-92, 0, 'icon_gold').setDisplaySize(44, 44), this.incomeText]);

    this.powerPill = this.add.graphics().setDepth(19);
    this.powerText = txt(this, this.W / 2 + 14, top + 108, '', 21, '#ffffff').setDepth(20);
    this.powerIcon = this.add.image(0, top + 108, 'icon_power').setDisplaySize(30, 30).setDepth(20);

    // Đội hình đứng trên đồng cỏ
    const team = FormationSystem.heroes().filter(Boolean).slice(0, 3);
    const groundY = this.gridY - 8;
    const avail = groundY - (top + 112);
    const baseScale = Phaser.Math.Clamp(avail / 300, 0.45, 0.95);
    const xs = team.length === 1 ? [this.W / 2] : team.length === 2 ? [this.W / 2 - 120, this.W / 2 + 120] : [this.W / 2 - 210, this.W / 2 - 10, this.W / 2 + 200];
    // Nhân vật động (HeroRig) – tối đa 3 để giữ hiệu năng
    this.showcase = team.map((h, i) => {
      const def = getHeroDef(h.heroId);
      const isCenter = team.length === 3 ? i === 1 : true;
      const s = baseScale * (isCenter ? 1 : 0.88);
      const glow = this.add.image(xs[i], groundY - 20, 'fx_glow').setTint(ELEMENTS[def.element].color).setAlpha(0.4).setScale(1.0 * s, 0.32 * s);
      this.tweens.add({ targets: glow, alpha: 0.18, duration: 1300, yoyo: true, repeat: -1 });
      const rig = new HeroRig(this, xs[i], groundY, h.heroId, { scale: s });
      rig.setDepth(isCenter ? 3 : 2);
      return rig;
    });
    if (!team.length) {
      txt(this, this.W / 2, (top + 120 + groundY) / 2, 'Chưa có đội hình.\nVào BATTLE để chọn anh hùng!', 24, '#ffffff', { wrap: 520 });
    }
  }

  // ---------------- Bàn hợp nhất ----------------
  buildBoard() {
    const CELL = this.cell;
    panel(this, this.gridX, this.gridY, this.gridW, this.gridH, { fill: 0x120d2a, alpha: 0.9, border: COLORS.border, radius: 24 });
    txt(this, this.gridX + 24, this.gridY + 26, 'BÀN HỢP NHẤT', 22, TEXT.gold, { originX: 0 });
    this.boardCount = txt(this, this.gridX + this.gridW - 24, this.gridY + 26, '', 20, '#ffffff', { originX: 1 });

    const g = this.add.graphics();
    for (let i = 0; i < BOARD_SIZE; i++) {
      const c = this.slotCenter(i);
      g.fillStyle(0x000000, 0.45); g.fillRoundedRect(c.x - CELL / 2, c.y - CELL / 2, CELL, CELL, 18);
      g.lineStyle(2, 0x4a3d8a, 1); g.strokeRoundedRect(c.x - CELL / 2, c.y - CELL / 2, CELL, CELL, 18);
      g.fillStyle(0x4a3d8a, 0.35); g.fillCircle(c.x, c.y, 18);
    }
    this.highlight = this.add.graphics().setDepth(5);
    this.unitLayer = this.add.container(0, 0).setDepth(10);
    this.unitViews = [];

    txt(this, this.W / 2, this.gridY + this.gridH + 20, 'Kéo 2 anh hùng giống nhau, cùng bậc để hợp nhất', 19, TEXT.soft);

    this.input.dragDistanceThreshold = 10;
    this.input.on('dragstart', (pointer, obj) => this.onDragStart(obj));
    this.input.on('drag', (pointer, obj, dx, dy) => { obj.x = dx; obj.y = dy; });
    this.input.on('dragend', (pointer, obj) => this.onDragEnd(pointer, obj));
  }

  createUnitView(index, unit) {
    const CELL = this.cell;
    const { x, y } = this.slotCenter(index);
    const def = getHeroDef(unit.heroId);
    const tc = TIER_COLORS[unit.tier];
    const c = this.add.container(x, y);
    const inner = CELL - 8;
    // thẻ mini: nền nguyên tố + chân dung + khung độ hiếm
    const bg = this.add.image(0, 0, cardBgKey(this, def.element, def.rarity, inner, inner)).setScale(0.5);
    const img = heroPortrait(this, 0, -2, unit.heroId, inner - 8);
    const shade = this.add.graphics();
    shade.fillStyle(0x0a0614, 0.7); shade.fillRect(-inner / 2 + 5, inner / 2 - 30, inner - 10, 25);
    const frame = this.add.image(0, 0, cardFrameKey(this, def.rarity, inner, inner)).setScale(0.5);
    const badge = this.add.graphics();
    badge.fillStyle(0x000000, 0.45); badge.fillCircle(-CELL / 2 + 21, -CELL / 2 + 23, 15);
    badge.fillStyle(tc, 1); badge.fillCircle(-CELL / 2 + 20, -CELL / 2 + 20, 15);
    badge.lineStyle(3, 0x1a1030, 1); badge.strokeCircle(-CELL / 2 + 20, -CELL / 2 + 20, 15);
    const tierT = txt(this, -CELL / 2 + 20, -CELL / 2 + 20, String(unit.tier), 18, '#ffffff');
    const rar = rarityBadge(this, CELL / 2 - 22, -CELL / 2 + 20, def.rarity, { size: 'sm' }).setScale(0.85);
    const stars = starRow(this, 0, CELL / 2 - 18, unit.tier, unit.tier, 20);
    c.add([bg, img, shade, frame, badge, tierT, rar, stars]);
    c.setSize(CELL, CELL);
    c.setInteractive({ draggable: true, useHandCursor: true });
    c.slotIndex = index;
    c.unit = unit;
    c.on('pointerup', () => {
      if (c._dragged) return;
      AudioSystem.play('click');
      const gold = Math.round(idleGoldPerTick(unit.tier) * AltarSystem.incomeMultiplier());
      const next = unit.tier >= MAX_TIER ? 'Bậc tối đa' : `Ghép 2 để lên bậc ${unit.tier + 1}`;
      this.toast(`${def.name} · Bậc ${TIER_NAMES[unit.tier]} · +${gold} vàng/${IDLE_TICK_SECONDS}s · ${next}`, 'info');
      this.tweens.add({ targets: c, scale: { from: 1.1, to: 1 }, duration: 200, ease: 'Back.easeOut' });
    });
    this.unitLayer.add(c);
    return c;
  }

  renderUnits() {
    this.unitViews.forEach((v) => v?.destroy());
    const slots = MergeSystem.slots();
    this.unitViews = slots.map((u, i) => (u ? this.createUnitView(i, u) : null));
  }

  onDragStart(obj) {
    const CELL = this.cell;
    obj._dragged = true;
    this.unitLayer.bringToTop(obj);
    obj.setScale(1.12);
    obj.setAlpha(0.92);
    const targets = MergeSystem.mergeTargets(obj.slotIndex);
    this.highlight.clear();
    for (const t of targets) {
      const c = this.slotCenter(t);
      this.highlight.lineStyle(6, 0x7dff8a, 1);
      this.highlight.strokeRoundedRect(c.x - CELL / 2 - 2, c.y - CELL / 2 - 2, CELL + 4, CELL + 4, 20);
    }
    this.highlight.setAlpha(1);
    this.hlTween = this.tweens.add({ targets: this.highlight, alpha: 0.35, duration: 380, yoyo: true, repeat: -1 });
  }

  onDragEnd(pointer, obj) {
    this.hlTween?.stop();
    this.highlight.clear();
    obj.setAlpha(1);
    const from = obj.slotIndex;
    const to = this.slotAt(pointer.x, pointer.y);
    this.time.delayedCall(0, () => { obj._dragged = false; });
    if (to < 0 || to === from) {
      const home = this.slotCenter(from);
      this.tweens.add({ targets: obj, x: home.x, y: home.y, scale: 1, duration: 160, ease: 'Back.easeOut' });
      return;
    }
    const res = MergeSystem.moveOrMerge(from, to);
    if (res.type === 'merge') {
      AudioSystem.play('merge');
      AudioSystem.vibrate(30);
      this.renderUnits();
      const v = this.unitViews[to];
      const c = this.slotCenter(to);
      burst(this, c.x, c.y, TIER_COLORS[res.unit.tier], 18);
      if (v) this.tweens.add({ targets: v, scale: { from: 1.35, to: 1 }, duration: 320, ease: 'Back.easeOut' });
      const def = getHeroDef(res.unit.heroId);
      floatText(this, c.x, c.y - 50, `Bậc ${res.unit.tier}!`, TEXT.green, 28);
      if (res.isNew) this.toast(`Mở khóa anh hùng mới: ${def.name}!`, 'reward');
      else if (res.starUp) this.toast(`${def.name} đạt ${res.unit.tier} sao!`, 'reward');
    } else if (res.type === 'maxed') {
      this.toast('Đã đạt bậc tối đa, không thể hợp nhất thêm', 'error');
      this.renderUnits();
    } else {
      AudioSystem.play('click');
      this.renderUnits();
    }
  }

  // ---------------- Nút hành động ----------------
  buildActions() {
    const y = this.btnY;
    this.upgradeBtn = new Button(this, 120, y, 196, 104, {
      label: 'Nâng cấp', icon: 'icon_altar', iconSize: 48, color: COLORS.purple, fontSize: 22, sub: 'Lv 1', subSize: 18,
      onClick: () => openAltarModal(this, () => this.refreshUI())
    });
    this.summonBtn = new Button(this, this.W / 2, y - 4, 240, 116, {
      label: 'TRIỆU HỒI', color: COLORS.orange, fontSize: 30, glow: true,
      sub: formatNumber(SummonSystem.goldCost()), subIcon: 'icon_gold', subSize: 24,
      onClick: () => this.doSummon('gold')
    });
    this.scrollBtn = new Button(this, this.W - 120, y, 196, 104, {
      label: 'Cuộn', icon: 'icon_scroll', iconSize: 48, color: COLORS.blue, fontSize: 22, sub: 'x0', subSize: 18,
      onClick: () => this.doSummon('scroll')
    });
    this.tweens.add({ targets: this.summonBtn, scale: 1.04, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  doSummon(type) {
    const r = SummonSystem.summon(type);
    if (!r.ok) {
      AudioSystem.play('error');
      this.toast(r.reason, 'error');
      return;
    }
    AudioSystem.play('summon');
    AudioSystem.vibrate(25);
    this.renderUnits();
    const def = getHeroDef(r.heroId);
    const c = this.slotCenter(r.slot);
    const v = this.unitViews[r.slot];
    if (v) {
      v.setScale(0);
      this.tweens.add({ targets: v, scale: 1, duration: 380, ease: 'Back.easeOut' });
    }
    // hiệu ứng xuất hiện riêng theo độ hiếm
    playAppear(this, c.x, c.y, def.rarity, { scale: this.cell / 150 });
    const rn = RARITIES[def.rarity].name;
    if (r.isNew) this.toast(`Anh hùng mới: ${def.name} (${rn})!`, 'reward');
    else if (def.rarity !== 'common') this.toast(`Triệu hồi ${rn}: ${def.name}`, 'success');
  }

  refreshUI() {
    const p = GameState.player;
    const empty = MergeSystem.emptyCount();
    this.boardCount.setText(`${BOARD_SIZE - empty}/${BOARD_SIZE}`);
    this.stageBtn.setLabel(stageLabel(p.campaignProgress.currentStage));
    this.incomeText.setText(`+${formatNumber(IdleIncomeSystem.goldPerTick())}/${IDLE_TICK_SECONDS}s`);
    this.powerText.setText(`Lực chiến đội: ${formatNumber(FormationSystem.teamPower())}`);
    const pw = this.powerText.width + 70, py = this.powerText.y;
    this.powerIcon.x = this.powerText.x - this.powerText.width / 2 - 22;
    this.powerPill.clear();
    this.powerPill.fillStyle(0x000000, 0.5); this.powerPill.fillRoundedRect(this.W / 2 - pw / 2, py - 20, pw, 40, 20);
    this.upgradeBtn.setSub(AltarSystem.isMax() ? 'Tối đa' : `Lv ${AltarSystem.level()}`);
    this.scrollBtn.setSub(`x${Inventory.count('summonScroll')}`);
    this.scrollBtn.setEnabled(Inventory.count('summonScroll') > 0 && empty > 0);
    this.summonBtn.setEnabled(GameState.gold >= SummonSystem.goldCost() && empty > 0);
  }

  showIncome({ perSlot }) {
    perSlot.forEach((g, i) => {
      if (g <= 0) return;
      const c = this.slotCenter(i);
      floatText(this, c.x + 10, c.y - 30, `+${formatNumber(g)}`, TEXT.gold, 20, 'icon_gold');
    });
  }
}
