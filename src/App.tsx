import { useEffect, useState, useCallback } from 'react';
import { ArenaScreen } from './components/ArenaScreen';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { EmojiStage } from './components/EmojiStage';
import { GrandmasterModal } from './components/GrandmasterModal';
import { HomeScreen } from './components/HomeScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SeasonCanvas } from './components/SeasonCanvas';
import { ShopScreen } from './components/ShopScreen';
import { TopBar } from './components/TopBar';
import {
  BASE_IQ,
  DAILY_REWARD_TIERS,
  getLocalDateKey,
  getYesterdayDateKey,
  QUIZ_LEVELS,
} from './data/levels';
import { applyRoundRankProgression } from './data/ranks';
import { SEASONS } from './data/seasons';
import {
  calculateRoundRewards,
  POWER_UPS,
  QUIZ_BACKGROUNDS,
  STARTER_INVENTORY,
  STARTER_WALLET,
} from './data/shop';
import {
  CategoryId,
  FloatingEmoji,
  GemPack,
  LeaderboardEntry,
  MultiplayerMatch,
  MultiplayerMatchPlayer,
  NavTab,
  PlayerConfig,
  PowerUpId,
  QuizBackgroundId,
  QuizLevel,
  QuizResultSummary,
  QuizSessionConfig,
  SeasonId,
  UserProfile,
} from './types/quiz';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  createGoogleProfileDefaults,
  GoogleAuthCancelledError,
  loadRemoteUserProfile,
  saveRemoteUserProfile,
  signInWithGooglePopup,
  signOutGoogle,
  subscribeToGoogleAuth,
} from './utils/googleAuth';
import { soundEngine } from './utils/sound';
import {
  addLeaderboardEntries,
  clearLeaderboard,
  loadActiveUser,
  loadLeaderboard,
  loadMuted,
  loadSeason,
  loadUsers,
  saveMuted,
  saveSeason,
  setActiveUserId,
  upsertUser,
} from './utils/storage';

type ViewStage = 'lobby' | 'playing' | 'results';

