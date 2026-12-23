/** Texture hiệu ứng dùng chung (nhẹ, tái sử dụng cho mọi nhân vật/kỹ năng). */
const g2 = (ctx, x, y, r0, r1, stops) => {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

export const FX_TEXTURES = {
  fx_ember: [24, 32, (ctx) => {
    ctx.fillStyle = g2(ctx, 12, 20, 0, 12, [[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,230,160,0.9)'], [1, 'rgba(255,140,40,0)']]);
    ctx.beginPath(); ctx.moveTo(12, 2); ctx.quadraticCurveTo(22, 18, 12, 30); ctx.quadraticCurveTo(2, 18, 12, 2); ctx.fill();
  }],
  fx_star4: [32, 32, (ctx) => {
    ctx.fillStyle = g2(ctx, 16, 16, 0, 16, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 16, a = -Math.PI / 2 + (i * Math.PI) / 4; ctx.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  }],
  fx_leaf: [24, 24, (ctx) => {
    ctx.fillStyle = 'rgba(150,240,110,1)';
    ctx.beginPath(); ctx.moveTo(12, 1); ctx.quadraticCurveTo(23, 12, 12, 23); ctx.quadraticCurveTo(1, 12, 12, 1); ctx.fill();
    ctx.strokeStyle = 'rgba(40,110,40,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(12, 3); ctx.lineTo(12, 21); ctx.stroke();
  }],
  fx_smoke: [64, 64, (ctx) => {
    ctx.fillStyle = g2(ctx, 32, 32, 2, 30, [[0, 'rgba(255,255,255,0.75)'], [0.6, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]);
    for (const [x, y, r] of [[26, 34, 20], [38, 28, 18], [32, 38, 16]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  }],
  fx_soul: [32, 56, (ctx) => {
    ctx.fillStyle = g2(ctx, 16, 16, 0, 14, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(200,255,240,0.85)'], [1, 'rgba(110,255,216,0)']]);
    ctx.beginPath(); ctx.arc(16, 16, 13, Math.PI, 0); ctx.quadraticCurveTo(26, 34, 18, 54); ctx.quadraticCurveTo(14, 36, 6, 34); ctx.quadraticCurveTo(2, 24, 3, 16); ctx.fill();
    ctx.fillStyle = 'rgba(20,60,60,0.8)';
    ctx.beginPath(); ctx.arc(12, 15, 2.2, 0, Math.PI * 2); ctx.arc(20, 15, 2.2, 0, Math.PI * 2); ctx.fill();
  }],
  fx_slash: [256, 128, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(8, 100); ctx.quadraticCurveTo(128, -40, 248, 100); ctx.quadraticCurveTo(128, 10, 8, 100); ctx.fill();
  }],
  fx_ring: [128, 128, (ctx) => {
    ctx.strokeStyle = g2(ctx, 64, 64, 40, 62, [[0, 'rgba(255,255,255,0)'], [0.6, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]);
    ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
  }],
  fx_rays: [256, 256, (ctx) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, w = i % 2 ? 0.07 : 0.12;
      const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(128, 128);
      ctx.lineTo(128 + Math.cos(a - w) * 128, 128 + Math.sin(a - w) * 128);
      ctx.lineTo(128 + Math.cos(a + w) * 128, 128 + Math.sin(a + w) * 128);
      ctx.closePath(); ctx.fill();
    }
  }],
  fx_beam: [64, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 256);
    const v = ctx.createLinearGradient(0, 0, 0, 256);
    v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.2, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = v; ctx.fillRect(0, 0, 64, 256);
  }],
  fx_arrow: [96, 24, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 96, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = g; ctx.fillRect(0, 10, 80, 4);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(96, 12); ctx.lineTo(78, 3); ctx.lineTo(82, 12); ctx.lineTo(78, 21); ctx.closePath(); ctx.fill();
  }],
  fx_rune: [256, 256, (ctx) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(128, 128, 100, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 6 * 2; ctx.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); }
    ctx.closePath(); ctx.stroke();
    ctx.font = 'bold 18px serif'; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const glyphs = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillText(glyphs[i], 128 + Math.cos(a) * 109, 128 + Math.sin(a) * 109); }
  }],
  fx_shard: [24, 48, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,1)';
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(22, 24); ctx.lineTo(12, 48); ctx.lineTo(2, 24); ctx.closePath(); ctx.fill();
  }]
};

export function generateFxTextures(scene) {
  for (const [key, [w, h, paint]] of Object.entries(FX_TEXTURES)) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, w, h);
    paint(t.getContext());
    t.refresh();
  }
}
