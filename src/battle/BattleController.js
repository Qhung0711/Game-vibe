import GameState from '../core/GameState.js';
import FormationSystem from './FormationSystem.js';
import { buildStageEnemies, buildDungeonEnemies, stageLabel } from './EnemyFactory.js';
import { simulateBattle } from './BattleSimulator.js';
import { computeHeroStats } from '../heroes/HeroStats.js';
import { getHeroDef } from '../data/heroes.js';
import { DUNGEON_MAP } from '../data/dungeons.js';
import { grantReward } from '../systems/RewardSystem.js';

/**
 * Điều phối trận đấu: chuẩn bị đội hình/địch theo chế độ, mô phỏng, trao thưởng.
 * mode: { type: 'campaign' } | { type: 'dungeon', dungeonId }
 */
const BattleController = {
  describe(mode) {
    const p = GameState.player;
    if (mode.type === 'dungeon') {
      const d = DUNGEON_MAP[mode.dungeonId];
      const level = this.dungeonLevel(mode.dungeonId);
      const label = d.id === 'ancient_tower' ? `${d.name} · Tầng ${level}` : `${d.name} · Cấp ${level}`;
      return { title: label, enemies: buildDungeonEnemies(d.id, level), reward: d.reward(level), background: 'bg_dungeon' };
    }
    const stage = p.campaignProgress.currentStage;
    return { title: stageLabel(stage), enemies: buildStageEnemies(stage), reward: this.stageReward(stage), background: 'bg_battle' };
  },

  dungeonLevel(dungeonId) {
    const cp = GameState.player.campaignProgress;
    if (dungeonId === 'ancient_tower') return cp.dungeons.ancient_tower.floor;
    return Math.max(1, Math.floor(GameState.player.level / 2) + 1);
  },

  stageReward(stage) {
    const r = { gold: Math.round(120 * Math.pow(1.12, stage - 1)), exp: 20 + stage * 6 };
    const cp = GameState.player.campaignProgress;
    if (stage > cp.highestCleared && stage % 5 === 0) r.diamond = 30;
    else if (stage > cp.highestCleared) r.diamond = 5;
    return r;
  },

  canStart(mode) {
    if (FormationSystem.count() === 0) return { ok: false, reason: 'Hãy chọn ít nhất 1 anh hùng vào đội hình' };
    if (mode.type === 'dungeon') {
      const d = DUNGEON_MAP[mode.dungeonId];
      const st = GameState.player.campaignProgress.dungeons[d.id];
      if (GameState.player.campaignProgress.highestCleared < d.unlockStage) return { ok: false, reason: `Vượt qua ải ${d.unlockStage} để mở khóa` };
      if (d.dailyAttempts > 0 && st.attemptsLeft <= 0) return { ok: false, reason: 'Hết lượt hôm nay, quay lại vào ngày mai' };
    }
    return { ok: true };
  },

  buildHeroUnits() {
    return FormationSystem.slots()
      .map((heroUid, i) => ({ heroUid, i }))
      .filter((x) => x.heroUid)
      .map(({ heroUid }) => {
        const h = GameState.player.heroCollection.find((x) => x.uid === heroUid);
        const def = getHeroDef(h.heroId);
        return { key: h.uid, heroId: h.heroId, name: def.name, role: def.role, element: def.element, texture: `hero_${h.heroId}`, stats: computeHeroStats(h) };
      });
  },

  run(mode) {
    const check = this.canStart(mode);
    if (!check.ok) return check;
    const info = this.describe(mode);
    const result = simulateBattle(this.buildHeroUnits(), info.enemies);
    return { ok: true, info, result };
  },

  /** Áp dụng kết quả sau khi phát lại xong. Trả về phần thưởng đã nhận (hoặc null). */
  applyResult(mode, info, winner) {
    const p = GameState.player;
    if (winner !== 'hero') {
      p.stats.battlesLost += 1;
      if (mode.type === 'dungeon') this._consumeAttempt(mode.dungeonId);
      GameState.commit('battle-lose');
      return null;
    }
    p.stats.battlesWon += 1;
    if (mode.type === 'campaign') {
      const stage = p.campaignProgress.currentStage;
      p.campaignProgress.highestCleared = Math.max(p.campaignProgress.highestCleared, stage);
      p.campaignProgress.currentStage = stage + 1;
    } else {
      this._consumeAttempt(mode.dungeonId);
      const st = p.campaignProgress.dungeons[mode.dungeonId];
      st.clears = (st.clears || 0) + 1;
      if (mode.dungeonId === 'ancient_tower') st.floor += 1;
    }
    grantReward(info.reward);
    GameState.commit('battle-win');
    return info.reward;
  },

  _consumeAttempt(dungeonId) {
    const d = DUNGEON_MAP[dungeonId];
    const st = GameState.player.campaignProgress.dungeons[dungeonId];
    if (d.dailyAttempts > 0 && st.attemptsLeft > 0) st.attemptsLeft -= 1;
  }
};

export default BattleController;
