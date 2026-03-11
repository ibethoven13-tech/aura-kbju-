import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';
import { useGamificationStore } from '../hooks/useGamificationStore';
import { FOOD_DATABASE } from '../data/foodDatabase';
import { feedbackEvents } from '../services/soundService';
import { WaterTrackerWidget, MealCalendarWidget, NutritionBreakdownWidget, DailyTipsWidget } from '../components/widgets/DashboardWidgets';

const MEAL_EMOJIS: Record<string, string> = {
  breakfast: '🍳',
  lunch: '🥗',
  dinner: '🍽️',
  snack: '🍎',
};

const MEAL_NAMES: Record<string, string> = {
  breakfast: 'Завтрак',
  lunch: 'Обед',
  dinner: 'Ужин',
  snack: 'Перекус',
};

// Popular quick-add foods based on time of day
const getQuickAddFoods = (hour: number) => {
  const createQuickAddList = (ids: string[]) => {
    return ids.map(id => FOOD_DATABASE.find(f => f.id === id)).filter((f): f is Exclude<typeof f, undefined> => f !== undefined);
  };

  if (hour >= 5 && hour < 11) {
    return createQuickAddList(['oatmeal', 'eggs_scrambled', 'greek_yogurt', 'banana']);
  } else if (hour >= 11 && hour < 15) {
    return createQuickAddList(['chicken_breast', 'brown_rice', 'greek_salad', 'apple']);
  } else if (hour >= 15 && hour < 18) {
    return createQuickAddList(['almonds', 'cottage_cheese', 'banana', 'smoothie_berry']);
  } else {
    return createQuickAddList(['salmon', 'quinoa', 'broccoli', 'chicken_fillet']);
  }
};

// Time-based greetings
const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return { emoji: '🌅', greeting: 'Доброе утро' };
  if (hour >= 12 && hour < 17) return { emoji: '☀️', greeting: 'Добрый день' };
  if (hour >= 17 && hour < 22) return { emoji: '🌆', greeting: 'Добрый вечер' };
  return { emoji: '🌙', greeting: 'Доброй ночи' };
};

const getMotivationalMessage = (goal: string, progress: number) => {
  const messages = {
    lose: [
      'Каждый день ближе к цели! 💪',
      'Ты круче, чем думаете! 🔥',
      'Маленькие шаги = большие результаты 🎯',
      'Твой организм скажет спасибо! 🙏',
      'Продолжай в том же духе! ⭐'
    ],
    maintain: [
      'Идеальный баланс — это прекрасно! ⚖️',
      'Стабильность — ключ к успеху 🔑',
      'Ты на правильном пути! 🌟',
      'Отличная работа над собой! 👏',
      'Продолжай поддерживать форму! 💫'
    ],
    gain: [
      'Рост требует терпения! 📈',
      'Каждый грамм важен! 💪',
      'Ты становишься сильнее! ⚡',
      'Мышцы растут с каждым днём! 🏋️',
      'Всё идёт по плану! 🎯'
    ]
  };

  const goalMessages = messages[goal as keyof typeof messages] || messages.maintain;
  return goalMessages[Math.floor(Math.random() * goalMessages.length)];
};

const checkGoalAchievement = (calories: number, target: number) => {
  const percentage = (calories / target) * 100;
  if (percentage >= 100) return { achieved: true, message: '🎉 Поздравляем! Цель достигнута!', color: '#4CAF50' };
  if (percentage >= 80) return { achieved: true, message: '🔥 Отлично! Почти там!', color: '#FFC107' };
  if (percentage >= 50) return { achieved: true, message: '💪 Хороший прогресс!', color: '#2196F3' };
  return { achieved: false, message: '', color: '' };
};

