import {
  GemPack,
  PowerUpConfig,
  PowerUpInventory,
  QuizBackgroundConfig,
  QuizResultSummary,
  RewardBreakdown,
  Wallet,
} from '../types/quiz';
import { getProgressCompliment, QUIZ_LEVELS } from './levels';
import {
  applyRoundRankProgression,
  getRankInfo,
  GRANDMASTER_REWARDS,
  MAX_PLAYER_LEVEL,
} from './ranks';

export const STARTER_WALLET: Wallet = {
  gold: 120,
  gems: 2,
};

export const STARTER_INVENTORY: PowerUpInventory = {
  add_time: 1,
  freeze_time: 0,
  fifty_fifty: 1,
  double_points: 0,
};

export const POWER_UPS: PowerUpConfig[] = [
  {
    id: 'add_time',
    name: 'Time Boost (+10s)',
    shortLabel: '+10s Time',
    description: 'Adds 10 extra seconds to the active question timer.',
    goldCost: 140,
    gemCost: 1,
    badgeEmoji: '⏱️',
  },
  {
    id: 'fifty_fifty',
    name: '50/50 Split',
    shortLabel: '50/50',
    description: 'Eliminates two incorrect answer choices right away.',
    goldCost: 180,
    gemCost: 2,
    badgeEmoji: '✂️',
  },
  {
    id: 'freeze_time',
    name: 'Time Freeze',
    shortLabel: 'Freeze',
    description: 'Pauses the countdown clock completely for the current question.',
    goldCost: 260,
    gemCost: 2,
    badgeEmoji: '❄️',
  },
  {
    id: 'double_points',
    name: 'Double Pulse (2x)',
    shortLabel: '2x Points',
    description: 'Doubles points and Gold earned on a correct answer.',
    goldCost: 320,
    gemCost: 3,
    badgeEmoji: '⚡',
  },
];

export const QUIZ_BACKGROUNDS: QuizBackgroundConfig[] = [
  {
    id: 'default',
    name: 'Classic Frosted Glass',
    description: 'Clean seasonal liquid glass backdrop included with Quiz gen.',
    gemCost: 0,
    previewGradient:
      'linear-gradient(135deg, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.75))',
    patternCss: '',
  },
  {
    id: 'aurora',
    name: 'Northern Aurora',
    description: 'Emerald polar light ribbons sweeping across midnight glass.',
    gemCost: 3,
    previewGradient:
      'radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.55), transparent 55%), radial-gradient(circle at 80% 70%, rgba(56, 189, 248, 0.45), transparent 55%), linear-gradient(160deg, #031518 0%, #072c2a 100%)',
    patternCss:
      'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
  },
  {
    id: 'observatory',
    name: 'Starlight Observatory',
    description: 'Deep indigo celestial vault with fine geometric grid lines.',
    gemCost: 4,
    previewGradient:
      'radial-gradient(circle at 75% 20%, rgba(129, 140, 248, 0.45), transparent 50%), linear-gradient(160deg, #070b1e 0%, #14193b 100%)',
    patternCss:
      'linear-gradient(to right, rgba(165, 180, 252, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(165, 180, 252, 0.08) 1px, transparent 1px)',
  },
  {
    id: 'royal',
    name: 'Royal Velvet Gold',
    description: 'Warm obsidian velvet accented with champagne gold geometry.',
    gemCost: 5,
    previewGradient:
      'radial-gradient(circle at 30% 15%, rgba(251, 191, 36, 0.35), transparent 50%), radial-gradient(circle at 80% 80%, rgba(225, 29, 72, 0.32), transparent 55%), linear-gradient(160deg, #1a0b12 0%, #28141c 100%)',
    patternCss:
      'repeating-linear-gradient(45deg, rgba(251, 191, 36, 0.06) 0px, rgba(251, 191, 36, 0.06) 1px, transparent 1px, transparent 24px)',
  },
  {
    id: 'glacier',
    name: 'Crystal Glacier',
    description: 'Arctic sapphire prism facets for laser-sharp focus.',
    gemCost: 6,
    previewGradient:
      'radial-gradient(circle at 20% 80%, rgba(14, 165, 233, 0.48), transparent 50%), radial-gradient(circle at 85% 25%, rgba(186, 230, 253, 0.32), transparent 45%), linear-gradient(160deg, #04182b 0%, #0b2e47 100%)',
    patternCss:
      'repeating-linear-gradient(-45deg, rgba(186, 230, 253, 0.07) 0px, rgba(186, 230, 253, 0.07) 1px, transparent 1px, transparent 28px)',
  },
];

export const GEM_PACKS: GemPack[] = [
  {
    id: 'gems_5',
    name: 'Handful of Gems',
    gems: 5,
    priceUsd: '0.99',
  },
  {
    id: 'gems_15',
    name: 'Scholar Pouch',
    gems: 15,
    priceUsd: '2.49',
    tag: 'Popular',
  },
  {
    id: 'gems_40',
    name: 'Genius Vault',
    gems: 40,
    priceUsd: '4.99',
    tag: 'Best Value',
  },
];

export interface RankContext {
  playerLevel: number;
  xp: number;
  masterPoints: number;
  grandmasterClaimed: boolean;
}

