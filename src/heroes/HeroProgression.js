import GameState from '../core/GameState.js';
import Inventory from '../inventory/InventorySystem.js';
import { heroLevelUpCost, heroMaxLevel } from '../data/progression.js';
import HeroCollection from './HeroCollection.js';

/** Nâng cấp anh hùng bằng vàng hoặc Bình Kinh Nghiệm. */
const HeroProgression = {
  maxLevel(hero) {
    return heroMaxLevel(hero.stars);
  },

  levelUpCost(hero) {
    return heroLevelUpCost(hero.level);
  },

  isMaxLevel(hero) {
    return hero.level >= this.maxLevel(hero);
  },

  levelUpWithGold(heroUid) {
    const hero = HeroCollection.getByUid(heroUid);
    if (!hero) return { ok: false, reason: 'Không tìm thấy anh hùng' };
    if (this.isMaxLevel(hero)) return { ok: false, reason: 'Đã đạt cấp tối đa. Hợp nhất để tăng sao!' };
    const cost = this.levelUpCost(hero);
    if (!GameState.spendGold(cost, 'hero-levelup')) return { ok: false, reason: 'Không đủ vàng' };
    hero.level += 1;
    GameState.addPlayerExp(5);
    return { ok: true, hero };
  },

  levelUpWithPotion(heroUid) {
    const hero = HeroCollection.getByUid(heroUid);
    if (!hero) return { ok: false, reason: 'Không tìm thấy anh hùng' };
    if (this.isMaxLevel(hero)) return { ok: false, reason: 'Đã đạt cấp tối đa. Hợp nhất để tăng sao!' };
    if (!Inventory.consume('expPotion', 1)) return { ok: false, reason: 'Hết Bình Kinh Nghiệm (mua tại SHOP)' };
    hero.level += 1;
    GameState.commit('hero-potion');
    return { ok: true, hero };
  }
};

export default HeroProgression;
