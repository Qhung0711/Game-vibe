import GameState from '../core/GameState.js';
import EventBus, { EVENTS } from '../core/EventBus.js';
import AltarSystem from './AltarSystem.js';
import { IDLE_TICK_SECONDS, idleGoldPerTick } from '../data/progression.js';

/** Mỗi đơn vị trên bàn merge tạo vàng theo chu kỳ khi game đang mở. */
const IdleIncomeSystem = {
  _acc: 0,

  goldPerTick() {
    const mul = AltarSystem.incomeMultiplier();
    return GameState.player.mergeBoard.slots.reduce((sum, s) => sum + (s ? Math.round(idleGoldPerTick(s.tier) * mul) : 0), 0);
  },

  update(deltaMs) {
    this._acc += deltaMs;
    if (this._acc < IDLE_TICK_SECONDS * 1000) return;
    this._acc -= IDLE_TICK_SECONDS * 1000;
    const mul = AltarSystem.incomeMultiplier();
    const perSlot = GameState.player.mergeBoard.slots.map((s) => (s ? Math.round(idleGoldPerTick(s.tier) * mul) : 0));
    const total = perSlot.reduce((a, b) => a + b, 0);
    if (total <= 0) return;
    GameState.addGold(total, 'idle');
    EventBus.emit(EVENTS.IDLE_INCOME, { total, perSlot });
  }
};

export default IdleIncomeSystem;
