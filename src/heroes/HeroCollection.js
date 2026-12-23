import GameState from '../core/GameState.js';
import { getHeroDef } from '../data/heroes.js';
import { MAX_TIER } from '../data/progression.js';
import { uid } from '../utils/random.js';
import { computeHeroPower } from './HeroStats.js';

/** Quản lý danh sách anh hùng người chơi sở hữu. */
const HeroCollection = {
  all() {
    return GameState.player.heroCollection;
  },

  getByUid(heroUid) {
    return this.all().find((h) => h.uid === heroUid) || null;
  },

  getByHeroId(heroId) {
    return this.all().find((h) => h.heroId === heroId) || null;
  },

  owns(heroId) {
    return !!this.getByHeroId(heroId);
  },

  /**
   * Ghi nhận anh hùng xuất hiện trên bàn merge với bậc `tier`.
   * Lần đầu => mở khóa vào bộ sưu tập; bậc cao hơn => tăng sao.
   */
  registerTier(heroId, tier) {
    if (!getHeroDef(heroId)) return { isNew: false, starUp: false };
    let hero = this.getByHeroId(heroId);
    if (!hero) {
      hero = { uid: uid('h'), heroId, level: 1, exp: 0, stars: Math.min(MAX_TIER, tier) };
      this.all().push(hero);
      GameState.commit('hero-unlocked');
      return { isNew: true, starUp: false, hero };
    }
    if (tier > hero.stars) {
      hero.stars = Math.min(MAX_TIER, tier);
      GameState.commit('hero-star');
      return { isNew: false, starUp: true, hero };
    }
    return { isNew: false, starUp: false, hero };
  },

  sortedByPower() {
    return [...this.all()].sort((a, b) => computeHeroPower(b) - computeHeroPower(a));
  }
};

export default HeroCollection;
