import { DailyRewardTier, QuizLevel } from '../types/quiz';

export const BASE_IQ = 95;

export const QUIZ_LEVELS: QuizLevel[] = [
  {
    level: 1,
    title: 'Warm Spark',
    subtitle: 'Festive traditions & seasonal basics',
    category: 'seasonal',
    questionCount: 5,
    iqGain: 2,
    minAccuracyToPass: 60,
    emoji: '🎄',
  },
  {
    level: 2,
    title: 'Cosmic Cadet',
    subtitle: 'Planets, physics & natural laws',
    category: 'science',
    questionCount: 5,
    iqGain: 3,
    minAccuracyToPass: 60,
    emoji: '🪐',
  },
  {
    level: 3,
    title: 'Silver Screen',
    subtitle: 'Classic cinema & musical milestones',
    category: 'popculture',
    questionCount: 6,
    iqGain: 3,
    minAccuracyToPass: 60,
    emoji: '🎬',
  },
  {
    level: 4,
    title: 'Atlas Scout',
    subtitle: 'Ancient wonders & world capitals',
    category: 'world',
    questionCount: 6,
    iqGain: 4,
    minAccuracyToPass: 60,
    emoji: '🧭',
  },
  {
    level: 5,
    title: 'Logic Circuit',
    subtitle: 'Algorithms, pixels & binary puzzles',
    category: 'tech',
    questionCount: 6,
    iqGain: 4,
    minAccuracyToPass: 60,
    emoji: '🎮',
  },
  {
    level: 6,
    title: 'Winter Sage',
    subtitle: 'Solstices, folklore & global feasts',
    category: 'seasonal',
    questionCount: 8,
    iqGain: 4,
    minAccuracyToPass: 60,
    emoji: '❄️',
  },
  {
    level: 7,
    title: 'Quantum Leap',
    subtitle: 'Deep space & molecular breakthroughs',
    category: 'science',
    questionCount: 8,
    iqGain: 5,
    minAccuracyToPass: 65,
    emoji: '🔬',
  },
  {
    level: 8,
    title: 'Renaissance Mind',
    subtitle: 'Civilizations, rivers & trade routes',
    category: 'world',
    questionCount: 8,
    iqGain: 5,
    minAccuracyToPass: 65,
    emoji: '🏛️',
  },
  {
    level: 9,
    title: 'Cyber Architect',
    subtitle: 'Computing history & rapid tech trivia',
    category: 'tech',
    questionCount: 10,
    iqGain: 5,
    minAccuracyToPass: 70,
    emoji: '⚡',
  },
  {
    level: 10,
    title: 'Grand Polymath',
    subtitle: 'Master mix across every discipline',
    category: 'mix',
    questionCount: 10,
    iqGain: 6,
    minAccuracyToPass: 70,
    emoji: '👑',
  },
];

export const DAILY_REWARD_TIERS: DailyRewardTier[] = [
  { day: 1, label: '+50 Gold', gold: 50 },
  { day: 2, label: '+75 Gold', gold: 75 },
  { day: 3, label: '+1 Gem', gems: 1 },
  { day: 4, label: '+120 Gold', gold: 120 },
  {
    day: 5,
    label: '+100 Gold & +10s',
    gold: 100,
    powerUpId: 'add_time',
    powerUpQty: 1,
  },
  { day: 6, label: '+2 Gems', gems: 2 },
  { day: 7, label: '+250 Gold & +3 Gems', gold: 250, gems: 3 },
];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function getTimeGreeting(date = new Date()): {
  greeting: string;
  emoji: string;
} {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return { greeting: 'Good morning', emoji: '☀️' };
  }
  if (hour >= 12 && hour < 17) {
    return { greeting: 'Good afternoon', emoji: '🌤️' };
  }
  if (hour >= 17 && hour < 21) {
    return { greeting: 'Good evening', emoji: '🌆' };
  }
  return { greeting: 'Good night', emoji: '🌙' };
}

export function getIqRankTitle(iq: number): string {
  if (iq >= 135) return 'Grand Polymath';
  if (iq >= 122) return 'Master Strategist';
  if (iq >= 112) return 'Sharp Scholar';
  if (iq >= 103) return 'Rising Thinker';
  return 'Curious Explorer';
}

export function getProgressCompliment(
  username: string,
  accuracy: number,
  iqGained: number,
  newIq: number,
  levelTitle?: string
): string {
  if (accuracy === 100) {
    return `Flawless precision, ${username}! Every answer was spot on${
      levelTitle ? ` in ${levelTitle}` : ''
    } — your IQ surged to ${newIq}!`;
  }
  if (accuracy >= 80 && iqGained > 0) {
    return `Sharp thinking, ${username}! You breezed through ${
      levelTitle ?? 'that round'
    } and climbed to IQ ${newIq}.`;
  }
  if (iqGained > 0) {
    return `Great momentum, ${username}! Advancing through ${
      levelTitle ?? 'this challenge'
    } pushed your IQ up to ${newIq}.`;
  }
  if (accuracy >= 60) {
    return `Steady progress, ${username}! Keep sharpening your recall — your IQ stands strong at ${newIq}.`;
  }
  return `Nice effort, ${username}! Every question trains your memory — jump back in and claim your next IQ boost.`;
}
