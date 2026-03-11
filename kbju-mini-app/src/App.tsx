import { useState, useEffect } from 'react';
import { Onboarding } from './screens/Onboarding';
import { Welcome } from './screens/Welcome';
import { Dashboard } from './screens/Dashboard';
import { Profile } from './screens/Profile';
import { Camera } from './screens/Camera';
import { FoodResult } from './screens/FoodResult';
import { ManualEntry } from './screens/ManualEntry';
import { Paywall } from './screens/Paywall';
import { Payment } from './screens/Payment';
import { PaymentSuccess } from './screens/PaymentSuccess';
import { SubscriptionSettings } from './screens/SubscriptionSettings';
import { Stats } from './screens/Stats';
import { Statistics } from './screens/Statistics';
import { Calendar } from './screens/Calendar';
import { WaterTracker } from './screens/WaterTracker';
import { Favorites } from './screens/Favorites';
import { History } from './screens/History';
import { Settings } from './screens/Settings';
import { EditProfile } from './screens/EditProfile';
import { Achievements } from './screens/Achievements';
import { NutritionGoals } from './screens/NutritionGoals';
import { WeightTracker } from './screens/WeightTracker';
import { TabBar } from './components/TabBar';
import { useUserStore } from './hooks/useUserStore';
import { useSubscriptionStore } from './hooks/useSubscriptionStore';
import { ACHIEVEMENTS, checkAllAchievements, getUnlockedAchievements, getRarityStyle } from './data/achievements';
import type { Achievement } from './data/achievements';
import { translations, useTranslations } from './i18n/translations';
import type { Language } from './i18n/translations';
import type { TabType } from './components/TabBar';
import type { Meal } from './types';

type ScreenType =
  | 'welcome'
  | 'onboarding'
  | 'dashboard'
  | 'profile'
  | 'camera'
  | 'foodResult'
  | 'manualEntry'
  | 'paywall'
  | 'payment'
  | 'paymentSuccess'
  | 'subscriptionSettings'
  | 'addMeal'
  | 'stats'
  | 'editProfile'
  | 'weightTracker'
  | 'waterTracker'
  | 'favorites'
  | 'history'
  | 'statistics'
  | 'achievements'
  | 'nutritionGoals'
  | 'settings'
  | 'calendar';

