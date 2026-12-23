export const ELEMENTS = {
  fire: { name: 'Hỏa', color: 0xff6b3d, light: 0xffb37a, dark: 0x8a2a12 },
  water: { name: 'Thủy', color: 0x3da5ff, light: 0x9fd6ff, dark: 0x15457f },
  nature: { name: 'Mộc', color: 0x5ccf5a, light: 0xb6f29a, dark: 0x1f6b2a },
  light: { name: 'Quang', color: 0xffd65c, light: 0xfff1b0, dark: 0x8f6a12 },
  dark: { name: 'Ám', color: 0xa05cff, light: 0xd4b0ff, dark: 0x3f1a7a }
};

/**
 * 5 cấp độ hiếm (Giai đoạn 2). Mỗi cấp có màu, viền thẻ, ánh sáng và hiệu ứng xuất hiện riêng
 * (xem ui/rarity/CardFrames.js và ui/rarity/RarityFX.js).
 */
export const RARITIES = {
  common: { key: 'common', name: 'Common', vi: 'Thường', short: 'C', color: 0x9aa4b2, light: 0xdfe5ee, dark: 0x4a5160, weight: 45, premiumWeight: 0, statMul: 1, order: 0 },
  rare: { key: 'rare', name: 'Rare', vi: 'Hiếm', short: 'R', color: 0x3d8bff, light: 0xa8d0ff, dark: 0x163d8a, weight: 35, premiumWeight: 0, statMul: 1.1, order: 1 },
  epic: { key: 'epic', name: 'Epic', vi: 'Sử thi', short: 'E', color: 0xa64dff, light: 0xdcb6ff, dark: 0x4a1a8a, weight: 14, premiumWeight: 70, statMul: 1.25, order: 2 },
  legendary: { key: 'legendary', name: 'Legendary', vi: 'Huyền thoại', short: 'L', color: 0xffc93d, light: 0xfff1b0, dark: 0x8a5a0a, weight: 5, premiumWeight: 25, statMul: 1.45, order: 3 },
  mythic: { key: 'mythic', name: 'Mythic', vi: 'Thần thoại', short: 'M', color: 0xff3b4f, light: 0xffb0a0, dark: 0x6a0a1a, weight: 1, premiumWeight: 5, statMul: 1.7, order: 4 }
};

/** Mã hiếm cũ (Giai đoạn 1) -> mã mới, dùng khi nâng cấp save. */
export const LEGACY_RARITY = { R: 'common', SR: 'rare', SSR: 'legendary' };

/** 6 hệ phái nhân vật + vai trò của quái. */
export const ROLES = {
  warrior: 'Chiến binh',
  mage: 'Pháp sư',
  archer: 'Cung thủ',
  assassin: 'Sát thủ',
  paladin: 'Thánh kỵ sĩ',
  necromancer: 'Pháp sư bóng tối',
  tank: 'Đỡ đòn',
  healer: 'Hỗ trợ'
};

export const CLASSES = {
  warrior: { key: 'warrior', name: 'WARRIOR', vi: 'Chiến binh', weapon: 'Đại kiếm & giáp nặng', color: 0xff6b3d },
  mage: { key: 'mage', name: 'MAGE', vi: 'Pháp sư', weapon: 'Trượng phép', color: 0xb46bff },
  archer: { key: 'archer', name: 'ARCHER', vi: 'Cung thủ', weapon: 'Cung tên', color: 0x5ccf5a },
  assassin: { key: 'assassin', name: 'ASSASSIN', vi: 'Sát thủ', weapon: 'Song đao', color: 0x8a6bff },
  paladin: { key: 'paladin', name: 'PALADIN', vi: 'Thánh kỵ sĩ', weapon: 'Kiếm & khiên', color: 0xffd65c },
  necromancer: { key: 'necromancer', name: 'NECROMANCER', vi: 'Pháp sư bóng tối', weapon: 'Lưỡi hái triệu hồn', color: 0x6dffd8 }
};

/** Màu khung theo bậc hợp nhất (tier 1..5). */
export const TIER_COLORS = [0x000000, 0x8a9bb0, 0x47b26b, 0x3d8bff, 0xa35cff, 0xffa53d];
export const TIER_NAMES = ['', 'Đồng', 'Lục', 'Lam', 'Tử', 'Kim'];
