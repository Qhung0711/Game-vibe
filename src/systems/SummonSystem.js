import GameState from '../core/GameState.js';
import MergeSystem from './MergeSystem.js';
import AltarSystem from './AltarSystem.js';
import Inventory from '../inventory/InventorySystem.js';
import HeroCollection from '../heroes/HeroCollection.js';
import { HEROES } from '../data/heroes.js';
import { RARITIES } from '../data/elements.js';
import { SUMMON_GOLD_COST } from '../data/progression.js';
import { weightedPick, pick } from '../utils/random.js';

/** Triệu hồi anh hùng lên bàn merge bằng vàng hoặc Cuộn Triệu Hồi. */
const SummonSystem = {
  goldCost() {
    return SUMMON_GOLD_COST;
  },

  rollHero(premium = false) {
    // Chỉ xét các độ hiếm đang có anh hùng trong danh mục.
    const available = Object.values(RARITIES).filter((r) => HEROES.some((h) => h.rarity === r.key));
    const entries = available
      .map((r) => ({ value: r.key, weight: premium ? r.premiumWeight : r.weight }))
      .filter((e) => e.weight > 0);
    const rarity = weightedPick(entries);
    return pick(HEROES.filter((h) => h.rarity === rarity));
  },

  summon(type = 'gold') {
    if (MergeSystem.findEmptySlot() < 0) return { ok: false, reason: 'Bàn hợp nhất đã đầy! Hãy hợp nhất bớt.' };
    if (type === 'scroll') {
      if (!Inventory.consume('summonScroll', 1)) return { ok: false, reason: 'Không có Cuộn Triệu Hồi (mua tại SHOP)' };
    } else if (!GameState.spendGold(this.goldCost(), 'summon')) {
      return { ok: false, reason: 'Không đủ vàng để triệu hồi' };
    }
    const def = this.rollHero(type === 'scroll');
    const tier = Math.random() < AltarSystem.tier2Chance() ? 2 : 1;
    const slot = MergeSystem.placeUnit(def.id, tier);
    const reg = HeroCollection.registerTier(def.id, tier);
    GameState.player.stats.totalSummons += 1;
    GameState.addPlayerExp(3);
    return { ok: true, heroId: def.id, tier, slot, isNew: reg.isNew };
  }
};

export default SummonSystem;
