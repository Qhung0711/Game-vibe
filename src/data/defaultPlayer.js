import { uid } from '../utils/random.js';
import { SAVE_VERSION } from '../core/config.js';

/**
 * Dữ liệu mặc định cho người chơi mới (kèm dữ liệu mẫu để không màn hình nào trống).
 */
export function createDefaultPlayer() {
  const kael = { uid: uid('h'), heroId: 'blaze_knight', level: 3, exp: 0, stars: 1 };
  const lyra = { uid: uid('h'), heroId: 'luna_witch', level: 2, exp: 0, stars: 1 };
  const thorn = { uid: uid('h'), heroId: 'sylvan', level: 2, exp: 0, stars: 1 };

  return {
    id: uid('P').toUpperCase(),
    username: 'Hiệp Sĩ Mới',
    avatar: 'blaze_knight',
    level: 1,
    experience: 0,
    gold: 1500,
    diamond: 150,
    heroCollection: [kael, lyra, thorn],
    inventory: {
      summonScroll: 1,
      expPotion: 2
    },
    equipment: [
      { uid: uid('e'), itemId: 'wooden_sword', equippedTo: null },
      { uid: uid('e'), itemId: 'leather_armor', equippedTo: null },
      { uid: uid('e'), itemId: 'apprentice_ring', equippedTo: null }
    ],
    campaignProgress: {
      currentStage: 1,
      highestCleared: 0,
      formation: [kael.uid, lyra.uid, thorn.uid, null, null],
      dungeons: {
        gold_mine: { attemptsLeft: 3, clears: 0 },
        exp_trial: { attemptsLeft: 3, clears: 0 },
        ancient_tower: { floor: 1, clears: 0 }
      },
      lastDailyReset: ''
    },
    mergeBoard: {
      altarLevel: 1,
      slots: [
        { id: uid('u'), heroId: 'blaze_knight', tier: 1 },
        { id: uid('u'), heroId: 'blaze_knight', tier: 1 },
        null,
        { id: uid('u'), heroId: 'luna_witch', tier: 1 },
        null, null, null, null,
        { id: uid('u'), heroId: 'sylvan', tier: 2 },
        null, null, null
      ]
    },
    shop: { lastFreeGift: '' },
    stats: { totalSummons: 0, totalMerges: 0, battlesWon: 0, battlesLost: 0 },
    settings: {
      sfx: true,
      vibration: true,
      language: 'vi'
    },
    createdAt: Date.now(),
    lastSaveAt: 0,
    version: SAVE_VERSION
  };
}