export default function App() {
  const [season, setSeason] = useState<SeasonId>(() => loadSeason());
  const [muted, setMuted] = useState<boolean>(() => {
    const initial = loadMuted();
    soundEngine.setMuted(initial);
    return initial;
  });

  const [users, setUsers] = useState<UserProfile[]>(() => loadUsers());
  const [activeUser, setActiveUser] = useState<UserProfile | null>(() =>
    loadActiveUser()
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );

  const [activeTab, setActiveTab] = useState<NavTab>('play');
  const [viewStage, setViewStage] = useState<ViewStage>('lobby');
  const [activeSession, setActiveSession] = useState<QuizSessionConfig | null>(
    null
  );
  const [lastResult, setLastResult] = useState<QuizResultSummary | null>(null);
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [grandmasterCelebratePts, setGrandmasterCelebratePts] = useState<
    number | null
  >(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-season', season);
    saveSeason(season);
  }, [season]);

  const burstEmojis = useCallback(
    (count = 7) => {
      const pool = SEASONS[season].celebrationEmojis;
      const batch: FloatingEmoji[] = Array.from({ length: count }, (_, idx) => ({
        id: `em_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        emoji: pool[Math.floor(Math.random() * pool.length)],
        leftPercent: 12 + Math.random() * 76,
        driftX: Math.round((Math.random() - 0.5) * 48),
        driftEnd: Math.round((Math.random() - 0.5) * 90),
        rot: Math.round((Math.random() - 0.5) * 40),
      }));

      setFloatingEmojis((prev) => [...prev.slice(-18), ...batch]);
      window.setTimeout(() => {
        const ids = new Set(batch.map((b) => b.id));
        setFloatingEmojis((prev) => prev.filter((item) => !ids.has(item.id)));
      }, 1750);
    },
    [season]
  );

  const persistUserUpdate = useCallback((updated: UserProfile) => {
    setActiveUser(updated);
    if (!updated.isGuest) {
      setUsers(upsertUser(updated));
    }
    if (updated.authProvider === 'google' && updated.googleUid) {
      void saveRemoteUserProfile(updated.googleUid, updated).catch((err) => {
        console.error('Failed to sync profile to cloud:', err);
      });
    }
  }, []);

  const activateGoogleUser = useCallback(
    async (fbUser: FirebaseUser, carryOverSource?: UserProfile | null) => {
      const googleProfileId = `google_${fbUser.uid}`;
      const localExisting = loadUsers().find((u) => u.id === googleProfileId);
      const fallbackAvatar = carryOverSource?.avatar || SEASONS[season].emoji;

      let remoteProfile: UserProfile | null = null;
      try {
        remoteProfile = await loadRemoteUserProfile(fbUser, fallbackAvatar);
      } catch (err) {
        console.error('Could not load remote Google profile:', err);
      }

      let resolved: UserProfile;
      if (remoteProfile && localExisting) {
        resolved =
          localExisting.stats.gamesPlayed > remoteProfile.stats.gamesPlayed
            ? {
                ...localExisting,
                authProvider: 'google',
                googleUid: fbUser.uid,
                email: fbUser.email ?? localExisting.email,
                photoUrl: fbUser.photoURL ?? localExisting.photoUrl,
              }
            : remoteProfile;
      } else if (remoteProfile) {
        resolved = remoteProfile;
      } else if (localExisting) {
        resolved = {
          ...localExisting,
          authProvider: 'google',
          googleUid: fbUser.uid,
          email: fbUser.email ?? localExisting.email,
          photoUrl: fbUser.photoURL ?? localExisting.photoUrl,
        };
      } else if (carryOverSource && carryOverSource.authProvider !== 'google') {
        const defaults = createGoogleProfileDefaults(fbUser, fallbackAvatar);
        resolved = {
          ...carryOverSource,
          id: defaults.id,
          username:
            carryOverSource.isGuest && fbUser.displayName
              ? defaults.username
              : carryOverSource.username,
          isGuest: false,
          authProvider: 'google',
          googleUid: fbUser.uid,
          email: fbUser.email ?? undefined,
          photoUrl: fbUser.photoURL ?? undefined,
        };
      } else {
        resolved = createGoogleProfileDefaults(fbUser, fallbackAvatar);
      }

      const nextUsers = upsertUser(resolved);
      setUsers(nextUsers);
      setActiveUserId(resolved.id);
      setActiveUser(resolved);

      void saveRemoteUserProfile(fbUser.uid, resolved).catch((err) => {
        console.error('Failed to save Google profile to cloud:', err);
      });
    },
    [season]
  );

  useEffect(() => {
    const unsubscribe = subscribeToGoogleAuth((fbUser) => {
      if (!fbUser) return;
      const currentActive = loadActiveUser();
      if (currentActive && currentActive.authProvider !== 'google') {
        return;
      }
      void activateGoogleUser(fbUser, null);
    });
    return () => unsubscribe();
  }, [activateGoogleUser]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    saveMuted(next);
    if (!next) {
      soundEngine.playClick();
    }
  };

  const handleChangeSeason = (nextSeason: SeasonId) => {
    soundEngine.playClick();
    setSeason(nextSeason);
  };

  const handleAuthenticate = (profile: UserProfile) => {
    soundEngine.playClick();
    const updatedUsers = upsertUser(profile);
    setUsers(updatedUsers);
    setActiveUserId(profile.id);
    setActiveUser(profile);
    setActiveTab('play');
    setViewStage('lobby');
  };

  const handleGuestPlay = () => {
    soundEngine.playClick();
    const guest: UserProfile = {
      id: `guest_${Date.now()}`,
      username: 'Guest Player',
      avatar: SEASONS[season].emoji,
      region: 'Global',
      isGuest: true,
      authProvider: 'guest',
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
    setActiveUser(guest);
    setActiveTab('play');
    setViewStage('lobby');
  };

  const handleGoogleSignIn = async () => {
    soundEngine.playClick();
    setGoogleError(null);
    setGoogleLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      await activateGoogleUser(fbUser, activeUser);
      setViewStage('lobby');
    } catch (error) {
      if (!(error instanceof GoogleAuthCancelledError)) {
        setGoogleError(
          error instanceof Error
            ? error.message
            : 'Unable to sign in with Google right now.'
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleClaimDaily = () => {
    if (!activeUser) return;
    const today = getLocalDateKey();
    if (activeUser.dailyStreak.lastClaimDate === today) return;

    const yesterday = getYesterdayDateKey();
    const continuing = activeUser.dailyStreak.lastClaimDate === yesterday;
    const nextStreak = continuing ? activeUser.dailyStreak.currentStreak + 1 : 1;
    const dayTier = DAILY_REWARD_TIERS[(nextStreak - 1) % 7];

    const updatedInventory = { ...activeUser.inventory };
    if (dayTier.powerUpId && dayTier.powerUpQty) {
      updatedInventory[dayTier.powerUpId] =
        (updatedInventory[dayTier.powerUpId] ?? 0) + dayTier.powerUpQty;
    }

    const updated: UserProfile = {
      ...activeUser,
      dailyStreak: {
        currentStreak: nextStreak,
        lastClaimDate: today,
        totalDaysClaimed: activeUser.dailyStreak.totalDaysClaimed + 1,
      },
      wallet: {
        gold: activeUser.wallet.gold + (dayTier.gold ?? 0),
        gems: activeUser.wallet.gems + (dayTier.gems ?? 0),
      },
      inventory: updatedInventory,
    };

    soundEngine.playVictory();
    burstEmojis(10);
    persistUserUpdate(updated);
  };

  const handleBuyPowerUp = (powerUpId: PowerUpId, currency: 'gold' | 'gems') => {
    if (!activeUser) return;
    const item = POWER_UPS.find((p) => p.id === powerUpId);
    if (!item) return;

    const cost = currency === 'gold' ? item.goldCost : item.gemCost;
    if (activeUser.wallet[currency] < cost) return;

    soundEngine.playPurchase();
    const updated: UserProfile = {
      ...activeUser,
      wallet: {
        ...activeUser.wallet,
        [currency]: activeUser.wallet[currency] - cost,
      },
      inventory: {
        ...activeUser.inventory,
        [powerUpId]: (activeUser.inventory[powerUpId] ?? 0) + 1,
      },
    };
    persistUserUpdate(updated);
  };

  const handleBuyBackground = (bgId: QuizBackgroundId) => {
    if (!activeUser) return;
    const bg = QUIZ_BACKGROUNDS.find((b) => b.id === bgId);
    if (!bg || activeUser.ownedBackgrounds.includes(bgId)) return;
    if (activeUser.wallet.gems < bg.gemCost) return;

    soundEngine.playPurchase();
    burstEmojis(8);
    const updated: UserProfile = {
      ...activeUser,
      wallet: {
        ...activeUser.wallet,
        gems: activeUser.wallet.gems - bg.gemCost,
      },
      ownedBackgrounds: [...activeUser.ownedBackgrounds, bgId],
      equippedBackground: bgId,
    };
    persistUserUpdate(updated);
  };

  const handleEquipBackground = (bgId: QuizBackgroundId) => {
    if (!activeUser || !activeUser.ownedBackgrounds.includes(bgId)) return;
    soundEngine.playClick();
    persistUserUpdate({
      ...activeUser,
      equippedBackground: bgId,
    });
  };

  const handlePurchaseGemPack = (pack: GemPack) => {
    if (!activeUser) return;
    soundEngine.playPurchase();
    burstEmojis(12);
    const updated: UserProfile = {
      ...activeUser,
      wallet: {
        ...activeUser.wallet,
        gems: activeUser.wallet.gems + pack.gems,
      },
    };
    persistUserUpdate(updated);
  };

  const handleUsePowerUp = (powerUpId: PowerUpId) => {
    if (!activeUser) return;
    const currentCount = activeUser.inventory[powerUpId] ?? 0;
    if (currentCount <= 0) return;

    const updated: UserProfile = {
      ...activeUser,
      inventory: {
        ...activeUser.inventory,
        [powerUpId]: currentCount - 1,
      },
    };
    persistUserUpdate(updated);
  };

  const handleStartLevel = (level: QuizLevel) => {
    if (!activeUser || level.level > activeUser.unlockedLevel) return;
    soundEngine.playClick();
    setActiveSession({
      mode: 'solo',
      category: level.category,
      questionCount: level.questionCount,
      levelNumber: level.level,
      levelTitle: level.title,
      players: [
        {
          id: activeUser.id,
          name: activeUser.username,
          avatar: activeUser.avatar,
        },
      ],
    });
    setViewStage('playing');
  };

  const handleStartSolo = (category: CategoryId, questionCount: number) => {
    if (!activeUser) return;
    soundEngine.playClick();
    setActiveSession({
      mode: 'solo',
      category,
      questionCount,
      players: [
        {
          id: activeUser.id,
          name: activeUser.username,
          avatar: activeUser.avatar,
        },
      ],
    });
    setViewStage('playing');
  };

  const handleStartParty = (
    players: PlayerConfig[],
    category: CategoryId,
    questionsPerPlayer: number
  ) => {
    soundEngine.playClick();
    setActiveSession({
      mode: 'party',
      category,
      questionCount: players.length * questionsPerPlayer,
      players,
    });
    setViewStage('playing');
  };

  const handleLaunchMultiplayerMatch = useCallback(
    (match: MultiplayerMatch, matchPlayers: MultiplayerMatchPlayer[]) => {
      if (!activeUser) return;
      const myUid = activeUser.googleUid ?? activeUser.id;
      const meInMatch = matchPlayers.find((p) => p.uid === myUid);
      const others = matchPlayers.filter((p) => p.uid !== myUid);

      const orderedPlayers: PlayerConfig[] = [
        {
          id: myUid,
          name: meInMatch?.username ?? activeUser.username,
          avatar: meInMatch?.avatar ?? activeUser.avatar,
        },
        ...others.map((p) => ({
          id: p.uid,
          name: p.username,
          avatar: p.avatar,
        })),
      ];

      setActiveSession({
        mode: 'multiplayer',
        category: match.category,
        questionCount: match.questionCount,
        matchId: match.id,
        fixedQuestionIds: match.questionIds,
        players: orderedPlayers,
      });
      setViewStage('playing');
    },
    [activeUser]
  );

  const handleQuizComplete = (result: QuizResultSummary) => {
    const myPlayerId =
      result.mode === 'solo'
        ? activeUser?.id ?? ''
        : result.mode === 'multiplayer'
          ? activeUser?.googleUid ?? activeUser?.id ?? ''
          : 'p1';

    const rankCtx = {
      playerLevel: activeUser?.playerLevel ?? 1,
      xp: activeUser?.xp ?? 0,
      masterPoints: activeUser?.masterPoints ?? 0,
      grandmasterClaimed: activeUser?.grandmasterClaimed ?? false,
    };

    const rewards = calculateRoundRewards(
      result,
      myPlayerId,
      activeUser?.iq ?? BASE_IQ,
      activeUser?.unlockedLevel ?? 1,
      activeUser?.completedLevels ?? [],
      activeUser?.username ?? 'Player',
      rankCtx
    );

    const enrichedResult: QuizResultSummary = {
      ...result,
      rewards,
    };

    setLastResult(enrichedResult);
    setViewStage('results');

    const newEntries: LeaderboardEntry[] = result.players.map((p) => ({
      id: `lb_${Date.now()}_${p.id}_${Math.random().toString(36).slice(2, 5)}`,
      playerName: p.name,
      avatar: p.avatar,
      score: p.score,
      accuracy: p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0,
      bestStreak: p.bestStreak,
      mode: result.mode,
      category: result.category,
      season: result.season,
      playedAt: result.playedAt,
    }));
    setLeaderboard(addLeaderboardEntries(newEntries));

    if (activeUser) {
      const mySummary =
        result.mode === 'solo'
          ? result.players[0]
          : result.players.find((p) => p.id === myPlayerId) ?? result.players[0];

      if (mySummary) {
        const levelCleared =
          result.levelNumber &&
          (() => {
            const def = QUIZ_LEVELS.find((l) => l.level === result.levelNumber);
            const acc =
              mySummary.total > 0
                ? (mySummary.correct / mySummary.total) * 100
                : 0;
            return def ? acc >= def.minAccuracyToPass : false;
          })();

        const nextCompleted =
          levelCleared &&
          result.levelNumber &&
          !activeUser.completedLevels.includes(result.levelNumber)
            ? [...activeUser.completedLevels, result.levelNumber]
            : activeUser.completedLevels;

        const nextUnlocked = rewards.levelUnlocked
          ? Math.max(activeUser.unlockedLevel, rewards.levelUnlocked)
          : activeUser.unlockedLevel;

        const rankProg = applyRoundRankProgression({
          currentLevel: activeUser.playerLevel,
          currentXp: activeUser.xp,
          currentMasterPoints: activeUser.masterPoints,
          grandmasterClaimed: activeUser.grandmasterClaimed,
          xpGained: rewards.xpEarned,
        });

        const updatedInv = { ...activeUser.inventory };
        if (rewards.grandmasterBonus) {
          const bonusEach = rewards.grandmasterBonus.powerUpsEach;
          updatedInv.add_time = (updatedInv.add_time ?? 0) + bonusEach;
          updatedInv.freeze_time = (updatedInv.freeze_time ?? 0) + bonusEach;
          updatedInv.fifty_fifty = (updatedInv.fifty_fifty ?? 0) + bonusEach;
          updatedInv.double_points =
            (updatedInv.double_points ?? 0) + bonusEach;
        }

        const topScore = Math.max(...result.players.map((p) => p.score));
        const wonMultiplayer =
          result.mode === 'multiplayer' &&
          mySummary.score === topScore &&
          topScore > 0;

        const updatedProfile: UserProfile = {
          ...activeUser,
          iq: rewards.newIq,
          playerLevel: rankProg.newLevel,
          xp: rankProg.newXp,
          masterPoints: rankProg.newMasterPoints,
          grandmasterClaimed:
            activeUser.grandmasterClaimed || rankProg.reachedGrandmaster,
          unlockedLevel: nextUnlocked,
          completedLevels: nextCompleted,
          wallet: {
            gold: activeUser.wallet.gold + rewards.goldEarned,
            gems: activeUser.wallet.gems + rewards.gemsEarned,
          },
          inventory: updatedInv,
          mpStats: {
            wins: activeUser.mpStats.wins + (wonMultiplayer ? 1 : 0),
            played:
              activeUser.mpStats.played +
              (result.mode === 'multiplayer' ? 1 : 0),
          },
          stats: {
            gamesPlayed: activeUser.stats.gamesPlayed + 1,
            bestScore: Math.max(activeUser.stats.bestScore, mySummary.score),
            totalScore: activeUser.stats.totalScore + mySummary.score,
            totalCorrect: activeUser.stats.totalCorrect + mySummary.correct,
            totalAnswered: activeUser.stats.totalAnswered + mySummary.total,
            bestStreak: Math.max(activeUser.stats.bestStreak, mySummary.bestStreak),
          },
        };
        persistUserUpdate(updatedProfile);

        if (rankProg.reachedGrandmaster) {
          soundEngine.playVictory();
          burstEmojis(18);
          setGrandmasterCelebratePts(rankProg.newMasterPoints);
        }
      }
    }
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    soundEngine.playClick();
    persistUserUpdate(updated);
  };

  const handleSignOut = () => {
    soundEngine.playClick();
    setGoogleError(null);
    setActiveUserId(null);
    setActiveUser(null);
    setActiveSession(null);
    setLastResult(null);
    setViewStage('lobby');
    void signOutGoogle().catch((err) => {
      console.error('Google sign-out error:', err);
    });
  };

  const showNav = Boolean(activeUser) && viewStage === 'lobby';

  return (
    <div className="relative min-h-[100dvh] flex flex-col">
      <SeasonCanvas season={season} />
      <EmojiStage items={floatingEmojis} />

      <div
        className={`relative z-10 flex-1 flex flex-col px-4 sm:px-6 pt-[max(12px,env(safe-area-inset-top))] ${
          showNav
            ? 'pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-10'
            : 'pb-[max(24px,env(safe-area-inset-bottom))]'
        }`}
      >
        <TopBar
          season={season}
          onChangeSeason={handleChangeSeason}
          muted={muted}
          onToggleMute={handleToggleMute}
          activeTab={activeTab}
          onSelectTab={(tab) => {
            soundEngine.playClick();
            setActiveTab(tab);
          }}
          user={activeUser}
          inGame={viewStage !== 'lobby'}
        />

        <main className="flex-1 flex flex-col">
          {!activeUser ? (
            <AuthScreen
              season={season}
              existingUsers={users}
              onAuthenticate={handleAuthenticate}
              onGuestPlay={handleGuestPlay}
              onGoogleSignIn={handleGoogleSignIn}
              googleLoading={googleLoading}
              googleError={googleError}
            />
          ) : viewStage === 'playing' && activeSession ? (
            <QuizScreen
              session={activeSession}
              season={season}
              equippedBackground={activeUser.equippedBackground}
              inventory={activeUser.inventory}
              onUsePowerUp={handleUsePowerUp}
              onComplete={handleQuizComplete}
              onExit={() => {
                soundEngine.playClick();
                setViewStage('lobby');
              }}
              onBurstEmojis={burstEmojis}
            />
          ) : viewStage === 'results' && lastResult ? (
            <ResultsScreen
              result={lastResult}
              onPlayAgain={() => {
                soundEngine.playClick();
                setViewStage('playing');
              }}
              onStartNextLevel={(nextLvl) => handleStartLevel(nextLvl)}
              onBackToLobby={() => {
                soundEngine.playClick();
                setViewStage('lobby');
              }}
            />
          ) : (
            <>
              {activeTab === 'play' && (
                <HomeScreen
                  season={season}
                  user={activeUser}
                  onStartLevel={handleStartLevel}
                  onStartSolo={handleStartSolo}
                  onClaimDaily={handleClaimDaily}
                  onGoToParty={() => {
                    soundEngine.playClick();
                    setActiveTab('arena');
                  }}
                  onGoToShop={() => {
                    soundEngine.playClick();
                    setActiveTab('shop');
                  }}
                />
              )}
              {activeTab === 'arena' && (
                <ArenaScreen
                  user={activeUser}
                  onStartParty={handleStartParty}
                  onLaunchMultiplayerMatch={handleLaunchMultiplayerMatch}
                  onGoogleSignIn={handleGoogleSignIn}
                  googleLoading={googleLoading}
                  googleError={googleError}
                />
              )}
              {activeTab === 'shop' && (
                <ShopScreen
                  user={activeUser}
                  onBuyPowerUp={handleBuyPowerUp}
                  onBuyBackground={handleBuyBackground}
                  onEquipBackground={handleEquipBackground}
                  onPurchaseGemPack={handlePurchaseGemPack}
                />
              )}
              {activeTab === 'ranks' && (
                <LeaderboardScreen
                  user={activeUser}
                  entries={leaderboard}
                  onClearEntries={() => {
                    clearLeaderboard();
                    setLeaderboard([]);
                  }}
                  onStartPlaying={() => {
                    soundEngine.playClick();
                    setActiveTab('play');
                  }}
                  onEnterArena={() => {
                    soundEngine.playClick();
                    setActiveTab('arena');
                  }}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileScreen
                  user={activeUser}
                  season={season}
                  onChangeSeason={handleChangeSeason}
                  onEquipBackground={handleEquipBackground}
                  onUpdateProfile={handleUpdateProfile}
                  onSignOut={handleSignOut}
                  onGoogleSignIn={handleGoogleSignIn}
                  googleLoading={googleLoading}
                  googleError={googleError}
                />
              )}
            </>
          )}
        </main>
      </div>

      {showNav && (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            soundEngine.playClick();
            setActiveTab(tab);
          }}
        />
      )}

      {grandmasterCelebratePts !== null && activeUser && (
        <GrandmasterModal
          username={activeUser.username}
          masterPoints={grandmasterCelebratePts}
          onDismiss={() => setGrandmasterCelebratePts(null)}
        />
      )}
    </div>
  );
}
