import { Crown, Coins, Gem, Sparkles, Zap } from 'lucide-react';
import { GRANDMASTER_REWARDS } from '../data/ranks';

interface GrandmasterModalProps {
  username: string;
  masterPoints: number;
  onDismiss: () => void;
}

export function GrandmasterModal({
  username,
  masterPoints,
  onDismiss,
}: GrandmasterModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Grandmaster rank celebration"
    >
      <div
        className="w-full max-w-lg rounded-[32px] glass-strong border border-amber-300/60 p-6 sm:p-8 text-center space-y-5 shadow-2xl animate-bouncy-enter"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(251, 191, 36, 0.32), transparent 60%), linear-gradient(155deg, rgba(30, 15, 25, 0.92), rgba(10, 18, 28, 0.95))',
        }}
      >
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-rose-500 border border-white/40 grid place-items-center mx-auto shadow-xl">
          <Crown className="w-10 h-10 text-white" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-amber-300 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Level 100 · {masterPoints} Master Points</span>
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight [text-wrap:balance]">
            Huge Congrats, {username}!
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            You conquered every tier from Bronze I through Master 50 to reach{' '}
            <span className="text-amber-300 font-bold">Grandmaster</span>! Your climb continues
            without limits — earn +1 Grandmaster point every round ahead.
          </p>
        </div>

        <div className="rounded-2xl bg-black/35 border border-amber-300/35 p-4 space-y-3">
          <div className="text-xs font-bold text-amber-200">
            Grandmaster Ascension Rewards Granted
          </div>
          <div className="grid grid-cols-3 gap-2.5 tabular-nums">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <Coins className="w-5 h-5 text-amber-300 mx-auto mb-1" aria-hidden="true" />
              <div className="font-display font-extrabold text-lg text-white">
                +{GRANDMASTER_REWARDS.gold}
              </div>
              <div className="text-[11px] text-amber-200">Gold</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <Gem className="w-5 h-5 text-cyan-300 mx-auto mb-1" aria-hidden="true" />
              <div className="font-display font-extrabold text-lg text-white">
                +{GRANDMASTER_REWARDS.gems}
              </div>
              <div className="text-[11px] text-cyan-200">Gems</div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <Zap className="w-5 h-5 text-emerald-300 mx-auto mb-1" aria-hidden="true" />
              <div className="font-display font-extrabold text-lg text-white">
                +{GRANDMASTER_REWARDS.powerUpsEach}×
              </div>
              <div className="text-[11px] text-emerald-200">All Power-Ups</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="w-full min-h-[52px] rounded-2xl accent-btn text-white font-display font-extrabold text-base cursor-pointer active:scale-[0.98] transition-transform border border-white/35"
        >
          Claim Grandmaster Crown
        </button>
      </div>
    </div>
  );
}
