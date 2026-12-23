/** Kẻ địch dùng trong ải và phó bản. Vẽ bằng code giống anh hùng. */
export const ENEMIES = [
  {
    id: 'slime', name: 'Slime Thạch', element: 'nature', role: 'tank',
    base: { hp: 300, atk: 30, def: 14, spd: 80 },
    art: { type: 'slime', body: '#6fdc6a', body2: '#2f9a3a', eye: '#1b2a1b' }
  },
  {
    id: 'slime_blue', name: 'Slime Băng', element: 'water', role: 'mage',
    base: { hp: 260, atk: 36, def: 12, spd: 84 },
    art: { type: 'slime', body: '#6cc8ff', body2: '#2a77c4', eye: '#14243a' }
  },
  {
    id: 'goblin', name: 'Goblin Cướp', element: 'nature', role: 'assassin',
    base: { hp: 280, atk: 44, def: 12, spd: 108 },
    art: { skin: '#8fcf5a', hair: '#3a2a1a', hairStyle: 'bob', outfit: '#8a5a2b', outfit2: '#5a3a1a', accent: '#c9c9c9', eye: '#ffde3a', weapon: 'dagger', extra: 'elfEars' }
  },
  {
    id: 'skeleton', name: 'Lính Xương', element: 'dark', role: 'warrior',
    base: { hp: 320, atk: 40, def: 18, spd: 92 },
    art: { skin: '#eeeadf', hair: '#cfc9b8', hairStyle: 'helmet', outfit: '#5a5a6a', outfit2: '#33333f', accent: '#9aa0b0', eye: '#ff4040', weapon: 'sword', extra: 'none' }
  },
  {
    id: 'imp', name: 'Tiểu Quỷ Lửa', element: 'fire', role: 'mage',
    base: { hp: 250, atk: 48, def: 10, spd: 100 },
    art: { skin: '#ff8a6a', hair: '#5a1a1a', hairStyle: 'spiky', outfit: '#4a1a2a', outfit2: '#2a0e18', accent: '#ffb02e', eye: '#ffee55', weapon: 'staff', extra: 'horns' }
  },
  {
    id: 'golem', name: 'Golem Cổ', element: 'light', role: 'tank',
    base: { hp: 520, atk: 34, def: 30, spd: 70 },
    art: { skin: '#b8a98f', hair: '#8a7a60', hairStyle: 'helmet', outfit: '#8f826b', outfit2: '#5e5442', accent: '#7fe0ff', eye: '#7fe0ff', weapon: 'hammer', extra: 'none' }
  }
];

export const ENEMY_MAP = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));
