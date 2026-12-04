import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { BASE_IQ } from '../data/levels';
import { getRankInfo } from '../data/ranks';
import { STARTER_INVENTORY, STARTER_WALLET } from '../data/shop';
import type { QuizBackgroundId, UserProfile } from '../types/quiz';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const VALID_BACKGROUNDS: QuizBackgroundId[] = [
  'default',
  'aurora',
  'observatory',
  'royal',
  'glacier',
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export class GoogleAuthCancelledError extends Error {
  constructor() {
    super('Google sign-in popup was closed before completing.');
    this.name = 'GoogleAuthCancelledError';
  }
}

function mapAuthError(error: unknown): Error {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request'
  ) {
    return new GoogleAuthCancelledError();
  }
  if (code === 'auth/popup-blocked') {
    return new Error(
      'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
    );
  }
  if (code === 'auth/network-request-failed') {
    return new Error(
      'Network error while connecting to Google. Check your connection and retry.'
    );
  }
  if (code === 'auth/unauthorized-domain') {
    return new Error(
      'This domain is not authorized for Google Sign-In in the Firebase project.'
    );
  }
  if (error instanceof Error) {
    return error;
  }
  return new Error('Unable to sign in with Google right now.');
}

export async function signInWithGooglePopup(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  } catch (error) {
    throw mapAuthError(error);
  }
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

export function subscribeToGoogleAuth(
  callback: (user: User | null) => void
): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

function clampInt(value: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  return Math.min(max, Math.max(min, rounded));
}

function sanitizeOwnedBackgrounds(list: QuizBackgroundId[]): QuizBackgroundId[] {
  const filtered = list.filter((bg) => VALID_BACKGROUNDS.includes(bg));
  if (!filtered.includes('default')) {
    filtered.unshift('default');
  }
  return Array.from(new Set(filtered)).slice(0, 10);
}

function sanitizeCompletedLevels(levels: number[]): number[] {
  const valid = levels
    .map((n) => clampInt(n, 1, 10))
    .filter((n) => n >= 1 && n <= 10);
  return Array.from(new Set(valid)).slice(0, 10);
}

function buildRemotePayload(uid: string, profile: UserProfile) {
  const owned = sanitizeOwnedBackgrounds(profile.ownedBackgrounds);
  const equipped = owned.includes(profile.equippedBackground)
    ? profile.equippedBackground
    : 'default';

  return {
    uid: uid.slice(0, 128),
    username: (profile.username.trim() || 'Quiz Player').slice(0, 40),
    avatar: (profile.avatar || '🧠').slice(0, 16),
    region: (profile.region?.trim() || 'Global').slice(0, 32),
    iq: clampInt(profile.iq, 50, 300),
    playerLevel: clampInt(profile.playerLevel ?? 1, 1, 100),
    xp: clampInt(profile.xp ?? 0, 0, 100000),
    masterPoints: clampInt(profile.masterPoints ?? 0, 0, 1000000),
    grandmasterClaimed: Boolean(profile.grandmasterClaimed),
    unlockedLevel: clampInt(profile.unlockedLevel, 1, 10),
    completedLevels: sanitizeCompletedLevels(profile.completedLevels),
    gold: clampInt(profile.wallet.gold, 0, 10000000),
    gems: clampInt(profile.wallet.gems, 0, 1000000),
    dailyStreakCurrent: clampInt(profile.dailyStreak.currentStreak, 0, 36500),
    dailyStreakLastClaim: (profile.dailyStreak.lastClaimDate ?? '').slice(0, 16),
    dailyStreakTotalDays: clampInt(profile.dailyStreak.totalDaysClaimed, 0, 36500),
    ownedBackgrounds: owned,
    equippedBackground: equipped,
    invAddTime: clampInt(profile.inventory.add_time ?? 0, 0, 9999),
    invFreezeTime: clampInt(profile.inventory.freeze_time ?? 0, 0, 9999),
    invFiftyFifty: clampInt(profile.inventory.fifty_fifty ?? 0, 0, 9999),
    invDoublePoints: clampInt(profile.inventory.double_points ?? 0, 0, 9999),
    mpWins: clampInt(profile.mpStats?.wins ?? 0, 0, 10000000),
    mpPlayed: clampInt(profile.mpStats?.played ?? 0, 0, 10000000),
    gamesPlayed: clampInt(profile.stats.gamesPlayed, 0, 10000000),
    bestScore: clampInt(profile.stats.bestScore, 0, 100000000),
    totalScore: clampInt(profile.stats.totalScore, 0, 1000000000),
    totalCorrect: clampInt(profile.stats.totalCorrect, 0, 100000000),
    totalAnswered: clampInt(profile.stats.totalAnswered, 0, 100000000),
    bestStreak: clampInt(profile.stats.bestStreak, 0, 100000),
  };
}

