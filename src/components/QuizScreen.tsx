import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Clock,
  Flame,
  CheckCircle2,
  XCircle,
  ArrowRight,
  X,
  Hand,
  Snowflake,
  Zap,
  Coins,
  Swords,
} from 'lucide-react';
import {
  CATEGORIES,
  getQuestionsByIds,
  selectQuestionsForRound,
} from '../data/questions';
import { POWER_UPS, QUIZ_BACKGROUNDS } from '../data/shop';
import {
  AnswerRecord,
  MultiplayerMatchPlayer,
  PlayerScoreSummary,
  PowerUpId,
  PowerUpInventory,
  QuizBackgroundId,
  QuizResultSummary,
  QuizSessionConfig,
  SeasonId,
} from '../types/quiz';
import {
  markMatchFinished,
  subscribeToMatchRoom,
  syncMyMatchProgress,
} from '../utils/multiplayer';
import { soundEngine } from '../utils/sound';

interface QuizScreenProps {
  session: QuizSessionConfig;
  season: SeasonId;
  equippedBackground: QuizBackgroundId;
  inventory: PowerUpInventory;
  onUsePowerUp: (id: PowerUpId) => void;
  onComplete: (result: QuizResultSummary) => void;
  onExit: () => void;
  onBurstEmojis: (count?: number) => void;
}

