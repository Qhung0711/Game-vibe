import GameState from '../core/GameState.js';

/**
 * Âm thanh hiệu ứng tổng hợp bằng WebAudio (không cần file âm thanh).
 * Tôn trọng cài đặt settings.sfx; rung theo settings.vibration.
 */
let ctx = null;

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.12, slide = 0, delay = 0 } = {}) {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  click: () => tone(660, 0.07, { type: 'triangle', vol: 0.08 }),
  coin: () => { tone(988, 0.08, { type: 'square', vol: 0.04 }); tone(1319, 0.12, { type: 'square', vol: 0.04, delay: 0.06 }); },
  merge: () => { tone(523, 0.1, { type: 'triangle' }); tone(784, 0.12, { type: 'triangle', delay: 0.08 }); tone(1046, 0.18, { type: 'triangle', delay: 0.16 }); },
  summon: () => { tone(300, 0.35, { type: 'sawtooth', vol: 0.05, slide: 600 }); tone(880, 0.2, { type: 'triangle', delay: 0.3 }); },
  hit: () => tone(180, 0.1, { type: 'square', vol: 0.05, slide: -90 }),
  heal: () => tone(700, 0.18, { type: 'sine', vol: 0.08, slide: 300 }),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, { type: 'triangle', delay: i * 0.11 })),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.25, { type: 'triangle', delay: i * 0.15 })),
  error: () => tone(160, 0.15, { type: 'square', vol: 0.05 })
};

const AudioSystem = {
  play(name) {
    try {
      if (!GameState.player?.settings?.sfx) return;
      SOUNDS[name]?.();
    } catch { /* thiết bị không hỗ trợ âm thanh */ }
  },
  vibrate(ms = 20) {
    try {
      if (GameState.player?.settings?.vibration && navigator.vibrate) navigator.vibrate(ms);
    } catch { /* bỏ qua */ }
  }
};

export default AudioSystem;