function buildPublicProfilePayload(uid: string, profile: UserProfile) {
  const playerLevel = clampInt(profile.playerLevel ?? 1, 1, 100);
  const masterPoints = clampInt(profile.masterPoints ?? 0, 0, 1000000);
  const rank = getRankInfo(playerLevel, masterPoints);
  const owned = sanitizeOwnedBackgrounds(profile.ownedBackgrounds);
  const equipped = owned.includes(profile.equippedBackground)
    ? profile.equippedBackground
    : 'default';

  return {
    uid: uid.slice(0, 128),
    username: (profile.username.trim() || 'Quiz Player').slice(0, 40),
    avatar: (profile.avatar || '🧠').slice(0, 16),
    region: (profile.region?.trim() || 'Global').slice(0, 32),
    isPublic: true,
    playerLevel,
    xp: clampInt(profile.xp ?? 0, 0, 100000),
    masterPoints,
    rankLabel: rank.displayName.slice(0, 40),
    rankGroup: rank.group,
    iq: clampInt(profile.iq, 50, 300),
    equippedBackground: equipped,
    completedLevelsCount: sanitizeCompletedLevels(profile.completedLevels).length,
    gamesPlayed: clampInt(profile.stats.gamesPlayed, 0, 10000000),
    mpWins: clampInt(profile.mpStats?.wins ?? 0, 0, 10000000),
    mpPlayed: clampInt(profile.mpStats?.played ?? 0, 0, 10000000),
    bestScore: clampInt(profile.stats.bestScore, 0, 100000000),
    totalCorrect: clampInt(profile.stats.totalCorrect, 0, 100000000),
    totalAnswered: clampInt(profile.stats.totalAnswered, 0, 100000000),
    bestStreak: clampInt(profile.stats.bestStreak, 0, 100000),
  };
}

export function createGoogleProfileDefaults(
  fbUser: User,
  fallbackAvatar: string
): UserProfile {
  const displayName =
    fbUser.displayName?.trim() ||
    fbUser.email?.split('@')[0] ||
    'Google Player';

  return {
    id: `google_${fbUser.uid}`,
    username: displayName.slice(0, 20),
    avatar: fallbackAvatar,
    region: 'Global',
    isGuest: false,
    authProvider: 'google',
    googleUid: fbUser.uid,
    email: fbUser.email ?? undefined,
    photoUrl: fbUser.photoURL ?? undefined,
    createdAt: new Date().toISOString(),
    iq: BASE_IQ,
    playerLevel: 1,
    xp: 0,
    masterPoints: 0,
    grandmasterClaimed: false,
    unlockedLevel: 1,
    completedLevels: [],
    dailyStreak: {
      currentStreak: 0,
      lastClaimDate: null,
      totalDaysClaimed: 0,
    },
    ownedBackgrounds: ['default'],
    equippedBackground: 'default',
    wallet: { ...STARTER_WALLET },
    inventory: { ...STARTER_INVENTORY },
    mpStats: {
      wins: 0,
      played: 0,
    },
    stats: {
      gamesPlayed: 0,
      bestScore: 0,
      totalScore: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      bestStreak: 0,
    },
  };
}

