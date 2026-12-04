import { Check, Lock, Play, Brain } from 'lucide-react';
import { QUIZ_LEVELS } from '../data/levels';
import { QuizLevel } from '../types/quiz';

interface LevelPathProps {
  unlockedLevel: number;
  completedLevels: number[];
  currentIq: number;
  onSelectLevel: (level: QuizLevel) => void;
}

// Horizontal offsets creating a playful Duolingo-style winding S-curve
const X_OFFSETS = [0, 38, 62, 38, 0, -38, -62, -38, 0, 34];

export function LevelPath({
  unlockedLevel,
  completedLevels,
  currentIq,
  onSelectLevel,
}: LevelPathProps) {
  return (
    <section className="glass rounded-[26px] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-white">
            IQ Mastery Path
          </h2>
          <p className="text-xs text-slate-300">
            Clear each level at 60%–70%+ accuracy to raise your IQ and unlock the next stage
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-cyan-200 tabular-nums shrink-0">
          <Brain className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          <span>IQ {currentIq} · {completedLevels.length}/{QUIZ_LEVELS.length} cleared</span>
        </div>
      </div>

      {/* Winding Stepping-Stone Path */}
      <div className="relative py-3 flex flex-col items-center gap-5">
        {QUIZ_LEVELS.map((lvl, index) => {
          const isCompleted = completedLevels.includes(lvl.level);
          const isCurrent = lvl.level === unlockedLevel && !isCompleted;
          const isUnlocked = lvl.level <= unlockedLevel;
          const offsetX = X_OFFSETS[index % X_OFFSETS.length];

          return (
            <div
              key={lvl.level}
              className="relative flex flex-col items-center w-full max-w-xs"
              style={{ transform: `translateX(${offsetX}px)` }}
            >
              {/* Connector stem to next node */}
              {index < QUIZ_LEVELS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute top-16 w-1 h-8 rounded-full ${
                    isCompleted ? 'bg-emerald-400/60' : 'bg-white/15'
                  }`}
                />
              )}

              {isCurrent && (
                <div className="mb-1.5 px-3 py-1 rounded-xl bg-white text-slate-900 font-display font-extrabold text-[11px] tracking-wide shadow-lg">
                  START LEVEL {lvl.level}
                </div>
              )}

              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectLevel(lvl)}
                aria-label={`Level ${lvl.level}: ${lvl.title}${!isUnlocked ? ' (Locked)' : ''}`}
                className={`group relative flex items-center gap-3.5 w-full max-w-[272px] p-3 rounded-[24px] border text-left transition-all ${
                  isCurrent
                    ? 'glass-strong border-white/80 shadow-xl cursor-pointer hover:scale-[1.02] active:scale-[0.98]'
                    : isCompleted
                      ? 'bg-emerald-500/18 border-emerald-400/50 hover:bg-emerald-500/25 cursor-pointer active:scale-[0.98]'
                      : isUnlocked
                        ? 'glass border-white/35 hover:bg-white/15 cursor-pointer'
                        : 'bg-black/30 border-white/10 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Circular Duolingo-style Node */}
                <div
                  className={`w-14 h-14 rounded-2xl grid place-items-center text-2xl shrink-0 border shadow-inner ${
                    isCurrent
                      ? 'accent-btn border-white/50 text-white'
                      : isCompleted
                        ? 'bg-emerald-500/35 border-emerald-300/60 text-white'
                        : isUnlocked
                          ? 'bg-white/15 border-white/30 text-white'
                          : 'bg-black/40 border-white/10 text-slate-400'
                  }`}
                >
                  {isUnlocked ? lvl.emoji : <Lock className="w-5 h-5" aria-hidden="true" />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                      Level {lvl.level} · +{lvl.iqGain} IQ
                    </span>
                    {isCompleted && (
                      <Check className="w-4 h-4 text-emerald-300 shrink-0" aria-label="Completed" />
                    )}
                    {isCurrent && (
                      <Play className="w-3.5 h-3.5 text-amber-300 fill-current shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <div className="font-display font-bold text-sm sm:text-base text-white truncate">
                    {lvl.title}
                  </div>
                  <div className="text-[11px] text-slate-300/85 truncate">
                    {lvl.questionCount} Qs · {lvl.subtitle}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