export function calculateRoundRewards(
  result: QuizResultSummary,
  myPlayerId: string,
  currentIq: number,
  unlockedLevel: number,
  completedLevels: number[],
  username: string,
  rankContext: RankContext = {
    playerLevel: 1,
    xp: 0,
    masterPoints: 0,
    grandmasterClaimed: false,
  }
): RewardBreakdown {
  const me =
    result.mode === 'solo'
      ? result.players[0]
      : result.players.find((p) => p.id === myPlayerId) ?? result.players[0];

  if (!me) {
    return {
      goldEarned: 0,
      gemsEarned: 0,
      iqGained: 0,
      newIq: currentIq,
      xpEarned: 0,
      oldLevel: rankContext.playerLevel,
      newLevel: rankContext.playerLevel,
      masterPointsEarned: 0,
      newMasterPoints: rankContext.masterPoints,
      reachedGrandmaster: false,
      compliment: getProgressCompliment(username, 0, 0, currentIq),
      reasons: [],
    };
  }

  const reasons: string[] = [];

  const answerGold = result.records
    .filter((r) => result.mode === 'solo' || r.playerId === me.id)
    .reduce((sum, r) => sum + r.goldEarned, 0);

  const completionGold = result.mode === 'multiplayer' ? 60 : 25;
  let goldEarned = answerGold + completionGold;

  if (answerGold > 0) {
    reasons.push(`+${answerGold} Gold from answers`);
  }
  reasons.push(`+${completionGold} Gold round finish`);

  let gemsEarned = 0;
  const accuracy = me.total > 0 ? Math.round((me.correct / me.total) * 100) : 0;

  if (me.bestStreak >= 5) {
    gemsEarned += 1;
    reasons.push('+1 Gem for 5+ streak');
  }

  if (me.total >= 5 && accuracy === 100) {
    gemsEarned += 2;
    reasons.push('+2 Gems for 100% accuracy');
  } else if (me.total >= 5 && accuracy >= 80) {
    gemsEarned += 1;
    reasons.push('+1 Gem for 80%+ accuracy');
  }

  let isMultiplayerWin = false;
  if (result.mode === 'party' || result.mode === 'multiplayer') {
    const topScore = Math.max(...result.players.map((p) => p.score));
    if (me.score === topScore && topScore > 0) {
      isMultiplayerWin = true;
      const bonusGold = result.mode === 'multiplayer' ? 120 : 40;
      const bonusGems = result.mode === 'multiplayer' ? 2 : 1;
      goldEarned += bonusGold;
      gemsEarned += bonusGems;
      reasons.push(
        `+${bonusGold} Gold & +${bonusGems} Gem${bonusGems > 1 ? 's' : ''} for ${
          result.mode === 'multiplayer' ? 'Global Arena Win' : 'Party Win'
        }`
      );
    }
  }

  // Calculate IQ progression
  let iqGained = 0;
  let levelUnlocked: number | undefined;

  if (result.levelNumber) {
    const levelDef = QUIZ_LEVELS.find((l) => l.level === result.levelNumber);
    const passed = levelDef ? accuracy >= levelDef.minAccuracyToPass : accuracy >= 60;
    const alreadyDone = completedLevels.includes(result.levelNumber);

    if (passed && levelDef) {
      iqGained = alreadyDone ? 1 : levelDef.iqGain + (accuracy === 100 ? 1 : 0);
      if (result.levelNumber >= unlockedLevel && result.levelNumber < QUIZ_LEVELS.length) {
        levelUnlocked = result.levelNumber + 1;
      }
      reasons.push(`+${iqGained} IQ for mastering ${levelDef.title}`);
    }
  } else if (
    (accuracy >= 70 && me.total >= 5) ||
    (result.mode === 'multiplayer' && isMultiplayerWin)
  ) {
    iqGained = result.mode === 'multiplayer' && isMultiplayerWin ? 2 : 1;
    reasons.push(`+${iqGained} IQ competitive boost`);
  }

  // Calculate Rank XP, Level (1-100), Master 1-50 (+1 pt/round), and Grandmaster (50+)
  const xpEarned =
    (result.mode === 'multiplayer' ? 90 : 50) +
    me.correct * 18 +
    me.bestStreak * 6 +
    (isMultiplayerWin ? 60 : 0);

  const prog = applyRoundRankProgression({
    currentLevel: rankContext.playerLevel,
    currentXp: rankContext.xp,
    currentMasterPoints: rankContext.masterPoints,
    grandmasterClaimed: rankContext.grandmasterClaimed,
    xpGained: xpEarned,
  });

  if (prog.newLevel > rankContext.playerLevel) {
    const newRank = getRankInfo(prog.newLevel, prog.newMasterPoints);
    reasons.push(
      `Reached Level ${prog.newLevel}${
        prog.newLevel === MAX_PLAYER_LEVEL ? ` (${newRank.displayName})` : ''
      }`
    );
  } else if (prog.masterPointsEarned > 0) {
    reasons.push(
      `+${prog.masterPointsEarned} Master Point (${prog.newMasterPoints}${
        prog.newMasterPoints < 50 ? '/50' : ''
      })`
    );
  }

  let grandmasterBonus: RewardBreakdown['grandmasterBonus'];
  if (prog.reachedGrandmaster) {
    goldEarned += GRANDMASTER_REWARDS.gold;
    gemsEarned += GRANDMASTER_REWARDS.gems;
    grandmasterBonus = { ...GRANDMASTER_REWARDS };
    reasons.push(
      `Grandmaster Milestone: +${GRANDMASTER_REWARDS.gold} Gold, +${GRANDMASTER_REWARDS.gems} Gems & +3 all Power-Ups`
    );
  }

  const newIq = currentIq + iqGained;
  const compliment = getProgressCompliment(
    username,
    accuracy,
    iqGained,
    newIq,
    result.levelTitle
  );

  return {
    goldEarned,
    gemsEarned,
    iqGained,
    newIq,
    xpEarned,
    oldLevel: rankContext.playerLevel,
    newLevel: prog.newLevel,
    masterPointsEarned: prog.masterPointsEarned,
    newMasterPoints: prog.newMasterPoints,
    reachedGrandmaster: prog.reachedGrandmaster,
    grandmasterBonus,
    levelUnlocked,
    compliment,
    reasons,
  };
}
