import GameState from '../core/GameState.js';
import EventBus, { EVENTS } from '../core/EventBus.js';
import Modal from './Modal.js';
import { Button, txt } from './UIKit.js';
import { confirmModal } from './ConfirmModal.js';
import { COLORS, TEXT } from './Theme.js';
import { formatTime } from '../utils/format.js';

/** Hồ sơ & cài đặt: đổi tên, âm thanh, rung, lưu game, xóa dữ liệu. */
export function openSettings(scene, { onReset } = {}) {
  const m = new Modal(scene, { title: 'Hồ sơ & Cài đặt', width: 620, height: 900 });
  const W = 620;
  const render = () => {
    m.clearBody();
    const p = GameState.player;
    m.body.add(scene.add.image(110, 130, `avatar_${p.avatar}`).setDisplaySize(130, 130));
    m.body.add(txt(scene, 200, 100, p.username, 30, '#ffffff', { originX: 0 }));
    m.body.add(txt(scene, 200, 140, `Cấp ${p.level} · ID ${p.id.slice(0, 14)}`, 18, TEXT.soft, { originX: 0 }));
    m.body.add(new Button(scene, 290, 186, 180, 56, {
      label: 'Đổi tên', color: COLORS.blue, fontSize: 22,
      onClick: () => {
        const name = window.prompt('Nhập tên mới (2-16 ký tự):', p.username);
        if (name === null) return;
        const clean = name.trim().replace(/\s+/g, ' ');
        if (clean.length < 2 || clean.length > 16) { EventBus.emit(EVENTS.TOAST, 'Tên phải từ 2 đến 16 ký tự', 'error'); return; }
        p.username = clean;
        GameState.commit('rename');
        EventBus.emit(EVENTS.TOAST, 'Đã đổi tên thành công', 'success');
        render();
      }
    }));

    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.3); g.fillRoundedRect(36, 236, W - 72, 132, 16);
    m.body.add(g);
    const s = p.stats;
    const statRows = [
      ['Triệu hồi', s.totalSummons], ['Hợp nhất', s.totalMerges],
      ['Trận thắng', s.battlesWon], ['Ải cao nhất', p.campaignProgress.highestCleared]
    ];
    statRows.forEach(([k, v], i) => {
      const x = i % 2 === 0 ? 64 : W / 2 + 20, y = 270 + Math.floor(i / 2) * 60;
      m.body.add(txt(scene, x, y, k, 20, TEXT.soft, { originX: 0 }));
      m.body.add(txt(scene, x + 220, y, String(v), 22, '#ffffff', { originX: 1 }));
    });

    const toggles = [
      { key: 'sfx', label: 'Âm thanh hiệu ứng' },
      { key: 'vibration', label: 'Rung khi chạm' }
    ];
    toggles.forEach((t, i) => {
      const y = 420 + i * 84;
      m.body.add(txt(scene, 50, y, t.label, 24, '#ffffff', { originX: 0 }));
      const on = !!p.settings[t.key];
      m.body.add(new Button(scene, W - 120, y, 150, 62, {
        label: on ? 'BẬT' : 'TẮT', color: on ? COLORS.green : COLORS.gray, fontSize: 24,
        onClick: () => { p.settings[t.key] = !p.settings[t.key]; GameState.commit('settings'); render(); }
      }));
    });

    m.body.add(txt(scene, W / 2, 600, `Lưu lần cuối: ${formatTime(p.lastSaveAt)} (tự động lưu)`, 18, TEXT.soft));
    m.body.add(new Button(scene, W / 2, 670, 360, 80, {
      label: 'Lưu game ngay', color: COLORS.blue, fontSize: 26,
      onClick: () => {
        const ok = GameState.save();
        EventBus.emit(EVENTS.TOAST, ok ? 'Đã lưu dữ liệu' : 'Không thể lưu (bộ nhớ bị chặn)', ok ? 'success' : 'error');
        render();
      }
    }));
    m.body.add(new Button(scene, W / 2, 780, 360, 80, {
      label: 'Xóa dữ liệu & chơi lại', color: COLORS.red, fontSize: 24,
      onClick: () => confirmModal(scene, {
        title: 'Xóa dữ liệu?',
        message: 'Toàn bộ tiến trình sẽ bị xóa và không thể khôi phục.',
        okLabel: 'Xóa',
        onOk: () => { m.close(); GameState.reset(); onReset?.(); }
      })
    }));
  };
  render();
  return m;
}
