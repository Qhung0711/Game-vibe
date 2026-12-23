import GameState from '../core/GameState.js';
import { LAYOUT } from '../core/config.js';
import { expToNextLevel } from '../data/progression.js';
import { formatNumber } from '../utils/format.js';
import { COLORS, TEXT } from './Theme.js';
import { txt, resourcePill, ProgressBar, makeTappable } from './UIKit.js';

/** Thanh trên: avatar, tên, cấp, kinh nghiệm, vàng, kim cương. */
export default class TopBar {
  constructor(scene, { onAvatar, onGold, onDiamond }) {
    this.scene = scene;
    const W = scene.scale.width;
    const H = LAYOUT.TOP_BAR_H;
    this.root = scene.add.container(0, 0).setDepth(500);

    const bg = scene.add.graphics();
    bg.fillStyle(0x0d0a22, 0.92); bg.fillRect(0, 0, W, H);
    bg.fillStyle(0x2a1f5e, 0.6); bg.fillRect(0, 0, W, H * 0.5);
    bg.fillStyle(COLORS.border, 1); bg.fillRect(0, H - 4, W, 4);
    bg.fillStyle(0x000000, 0.35); bg.fillRect(0, H, W, 8);
    // chặn chạm xuyên xuống scene dưới
    const blocker = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0).setInteractive();
    this.root.add([bg, blocker]);

    // Avatar
    this.avatarWrap = scene.add.container(66, H / 2);
    const ring = scene.add.graphics();
    ring.fillStyle(0x000000, 0.5); ring.fillCircle(0, 4, 50);
    ring.fillStyle(COLORS.border, 1); ring.fillCircle(0, 0, 50);
    ring.fillStyle(0x6a3dd6, 1); ring.fillCircle(0, 0, 45);
    this.avatar = scene.add.image(0, 0, `avatar_${GameState.player.avatar}`).setDisplaySize(86, 86);
    const lvBg = scene.add.graphics();
    lvBg.fillStyle(0x1a1030, 1); lvBg.fillRoundedRect(-30, 30, 60, 26, 12);
    lvBg.lineStyle(2, COLORS.border, 1); lvBg.strokeRoundedRect(-30, 30, 60, 26, 12);
    this.levelText = txt(scene, 0, 43, 'Lv 1', 18, TEXT.gold);
    this.gear = scene.add.image(40, -36, 'icon_gear').setDisplaySize(30, 30);
    this.avatarWrap.add([ring, this.avatar, lvBg, this.levelText, this.gear]);
    this.avatarWrap.setSize(104, 104);
    makeTappable(this.avatarWrap, onAvatar);

    this.nameText = txt(scene, 128, 38, '', 24, TEXT.white, { originX: 0 });
    this.expBar = new ProgressBar(scene, 128 + 85, 76, 170, 20, 0x5ac8ff);
    this.expText = txt(scene, 128 + 85, 76, '', 14, TEXT.white);

    this.goldPill = resourcePill(scene, 408, H / 2 - 2, 168, 'icon_gold', '0', onGold);
    this.diamondPill = resourcePill(scene, 610, H / 2 - 2, 196, 'icon_diamond', '0', onDiamond);

    this.root.add([this.avatarWrap, this.nameText, this.expBar, this.expText, this.goldPill, this.diamondPill]);
    this.refresh();
  }

  refresh() {
    const p = GameState.player;
    this.avatar.setTexture(`avatar_${p.avatar}`).setDisplaySize(86, 86);
    this.levelText.setText(`Lv ${p.level}`);
    let name = p.username;
    if (name.length > 13) name = name.slice(0, 12) + '…';
    this.nameText.setText(name);
    const need = expToNextLevel(p.level);
    this.expBar.setValue(p.experience / need);
    this.expText.setText(`${formatNumber(p.experience)}/${formatNumber(need)}`);
    this.goldPill.valueText.setText(formatNumber(p.gold));
    this.diamondPill.valueText.setText(formatNumber(p.diamond));
  }

  bump(which) {
    const target = which === 'diamond' ? this.diamondPill : this.goldPill;
    this.scene.tweens.add({ targets: target, scale: { from: 1.12, to: 1 }, duration: 220, ease: 'Back.easeOut' });
  }
}
