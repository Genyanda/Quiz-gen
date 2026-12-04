import { useState } from 'react';
import { Users, Play, RefreshCw } from 'lucide-react';
import { CATEGORIES } from '../data/questions';
import { AVATAR_OPTIONS } from '../data/seasons';
import { CategoryId, PlayerConfig, UserProfile } from '../types/quiz';

interface PartyScreenProps {
  user: UserProfile;
  onStartParty: (
    players: PlayerConfig[],
    category: CategoryId,
    questionsPerPlayer: number
  ) => void;
}

const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];

export function PartyScreen({ user, onStartParty }: PartyScreenProps) {
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [category, setCategory] = useState<CategoryId>('seasonal');
  const [questionsPerPlayer, setQuestionsPerPlayer] = useState<number>(4);

  const [players, setPlayers] = useState<PlayerConfig[]>([
    { id: 'p1', name: user.username, avatar: user.avatar },
    { id: 'p2', name: 'Dasher', avatar: '🦌' },
    { id: 'p3', name: 'Frosty', avatar: '⛄' },
    { id: 'p4', name: 'Comet', avatar: '🦊' },
  ]);

  const activePlayers = players.slice(0, playerCount);

  const updatePlayerName = (idx: number, value: string) => {
    setPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, name: value } : p))
    );
  };

  const cycleAvatar = (idx: number) => {
    setPlayers((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const currIdx = AVATAR_OPTIONS.indexOf(p.avatar);
        const nextAvatar = AVATAR_OPTIONS[(currIdx + 1) % AVATAR_OPTIONS.length];
        return { ...p, avatar: nextAvatar };
      })
    );
  };

  const handleLaunch = () => {
    const normalized = activePlayers.map((p, idx) => ({
      ...p,
      name: p.name.trim() || DEFAULT_NAMES[idx],
    }));
    onStartParty(normalized, category, questionsPerPlayer);
  };

  const totalQuestions = playerCount * questionsPerPlayer;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5 animate-bouncy-enter">
      <div className="glass rounded-[26px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 mb-1">
            <span>Pass &amp; Play</span>
            <span aria-hidden="true">·</span>
            <span>Turn-based local multiplayer</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
            Party Match Setup
          </h1>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200 tabular-nums">
          <Users className="w-4 h-4 text-emerald-300" aria-hidden="true" />
          <span>{totalQuestions} total questions</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Player Count & Roster */}
        <section className="lg:col-span-7 glass rounded-[26px] p-5 sm:p-6 space-y-5">
          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Number of Players
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {[2, 3, 4].map((count) => {
                const active = playerCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setPlayerCount(count)}
                    aria-pressed={active}
                    className={`min-h-[46px] rounded-2xl font-display font-bold text-sm sm:text-base border transition-all cursor-pointer ${
                      active
                        ? 'glass-strong border-white/70 text-white'
                        : 'bg-black/25 border-white/15 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {count} Players
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                Player Roster (tap avatar to swap)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePlayers.map((player, idx) => (
                <div
                  key={player.id}
                  className="rounded-2xl bg-black/25 border border-white/15 p-3 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => cycleAvatar(idx)}
                    aria-label={`Change avatar for ${player.name || DEFAULT_NAMES[idx]}`}
                    title="Tap to change avatar"
                    className="relative w-12 h-12 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 grid place-items-center text-2xl shrink-0 cursor-pointer active:scale-90 transition-transform"
                  >
                    <span>{player.avatar}</span>
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900/90 border border-white/30 grid place-items-center">
                      <RefreshCw className="w-2.5 h-2.5 text-slate-200" aria-hidden="true" />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`party-player-${idx}`}
                      className="block text-[11px] font-semibold text-slate-300 mb-1"
                    >
                      Seat {idx + 1}
                    </label>
                    <input
                      id={`party-player-${idx}`}
                      type="text"
                      maxLength={16}
                      value={player.name}
                      onChange={(e) => updatePlayerName(idx, e.target.value)}
                      placeholder={DEFAULT_NAMES[idx]}
                      className="w-full min-h-[38px] px-3 rounded-xl bg-black/30 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-white/50"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Category & Rounds Setup */}
        <section className="lg:col-span-5 glass rounded-[26px] p-5 sm:p-6 space-y-5">
          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Topic Deck
            </span>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={selected}
                    className={`min-h-[48px] px-3 py-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      selected
                        ? 'glass-strong border-white/70 text-white'
                        : 'bg-black/25 border-white/15 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-lg shrink-0" aria-hidden="true">
                      {cat.emoji}
                    </span>
                    <span className="text-xs font-bold truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Turns Per Player
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[3, 4, 5].map((turns) => {
                const active = questionsPerPlayer === turns;
                return (
                  <button
                    key={turns}
                    type="button"
                    onClick={() => setQuestionsPerPlayer(turns)}
                    className={`min-h-[44px] rounded-xl text-sm font-bold tabular-nums border transition-all cursor-pointer ${
                      active
                        ? 'bg-white/25 border-white/60 text-white'
                        : 'bg-black/25 border-white/15 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {turns} turns
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLaunch}
            className="w-full min-h-[52px] rounded-2xl accent-btn text-white font-display font-bold text-base flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.97] transition-transform border border-white/30"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>Start Party Match</span>
          </button>
        </section>
      </div>
    </div>
  );
}
