import { getHeroDef } from '../data/heroes.js';
import { RARITIES } from '../data/elements.js';

/** Tính chỉ số thực tế của anh hùng theo cấp và sao. */
export function computeHeroStats(owned) {
  const def = getHeroDef(owned.heroId);
  if (!def) return { hp: 0, atk: 0, def: 0, spd: 0 };
  const lvMul = 1 + 0.12 * (owned.level - 1);
  const starMul = 1 + 0.25 * (owned.stars - 1);
  const rarMul = RARITIES[def.rarity].statMul;
  const m = lvMul * starMul * rarMul;
  return {
    hp: Math.round(def.base.hp * m),
    atk: Math.round(def.base.atk * m),
    def: Math.round(def.base.def * m),
    spd: Math.round(def.base.spd + (owned.stars - 1) * 2)
  };
}

export function powerFromStats(s) {
  return Math.round(s.hp * 0.25 + s.atk * 3 + s.def * 2.5 + s.spd * 0.8);
}

export function computeHeroPower(owned) {
  return powerFromStats(computeHeroStats(owned));
}
