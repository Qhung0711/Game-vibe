/**
 * Danh mục anh hùng gốc (thiết kế riêng cho dự án).
 * `art` mô tả cách vẽ nhân vật chibi bằng code (xem heroes/HeroArtist.js).
 */
export const HEROES = [
  {
    id: 'kael', name: 'Kael', title: 'Kiếm Sĩ Hỏa Diệm', element: 'fire', rarity: 'R', role: 'warrior',
    base: { hp: 520, atk: 62, def: 28, spd: 102 },
    art: { skin: '#ffd9b8', hair: '#d8432b', hairStyle: 'spiky', outfit: '#c0392b', outfit2: '#7d1f16', accent: '#f6c453', eye: '#ff7a2f', weapon: 'sword', extra: 'scarf' }
  },
  {
    id: 'lyra', name: 'Lyra', title: 'Pháp Sư Băng Lam', element: 'water', rarity: 'R', role: 'mage',
    base: { hp: 410, atk: 74, def: 20, spd: 98 },
    art: { skin: '#ffe2cc', hair: '#7fc8ff', hairStyle: 'long', outfit: '#2f6fd6', outfit2: '#1b3f86', accent: '#bfe8ff', eye: '#3aa0ff', weapon: 'staff', extra: 'wizardHat' }
  },
  {
    id: 'thorn', name: 'Thorn', title: 'Cung Thủ Rừng Xanh', element: 'nature', rarity: 'R', role: 'archer',
    base: { hp: 440, atk: 70, def: 22, spd: 110 },
    art: { skin: '#f6d2ae', hair: '#6b8f2a', hairStyle: 'hood', outfit: '#3f8a3a', outfit2: '#24561f', accent: '#c9a25a', eye: '#4fbf4a', weapon: 'bow', extra: 'elfEars' }
  },
  {
    id: 'bruno', name: 'Bruno', title: 'Hộ Vệ Đá Tảng', element: 'nature', rarity: 'R', role: 'tank',
    base: { hp: 760, atk: 42, def: 46, spd: 86 },
    art: { skin: '#e8b98f', hair: '#8a5a2b', hairStyle: 'helmet', outfit: '#7a6a55', outfit2: '#4a3d2e', accent: '#b9c4cf', eye: '#5b3a1a', weapon: 'shield', extra: 'none' }
  },
  {
    id: 'seraphine', name: 'Seraphine', title: 'Thánh Nữ Bình Minh', element: 'light', rarity: 'SR', role: 'healer',
    base: { hp: 500, atk: 58, def: 26, spd: 104 },
    art: { skin: '#ffe6d2', hair: '#ffe08a', hairStyle: 'long', outfit: '#fff4dc', outfit2: '#e0b85a', accent: '#ffd34d', eye: '#e0a020', weapon: 'wand', extra: 'halo' }
  },
  {
    id: 'nyx', name: 'Nyx', title: 'Bóng Đêm Lặng Lẽ', element: 'dark', rarity: 'SR', role: 'assassin',
    base: { hp: 430, atk: 86, def: 20, spd: 122 },
    art: { skin: '#f2d4c4', hair: '#3b2a66', hairStyle: 'bob', outfit: '#3a2a5c', outfit2: '#1f1536', accent: '#b07cff', eye: '#c27bff', weapon: 'dagger', extra: 'mask' }
  },
  {
    id: 'ignis', name: 'Ignis', title: 'Đại Pháp Sư Hỏa Ngục', element: 'fire', rarity: 'SR', role: 'mage',
    base: { hp: 450, atk: 92, def: 22, spd: 100 },
    art: { skin: '#f0c8a8', hair: '#ff8a2b', hairStyle: 'spiky', outfit: '#8e2c6b', outfit2: '#4f1640', accent: '#ffb02e', eye: '#ffb02e', weapon: 'staff', extra: 'horns' }
  },
  {
    id: 'marina', name: 'Marina', title: 'Nữ Thần Sóng Biển', element: 'water', rarity: 'SR', role: 'archer',
    base: { hp: 470, atk: 82, def: 24, spd: 112 },
    art: { skin: '#ffe0c8', hair: '#2fc4c4', hairStyle: 'bob', outfit: '#1f8fa8', outfit2: '#11566a', accent: '#f7e3a1', eye: '#2fd0d0', weapon: 'bow', extra: 'shell' }
  },
  {
    id: 'aurora', name: 'Aurora', title: 'Hiệp Sĩ Thánh Quang', element: 'light', rarity: 'SSR', role: 'warrior',
    base: { hp: 820, atk: 96, def: 42, spd: 108 },
    art: { skin: '#ffe4cf', hair: '#fff0b5', hairStyle: 'long', outfit: '#e9eef7', outfit2: '#9aa9c4', accent: '#ffcc33', eye: '#3a7bff', weapon: 'sword', extra: 'crown' }
  },
  {
    id: 'vorn', name: 'Vorn', title: 'Hắc Kỵ Sĩ Vực Thẳm', element: 'dark', rarity: 'SSR', role: 'tank',
    base: { hp: 980, atk: 78, def: 58, spd: 92 },
    art: { skin: '#d9c2d6', hair: '#20162e', hairStyle: 'helmet', outfit: '#2a2140', outfit2: '#140e22', accent: '#ff4f6d', eye: '#ff4f6d', weapon: 'hammer', extra: 'horns' }
  }
];

export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));

export function getHeroDef(id) {
  return HERO_MAP[id];
}
