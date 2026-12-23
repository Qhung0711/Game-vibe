import GameState from '../core/GameState.js';
import { SHOP_ITEMS, DAILY_GIFT } from '../data/shop.js';
import { grantReward } from './RewardSystem.js';
import { todayKey } from '../utils/format.js';

const ShopSystem = {
  items() {
    return SHOP_ITEMS;
  },

  canClaimDaily() {
    return GameState.player.shop.lastFreeGift !== todayKey();
  },

  claimDaily() {
    if (!this.canClaimDaily()) return { ok: false, reason: 'Hôm nay bạn đã nhận quà rồi' };
    GameState.player.shop.lastFreeGift = todayKey();
    grantReward(DAILY_GIFT);
    return { ok: true, reward: DAILY_GIFT };
  },

  buy(itemId) {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, reason: 'Vật phẩm không tồn tại' };
    const paid = item.currency === 'diamond'
      ? GameState.spendDiamond(item.price, 'shop')
      : GameState.spendGold(item.price, 'shop');
    if (!paid) return { ok: false, reason: item.currency === 'diamond' ? 'Không đủ kim cương' : 'Không đủ vàng' };
    grantReward(item.reward);
    return { ok: true, item };
  }
};

export default ShopSystem;
