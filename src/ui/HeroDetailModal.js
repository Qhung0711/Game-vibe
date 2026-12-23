import GameState from '../core/GameState.js';
import EventBus, { EVENTS } from '../core/EventBus.js';
import Modal from './Modal.js';
import { Button, txt, starRow, burst, floatText } from './UIKit.js';
import { COLORS, TEXT } from './Theme.js';
import { getHeroDef } from '../data/heroes.js';
import { ELEMENTS, RARITIES, ROLES } from '../data/elements.js';
import { computeHeroStats, computeHeroPower } from '../heroes/HeroStats.js';
import HeroCollection from '../heroes/HeroCollection.js';
import HeroProgression from '../heroes/HeroProgression.js';
import Inventory from '../inventory/InventorySystem.js';
import FormationSystem from '../battle/FormationSystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import { formatNumber } from '../utils/format.js';
import { tint } from '../utils/color.js';

/** Chi tiết anh hùng: chỉ số, nâng cấp, dùng bình EXP, vào đội, đặt avatar. */
export function openHeroDetail(scene, heroUid, onChanged) {
  const m = new Modal(scene, { title: 'Thông tin anh hùng', width: 640, height: 940, onClose: onChanged });
  const render = () => {
    m.clearBody();
    const hero = HeroCollection.getByUid(heroUid);
    if (!hero) { m.close(); return; }
    const def = getHeroDef(hero.heroId);
    const el = ELEMENTS[def.element];
    const rar = RARITIES[def.rarity];
    const stats = computeHeroStats(hero);
    const W = 640;

    const g = scene.add.graphics();
    g.fillStyle(tint(el.color, -0.55), 1); g.fillRoundedRect(30, 46, W - 60, 330, 22);
    g.fillStyle(el.color, 0.35); g.fillCircle(W / 2, 200, 140);
    g.lineStyle(3, rar.color, 1); g.strokeRoundedRect(30, 46, W - 60, 330, 22);
    m.body.add(g);
    const glow = scene.add.image(W / 2, 200, 'fx_glow').setTint(el.light).setScale(1.3).setAlpha(0.5);
    const img = scene.add.image(W / 2, 214, `hero_${def.id}`).setScale(1.2);
    scene.tweens.add({ targets: img, y: 204, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    m.body.add([glow, img]);
    m.body.add(txt(scene, 56, 76, def.rarity, 30, '#ffffff', { originX: 0, stroke: '#000' }));
    m.body.add(scene.add.image(W - 70, 82, `element_${def.element}`).setDisplaySize(48, 48));
    m.body.add(txt(scene, W - 70, 120, el.name, 18, '#ffffff'));

    m.body.add(txt(scene, W / 2, 410, def.name, 38, TEXT.gold));
    m.body.add(txt(scene, W / 2, 448, `${def.title} · ${ROLES[def.role]}`, 20, TEXT.soft));
    m.body.add(starRow(scene, W / 2, 486, hero.stars, 5, 34));

    const maxLv = HeroProgression.maxLevel(hero);
    m.body.add(txt(scene, W / 2, 530, `Cấp ${hero.level} / ${maxLv}`, 26, '#ffffff'));

    // Bảng chỉ số
    const sg = scene.add.graphics();
    sg.fillStyle(0x000000, 0.35); sg.fillRoundedRect(40, 556, W - 80, 150, 16);
    m.body.add(sg);
    const rows = [['Máu', stats.hp], ['Tấn công', stats.atk], ['Phòng thủ', stats.def], ['Tốc độ', stats.spd]];
    rows.forEach(([k, v], i) => {
      const cx = i % 2 === 0 ? 70 : W / 2 + 20;
      const cy = 586 + Math.floor(i / 2) * 44;
      m.body.add(txt(scene, cx, cy, k, 21, TEXT.soft, { originX: 0 }));
      m.body.add(txt(scene, cx + 240, cy, formatNumber(v), 22, '#ffffff', { originX: 1 }));
    });
    m.body.add(scene.add.image(W / 2 - 110, 678, 'icon_power').setDisplaySize(34, 34));
    m.body.add(txt(scene, W / 2 + 10, 678, `Lực chiến ${formatNumber(computeHeroPower(hero))}`, 24, TEXT.gold));

    const isMax = HeroProgression.isMaxLevel(hero);
    const lvBtn = new Button(scene, 175, 770, 250, 92, {
      label: isMax ? 'Tối đa' : 'Nâng cấp', icon: 'icon_upgrade', color: COLORS.green, fontSize: 24,
      sub: isMax ? 'Hợp nhất tăng sao' : formatNumber(HeroProgression.levelUpCost(hero)), subIcon: isMax ? null : 'icon_gold',
      onClick: () => act(HeroProgression.levelUpWithGold(heroUid))
    }).setEnabled(!isMax && GameState.gold >= HeroProgression.levelUpCost(hero));
    const potBtn = new Button(scene, 465, 770, 250, 92, {
      label: 'Dùng bình', icon: 'icon_potion', color: COLORS.blue, fontSize: 24,
      sub: `Còn ${Inventory.count('expPotion')}`,
      onClick: () => act(HeroProgression.levelUpWithPotion(heroUid))
    }).setEnabled(!isMax && Inventory.count('expPotion') > 0);
    const inTeam = FormationSystem.isInTeam(heroUid);
    const teamBtn = new Button(scene, 175, 875, 250, 76, {
      label: inTeam ? 'Rời đội' : 'Vào đội', color: inTeam ? COLORS.red : COLORS.purple, fontSize: 24,
      onClick: () => {
        const r = FormationSystem.toggle(heroUid);
        if (!r.ok) EventBus.emit(EVENTS.TOAST, r.reason, 'error');
        else EventBus.emit(EVENTS.TOAST, r.added ? `${def.name} đã vào đội hình` : `${def.name} đã rời đội hình`, 'success');
        render();
      }
    });
    const isAvatar = GameState.player.avatar === def.id;
    const avBtn = new Button(scene, 465, 875, 250, 76, {
      label: isAvatar ? 'Đang là avatar' : 'Đặt avatar', color: isAvatar ? COLORS.gray : COLORS.orange, fontSize: 22,
      onClick: () => {
        if (GameState.player.avatar === def.id) { EventBus.emit(EVENTS.TOAST, 'Anh hùng này đang là avatar', 'info'); return; }
        GameState.player.avatar = def.id;
        GameState.commit('avatar');
        EventBus.emit(EVENTS.TOAST, `Đã đổi avatar thành ${def.name}`, 'success');
        render();
      }
    });
    m.body.add([lvBtn, potBtn, teamBtn, avBtn]);

    function act(res) {
      if (!res.ok) { AudioSystem.play('error'); EventBus.emit(EVENTS.TOAST, res.reason, 'error'); return; }
      AudioSystem.play('merge');
      render();
      const { x: worldX, y: worldY } = m.toWorld(W / 2, 220);
      burst(scene, worldX, worldY, el.light, 18);
      floatText(scene, worldX, worldY - 60, `Lên cấp ${res.hero.level}!`, TEXT.green, 32);
    }
  };
  render();
  return m;
}
