import GameState from '../core/GameState.js';
import { ALTAR_MAX_LEVEL, altarUpgradeCost, altarTier2Chance, altarIncomeMultiplier } from '../data/progression.js';

/** Tế Đàn Triệu Hồi – nâng cấp để tăng tỉ lệ ra bậc 2 và thu nhập vàng. */
const AltarSystem = {
  level() {
    return GameState.player.mergeBoard.altarLevel;
  },
  isMax() {
    return this.level() >= ALTAR_MAX_LEVEL;
  },
  upgradeCost() {
    return altarUpgradeCost(this.level());
  },
  tier2Chance(level = this.level()) {
    return altarTier2Chance(level);
  },
  incomeMultiplier(level = this.level()) {
    return altarIncomeMultiplier(level);
  },
  upgrade() {
    if (this.isMax()) return { ok: false, reason: 'Tế Đàn đã đạt cấp tối đa' };
    const cost = this.upgradeCost();
    if (!GameState.spendGold(cost, 'altar-upgrade')) return { ok: false, reason: 'Không đủ vàng' };
    GameState.player.mergeBoard.altarLevel += 1;
    GameState.addPlayerExp(15);
    return { ok: true, level: this.level() };
  }
};

export default AltarSystem;
