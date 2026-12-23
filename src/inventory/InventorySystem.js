import GameState from '../core/GameState.js';
import { ITEMS, EQUIPMENT } from '../data/items.js';

/** Túi đồ: vật phẩm tiêu hao (đếm số lượng) và trang bị (danh sách). */
const Inventory = {
  count(itemId) {
    return GameState.player.inventory[itemId] || 0;
  },

  add(itemId, qty = 1) {
    if (!ITEMS[itemId]) return false;
    const inv = GameState.player.inventory;
    inv[itemId] = (inv[itemId] || 0) + qty;
    GameState.commit('inventory-add');
    return true;
  },

  consume(itemId, qty = 1) {
    const inv = GameState.player.inventory;
    if ((inv[itemId] || 0) < qty) return false;
    inv[itemId] -= qty;
    GameState.commit('inventory-use');
    return true;
  },

  listItems() {
    return Object.values(ITEMS).map((def) => ({ def, qty: this.count(def.id) }));
  },

  listEquipment() {
    return GameState.player.equipment
      .map((e) => ({ ...e, def: EQUIPMENT[e.itemId] }))
      .filter((e) => !!e.def);
  }
};

export default Inventory;
