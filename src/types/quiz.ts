export type SeasonId =
  | 'christmas'
  | 'newyear'
  | 'valentine'
  | 'spring'
  | 'summer'
  | 'halloween'
  | 'autumn';

export interface SeasonConfig {
  id: SeasonId;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  bannerGradient: string;
  particleColor: string;
  secondaryParticleColor: string;
  particleKind: 'snow' | 'spark' | 'heart' | 'petal' | 'bubble' | 'ember' | 'leaf';
  celebrationEmojis: string[];
}

export type CategoryId =
  | 'seasonal'
  | 'science'
  | 'popculture'
  | 'world'
  | 'tech'
  | 'mix';

export interface Category {
  id: CategoryId;
  name: string;
  subtitle: string;
  emoji: string;
  accentHex: string;
}

export interface Question {
  id: string;
  category: Exclude<CategoryId, 'mix'>;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  fact: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export type PowerUpId =
  | 'add_time'
  | 'freeze_time'
  | 'fifty_fifty'
  | 'double_points';

export interface PowerUpConfig {
  id: PowerUpId;
  name: string;
  shortLabel: string;
  description: string;
  goldCost: number;
  gemCost: number;
  badgeEmoji: string;
}

export type PowerUpInventory = Record<PowerUpId, number>;

export type QuizBackgroundId =
  | 'default'
  | 'aurora'
  | 'observatory'
  | 'royal'
  | 'glacier';

export interface QuizBackgroundConfig {
  id: QuizBackgroundId;
  name: string;
  description: string;
  gemCost: number;
  previewGradient: string;
  patternCss: string;
}

export interface GemPack {
  id: string;
  name: string;
  gems: number;
  priceUsd: string;
  tag?: string;
}

export interface DailyStreakState {
  currentStreak: number;
  lastClaimDate: string | null; // YYYY-MM-DD in local time
  totalDaysClaimed: number;
}

export interface DailyRewardTier {
  day: number;
  label: string;
  gold?: number;
  gems?: number;
  powerUpId?: PowerUpId;
  powerUpQty?: number;
}

export interface QuizLevel {
  level: number;
  title: string;
  subtitle: string;
  category: CategoryId;
  questionCount: number;
  iqGain: number;
  minAccuracyToPass: number;
  emoji: string;
}

export interface Wallet {
  gold: number;
  gems: number;
}

export type RankGroup =
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond'
  | 'Legendary'
  | 'Master'
  | 'Grandmaster';

export interface RankTierInfo {
  id: string;
  name: string;
  group: RankGroup;
  minLevel: number;
  maxLevel: number;
  minMasterPoints?: number;
  maxMasterPoints?: number;
  badgeEmoji: string;
  gradient: string;
  textColor: string;
  borderColor: string;
}

export interface RewardBreakdown {
  goldEarned: number;
  gemsEarned: number;
  iqGained: number;
  newIq: number;
  xpEarned: number;
  oldLevel: number;
  newLevel: number;
  masterPointsEarned: number;
  newMasterPoints: number;
  reachedGrandmaster: boolean;
  grandmasterBonus?: {
    gold: number;
    gems: number;
    powerUpsEach: number;
  };
  levelUnlocked?: number;
  compliment: string;
  reasons: string[];
}

export interface UserProfile {
  id: string;
  username: string;
  avatar: string;
  region?: string;
  isGuest?: boolean;
  authProvider?: 'local' | 'guest' | 'google';
  googleUid?: string;
  email?: string;
  photoUrl?: string;
  createdAt: string;
  iq: number;
  playerLevel: number; // 1 to 100
  xp: number;
  masterPoints: number; // 0 to unlimited (1-50 Master, 50+ Grandmaster)
  grandmasterClaimed: boolean;
  unlockedLevel: number;
  completedLevels: number[];
  dailyStreak: DailyStreakState;
  ownedBackgrounds: QuizBackgroundId[];
  equippedBackground: QuizBackgroundId;
  wallet: Wallet;
  inventory: PowerUpInventory;
  mpStats: {
    wins: number;
    played: number;
  };
  stats: {
    gamesPlayed: number;
    bestScore: number;
    totalScore: number;
    totalCorrect: number;
    totalAnswered: number;
    bestStreak: number;
  };
}

export interface PublicPlayerProfile {
  uid: string;
  username: string;
  avatar: string;
  region: string;
  isPublic: boolean;
  playerLevel: number;
  xp: number;
  masterPoints: number;
  rankLabel: string;
  rankGroup: RankGroup;
  iq: number;
  equippedBackground: QuizBackgroundId;
  completedLevelsCount: number;
  gamesPlayed: number;
  mpWins: number;
  mpPlayed: number;
  bestScore: number;
  totalCorrect: number;
  totalAnswered: number;
  bestStreak: number;
  updatedAt?: string;
}

export type MatchStatus = 'waiting' | 'active' | 'finished';

export interface MultiplayerMatch {
  id: string;
  hostUid: string;
  hostName: string;
  status: MatchStatus;
  category: CategoryId;
  questionCount: number;
  questionIds: string[];
  participantUids: string[];
  maxPlayers: number;
  createdAtMs: number;
}

export interface MultiplayerMatchPlayer {
  uid: string;
  username: string;
  avatar: string;
  rankLabel: string;
  playerLevel: number;
  score: number;
  correct: number;
  answered: number;
  currentStreak: number;
  bestStreak: number;
  finished: boolean;
  isPublic: boolean;
}

export type NavTab = 'play' | 'arena' | 'shop' | 'ranks' | 'profile';

export type GameMode = 'solo' | 'party' | 'multiplayer';

export interface PlayerConfig {
  id: string;
  name: string;
  avatar: string;
}

export interface AnswerRecord {
  questionId: string;
  prompt: string;
  selectedIndex: number | null;
  correctIndex: number;
  options: [string, string, string, string];
  isCorrect: boolean;
  pointsEarned: number;
  goldEarned: number;
  timeRemaining: number;
  playerId: string;
  playerName: string;
  fact: string;
}

export interface PlayerScoreSummary {
  id: string;
  name: string;
  avatar: string;
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
  currentStreak: number;
}

export interface QuizSessionConfig {
  mode: GameMode;
  category: CategoryId;
  questionCount: number;
  players: PlayerConfig[];
  levelNumber?: number;
  levelTitle?: string;
  matchId?: string;
  fixedQuestionIds?: string[];
}

export interface QuizResultSummary {
  id: string;
  mode: GameMode;
  category: CategoryId;
  season: SeasonId;
  playedAt: string;
  levelNumber?: number;
  levelTitle?: string;
  matchId?: string;
  players: PlayerScoreSummary[];
  records: AnswerRecord[];
  rewards?: RewardBreakdown;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  avatar: string;
  score: number;
  accuracy: number;
  bestStreak: number;
  mode: GameMode;
  category: CategoryId;
  season: SeasonId;
  playedAt: string;
}

export interface FloatingEmoji {
  id: string;
  emoji: string;
  leftPercent: number;
  driftX: number;
  driftEnd: number;
  rot: number;
}
