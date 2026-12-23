/** Vật phẩm tiêu hao trong túi đồ. */
export const ITEMS = {
  summonScroll: {
    id: 'summonScroll', name: 'Cuộn Triệu Hồi', icon: 'icon_scroll',
    desc: 'Triệu hồi 1 anh hùng Epic trở lên ở màn hình HOME.'
  },
  expPotion: {
    id: 'expPotion', name: 'Bình Kinh Nghiệm', icon: 'icon_potion',
    desc: 'Tăng ngay 1 cấp cho anh hùng (dùng trong HEROES).'
  }
};

/** Trang bị mẫu (hệ thống mặc trang bị sẽ mở ở giai đoạn sau). */
export const EQUIPMENT = {
  wooden_sword: { id: 'wooden_sword', name: 'Kiếm Gỗ Sồi', slot: 'weapon', icon: 'equip_wooden_sword', rarity: 'common', stats: { atk: 12 } },
  leather_armor: { id: 'leather_armor', name: 'Giáp Da Thợ Săn', slot: 'armor', icon: 'equip_leather_armor', rarity: 'common', stats: { def: 8, hp: 60 } },
  apprentice_ring: { id: 'apprentice_ring', name: 'Nhẫn Học Đồ', slot: 'accessory', icon: 'equip_apprentice_ring', rarity: 'rare', stats: { atk: 6, spd: 4 } }
};
