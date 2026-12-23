import GameState from '../core/GameState.js';
import { DUNGEONS } from '../data/dungeons.js';
import { todayKey } from '../utils/format.js';

/** Làm mới lượt phó bản mỗi ngày (theo giờ máy). */
const DailySystem = {
  refresh() {
    const cp = GameState.player.campaignProgress;
    const today = todayKey();
    if (cp.lastDailyReset === today) return false;
    for (const d of DUNGEONS) {
      if (d.dailyAttempts > 0) {
        cp.dungeons[d.id] = cp.dungeons[d.id] || { attemptsLeft: d.dailyAttempts, clears: 0 };
        cp.dungeons[d.id].attemptsLeft = d.dailyAttempts;
      }
    }
    cp.lastDailyReset = today;
    GameState.commit('daily-reset');
    return true;
  }
};

export default DailySystem;
