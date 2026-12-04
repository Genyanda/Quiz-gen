import { useState } from 'react';
import { Play, Swords, ShoppingBag, Trophy, User } from 'lucide-react';
import { NavTab } from '../types/quiz';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; Icon: typeof Play }[] = [
  { id: 'play', label: 'Play', Icon: Play },
  { id: 'arena', label: 'Arena', Icon: Swords },
  { id: 'shop', label: 'Shop', Icon: ShoppingBag },
  { id: 'ranks', label: 'Ranks', Icon: Trophy },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  const [bouncingId, setBouncingId] = useState<NavTab | null>(null);
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeTab)
  );

  const handleTap = (id: NavTab) => {
    setBouncingId(id);
    onSelectTab(id);
    window.setTimeout(() => {
      setBouncingId((curr) => (curr === id ? null : curr));
    }, 520);
  };

  return (
    <div className="md:hidden fixed left-1/2 -translate-x-1/2 bottom-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-24px)] max-w-[440px] z-50">
      <nav
        aria-label="Mobile navigation"
        className="relative grid grid-cols-5 p-1.5 rounded-[26px] glass-strong"
      >
        {/* Sliding Liquid Glass Pill */}
        <div
          aria-hidden="true"
          className="absolute top-1.5 left-1.5 h-[calc(100%-12px)] rounded-[20px] pointer-events-none transition-transform duration-500"
          style={{
            width: 'calc((100% - 12px) / 5)',
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
            background:
              'linear-gradient(145deg, rgba(255, 255, 255, 0.30), rgba(255, 255, 255, 0.10))',
            border: '1px solid rgba(255, 255, 255, 0.42)',
            boxShadow:
              '0 6px 18px rgba(0, 0, 0, 0.22), inset 0 1.5px 2px rgba(255, 255, 255, 0.55)',
          }}
        />

        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          const isBouncing = bouncingId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleTap(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 min-h-[48px] py-1.5 px-1 rounded-[20px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                isActive ? 'text-white' : 'text-slate-200/70'
              }`}
            >
              <span
                className={`transition-transform duration-300 ${
                  isActive ? 'scale-110 -translate-y-0.5' : ''
                } ${isBouncing ? 'animate-icon-bounce' : ''}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
