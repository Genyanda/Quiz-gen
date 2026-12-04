import { useEffect, useState } from 'react';
import {
  Globe,
  Swords,
  Users,
  Plus,
  Play,
  Copy,
  Check,
  LogOut,
  Eye,
  KeyRound,
  Trophy,
} from 'lucide-react';
import { CATEGORIES } from '../data/questions';
import { getRankInfo } from '../data/ranks';
import type {
  CategoryId,
  MultiplayerMatch,
  MultiplayerMatchPlayer,
  PlayerConfig,
  PublicPlayerProfile,
  UserProfile,
} from '../types/quiz';
import {
  cancelWaitingMatch,
  createMultiplayerRoom,
  fetchPublicPlayerProfile,
  findOrCreateQuickMatch,
  joinMultiplayerRoom,
  startMultiplayerMatch,
  subscribeToMatchRoom,
  subscribeToPublicPlayers,
  subscribeToWaitingMatches,
} from '../utils/multiplayer';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PartyScreen } from './PartyScreen';
import { PlayerProfileModal } from './PlayerProfileModal';
import { RankBadge } from './RankBadge';

interface ArenaScreenProps {
  user: UserProfile;
  onStartParty: (
    players: PlayerConfig[],
    category: CategoryId,
    questionsPerPlayer: number
  ) => void;
  onLaunchMultiplayerMatch: (
    match: MultiplayerMatch,
    players: MultiplayerMatchPlayer[]
  ) => void;
  onGoogleSignIn: () => void;
  googleLoading: boolean;
  googleError: string | null;
}

