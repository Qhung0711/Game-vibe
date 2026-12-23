/**
 * Thư viện animation dạng keyframe cho HeroRig.
 * Mỗi keyframe: t (0..1) + các trường tư thế; trường thiếu = tư thế nghỉ của nhân vật.
 *  bx,by,br,bsy : thân (lệch x/y, xoay, co giãn dọc khi thở)
 *  hr           : xoay đầu         af/ab : tay trước/sau     wf/wb : vũ khí/tay phụ
 *  ll/lf        : chân sau/trước    cr    : áo choàng
 *  rx,ry,rr,ra,rs : toàn thân (dịch, xoay quanh chân, độ mờ, tỉ lệ)   glow : hào quang
 */
const P = (t, o = {}) => ({ t, ...o });

export const BASE_POSE = { bx: 0, by: 0, br: 0, bsy: 1, hr: 0, af: 0, ab: 0, wf: 0, wb: 0, ll: 0, lf: 0, cr: 0, rx: 0, ry: 0, rr: 0, ra: 1, rs: 1, glow: 0.6 };

function idle(cls, r) {
  const crouch = cls === 'assassin' ? 3 : 0;
  return {
    dur: cls === 'assassin' ? 1300 : 1800, loop: true,
    keys: [
      P(0, { by: crouch }),
      P(0.5, { by: crouch - 1.6, bsy: 1.028, hr: -2.5, af: r.af + 5, ab: r.ab - 4, cr: 6, glow: 1, ll: 1, lf: -1 }),
      P(1, { by: crouch })
    ]
  };
}

const ATTACKS = {
  warrior: (r) => ({ dur: 760, impact: 0.56, keys: [P(0), P(0.35, { af: 150, wf: -180, ab: -30, br: -7, bx: -6, hr: -5, cr: 10 }), P(0.55, { af: -78, wf: 200, ab: -40, br: 11, bx: 22, hr: 6, cr: -8, lf: -16, ll: 10, ease: 'in' }), P(0.76, { af: -70, wf: 190, ab: -36, br: 8, bx: 18, lf: -12, ll: 8 }), P(1)] }),
  paladin: (r) => ({ dur: 820, impact: 0.63, keys: [P(0), P(0.24, { ab: -82, wb: r.wb + 20, bx: 14, br: 6 }), P(0.45, { af: 140, wf: -170, ab: -64, br: -4, bx: 6 }), P(0.62, { af: -72, wf: 192, ab: -70, br: 10, bx: 18, lf: -14, ease: 'in' }), P(0.8, { af: -66, wf: 186, ab: -66, bx: 14, br: 7 }), P(1)] }),
  assassin: (r) => ({ dur: 640, impact: 0.42, keys: [P(0, { by: 3 }), P(0.18, { af: 110, ab: 100, by: 7, br: -5 }), P(0.36, { af: -92, ab: 60, bx: 26, br: 11, by: 2, ease: 'in' }), P(0.52, { af: -60, ab: -92, bx: 30, br: 13, by: 2 }), P(0.72, { af: -40, ab: -60, bx: 20, by: 3 }), P(1, { by: 3 })] }),
  archer: (r) => ({ dur: 780, impact: 0.64, keys: [P(0), P(0.28, { ab: -95, wb: 95, af: -96, br: -2 }), P(0.58, { ab: -97, wb: 97, af: 82, hr: -4, br: -7 }), P(0.66, { ab: -99, wb: 99, af: 60, br: -2, bx: -4 }), P(0.85, { ab: -70, wb: 70, af: 20 }), P(1)] }),
  mage: (r) => ({ dur: 760, impact: 0.56, keys: [P(0), P(0.35, { af: -150, wf: 160, br: -6, hr: -6, glow: 1.8 }), P(0.55, { af: -88, wf: 128, br: 6, bx: 8, glow: 2.2, ease: 'in' }), P(0.76, { af: -82, wf: 122, br: 4, bx: 6 }), P(1)] }),
  necromancer: (r) => ({ dur: 800, impact: 0.58, keys: [P(0), P(0.35, { af: 150, wf: -190, br: -8, cr: 12, glow: 1.6 }), P(0.58, { af: -96, wf: 196, br: 10, bx: 16, cr: -8, glow: 2.2, ease: 'in' }), P(0.78, { af: -90, wf: 186, br: 8, bx: 12 }), P(1)] })
};

