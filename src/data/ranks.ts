import type { RankGroup, RankTierInfo } from '../types/quiz';

export const MAX_PLAYER_LEVEL = 100;
export const GRANDMASTER_POINT_THRESHOLD = 50;

export const GRANDMASTER_REWARDS = {
  gold: 2500,
  gems: 25,
  powerUpsEach: 3,
} as const;

export const RANK_TIERS: RankTierInfo[] = [
  {
    id: 'bronze_1',
    name: 'Bronze I',
    group: 'Bronze',
    minLevel: 1,
    maxLevel: 3,
    badgeEmoji: '🥉',
    gradient: 'linear-gradient(135deg, rgba(180, 83, 9, 0.45), rgba(120, 53, 15, 0.35))',
    textColor: 'text-amber-300',
    borderColor: 'border-amber-600/50',
  },
  {
    id: 'bronze_2',
    name: 'Bronze II',
    group: 'Bronze',
    minLevel: 4,
    maxLevel: 6,
    badgeEmoji: '🥉',
    gradient: 'linear-gradient(135deg, rgba(180, 83, 9, 0.5), rgba(120, 53, 15, 0.4))',
    textColor: 'text-amber-300',
    borderColor: 'border-amber-600/50',
  },
  {
    id: 'bronze_3',
    name: 'Bronze III',
    group: 'Bronze',
    minLevel: 7,
    maxLevel: 9,
    badgeEmoji: '🥉',
    gradient: 'linear-gradient(135deg, rgba(194, 65, 12, 0.52), rgba(124, 45, 18, 0.4))',
    textColor: 'text-amber-200',
    borderColor: 'border-amber-500/55',
  },
  {
    id: 'silver_1',
    name: 'Silver I',
    group: 'Silver',
    minLevel: 10,
    maxLevel: 13,
    badgeEmoji: '🥈',
    gradient: 'linear-gradient(135deg, rgba(148, 163, 184, 0.42), rgba(71, 85, 105, 0.38))',
    textColor: 'text-slate-200',
    borderColor: 'border-slate-300/45',
  },
  {
    id: 'silver_2',
    name: 'Silver II',
    group: 'Silver',
    minLevel: 14,
    maxLevel: 17,
    badgeEmoji: '🥈',
    gradient: 'linear-gradient(135deg, rgba(148, 163, 184, 0.48), rgba(71, 85, 105, 0.42))',
    textColor: 'text-slate-100',
    borderColor: 'border-slate-300/50',
  },
  {
    id: 'silver_3',
    name: 'Silver III',
    group: 'Silver',
    minLevel: 18,
    maxLevel: 21,
    badgeEmoji: '🥈',
    gradient: 'linear-gradient(135deg, rgba(203, 213, 225, 0.45), rgba(100, 116, 139, 0.42))',
    textColor: 'text-white',
    borderColor: 'border-slate-200/55',
  },
  {
    id: 'gold_1',
    name: 'Gold I',
    group: 'Gold',
    minLevel: 22,
    maxLevel: 26,
    badgeEmoji: '🥇',
    gradient: 'linear-gradient(135deg, rgba(234, 179, 8, 0.42), rgba(161, 98, 7, 0.38))',
    textColor: 'text-yellow-300',
    borderColor: 'border-yellow-400/50',
  },
  {
    id: 'gold_2',
    name: 'Gold II',
    group: 'Gold',
    minLevel: 27,
    maxLevel: 31,
    badgeEmoji: '🥇',
    gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.45), rgba(180, 83, 9, 0.4))',
    textColor: 'text-yellow-200',
    borderColor: 'border-yellow-400/55',
  },
  {
    id: 'gold_3',
    name: 'Gold III',
    group: 'Gold',
    minLevel: 32,
    maxLevel: 36,
    badgeEmoji: '🥇',
    gradient: 'linear-gradient(135deg, rgba(251, 191, 36, 0.48), rgba(180, 83, 9, 0.42))',
    textColor: 'text-yellow-200',
    borderColor: 'border-yellow-300/60',
  },
  {
    id: 'gold_4',
    name: 'Gold IV',
    group: 'Gold',
    minLevel: 37,
    maxLevel: 41,
    badgeEmoji: '🏅',
    gradient: 'linear-gradient(135deg, rgba(251, 191, 36, 0.55), rgba(217, 119, 6, 0.45))',
    textColor: 'text-amber-100',
    borderColor: 'border-amber-300/65',
  },
  {
    id: 'platinum_1',
    name: 'Platinum I',
    group: 'Platinum',
    minLevel: 42,
    maxLevel: 46,
    badgeEmoji: '💠',
    gradient: 'linear-gradient(135deg, rgba(45, 212, 191, 0.42), rgba(13, 148, 136, 0.38))',
    textColor: 'text-teal-200',
    borderColor: 'border-teal-300/50',
  },
  {
    id: 'platinum_2',
    name: 'Platinum II',
    group: 'Platinum',
    minLevel: 47,
    maxLevel: 51,
    badgeEmoji: '💠',
    gradient: 'linear-gradient(135deg, rgba(20, 184, 166, 0.46), rgba(15, 118, 110, 0.42))',
    textColor: 'text-teal-200',
    borderColor: 'border-teal-300/55',
  },
  {
    id: 'platinum_3',
    name: 'Platinum III',
    group: 'Platinum',
    minLevel: 52,
    maxLevel: 56,
    badgeEmoji: '💠',
    gradient: 'linear-gradient(135deg, rgba(34, 211, 238, 0.45), rgba(14, 116, 144, 0.42))',
    textColor: 'text-cyan-200',
    borderColor: 'border-cyan-300/55',
  },
  {
    id: 'platinum_4',
    name: 'Platinum IV',
    group: 'Platinum',
    minLevel: 57,
    maxLevel: 61,
    badgeEmoji: '💠',
    gradient: 'linear-gradient(135deg, rgba(56, 189, 248, 0.48), rgba(15, 118, 110, 0.44))',
    textColor: 'text-cyan-100',
    borderColor: 'border-cyan-200/60',
  },
  {
    id: 'diamond_1',
    name: 'Diamond I',
    group: 'Diamond',
    minLevel: 62,
    maxLevel: 66,
    badgeEmoji: '💎',
    gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.48), rgba(29, 78, 216, 0.42))',
    textColor: 'text-sky-200',
    borderColor: 'border-sky-300/55',
  },
  {
    id: 'diamond_2',
    name: 'Diamond II',
    group: 'Diamond',
    minLevel: 67,
    maxLevel: 71,
    badgeEmoji: '💎',
    gradient: 'linear-gradient(135deg, rgba(96, 165, 250, 0.5), rgba(37, 99, 235, 0.45))',
    textColor: 'text-sky-100',
    borderColor: 'border-sky-300/60',
  },
  {
    id: 'diamond_3',
    name: 'Diamond III',
    group: 'Diamond',
    minLevel: 72,
    maxLevel: 76,
    badgeEmoji: '💎',
    gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.52), rgba(37, 99, 235, 0.45))',
    textColor: 'text-indigo-200',
    borderColor: 'border-indigo-300/60',
  },
  {
    id: 'diamond_4',
    name: 'Diamond IV',
    group: 'Diamond',
    minLevel: 77,
    maxLevel: 81,
    badgeEmoji: '💎',
    gradient: 'linear-gradient(135deg, rgba(129, 140, 248, 0.56), rgba(59, 130, 246, 0.48))',
    textColor: 'text-indigo-100',
    borderColor: 'border-indigo-200/65',
  },
  {
    id: 'legendary_1',
    name: 'Legendary I',
    group: 'Legendary',
    minLevel: 82,
    maxLevel: 85,
    badgeEmoji: '🔥',
    gradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.5), rgba(126, 34, 206, 0.45))',
    textColor: 'text-purple-200',
    borderColor: 'border-purple-300/55',
  },
  {
    id: 'legendary_2',
    name: 'Legendary II',
    group: 'Legendary',
    minLevel: 86,
    maxLevel: 89,
    badgeEmoji: '🔥',
    gradient: 'linear-gradient(135deg, rgba(192, 38, 211, 0.5), rgba(126, 34, 206, 0.45))',
    textColor: 'text-fuchsia-200',
    borderColor: 'border-fuchsia-300/55',
  },
  {
    id: 'legendary_3',
    name: 'Legendary III',
    group: 'Legendary',
    minLevel: 90,
    maxLevel: 93,
    badgeEmoji: '⚡',
    gradient: 'linear-gradient(135deg, rgba(217, 70, 239, 0.52), rgba(147, 51, 234, 0.46))',
    textColor: 'text-fuchsia-100',
    borderColor: 'border-fuchsia-300/60',
  },
  {
    id: 'legendary_4',
    name: 'Legendary IV',
    group: 'Legendary',
    minLevel: 94,
    maxLevel: 96,
    badgeEmoji: '⚡',
    gradient: 'linear-gradient(135deg, rgba(236, 72, 153, 0.54), rgba(168, 85, 247, 0.48))',
    textColor: 'text-pink-100',
    borderColor: 'border-pink-300/65',
  },
  {
    id: 'legendary_5',
    name: 'Legendary V',
    group: 'Legendary',
    minLevel: 97,
    maxLevel: 99,
    badgeEmoji: '🌟',
    gradient: 'linear-gradient(135deg, rgba(244, 63, 94, 0.56), rgba(168, 85, 247, 0.5))',
    textColor: 'text-rose-100',
    borderColor: 'border-rose-300/65',
  },
  {
    id: 'master',
    name: 'Master',
    group: 'Master',
    minLevel: 100,
    maxLevel: 100,
    minMasterPoints: 0,
    maxMasterPoints: 49,
    badgeEmoji: '⚔️',
    gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.52), rgba(5, 150, 105, 0.48))',
    textColor: 'text-emerald-200',
    borderColor: 'border-emerald-300/65',
  },
  {
    id: 'grandmaster',
    name: 'Grandmaster',
    group: 'Grandmaster',
    minLevel: 100,
    maxLevel: 100,
    minMasterPoints: 50,
    badgeEmoji: '👑',
    gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.65), rgba(220, 38, 38, 0.55))',
    textColor: 'text-amber-100',
    borderColor: 'border-amber-300/80',
  },
];

