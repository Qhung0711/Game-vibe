/** Công thức tăng trưởng dùng chung. */
export const LEVEL_UP_DIAMOND_REWARD = 20;

export function expToNextLevel(level) {
  return Math.floor(100 * Math.pow(level, 1.5));
}

export const SUMMON_GOLD_COST = 100;
export const MAX_TIER = 5;

export const ALTAR_MAX_LEVEL = 10;
export function altarUpgradeCost(level) {
  return Math.floor(300 * Math.pow(1.7, level - 1));
}
/** Tỉ lệ triệu hồi ra bậc 2 theo cấp Tế Đàn. */
export function altarTier2Chance(level) {
  return Math.min(0.5, (level - 1) * 0.05);
}
/** Hệ số thu nhập vàng nhàn rỗi theo cấp Tế Đàn. */
export function altarIncomeMultiplier(level) {
  return 1 + (level - 1) * 0.15;
}

export const HERO_MAX_LEVEL_BASE = 20;
export function heroMaxLevel(stars) {
  return HERO_MAX_LEVEL_BASE + (stars - 1) * 10;
}
export function heroLevelUpCost(level) {
  return Math.floor(60 * Math.pow(level, 1.35));
}

/** Vàng nhàn rỗi mỗi chu kỳ của một đơn vị trên bàn merge. */
export const IDLE_TICK_SECONDS = 5;
export function idleGoldPerTick(tier) {
  return 2 * Math.pow(3, tier - 1);
}
