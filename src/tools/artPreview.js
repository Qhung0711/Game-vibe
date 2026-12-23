import { HERO_ART } from '../heroes/art/index.js';
import { renderHeroCanvases, drawPose } from '../heroes/HeroTextureBuilder.js';
import { COMPOSITE, DEFAULT_REST } from '../heroes/rig/RigConfig.js';
import { buildClips, samplePose, BASE_POSE } from '../heroes/rig/clips.js';
import { getHeroDef } from '../data/heroes.js';

/**
 * Công cụ dev (mở /art-preview.html): xem bản vẽ toàn thân và các khung hình của
 * Idle / Attack / Skill / Hit / Death / Summon cho mọi anh hùng – không cần chạy game.
 */
const FRAMES = [['idle', 0.5], ['attack', 0.35], ['attack', 0.56], ['skill', 0.25], ['skill', 0.45], ['skill', 0.66], ['hit', 0.25], ['death', 0.36], ['death', 0.8], ['summon', 0.5]];
const root = document.getElementById('root');
for (const id of Object.keys(HERO_ART)) {
  const r = renderHeroCanvases(id);
  const rest = { ...BASE_POSE, ...DEFAULT_REST, ...(r.art.rest || {}) };
  const clips = buildClips(getHeroDef(id).role, rest);
  const box = document.createElement('div');
  box.className = 'hero';
  const h = document.createElement('h3'); h.textContent = `${id} (${getHeroDef(id).role})`; box.appendChild(h);
  const row = document.createElement('div'); row.className = 'frames';
  for (const [clip, u] of FRAMES) {
    const c = document.createElement('canvas');
    c.width = COMPOSITE.w; c.height = COMPOSITE.h;
    const ctx = c.getContext('2d');
    ctx.translate(COMPOSITE.ox, COMPOSITE.oy);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(300, 0); ctx.stroke();
    const pose = samplePose(clips[clip], rest, u, {});
    drawPose(ctx, id, r.art, r.parts, r.canvases, pose);
    c.title = `${clip} @ ${u}`;
    const wrap = document.createElement('figure');
    wrap.appendChild(c);
    const cap = document.createElement('figcaption'); cap.textContent = `${clip} ${u}`; wrap.appendChild(cap);
    row.appendChild(wrap);
  }
  box.appendChild(row);
  root.appendChild(box);
}
