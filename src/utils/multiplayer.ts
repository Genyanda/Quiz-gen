import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { selectQuestionsForRound } from '../data/questions';
import { getRankInfo } from '../data/ranks';
import type {
  CategoryId,
  MultiplayerMatch,
  MultiplayerMatchPlayer,
  PublicPlayerProfile,
  QuizBackgroundId,
  RankGroup,
  UserProfile,
} from '../types/quiz';
import { auth, db, handleFirestoreError, OperationType } from './googleAuth';

function toMillis(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'toMillis' in ts) {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function parseMatchDoc(id: string, data: Record<string, unknown>): MultiplayerMatch {
  return {
    id,
    hostUid: String(data.hostUid ?? ''),
    hostName: String(data.hostName ?? 'Host'),
    status: (data.status as MultiplayerMatch['status']) ?? 'waiting',
    category: (data.category as CategoryId) ?? 'mix',
    questionCount: Number(data.questionCount ?? 6),
    questionIds: Array.isArray(data.questionIds)
      ? (data.questionIds as string[])
      : [],
    participantUids: Array.isArray(data.participantUids)
      ? (data.participantUids as string[])
      : [],
    maxPlayers: Number(data.maxPlayers ?? 2),
    createdAtMs: toMillis(data.createdAt),
  };
}

function parsePublicProfile(data: Record<string, unknown>): PublicPlayerProfile {
  return {
    uid: String(data.uid ?? ''),
    username: String(data.username ?? 'Quiz Player'),
    avatar: String(data.avatar ?? '🧠'),
    region: String(data.region ?? 'Global'),
    isPublic: Boolean(data.isPublic),
    playerLevel: Number(data.playerLevel ?? 1),
    xp: Number(data.xp ?? 0),
    masterPoints: Number(data.masterPoints ?? 0),
    rankLabel: String(data.rankLabel ?? 'Bronze I'),
    rankGroup: (data.rankGroup as RankGroup) ?? 'Bronze',
    iq: Number(data.iq ?? 95),
    equippedBackground:
      (data.equippedBackground as QuizBackgroundId) ?? 'default',
    completedLevelsCount: Number(data.completedLevelsCount ?? 0),
    gamesPlayed: Number(data.gamesPlayed ?? 0),
    mpWins: Number(data.mpWins ?? 0),
    mpPlayed: Number(data.mpPlayed ?? 0),
    bestScore: Number(data.bestScore ?? 0),
    totalCorrect: Number(data.totalCorrect ?? 0),
    totalAnswered: Number(data.totalAnswered ?? 0),
    bestStreak: Number(data.bestStreak ?? 0),
  };
}

function parseMatchPlayer(data: Record<string, unknown>): MultiplayerMatchPlayer {
  return {
    uid: String(data.uid ?? ''),
    username: String(data.username ?? 'Player'),
    avatar: String(data.avatar ?? '🧠'),
    rankLabel: String(data.rankLabel ?? 'Bronze I'),
    playerLevel: Number(data.playerLevel ?? 1),
    score: Number(data.score ?? 0),
    correct: Number(data.correct ?? 0),
    answered: Number(data.answered ?? 0),
    currentStreak: Number(data.currentStreak ?? 0),
    bestStreak: Number(data.bestStreak ?? 0),
    finished: Boolean(data.finished),
    isPublic: Boolean(data.isPublic),
  };
}

export function subscribeToPublicPlayers(
  onUpdate: (players: PublicPlayerProfile[]) => void
): Unsubscribe {
  const path = 'public_profiles';
  const q = query(collection(db, path), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => parsePublicProfile(d.data() as Record<string, unknown>))
        .sort(
          (a, b) =>
            b.playerLevel - a.playerLevel ||
            b.masterPoints - a.masterPoints ||
            b.mpWins - a.mpWins ||
            b.bestScore - a.bestScore
        );
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchPublicPlayerProfile(
  uid: string
): Promise<PublicPlayerProfile | null> {
  const path = `public_profiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'public_profiles', uid));
    if (!snap.exists()) return null;
    return parsePublicProfile(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeToWaitingMatches(
  onUpdate: (matches: MultiplayerMatch[]) => void
): Unsubscribe {
  const path = 'matches';
  const q = query(collection(db, path), where('status', '==', 'waiting'));
  return onSnapshot(
    q,
    (snapshot) => {
      const cutoff = Date.now() - 45 * 60 * 1000;
      const list = snapshot.docs
        .map((d) => parseMatchDoc(d.id, d.data() as Record<string, unknown>))
        .filter((m) => m.createdAtMs >= cutoff)
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToMatchRoom(
  matchId: string,
  onMatch: (match: MultiplayerMatch | null) => void,
  onPlayers: (players: MultiplayerMatchPlayer[]) => void
): Unsubscribe {
  const matchPath = `matches/${matchId}`;
  const playersPath = `matches/${matchId}/players`;

  const unsubMatch = onSnapshot(
    doc(db, 'matches', matchId),
    (snap) => {
      if (!snap.exists()) {
        onMatch(null);
        return;
      }
      onMatch(parseMatchDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, matchPath);
    }
  );

  const playersQuery = query(
    collection(db, 'matches', matchId, 'players'),
    where('isPublic', '==', true)
  );
  const unsubPlayers = onSnapshot(
    playersQuery,
    (snap) => {
      const list = snap.docs
        .map((d) => parseMatchPlayer(d.data() as Record<string, unknown>))
        .sort((a, b) => b.score - a.score || b.correct - a.correct);
      onPlayers(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, playersPath);
    }
  );

  return () => {
    unsubMatch();
    unsubPlayers();
  };
}

function buildMatchPlayerPayload(uid: string, user: UserProfile) {
  const rank = getRankInfo(user.playerLevel, user.masterPoints);
  return {
    uid: uid.slice(0, 128),
    username: (user.username.trim() || 'Quiz Player').slice(0, 40),
    avatar: (user.avatar || '🧠').slice(0, 16),
    rankLabel: rank.displayName.slice(0, 40),
    playerLevel: Math.min(100, Math.max(1, Math.floor(user.playerLevel ?? 1))),
    score: 0,
    correct: 0,
    answered: 0,
    currentStreak: 0,
    bestStreak: 0,
    finished: false,
    isPublic: true,
  };
}

export async function createMultiplayerRoom(
  user: UserProfile,
  category: CategoryId,
  questionCount: number,
  maxPlayers: number
): Promise<string> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Sign in with Google to host a global match.');
  }

  const safeCount = Math.min(12, Math.max(3, questionCount));
  const safeMax = Math.min(4, Math.max(2, maxPlayers));
  const matchId = `arena_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const questions = selectQuestionsForRound(category, safeCount);
  const questionIds = questions.map((q) => q.id);

  const matchPath = `matches/${matchId}`;
  try {
    await setDoc(doc(db, 'matches', matchId), {
      matchId,
      hostUid: fbUser.uid,
      hostName: (user.username.trim() || 'Host').slice(0, 40),
      status: 'waiting',
      category,
      questionCount: questionIds.length,
      questionIds,
      participantUids: [fbUser.uid],
      maxPlayers: safeMax,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, matchPath);
  }

  const playerPath = `matches/${matchId}/players/${fbUser.uid}`;
  try {
    await setDoc(doc(db, 'matches', matchId, 'players', fbUser.uid), {
      ...buildMatchPlayerPayload(fbUser.uid, user),
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, playerPath);
  }

  return matchId;
}

export async function joinMultiplayerRoom(
  matchId: string,
  user: UserProfile
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Sign in with Google to join a global match.');
  }

  const cleanId = matchId.trim();
  const matchRef = doc(db, 'matches', cleanId);
  const matchPath = `matches/${cleanId}`;

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(matchRef);
      if (!snap.exists()) {
        throw new Error('Match room not found. Check the code and try again.');
      }
      const data = snap.data() as Record<string, unknown>;
      const status = String(data.status ?? '');
      const participants = Array.isArray(data.participantUids)
        ? (data.participantUids as string[])
        : [];
      const maxPlayers = Number(data.maxPlayers ?? 2);

      if (participants.includes(fbUser.uid)) {
        return;
      }
      if (status !== 'waiting') {
        throw new Error('This match has already started or ended.');
      }
      if (participants.length >= maxPlayers) {
        throw new Error('This match room is already full.');
      }

      const nextParticipants = [...participants, fbUser.uid];
      const nextStatus =
        nextParticipants.length >= maxPlayers ? 'active' : 'waiting';

      tx.update(matchRef, {
        participantUids: nextParticipants,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Match room not found') ||
        error.message.includes('already started') ||
        error.message.includes('already full'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, matchPath);
  }

  const playerPath = `matches/${cleanId}/players/${fbUser.uid}`;
  const playerRef = doc(db, 'matches', cleanId, 'players', fbUser.uid);
  try {
    const existingPlayer = await getDoc(playerRef);
    if (!existingPlayer.exists()) {
      await setDoc(playerRef, {
        ...buildMatchPlayerPayload(fbUser.uid, user),
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, playerPath);
  }
}

export async function findOrCreateQuickMatch(
  user: UserProfile,
  category: CategoryId
): Promise<string> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Sign in with Google to enter global matchmaking.');
  }

  const path = 'matches';
  let waitingDocs: MultiplayerMatch[] = [];
  try {
    const snap = await getDocs(
      query(collection(db, path), where('status', '==', 'waiting'))
    );
    const cutoff = Date.now() - 30 * 60 * 1000;
    waitingDocs = snap.docs
      .map((d) => parseMatchDoc(d.id, d.data() as Record<string, unknown>))
      .filter(
        (m) =>
          m.createdAtMs >= cutoff &&
          m.participantUids.length < m.maxPlayers &&
          !m.participantUids.includes(fbUser.uid)
      )
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }

  const preferred =
    waitingDocs.find((m) => m.category === category) ?? waitingDocs[0];

  if (preferred) {
    try {
      await joinMultiplayerRoom(preferred.id, user);
      return preferred.id;
    } catch {
      // Room filled in race; fall back to hosting a fresh room
    }
  }

  return createMultiplayerRoom(user, category, 6, 2);
}

export async function startMultiplayerMatch(matchId: string): Promise<void> {
  const path = `matches/${matchId}`;
  try {
    await updateDoc(doc(db, 'matches', matchId), {
      status: 'active',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelWaitingMatch(matchId: string): Promise<void> {
  const path = `matches/${matchId}`;
  try {
    await updateDoc(doc(db, 'matches', matchId), {
      status: 'finished',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncMyMatchProgress(
  matchId: string,
  progress: {
    score: number;
    correct: number;
    answered: number;
    currentStreak: number;
    bestStreak: number;
    finished: boolean;
  }
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser) return;
  const path = `matches/${matchId}/players/${fbUser.uid}`;
  try {
    await updateDoc(doc(db, 'matches', matchId, 'players', fbUser.uid), {
      score: Math.max(0, Math.round(progress.score)),
      correct: Math.min(20, Math.max(0, Math.round(progress.correct))),
      answered: Math.min(20, Math.max(0, Math.round(progress.answered))),
      currentStreak: Math.min(20, Math.max(0, Math.round(progress.currentStreak))),
      bestStreak: Math.min(20, Math.max(0, Math.round(progress.bestStreak))),
      finished: Boolean(progress.finished),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markMatchFinished(matchId: string): Promise<void> {
  const path = `matches/${matchId}`;
  const matchRef = doc(db, 'matches', matchId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(matchRef);
      if (!snap.exists()) return;
      const status = (snap.data() as { status?: string }).status;
      if (status === 'active') {
        tx.update(matchRef, {
          status: 'finished',
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
