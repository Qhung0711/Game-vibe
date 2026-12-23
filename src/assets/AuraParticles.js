import Phaser from 'phaser';

/**
 * Hạt hào quang quanh nhân vật theo hệ (lửa, ma thuật, lá, bóng tối, ánh sáng, linh hồn).
 * Tần suất thấp để nhiều nhân vật cùng lúc vẫn mượt trên điện thoại.
 */
const PRESETS = {
  ember: { tex: 'fx_ember', back: false, cfg: { x: { min: -46, max: 46 }, y: { min: -150, max: -20 }, speedY: { min: -70, max: -30 }, speedX: { min: -12, max: 12 }, lifespan: 1100, scale: { start: 0.7, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 170, blendMode: 'ADD' } },
  arcane: { tex: 'fx_star4', back: false, cfg: { x: { min: -60, max: 60 }, y: { min: -230, max: -40 }, speedY: { min: -20, max: 10 }, speedX: { min: -16, max: 16 }, lifespan: 1300, scale: { start: 0.7, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 210, blendMode: 'ADD' } },
  leaf: { tex: 'fx_leaf', back: false, cfg: { x: { min: -70, max: 70 }, y: { min: -240, max: -150 }, speedY: { min: 18, max: 40 }, speedX: { min: -24, max: 10 }, rotate: { min: 0, max: 360 }, lifespan: 2600, scale: { start: 0.7, end: 0.5 }, alpha: { start: 0.95, end: 0 }, frequency: 520 } },
  smoke: { tex: 'fx_smoke', back: true, cfg: { x: { min: -50, max: 50 }, y: { min: -20, max: 0 }, speedY: { min: -30, max: -12 }, speedX: { min: -14, max: 14 }, lifespan: 1500, scale: { start: 0.5, end: 1.4 }, alpha: { start: 0.55, end: 0 }, frequency: 190 } },
  light: { tex: 'fx_star4', back: false, cfg: { x: { min: -56, max: 56 }, y: { min: -200, max: -30 }, speedY: { min: -40, max: -16 }, lifespan: 1400, scale: { start: 0.6, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 240, blendMode: 'ADD' } },
  soul: { tex: 'fx_soul', back: false, cfg: { x: { min: -64, max: 64 }, y: { min: -120, max: -20 }, speedY: { min: -46, max: -22 }, speedX: { min: -10, max: 10 }, lifespan: 1800, scale: { start: 0.65, end: 0.2 }, alpha: { start: 0.9, end: 0 }, frequency: 420, blendMode: 'ADD' } }
};

export function createAuraEmitter(scene, type, color, layer = 'front') {
  const p = PRESETS[type];
  if (!p) return null;
  if ((layer === 'back') !== !!p.back) return null;
  const cfg = { ...p.cfg, tint: color };
  if (cfg.blendMode === 'ADD') cfg.blendMode = Phaser.BlendModes.ADD;
  if (type === 'smoke') cfg.tint = 0x2a1a44;
  return scene.add.particles(0, 0, p.tex, cfg);
}
