import Phaser from 'phaser';
import BaseScreen from './BaseScreen.js';
import { SCENES } from '../core/SceneKeys.js';
import { EVENTS } from '../core/EventBus.js';
import GameState from '../core/GameState.js';
import HeroCollection from '../heroes/HeroCollection.js';
import { computeHeroPower } from '../heroes/HeroStats.js';
import Inventory from '../inventory/InventorySystem.js';
import FormationSystem from '../battle/FormationSystem.js';
import { HEROES } from '../data/heroes.js';
import { RARITIES } from '../data/elements.js';
import { equipmentIcon } from '../ui/Badges.js';
import { createHeroCard } from '../ui/HeroCard.js';
import { openHeroDetail } from '../ui/HeroDetailModal.js';
import ScrollArea from '../ui/ScrollArea.js';
import { Button, txt, panel, makeTappable } from '../ui/UIKit.js';
import { COLORS, TEXT } from '../ui/Theme.js';
import { formatNumber } from '../utils/format.js';

/** HEROES: bộ sưu tập anh hùng + túi đồ. */
export default class HeroesScene extends BaseScreen {
  constructor() { super(SCENES.HEROES); }

  init(data) {
    this.tab = data?.tab || 'heroes';
  }

  create() {
    this.addBackground('bg_menu');
    const top = this.contentTop;
    this.tabHeroes = new Button(this, this.W / 2 - 150, top + 52, 280, 70, {
      label: 'Anh hùng', icon: 'icon_heroes', iconSize: 44, color: COLORS.purple, fontSize: 24,
      onClick: () => this.setTab('heroes')
    });
    this.tabItems = new Button(this, this.W / 2 + 150, top + 52, 280, 70, {
      label: 'Túi đồ', icon: 'icon_chest', iconSize: 44, color: COLORS.purple, fontSize: 24,
      onClick: () => this.setTab('items')
    });
    this.summary = txt(this, this.W / 2, top + 116, '', 21, TEXT.soft);
    const scrollTop = top + 140;
    this.scroll = new ScrollArea(this, 0, scrollTop, this.W, this.contentBottom - scrollTop - 6);
    this.setTab(this.tab);
    this.fadeIn();
  }

  setTab(tab) {
    this.tab = tab;
    this.tabHeroes.setColor(tab === 'heroes' ? COLORS.orange : COLORS.gray);
    this.tabItems.setColor(tab === 'items' ? COLORS.orange : COLORS.gray);
    this.scroll.clear();
    this.scroll.setScroll(0);
    if (tab === 'heroes') this.renderHeroes();
    else this.renderItems();
  }

  renderHeroes() {
    const owned = HeroCollection.sortedByPower();
    const totalPower = owned.reduce((s, h) => s + computeHeroPower(h), 0);
    this.summary.setText(`Sở hữu ${owned.length}/${HEROES.length} · Tổng lực chiến ${formatNumber(totalPower)}`);
    const locked = HEROES.filter((h) => !HeroCollection.owns(h.id)).sort((a, b) => RARITIES[b.rarity].order - RARITIES[a.rarity].order);
    const cols = 2, cw = 310, ch = 400, gap = 26;
    const startX = (this.W - (cols * cw + (cols - 1) * gap)) / 2 + cw / 2;
    const entries = [...owned.map((o) => ({ owned: o })), ...locked.map((d) => ({ heroId: d.id }))];
    entries.forEach((e, i) => {
      const x = startX + (i % cols) * (cw + gap);
      const y = 26 + ch / 2 + Math.floor(i / cols) * (ch + gap);
      const card = createHeroCard(this, x, y, cw, ch, { owned: e.owned, heroId: e.heroId, selected: e.owned && FormationSystem.isInTeam(e.owned.uid) });
      makeTappable(card, () => {
        if (e.owned) openHeroDetail(this, e.owned.uid, () => this.setTab('heroes'));
        else openHeroDetail(this, null, null, e.heroId);
      }, { clip: this.scroll.rect });
      this.scroll.add(card);
    });
    const rows = Math.ceil(entries.length / cols);
    this.scroll.setContentHeight(40 + rows * (ch + gap));
  }

  renderItems() {
    const items = Inventory.listItems();
    const equips = Inventory.listEquipment();
    this.summary.setText(`${items.reduce((s, i) => s + i.qty, 0)} vật phẩm · ${equips.length} trang bị`);
    const W = this.W;
    let y = 10;
    const section = (label) => {
      this.scroll.add(txt(this, 36, y + 20, label, 24, TEXT.gold, { originX: 0 }));
      y += 50;
    };
    const row = (icon, name, desc, right, color = '#ffffff', target = null) => {
      const h = 116;
      const c = this.add.container(0, y);
      c.add(panel(this, 24, 0, W - 48, h, { fill: COLORS.panel, border: COLORS.borderSoft, radius: 18 }));
      c.add(typeof icon === 'function' ? icon(84, h / 2) : this.add.image(84, h / 2, icon).setDisplaySize(76, 76));
      c.add(txt(this, 140, 34, name, 24, color, { originX: 0 }));
      c.add(txt(this, 140, 76, desc, 18, TEXT.soft, { originX: 0, wrap: W - 340, align: 'left' }));
      c.add(txt(this, W - 50, h / 2, right, 26, TEXT.gold, { originX: 1 }));
      if (target) {
        const zone = this.add.zone(W / 2, h / 2, W - 48, h);
        c.add(zone);
        makeTappable(zone, target, { clip: this.scroll.rect, press: false });
      }
      this.scroll.add(c);
      y += h + 12;
    };
    section('Vật phẩm tiêu hao');
    items.forEach(({ def, qty }) => {
      const go = def.id === 'summonScroll'
        ? () => this.navigate(SCENES.HOME)
        : () => this.setTab('heroes');
      row(def.icon, def.name, def.desc, `x${qty}`, '#ffffff', qty > 0 ? go : () => this.navigate(SCENES.SHOP));
    });
    y += 10;
    section('Trang bị');
    equips.forEach((e) => {
      const stats = Object.entries(e.def.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join('  ');
      const rar = RARITIES[e.def.rarity];
      row((x, yy) => equipmentIcon(this, x, yy, e.def, { size: 84 }), e.def.name, `${stats} · Mặc trang bị mở ở giai đoạn sau`, rar.name, `#${rar.color.toString(16).padStart(6, '0')}`);
    });
    this.scroll.setContentHeight(y + 20);
  }
}