export function getXpForNextLevel(level: number): number {
  if (level >= MAX_PLAYER_LEVEL) return 0;
  return 60 + level * 2;
}

export function getRankInfo(
  playerLevel: number,
  masterPoints: number
): RankTierInfo & { displayName: string } {
  const clampedLevel = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(playerLevel)));
  const points = Math.max(0, Math.floor(masterPoints));

  if (clampedLevel >= MAX_PLAYER_LEVEL) {
    if (points >= GRANDMASTER_POINT_THRESHOLD) {
      const gm = RANK_TIERS[RANK_TIERS.length - 1];
      return {
        ...gm,
        displayName: `Grandmaster · ${points} pts`,
      };
    }
    const master = RANK_TIERS[RANK_TIERS.length - 2];
    const shownPts = Math.max(1, points);
    return {
      ...master,
      displayName: points > 0 ? `Master ${shownPts}/50` : 'Master 1/50',
    };
  }

  const tier =
    RANK_TIERS.find(
      (t) =>
        t.minMasterPoints === undefined &&
        clampedLevel >= t.minLevel &&
        clampedLevel <= t.maxLevel
    ) ?? RANK_TIERS[0];

  return {
    ...tier,
    displayName: tier.name,
  };
}

export function applyRoundRankProgression(params: {
  currentLevel: number;
  currentXp: number;
  currentMasterPoints: number;
  grandmasterClaimed: boolean;
  xpGained: number;
}): {
  newLevel: number;
  newXp: number;
  newMasterPoints: number;
  masterPointsEarned: number;
  reachedGrandmaster: boolean;
} {
  let level = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(params.currentLevel)));
  let xp = Math.max(0, Math.floor(params.currentXp));
  let masterPoints = Math.max(0, Math.floor(params.currentMasterPoints));
  let masterPointsEarned = 0;

  if (level < MAX_PLAYER_LEVEL) {
    xp += Math.max(0, Math.floor(params.xpGained));
    while (level < MAX_PLAYER_LEVEL) {
      const needed = getXpForNextLevel(level);
      if (xp >= needed) {
        xp -= needed;
        level += 1;
      } else {
        break;
      }
    }
    if (level >= MAX_PLAYER_LEVEL) {
      level = MAX_PLAYER_LEVEL;
      xp = 0;
      masterPoints = Math.max(1, masterPoints);
      masterPointsEarned = 1;
    }
  } else {
    // At Level 100 (Master 1-50 or Grandmaster 50-unlimited): +1 point every round
    masterPointsEarned = 1;
    masterPoints += 1;
  }

  const reachedGrandmaster =
    !params.grandmasterClaimed &&
    level >= MAX_PLAYER_LEVEL &&
    masterPoints >= GRANDMASTER_POINT_THRESHOLD;

  return {
    newLevel: level,
    newXp: xp,
    newMasterPoints: masterPoints,
    masterPointsEarned,
    reachedGrandmaster,
  };
}

export function getRankGroupAccent(group: RankGroup): string {
  switch (group) {
    case 'Grandmaster':
      return 'text-amber-300';
    case 'Master':
      return 'text-emerald-300';
    case 'Legendary':
      return 'text-fuchsia-300';
    case 'Diamond':
      return 'text-sky-300';
    case 'Platinum':
      return 'text-teal-300';
    case 'Gold':
      return 'text-yellow-300';
    case 'Silver':
      return 'text-slate-200';
    default:
      return 'text-amber-400';
  }
}
