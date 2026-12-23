import { HEROES } from '../data/heroes.js';
import { ENEMIES } from '../data/enemies.js';
import { ELEMENTS } from '../data/elements.js';
import { drawCharacter, CHAR_W, CHAR_H } from '../battle/EnemyArtist.js';
import { buildHeroTextures } from '../heroes/HeroTextureBuilder.js';
import { generateFxTextures } from './FxPainter.js';
import { generateEmblems } from './EmblemPainter.js';
import { ICON_PAINTERS, ICON_SIZE, paintElementOrb } from './IconPainter.js';
import { numToHex } from './canvasUtils.js';
import {
  paintHomeBackground, paintBattleBackground, paintDungeonBackground, paintMenuBackground, paintShopBackground
} from './BackgroundPainter.js';

/**
 * Sinh toàn bộ texture của game lúc khởi động (nhân vật, biểu tượng, nền, hiệu ứng).
 */
export const BG_HEIGHT = 1600;

function canvasTex(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  paint(ctx, w, h);
  tex.refresh();
  return tex;
}

export function generateAllTextures(scene) {
  // Anh hùng: ghép từ bộ phận (rig) + sprite toàn thân + chân dung + avatar
  for (const h of HEROES) buildHeroTextures(scene, h.id);
  generateFxTextures(scene);
  generateEmblems(scene);
  // Quái vật (giữ phong cách chibi của Giai đoạn 1)
  for (const e of ENEMIES) {
    canvasTex(scene, `enemy_${e.id}`, CHAR_W, CHAR_H, (ctx) => drawCharacter(ctx, e.art));
  }
  // Biểu tượng
  for (const [key, painter] of Object.entries(ICON_PAINTERS)) {
    canvasTex(scene, key, ICON_SIZE, ICON_SIZE, (ctx) => painter(ctx));
  }
  for (const [key, el] of Object.entries(ELEMENTS)) {
    canvasTex(scene, `element_${key}`, ICON_SIZE, ICON_SIZE, (ctx) => paintElementOrb(ctx, numToHex(el.color)));
  }
  // Nền
  canvasTex(scene, 'bg_home', 720, BG_HEIGHT, paintHomeBackground);
  canvasTex(scene, 'bg_battle', 720, BG_HEIGHT, paintBattleBackground);
  canvasTex(scene, 'bg_dungeon', 720, BG_HEIGHT, paintDungeonBackground);
  canvasTex(scene, 'bg_menu', 720, BG_HEIGHT, paintMenuBackground);
  canvasTex(scene, 'bg_shop', 720, BG_HEIGHT, paintShopBackground);
  // Hiệu ứng
  canvasTex(scene, 'fx_spark', 32, 32, (ctx) => {
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,240,180,0.8)'); g.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32);
  });
  canvasTex(scene, 'fx_glow', 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  });
}
