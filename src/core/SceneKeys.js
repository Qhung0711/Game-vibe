export const SCENES = {
  BOOT: 'BootScene',
  NAV: 'NavScene',
  HOME: 'HomeScene',
  HEROES: 'HeroesScene',
  BATTLE: 'BattleScene',
  DUNGEON: 'DungeonScene',
  SHOP: 'ShopScene'
};

/** Thứ tự tab trên thanh điều hướng. */
export const NAV_TABS = [
  { key: SCENES.HOME, label: 'HOME', icon: 'icon_home' },
  { key: SCENES.HEROES, label: 'HEROES', icon: 'icon_heroes' },
  { key: SCENES.BATTLE, label: 'BATTLE', icon: 'icon_battle' },
  { key: SCENES.DUNGEON, label: 'DUNGEON', icon: 'icon_dungeon' },
  { key: SCENES.SHOP, label: 'SHOP', icon: 'icon_shop' }
];
