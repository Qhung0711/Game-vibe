import Phaser from 'phaser';
import { SCENES } from '../core/SceneKeys.js';
import GameState from '../core/GameState.js';
import { generateAllTextures } from '../assets/TextureFactory.js';
import DailySystem from '../systems/DailySystem.js';

/** Khởi động: sinh texture, nạp save, làm mới dữ liệu hằng ngày rồi vào HOME. */
export default class BootScene extends Phaser.Scene {
  constructor() { super(SCENES.BOOT); }

  create() {
    generateAllTextures(this);
    GameState.init();
    DailySystem.refresh();
    this.game.events.emit('boot-ready');
    this.scene.start(SCENES.NAV, { current: SCENES.HOME });
  }
}
