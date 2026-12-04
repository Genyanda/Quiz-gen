import { useState } from 'react';
import {
  Trophy,
  RotateCcw,
  Home,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Coins,
  Gem,
  Brain,
  ArrowRight,
  Sparkles,
  Award,
  Eye,
} from 'lucide-react';
import { CATEGORIES } from '../data/questions';
import { QUIZ_LEVELS } from '../data/levels';
import { getRankInfo } from '../data/ranks';
import { PublicPlayerProfile, QuizLevel, QuizResultSummary } from '../types/quiz';
import { fetchPublicPlayerProfile } from '../utils/multiplayer';
import { PlayerProfileModal } from './PlayerProfileModal';

interface ResultsScreenProps {
  result: QuizResultSummary;
  onPlayAgain: () => void;
  onStartNextLevel?: (level: QuizLevel) => void;
  onBackToLobby: () => void;
}

const RANK_LABELS = ['1st Place', '2nd Place', '3rd Place', '4th Place'];

export function ResultsScreen({
  result,
  onPlayAgain,
  onStartNextLevel,
  onBackToLobby,
}: ResultsScreenProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [inspectedPlayer, setInspectedPlayer] =
    useState<PublicPlayerProfile | null>(null);

  const sortedPlayers = [...result.players].sort(
    (a, b) => b.score - a.score || b.correct - a.correct
  );
  const winner = sortedPlayers[0];
  const categoryMeta = CATEGORIES.find((c) => c.id === result.category);
  const accuracy =
    winner.total > 0 ? Math.round((winner.correct / winner.total) * 100) : 0;

  const unlockedNextLevel = result.rewards?.levelUnlocked
    ? QUIZ_LEVELS.find((l) => l.level === result.rewards?.levelUnlocked)
    : undefined;

  const handleInspectMatchPlayer = async (uid: string, name: string, avatar: string) => {
    try {
      const remote = await fetchPublicPlayerProfile(uid);
      if (remote) {
        setInspectedPlayer(remote);
        return;
      }
    } catch {
      // fallback below
    }
    const rank = getRankInfo(1, 0);
    setInspectedPlayer({
      uid,
      username: name,
      avatar,
      region: 'Global',
      isPublic: true,
      playerLevel: 1,
      xp: 0,
      masterPoints: 0,
      rankLabel: rank.displayName,
      rankGroup: rank.group,
      iq: 95,
      equippedBackground: 'default',
      completedLevelsCount: 0,
      gamesPlayed: 1,
      mpWins: 0,
      mpPlayed: 1,
      bestScore: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      bestStreak: 0,
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 animate-bouncy-enter">
      {/* Summary Header Card */}
      <section className="glass-strong rounded-[28px] p-6 sm:p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl accent-badge grid place-items-center mx-auto">
          <Trophy className="w-8 h-8 text-white" aria-hidden="true" />
        </div>

        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-300">
            {result.levelNumber
              ? `Level ${result.levelNumber}: ${result.levelTitle}`
              : result.mode === 'multiplayer'
                ? 'Global Arena Match Complete'
                : result.mode === 'party'
                  ? 'Party Match Complete'
                  : 'Free Play Complete'}
            <span aria-hidden="true"> · </span>
            <span>{categoryMeta?.name}</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            {result.mode === 'party' || result.mode === 'multiplayer'
              ? `${winner.avatar} ${winner.name} wins!`
              : accuracy >= 80
                ? 'Outstanding Run!'
                : accuracy >= 60
                  ? 'Level Cleared!'
                  : 'Keep Training!'}
          </h1>
        </div>

        {/* Personalized Progress Compliment */}
        {result.rewards?.compliment && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-300/35 px-5 py-3.5 max-w-xl mx-auto flex items-start gap-3 text-left">
            <Sparkles className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm font-medium text-emerald-50 leading-relaxed">
              {result.rewards.compliment}
            </p>
          </div>
        )}

        {/* Solo Stats vs Party Podium */}
        {result.mode === 'solo' ? (
          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
            <div className="rounded-2xl bg-black/25 border border-white/15 p-3.5">
              <div className="text-xs text-slate-300">Score</div>
              <div className="font-display font-extrabold text-2xl text-white tabular-nums mt-0.5">
                {winner.score}
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/15 p-3.5">
              <div className="text-xs text-slate-300">Accuracy</div>
              <div className="font-display font-extrabold text-2xl text-emerald-300 tabular-nums mt-0.5">
                {accuracy}%
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/15 p-3.5">
              <div className="text-xs text-slate-300">Best Streak</div>
              <div className="font-display font-extrabold text-2xl text-amber-300 tabular-nums mt-0.5">
                {winner.bestStreak}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 max-w-xl mx-auto text-left">
            {sortedPlayers.map((p, idx) => {
              const pAcc =
                p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-3 ${
                    idx === 0
                      ? 'bg-amber-400/15 border-amber-300/45'
                      : 'bg-black/25 border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-extrabold text-slate-300 w-16 shrink-0">
                      {RANK_LABELS[idx] ?? `#${idx + 1}`}
                    </span>
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {p.avatar}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-white truncate">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-300 tabular-nums">
                        {p.correct}/{p.total} correct · {pAcc}% · Streak {p.bestStreak}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="font-display font-extrabold text-xl text-white tabular-nums">
                      {p.score} pts
                    </div>
                    {result.mode === 'multiplayer' && (
                      <button
                        type="button"
                        onClick={() => handleInspectMatchPlayer(p.id, p.name, p.avatar)}
                        aria-label={`View ${p.name} profile`}
                        className="min-w-[36px] min-h-[36px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 grid place-items-center text-slate-200 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Currency, IQ & Rank Progression Earned */}
        {result.rewards && (
          <div className="rounded-2xl bg-black/25 border border-white/15 p-4 max-w-xl mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
              <div className="flex items-center gap-1.5 text-amber-200 font-display font-bold text-base sm:text-lg tabular-nums">
                <Coins className="w-5 h-5 text-amber-300" aria-hidden="true" />
                <span>+{result.rewards.goldEarned} Gold</span>
              </div>
              <div className="flex items-center gap-1.5 text-cyan-200 font-display font-bold text-base sm:text-lg tabular-nums">
                <Gem className="w-5 h-5 text-cyan-300" aria-hidden="true" />
                <span>+{result.rewards.gemsEarned} Gems</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-200 font-display font-bold text-base sm:text-lg tabular-nums">
                <Brain className="w-5 h-5 text-emerald-300" aria-hidden="true" />
                <span>
                  {result.rewards.iqGained > 0
                    ? `+${result.rewards.iqGained} IQ → ${result.rewards.newIq}`
                    : `IQ ${result.rewards.newIq}`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-fuchsia-200 font-display font-bold text-base sm:text-lg tabular-nums">
                <Award className="w-5 h-5 text-fuchsia-300" aria-hidden="true" />
                <span>
                  {result.rewards.masterPointsEarned > 0
                    ? `+${result.rewards.masterPointsEarned} Master Pt (${result.rewards.newMasterPoints})`
                    : result.rewards.newLevel > result.rewards.oldLevel
                      ? `Level ${result.rewards.newLevel}!`
                      : `+${result.rewards.xpEarned} XP`}
                </span>
              </div>
            </div>

            {unlockedNextLevel && (
              <div className="text-xs font-bold text-amber-300">
                Unlocked IQ Stage {unlockedNextLevel.level}: {unlockedNextLevel.title}!
              </div>
            )}

            {result.rewards.reasons.length > 0 && (
              <div className="text-xs text-slate-300">
                {result.rewards.reasons.join(' · ')}
              </div>
            )}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 max-w-lg mx-auto">
          {unlockedNextLevel && onStartNextLevel ? (
            <button
              type="button"
              onClick={() => onStartNextLevel(unlockedNextLevel)}
              className="w-full sm:flex-1 min-h-[50px] px-6 rounded-2xl accent-btn text-white font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-transform border border-white/30"
            >
              <span>Start Level {unlockedNextLevel.level}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full sm:flex-1 min-h-[50px] px-6 rounded-2xl accent-btn text-white font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-transform border border-white/30"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToLobby}
            className="w-full sm:flex-1 min-h-[50px] px-6 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Back to Path</span>
          </button>
        </div>
      </section>

      {/* Expandable Answer Review */}
      <section className="glass rounded-[26px] p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setReviewOpen((v) => !v)}
          aria-expanded={reviewOpen}
          className="w-full min-h-[44px] flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <h2 className="font-display font-bold text-lg text-white">
              Question Breakdown ({result.records.length})
            </h2>
            <p className="text-xs text-slate-300">
              Review answers and trivia facts from this round
            </p>
          </div>
          {reviewOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-200" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-200" aria-hidden="true" />
          )}
        </button>

        {reviewOpen && (
          <div className="mt-4 space-y-3 pt-4 border-t border-white/15">
            {result.records.map((rec, i) => (
              <div
                key={`${rec.questionId}-${i}`}
                className="rounded-2xl bg-black/25 border border-white/12 p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs font-semibold text-slate-300">
                    Q{i + 1}
                    {result.mode === 'party' ? ` · ${rec.playerName}` : ''}
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">+{rec.pointsEarned} pts</span>
                    {rec.goldEarned > 0 && (
                      <span className="text-amber-300 tabular-nums">
                        {' '}
                        · +{rec.goldEarned} Gold
                      </span>
                    )}
                  </div>
                  {rec.isCorrect ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-300 shrink-0"
                      aria-label="Correct"
                    />
                  ) : (
                    <XCircle
                      className="w-4 h-4 text-rose-300 shrink-0"
                      aria-label="Incorrect"
                    />
                  )}
                </div>

                <div className="font-semibold text-sm text-white">
                  {rec.prompt}
                </div>

                <div className="text-xs text-slate-300">
                  Correct answer:{' '}
                  <span className="text-emerald-300 font-semibold">
                    {rec.options[rec.correctIndex]}
                  </span>
                  {!rec.isCorrect && rec.selectedIndex !== null && (
                    <>
                      {' · '}Your pick:{' '}
                      <span className="text-rose-300 font-semibold">
                        {rec.options[rec.selectedIndex]}
                      </span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {inspectedPlayer && (
        <PlayerProfileModal
          player={inspectedPlayer}
          onClose={() => setInspectedPlayer(null)}
        />
      )}
    </div>
  );
}
