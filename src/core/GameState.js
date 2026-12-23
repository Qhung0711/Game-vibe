import EventBus, { EVENTS } from './EventBus.js';
import SaveManager from '../utils/SaveManager.js';
import { createDefaultPlayer } from '../data/defaultPlayer.js';
import { expToNextLevel, LEVEL_UP_DIAMOND_REWARD } from '../data/progression.js';

/**
 * Nguồn dữ liệu duy nhất của người chơi. Mọi thay đổi tài nguyên đi qua đây
 * để phát sự kiện cập nhật UI và hẹn giờ lưu game.
 */
class GameStateClass {
  constructor() {
    this.player = null;
    this.isNewPlayer = false;
    this._saveTimer = null;
  }

  init() {
    const loaded = SaveManager.load();
    this.isNewPlayer = !loaded;
    this.player = loaded || createDefaultPlayer();
    this.save();
    return this.player;
  }

  save() {
    if (!this.player) return false;
    clearTimeout(this._saveTimer);
    this._saveTimer = null;
    this.player.lastSaveAt = Date.now();
    const ok = SaveManager.save(this.player);
    if (ok) EventBus.emit(EVENTS.SAVED, this.player.lastSaveAt);
    return ok;
  }

  /** Báo dữ liệu đã đổi: cập nhật UI ngay, lưu sau một nhịp ngắn để gộp nhiều thay đổi. */
  commit(reason = 'update') {
    EventBus.emit(EVENTS.STATE_CHANGED, reason);
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.save(), 600);
  }

  reset() {
    SaveManager.clear();
    this.player = createDefaultPlayer();
    this.isNewPlayer = true;
    this.save();
    EventBus.emit(EVENTS.STATE_RESET);
    EventBus.emit(EVENTS.STATE_CHANGED, 'reset');
  }

  // ---------- Tài nguyên ----------
  get gold() { return this.player.gold; }
  get diamond() { return this.player.diamond; }

  addGold(amount, reason = 'gold') {
    const n = Math.max(0, Math.floor(amount));
    this.player.gold += n;
    this.commit(reason);
    return n;
  }

  spendGold(amount, reason = 'spend-gold') {
    const n = Math.ceil(amount);
    if (this.player.gold < n) return false;
    this.player.gold -= n;
    this.commit(reason);
    return true;
  }

  addDiamond(amount, reason = 'diamond') {
    const n = Math.max(0, Math.floor(amount));
    this.player.diamond += n;
    this.commit(reason);
    return n;
  }

  spendDiamond(amount, reason = 'spend-diamond') {
    const n = Math.ceil(amount);
    if (this.player.diamond < n) return false;
    this.player.diamond -= n;
    this.commit(reason);
    return true;
  }

  /** Cộng kinh nghiệm người chơi, tự lên cấp và thưởng kim cương. */
  addPlayerExp(amount) {
    const p = this.player;
    p.experience += Math.max(0, Math.floor(amount));
    let levels = 0;
    while (p.experience >= expToNextLevel(p.level)) {
      p.experience -= expToNextLevel(p.level);
      p.level += 1;
      levels += 1;
      p.diamond += LEVEL_UP_DIAMOND_REWARD;
      EventBus.emit(EVENTS.LEVEL_UP, { level: p.level, diamonds: LEVEL_UP_DIAMOND_REWARD });
    }
    this.commit('exp');
    return levels;
  }
}

export const GameState = new GameStateClass();
export default GameState;
