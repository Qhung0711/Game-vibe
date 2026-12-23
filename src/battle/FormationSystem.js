import GameState from '../core/GameState.js';
import HeroCollection from '../heroes/HeroCollection.js';
import { computeHeroPower } from '../heroes/HeroStats.js';

export const FORMATION_SIZE = 5;

/** Đội hình 5 vị trí: 2 hàng trước (0,1) + 3 hàng sau (2,3,4). */
const FormationSystem = {
  slots() {
    const f = GameState.player.campaignProgress.formation;
    // loại bỏ uid không còn tồn tại
    for (let i = 0; i < f.length; i++) if (f[i] && !HeroCollection.getByUid(f[i])) f[i] = null;
    return f;
  },

  heroes() {
    return this.slots().map((u) => (u ? HeroCollection.getByUid(u) : null));
  },

  isInTeam(heroUid) {
    return this.slots().includes(heroUid);
  },

  toggle(heroUid) {
    const f = this.slots();
    const idx = f.indexOf(heroUid);
    if (idx >= 0) {
      f[idx] = null;
      GameState.commit('formation');
      return { ok: true, added: false };
    }
    const empty = f.indexOf(null);
    if (empty < 0) return { ok: false, reason: 'Đội hình đã đủ 5 anh hùng' };
    f[empty] = heroUid;
    GameState.commit('formation');
    return { ok: true, added: true, slot: empty };
  },

  removeAt(index) {
    const f = this.slots();
    if (!f[index]) return false;
    f[index] = null;
    GameState.commit('formation');
    return true;
  },

  autoFill() {
    const best = HeroCollection.sortedByPower().slice(0, FORMATION_SIZE);
    const f = this.slots();
    for (let i = 0; i < FORMATION_SIZE; i++) f[i] = best[i]?.uid || null;
    GameState.commit('formation');
  },

  count() {
    return this.slots().filter(Boolean).length;
  },

  teamPower() {
    return this.heroes().reduce((s, h) => s + (h ? computeHeroPower(h) : 0), 0);
  }
};

export default FormationSystem;