const QUESTION_SECONDS = 15;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizScreen({
  session,
  season,
  equippedBackground,
  inventory,
  onUsePowerUp,
  onComplete,
  onExit,
  onBurstEmojis,
}: QuizScreenProps) {
  const questions = useMemo(() => {
    if (session.fixedQuestionIds && session.fixedQuestionIds.length > 0) {
      const fixed = getQuestionsByIds(session.fixedQuestionIds);
      if (fixed.length > 0) return fixed;
    }
    return selectQuestionsForRound(session.category, session.questionCount);
  }, [session.category, session.questionCount, session.fixedQuestionIds]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [maxTimeForBar, setMaxTimeForBar] = useState(QUESTION_SECONDS);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [handoffReady, setHandoffReady] = useState(session.mode === 'party');
  const [waitingFinish, setWaitingFinish] = useState(false);
  const [livePlayers, setLivePlayers] = useState<MultiplayerMatchPlayer[]>([]);

  const [timeFrozen, setTimeFrozen] = useState(false);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [doubleActive, setDoubleActive] = useState(false);

  const [playerSummaries, setPlayerSummaries] = useState<PlayerScoreSummary[]>(() =>
    session.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: 0,
      correct: 0,
      total: 0,
      bestStreak: 0,
      currentStreak: 0,
    }))
  );
  const [records, setRecords] = useState<AnswerRecord[]>([]);

  const currentQuestion = questions[questionIndex];
  const currentPlayerIdx =
    session.mode === 'multiplayer'
      ? 0
      : questionIndex % playerSummaries.length;
  const currentPlayer = playerSummaries[currentPlayerIdx];
  const categoryMeta = CATEGORIES.find((c) => c.id === currentQuestion.category);
  const bgConfig = QUIZ_BACKGROUNDS.find((b) => b.id === equippedBackground);

  useEffect(() => {
    if (session.mode !== 'multiplayer' || !session.matchId) return;
    const unsub = subscribeToMatchRoom(
      session.matchId,
      () => {},
      setLivePlayers
    );
    return () => unsub();
  }, [session.mode, session.matchId]);

  const finalizeMultiplayerResult = useCallback(
    (finalLivePlayers: MultiplayerMatchPlayer[]) => {
      if (session.matchId) {
        void markMatchFinished(session.matchId).catch(() => {});
      }
      const mergedPlayers: PlayerScoreSummary[] =
        finalLivePlayers.length > 0
          ? finalLivePlayers.map((lp) => {
              const localMe = playerSummaries[0];
              if (localMe && lp.uid === localMe.id) {
                return {
                  ...localMe,
                  score: Math.max(localMe.score, lp.score),
                  correct: Math.max(localMe.correct, lp.correct),
                  total: Math.max(localMe.total, lp.answered),
                  bestStreak: Math.max(localMe.bestStreak, lp.bestStreak),
                };
              }
              return {
                id: lp.uid,
                name: lp.username,
                avatar: lp.avatar,
                score: lp.score,
                correct: lp.correct,
                total: lp.answered,
                bestStreak: lp.bestStreak,
                currentStreak: lp.currentStreak,
              };
            })
          : playerSummaries;

      soundEngine.playVictory();
      onBurstEmojis(14);
      onComplete({
        id: `res_${Date.now()}`,
        mode: 'multiplayer',
        category: session.category,
        season,
        playedAt: new Date().toISOString(),
        matchId: session.matchId,
        players: mergedPlayers,
        records,
      });
    },
    [
      session.matchId,
      session.category,
      playerSummaries,
      onBurstEmojis,
      onComplete,
      season,
      records,
    ]
  );

  useEffect(() => {
    if (
      !waitingFinish ||
      session.mode !== 'multiplayer' ||
      livePlayers.length === 0
    ) {
      return;
    }
    if (livePlayers.every((p) => p.finished)) {
      finalizeMultiplayerResult(livePlayers);
    }
  }, [waitingFinish, session.mode, livePlayers, finalizeMultiplayerResult]);

  const commitAnswer = useCallback(
    (choiceIdx: number | null, remainingSeconds: number) => {
      if (isLocked || !currentQuestion) return;

      setIsLocked(true);
      setSelectedIndex(choiceIdx);

      const isCorrect = choiceIdx === currentQuestion.correctIndex;
      const activePlayer = playerSummaries[currentPlayerIdx];
      const nextStreak = isCorrect ? activePlayer.currentStreak + 1 : 0;
      const speedBonus = isCorrect ? Math.round(remainingSeconds * 8) : 0;
      const streakBonus =
        isCorrect && nextStreak >= 2 ? (nextStreak - 1) * 35 : 0;
      const multiplier = doubleActive ? 2 : 1;

      const pointsEarned = isCorrect
        ? (100 + speedBonus + streakBonus) * multiplier
        : 0;
      const goldEarned = isCorrect
        ? (15 + Math.min(nextStreak - 1, 5) * 5) * multiplier
        : 0;

      if (isCorrect) {
        soundEngine.playCorrect(nextStreak);
        onBurstEmojis(nextStreak >= 3 || doubleActive ? 10 : 6);
      } else {
        soundEngine.playWrong();
      }

      const updatedPlayers = playerSummaries.map((p, idx) => {
        if (idx !== currentPlayerIdx) return p;
        return {
          ...p,
          score: p.score + pointsEarned,
          correct: p.correct + (isCorrect ? 1 : 0),
          total: p.total + 1,
          currentStreak: nextStreak,
          bestStreak: Math.max(p.bestStreak, nextStreak),
        };
      });

      const record: AnswerRecord = {
        questionId: currentQuestion.id,
        prompt: currentQuestion.prompt,
        selectedIndex: choiceIdx,
        correctIndex: currentQuestion.correctIndex,
        options: currentQuestion.options,
        isCorrect,
        pointsEarned,
        goldEarned,
        timeRemaining: remainingSeconds,
        playerId: activePlayer.id,
        playerName: activePlayer.name,
        fact: currentQuestion.fact,
      };

      setPlayerSummaries(updatedPlayers);
      setRecords((prev) => [...prev, record]);

      if (session.mode === 'multiplayer' && session.matchId) {
        const me = updatedPlayers[0];
        if (me) {
          void syncMyMatchProgress(session.matchId, {
            score: me.score,
            correct: me.correct,
            answered: me.total,
            currentStreak: me.currentStreak,
            bestStreak: me.bestStreak,
            finished: false,
          }).catch(() => {});
        }
      }
    },
    [
      isLocked,
      currentQuestion,
      playerSummaries,
      currentPlayerIdx,
      doubleActive,
      onBurstEmojis,
      session.mode,
      session.matchId,
    ]
  );

  useEffect(() => {
    if (isLocked || handoffReady || timeFrozen || waitingFinish) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          commitAnswer(null, 0);
          return 0;
        }
        if (prev <= 4) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isLocked, handoffReady, timeFrozen, waitingFinish, commitAnswer]);

  const handleActivatePowerUp = (id: PowerUpId) => {
    if (isLocked || handoffReady || (inventory[id] ?? 0) <= 0) return;

    if (id === 'freeze_time') {
      if (timeFrozen) return;
      onUsePowerUp(id);
      setTimeFrozen(true);
      soundEngine.playFreeze();
      return;
    }

    if (id === 'add_time') {
      onUsePowerUp(id);
      setTimeLeft((prev) => {
        const next = prev + 10;
        setMaxTimeForBar((currMax) => Math.max(currMax, next));
        return next;
      });
      soundEngine.playPowerUp();
      return;
    }

    if (id === 'fifty_fifty') {
      if (eliminatedIndices.length > 0) return;
      const wrongIndices = [0, 1, 2, 3].filter(
        (idx) => idx !== currentQuestion.correctIndex
      );
      for (let i = wrongIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
      }
      onUsePowerUp(id);
      setEliminatedIndices(wrongIndices.slice(0, 2));
      soundEngine.playPowerUp();
      return;
    }

    if (id === 'double_points') {
      if (doubleActive) return;
      onUsePowerUp(id);
      setDoubleActive(true);
      soundEngine.playPowerUp();
    }
  };

  const handleNext = useCallback(() => {
    if (!isLocked) return;

    if (questionIndex + 1 >= questions.length) {
      if (session.mode === 'multiplayer' && session.matchId) {
        const me = playerSummaries[0];
        if (me) {
          void syncMyMatchProgress(session.matchId, {
            score: me.score,
            correct: me.correct,
            answered: me.total,
            currentStreak: me.currentStreak,
            bestStreak: me.bestStreak,
            finished: true,
          }).catch(() => {});
        }
        const othersUnfinished = livePlayers.some(
          (p) => p.uid !== me?.id && !p.finished
        );
        if (othersUnfinished) {
          setWaitingFinish(true);
          return;
        }
        finalizeMultiplayerResult(livePlayers);
        return;
      }

      soundEngine.playVictory();
      onBurstEmojis(14);
      onComplete({
        id: `res_${Date.now()}`,
        mode: session.mode,
        category: session.category,
        season,
        playedAt: new Date().toISOString(),
        levelNumber: session.levelNumber,
        levelTitle: session.levelTitle,
        players: playerSummaries,
        records,
      });
      return;
    }

    const nextIndex = questionIndex + 1;
    setQuestionIndex(nextIndex);
    setSelectedIndex(null);
    setIsLocked(false);
    setTimeLeft(QUESTION_SECONDS);
    setMaxTimeForBar(QUESTION_SECONDS);
    setTimeFrozen(false);
    setEliminatedIndices([]);
    setDoubleActive(false);

    if (session.mode === 'party') {
      setHandoffReady(true);
    }
  }, [
    isLocked,
    questionIndex,
    questions.length,
    onBurstEmojis,
    onComplete,
    session.mode,
    session.category,
    session.levelNumber,
    session.levelTitle,
    session.matchId,
    season,
    playerSummaries,
    livePlayers,
    finalizeMultiplayerResult,
    records,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (handoffReady) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          soundEngine.playClick();
          setHandoffReady(false);
        }
        return;
      }

      if (!isLocked) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && !eliminatedIndices.includes(idx)) {
          e.preventDefault();
          commitAnswer(idx, timeLeft);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handoffReady,
    isLocked,
    eliminatedIndices,
    commitAnswer,
    timeLeft,
    handleNext,
  ]);

  const progressPct = ((questionIndex + (isLocked ? 1 : 0)) / questions.length) * 100;
  const timerPct = Math.min(100, (timeLeft / maxTimeForBar) * 100);
  const timerColor = timeFrozen
    ? 'bg-cyan-300'
    : timeLeft > 8
      ? 'bg-emerald-400'
      : timeLeft > 4
        ? 'bg-amber-400'
        : 'bg-rose-400';

  const latestRecord = records[records.length - 1];

  return (
    <>
      {/* Purchased Custom Quiz Background Layer */}
      {bgConfig && bgConfig.id !== 'default' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-500"
          style={{
            backgroundImage: bgConfig.patternCss
              ? `${bgConfig.patternCss}, ${bgConfig.previewGradient}`
              : bgConfig.previewGradient,
            backgroundSize:
              bgConfig.id === 'observatory'
                ? '28px 28px, cover'
                : bgConfig.id === 'aurora'
                  ? '22px 22px, cover'
                  : 'cover',
          }}
        />
      )}

      <div className="relative z-10 w-full max-w-3xl mx-auto space-y-4 animate-bouncy-enter">
        {/* Top Quiz HUD */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            aria-label="Quit current quiz"
            className="glass min-h-[44px] px-3.5 rounded-2xl text-sm font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Quit</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="glass px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold text-white tabular-nums">
              {questionIndex + 1} / {questions.length}
            </div>

            <div className="glass px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5 tabular-nums">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>{currentPlayer.currentStreak} streak</span>
            </div>

            <div className="glass px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold text-white tabular-nums">
              {currentPlayer.score} pts
            </div>
          </div>
        </div>

        {/* Global Arena Live Standings Strip */}
        {session.mode === 'multiplayer' && livePlayers.length > 0 && (
          <div className="glass rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 overflow-x-auto">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-200 shrink-0">
              <Swords className="w-4 h-4" aria-hidden="true" />
              <span>Live Arena</span>
            </div>
            <div className="flex items-center gap-3 text-xs tabular-nums">
              {livePlayers.map((lp) => {
                const isMe = lp.uid === currentPlayer.id;
                return (
                  <div
                    key={lp.uid}
                    className={`flex items-center gap-1.5 whitespace-nowrap ${
                      isMe ? 'text-white font-extrabold' : 'text-slate-200/85'
                    }`}
                  >
                    <span aria-hidden="true">{lp.avatar}</span>
                    <span className="max-w-[90px] truncate">{lp.username}</span>
                    <span className="text-amber-300 font-bold">{lp.score}</span>
                    <span className="text-slate-400">
                      ({lp.finished ? 'Done' : `${lp.answered}/${questions.length}`})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Party Turn Banner */}
        {session.mode === 'party' && (
          <div className="glass rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xl" aria-hidden="true">
                {currentPlayer.avatar}
              </span>
              <span className="font-display font-bold text-sm text-white truncate">
                {currentPlayer.name}&rsquo;s Turn
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300 tabular-nums overflow-x-auto">
              {playerSummaries.map((p, i) => (
                <span
                  key={p.id}
                  className={
                    i === currentPlayerIdx ? 'text-white font-bold' : 'opacity-75'
                  }
                >
                  {p.avatar} {p.score}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Progress & Timer Bars */}
        <div className="space-y-2">
          <div
            className="w-full h-2 rounded-full bg-black/30 overflow-hidden"
            role="progressbar"
            aria-valuenow={Math.round(progressPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Quiz progress"
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background: 'var(--accent-grad)',
              }}
            />
          </div>

          {!handoffReady && !waitingFinish && (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-black/30 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${timerColor}`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
              <div
                className={`flex items-center gap-1 text-xs font-extrabold tabular-nums min-w-[64px] justify-end ${
                  timeFrozen
                    ? 'text-cyan-200'
                    : timeLeft <= 4
                      ? 'text-rose-300'
                      : 'text-slate-200'
                }`}
              >
                {timeFrozen ? (
                  <>
                    <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>FROZEN</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{timeLeft}s</span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Waiting for Global Opponents OR Party Handoff Screen OR Active Question Card */}
        {waitingFinish ? (
          <div className="glass-strong rounded-[28px] p-7 sm:p-10 text-center space-y-5 animate-bouncy-enter">
            <div className="w-16 h-16 rounded-2xl accent-badge grid place-items-center mx-auto">
              <Swords className="w-8 h-8 text-white" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display font-extrabold text-2xl text-white">
                You Finished! Waiting for Challengers…
              </h2>
              <p className="text-sm text-slate-300">
                Scores update live as other contenders finish their final questions.
              </p>
            </div>

            <div className="space-y-2 max-w-md mx-auto text-left">
              {livePlayers.map((lp, idx) => (
                <div
                  key={lp.uid}
                  className="rounded-2xl bg-black/25 border border-white/15 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-bold text-xs text-slate-300 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="text-xl">{lp.avatar}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate">
                        {lp.username}
                      </div>
                      <div className="text-[11px] text-slate-300 tabular-nums">
                        {lp.finished
                          ? 'Finished'
                          : `${lp.answered}/${questions.length} answered`}
                      </div>
                    </div>
                  </div>
                  <div className="font-display font-extrabold text-base text-amber-300 tabular-nums">
                    {lp.score} pts
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => finalizeMultiplayerResult(livePlayers)}
              className="min-h-[48px] px-7 rounded-2xl accent-btn text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer border border-white/30"
            >
              <span>Finalize &amp; View Podium</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : handoffReady ? (
          <div className="glass-strong rounded-[28px] p-7 sm:p-10 text-center space-y-5 animate-bouncy-enter">
            <div className="w-20 h-20 rounded-3xl bg-white/15 border border-white/25 grid place-items-center text-4xl mx-auto">
              {currentPlayer.avatar}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-300">
                <Hand className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pass the device</span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                Up Next: {currentPlayer.name}
              </h2>
              <p className="text-sm text-slate-300">
                Your 15-second timer begins as soon as you tap ready.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHandoffReady(false);
              }}
              className="min-h-[52px] px-8 rounded-2xl accent-btn text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-transform border border-white/30"
            >
              <span>I&rsquo;m Ready</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="glass-strong rounded-[28px] p-5 sm:p-7 space-y-5 animate-bouncy-enter">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-300">
              <span>
                {session.levelNumber
                  ? `Level ${session.levelNumber}: ${session.levelTitle} · `
                  : ''}
                {categoryMeta?.emoji} {categoryMeta?.name}
              </span>
              <div className="flex items-center gap-2">
                {doubleActive && (
                  <span className="text-amber-300 font-bold flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>2x Active</span>
                  </span>
                )}
                <span>{currentQuestion.difficulty}</span>
              </div>
            </div>

            <h2 className="font-display font-bold text-xl sm:text-2xl text-white leading-snug [text-wrap:balance]">
              {currentQuestion.prompt}
            </h2>

            {!isLocked && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {POWER_UPS.map((pu) => {
                  const count = inventory[pu.id] ?? 0;
                  const alreadyUsed =
                    (pu.id === 'freeze_time' && timeFrozen) ||
                    (pu.id === 'fifty_fifty' && eliminatedIndices.length > 0) ||
                    (pu.id === 'double_points' && doubleActive);
                  const disabled = count <= 0 || alreadyUsed;

                  return (
                    <button
                      key={pu.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleActivatePowerUp(pu.id)}
                      title={pu.description}
                      className={`min-h-[44px] px-3 py-2 rounded-2xl border text-xs font-bold flex items-center justify-between gap-1.5 transition-all ${
                        alreadyUsed
                          ? 'bg-cyan-400/20 border-cyan-300/50 text-cyan-100 cursor-default'
                          : disabled
                            ? 'bg-black/20 border-white/10 text-slate-400 opacity-55 cursor-not-allowed'
                            : 'bg-white/10 hover:bg-white/20 border-white/25 text-white cursor-pointer active:scale-95'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span aria-hidden="true">{pu.badgeEmoji}</span>
                        <span className="truncate">
                          {alreadyUsed ? 'Active' : pu.shortLabel}
                        </span>
                      </span>
                      <span className="tabular-nums text-[11px] opacity-85 shrink-0">
                        ×{count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((optionText, idx) => {
                const isChosen = selectedIndex === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;
                const isEliminated = eliminatedIndices.includes(idx);

                let stateClass =
                  'bg-black/25 border-white/18 hover:bg-white/12 hover:border-white/35 text-white';

                if (isEliminated && !isLocked) {
                  stateClass =
                    'bg-black/15 border-white/10 text-slate-400/40 opacity-40 line-through cursor-not-allowed';
                } else if (isLocked) {
                  if (isCorrectOption) {
                    stateClass =
                      'bg-emerald-500/25 border-emerald-400 text-emerald-50';
                  } else if (isChosen && !isCorrectOption) {
                    stateClass = 'bg-rose-500/25 border-rose-400 text-rose-50';
                  } else {
                    stateClass =
                      'bg-black/20 border-white/10 text-slate-300/65 opacity-75';
                  }
                }

                return (
                  <button
                    key={optionText}
                    type="button"
                    disabled={isLocked || isEliminated}
                    onClick={() => commitAnswer(idx, timeLeft)}
                    className={`min-h-[60px] px-4 py-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                      isLocked || isEliminated
                        ? 'cursor-default'
                        : 'cursor-pointer active:scale-[0.98]'
                    } ${stateClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-white/15 border border-white/20 grid place-items-center text-xs font-extrabold shrink-0">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="font-semibold text-sm sm:text-base leading-snug">
                        {optionText}
                      </span>
                    </div>

                    {isLocked && isCorrectOption && (
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-300 shrink-0"
                        aria-label="Correct answer"
                      />
                    )}
                    {isLocked && isChosen && !isCorrectOption && (
                      <XCircle
                        className="w-5 h-5 text-rose-300 shrink-0"
                        aria-label="Incorrect choice"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {isLocked && (
              <div className="pt-4 border-t border-white/15 space-y-4 animate-bouncy-enter">
                <div className="rounded-2xl bg-black/25 border border-white/15 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span
                      className={
                        selectedIndex === currentQuestion.correctIndex
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }
                    >
                      {selectedIndex === null
                        ? 'Time expired'
                        : selectedIndex === currentQuestion.correctIndex
                          ? `Correct! +${latestRecord?.pointsEarned ?? 0} pts`
                          : 'Not quite right'}
                    </span>
                    <div className="flex items-center gap-2.5 tabular-nums">
                      {(latestRecord?.goldEarned ?? 0) > 0 && (
                        <span className="text-amber-300 flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>+{latestRecord?.goldEarned} Gold</span>
                        </span>
                      )}
                      <span className="text-slate-300">
                        {timeFrozen ? 'Frozen' : `${timeLeft}s left`}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {currentQuestion.fact}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full min-h-[50px] rounded-2xl accent-btn text-white font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform border border-white/30"
                >
                  <span>
                    {questionIndex + 1 >= questions.length
                      ? 'View Final Results'
                      : 'Next Question'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
