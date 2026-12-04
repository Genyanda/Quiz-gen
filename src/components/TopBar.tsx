import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, Check, Coins, Gem } from 'lucide-react';
import { SEASON_LIST, SEASONS } from '../data/seasons';
import { NavTab, SeasonId, UserProfile } from '../types/quiz';

interface TopBarProps {
  season: SeasonId;
  onChangeSeason: (season: SeasonId) => void;
  muted: boolean;
  onToggleMute: () => void;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  user: UserProfile | null;
  inGame: boolean;
}

const DESKTOP_TABS: { id: NavTab; label: string }[] = [
  { id: 'play', label: 'Play' },
  { id: 'arena', label: 'Arena' },
  { id: 'shop', label: 'Shop' },
  { id: 'ranks', label: 'Ranks' },
  { id: 'profile', label: 'Profile' },
];

export function TopBar({
  season,
  onChangeSeason,
  muted,
  onToggleMute,
  activeTab,
  onSelectTab,
  user,
  inGame,
}: TopBarProps) {
  const [seasonOpen, setSeasonOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const currentSeason = SEASONS[season];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSeasonOpen(false);
      }
    };
    if (seasonOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [seasonOpen]);

  return (
    <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 py-2 mb-4 relative z-40">
      {/* Zone 1: Brand Wordmark */}
      <button
        type="button"
        onClick={() => !inGame && user && onSelectTab('play')}
        className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-white/70 rounded-xl"
      >
        <span className="w-9 h-9 rounded-xl accent-badge grid place-items-center text-lg shadow-lg">
          {currentSeason.emoji}
        </span>
        <span className="font-display font-extrabold text-xl tracking-tight text-white">
          Quiz gen
        </span>
      </button>

      {/* Zone 2: Desktop Navigation Links */}
      {user && !inGame && (
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-2xl glass"
        >
          {DESKTOP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer min-h-[40px] ${
                  isActive
                    ? 'bg-white/20 text-white shadow-sm'
                    : 'text-slate-200/75 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Zone 3: Wallet + Season Theme Selector + Audio Toggle */}
      <div className="flex items-center gap-2 shrink-0" ref={dropdownRef}>
        {user && (
          <button
            type="button"
            disabled={inGame}
            onClick={() => !inGame && onSelectTab('shop')}
            aria-label={`Wallet: ${user.wallet.gold} Gold and ${user.wallet.gems} Gems`}
            className={`glass min-h-[44px] px-3 rounded-2xl text-xs sm:text-sm font-bold text-white flex items-center gap-2.5 whitespace-nowrap shrink-0 tabular-nums ${
              inGame ? 'cursor-default' : 'cursor-pointer active:scale-95 transition-transform'
            }`}
          >
            <span className="flex items-center gap-1 text-amber-200">
              <Coins className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>{user.wallet.gold}</span>
            </span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="flex items-center gap-1 text-cyan-200">
              <Gem className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
              <span>{user.wallet.gems}</span>
            </span>
          </button>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setSeasonOpen((v) => !v)}
            aria-expanded={seasonOpen}
            aria-label="Choose seasonal theme"
            className="glass min-h-[44px] px-3 rounded-2xl text-sm font-semibold text-white flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span className="hidden lg:inline">{currentSeason.shortName}</span>
            <span aria-hidden="true">{currentSeason.emoji}</span>
          </button>

          {seasonOpen && (
            <div
              role="menu"
              aria-label="Seasonal themes"
              className="absolute right-0 mt-2 w-60 rounded-2xl glass-strong p-2 shadow-2xl z-50 animate-bouncy-enter"
            >
              <div className="px-2.5 py-1.5 text-xs font-semibold text-slate-300">
                Seasonal Atmosphere
              </div>
              <div className="space-y-1">
                {SEASON_LIST.map((item) => {
                  const selected = item.id === season;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onChangeSeason(item.id);
                        setSeasonOpen(false);
                      }}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center justify-between text-left text-sm font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white/20 text-white'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 whitespace-nowrap">
                        <span aria-hidden="true">{item.emoji}</span>
                        <span>{item.name}</span>
                      </span>
                      {selected && <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="glass min-w-[44px] min-h-[44px] rounded-2xl grid place-items-center text-white cursor-pointer active:scale-95 transition-transform"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-slate-300" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 text-emerald-300" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
