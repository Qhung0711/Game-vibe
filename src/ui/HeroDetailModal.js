import Phaser from 'phaser';
import GameState from '../core/GameState.js';
import EventBus, { EVENTS } from '../core/EventBus.js';
import Modal from './Modal.js';
import { Button, txt, burst, floatText } from './UIKit.js';
import { COLORS, TEXT } from './Theme.js';
import { getHeroDef } from '../data/heroes.js';
import { ELEMENTS, RARITIES, CLASSES } from '../data/elements.js';
import { computeHeroStats, computeHeroPower } from '../heroes/HeroStats.js';
import HeroCollection from '../heroes/HeroCollection.js';
import HeroProgression from '../heroes/HeroProgression.js';
import HeroRig from '../heroes/rig/HeroRig.js';
import Inventory from '../inventory/InventorySystem.js';
import FormationSystem from '../battle/FormationSystem.js';
import AudioSystem from '../systems/AudioSystem.js';
import { castSkill, meleeHit, projectile, setFxDepth, soulRelease } from '../battle/fx/SkillFX.js';
import { playAppear } from './rarity/RarityFX.js';
import { rarityBadge, levelBadge, starBadge, classBadge, skillIcon } from './Badges.js';
import { formatNumber } from '../utils/format.js';
import { tint } from '../utils/color.js';

const ANIMS = [
  ['idle', 'Idle'], ['attack', 'Attack'], ['skill', 'Skill'], ['hit', 'Hit'], ['death', 'Death'], ['summon', 'Summon']
];

/**
 * Chi tiết anh hùng (Giai đoạn 2): sân khấu nhân vật động + xem trước 6 animation,
 * huy hiệu Rarity/Class/Level/Star, chỉ số, kỹ năng, và các thao tác nâng cấp.
 * heroUid = null + previewHeroId => chế độ xem trước anh hùng chưa sở hữu.
 */
