import EventBus, { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import Modal from './Modal.js';
import { Button, txt, burst } from './UIKit.js';
import { COLORS, TEXT } from './Theme.js';
import AltarSystem from '../systems/AltarSystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import { ALTAR_MAX_LEVEL } from '../data/progression.js';
import { formatNumber } from '../utils/format.js';

/** Bảng nâng cấp Tế Đàn Triệu Hồi. */
export function openAltarModal(scene, onChanged) {
  const m = new Modal(scene, { title: 'Tế Đàn Triệu Hồi', width: 600, height: 640, onClose: onChanged });
  const W = 600;
  const render = () => {
    m.clearBody();
    const lv = AltarSystem.level();
    const max = AltarSystem.isMax();
    const icon = scene.add.image(W / 2, 140, 'icon_altar').setDisplaySize(150, 150);
    scene.tweens.add({ targets: icon, y: 130, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.easeInOut' });
    m.body.add(icon);
    m.body.add(txt(scene, W / 2, 236, `Cấp ${lv} / ${ALTAR_MAX_LEVEL}`, 32, TEXT.gold));

    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.35); g.fillRoundedRect(40, 270, W - 80, 170, 16);
    m.body.add(g);
    const pct = (v) => `${Math.round(v * 100)}%`;
    const next = max ? lv : lv + 1;
    const rows = [
      ['Tỉ lệ triệu hồi bậc 2', pct(AltarSystem.tier2Chance(lv)), pct(AltarSystem.tier2Chance(next))],
      ['Thu nhập vàng nhàn rỗi', `x${AltarSystem.incomeMultiplier(lv).toFixed(2)}`, `x${AltarSystem.incomeMultiplier(next).toFixed(2)}`]
    ];
    rows.forEach(([k, a, b], i) => {
      const y = 310 + i * 80;
      m.body.add(txt(scene, 70, y, k, 22, TEXT.soft, { originX: 0 }));
      m.body.add(txt(scene, 70, y + 34, max ? `${a} (tối đa)` : `${a}  ➜  ${b}`, 26, max ? '#ffffff' : TEXT.green, { originX: 0 }));
    });
    const cost = AltarSystem.upgradeCost();
    const btn = new Button(scene, W / 2, 540, 320, 100, {
      label: max ? 'Đã tối đa' : 'Nâng cấp', icon: 'icon_upgrade', color: COLORS.green, fontSize: 28,
      sub: max ? '' : formatNumber(cost), subIcon: max ? null : 'icon_gold',
      onClick: () => {
        const r = AltarSystem.upgrade();
        if (!r.ok) { AudioSystem.play('error'); EventBus.emit(EVENTS.TOAST, r.reason, 'error'); return; }
        AudioSystem.play('merge');
        EventBus.emit(EVENTS.TOAST, `Tế Đàn đạt cấp ${r.level}!`, 'success');
        render();
        const wp = m.toWorld(W / 2, 140);
        burst(scene, wp.x, wp.y, 0xc77dff, 20);
      }
    }).setEnabled(!max && GameState.gold >= cost);
    m.body.add(btn);
  };
  render();
  return m;
}
