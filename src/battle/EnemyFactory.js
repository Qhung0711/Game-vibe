import { ENEMY_MAP } from '../data/enemies.js';
import { DUNGEON_MAP } from '../data/dungeons.js';
import { powerFromStats } from '../heroes/HeroStats.js';

const STAGE_POOLS = [
  ['slime', 'slime_blue'],
  ['slime', 'goblin', 'slime_blue'],
  ['goblin', 'imp', 'skeleton'],
  ['skeleton', 'imp', 'golem'],
  ['golem', 'skeleton', 'imp', 'goblin']
];

function makeEnemy(enemyId, mul, index) {
  const def = ENEMY_MAP[enemyId];
  const stats = {
    hp: Math.round(def.base.hp * mul),
    atk: Math.round(def.base.atk * mul),
    def: Math.round(def.base.def * mul),
    spd: def.base.spd
  };
  return { key: `${enemyId}_${index}`, enemyId, name: def.name, role: def.role, element: def.element, texture: `enemy_${enemyId}`, stats };
}

/** Tạo đội địch cho ải chiến dịch. */
export function buildStageEnemies(stage) {
  const pool = STAGE_POOLS[Math.min(STAGE_POOLS.length - 1, Math.floor((stage - 1) / 3))];
  const count = Math.min(5, 2 + Math.floor((stage + 1) / 3));
  const mul = Math.pow(1.16, stage - 1) * 0.85;
  return Array.from({ length: count }, (_, i) => makeEnemy(pool[(i + stage) % pool.length], mul, i));
}

/** Tạo đội địch cho phó bản theo cấp độ (tầng tháp hoặc cấp người chơi). */
export function buildDungeonEnemies(dungeonId, level) {
  const d = DUNGEON_MAP[dungeonId];
  const count = Math.min(5, 3 + Math.floor(level / 6));
  const mul = Math.pow(1.14, level - 1) * d.powerMul;
  return Array.from({ length: count }, (_, i) => makeEnemy(d.enemyPool[i % d.enemyPool.length], mul, i));
}

export function enemyTeamPower(enemies) {
  return enemies.reduce((s, e) => s + powerFromStats(e.stats), 0);
}

export function stageLabel(stage) {
  const chapter = Math.ceil(stage / 10);
  const idx = ((stage - 1) % 10) + 1;
  return `Chương ${chapter} · Ải ${idx}`;
}