export function openHeroDetail(scene, heroUid, onChanged, previewHeroId = null) {
  const m = new Modal(scene, { title: previewHeroId ? 'Xem trước anh hùng' : 'Thông tin anh hùng', width: 640, height: 1040, onClose: onChanged });
  const W = 640;
  let rig = null;
  let busy = false;

  const render = () => {
    m.clearBody();
    const hero = heroUid ? HeroCollection.getByUid(heroUid) : null;
    if (heroUid && !hero) { m.close(); return; }
    const def = getHeroDef(hero ? hero.heroId : previewHeroId);
    const el = ELEMENTS[def.element];
    const rar = RARITIES[def.rarity];
    const cls = CLASSES[def.role];
    const view = hero || { heroId: def.id, level: 1, stars: 1 };
    const stats = computeHeroStats(view);

    // ---- Sân khấu nhân vật ----
    const stageTop = 40, stageH = 360;
    const g = scene.add.graphics();
    g.fillStyle(tint(el.color, -0.62), 1); g.fillRoundedRect(28, stageTop, W - 56, stageH, 22);
    g.fillStyle(el.color, 0.28); g.fillEllipse(W / 2, stageTop + 190, 420, 300);
    g.fillStyle(0x000000, 0.3); g.fillEllipse(W / 2, stageTop + stageH - 28, 320, 46);
    g.lineStyle(4, rar.color, 1); g.strokeRoundedRect(28, stageTop, W - 56, stageH, 22);
    g.lineStyle(1.5, rar.light, 0.6); g.strokeRoundedRect(34, stageTop + 6, W - 68, stageH - 12, 18);
    m.body.add(g);
    if (def.rarity === 'legendary' || def.rarity === 'mythic') {
      const rays = scene.add.image(W / 2, stageTop + 170, 'fx_rays').setTint(def.rarity === 'mythic' ? 0xff4a3a : 0xffd65c)
        .setBlendMode(Phaser.BlendModes.ADD).setScale(1.5).setAlpha(0.35);
      scene.tweens.add({ targets: rays, angle: 360, duration: 16000, repeat: -1 });
      m.body.add(rays);
    }
    rig = new HeroRig(scene, W / 2 - 10, stageTop + stageH - 30, def.id, { scale: 1.0 });
    m.body.add(rig);
    if (import.meta.env.DEV) window.__PREVIEW_RIG__ = rig;
    m.body.add(rarityBadge(scene, 120, stageTop + 34, def.rarity, { size: 'lg' }));
    m.body.add(classBadge(scene, W - 74, stageTop + 40, def.role, { size: 52 }));
    m.body.add(txt(scene, W - 74, stageTop + 82, cls.name, 14, '#ffffff'));
    m.body.add(scene.add.image(W - 74, stageTop + 118, `element_${def.element}`).setDisplaySize(34, 34));
    m.body.add(txt(scene, W - 74, stageTop + 146, el.name, 14, '#ffffff'));

    // ---- Xem trước animation ----
    const bw = 92, gap = 6;
    const startX = (W - (ANIMS.length * bw + (ANIMS.length - 1) * gap)) / 2 + bw / 2;
    ANIMS.forEach(([key, label], i) => {
      m.body.add(new Button(scene, startX + i * (bw + gap), stageTop + stageH + 34, bw, 46, {
        label, color: key === 'skill' ? COLORS.orange : 0x5a4aa8, fontSize: 17, radius: 12,
        onClick: () => preview(key, def)
      }));
    });

    // ---- Tên & huy hiệu ----
    let y = stageTop + stageH + 92;
    m.body.add(txt(scene, W / 2, y, def.name, 36, TEXT.gold));
    m.body.add(txt(scene, W / 2, y + 36, `${def.title} · ${cls.name} · ${cls.weapon}`, 18, TEXT.soft));
    m.body.add(levelBadge(scene, W / 2 - 110, y + 78, view.level, { size: 1.1 }));
    m.body.add(starBadge(scene, W / 2 + 40, y + 78, view.stars, { size: 26 }));
    const maxLv = HeroProgression.maxLevel(view);
    m.body.add(txt(scene, W / 2 - 64, y + 78, hero ? `/${maxLv}` : '', 18, TEXT.soft, { originX: 0 }));

    // ---- Chỉ số ----
    y += 108;
    const sg = scene.add.graphics();
    sg.fillStyle(0x000000, 0.35); sg.fillRoundedRect(36, y, W - 72, 128, 16);
    m.body.add(sg);
    [['Máu', stats.hp], ['Tấn công', stats.atk], ['Phòng thủ', stats.def], ['Tốc độ', stats.spd]].forEach(([k, v], i) => {
      const cx = i % 2 === 0 ? 62 : W / 2 + 16;
      const cy = y + 26 + Math.floor(i / 2) * 38;
      m.body.add(txt(scene, cx, cy, k, 19, TEXT.soft, { originX: 0 }));
      m.body.add(txt(scene, cx + 236, cy, formatNumber(v), 20, '#ffffff', { originX: 1 }));
    });
    m.body.add(scene.add.image(W / 2 - 104, y + 106, 'icon_power').setDisplaySize(30, 30));
    m.body.add(txt(scene, W / 2 + 8, y + 106, `Lực chiến ${formatNumber(computeHeroPower(view))}`, 22, TEXT.gold));

    // ---- Kỹ năng ----
    y += 140;
    const kg = scene.add.graphics();
    kg.fillStyle(0x2a1f5e, 0.8); kg.fillRoundedRect(36, y, W - 72, 100, 16);
    kg.lineStyle(2, 0xffe08a, 0.6); kg.strokeRoundedRect(36, y, W - 72, 100, 16);
    m.body.add(kg);
    m.body.add(skillIcon(scene, 88, y + 50, def.id, { size: 74 }));
    m.body.add(txt(scene, 140, y + 22, def.skill.name, 22, TEXT.gold, { originX: 0 }));
    m.body.add(txt(scene, 140, y + 62, def.skill.desc, 16, '#e8e2ff', { originX: 0, wrap: W - 200, align: 'left' }));

    // ---- Thao tác ----
    y += 120;
    if (!hero) {
      m.body.add(txt(scene, W / 2, y + 20, def.lore, 18, TEXT.soft, { wrap: W - 100 }));
      m.body.add(txt(scene, W / 2, y + 70, 'Triệu hồi ở HOME để sở hữu anh hùng này', 20, '#ffffff', { wrap: W - 100 }));
      return;
    }
    const isMax = HeroProgression.isMaxLevel(hero);
    const lvBtn = new Button(scene, 175, y + 36, 250, 80, {
      label: isMax ? 'Tối đa' : 'Nâng cấp', icon: 'icon_upgrade', color: COLORS.green, fontSize: 22,
      sub: isMax ? 'Hợp nhất tăng sao' : formatNumber(HeroProgression.levelUpCost(hero)), subIcon: isMax ? null : 'icon_gold',
      onClick: () => act(HeroProgression.levelUpWithGold(heroUid))
    }).setEnabled(!isMax && GameState.gold >= HeroProgression.levelUpCost(hero));
    const potBtn = new Button(scene, 465, y + 36, 250, 80, {
      label: 'Dùng bình', icon: 'icon_potion', color: COLORS.blue, fontSize: 22, sub: `Còn ${Inventory.count('expPotion')}`,
      onClick: () => act(HeroProgression.levelUpWithPotion(heroUid))
    }).setEnabled(!isMax && Inventory.count('expPotion') > 0);
    const inTeam = FormationSystem.isInTeam(heroUid);
    const teamBtn = new Button(scene, 175, y + 128, 250, 68, {
      label: inTeam ? 'Rời đội' : 'Vào đội', color: inTeam ? COLORS.red : COLORS.purple, fontSize: 22,
      onClick: () => {
        const r = FormationSystem.toggle(heroUid);
        if (!r.ok) EventBus.emit(EVENTS.TOAST, r.reason, 'error');
        else EventBus.emit(EVENTS.TOAST, r.added ? `${def.name} đã vào đội hình` : `${def.name} đã rời đội hình`, 'success');
        render();
      }
    });
    const isAvatar = GameState.player.avatar === def.id;
    const avBtn = new Button(scene, 465, y + 128, 250, 68, {
      label: isAvatar ? 'Đang là avatar' : 'Đặt avatar', color: isAvatar ? COLORS.gray : COLORS.orange, fontSize: 20,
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
      const p = m.toWorld(W / 2, stageTop + 200);
      burst(scene, p.x, p.y, el.light, 18, 1100);
      floatText(scene, p.x, p.y - 80, `Lên cấp ${res.hero.level}!`, TEXT.green, 32).setDepth(1100);
    }
  };

  /** Phát thử animation + hiệu ứng tương ứng (hiển thị phía trên hộp thoại). */
  async function preview(key, def) {
    if (!rig || busy) return;
    busy = true;
    setFxDepth(1100);
    const f = m.fit;
    const world = (bx, by) => m.toWorld(bx, by);
    const chest = world(W / 2 - 10, 40 + 360 - 30 - 150);
    const target = world(W - 110, 40 + 170);
    try {
      if (key === 'attack') {
        await rig.play('attack', {
          onEvent: (e) => {
            if (e !== 'impact') return;
            if (def.role === 'archer') projectile(scene, 'arrow', chest, target);
            else if (def.role === 'mage') projectile(scene, 'orb', chest, target);
            else meleeHit(scene, def.role, chest.x + 90 * f, chest.y - 10 * f);
          }
        });
      } else if (key === 'skill') {
        await rig.play('skill', {
          onEvent: (e) => { if (e === 'impact') castSkill(scene, def.role, chest, [target, world(W - 160, 40 + 260)], [chest], () => {}); }
        });
      } else if (key === 'hit') {
        rig.flash(0xffffff, 90);
        burst(scene, chest.x, chest.y, 0xff6b6b, 8, 1100);
        await rig.play('hit');
      } else if (key === 'death') {
        await rig.play('death', { onEvent: (e) => { if (e === 'soul') soulRelease(scene, chest.x, chest.y); } });
        await new Promise((r) => scene.time.delayedCall(500, r));
        playAppear(scene, chest.x, chest.y + 60 * f, def.rarity, { scale: 0.9, depth: 1100 });
        await rig.play('summon');
      } else if (key === 'summon') {
        playAppear(scene, chest.x, chest.y + 60 * f, def.rarity, { scale: 0.9, depth: 1100 });
        await rig.play('summon');
      } else {
        await rig.play('idle');
      }
    } finally {
      busy = false;
      // giữ depth cao thêm một lúc cho các hiệu ứng còn đang bay
      scene.time.delayedCall(1500, () => { if (!busy) setFxDepth(70); });
    }
  }

  render();
  return m;
}
