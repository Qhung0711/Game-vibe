import GameState from '../core/GameState.js';
import Inventory from '../inventory/InventorySystem.js';

/** Cộng một gói thưởng dạng { gold, diamond, exp, summonScroll, expPotion }. */
export function grantReward(reward) {
  if (!reward) return;
  if (reward.gold) GameState.addGold(reward.gold, 'reward');
  if (reward.diamond) GameState.addDiamond(reward.diamond, 'reward');
  if (reward.summonScroll) Inventory.add('summonScroll', reward.summonScroll);
  if (reward.expPotion) Inventory.add('expPotion', reward.expPotion);
  if (reward.exp) GameState.addPlayerExp(reward.exp);
}

export const REWARD_ICONS = {
  gold: 'icon_gold',
  diamond: 'icon_diamond',
  summonScroll: 'icon_scroll',
  expPotion: 'icon_potion',
  exp: 'icon_exp'
};

export function rewardEntries(reward) {
  return Object.entries(reward || {})
    .filter(([k, v]) => v > 0 && REWARD_ICONS[k])
    .map(([k, v]) => ({ key: k, amount: v, icon: REWARD_ICONS[k] }));
}
