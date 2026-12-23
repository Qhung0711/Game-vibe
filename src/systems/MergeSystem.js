import GameState from '../core/GameState.js';
import HeroCollection from '../heroes/HeroCollection.js';
import { MAX_TIER } from '../data/progression.js';
import { uid } from '../utils/random.js';

export const BOARD_COLS = 4;
export const BOARD_ROWS = 3;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS;

/** Bàn hợp nhất 4x3: kéo 2 anh hùng giống nhau, cùng bậc để lên bậc cao hơn. */
const MergeSystem = {
  slots() {
    return GameState.player.mergeBoard.slots;
  },

  emptyCount() {
    return this.slots().filter((s) => !s).length;
  },

  findEmptySlot() {
    return this.slots().findIndex((s) => !s);
  },

  placeUnit(heroId, tier = 1) {
    const idx = this.findEmptySlot();
    if (idx < 0) return -1;
    this.slots()[idx] = { id: uid('u'), heroId, tier };
    GameState.commit('merge-place');
    return idx;
  },

  canMerge(a, b) {
    return !!a && !!b && a.heroId === b.heroId && a.tier === b.tier && a.tier < MAX_TIER;
  },

  /** Thả đơn vị từ ô `from` vào ô `to`. Trả về kết quả để UI hiển thị hiệu ứng. */
  moveOrMerge(from, to) {
    const slots = this.slots();
    if (from === to || from < 0 || to < 0 || from >= BOARD_SIZE || to >= BOARD_SIZE) return { type: 'none' };
    const a = slots[from];
    const b = slots[to];
    if (!a) return { type: 'none' };
    if (!b) {
      slots[to] = a; slots[from] = null;
      GameState.commit('merge-move');
      return { type: 'move' };
    }
    if (this.canMerge(a, b)) {
      const newTier = a.tier + 1;
      slots[to] = { id: uid('u'), heroId: a.heroId, tier: newTier };
      slots[from] = null;
      GameState.player.stats.totalMerges += 1;
      const reg = HeroCollection.registerTier(a.heroId, newTier);
      GameState.addPlayerExp(newTier * 6);
      return { type: 'merge', unit: slots[to], ...reg };
    }
    if (a.heroId === b.heroId && a.tier === b.tier && a.tier >= MAX_TIER) {
      return { type: 'maxed' };
    }
    slots[to] = a; slots[from] = b;
    GameState.commit('merge-swap');
    return { type: 'swap' };
  },

  /** Tìm các ô có thể hợp nhất với ô `index` (để tô sáng khi kéo). */
  mergeTargets(index) {
    const slots = this.slots();
    const src = slots[index];
    return slots.map((s, i) => (i !== index && this.canMerge(src, s) ? i : -1)).filter((i) => i >= 0);
  }
};

export default MergeSystem;
