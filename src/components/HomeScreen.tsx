import { useState } from 'react';
import {
  Play,
  Users,
  Brain,
  Coins,
  Gem,
  ShoppingBag,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { CATEGORIES } from '../data/questions';
import {
  getIqRankTitle,
  getTimeGreeting,
} from '../data/levels';
import { SEASONS } from '../data/seasons';
import { POWER_UPS, QUIZ_BACKGROUNDS } from '../data/shop';
import { CategoryId, QuizLevel, SeasonId, UserProfile } from '../types/quiz';
import { DailyRewardsCard } from './DailyRewardsCard';
import { LevelPath } from './LevelPath';
import { RankBadge } from './RankBadge';

interface HomeScreenProps {
  season: SeasonId;
  user: UserProfile;
  onStartLevel: (level: QuizLevel) => void;
  onStartSolo: (category: CategoryId, questionCount: number) => void;
  onClaimDaily: () => void;
  onGoToParty: () => void;
  onGoToShop: () => void;
}

const QUESTION_COUNTS = [5, 10, 15];

export function HomeScreen({
  season,
  user,
  onStartLevel,
  onStartSolo,
  onClaimDaily,
  onGoToParty,
  onGoToShop,
}: HomeScreenProps) {
  const [playTab, setPlayTab] = useState<'levels' | 'custom'>('levels');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('seasonal');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const currentSeason = SEASONS[season];
  const { greeting, emoji: timeEmoji } = getTimeGreeting();
  const iqRank = getIqRankTitle(user.iq);
  const equippedBg = QUIZ_BACKGROUNDS.find(
    (b) => b.id === user.equippedBackground
  );
  const accuracy =
    user.stats.totalAnswered > 0
      ? Math.round((user.stats.totalCorrect / user.stats.totalAnswered) * 100)
      : 0;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5 animate-bouncy-enter">
      {/* Time-of-Day Greeting Banner */}
      <section
        className="glass rounded-[26px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundImage: currentSeason.bannerGradient }}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-200">
            <span>
              {timeEmoji} {greeting}
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentSeason.name}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">IQ {user.iq} ({iqRank})</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight [text-wrap:balance]">
            {greeting}, {user.username}!
          </h1>
          <p className="text-sm text-slate-200/85 max-w-xl">
            {user.completedLevels.length === 0
              ? 'Start Level 1 on your IQ path to unlock new stages and boost your brain rank.'
              : `You’ve mastered ${user.completedLevels.length} level${
                  user.completedLevels.length === 1 ? '' : 's'
                } so far — keep your daily streak glowing!`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="glass rounded-2xl px-4 py-2.5 text-center">
            <div className="text-[11px] font-semibold text-slate-300">IQ Score</div>
            <div className="font-display font-extrabold text-2xl text-cyan-200 tabular-nums">
              {user.iq}
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 grid place-items-center text-3xl">
            {currentSeason.emoji}
          </div>
        </div>
      </section>

      {/* Daily Streak & Login Rewards */}
      <DailyRewardsCard streak={user.dailyStreak} onClaimDaily={onClaimDaily} />

      {/* Main Grid: Duolingo-style Level Path / Custom Play + Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Mode Switcher: IQ Level Path vs Custom Practice */}
          <div className="inline-flex p-1 rounded-2xl glass">
            <button
              type="button"
              onClick={() => setPlayTab('levels')}
              className={`min-h-[42px] px-5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                playTab === 'levels'
                  ? 'bg-white/22 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Brain className="w-4 h-4 text-cyan-300" aria-hidden="true" />
              <span>IQ Level Path</span>
            </button>
            <button
              type="button"
              onClick={() => setPlayTab('custom')}
              className={`min-h-[42px] px-5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                playTab === 'custom'
                  ? 'bg-white/22 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Free Play Topics</span>
            </button>
          </div>

          {playTab === 'levels' ? (
            <LevelPath
              unlockedLevel={user.unlockedLevel}
              completedLevels={user.completedLevels}
              currentIq={user.iq}
              onSelectLevel={onStartLevel}
            />
          ) : (
            <section className="glass rounded-[26px] p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-lg text-white">
                  Choose a Topic
                </h2>
                <span className="text-xs font-semibold text-slate-300">
                  6 decks available
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      aria-pressed={isSelected}
                      className={`min-h-[108px] rounded-2xl p-4 text-left border transition-all cursor-pointer active:scale-[0.97] flex flex-col justify-between ${
                        isSelected
                          ? 'glass-strong border-white/70 -translate-y-0.5'
                          : 'bg-black/20 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {cat.emoji}
                      </span>
                      <div className="mt-3">
                        <div className="font-display font-bold text-sm sm:text-base text-white leading-snug">
                          {cat.name}
                        </div>
                        <div className="text-xs text-slate-300/85 mt-0.5 line-clamp-2">
                          {cat.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-2">
                    Round Length
                  </span>
                  <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-black/25 border border-white/15">
                    {QUESTION_COUNTS.map((count) => {
                      const active = questionCount === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setQuestionCount(count)}
                          className={`min-h-[40px] px-4 rounded-xl text-sm font-bold tabular-nums transition-all cursor-pointer ${
                            active
                              ? 'bg-white/25 text-white shadow-sm'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {count} Qs
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartSolo(selectedCategory, questionCount)}
                  className="min-h-[52px] px-7 rounded-2xl accent-btn text-white font-display font-bold text-base flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.97] transition-transform border border-white/30 whitespace-nowrap shrink-0"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>Start Solo Quiz</span>
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Right: Player Snapshot, Rank, Bag, Background & Arena */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="glass rounded-[26px] p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 grid place-items-center text-2xl shrink-0">
                {user.avatar}
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-base text-white truncate">
                  {user.username}
                </div>
                <div className="text-xs text-cyan-200 font-semibold">
                  {iqRank} · {accuracy}% accuracy
                </div>
              </div>
            </div>

            <RankBadge
              playerLevel={user.playerLevel}
              xp={user.xp}
              masterPoints={user.masterPoints}
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-black/25 border border-amber-300/25 p-3">
                <div className="flex items-center gap-1.5 text-xs text-amber-200">
                  <Coins className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>Gold</span>
                </div>
                <div className="font-display font-bold text-xl text-white tabular-nums mt-1">
                  {user.wallet.gold}
                </div>
              </div>

              <div className="rounded-2xl bg-black/25 border border-cyan-300/25 p-3">
                <div className="flex items-center gap-1.5 text-xs text-cyan-200">
                  <Gem className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Gems</span>
                </div>
                <div className="font-display font-bold text-xl text-white tabular-nums mt-1">
                  {user.wallet.gems}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
                <span>Power-Up Bag</span>
                <button
                  type="button"
                  onClick={onGoToShop}
                  className="text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Shop</span>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {POWER_UPS.map((p) => (
                  <div
                    key={p.id}
                    title={p.name}
                    className="rounded-xl bg-black/25 border border-white/12 p-2 text-center"
                  >
                    <div className="text-base leading-none">{p.badgeEmoji}</div>
                    <div className="font-display font-bold text-xs text-white tabular-nums mt-1">
                      ×{user.inventory[p.id] ?? 0}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Quiz Background */}
            <div className="pt-2 border-t border-white/12 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-300">Quiz Background</div>
                  <div className="text-xs font-bold text-white truncate">
                    {equippedBg?.name ?? 'Classic Frosted Glass'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoToShop}
                className="text-xs font-bold text-cyan-300 hover:text-cyan-200 shrink-0 cursor-pointer"
              >
                Change
              </button>
            </div>
          </div>

          <div className="glass rounded-[26px] p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-white">
              Compete Worldwide
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Battle real players worldwide in the Global Arena or host a 2–4 player Party Match.
              Wins grant bonus XP, Gold, and Gems!
            </p>
            <button
              type="button"
              onClick={onGoToParty}
              className="w-full min-h-[46px] rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Enter Arena &amp; Party</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
