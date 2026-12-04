import { BASE_IQ } from '../data/levels';
import { STARTER_INVENTORY, STARTER_WALLET } from '../data/shop';
import { LeaderboardEntry, SeasonId, UserProfile } from '../types/quiz';

const USERS_KEY = 'quizpulse_users_v1';
const ACTIVE_USER_ID_KEY = 'quizpulse_active_user_v1';
const LEADERBOARD_KEY = 'quizpulse_leaderboard_v1';
const SEASON_KEY = 'quizpulse_season_v1';
const MUTE_KEY = 'quizpulse_muted_v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function normalizeUser(user: UserProfile): UserProfile {
  return {
    ...user,
    region: user.region || 'Global',
    iq: typeof user.iq === 'number' ? user.iq : BASE_IQ,
    playerLevel:
      typeof user.playerLevel === 'number'
        ? Math.min(100, Math.max(1, Math.floor(user.playerLevel)))
        : 1,
    xp: typeof user.xp === 'number' ? Math.max(0, Math.floor(user.xp)) : 0,
    masterPoints:
      typeof user.masterPoints === 'number'
        ? Math.max(0, Math.floor(user.masterPoints))
        : 0,
    grandmasterClaimed: Boolean(user.grandmasterClaimed),
    unlockedLevel:
      typeof user.unlockedLevel === 'number' ? Math.max(1, user.unlockedLevel) : 1,
    completedLevels: Array.isArray(user.completedLevels) ? user.completedLevels : [],
    dailyStreak: user.dailyStreak
      ? {
          currentStreak: user.dailyStreak.currentStreak ?? 0,
          lastClaimDate: user.dailyStreak.lastClaimDate ?? null,
          totalDaysClaimed: user.dailyStreak.totalDaysClaimed ?? 0,
        }
      : {
          currentStreak: 0,
          lastClaimDate: null,
          totalDaysClaimed: 0,
        },
    ownedBackgrounds: Array.isArray(user.ownedBackgrounds)
      ? user.ownedBackgrounds
      : ['default'],
    equippedBackground: user.equippedBackground ?? 'default',
    wallet: user.wallet
      ? {
          gold: user.wallet.gold ?? STARTER_WALLET.gold,
          gems: user.wallet.gems ?? STARTER_WALLET.gems,
        }
      : { ...STARTER_WALLET },
    inventory: user.inventory
      ? {
          add_time: user.inventory.add_time ?? 0,
          freeze_time: user.inventory.freeze_time ?? 0,
          fifty_fifty: user.inventory.fifty_fifty ?? 0,
          double_points: user.inventory.double_points ?? 0,
        }
      : { ...STARTER_INVENTORY },
    mpStats: user.mpStats
      ? {
          wins: user.mpStats.wins ?? 0,
          played: user.mpStats.played ?? 0,
        }
      : { wins: 0, played: 0 },
  };
}

export function loadUsers(): UserProfile[] {
  return safeParse<UserProfile[]>(localStorage.getItem(USERS_KEY), []).map(
    normalizeUser
  );
}

export function saveUsers(users: UserProfile[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function loadActiveUser(): UserProfile | null {
  const activeId = localStorage.getItem(ACTIVE_USER_ID_KEY);
  if (!activeId) return null;
  const users = loadUsers();
  const found = users.find((u) => u.id === activeId);
  return found ? normalizeUser(found) : null;
}

export function setActiveUserId(id: string | null): void {
  if (!id) {
    localStorage.removeItem(ACTIVE_USER_ID_KEY);
  } else {
    localStorage.setItem(ACTIVE_USER_ID_KEY, id);
  }
}

export function upsertUser(profile: UserProfile): UserProfile[] {
  const normalized = normalizeUser(profile);
  const users = loadUsers();
  const idx = users.findIndex((u) => u.id === normalized.id);
  const next =
    idx >= 0
      ? users.map((u, i) => (i === idx ? normalized : u))
      : [...users, normalized];
  saveUsers(next);
  return next;
}

export function loadLeaderboard(): LeaderboardEntry[] {
  return safeParse<LeaderboardEntry[]>(localStorage.getItem(LEADERBOARD_KEY), []);
}

export function addLeaderboardEntries(
  entries: LeaderboardEntry[]
): LeaderboardEntry[] {
  const existing = loadLeaderboard();
  const merged = [...entries, ...existing]
    .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy)
    .slice(0, 40);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(merged));
  return merged;
}

export function clearLeaderboard(): void {
  localStorage.removeItem(LEADERBOARD_KEY);
}

export function loadSeason(): SeasonId {
  const saved = localStorage.getItem(SEASON_KEY) as SeasonId | null;
  const valid: SeasonId[] = [
    'christmas',
    'newyear',
    'valentine',
    'spring',
    'summer',
    'halloween',
    'autumn',
  ];
  return saved && valid.includes(saved) ? saved : 'christmas';
}

export function saveSeason(season: SeasonId): void {
  localStorage.setItem(SEASON_KEY, season);
}

export function loadMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === 'true';
}

export function saveMuted(muted: boolean): void {
  localStorage.setItem(MUTE_KEY, String(muted));
}
