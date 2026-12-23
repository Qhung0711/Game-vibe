import { COMPOSITE, ART_RES } from '../heroes/rig/RigConfig.js';

/** Chiều cao nhân vật thực tế trong khung COMPOSITE (đơn vị rig). */
export const CHAR_UNITS = 300;

/** Sprite toàn thân tư thế nghỉ, đặt gốc tại chân; heightPx = chiều cao nhân vật mong muốn. */
export function heroSprite(scene, x, y, heroId, heightPx) {
  const img = scene.add.image(x, y, `hero_${heroId}`).setOrigin(COMPOSITE.ox / COMPOSITE.w, COMPOSITE.oy / COMPOSITE.h);
  img.setScale(heightPx / CHAR_UNITS / ART_RES);
  return img;
}

/** Chân dung bán thân vuông. */
export function heroPortrait(scene, x, y, heroId, size) {
  return scene.add.image(x, y, `portrait_${heroId}`).setDisplaySize(size, size);
}
