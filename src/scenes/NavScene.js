import Phaser from 'phaser';
import { SCENES } from '../core/SceneKeys.js';
import EventBus, { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import TopBar from '../ui/TopBar.js';
import NavBar from '../ui/NavBar.js';
import Toast from '../ui/Toast.js';
import { openSettings } from '../ui/SettingsModal.js';
import IdleIncomeSystem from '../systems/IdleIncomeSystem.js';
import AudioSystem from '../systems/AudioSystem.js';

/**
 * Scene nổi luôn chạy phía trên: TopBar, NavBar, Toast, cài đặt.
 * Quản lý việc chuyển đổi giữa 5 màn hình chính.
 */
export default class NavScene extends Phaser.Scene {
  constructor() { super(SCENES.NAV); }

  init(data) {
    this.current = data?.current || SCENES.HOME;
    this.currentData = data?.currentData;
  }

  create() {
    this.topBar = new TopBar(this, {
      onAvatar: () => this.openSettings(),
      onGold: () => this.goTo(SCENES.SHOP),
      onDiamond: () => this.goTo(SCENES.SHOP)
    });
    this.navBar = new NavBar(this, (key) => this.goTo(key));
    this.toaster = new Toast(this);

    this.bus(EVENTS.STATE_CHANGED, (reason) => {
      this.topBar.refresh();
      if (reason === 'idle' || reason === 'reward') this.topBar.bump('gold');
    });
    this.bus(EVENTS.TOAST, (msg, type) => this.toaster.show(msg, type));
    this.bus(EVENTS.NAVIGATE, (key, data) => this.goTo(key, data, true));
    this.bus(EVENTS.LEVEL_UP, ({ level, diamonds }) => {
      AudioSystem.play('win');
      this.toaster.show(`Lên cấp ${level}! Nhận ${diamonds} kim cương`, 'reward');
      this.topBar.bump('diamond');
    });

    this.scene.launch(this.current, this.currentData);
    this.scene.bringToTop();
    this.navBar.setActive(this.tabFor(this.current, this.currentData));

    this.game.events.on('layout-changed', this.onLayoutChanged, this);
    this.events.once('shutdown', () => this.game.events.off('layout-changed', this.onLayoutChanged, this));
  }

  bus(event, fn) {
    EventBus.on(event, fn, this);
    this.events.once('shutdown', () => EventBus.off(event, fn, this));
  }

  tabFor(key, data) {
    return data?.navTab || key;
  }

  goTo(key, data, force = false) {
    if (key === this.current && !force && !data) return;
    if (this.scene.isActive(this.current) || this.scene.isPaused(this.current)) this.scene.stop(this.current);
    this.current = key;
    this.currentData = data;
    this.scene.launch(key, data);
    this.scene.bringToTop();
    this.navBar.setActive(this.tabFor(key, data));
    AudioSystem.vibrate(10);
  }

  openSettings() {
    openSettings(this, {
      onReset: () => {
        this.scene.stop(this.current);
        this.scene.restart({ current: SCENES.HOME });
        window.setTimeout(() => EventBus.emit(EVENTS.TOAST, 'Đã tạo dữ liệu người chơi mới', 'success'), 120);
      }
    });
  }

  onLayoutChanged() {
    const cur = this.current;
    const data = this.currentData;
    this.scene.stop(cur);
    this.scene.restart({ current: cur, currentData: data });
  }

  update(time, delta) {
    if (GameState.player) IdleIncomeSystem.update(delta);
  }
}