export async function loadRemoteUserProfile(
  fbUser: User,
  fallbackAvatar: string
): Promise<UserProfile | null> {
  const path = `users/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    const defaults = createGoogleProfileDefaults(fbUser, fallbackAvatar);

    return {
      ...defaults,
      username:
        typeof data.username === 'string' && data.username.trim()
          ? data.username.slice(0, 20)
          : defaults.username,
      avatar:
        typeof data.avatar === 'string' && data.avatar
          ? data.avatar
          : defaults.avatar,
      region:
        typeof data.region === 'string' && data.region.trim()
          ? data.region.slice(0, 32)
          : 'Global',
      iq: typeof data.iq === 'number' ? data.iq : defaults.iq,
      playerLevel:
        typeof data.playerLevel === 'number'
          ? clampInt(data.playerLevel, 1, 100)
          : 1,
      xp: typeof data.xp === 'number' ? clampInt(data.xp, 0, 100000) : 0,
      masterPoints:
        typeof data.masterPoints === 'number'
          ? clampInt(data.masterPoints, 0, 1000000)
          : 0,
      grandmasterClaimed: Boolean(data.grandmasterClaimed),
      unlockedLevel:
        typeof data.unlockedLevel === 'number'
          ? Math.max(1, data.unlockedLevel)
          : defaults.unlockedLevel,
      completedLevels: Array.isArray(data.completedLevels)
        ? (data.completedLevels as number[])
        : [],
      wallet: {
        gold:
          typeof data.gold === 'number' ? data.gold : defaults.wallet.gold,
        gems:
          typeof data.gems === 'number' ? data.gems : defaults.wallet.gems,
      },
      dailyStreak: {
        currentStreak:
          typeof data.dailyStreakCurrent === 'number'
            ? data.dailyStreakCurrent
            : 0,
        lastClaimDate:
          typeof data.dailyStreakLastClaim === 'string' &&
          data.dailyStreakLastClaim.length > 0
            ? data.dailyStreakLastClaim
            : null,
        totalDaysClaimed:
          typeof data.dailyStreakTotalDays === 'number'
            ? data.dailyStreakTotalDays
            : 0,
      },
      ownedBackgrounds: Array.isArray(data.ownedBackgrounds)
        ? sanitizeOwnedBackgrounds(data.ownedBackgrounds as QuizBackgroundId[])
        : ['default'],
      equippedBackground:
        typeof data.equippedBackground === 'string' &&
        VALID_BACKGROUNDS.includes(data.equippedBackground as QuizBackgroundId)
          ? (data.equippedBackground as QuizBackgroundId)
          : 'default',
      inventory: {
        add_time: typeof data.invAddTime === 'number' ? data.invAddTime : 0,
        freeze_time:
          typeof data.invFreezeTime === 'number' ? data.invFreezeTime : 0,
        fifty_fifty:
          typeof data.invFiftyFifty === 'number' ? data.invFiftyFifty : 0,
        double_points:
          typeof data.invDoublePoints === 'number' ? data.invDoublePoints : 0,
      },
      mpStats: {
        wins: typeof data.mpWins === 'number' ? data.mpWins : 0,
        played: typeof data.mpPlayed === 'number' ? data.mpPlayed : 0,
      },
      stats: {
        gamesPlayed:
          typeof data.gamesPlayed === 'number' ? data.gamesPlayed : 0,
        bestScore: typeof data.bestScore === 'number' ? data.bestScore : 0,
        totalScore: typeof data.totalScore === 'number' ? data.totalScore : 0,
        totalCorrect:
          typeof data.totalCorrect === 'number' ? data.totalCorrect : 0,
        totalAnswered:
          typeof data.totalAnswered === 'number' ? data.totalAnswered : 0,
        bestStreak: typeof data.bestStreak === 'number' ? data.bestStreak : 0,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveRemoteUserProfile(
  uid: string,
  profile: UserProfile
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const payload = buildRemotePayload(uid, profile);

  try {
    await runTransaction(db, async (tx) => {
      const existingSnap = await tx.get(userRef);
      if (!existingSnap.exists()) {
        tx.set(userRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const { uid: _ignoredUid, ...mutableFields } = payload;
        tx.update(userRef, {
          ...mutableFields,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const publicPath = `public_profiles/${uid}`;
  const publicRef = doc(db, 'public_profiles', uid);
  const publicPayload = buildPublicProfilePayload(uid, profile);

  try {
    await runTransaction(db, async (tx) => {
      const existingPub = await tx.get(publicRef);
      if (!existingPub.exists()) {
        tx.set(publicRef, {
          ...publicPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const { uid: _ignoredUid, ...mutablePub } = publicPayload;
        tx.update(publicRef, {
          ...mutablePub,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }
}
