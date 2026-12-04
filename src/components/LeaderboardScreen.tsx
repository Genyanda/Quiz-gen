import { useEffect, useState } from 'react';
import { Trophy, Trash2, Play, Globe, Crown, Award, Eye } from 'lucide-react';
import { CATEGORIES } from '../data/questions';
import { getRankInfo, MAX_PLAYER_LEVEL, RANK_TIERS } from '../data/ranks';
import { SEASONS } from '../data/seasons';
import type {
  GameMode,
  LeaderboardEntry,
  PublicPlayerProfile,
  UserProfile,
} from '../types/quiz';
import { subscribeToPublicPlayers } from '../utils/multiplayer';
import { PlayerProfileModal } from './PlayerProfileModal';
import { RankBadge } from './RankBadge';

interface LeaderboardScreenProps {
  user: UserProfile;
  entries: LeaderboardEntry[];
  onClearEntries: () => void;
  onStartPlaying: () => void;
  onEnterArena: () => void;
}

export function LeaderboardScreen({
  user,
  entries,
  onClearEntries,
  onStartPlaying,
  onEnterArena,
}: LeaderboardScreenProps) {
  const [boardTab, setBoardTab] = useState<'world' | 'ranks' | 'history'>('world');
  const [modeFilter, setModeFilter] = useState<'all' | GameMode>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [worldPlayers, setWorldPlayers] = useState<PublicPlayerProfile[]>([]);
  const [selectedPlayer, setSelectedPlayer] =
    useState<PublicPlayerProfile | null>(null);

  useEffect(() => {
    const unsub = subscribeToPublicPlayers(setWorldPlayers);
    return () => unsub();
  }, []);

  const filtered = entries.filter(
    (entry) => modeFilter === 'all' || entry.mode === modeFilter
  );

  const currentRank = getRankInfo(user.playerLevel, user.masterPoints);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 animate-bouncy-enter">
      {/* Header + Tabs */}
      <section className="glass rounded-[26px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-300 mb-1">
            Worldwide Standings · Levels 1–100 &amp; Grandmaster Tiers
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
            {boardTab === 'world'
              ? 'World Rankings'
              : boardTab === 'ranks'
                ? 'Rank Tiers & Levels'
                : 'Match History'}
          </h1>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-black/25 border border-white/15 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setBoardTab('world')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              boardTab === 'world'
                ? 'bg-white/25 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
            <span>World</span>
          </button>
          <button
            type="button"
            onClick={() => setBoardTab('ranks')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              boardTab === 'ranks'
                ? 'bg-white/25 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>Rank Ladder</span>
          </button>
          <button
            type="button"
            onClick={() => setBoardTab('history')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              boardTab === 'history'
                ? 'bg-white/25 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            <span>History</span>
          </button>
        </div>
      </section>

      {boardTab === 'world' && (
        <>
          <RankBadge
            playerLevel={user.playerLevel}
            xp={user.xp}
            masterPoints={user.masterPoints}
          />

          {worldPlayers.length === 0 ? (
            <section className="glass rounded-[28px] p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 grid place-items-center mx-auto">
                <Globe className="w-7 h-7 text-cyan-300" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="font-display font-bold text-xl text-white">
                  Be the First on the World Board
                </h2>
                <p className="text-sm text-slate-300">
                  Sign in with Google and play a round or Global Arena match to publish your
                  competitive profile worldwide.
                </p>
              </div>
              <button
                type="button"
                onClick={onEnterArena}
                className="min-h-[48px] px-6 rounded-2xl accent-btn text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer border border-white/30"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Enter Global Arena</span>
              </button>
            </section>
          ) : (
            <section className="glass rounded-[26px] p-4 sm:p-6 space-y-2.5">
              <div className="flex items-center justify-between px-1 pb-1 text-xs font-semibold text-slate-300">
                <span>Tap any player to inspect their full game profile</span>
                <span className="tabular-nums">{worldPlayers.length} global players</span>
              </div>

              {worldPlayers.map((p, idx) => {
                const rank = getRankInfo(p.playerLevel, p.masterPoints);
                const isMe = p.uid === user.googleUid;
                const accuracy =
                  p.totalAnswered > 0
                    ? Math.round((p.totalCorrect / p.totalAnswered) * 100)
                    : 0;
                return (
                  <button
                    key={p.uid}
                    type="button"
                    onClick={() => setSelectedPlayer(p)}
                    className={`w-full rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isMe
                        ? 'bg-emerald-500/15 border-emerald-300/45'
                        : idx === 0
                          ? 'bg-amber-400/15 border-amber-300/40 hover:bg-amber-400/20'
                          : 'bg-black/25 border-white/12 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display font-extrabold text-sm text-slate-200 w-7 tabular-nums shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="w-10 h-10 rounded-xl bg-white/12 grid place-items-center text-xl shrink-0">
                        {p.avatar}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                          {p.username}
                          {isMe ? ' (You)' : ''}
                        </div>
                        <div className={`text-xs font-semibold truncate tabular-nums ${rank.textColor}`}>
                          {rank.badgeEmoji} {rank.displayName} · Lv {p.playerLevel} · {p.region} ·{' '}
                          {accuracy}% acc
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right tabular-nums">
                        <div className="font-display font-extrabold text-base text-white">
                          {p.mpWins} wins
                        </div>
                        <div className="text-[11px] text-cyan-200 font-semibold">
                          Best {p.bestScore} · IQ {p.iq}
                        </div>
                      </div>
                      <Eye className="w-4 h-4 text-slate-300 hidden sm:block" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </section>
          )}
        </>
      )}

      {boardTab === 'ranks' && (
        <section className="glass rounded-[26px] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg text-white">
                Complete Competitive Rank Ladder (Level 1 – {MAX_PLAYER_LEVEL}+)
              </h2>
              <p className="text-xs text-slate-300">
                Earn XP every round to climb Levels 1–100. At Master (Lv 100), earn +1 point
                every round from 1 to 50 to ascend into Grandmaster (50–unlimited)!
              </p>
            </div>
            <div className="text-xs font-bold text-amber-300 shrink-0 tabular-nums">
              Current: {currentRank.displayName} (Lv {user.playerLevel})
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {RANK_TIERS.map((tier) => {
              const isCurrent = currentRank.id === tier.id;
              const rangeLabel =
                tier.id === 'master'
                  ? 'Lv 100 · 1–50 pts (+1 pt / round)'
                  : tier.id === 'grandmaster'
                    ? 'Lv 100 · 50–Unlimited (Great Rewards!)'
                    : `Levels ${tier.minLevel}–${tier.maxLevel}`;

              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
                    isCurrent ? 'ring-2 ring-white/80' : ''
                  } ${tier.borderColor}`}
                  style={{ backgroundImage: tier.gradient }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-black/25 grid place-items-center text-lg shrink-0">
                      {tier.badgeEmoji}
                    </span>
                    <div className="min-w-0">
                      <div className={`font-display font-bold text-sm truncate ${tier.textColor}`}>
                        {tier.name}
                      </div>
                      <div className="text-[11px] text-white/80 tabular-nums">
                        {rangeLabel}
                      </div>
                    </div>
                  </div>
                  {isCurrent && (
                    <Crown className="w-4 h-4 text-white shrink-0" aria-label="Current rank" />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {boardTab === 'history' && (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-2xl glass">
              {(['all', 'solo', 'party', 'multiplayer'] as const).map((filter) => {
                const active = modeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setModeFilter(filter)}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                      active
                        ? 'bg-white/25 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {filter === 'multiplayer' ? 'Global' : filter}
                  </button>
                );
              })}
            </div>

            {entries.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                aria-label="Clear leaderboard history"
                className="glass min-w-[44px] min-h-[44px] rounded-2xl grid place-items-center text-slate-300 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {confirmClear && (
            <div className="glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-rose-400/40">
              <span className="text-sm font-semibold text-rose-100">
                Clear all saved match scores on this device?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-4 rounded-xl bg-white/10 text-xs font-bold text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearEntries();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer"
                >
                  Clear History
                </button>
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <section className="glass rounded-[28px] p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 grid place-items-center mx-auto">
                <Trophy className="w-7 h-7 text-amber-300" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h2 className="font-display font-bold text-xl text-white">
                  No Local Rounds Recorded Yet
                </h2>
                <p className="text-sm text-slate-300">
                  Complete a Solo round, Party match, or Global Arena match to track your scores.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartPlaying}
                className="min-h-[48px] px-6 rounded-2xl accent-btn text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer border border-white/30"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play a Round</span>
              </button>
            </section>
          ) : (
            <section className="glass rounded-[26px] p-4 sm:p-6 space-y-2.5">
              {filtered.map((entry, idx) => {
                const cat = CATEGORIES.find((c) => c.id === entry.category);
                const seasonEmoji = SEASONS[entry.season]?.emoji ?? '✨';
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-3 ${
                      idx === 0
                        ? 'bg-amber-400/15 border-amber-300/40'
                        : idx === 1
                          ? 'bg-white/12 border-white/25'
                          : idx === 2
                            ? 'bg-orange-400/10 border-orange-300/25'
                            : 'bg-black/25 border-white/12'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display font-extrabold text-sm text-slate-200 w-7 tabular-nums shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="w-10 h-10 rounded-xl bg-white/12 grid place-items-center text-xl shrink-0">
                        {entry.avatar}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                          {entry.playerName}
                        </div>
                        <div className="text-xs text-slate-300 truncate tabular-nums">
                          {entry.mode === 'multiplayer'
                            ? 'Global Arena'
                            : entry.mode === 'party'
                              ? 'Party'
                              : 'Solo'}{' '}
                          · {cat?.name ?? entry.category} · {entry.accuracy}% · {seasonEmoji}{' '}
                          {formatDate(entry.playedAt)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display font-extrabold text-lg text-white tabular-nums">
                        {entry.score}
                      </div>
                      <div className="text-[11px] text-amber-300 font-semibold tabular-nums">
                        {entry.bestStreak} streak
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}

      {selectedPlayer && (
        <PlayerProfileModal
          player={selectedPlayer}
          isCurrentUser={selectedPlayer.uid === user.googleUid}
          onClose={() => setSelectedPlayer(null)}
          onChallenge={() => {
            setSelectedPlayer(null);
            onEnterArena();
          }}
        />
      )}
    </div>
  );
}