const SKILLS = {
  warrior: (r) => ({ dur: 1300, impact: 0.63, keys: [P(0), P(0.25, { by: 8, bsy: 0.92, af: 170, wf: -190, ab: 150, br: -10, glow: 2.4 }), P(0.45, { ry: -42, by: -4, af: 192, wf: -200, ab: 160, br: -14, glow: 3 }), P(0.62, { ry: 0, af: -82, wf: 207, ab: -40, br: 14, bx: 24, lf: -20, ll: 14, glow: 3, ease: 'in' }), P(0.82, { af: -76, wf: 200, br: 12, bx: 22, glow: 1.6 }), P(1)] }),
  paladin: (r) => ({ dur: 1300, impact: 0.66, keys: [P(0), P(0.3, { af: -172, wf: 172, ab: -60, glow: 3, hr: -8 }), P(0.55, { af: -178, wf: 178, ab: -74, ry: -8, glow: 3.5, hr: -10 }), P(0.7, { af: -62, wf: 172, ab: -92, bx: 10, br: 8, glow: 2.6, ease: 'in' }), P(1)] }),
  assassin: (r) => ({ dur: 1250, impact: 0.72, vanish: 0.3, appear: 0.58, keys: [P(0, { by: 3 }), P(0.2, { by: 10, bsy: 0.9, glow: 2 }), P(0.33, { ra: 0, rs: 0.8, by: 10 }), P(0.56, { ra: 0, rs: 0.8 }), P(0.6, { ra: 1, rs: 1.05, af: 120, ab: 120 }), P(0.72, { af: -102, ab: -100, bx: 22, br: 13, ease: 'in' }), P(0.9, { af: -60, ab: -60, bx: 10 }), P(1, { by: 3 })] }),
  archer: (r) => ({ dur: 1250, impact: 0.6, keys: [P(0), P(0.25, { ab: -118, wb: 118, af: -118, br: -8, glow: 2 }), P(0.54, { ab: -122, wb: 122, af: 70, br: -11, hr: -8, glow: 3 }), P(0.62, { ab: -118, wb: 118, af: 40, br: -4, bx: -8, glow: 2.5 }), P(1)] }),
  mage: (r) => ({ dur: 1300, impact: 0.72, keys: [P(0), P(0.3, { af: -176, wf: 176, ab: -122, ry: -14, glow: 3, hr: -8 }), P(0.6, { af: -172, wf: 172, ab: -132, ry: -22, glow: 3.4, hr: -10 }), P(0.72, { af: -92, wf: 132, ab: -60, ry: -10, br: 6, glow: 2.2, ease: 'in' }), P(1)] }),
  necromancer: (r) => ({ dur: 1350, impact: 0.66, keys: [P(0), P(0.35, { af: -160, wf: 170, ab: -140, ry: -20, glow: 3, cr: 16 }), P(0.6, { af: -166, wf: 176, ab: -152, ry: -28, glow: 3.6, cr: 18 }), P(0.76, { af: -62, wf: 102, ab: -42, ry: -10, br: 6, glow: 2.4, ease: 'in' }), P(1)] })
};

/** Tạo bộ clip cho một nhân vật theo hệ phái và tư thế nghỉ. */
export function buildClips(cls, rest) {
  const r = rest;
  return {
    idle: idle(cls, r),
    attack: (ATTACKS[cls] || ATTACKS.warrior)(r),
    skill: (SKILLS[cls] || SKILLS.warrior)(r),
    hit: { dur: 380, keys: [P(0), P(0.25, { bx: -10, br: -12, hr: -14, cr: 14, af: r.af + 22, ab: r.ab + 22, ease: 'out' }), P(1)] },
    death: {
      dur: 1150, hold: true, soul: 0.72,
      keys: [P(0), P(0.18, { br: -10, hr: -18, bx: -6 }), P(0.36, { by: 6, bsy: 0.9, br: -14, hr: -20, af: r.af + 40 }), P(0.74, { rr: -78, rx: -14, hr: -24, af: 60, ab: 70, ease: 'in' }), P(1, { rr: -82, rx: -16, hr: -24, af: 60, ab: 70, ra: 0 })]
    },
    summon: { dur: 900, keys: [P(0, { rs: 0.3, ra: 0, ry: -70, glow: 3 }), P(0.5, { rs: 1.15, ra: 1, ry: 4, glow: 3, ease: 'out' }), P(0.72, { rs: 0.96, ry: 0, glow: 2 }), P(1)] }
  };
}

const EASE = {
  inout: (x) => 0.5 - Math.cos(Math.PI * x) / 2,
  in: (x) => x * x,
  out: (x) => 1 - (1 - x) * (1 - x),
  linear: (x) => x
};

/** Nội suy tư thế tại thời điểm chuẩn hoá u (0..1). */
export function samplePose(clip, rest, u, out) {
  const keys = clip.keys;
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const span = Math.max(1e-6, b.t - a.t);
  const k = EASE[b.ease || 'inout'](Math.min(1, Math.max(0, (u - a.t) / span)));
  for (const f in BASE_POSE) {
    const base = rest[f] ?? BASE_POSE[f];
    const va = a[f] ?? base, vb = b[f] ?? base;
    out[f] = va + (vb - va) * k;
  }
  return out;
}
