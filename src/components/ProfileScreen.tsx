import { useState, FormEvent } from 'react';
import {
  LogOut,
  Check,
  Sparkles,
  Brain,
  Flame,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';
import { getIqRankTitle } from '../data/levels';
import { AVATAR_OPTIONS, SEASON_LIST } from '../data/seasons';
import { QUIZ_BACKGROUNDS } from '../data/shop';
import { QuizBackgroundId, SeasonId, UserProfile } from '../types/quiz';
import { GoogleSignInButton } from './GoogleSignInButton';
import { RankBadge } from './RankBadge';

const REGION_OPTIONS = [
  'Global',
  'North America',
  'South America',
  'Europe',
  'Asia-Pacific',
  'Africa',
  'Middle East',
];

interface ProfileScreenProps {
  user: UserProfile;
  season: SeasonId;
  onChangeSeason: (season: SeasonId) => void;
  onEquipBackground: (bgId: QuizBackgroundId) => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onSignOut: () => void;
  onGoogleSignIn: () => void;
  googleLoading: boolean;
  googleError: string | null;
}

export function ProfileScreen({
  user,
  season,
  onChangeSeason,
  onEquipBackground,
  onUpdateProfile,
  onSignOut,
  onGoogleSignIn,
  googleLoading,
  googleError,
}: ProfileScreenProps) {
  const [nameInput, setNameInput] = useState(user.username);
  const [avatarInput, setAvatarInput] = useState(user.avatar);
  const [regionInput, setRegionInput] = useState(user.region || 'Global');
  const [savedNotice, setSavedNotice] = useState(false);

  const accuracy =
    user.stats.totalAnswered > 0
      ? Math.round((user.stats.totalCorrect / user.stats.totalAnswered) * 100)
      : 0;

  const iqRank = getIqRankTitle(user.iq);
  const ownedBgs = QUIZ_BACKGROUNDS.filter((bg) =>
    user.ownedBackgrounds.includes(bg.id)
  );
  const isGoogleUser = user.authProvider === 'google';

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned.length < 2) return;
    onUpdateProfile({
      ...user,
      username: cleaned,
      avatar: avatarInput,
      region: regionInput,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-bouncy-enter">
      {/* Left: Profile Editor & Stats */}
      <div className="lg:col-span-6 space-y-5">
        <section className="glass rounded-[26px] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 grid place-items-center text-3xl shrink-0 overflow-hidden">
                {user.photoUrl ? (
                  <img
                    src={user.photoUrl}
                    alt={user.username}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user.avatar
                )}
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-xl text-white truncate">
                  {user.username}
                </h1>
                <p className="text-xs text-cyan-200 font-semibold truncate">
                  {iqRank} ·{' '}
                  {isGoogleUser
                    ? user.email ?? 'Google Account'
                    : user.isGuest
                    ? 'Guest Player'
                    : 'Saved Profile'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-bold text-slate-100 flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isGoogleUser ? 'Sign Out' : 'Switch Player'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-black/25 border border-white/15 p-3.5 space-y-2.5">
            {isGoogleUser ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-300 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">
                      Google Sign-In Active
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">
                      {user.email ?? 'Cloud progress synced'}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                  Synced
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">
                      Sign in with Google
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Save your IQ, Gold, Gems, and streak to your Google account
                    </div>
                  </div>
                </div>
                <GoogleSignInButton
                  onClick={onGoogleSignIn}
                  loading={googleLoading}
                  label="Link & Sync with Google"
                />
                {googleError && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-rose-200 bg-rose-500/20 border border-rose-400/35 rounded-xl px-3 py-2"
                  >
                    {googleError}
                  </p>
                )}
              </>
            )}
          </div>

          <RankBadge
            playerLevel={user.playerLevel}
            xp={user.xp}
            masterPoints={user.masterPoints}
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-black/25 border border-cyan-300/25 p-3">
              <div className="text-[11px] text-cyan-200 flex items-center gap-1">
                <Brain className="w-3 h-3" aria-hidden="true" />
                <span>IQ</span>
              </div>
              <div className="font-display font-bold text-lg text-white tabular-nums mt-0.5">
                {user.iq}
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-orange-300/25 p-3">
              <div className="text-[11px] text-orange-200 flex items-center gap-1">
                <Flame className="w-3 h-3" aria-hidden="true" />
                <span>Login Streak</span>
              </div>
              <div className="font-display font-bold text-lg text-white tabular-nums mt-0.5">
                {user.dailyStreak.currentStreak}d
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/12 p-3">
              <div className="text-[11px] text-slate-300">Best Score</div>
              <div className="font-display font-bold text-lg text-white tabular-nums mt-0.5">
                {user.stats.bestScore}
              </div>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/12 p-3">
              <div className="text-[11px] text-slate-300">Accuracy</div>
              <div className="font-display font-bold text-lg text-emerald-300 tabular-nums mt-0.5">
                {accuracy}%
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4 pt-3 border-t border-white/15">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={20}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-black/30 border border-white/20 text-white text-sm font-semibold focus:outline-none focus:border-white/55"
              />
            </div>

            <div>
              <label
                htmlFor="profile-region"
                className="block text-xs font-semibold text-slate-300 mb-1.5"
              >
                World Region
              </label>
              <select
                id="profile-region"
                value={regionInput}
                onChange={(e) => setRegionInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-black/40 border border-white/20 text-white text-sm font-semibold focus:outline-none focus:border-white/55"
              >
                {REGION_OPTIONS.map((reg) => (
                  <option key={reg} value={reg} className="bg-slate-900 text-white">
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-300 mb-2">
                Avatar
              </span>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_OPTIONS.map((emoji) => {
                  const selected = avatarInput === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setAvatarInput(emoji)}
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

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-2xl accent-btn text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer border border-white/30"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Profile Saved</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Right: Owned Quiz Backgrounds + Seasonal Liquid Themes */}
      <div className="lg:col-span-6 space-y-5">
        <section className="glass rounded-[26px] p-5 sm:p-6 space-y-3">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            <span>Your Quiz Backgrounds ({ownedBgs.length})</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ownedBgs.map((bg) => {
              const equipped = user.equippedBackground === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onEquipBackground(bg.id)}
                  className={`min-h-[60px] p-3 rounded-2xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    equipped
                      ? 'glass-strong border-white/75'
                      : 'bg-black/25 border-white/15 hover:bg-white/10'
                  }`}
                  style={{ backgroundImage: bg.previewGradient }}
                >
                  <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
                    {bg.name}
                  </span>
                  {equipped && (
                    <Check className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="glass rounded-[26px] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Seasonal Liquid Themes</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Changes ambient glass gradients, orbs, and live canvas particles
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SEASON_LIST.map((item) => {
              const active = item.id === season;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeSeason(item.id)}
                  aria-pressed={active}
                  className={`min-h-[72px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    active
                      ? 'glass-strong border-white/75 -translate-y-0.5'
                      : 'bg-black/25 border-white/15 hover:bg-white/10'
                  }`}
                  style={{ backgroundImage: item.bannerGradient }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-200/80 truncate">
                        {item.particleKind} effects
                      </div>
                    </div>
                  </div>
                  {active && (
                    <Check className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
