/**
 * 6 anh hùng khởi đầu (Giai đoạn 2) – mỗi người một hệ phái, thiết kế riêng biệt.
 * Hình ảnh được vẽ theo từng bộ phận trong heroes/art/<id>.js để tạo animation.
 */
export const HEROES = [
  {
    id: 'blaze_knight', name: 'Blaze Knight', title: 'Kỵ Sĩ Hỏa Ngục', element: 'fire', rarity: 'rare', role: 'warrior',
    base: { hp: 620, atk: 74, def: 36, spd: 100 },
    skill: { id: 'inferno_slash', name: 'Hỏa Long Trảm', desc: 'Chém đại kiếm rực lửa, gây 220% sát thương lên một mục tiêu.' },
    lore: 'Hiệp sĩ mang trong mình ngọn lửa bất diệt của núi lửa Pyros.'
  },
  {
    id: 'luna_witch', name: 'Luna Witch', title: 'Phù Thủy Nguyệt Quang', element: 'water', rarity: 'rare', role: 'mage',
    base: { hp: 430, atk: 82, def: 20, spd: 98 },
    skill: { id: 'moonfall', name: 'Mưa Sao Nguyệt Thực', desc: 'Gọi mưa sao băng ma thuật, gây 85% sát thương lên toàn bộ kẻ địch.' },
    lore: 'Học trò cuối cùng của Tháp Trăng, điều khiển năng lượng tinh tú.'
  },
  {
    id: 'sylvan', name: 'Sylvan', title: 'Xạ Thủ Rừng Thiêng', element: 'nature', rarity: 'common', role: 'archer',
    base: { hp: 470, atk: 70, def: 24, spd: 112 },
    skill: { id: 'verdant_arrow', name: 'Mũi Tên Thần Mộc', desc: 'Bắn mũi tên ánh sáng xuyên qua 2 kẻ địch, mỗi mục tiêu chịu 150% sát thương.' },
    lore: 'Người bảo vệ khu rừng cổ, mũi tên không bao giờ trượt.'
  },
  {
    id: 'shadow', name: 'Shadow', title: 'Sát Thủ Bóng Đêm', element: 'dark', rarity: 'epic', role: 'assassin',
    base: { hp: 450, atk: 88, def: 22, spd: 124 },
    skill: { id: 'shadow_strike', name: 'Ảnh Sát', desc: 'Ẩn vào bóng tối, xuất hiện sau lưng kẻ địch yếu nhất, gây 240% sát thương chí mạng.' },
    lore: 'Không ai thấy mặt thật của Shadow – chỉ thấy song đao lóe sáng.'
  },
  {
    id: 'aegis', name: 'Aegis', title: 'Thánh Kỵ Sĩ Hộ Quang', element: 'light', rarity: 'legendary', role: 'paladin',
    base: { hp: 760, atk: 62, def: 52, spd: 94 },
    skill: { id: 'holy_bulwark', name: 'Thánh Thuẫn', desc: 'Giương khiên thánh, hồi máu cho toàn đội và trừng phạt một kẻ địch.' },
    lore: 'Lá chắn cuối cùng của vương quốc Solaria.'
  },
  {
    id: 'mortis', name: 'Mortis', title: 'Chúa Tể Linh Hồn', element: 'dark', rarity: 'mythic', role: 'necromancer',
    base: { hp: 540, atk: 86, def: 30, spd: 102 },
    skill: { id: 'soul_harvest', name: 'Gặt Linh Hồn', desc: 'Triệu hồi vong linh tấn công toàn bộ kẻ địch (75%), hút máu hồi cho bản thân.' },
    lore: 'Kẻ đã bước qua cõi chết và trở về cùng lưỡi hái linh hồn.'
  }
];

export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));

/** Ánh xạ anh hùng cũ (Giai đoạn 1) sang anh hùng mới để giữ save của người chơi. */
export const LEGACY_HERO_MAP = {
  kael: 'blaze_knight', bruno: 'blaze_knight',
  lyra: 'luna_witch', ignis: 'luna_witch',
  thorn: 'sylvan', marina: 'sylvan',
  nyx: 'shadow',
  seraphine: 'aegis', aurora: 'aegis',
  vorn: 'mortis'
};

export function getHeroDef(id) {
  return HERO_MAP[id];
}
