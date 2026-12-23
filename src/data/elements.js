export const ELEMENTS = {
  fire: { name: 'Hỏa', color: 0xff6b3d, light: 0xffb37a, dark: 0x8a2a12 },
  water: { name: 'Thủy', color: 0x3da5ff, light: 0x9fd6ff, dark: 0x15457f },
  nature: { name: 'Mộc', color: 0x5ccf5a, light: 0xb6f29a, dark: 0x1f6b2a },
  light: { name: 'Quang', color: 0xffd65c, light: 0xfff1b0, dark: 0x8f6a12 },
  dark: { name: 'Ám', color: 0xa05cff, light: 0xd4b0ff, dark: 0x3f1a7a }
};

export const RARITIES = {
  R: { name: 'R', color: 0x6fb8ff, weight: 70, statMul: 1 },
  SR: { name: 'SR', color: 0xc77dff, weight: 25, statMul: 1.2 },
  SSR: { name: 'SSR', color: 0xffc94a, weight: 5, statMul: 1.45 }
};

export const ROLES = {
  warrior: 'Chiến binh',
  mage: 'Pháp sư',
  archer: 'Xạ thủ',
  tank: 'Đỡ đòn',
  healer: 'Hỗ trợ',
  assassin: 'Sát thủ'
};

/** Màu khung theo bậc hợp nhất (tier 1..5). */
export const TIER_COLORS = [0x000000, 0x8a9bb0, 0x47b26b, 0x3d8bff, 0xa35cff, 0xffa53d];
export const TIER_NAMES = ['', 'Đồng', 'Lục', 'Lam', 'Tử', 'Kim'];
