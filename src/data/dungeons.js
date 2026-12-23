/** Các chế độ phó bản. unlockStage: số ải phải vượt qua để mở. */
export const DUNGEONS = [
  {
    id: 'gold_mine', name: 'Mỏ Vàng Goblin', icon: 'icon_gold_bag', banner: 0xd99a2b,
    desc: 'Đánh bại bọn Goblin canh mỏ để nhận nhiều vàng.',
    unlockStage: 0, dailyAttempts: 3, enemyPool: ['goblin', 'slime'], powerMul: 0.9,
    reward: (lv) => ({ gold: 600 + lv * 120 })
  },
  {
    id: 'exp_trial', name: 'Thử Thách Tri Thức', icon: 'icon_potion', banner: 0x3d8bff,
    desc: 'Vượt qua lũ quỷ để nhận Bình Kinh Nghiệm.',
    unlockStage: 3, dailyAttempts: 3, enemyPool: ['imp', 'slime_blue'], powerMul: 1.0,
    reward: (lv) => ({ expPotion: 1 + Math.floor(lv / 5), gold: 150 })
  },
  {
    id: 'ancient_tower', name: 'Tháp Cổ Vô Tận', icon: 'icon_tower', banner: 0x8a4dff,
    desc: 'Leo từng tầng tháp. Mỗi tầng mạnh hơn, thưởng kim cương.',
    unlockStage: 5, dailyAttempts: 0, enemyPool: ['skeleton', 'golem', 'imp'], powerMul: 1.1,
    reward: (floor) => ({ diamond: 5 + Math.floor(floor / 3) * 2, gold: 200 + floor * 40 })
  }
];

export const DUNGEON_MAP = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));