export const Dashboard: React.FC = () => {
  const { user, meals, getTodayStats, addMeal } = useUserStore();
  const { canUseCamera, getTrialDaysRemaining, getStatus } = useSubscriptionStore();
  const { level, streaks, addXP, updateStreak } = useGamificationStore();
  const stats = getTodayStats();
  const subscriptionStatus = getStatus();
  const trialDaysRemaining = getTrialDaysRemaining();

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiCount, setConfettiCount] = useState(0);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddMealType, setQuickAddMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const menuRef = useRef<HTMLDivElement>(null);

  const currentHour = new Date().getHours();
  const quickAddFoods = useMemo(() => getQuickAddFoods(currentHour), [currentHour]);

  const getCurrentMealType = (): 'breakfast' | 'lunch' | 'dinner' | 'snack' => {
    if (currentHour >= 5 && currentHour < 11) return 'breakfast';
    if (currentHour >= 11 && currentHour < 15) return 'lunch';
    if (currentHour >= 15 && currentHour < 18) return 'snack';
    return 'dinner';
  };

  const handleQuickAdd = (food: any) => {
    const mealType = getCurrentMealType();
    addMeal({
      name: food.name,
      emoji: food.emoji,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fats: food.fats,
      portion: 100,
      mealType,
      date: new Date()
    });

    feedbackEvents.mealAdded();

    const currentLevelBefore = level.level;
    addXP(5);
    const currentLevelAfter = useGamificationStore.getState().level.level;
    const leveledUp = currentLevelAfter > currentLevelBefore;

    updateStreak();

    setShowConfetti(true);
    setConfettiCount(leveledUp ? 15 : 5);

    if (leveledUp) {
      feedbackEvents.levelUp();
    }

    setTimeout(() => {
      setShowConfetti(false);
      setConfettiCount(0);
    }, leveledUp ? 3000 : 2000);
  };

  const remainingCalories = user ? Math.max(0, user.targetCalories - stats.calories) : 0;
  const caloriePercentage = user ? Math.min(100, (stats.calories / user.targetCalories) * 100) : 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowAddMenu(false);
      }
    };

    if (showAddMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAddMenu]);

  const handleCameraClick = () => {
    setShowAddMenu(false);
    const event = new CustomEvent('openCamera');
    window.dispatchEvent(event);
  };

  const handleManualClick = () => {
    setShowAddMenu(false);
    const event = new CustomEvent('openManualEntry');
    window.dispatchEvent(event);
  };

  const todayMeals = meals
    .filter((meal) => {
      const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
      const today = new Date();
      return (
        mealDate.getDate() === today.getDate() &&
        mealDate.getMonth() === today.getMonth() &&
        mealDate.getFullYear() === today.getFullYear()
      );
    })
    .sort((a, b) => {
      const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
      const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
      return bTime - aTime;
    });

  const mealsByType = {
    breakfast: todayMeals.filter(m => m.mealType === 'breakfast'),
    lunch: todayMeals.filter(m => m.mealType === 'lunch'),
    dinner: todayMeals.filter(m => m.mealType === 'dinner'),
    snack: todayMeals.filter(m => m.mealType === 'snack'),
  };

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (caloriePercentage / 100) * circumference;

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000000',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      paddingBottom: '120px',
    }}>
      {/* Header with glassmorphism */}
      <div style={{
        padding: '20px',
        background: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      }}>
        {(() => {
          const timeGreeting = getTimeGreeting();
          const goalAchievement = checkGoalAchievement(stats.calories, user?.targetCalories || 2000);
          const motivationalQuote = getMotivationalMessage(user?.goal || 'maintain', (stats.calories / (user?.targetCalories || 2000)) * 100);

          return (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontSize: '36px' }}>{timeGreeting.emoji}</span>
                  <div>
                    <p style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      lineHeight: '1.3',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      color: '#606060',
                      marginBottom: '4px'
                    }}>
                      {new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                    <h1 style={{
                      fontSize: '28px',
                      fontWeight: '800',
                      lineHeight: '1.2',
                      letterSpacing: '-0.03em',
                      color: '#ffffff',
                      background: 'linear-gradient(135deg, #ffffff 0%, #b0b0b0 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}>
                      {timeGreeting.greeting}, {user?.name?.split(' ')[0] || 'друг'}! 👋
                    </h1>
                  </div>
                </div>
                <div
                  onClick={() => {
                    const event = new CustomEvent('navigateToSubscription');
                    window.dispatchEvent(event);
                  }}
                  style={{
                    padding: '10px 16px',
                    background: subscriptionStatus === 'trial' && trialDaysRemaining > 0
                      ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)'
                      : 'linear-gradient(135deg, #ffffff 0%, #e0e0e0 100%)',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '800',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: '#000000',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: subscriptionStatus === 'trial' && trialDaysRemaining > 0
                      ? '0 4px 20px rgba(255, 215, 0, 0.4)'
                      : '0 4px 20px rgba(255, 255, 255, 0.2)',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = subscriptionStatus === 'trial' && trialDaysRemaining > 0
                      ? '0 8px 30px rgba(255, 215, 0, 0.5)'
                      : '0 8px 30px rgba(255, 255, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = subscriptionStatus === 'trial' && trialDaysRemaining > 0
                      ? '0 4px 20px rgba(255, 215, 0, 0.4)'
                      : '0 4px 20px rgba(255, 255, 255, 0.2)';
                  }}
                >
                  {subscriptionStatus === 'trial' && trialDaysRemaining > 0
                    ? `${trialDaysRemaining}д триала`
                    : subscriptionStatus === 'active'
                    ? 'PRO'
                    : 'FREE'}
                </div>
              </div>

              {goalAchievement.achieved && (
                <div
                  style={{
                    padding: '14px 18px',
                    background: `linear-gradient(135deg, ${goalAchievement.color}20 0%, ${goalAchievement.color}10 100%)`,
                    border: `1px solid ${goalAchievement.color}40`,
                    borderRadius: '16px',
                    marginBottom: '12px',
                    backdropFilter: 'blur(10px)',
                    boxShadow: `0 4px 20px ${goalAchievement.color}20`,
                    animation: 'pulse-glow 2s ease-in-out infinite',
                  }}
                >
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    lineHeight: '1.3',
                    letterSpacing: '-0.01em',
                    color: goalAchievement.color,
                    margin: 0,
                  }}>
                    {goalAchievement.message}
                  </p>
                </div>
              )}

              <div style={{
                padding: '14px 18px',
                background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.15) 0%, rgba(33, 150, 243, 0.15) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                backdropFilter: 'blur(10px)',
              }}>
                <p style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  lineHeight: '1.4',
                  letterSpacing: '-0.01em',
                  color: '#b0b0b0',
                  margin: 0,
                }}>
                  {motivationalQuote}
                </p>
              </div>
            </>
          );
        })()}
      </div>

      {/* Level & XP Bar - Premium Design */}
      <div style={{ padding: '20px' }}>
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          marginBottom: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              background: `linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)`,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: '800',
              color: 'white',
              boxShadow: '0 4px 20px rgba(76, 175, 80, 0.5)',
              position: 'relative',
            }}>
              {level.level}
              <div style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                width: '20px',
                height: '20px',
                background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                boxShadow: '0 2px 10px rgba(255, 215, 0, 0.5)',
              }}>
                ⭐
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{
                margin: '0 0 4px',
                fontSize: '20px',
                fontWeight: '800',
                color: '#ffffff',
                letterSpacing: '-0.02em',
              }}>
                {level.title}
              </h3>
              <p style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: '600',
                color: '#808080',
                letterSpacing: '-0.01em',
              }}>
                {level.currentXP} / {level.xpToNextLevel} XP
              </p>
            </div>
          </div>

          <div style={{
            height: '10px',
            background: '#1f1f1f',
            borderRadius: '10px',
            overflow: 'hidden',
            position: 'relative',
            boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.5)',
          }}>
            <div style={{
              height: '100%',
              width: `${(level.currentXP / level.xpToNextLevel) * 100}%`,
              background: 'linear-gradient(90deg, #4CAF50 0%, #66BB6A 50%, #4CAF50 100%)',
              borderRadius: '10px',
              boxShadow: '0 0 20px rgba(76, 175, 80, 0.5)',
              animation: 'shimmer 2s infinite',
              position: 'relative',
            }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                animation: 'shimmer-slide 2s infinite',
              }}></div>
            </div>
          </div>
        </div>

        {/* Streak Badge - Premium Design */}
        <div style={{
          background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)',
          borderRadius: '20px',
          padding: '18px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '20px',
          boxShadow: '0 8px 32px rgba(255, 152, 0, 0.4)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: '-50%',
            right: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
            animation: 'rotate-slow 20s linear infinite',
          }}></div>
          <div style={{
            fontSize: '42px',
            animation: 'bounce-fire 1s ease-in-out infinite',
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
          }}>
            🔥
          </div>
          <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
            <h4 style={{
              margin: '0 0 4px',
              fontSize: '18px',
              fontWeight: '800',
              color: '#ffffff',
              letterSpacing: '-0.02em',
            }}>
              {streaks?.currentStreak || 0} дней подряд!
            </h4>
            <p style={{
              margin: 0,
              fontSize: '14px',
              fontWeight: '600',
              color: 'rgba(255, 255, 255, 0.9)',
            }}>
              {(streaks?.currentStreak || 0) >= 7 ? '🏆 Мастер режима!' : `${35 + Math.min((streaks?.currentStreak || 0) * 5, 50)}% бонус к XP`}
            </p>
          </div>
        </div>

        {/* Stats Grid - Premium Design */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
          marginBottom: '20px',
        }}>
          {[
            { label: 'Калории', value: stats.calories.toLocaleString(), target: user?.targetCalories.toLocaleString(), color: '#4CAF50' },
            { label: 'Белки', value: `${stats.protein}г`, target: `${user?.targetProtein}г`, color: '#2196F3' },
            { label: 'Жиры', value: `${stats.fats}г`, target: `${user?.targetFats}г`, color: '#FF9800' },
            { label: 'Углеводы', value: `${stats.carbs}г`, target: `${user?.targetCarbs}г`, color: '#9C27B0' },
          ].map((stat, index) => (
            <div
              key={stat.label}
              style={{
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '16px',
                padding: '18px',
                textAlign: 'center',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.3s ease',
                animation: `stagger-fade-in 0.5s ease-out ${index * 0.1}s both`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = stat.color;
                e.currentTarget.style.boxShadow = `0 8px 30px ${stat.color}30`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = '#1f1f1f';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
              }}
            >
              <div style={{
                fontSize: '32px',
                fontWeight: '800',
                background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}80 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                marginBottom: '8px',
                letterSpacing: '-0.03em',
              }}>
                {stat.value}
              </div>
              <div style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#606060',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '6px',
              }}>
                {stat.label}
              </div>
              <div style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#808080',
              }}>
                из {stat.target}
              </div>
            </div>
          ))}
        </div>

        {/* Premium Widgets Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
          marginBottom: '20px',
        }}>
          <WaterTrackerWidget />
          <MealCalendarWidget />
        </div>

        <NutritionBreakdownWidget />
        <DailyTipsWidget />

        {/* Daily Quests - Premium Design */}
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          marginBottom: '20px',
        }}>
          <h4 style={{
            margin: '0 0 16px',
            fontSize: '16px',
            fontWeight: '800',
            color: '#ffffff',
            letterSpacing: '-0.02em',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            📋 Ежедневные квесты
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { name: 'Добавить 3 приема пищи', xp: 15, completed: todayMeals.length >= 3 },
              { name: 'Выпить 2л воды', xp: 10, completed: false },
              { name: 'Заполнить профиль', xp: 25, completed: !!user?.name },
            ].map((quest, index) => (
              <div
                key={index}
                style={{
                  background: quest.completed ? 'linear-gradient(135deg, #4CAF5020 0%, #4CAF5010 100%)' : '#1a1a1a',
                  border: `1px solid ${quest.completed ? '#4CAF5040' : '#262626'}`,
                  borderRadius: '14px',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  if (!quest.completed) {
                    e.currentTarget.style.borderColor = '#4CAF50';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = quest.completed ? '#4CAF5040' : '#262626';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  background: quest.completed ? 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)' : '#262626',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  boxShadow: quest.completed ? '0 4px 12px rgba(76, 175, 80, 0.4)' : 'none',
                }}>
                  {quest.completed ? '✓' : ''}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: quest.completed ? '#4CAF50' : '#ffffff',
                    marginBottom: '2px',
                  }}>
                    {quest.name}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '700',
                    color: quest.completed ? '#4CAF50' : '#4CAF50',
                    letterSpacing: '0.05em',
                  }}>
                    +{quest.xp} XP
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Add Section - Premium Design */}
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          marginBottom: '20px',
        }}>
          <h4 style={{
            margin: '0 0 16px',
            fontSize: '16px',
            fontWeight: '800',
            color: '#ffffff',
            letterSpacing: '-0.02em',
          }}>
            ⚡ Быстрое добавление
          </h4>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
          }}>
            {quickAddFoods.map((food, index) => (
              <button
                key={food.id}
                onClick={() => handleQuickAdd(food)}
                style={{
                  background: 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
                  border: '1px solid #262626',
                  borderRadius: '14px',
                  padding: '16px 12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                  animation: `stagger-fade-in 0.5s ease-out ${0.3 + index * 0.1}s both`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                  e.currentTarget.style.borderColor = '#4CAF50';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(76, 175, 80, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.borderColor = '#262626';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
                }}
              >
                <span style={{ fontSize: '32px' }}>{food.emoji}</span>
                <span style={{
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#ffffff',
                  textAlign: 'center',
                  letterSpacing: '-0.01em',
                }}>
                  {food.name}
                </span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#4CAF50',
                }}>
                  {food.calories} ккал
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Today's Meals Timeline */}
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}>
          <h4 style={{
            margin: '0 0 16px',
            fontSize: '16px',
            fontWeight: '800',
            color: '#ffffff',
            letterSpacing: '-0.02em',
          }}>
            📝 Сегодняшние приёмы
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Object.entries(mealsByType).map(([type, typeMeals]) => (
              typeMeals.length > 0 && (
                <div key={type}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '10px',
                  }}>
                    <span style={{ fontSize: '20px' }}>{MEAL_EMOJIS[type]}</span>
                    <span style={{
                      fontSize: '14px',
                      fontWeight: '700',
                      color: '#b0b0b0',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}>
                      {MEAL_NAMES[type]}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {typeMeals.map((meal, index) => (
                      <div
                        key={meal.id}
                        style={{
                          background: 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
                          border: '1px solid #262626',
                          borderRadius: '14px',
                          padding: '14px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          transition: 'all 0.3s ease',
                          animation: `stagger-fade-in 0.5s ease-out ${index * 0.05}s both`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateX(4px)';
                          e.currentTarget.style.borderColor = '#4CAF50';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateX(0)';
                          e.currentTarget.style.borderColor = '#262626';
                        }}
                      >
                        <span style={{ fontSize: '28px' }}>{meal.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: '15px',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '4px',
                          }}>
                            {meal.name}
                          </div>
                          <div style={{
                            fontSize: '12px',
                            fontWeight: '600',
                            color: '#808080',
                          }}>
                            {meal.calories} ккал • Б:{meal.protein}г Ж:{meal.fats}г У:{meal.carbs}г
                          </div>
                        </div>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: '700',
                          color: '#4CAF50',
                          background: '#4CAF5020',
                          padding: '6px 10px',
                          borderRadius: '8px',
                        }}>
                          +{Math.round(meal.calories / 100)} XP
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>

          {todayMeals.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: '#606060',
            }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🍽️</div>
              <p style={{
                fontSize: '15px',
                fontWeight: '600',
                marginBottom: '8px',
              }}>
                Пока нет записей
              </p>
              <p style={{
                fontSize: '13px',
                fontWeight: '500',
              }}>
                Добавьте первый приём пищи
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Confetti Effect */}
      {showConfetti && Array.from({ length: confettiCount }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'fixed',
            top: '-10px',
            left: `${Math.random() * 100}%`,
            width: '10px',
            height: '10px',
            background: ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0'][Math.floor(Math.random() * 5)],
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
            animation: `confetti-fall ${2 + Math.random() * 2}s ease-out forwards`,
            animationDelay: `${i * 0.1}s`,
            zIndex: 9999,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Floating Action Button */}
      <div
        ref={menuRef}
        style={{
          position: 'fixed',
          bottom: '100px',
          right: '20px',
          zIndex: 1000,
        }}
      >
        {showAddMenu && (
          <div style={{
            position: 'absolute',
            bottom: '70px',
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            animation: 'fade-in-up 0.3s ease-out',
          }}>
            <button
              onClick={handleCameraClick}
              style={{
                background: 'linear-gradient(135deg, #E91E63 0%, #9C27B0 100%)',
                border: 'none',
                borderRadius: '14px',
                padding: '14px 18px',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(233, 30, 99, 0.4)',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateX(-4px) scale(1.05)';
                e.currentTarget.style.boxShadow = '0 6px 25px rgba(233, 30, 99, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateX(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(233, 30, 99, 0.4)';
              }}
            >
              📷 AI распознавание
            </button>

            <button
              onClick={handleManualClick}
              style={{
                background: 'linear-gradient(135deg, #4CAF50 0%, #2196F3 100%)',
                border: 'none',
                borderRadius: '14px',
                padding: '14px 18px',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(76, 175, 80, 0.4)',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateX(-4px) scale(1.05)';
                e.currentTarget.style.boxShadow = '0 6px 25px rgba(76, 175, 80, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateX(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(76, 175, 80, 0.4)';
              }}
            >
              ✏️ Ручной ввод
            </button>
          </div>
        )}

        <button
          onClick={() => setShowAddMenu(!showAddMenu)}
          style={{
            width: '60px',
            height: '60px',
            background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
            border: 'none',
            borderRadius: '50%',
            color: '#ffffff',
            fontSize: '28px',
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(76, 175, 80, 0.5)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = showAddMenu ? 'rotate(45deg) scale(1.1)' : 'scale(1.1)';
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(76, 175, 80, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = showAddMenu ? 'rotate(45deg)' : 'scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(76, 175, 80, 0.5)';
          }}
        >
          {showAddMenu ? '✕' : '+'}
        </button>
      </div>

      <style>
        {`
          @keyframes confetti-fall {
            0% {
              transform: translateY(0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(100vh) rotate(720deg);
              opacity: 0;
            }
          }

          @keyframes fade-in-up {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes stagger-fade-in {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes shimmer {
            0%, 100% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
          }

          @keyframes shimmer-slide {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(100%);
            }
          }

          @keyframes bounce-fire {
            0%, 100% {
              transform: translateY(0) scale(1);
            }
            50% {
              transform: translateY(-5px) scale(1.05);
            }
          }

          @keyframes rotate-slow {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          @keyframes pulse-glow {
            0%, 100% {
              box-shadow: 0 4px 20px currentColor;
            }
            50% {
              box-shadow: 0 8px 40px currentColor;
            }
          }
        `}
      </style>
    </div>
  );
};