export function ArenaScreen({
  user,
  onStartParty,
  onLaunchMultiplayerMatch,
  onGoogleSignIn,
  googleLoading,
  googleError,
}: ArenaScreenProps) {
  const [arenaMode, setArenaMode] = useState<'global' | 'party'>('global');
  const [category, setCategory] = useState<CategoryId>('mix');
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [maxPlayers, setMaxPlayers] = useState<number>(2);
  const [joinCodeInput, setJoinCodeInput] = useState('');

  const [waitingMatches, setWaitingMatches] = useState<MultiplayerMatch[]>([]);
  const [worldPlayers, setWorldPlayers] = useState<PublicPlayerProfile[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<MultiplayerMatch | null>(null);
  const [roomPlayers, setRoomPlayers] = useState<MultiplayerMatchPlayer[]>([]);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [inspectedPlayer, setInspectedPlayer] =
    useState<PublicPlayerProfile | null>(null);

  const isGoogleUser = user.authProvider === 'google' && Boolean(user.googleUid);

  useEffect(() => {
    const unsubWorld = subscribeToPublicPlayers(setWorldPlayers);
    return () => unsubWorld();
  }, []);

  useEffect(() => {
    if (!isGoogleUser) {
      setWaitingMatches([]);
      return;
    }
    const unsubWaiting = subscribeToWaitingMatches(setWaitingMatches);
    return () => unsubWaiting();
  }, [isGoogleUser]);

  useEffect(() => {
    if (!activeRoomId || !isGoogleUser) return;
    const unsubRoom = subscribeToMatchRoom(
      activeRoomId,
      (match) => {
        setActiveRoom(match);
        if (!match || match.status === 'finished') {
          setActiveRoomId(null);
          setActiveRoom(null);
          setRoomPlayers([]);
        }
      },
      setRoomPlayers
    );
    return () => unsubRoom();
  }, [activeRoomId, isGoogleUser]);

  useEffect(() => {
    if (
      activeRoom &&
      activeRoom.status === 'active' &&
      roomPlayers.length >= 1
    ) {
      onLaunchMultiplayerMatch(activeRoom, roomPlayers);
    }
  }, [activeRoom, roomPlayers, onLaunchMultiplayerMatch]);

  const handleInspectUid = async (
    uid: string,
    fallback?: { username: string; avatar: string; playerLevel: number }
  ) => {
    const existing = worldPlayers.find((p) => p.uid === uid);
    if (existing) {
      setInspectedPlayer(existing);
      return;
    }
    try {
      const remote = await fetchPublicPlayerProfile(uid);
      if (remote) {
        setInspectedPlayer(remote);
        return;
      }
    } catch {
      // Fallback handled below
    }
    if (fallback) {
      const rank = getRankInfo(fallback.playerLevel, 0);
      setInspectedPlayer({
        uid,
        username: fallback.username,
        avatar: fallback.avatar,
        region: 'Global',
        isPublic: true,
        playerLevel: fallback.playerLevel,
        xp: 0,
        masterPoints: 0,
        rankLabel: rank.displayName,
        rankGroup: rank.group,
        iq: 95,
        equippedBackground: 'default',
        completedLevelsCount: 0,
        gamesPlayed: 0,
        mpWins: 0,
        mpPlayed: 0,
        bestScore: 0,
        totalCorrect: 0,
        totalAnswered: 0,
        bestStreak: 0,
      });
    }
  };

  const handleQuickMatch = async () => {
    setActionError(null);
    setBusyAction('quick');
    try {
      const id = await findOrCreateQuickMatch(user, category);
      setActiveRoomId(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to enter matchmaking.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateRoom = async () => {
    setActionError(null);
    setBusyAction('create');
    try {
      const id = await createMultiplayerRoom(
        user,
        category,
        questionCount,
        maxPlayers
      );
      setActiveRoomId(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to host room.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    if (!roomId.trim()) return;
    setActionError(null);
    setBusyAction(roomId);
    try {
      await joinMultiplayerRoom(roomId.trim(), user);
      setActiveRoomId(roomId.trim());
      setJoinCodeInput('');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not join that room.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyCode = async () => {
    if (!activeRoomId) return;
    try {
      await navigator.clipboard.writeText(activeRoomId);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleLeaveOrCloseRoom = async () => {
    if (!activeRoomId) return;
    const isHost = activeRoom?.hostUid === user.googleUid;
    if (isHost) {
      try {
        await cancelWaitingMatch(activeRoomId);
      } catch {
        // Ignore close errors cleanly
      }
    }
    setActiveRoomId(null);
    setActiveRoom(null);
    setRoomPlayers([]);
  };

  const handleHostStart = async () => {
    if (!activeRoomId) return;
    setActionError(null);
    setBusyAction('start');
    try {
      await startMultiplayerMatch(activeRoomId);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to start match yet.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5 animate-bouncy-enter">
      {/* Header + Mode Segmented Switcher */}
      <section className="glass rounded-[26px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 mb-1">
            <span>Competitive Arena</span>
            <span aria-hidden="true">·</span>
            <span>Real-time Global Matches &amp; Party Play</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
            {arenaMode === 'global' ? 'World Multiplayer Arena' : 'Local Party Match'}
          </h1>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-black/25 border border-white/15 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setArenaMode('global')}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              arenaMode === 'global'
                ? 'bg-white/22 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4 text-cyan-300" aria-hidden="true" />
            <span>Global Arena</span>
          </button>
          <button
            type="button"
            onClick={() => setArenaMode('party')}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              arenaMode === 'party'
                ? 'bg-white/22 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            <span>Local Party</span>
          </button>
        </div>
      </section>

      {arenaMode === 'party' ? (
        <PartyScreen user={user} onStartParty={onStartParty} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Matchmaking / Waiting Lobby */}
          <div className="lg:col-span-7 space-y-5">
            {!isGoogleUser ? (
              <section className="glass-strong rounded-[26px] p-6 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl accent-badge grid place-items-center shrink-0">
                    <Swords className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-white">
                      Sign in with Google to Compete Worldwide
                    </h2>
                    <p className="text-sm text-slate-200/85 leading-relaxed">
                      Challenge real players around the globe, climb from Level 1 Bronze I to
                      Grandmaster, and showcase your profile on World Rankings.
                    </p>
                  </div>
                </div>

                <div className="max-w-sm space-y-2.5">
                  <GoogleSignInButton
                    onClick={onGoogleSignIn}
                    loading={googleLoading}
                    label="Sign in with Google to Enter Arena"
                  />
                  {googleError && (
                    <p
                      role="alert"
                      className="text-xs font-semibold text-rose-200 bg-rose-500/25 border border-rose-400/40 rounded-xl px-3 py-2"
                    >
                      {googleError}
                    </p>
                  )}
                </div>
              </section>
            ) : activeRoomId && activeRoom ? (
              <section className="glass-strong rounded-[26px] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-cyan-200">
                      Waiting Room · {roomPlayers.length}/{activeRoom.maxPlayers} Players Joined
                    </div>
                    <h2 className="font-display font-extrabold text-xl text-white mt-0.5">
                      Match Lobby Ready
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="min-h-[40px] px-3.5 rounded-xl bg-black/30 hover:bg-white/15 border border-white/20 text-xs font-mono font-bold text-white flex items-center gap-2 cursor-pointer"
                  >
                    <span>{activeRoomId}</span>
                    {copiedCode ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {actionError && (
                  <div
                    role="alert"
                    className="rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-100 bg-rose-500/25 border border-rose-400/40"
                  >
                    {actionError}
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-300">
                    Challengers in Room (tap any player to inspect profile)
                  </div>
                  {roomPlayers.map((p) => (
                    <button
                      key={p.uid}
                      type="button"
                      onClick={() => handleInspectUid(p.uid, p)}
                      className="w-full min-h-[56px] px-4 py-2.5 rounded-2xl bg-black/25 hover:bg-white/12 border border-white/15 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-xl bg-white/12 grid place-items-center text-xl shrink-0">
                          {p.avatar}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-white truncate">
                            {p.username}
                            {p.uid === activeRoom.hostUid ? ' · Host' : ''}
                          </div>
                          <div className="text-xs text-cyan-200 tabular-nums">
                            {p.rankLabel} · Lv {p.playerLevel}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1 shrink-0">
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Profile</span>
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  {activeRoom.hostUid === user.googleUid ? (
                    <button
                      type="button"
                      disabled={roomPlayers.length < 2 || busyAction === 'start'}
                      onClick={handleHostStart}
                      className="flex-1 min-h-[48px] px-5 rounded-2xl accent-btn text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border border-white/30"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>
                        {roomPlayers.length < 2
                          ? 'Waiting for Challenger…'
                          : busyAction === 'start'
                            ? 'Starting…'
                            : 'Start Ranked Match'}
                      </span>
                    </button>
                  ) : (
                    <div className="flex-1 min-h-[48px] px-4 rounded-2xl bg-black/25 border border-white/15 text-xs font-semibold text-slate-200 flex items-center justify-center">
                      Waiting for host to launch match…
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleLeaveOrCloseRoom}
                    className="min-h-[48px] px-4 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {activeRoom.hostUid === user.googleUid ? 'Close Room' : 'Leave'}
                    </span>
                  </button>
                </div>
              </section>
            ) : (
              <section className="glass rounded-[26px] p-5 sm:p-6 space-y-5">
                <RankBadge
                  playerLevel={user.playerLevel}
                  xp={user.xp}
                  masterPoints={user.masterPoints}
                />

                {actionError && (
                  <div
                    role="alert"
                    className="rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-100 bg-rose-500/25 border border-rose-400/40"
                  >
                    {actionError}
                  </div>
                )}

                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-2">
                    Select Arena Topic
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategory(cat.id)}
                          aria-pressed={active}
                          className={`min-h-[46px] px-3 py-2 rounded-2xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            active
                              ? 'glass-strong border-white/70 text-white'
                              : 'bg-black/25 border-white/15 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <span aria-hidden="true">{cat.emoji}</span>
                          <span className="text-xs font-bold truncate">{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Room Size
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[2, 3, 4].map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setMaxPlayers(count)}
                          className={`min-h-[42px] rounded-xl text-xs font-bold border cursor-pointer ${
                            maxPlayers === count
                              ? 'bg-white/25 border-white/60 text-white'
                              : 'bg-black/25 border-white/15 text-slate-300'
                          }`}
                        >
                          {count}P
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Questions
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[6, 8].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setQuestionCount(q)}
                          className={`min-h-[42px] rounded-xl text-xs font-bold tabular-nums border cursor-pointer ${
                            questionCount === q
                              ? 'bg-white/25 border-white/60 text-white'
                              : 'bg-black/25 border-white/15 text-slate-300'
                          }`}
                        >
                          {q} Qs
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleQuickMatch}
                    className="min-h-[50px] px-5 rounded-2xl accent-btn text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer border border-white/30 disabled:opacity-60"
                  >
                    <Swords className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {busyAction === 'quick' ? 'Searching…' : 'Quick Global Match'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleCreateRoom}
                    className="min-h-[50px] px-5 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/25 text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {busyAction === 'create' ? 'Creating…' : 'Host Global Room'}
                    </span>
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleJoinRoom(joinCodeInput);
                  }}
                  className="pt-3 border-t border-white/15 flex gap-2"
                >
                  <div className="relative flex-1">
                    <KeyRound
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value)}
                      placeholder="Paste room code (e.g. arena_...)"
                      className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-black/30 border border-white/15 text-white text-xs font-semibold placeholder:text-slate-400 focus:outline-none focus:border-white/50"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!joinCodeInput.trim() || busyAction !== null}
                    className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/22 border border-white/25 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                  >
                    Join
                  </button>
                </form>
              </section>
            )}

            {/* Open World Rooms Feed */}
            {isGoogleUser && (
              <section className="glass rounded-[26px] p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg text-white">
                    Open World Matches ({waitingMatches.length})
                  </h2>
                  <span className="text-xs text-slate-300">Live rooms worldwide</span>
                </div>

                {waitingMatches.length === 0 ? (
                  <p className="text-xs text-slate-300 py-3">
                    No open waiting rooms right now — tap Quick Global Match or Host Global Room
                    to start one!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {waitingMatches.map((m) => {
                      const cat = CATEGORIES.find((c) => c.id === m.category);
                      const isMine = m.participantUids.includes(user.googleUid ?? '');
                      return (
                        <div
                          key={m.id}
                          className="rounded-2xl bg-black/25 border border-white/15 px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleInspectUid(m.hostUid, {
                                  username: m.hostName,
                                  avatar: '🧠',
                                  playerLevel: 1,
                                })
                              }
                              className="font-display font-bold text-sm text-white hover:text-cyan-200 truncate text-left cursor-pointer"
                            >
                              {m.hostName}
                            </button>
                            <div className="text-xs text-slate-300 tabular-nums">
                              {cat?.emoji} {cat?.name} · {m.questionCount} Qs ·{' '}
                              {m.participantUids.length}/{m.maxPlayers} players
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() =>
                              isMine ? setActiveRoomId(m.id) : void handleJoinRoom(m.id)
                            }
                            className="min-h-[40px] px-4 rounded-xl accent-btn text-white text-xs font-bold shrink-0 cursor-pointer border border-white/25"
                          >
                            {isMine ? 'Open Lobby' : 'Join Match'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right: Worldwide Players Directory (Click to View Game Profile) */}
          <aside className="lg:col-span-5 glass rounded-[26px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>Players Worldwide</span>
                </h2>
                <p className="text-xs text-slate-300">
                  Tap any contender to open their game profile
                </p>
              </div>
              <span className="text-xs font-bold text-cyan-200 tabular-nums">
                {worldPlayers.length} ranked
              </span>
            </div>

            {worldPlayers.length === 0 ? (
              <div className="rounded-2xl bg-black/25 border border-white/12 p-5 text-center text-xs text-slate-300">
                Sign in with Google and finish a round to appear on the worldwide player board.
              </div>
            ) : (
              <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                {worldPlayers.slice(0, 15).map((player, idx) => {
                  const rank = getRankInfo(player.playerLevel, player.masterPoints);
                  return (
                    <button
                      key={player.uid}
                      type="button"
                      onClick={() => setInspectedPlayer(player)}
                      className="w-full min-h-[58px] px-3.5 py-2.5 rounded-2xl bg-black/25 hover:bg-white/12 border border-white/15 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-display font-extrabold text-xs text-slate-300 w-5 tabular-nums shrink-0">
                          #{idx + 1}
                        </span>
                        <span className="w-9 h-9 rounded-xl bg-white/12 grid place-items-center text-lg shrink-0">
                          {player.avatar}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-white truncate">
                            {player.username}
                          </div>
                          <div className={`text-xs font-semibold truncate ${rank.textColor}`}>
                            {rank.badgeEmoji} {rank.displayName} · Lv {player.playerLevel}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="font-display font-bold text-sm text-white">
                          {player.mpWins}W
                        </div>
                        <div className="text-[11px] text-slate-300">
                          IQ {player.iq}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      )}

      {inspectedPlayer && (
        <PlayerProfileModal
          player={inspectedPlayer}
          isCurrentUser={inspectedPlayer.uid === user.googleUid}
          onClose={() => setInspectedPlayer(null)}
        />
      )}
    </div>
  );
}
