import { Flame, Gift, Check } from 'lucide-react';
import {
  DAILY_REWARD_TIERS,
  getLocalDateKey,
  getYesterdayDateKey,
} from '../data/levels';
import { DailyStreakState } from '../types/quiz';

interface DailyRewardsCardProps {
  streak: DailyStreakState;
  onClaimDaily: () => void;
}

export function DailyRewardsCard({
  streak,
  onClaimDaily,
}: DailyRewardsCardProps) {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();
  const alreadyClaimedToday = streak.lastClaimDate === today;

  // Compute effective streak if missed a day
  const isContinuing =
    streak.lastClaimDate === today || streak.lastClaimDate === yesterday;
  const effectiveStreak = isContinuing ? streak.currentStreak : 0;

  // Next day index in 7-day cycle (1..7)
  const nextClaimDay = alreadyClaimedToday
    ? ((Math.max(1, effectiveStreak) - 1) % 7) + 1
    : (effectiveStreak % 7) + 1;

  const activeTier = DAILY_REWARD_TIERS[nextClaimDay - 1];

  return (
    <section className="glass rounded-[26px] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-500/20 border border-orange-400/40 grid place-items-center shrink-0">
            <Flame className="w-6 h-6 text-orange-300" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2 tabular-nums">
              <span>{effectiveStreak}-Day Streak</span>
            </h2>
            <p className="text-xs text-slate-300">
              {alreadyClaimedToday
                ? 'Today’s login reward claimed — return tomorrow to grow your streak!'
                : `Day ${nextClaimDay} ready: ${activeTier.label}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={alreadyClaimedToday}
          onClick={onClaimDaily}
          className={`min-h-[44px] px-5 rounded-2xl font-display font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 border transition-all ${
            alreadyClaimedToday
              ? 'bg-emerald-500/20 border-emerald-400/35 text-emerald-200 cursor-default'
              : 'accent-btn border-white/30 text-white cursor-pointer active:scale-95'
          }`}
        >
          {alreadyClaimedToday ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Claimed Today</span>
            </>
          ) : (
            <>
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Claim Day {nextClaimDay}</span>
            </>
          )}
        </button>
      </div>

      {/* 7-Day Reward Ladder */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAILY_REWARD_TIERS.map((tier) => {
          const isClaimed = alreadyClaimedToday
            ? tier.day <= nextClaimDay
            : tier.day < nextClaimDay;
          const isReady = !alreadyClaimedToday && tier.day === nextClaimDay;

          return (
            <div
              key={tier.day}
              title={`Day ${tier.day}: ${tier.label}`}
              className={`rounded-xl p-2 text-center border transition-all ${
                isReady
                  ? 'glass-strong border-amber-300/75 text-white'
                  : isClaimed
                    ? 'bg-emerald-500/20 border-emerald-400/35 text-emerald-100'
                    : 'bg-black/25 border-white/10 text-slate-300/80'
              }`}
            >
              <div className="text-[10px] font-bold tabular-nums">
                D{tier.day}
              </div>
              <div className="text-sm leading-none my-1" aria-hidden="true">
                {isClaimed ? '✅' : tier.gems ? '💎' : '🪙'}
              </div>
              <div className="text-[10px] font-semibold truncate tabular-nums">
                {tier.gems && tier.gold
                  ? `${tier.gems}G+`
                  : tier.gems
                    ? `+${tier.gems}`
                    : `+${tier.gold}`}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
