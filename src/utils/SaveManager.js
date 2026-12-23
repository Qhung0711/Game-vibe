import { SAVE_KEY, SAVE_VERSION } from '../core/config.js';
import { createDefaultPlayer } from '../data/defaultPlayer.js';
import { deepFill } from './deepFill.js';

/** Lưu/nạp dữ liệu người chơi bằng LocalStorage, có kiểm tra phiên bản và dữ liệu hỏng. */
const SaveManager = {
  isAvailable() {
    try {
      const k = '__hm_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  },

  save(player) {
    try {
      const payload = { version: SAVE_VERSION, savedAt: Date.now(), data: player };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch (err) {
      console.warn('[SaveManager] Không thể lưu game:', err);
      return false;
    }
  },

  load() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const payload = JSON.parse(raw);
      if (!payload || typeof payload !== 'object' || !payload.data) return null;
      const data = this.migrate(payload.data, payload.version || 0);
      return this.validate(data);
    } catch (err) {
      console.warn('[SaveManager] Save bị lỗi, tạo dữ liệu mới:', err);
      return null;
    }
  },

  migrate(data, version) {
    // Chỗ dành cho việc nâng cấp cấu trúc save ở các phiên bản sau.
    if (version < SAVE_VERSION) data.version = SAVE_VERSION;
    return data;
  },

  validate(data) {
    const filled = deepFill(data, createDefaultPlayer());
    const num = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d);
    filled.level = Math.max(1, Math.floor(num(filled.level, 1)));
    filled.experience = num(filled.experience, 0);
    filled.gold = Math.floor(num(filled.gold, 0));
    filled.diamond = Math.floor(num(filled.diamond, 0));
    if (!Array.isArray(filled.heroCollection)) filled.heroCollection = [];
    const slots = filled.mergeBoard.slots;
    if (!Array.isArray(slots) || slots.length !== 12) {
      filled.mergeBoard.slots = Array.from({ length: 12 }, (_, i) => (Array.isArray(slots) ? slots[i] || null : null));
    }
    if (!Array.isArray(filled.campaignProgress.formation) || filled.campaignProgress.formation.length !== 5) {
      filled.campaignProgress.formation = [null, null, null, null, null];
    }
    return filled;
  },

  clear() {
    try { window.localStorage.removeItem(SAVE_KEY); } catch { /* bỏ qua */ }
  },

  hasSave() {
    try { return !!window.localStorage.getItem(SAVE_KEY); } catch { return false; }
  }
};

export default SaveManager;
