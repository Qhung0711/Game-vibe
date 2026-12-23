import { SAVE_KEY, SAVE_VERSION } from '../core/config.js';
import { createDefaultPlayer } from '../data/defaultPlayer.js';
import { deepFill } from './deepFill.js';
import { HERO_MAP, LEGACY_HERO_MAP } from '../data/heroes.js';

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
    if (version < 2) migrateV1toV2(data);
    data.version = SAVE_VERSION;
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
    filled.heroCollection = filled.heroCollection.filter((h) => h && HERO_MAP[h.heroId]);
    if (!HERO_MAP[filled.avatar]) filled.avatar = filled.heroCollection[0]?.heroId || 'blaze_knight';
    if (Array.isArray(filled.mergeBoard.slots)) {
      filled.mergeBoard.slots = filled.mergeBoard.slots.map((u) => (u && HERO_MAP[u.heroId] ? u : null));
    }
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

/**
 * v1 -> v2: thay 10 anh hùng cũ bằng 6 anh hùng mới. Gộp bản trùng (giữ cấp/sao cao nhất),
 * cập nhật bàn merge, đội hình và avatar để người chơi không mất tiến trình.
 */
function migrateV1toV2(data) {
  const mapId = (id) => (HERO_MAP[id] ? id : LEGACY_HERO_MAP[id] || null);
  const byHero = new Map();
  const uidRemap = new Map();
  for (const h of Array.isArray(data.heroCollection) ? data.heroCollection : []) {
    const newId = mapId(h.heroId);
    if (!newId) continue;
    const kept = byHero.get(newId);
    if (!kept) {
      byHero.set(newId, { ...h, heroId: newId });
      uidRemap.set(h.uid, h.uid);
    } else {
      kept.level = Math.max(kept.level || 1, h.level || 1);
      kept.stars = Math.max(kept.stars || 1, h.stars || 1);
      uidRemap.set(h.uid, kept.uid);
    }
  }
  data.heroCollection = [...byHero.values()];
  if (data.mergeBoard && Array.isArray(data.mergeBoard.slots)) {
    data.mergeBoard.slots = data.mergeBoard.slots.map((u) => {
      if (!u) return null;
      const id = mapId(u.heroId);
      return id ? { ...u, heroId: id } : null;
    });
  }
  const cp = data.campaignProgress;
  if (cp && Array.isArray(cp.formation)) {
    const seen = new Set();
    cp.formation = cp.formation.map((uid) => {
      const n = uid ? uidRemap.get(uid) : null;
      if (!n || seen.has(n)) return null;
      seen.add(n);
      return n;
    });
  }
  data.avatar = mapId(data.avatar) || 'blaze_knight';
  if (!byHero.has(data.avatar) && data.heroCollection[0]) data.avatar = data.heroCollection[0].heroId;
}
