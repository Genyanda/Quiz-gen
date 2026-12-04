import { useEffect } from 'react';
import {
  X,
  Trophy,
  Brain,
  Flame,
  Target,
  Swords,
  Globe,
  Crown,
} from 'lucide-react';
import { getIqRankTitle, QUIZ_LEVELS } from '../data/levels';
import { getRankInfo, MAX_PLAYER_LEVEL } from '../data/ranks';
import { QUIZ_BACKGROUNDS } from '../data/shop';
import type { PublicPlayerProfile } from '../types/quiz';

interface PlayerProfileModalProps {
  player: PublicPlayerProfile;
  isCurrentUser?: boolean;
  onClose: () => void;
  onChallenge?: () => void;
}

export function PlayerProfileModal({
  player,
  isCurrentUser = false,
  onClose,
  onChallenge,
}: PlayerProfileModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rank = getRankInfo(player.playerLevel, player.masterPoints);
  const iqTitle = getIqRankTitle(player.iq);
  const accuracy =
    player.totalAnswered > 0
      ? Math.round((player.totalCorrect / player.totalAnswered) * 100)
      : 0;
  const winRate =
    player.mpPlayed > 0
      ? Math.round((player.mpWins / player.mpPlayed) * 100)
      : 0;
  const equippedBg =
    QUIZ_BACKGROUNDS.find((b) => b.id === player.equippedBackground) ??
    QUIZ_BACKGROUNDS[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${player.username} game profile`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[30px] glass-strong overflow-hidden shadow-2xl animate-bouncy-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Player Equipped Arena Backdrop Header */}
        <div
          className="relative p-6 pb-5 border-b border-white/15"
          style={{
            backgroundImage: equippedBg.patternCss
              ? `${equippedBg.patternCss}, ${equippedBg.previewGradient}`
              : equippedBg.previewGradient,
            backgroundSize: '24px 24px, cover',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player profile"
            className="absolute top-4 right-4 min-w-[40px] min-h-[40px] rounded-xl bg-black/40 hover:bg-black/60 border border-white/20 grid place-items-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-4 pr-10">
            <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/30 grid place-items-center text-3xl shrink-0 shadow-lg">
              {player.avatar}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200/90">
                <Globe className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                <span>{player.region || 'Global'}</span>
                <span aria-hidden="true">·</span>
                <span>{equippedBg.name}</span>
                {isCurrentUser && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300 font-bold">You</span>
                  </>
                )}
              </div>
              <h2 className="font-display font-extrabold text-2xl text-white truncate mt-0.5">
                {player.username}
              </h2>
              <div className="text-xs font-semibold text-cyan-200">
                IQ {player.iq} · {iqTitle}
              </div>
            </div>
          </div>
        </div>

        {/* Game Interface Body */}
        <div className="p-6 space-y-5">
          {/* Rank & Level 1-100 Card */}
          <div
            className={`rounded-2xl p-4 border ${rank.borderColor} flex items-center justify-between gap-3`}
            style={{ backgroundImage: rank.gradient }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-black/30 border border-white/20 grid place-items-center text-2xl shrink-0">
                {rank.badgeEmoji}
              </span>
              <div className="min-w-0">
                <div className={`font-display font-extrabold text-lg truncate ${rank.textColor}`}>
                  {rank.displayName}
                </div>
                <div className="text-xs font-semibold text-white/85 tabular-nums">
                  Competitive Level {player.playerLevel} / {MAX_PLAYER_LEVEL}
                </div>
              </div>
            </div>

            {player.masterPoints > 0 && (
              <div className="text-right shrink-0 tabular-nums">
                <div className="font-display font-extrabold text-lg text-white">
                  {player.masterPoints} pts
                </div>
                <div className="text-[11px] text-white/80">
                  {player.masterPoints >= 50 ? 'Grandmaster' : 'Master Points'}
                </div>
              </div>
            )}
          </div>

          {/* Competitive Game Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 tabular-nums">
            <div className="rounded-2xl bg-black/25 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300 flex items-center gap-1">
                <Swords className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                <span>Arena Wins</span>
              </div>
              <div className="font-display font-bold text-lg text-white mt-0.5">
                {player.mpWins} / {player.mpPlayed}
              </div>
              <div className="text-[11px] text-emerald-300">
                {winRate}% win rate
              </div>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-300" aria-hidden="true" />
                <span>Best Score</span>
              </div>
              <div className="font-display font-bold text-lg text-white mt-0.5">
                {player.bestScore}
              </div>
              <div className="text-[11px] text-slate-300">
                {player.gamesPlayed} rounds played
              </div>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300 flex items-center gap-1">
                <Target className="w-3 h-3 text-cyan-300" aria-hidden="true" />
                <span>Accuracy</span>
              </div>
              <div className="font-display font-bold text-lg text-cyan-200 mt-0.5">
                {accuracy}%
              </div>
              <div className="text-[11px] text-slate-300">
                {player.totalCorrect} / {player.totalAnswered} right
              </div>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300 flex items-center gap-1">
                <Flame className="w-3 h-3 text-orange-300" aria-hidden="true" />
                <span>Best Streak</span>
              </div>
              <div className="font-display font-bold text-lg text-amber-300 mt-0.5">
                {player.bestStreak}
              </div>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300 flex items-center gap-1">
                <Brain className="w-3 h-3 text-cyan-300" aria-hidden="true" />
                <span>IQ Rating</span>
              </div>
              <div className="font-display font-bold text-lg text-white mt-0.5">
                {player.iq}
              </div>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300 flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-300" aria-hidden="true" />
                <span>IQ Stages</span>
              </div>
              <div className="font-display font-bold text-lg text-white mt-0.5">
                {player.completedLevelsCount} / {QUIZ_LEVELS.length}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            {onChallenge && !isCurrentUser && (
              <button
                type="button"
                onClick={onChallenge}
                className="flex-1 min-h-[46px] px-5 rounded-2xl accent-btn text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer border border-white/30"
              >
                <Swords className="w-4 h-4" aria-hidden="true" />
                <span>Enter Global Arena</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-5 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 text-white font-bold text-sm cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
