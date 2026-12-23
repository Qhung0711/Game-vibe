import Phaser from 'phaser';
import { DESIGN_WIDTH, AUTOSAVE_INTERVAL_MS, computeGameHeight } from './core/config.js';
import GameState from './core/GameState.js';
import { Platform } from './core/platform.js';
import BootScene from './scenes/BootScene.js';
import NavScene from './scenes/NavScene.js';
import HomeScene from './scenes/HomeScene.js';
import HeroesScene from './scenes/HeroesScene.js';
import BattleScene from './scenes/BattleScene.js';
import DungeonScene from './scenes/DungeonScene.js';
import ShopScene from './scenes/ShopScene.js';

const root = document.getElementById('game-root');
let gameHeight = computeGameHeight(root);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: root,
  width: DESIGN_WIDTH,
  height: gameHeight,
  backgroundColor: '#120d24',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: { antialias: true, powerPreference: 'high-performance' },
  input: { activePointers: 2 },
  disableContextMenu: true,
  banner: false,
  scene: [BootScene, NavScene, HomeScene, HeroesScene, BattleScene, DungeonScene, ShopScene]
});

game.events.once('boot-ready', () => {
  document.getElementById('boot-loader')?.classList.add('hidden');
  setTimeout(() => document.getElementById('boot-loader')?.remove(), 500);
});

// Responsive: đổi tỉ lệ màn hình -> đổi chiều cao logic và dựng lại bố cục.
let resizeTimer = null;
function onResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const h = computeGameHeight(root);
    if (Math.abs(h - gameHeight) < 8) { game.scale.refresh(); return; }
    gameHeight = h;
    game.scale.setGameSize(DESIGN_WIDTH, h);
    game.events.emit('layout-changed');
  }, 150);
}
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', onResize);

// Lưu game định kỳ và khi ẩn ứng dụng / đóng tab.
setInterval(() => GameState.player && GameState.save(), AUTOSAVE_INTERVAL_MS);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && GameState.player) GameState.save();
});
window.addEventListener('pagehide', () => GameState.player && GameState.save());

if (import.meta.env.DEV) {
  window.__HERO_MERGE__ = { game, GameState, Platform };
}
