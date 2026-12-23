import { seededRandom } from '../utils/random.js';

/**
 * Mô phỏng trận đấu tự động theo lượt (thuần dữ liệu, không phụ thuộc Phaser).
 * Đầu vào: danh sách đơn vị { key, name, role, texture, stats }.
 * Đầu ra: { winner: 'hero'|'enemy', events: [...] } để BattleArena phát lại.
 */
const MAX_ROUNDS = 25;

function toUnit(src, side, index) {
  return {
    id: `${side}_${index}`, side, index, name: src.name, role: src.role, texture: src.texture,
    maxHp: src.stats.hp, hp: src.stats.hp, atk: src.stats.atk, def: src.stats.def, spd: src.stats.spd
  };
}

export function simulateBattle(heroes, enemies, seed = Date.now()) {
  const rand = seededRandom(seed);
  const units = [
    ...heroes.map((h, i) => toUnit(h, 'hero', i)),
    ...enemies.map((e, i) => toUnit(e, 'enemy', i))
  ];
  const events = [];
  const alive = (side) => units.filter((u) => u.side === side && u.hp > 0);

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    events.push({ type: 'round', round });
    const order = units.filter((u) => u.hp > 0).sort((a, b) => b.spd - a.spd || rand() - 0.5);
    for (const actor of order) {
      if (actor.hp <= 0) continue;
      const allies = alive(actor.side);
      const foes = alive(actor.side === 'hero' ? 'enemy' : 'hero');
      if (!foes.length) break;

      // Hỗ trợ: hồi máu đồng minh yếu nhất nếu cần
      if (actor.role === 'healer') {
        const hurt = allies.filter((u) => u.hp / u.maxHp < 0.7).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (hurt) {
          const amount = Math.round(actor.atk * (1.1 + rand() * 0.3));
          hurt.hp = Math.min(hurt.maxHp, hurt.hp + amount);
          events.push({ type: 'heal', src: actor.id, tgt: hurt.id, amount, hp: hurt.hp });
          continue;
        }
      }

      // Chọn mục tiêu: sát thủ nhắm máu thấp nhất, còn lại ưu tiên hàng trước
      let target;
      if (actor.role === 'assassin') target = [...foes].sort((a, b) => a.hp - b.hp)[0];
      else {
        const front = foes.filter((f) => f.index < 2);
        const pool = front.length ? front : foes;
        target = pool[Math.floor(rand() * pool.length)];
      }
      const crit = rand() < (actor.role === 'assassin' ? 0.3 : 0.15);
      const variance = 0.9 + rand() * 0.2;
      const roleMul = actor.role === 'mage' ? 1.15 : actor.role === 'tank' ? 0.85 : 1;
      let dmg = actor.atk * variance * roleMul * (100 / (100 + target.def * 1.2)) * 1.6;
      if (crit) dmg *= 1.6;
      dmg = Math.max(1, Math.round(dmg));
      target.hp = Math.max(0, target.hp - dmg);
      events.push({ type: 'attack', src: actor.id, tgt: target.id, dmg, crit, hp: target.hp, killed: target.hp <= 0 });
    }
    if (!alive('enemy').length || !alive('hero').length) break;
  }

  const heroAlive = alive('hero').length;
  const enemyAlive = alive('enemy').length;
  let winner;
  if (!enemyAlive) winner = 'hero';
  else if (!heroAlive) winner = 'enemy';
  else {
    // Hết lượt: so tỉ lệ máu còn lại
    const ratio = (side) => units.filter((u) => u.side === side).reduce((s, u) => s + u.hp / u.maxHp, 0);
    winner = ratio('hero') > ratio('enemy') ? 'hero' : 'enemy';
  }
  events.push({ type: 'end', winner });
  return { winner, events, units: units.map((u) => ({ id: u.id, side: u.side, index: u.index, name: u.name, texture: u.texture, maxHp: u.maxHp, role: u.role })) };
}
