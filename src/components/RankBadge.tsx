import { getRankInfo, getXpForNextLevel, MAX_PLAYER_LEVEL } from '../data/ranks';

interface RankBadgeProps {
  playerLevel: number;
  xp: number;
  masterPoints: number;
  compact?: boolean;
}

export function RankBadge({
  playerLevel,
  xp,
  masterPoints,
  compact = false,
}: RankBadgeProps) {
  const rank = getRankInfo(playerLevel, masterPoints);
  const isMaxLevel = playerLevel >= MAX_PLAYER_LEVEL;
  const neededXp = getXpForNextLevel(playerLevel);

  const progressPct = isMaxLevel
    ? masterPoints >= 50
      ? 100
      : Math.min(100, Math.round((masterPoints / 50) * 100))
    : neededXp > 0
      ? Math.min(100, Math.round((xp / neededXp) * 100))
      : 0;

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border ${rank.borderColor}`}
        style={{ backgroundImage: rank.gradient }}
      >
        <span aria-hidden="true" className="text-sm leading-none">
          {rank.badgeEmoji}
        </span>
        <span className={`font-display font-bold text-xs whitespace-nowrap ${rank.textColor}`}>
          {rank.displayName}
        </span>
        <span className="text-white/40 text-xs" aria-hidden="true">·</span>
        <span className="text-xs font-bold text-white tabular-nums whitespace-nowrap">
          Lv {playerLevel}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-4 border ${rank.borderColor} space-y-2.5`}
      style={{ backgroundImage: rank.gradient }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-black/25 border border-white/20 grid place-items-center text-xl shrink-0">
            {rank.badgeEmoji}
          </span>
          <div className="min-w-0">
            <div className={`font-display font-extrabold text-base truncate ${rank.textColor}`}>
              {rank.displayName}
            </div>
            <div className="text-xs font-semibold text-white/85 tabular-nums">
              Level {playerLevel} / {MAX_PLAYER_LEVEL}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0 tabular-nums">
          {isMaxLevel ? (
            <div className="text-xs font-bold text-white">
              {masterPoints >= 50
                ? `${masterPoints} GM pts`
                : `${masterPoints} / 50 pts`}
            </div>
          ) : (
            <div className="text-xs font-bold text-white">
              {xp} / {neededXp} XP
            </div>
          )}
          <div className="text-[11px] text-white/75">
            {isMaxLevel
              ? masterPoints >= 50
                ? 'Grandmaster Unlimited'
                : '+1 pt every round'
              : 'Next rank climb'}
          </div>
        </div>
      </div>

      <div
        className="w-full h-2 rounded-full bg-black/35 overflow-hidden"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Rank level progress"
      >
        <div
          className="h-full rounded-full bg-white/85 transition-all duration-300"
          style={{ width: `${Math.max(4, progressPct)}%` }}
        />
      </div>
    </div>
  );
}
