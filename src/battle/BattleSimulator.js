import { seededRandom } from '../utils/random.js';

/**
 * Mô phỏng trận đấu tự động theo lượt (thuần dữ liệu, không phụ thuộc Phaser).
 * Đầu vào: danh sách đơn vị { key, heroId?, name, role, texture, stats }.
 * Đầu ra: { winner, events, units } để BattleArena phát lại.
 * Giai đoạn 2: anh hùng tung kỹ năng riêng của hệ phái sau mỗi 2 đòn đánh thường.
 */
const MAX_ROUNDS = 25;
const SKILL_EVERY = 3;

const ROLE_DMG = { mage: 1.15, necromancer: 1.1, assassin: 1.05, paladin: 0.9, tank: 0.85 };

function toUnit(src, side, index) {
  return {
    id: `${side}_${index}`, side, index, name: src.name, role: src.role, texture: src.texture, heroId: src.heroId || null,
    maxHp: src.stats.hp, hp: src.stats.hp, atk: src.stats.atk, def: src.stats.def, spd: src.stats.spd, actions: 0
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

  const damage = (actor, target, mul, forceCrit = false) => {
    const crit = forceCrit || rand() < (actor.role === 'assassin' ? 0.3 : 0.15);
    let dmg = actor.atk * (0.9 + rand() * 0.2) * (ROLE_DMG[actor.role] || 1) * mul * (100 / (100 + target.def * 1.2)) * 1.6;
    if (crit) dmg *= 1.6;
    dmg = Math.max(1, Math.round(dmg));
    target.hp = Math.max(0, target.hp - dmg);
    return { tgt: target.id, dmg, crit, hp: target.hp, killed: target.hp <= 0 };
  };
  const heal = (actor, target, amount) => {
    const a = Math.round(amount);
    target.hp = Math.min(target.maxHp, target.hp + a);
    return { tgt: target.id, amount: a, hp: target.hp };
  };
  const pickFront = (foes) => {
    const front = foes.filter((f) => f.index < 2);
    const pool = front.length ? front : foes;
    return pool[Math.floor(rand() * pool.length)];
  };

  /** Kỹ năng theo hệ phái. */
  const castSkill = (actor, allies, foes) => {
    const ev = { type: 'skill', src: actor.id, role: actor.role, heroId: actor.heroId, hits: [], heals: [] };
    switch (actor.role) {
      case 'warrior': ev.hits.push(damage(actor, pickFront(foes), 2.2)); break;
      case 'mage': for (const f of foes) ev.hits.push(damage(actor, f, 0.85)); break;
      case 'archer': {
        const first = pickFront(foes);
        const second = foes.filter((f) => f !== first).sort((a, b) => a.index - b.index)[0];
        ev.hits.push(damage(actor, first, 1.5));
        if (second) ev.hits.push(damage(actor, second, 1.5));
        break;
      }
      case 'assassin': {
        const weakest = [...foes].sort((a, b) => a.hp - b.hp)[0];
        ev.hits.push(damage(actor, weakest, 2.4, true));
        break;
      }
      case 'paladin':
        for (const a of allies) ev.heals.push(heal(actor, a, actor.atk * 0.9 + a.maxHp * 0.05));
        ev.hits.push(damage(actor, pickFront(foes), 1.0));
        break;
      case 'necromancer': {
        let total = 0;
        for (const f of foes) { const h = damage(actor, f, 0.75); total += h.dmg; ev.hits.push(h); }
        ev.heals.push(heal(actor, actor, total * 0.4));
        break;
      }
      default: ev.hits.push(damage(actor, pickFront(foes), 1.8));
    }
    return ev;
  };

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    events.push({ type: 'round', round });
    const order = units.filter((u) => u.hp > 0).sort((a, b) => b.spd - a.spd || rand() - 0.5);
    for (const actor of order) {
      if (actor.hp <= 0) continue;
      const allies = alive(actor.side);
      const foes = alive(actor.side === 'hero' ? 'enemy' : 'hero');
      if (!foes.length) break;
      actor.actions += 1;

      if (actor.heroId && actor.actions % SKILL_EVERY === 0) {
        events.push(castSkill(actor, allies, foes));
        continue;
      }
      // Quái hỗ trợ (giữ từ Giai đoạn 1)
      if (actor.role === 'healer') {
        const hurt = allies.filter((u) => u.hp / u.maxHp < 0.7).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (hurt) {
          const h = heal(actor, hurt, actor.atk * (1.1 + rand() * 0.3));
          events.push({ type: 'heal', src: actor.id, ...h });
          continue;
        }
      }
      const target = actor.role === 'assassin' ? [...foes].sort((a, b) => a.hp - b.hp)[0] : pickFront(foes);
      events.push({ type: 'attack', src: actor.id, ...damage(actor, target, 1) });
    }
    if (!alive('enemy').length || !alive('hero').length) break;
  }

  const heroAlive = alive('hero').length;
  const enemyAlive = alive('enemy').length;
  let winner;
  if (!enemyAlive) winner = 'hero';
  else if (!heroAlive) winner = 'enemy';
  else {
    const ratio = (side) => units.filter((u) => u.side === side).reduce((s, u) => s + u.hp / u.maxHp, 0);
    winner = ratio('hero') > ratio('enemy') ? 'hero' : 'enemy';
  }
  events.push({ type: 'end', winner });
  return {
    winner, events,
    units: units.map((u) => ({ id: u.id, side: u.side, index: u.index, name: u.name, texture: u.texture, heroId: u.heroId, maxHp: u.maxHp, role: u.role }))
  };
}
