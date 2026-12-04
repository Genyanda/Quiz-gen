import { useState } from 'react';
import { Coins, Gem, Sparkles, Check, Image as ImageIcon } from 'lucide-react';
import { GEM_PACKS, POWER_UPS, QUIZ_BACKGROUNDS } from '../data/shop';
import {
  GemPack,
  PowerUpId,
  QuizBackgroundId,
  UserProfile,
} from '../types/quiz';
import { GooglePayModal } from './GooglePayModal';

interface ShopScreenProps {
  user: UserProfile;
  onBuyPowerUp: (powerUpId: PowerUpId, currency: 'gold' | 'gems') => void;
  onBuyBackground: (bgId: QuizBackgroundId) => void;
  onEquipBackground: (bgId: QuizBackgroundId) => void;
  onPurchaseGemPack: (pack: GemPack, methodLabel: string) => void;
}

export function ShopScreen({
  user,
  onBuyPowerUp,
  onBuyBackground,
  onEquipBackground,
  onPurchaseGemPack,
}: ShopScreenProps) {
  const [recentBuyId, setRecentBuyId] = useState<string | null>(null);
  const [checkoutPack, setCheckoutPack] = useState<GemPack | null>(null);
  const [purchaseNotice, setPurchaseNotice] = useState<string | null>(null);

  const handleBuyPowerUp = (powerUpId: PowerUpId, currency: 'gold' | 'gems') => {
    onBuyPowerUp(powerUpId, currency);
    setRecentBuyId(`${powerUpId}_${currency}`);
    window.setTimeout(() => {
      setRecentBuyId((curr) =>
        curr === `${powerUpId}_${currency}` ? null : curr
      );
    }, 900);
  };

  const handleGooglePaySuccess = (pack: GemPack, methodLabel: string) => {
    setCheckoutPack(null);
    onPurchaseGemPack(pack, methodLabel);
    setPurchaseNotice(`Added +${pack.gems} Gems via ${methodLabel}.`);
    window.setTimeout(() => setPurchaseNotice(null), 4000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-bouncy-enter">
      {/* Header & Live Wallet */}
      <section className="glass rounded-[26px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-300 mb-1">
            Quiz gen Armory · Gold, Gems &amp; Arena Themes
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
            Power-Up &amp; Gem Shop
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-black/30 border border-amber-300/35 px-4 py-2.5 flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-semibold text-slate-300 leading-none">
                Gold
              </div>
              <div className="font-display font-extrabold text-lg text-white tabular-nums leading-tight">
                {user.wallet.gold}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-black/30 border border-cyan-300/40 px-4 py-2.5 flex items-center gap-2.5">
            <Gem className="w-5 h-5 text-cyan-300 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-semibold text-slate-300 leading-none">
                Gems
              </div>
              <div className="font-display font-extrabold text-lg text-white tabular-nums leading-tight">
                {user.wallet.gems}
              </div>
            </div>
          </div>
        </div>
      </section>

      {purchaseNotice && (
        <div
          role="status"
          className="glass rounded-2xl px-4 py-3 border border-emerald-400/45 text-sm font-semibold text-emerald-200 flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
          <span>{purchaseNotice}</span>
        </div>
      )}

      {/* Section 1: Buy Gems with Google Pay */}
      <section className="glass rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Gem className="w-5 h-5 text-cyan-300" aria-hidden="true" />
              <span>Gem Packs · Google Pay</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Top up Gems with Google Pay (Test Mode) for discounted power-ups and exclusive quiz backgrounds
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {GEM_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="rounded-2xl bg-black/25 border border-cyan-300/25 p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-base text-white">
                    {pack.name}
                  </span>
                  {pack.tag && (
                    <span className="text-[11px] font-bold text-cyan-200">
                      {pack.tag}
                    </span>
                  )}
                </div>
                <div className="font-display font-extrabold text-2xl text-cyan-200 tabular-nums flex items-center gap-1.5">
                  <Gem className="w-5 h-5 text-cyan-300" aria-hidden="true" />
                  <span>+{pack.gems} Gems</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutPack(pack)}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-neutral-950 hover:bg-neutral-900 border border-white/25 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-all tabular-nums"
              >
                <span className="inline-flex items-center gap-0.5 font-extrabold">
                  <span className="text-blue-400">G</span>
                  <span>Pay</span>
                </span>
                <span className="text-white/40" aria-hidden="true">·</span>
                <span>${pack.priceUsd}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Quiz Backgrounds (Purchased with Gems) */}
      <section className="glass rounded-[26px] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-emerald-300" aria-hidden="true" />
            <span>Quiz Arena Backgrounds</span>
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Unlock custom atmospheres with Gems and equip them behind your live quiz rounds
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {QUIZ_BACKGROUNDS.map((bg) => {
            const owned = user.ownedBackgrounds.includes(bg.id);
            const equipped = user.equippedBackground === bg.id;
            const canAfford = user.wallet.gems >= bg.gemCost;

            return (
              <div
                key={bg.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                  equipped
                    ? 'border-white/80 glass-strong'
                    : 'border-white/15 bg-black/25'
                }`}
              >
                <div
                  className="h-24 w-full relative border-b border-white/15"
                  style={{
                    backgroundImage: bg.patternCss
                      ? `${bg.patternCss}, ${bg.previewGradient}`
                      : bg.previewGradient,
                    backgroundSize: bg.id === 'observatory' ? '20px 20px, cover' : bg.id === 'aurora' ? '18px 18px, cover' : 'cover',
                  }}
                >
                  {equipped && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-black/60 text-emerald-200 text-[11px] font-bold">
                      Equipped
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-display font-bold text-sm text-white">
                      {bg.name}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      {bg.description}
                    </p>
                  </div>

                  {owned ? (
                    <button
                      type="button"
                      disabled={equipped}
                      onClick={() => onEquipBackground(bg.id)}
                      className={`w-full min-h-[40px] rounded-xl text-xs font-bold border transition-colors ${
                        equipped
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 cursor-default'
                          : 'bg-white/15 hover:bg-white/25 border-white/25 text-white cursor-pointer'
                      }`}
                    >
                      {equipped ? 'Active' : 'Equip'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyBackground(bg.id)}
                      className={`w-full min-h-[40px] rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 tabular-nums transition-all ${
                        canAfford
                          ? 'bg-cyan-400/20 hover:bg-cyan-400/30 border-cyan-300/45 text-cyan-100 cursor-pointer active:scale-95'
                          : 'bg-black/30 border-white/10 text-slate-400 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <Gem className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                      <span>Buy · {bg.gemCost} Gems</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Power-Ups + Earning Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {POWER_UPS.map((item) => {
            const owned = user.inventory[item.id] ?? 0;
            const canAffordGold = user.wallet.gold >= item.goldCost;
            const canAffordGems = user.wallet.gems >= item.gemCost;
            const boughtWithGold = recentBuyId === `${item.id}_gold`;
            const boughtWithGems = recentBuyId === `${item.id}_gems`;

            return (
              <article
                key={item.id}
                className="glass rounded-[26px] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 grid place-items-center text-2xl shrink-0">
                      {item.badgeEmoji}
                    </div>
                    <span className="text-xs font-bold text-slate-200 tabular-nums">
                      Owned: <span className="text-white">{owned}</span>
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-lg text-white">
                      {item.name}
                    </h2>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/12">
                  <button
                    type="button"
                    disabled={!canAffordGold}
                    onClick={() => handleBuyPowerUp(item.id, 'gold')}
                    className={`min-h-[46px] px-3 rounded-2xl border text-sm font-bold flex items-center justify-center gap-1.5 tabular-nums transition-all ${
                      canAffordGold
                        ? 'bg-amber-400/20 hover:bg-amber-400/30 border-amber-300/45 text-amber-100 cursor-pointer active:scale-95'
                        : 'bg-black/25 border-white/10 text-slate-400 cursor-not-allowed opacity-60'
                    }`}
                  >
                    {boughtWithGold ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Coins className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                        <span>{item.goldCost}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!canAffordGems}
                    onClick={() => handleBuyPowerUp(item.id, 'gems')}
                    className={`min-h-[46px] px-3 rounded-2xl border text-sm font-bold flex items-center justify-center gap-1.5 tabular-nums transition-all ${
                      canAffordGems
                        ? 'bg-cyan-400/20 hover:bg-cyan-400/30 border-cyan-300/45 text-cyan-100 cursor-pointer active:scale-95'
                        : 'bg-black/25 border-white/10 text-slate-400 cursor-not-allowed opacity-60'
                    }`}
                  >
                    {boughtWithGems ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Gem className="w-4 h-4 text-cyan-300 shrink-0" aria-hidden="true" />
                        <span>{item.gemCost}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <aside className="lg:col-span-4 space-y-4">
          <div className="glass rounded-[26px] p-5 space-y-4">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Earning Guide</span>
            </h2>

            <div className="space-y-3">
              <div className="rounded-2xl bg-black/25 border border-amber-300/20 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
                  <Coins className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>Gold Coins</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Earned on every correct answer, round finish, and daily streak
                  check-ins. Save up to buy power-ups without spending Gems.
                </p>
              </div>

              <div className="rounded-2xl bg-black/25 border border-cyan-300/25 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
                  <Gem className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                  <span>Rare Gems</span>
                </div>
                <ul className="text-xs text-slate-200 space-y-1 pt-1">
                  <li>+1 Gem · Reach a 5+ streak</li>
                  <li>+1 Gem · 80%+ round accuracy (5+ Qs)</li>
                  <li>+2 Gems · Perfect 100% round (5+ Qs)</li>
                  <li>+1 to +3 Gems · Day 3, 6 &amp; 7 login streaks</li>
                  <li>Or top up anytime via Google Pay</li>
                </ul>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {checkoutPack && (
        <GooglePayModal
          pack={checkoutPack}
          onSuccess={handleGooglePaySuccess}
          onClose={() => setCheckoutPack(null)}
        />
      )}
    </div>
  );
}