function App() {
  const { user, onboarded, addMeal, meals, setOnboarded } = useUserStore();
  const { canUseCamera } = useSubscriptionStore();
  const [screen, setScreen] = useState<ScreenType>('welcome');
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [lang, setLang] = useState<Language>('ru');
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showAchievementPopup, setShowAchievementPopup] = useState(false);

  const { t } = useTranslations(lang);

  // Load language from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem('aura_language') as Language;
    if (savedLang && (savedLang === 'ru' || savedLang === 'en')) {
      setLang(savedLang);
    }

    // Load achievements from localStorage
    const savedAchievements = localStorage.getItem('aura_achievements');
    if (savedAchievements) {
      try {
        const parsed = JSON.parse(savedAchievements);
        // Add rarityStyle to each achievement
        const withStyles = parsed.map((a: Achievement) => ({
          ...a,
          rarityStyle: getRarityStyle(a.rarity),
          unlockedAt: a.unlockedAt ? new Date(a.unlockedAt) : undefined,
        }));
        setAchievements(withStyles);
      } catch (e) {
        console.error('Failed to parse achievements:', e);
      }
    }
  }, []);

  // Save language to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('aura_language', lang);
  }, [lang]);

  // Check screen on mount and user changes
  useEffect(() => {
    if (!onboarded || !user) {
      setScreen('welcome');
    } else {
      setScreen(activeTab === 'home' ? 'dashboard' : activeTab === 'profile' ? 'profile' : activeTab === 'stats' ? 'stats' : 'settings');
    }
  }, [onboarded, user, activeTab]);

  // Check achievements when meals change
  useEffect(() => {
    if (user && meals.length > 0) {
      checkForNewAchievements();
    }
  }, [meals, user]);

  // Handle custom events from screens
  useEffect(() => {
    const handleOpenCamera = () => {
      if (canUseCamera()) {
        setScreen('camera');
      } else {
        setScreen('paywall');
      }
    };
    const handleOpenManualEntry = () => setScreen('manualEntry');
    const handleNavigateToSubscription = () => setScreen('subscriptionSettings');
    const handleNavigateToScreen = (e: any) => {
      setScreen(e.detail.screen);
    };
    window.addEventListener('openCamera', handleOpenCamera);
    window.addEventListener('openManualEntry', handleOpenManualEntry);
    window.addEventListener('navigateToSubscription', handleNavigateToSubscription);
    window.addEventListener('navigateToScreen', handleNavigateToScreen);
    return () => {
      window.removeEventListener('openCamera', handleOpenCamera);
      window.removeEventListener('openManualEntry', handleOpenManualEntry);
      window.removeEventListener('navigateToSubscription', handleNavigateToSubscription);
      window.removeEventListener('navigateToScreen', handleNavigateToScreen);
    };
  }, [canUseCamera]);

  const checkForNewAchievements = () => {
    if (!user) return;

    const unlocked = getUnlockedAchievements(achievements);
    const newUnlocks = checkAllAchievements(user, meals, unlocked);

    if (newUnlocks.length > 0) {
      const updatedAchievements = [...achievements];
      newUnlocks.forEach((achievementId) => {
        if (!updatedAchievements.find((a) => a.id === achievementId)) {
          const achievementData = ACHIEVEMENTS.find((a) => a.id === achievementId);
          if (achievementData) {
            const newAchievement: Achievement = {
              ...achievementData,
              progress: achievementData.maxProgress,
              unlocked: true,
              rarityStyle: getRarityStyle(achievementData.rarity),
              unlockedAt: new Date(),
            };
            updatedAchievements.push(newAchievement);
          }
        }
      });

      setAchievements(updatedAchievements);
      localStorage.setItem('aura_achievements', JSON.stringify(updatedAchievements));

      // Show new achievements
      const newlyUnlocked = newUnlocks
        .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
        .filter((a): a is NonNullable<typeof a> => a !== undefined)
        .map((a) => ({
          ...a,
          progress: a.maxProgress,
          unlocked: true,
          rarityStyle: getRarityStyle(a.rarity),
        }));

      setNewAchievements(newlyUnlocked);
      setShowAchievementPopup(true);

      // Hide popup after 5 seconds
      setTimeout(() => {
        setShowAchievementPopup(false);
      }, 5000);
    }
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (tab === 'home') setScreen('dashboard');
    else if (tab === 'profile') setScreen('profile');
    else if (tab === 'stats') setScreen('stats');
    else if (tab === 'settings') setScreen('settings');
  };

  const handleOnboardingComplete = () => {
    setOnboarded(true);
    setScreen('dashboard');
  };

  const handleCameraClose = () => {
    setScreen('dashboard');
  };

  const handlePhotoCaptured = (imageData: string) => {
    setCapturedImage(imageData);
    setScreen('foodResult');
  };

  const handleMealAdded = () => {
    setScreen('dashboard');
    setCapturedImage(null);
  };

  // Render welcome screen if first time
  if (!onboarded || !user) {
    if (screen === 'welcome') {
      return <Welcome onStart={() => setScreen('onboarding')} />;
    }
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // Render camera screen
  if (screen === 'camera') {
    return <Camera onClose={handleCameraClose} onPhotoCaptured={handlePhotoCaptured} />;
  }

  // Render food result screen
  if (screen === 'foodResult' && capturedImage) {
    return <FoodResult imageData={capturedImage} onClose={() => setScreen('dashboard')} onAddMeal={handleMealAdded} />;
  }

  // Render manual entry screen
  if (screen === 'manualEntry') {
    return <ManualEntry onClose={() => setScreen('dashboard')} />;
  }

  // Render paywall screen
  if (screen === 'paywall') {
    return <Paywall onUpgrade={() => setScreen('payment')} onLater={() => setScreen('dashboard')} />;
  }

  // Render payment screen
  if (screen === 'payment') {
    return <Payment onSuccess={() => setScreen('paymentSuccess')} onCancel={() => setScreen('dashboard')} />;
  }

  // Render payment success screen
  if (screen === 'paymentSuccess') {
    return <PaymentSuccess onClose={() => setScreen('dashboard')} />;
  }

  // Render subscription settings screen
  if (screen === 'subscriptionSettings') {
    return <SubscriptionSettings onClose={() => setScreen('profile')} onUpgrade={() => setScreen('payment')} />;
  }

  // Render edit profile screen
  if (screen === 'editProfile') {
    return <EditProfile onClose={() => setScreen('profile')} />;
  }

  // Render weight tracker screen
  if (screen === 'weightTracker') {
    return <WeightTracker onClose={() => setScreen('profile')} />;
  }

  // Render water tracker screen
  if (screen === 'waterTracker') {
    return <WaterTracker lang={lang} onClose={() => setScreen('profile')} />;
  }

  // Render favorites screen
  if (screen === 'favorites') {
    return <Favorites lang={lang} onClose={() => setScreen('profile')} />;
  }

  // Render history screen
  if (screen === 'history') {
    return <History lang={lang} onClose={() => setScreen('profile')} />;
  }

  // Render settings screen
  if (screen === 'settings') {
    return <Settings lang={lang} onClose={() => setScreen('profile')} />;
  }

  // Render statistics screen
  if (screen === 'statistics') {
    return <Statistics lang={lang} onClose={() => setScreen('profile')} />;
  }

  // Render achievements screen
  if (screen === 'achievements') {
    return <Achievements lang={lang} achievements={achievements} onClose={() => setScreen('profile')} />;
  }

  // Render nutrition goals screen
  if (screen === 'nutritionGoals') {
    return <NutritionGoals lang={lang} onClose={() => setScreen('profile')} />;
  }

  // Render calendar screen
  if (screen === 'calendar') {
    return <Calendar lang={lang} onClose={() => setScreen('profile')} />;
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Achievement Popup */}
      {showAchievementPopup && newAchievements.length > 0 && (
        <div style={{ position: 'fixed', top: '16px', left: '16px', right: '16px', zIndex: 50 }}>
          {newAchievements.map((achievement, index) => (
            <div
              key={achievement.id}
              style={{
                borderRadius: '16px',
                padding: '16px',
                marginBottom: '8px',
                background: achievement.rarityStyle?.background || '#4a4a4a',
                border: `1px solid ${achievement.rarityStyle?.border || '#606060'}`,
                animation: 'slideIn 0.3s ease-out',
                animationDelay: `${index * 100}ms`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '24px' }}>{achievement.icon}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#ffffff' }}>{achievement.title[lang]}</p>
                  <p style={{ fontSize: '12px', fontWeight: '400', lineHeight: '1.3', letterSpacing: '-0.01em', color: 'rgba(255,255,255,0.7)' }}>{achievement.description[lang]}</p>
                </div>
                <div style={{ fontSize: '11px', fontWeight: '600', padding: '4px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', color: '#ffffff', letterSpacing: '0.02em' }}>
                  {t('achievementsNew')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="pb-24">
        {screen === 'dashboard' && <Dashboard />}
        {screen === 'profile' && <Profile />}
        {screen === 'stats' && <Stats lang={lang} achievements={achievements} />}
      </div>

      {/* Tab Bar */}
      <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
}

export default App;
