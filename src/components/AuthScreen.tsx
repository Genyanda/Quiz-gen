import { useState, FormEvent } from 'react';
import { ArrowRight, UserPlus, Users, Sparkles } from 'lucide-react';
import { BASE_IQ, getTimeGreeting } from '../data/levels';
import { AVATAR_OPTIONS, SEASONS } from '../data/seasons';
import { STARTER_INVENTORY, STARTER_WALLET } from '../data/shop';
import { SeasonId, UserProfile } from '../types/quiz';
import { GoogleSignInButton } from './GoogleSignInButton';

interface AuthScreenProps {
  season: SeasonId;
  existingUsers: UserProfile[];
  onAuthenticate: (profile: UserProfile) => void;
  onGuestPlay: () => void;
  onGoogleSignIn: () => void;
  googleLoading: boolean;
  googleError: string | null;
}

export function AuthScreen({
  season,
  existingUsers,
  onAuthenticate,
  onGuestPlay,
  onGoogleSignIn,
  googleLoading,
  googleError,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'create' | 'signin'>(
    existingUsers.length > 0 ? 'signin' : 'create'
  );
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [error, setError] = useState<string | null>(null);

  const currentSeason = SEASONS[season];
  const { greeting, emoji: timeEmoji } = getTimeGreeting();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();

    if (mode === 'create') {
      if (trimmed.length < 2) {
        setError('Please enter a player name of at least 2 characters.');
        return;
      }
      const duplicate = existingUsers.find(
        (u) => u.username.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        setError('That player name already exists. Switch to Sign In or pick another.');
        return;
      }
      const newProfile: UserProfile = {
        id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        username: trimmed,
        avatar: selectedAvatar,
        region: 'Global',
        authProvider: 'local',
        createdAt: new Date().toISOString(),
        iq: BASE_IQ,
        playerLevel: 1,
        xp: 0,
        masterPoints: 0,
        grandmasterClaimed: false,
        unlockedLevel: 1,
        completedLevels: [],
        dailyStreak: {
          currentStreak: 0,
          lastClaimDate: null,
          totalDaysClaimed: 0,
        },
        ownedBackgrounds: ['default'],
        equippedBackground: 'default',
        wallet: { ...STARTER_WALLET },
        inventory: { ...STARTER_INVENTORY },
        mpStats: {
          wins: 0,
          played: 0,
        },
        stats: {
          gamesPlayed: 0,
          bestScore: 0,
          totalScore: 0,
          totalCorrect: 0,
          totalAnswered: 0,
          bestStreak: 0,
        },
      };
      setError(null);
      onAuthenticate(newProfile);
      return;
    }

    if (trimmed.length < 2) {
      setError('Select a saved profile below or enter your player name.');
      return;
    }
    const found = existingUsers.find(
      (u) => u.username.toLowerCase() === trimmed.toLowerCase()
    );
    if (!found) {
      setError('No saved profile found with that name. Create a new profile instead.');
      return;
    }
    setError(null);
    onAuthenticate(found);
  };

  return (
    <div className="w-full max-w-5xl mx-auto my-auto py-4 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-bouncy-enter">
      {/* Left Showcase Panel */}
      <div className="lg:col-span-6 space-y-5 text-center lg:text-left px-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200/90">
          <span>
            {timeEmoji} {greeting}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentSeason.name}</span>
          <span aria-hidden="true">·</span>
          <span>Quiz gen</span>
        </div>

        <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-white leading-[1.1] tracking-tight [text-wrap:balance]">
          Climb IQ levels in seasonal liquid glass.
        </h1>

        <p className="text-base text-slate-200/80 max-w-lg mx-auto lg:mx-0 leading-relaxed">
          Progress along a Duolingo-style IQ path, claim daily login streak rewards,
          unlock custom quiz backgrounds with Gems, and challenge friends in Party Mode.
        </p>

        <div className="hidden sm:grid grid-cols-3 gap-3 pt-2 max-w-lg mx-auto lg:mx-0">
          <div className="glass rounded-2xl p-3.5 text-left">
            <div className="font-display font-bold text-xl text-white tabular-nums">10</div>
            <div className="text-xs text-slate-300 mt-0.5">IQ mastery levels</div>
          </div>
          <div className="glass rounded-2xl p-3.5 text-left">
            <div className="font-display font-bold text-xl text-white tabular-nums">7-Day</div>
            <div className="text-xs text-slate-300 mt-0.5">Streak reward ladder</div>
          </div>
          <div className="glass rounded-2xl p-3.5 text-left">
            <div className="font-display font-bold text-xl text-white tabular-nums">5</div>
            <div className="text-xs text-slate-300 mt-0.5">Quiz backgrounds</div>
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-6 w-full max-w-md mx-auto">
        <div className="glass-strong rounded-[28px] p-6 sm:p-7">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-14 h-14 rounded-2xl accent-badge grid place-items-center text-2xl shrink-0">
              {currentSeason.emoji}
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-white">
                {mode === 'create' ? 'Join Quiz gen' : 'Welcome Back'}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Save your IQ growth, daily streak, and unlocked backgrounds
              </p>
            </div>
          </div>

          <div className="mb-4 space-y-2.5">
            <GoogleSignInButton
              onClick={onGoogleSignIn}
              loading={googleLoading}
              label="Sign in with Google"
            />
            {googleError && (
              <div
                role="alert"
                className="rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-100 bg-rose-500/25 border border-rose-400/40"
              >
                {googleError}
              </div>
            )}
            <div className="flex items-center gap-3 pt-1">
              <div className="h-px flex-1 bg-white/15" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300/80">
                or local profile
              </span>
              <div className="h-px flex-1 bg-white/15" />
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-black/25 border border-white/15 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setError(null);
              }}
              className={`min-h-[42px] rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'create'
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>New Player</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`min-h-[42px] rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Saved ({existingUsers.length})</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-100 bg-rose-500/25 border border-rose-400/40"
            >
              {error}
            </div>
          )}

          {mode === 'signin' && existingUsers.length > 0 && (
            <div className="mb-4 space-y-2 max-h-44 overflow-y-auto pr-1">
              {existingUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onAuthenticate(u)}
                  className="w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl bg-black/25 hover:bg-white/15 border border-white/15 flex items-center justify-between transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-white/10 grid place-items-center text-xl shrink-0">
                      {u.avatar}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate">{u.username}</div>
                      <div className="text-xs text-slate-300 tabular-nums">
                        IQ {u.iq} · Level {u.unlockedLevel} · {u.dailyStreak.currentStreak}d streak
                        {u.authProvider === 'google' ? ' · Google' : ''}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-username"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                {mode === 'create' ? 'Player Name' : 'Or sign in by name'}
              </label>
              <input
                id="auth-username"
                type="text"
                maxLength={20}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={mode === 'create' ? 'e.g. FrostyFox' : 'Enter saved name'}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-black/30 border border-white/20 text-white placeholder:text-slate-400 text-sm font-semibold focus:outline-none focus:border-white/55 transition-colors"
              />
            </div>

            {mode === 'create' && (
              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-2">
                  Pick Avatar
                </span>
                <div className="grid grid-cols-6 gap-2">
                  {AVATAR_OPTIONS.map((emoji) => {
                    const selected = selectedAvatar === emoji;
                    return (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setSelectedAvatar(emoji)}
                        aria-label={`Select avatar ${emoji}`}
                        aria-pressed={selected}
                        className={`min-h-[44px] rounded-xl text-xl grid place-items-center border transition-transform cursor-pointer ${
                          selected
                            ? 'bg-white/25 border-white scale-105'
                            : 'bg-black/25 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        {emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl accent-btn text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform border border-white/30"
            >
              <span>{mode === 'create' ? 'Create & Start Playing' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-3 pt-3 border-t border-white/15">
            <button
              type="button"
              onClick={onGuestPlay}
              className="w-full min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Quick Play as Guest</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
