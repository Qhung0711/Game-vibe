/** Danh sách hàng trong SHOP. currency: 'gold' | 'diamond'. */
export const DAILY_GIFT = { gold: 500, diamond: 10, expPotion: 1 };

export const SHOP_ITEMS = [
  { id: 'gold_small', name: 'Túi Vàng', icon: 'icon_gold_bag', price: 20, currency: 'diamond', reward: { gold: 1000 } },
  { id: 'gold_big', name: 'Rương Vàng', icon: 'icon_chest', price: 90, currency: 'diamond', reward: { gold: 5000 } },
  { id: 'scroll_1', name: 'Cuộn Triệu Hồi', icon: 'icon_scroll', price: 30, currency: 'diamond', reward: { summonScroll: 1 } },
  { id: 'scroll_5', name: 'Gói 5 Cuộn', icon: 'icon_scroll', price: 135, currency: 'diamond', reward: { summonScroll: 5 }, tag: '-10%' },
  { id: 'potion_1', name: 'Bình Kinh Nghiệm', icon: 'icon_potion', price: 300, currency: 'gold', reward: { expPotion: 1 } },
  { id: 'potion_5', name: 'Gói 5 Bình', icon: 'icon_potion', price: 1350, currency: 'gold', reward: { expPotion: 5 }, tag: '-10%' }
];
