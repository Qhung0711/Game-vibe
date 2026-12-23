import Phaser from 'phaser';

/** Kênh sự kiện toàn cục để các scene/hệ thống giao tiếp mà không phụ thuộc trực tiếp. */
const EventBus = new Phaser.Events.EventEmitter();
export default EventBus;

export const EVENTS = {
  STATE_CHANGED: 'state:changed',
  LEVEL_UP: 'player:levelup',
  TOAST: 'ui:toast',
  NAVIGATE: 'ui:navigate',
  IDLE_INCOME: 'idle:income',
  STATE_RESET: 'state:reset',
  SAVED: 'state:saved'
};
