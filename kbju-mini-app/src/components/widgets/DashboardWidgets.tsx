import React, { useState, useEffect } from 'react';
import { useUserStore } from '../../hooks/useUserStore';
import { useGamificationStore } from '../../hooks/useGamificationStore';

interface WaterTrackerWidgetProps {
  lang?: 'ru' | 'en';
}

export const WaterTrackerWidget: React.FC<WaterTrackerWidgetProps> = ({ lang = 'ru' }) => {
  const { user } = useUserStore();
  const [waterIntake, setWaterIntake] = useState(0);
  const [targetWater] = useState(2000); // ml

  const waterPercentage = Math.min(100, (waterIntake / targetWater) * 100);

  const addWater = (amount: number) => {
    setWaterIntake(prev => Math.min(targetWater, prev + amount));
  };

  return (
    <div style={{
      background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
      border: '1px solid #1f1f1f',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background decoration */}
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(33, 150, 243, 0.08) 0%, transparent 70%)',
        animation: 'rotate-slow 30s linear infinite',
      }}></div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '28px', filter: 'drop-shadow(0 4px 8px rgba(33, 150, 243, 0.3))' }}>💧</span>
            <h3 style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: '800',
              color: '#ffffff',
              letterSpacing: '-0.02em',
            }}>
              Вода
            </h3>
          </div>
          <div style={{
            padding: '6px 12px',
            background: 'rgba(33, 150, 243, 0.2)',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '700',
            color: '#2196F3',
          }}>
            {waterIntake} / {targetWater} мл
          </div>
        </div>

        {/* Water Progress */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            height: '8px',
            background: '#1f1f1f',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.5)',
            position: 'relative',
          }}>
            <div style={{
              height: '100%',
              width: `${waterPercentage}%`,
              background: 'linear-gradient(90deg, #2196F3 0%, #42A5F5 100%)',
              borderRadius: '8px',
              boxShadow: '0 0 20px rgba(33, 150, 243, 0.5)',
              position: 'relative',
              transition: 'width 0.5s ease',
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
          <div style={{
            marginTop: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '12px',
            fontWeight: '700',
          }}>
            <span style={{ color: '#808080' }}>{Math.round(waterPercentage)}%</span>
            <span style={{ color: '#2196F3' }}>
              {waterIntake >= targetWater ? '🎉 Цель достигнута!' : `${targetWater - waterIntake} мл осталось`}
            </span>
          </div>
        </div>

        {/* Quick Add Buttons */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '8px',
        }}>
          {[150, 250, 350, 500].map((amount, index) => (
            <button
              key={amount}
              onClick={() => addWater(amount)}
              disabled={waterIntake >= targetWater}
              style={{
                padding: '12px 8px',
                background: waterIntake >= targetWater
                  ? 'linear-gradient(145deg, #0a0a0a 0%, #080808 100%)'
                  : 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
                border: waterIntake >= targetWater
                  ? '1px solid #1f1f1f'
                  : '1px solid #262626',
                borderRadius: '12px',
                color: waterIntake >= targetWater ? '#404040' : '#ffffff',
                fontSize: '13px',
                fontWeight: '700',
                cursor: waterIntake >= targetWater ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: waterIntake >= targetWater ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.2)',
                animation: `stagger-fade-in 0.5s ease-out ${index * 0.1}s both`,
              }}
              onMouseEnter={(e) => {
                if (waterIntake < targetWater) {
                  e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                  e.currentTarget.style.borderColor = '#2196F3';
                  e.currentTarget.style.background = 'linear-gradient(145deg, #2196F3 0%, #1976D2 100%)';
                  e.currentTarget.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (waterIntake < targetWater) {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.borderColor = '#262626';
                  e.currentTarget.style.background = 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)';
                }
              }}
            >
              +{amount}
            </button>
          ))}
        </div>
      </div>

      <style>
        {`
          @keyframes rotate-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @keyframes shimmer-slide {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }

          @keyframes stagger-fade-in {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
};

interface MealCalendarWidgetProps {
  lang?: 'ru' | 'en';
}

export const MealCalendarWidget: React.FC<MealCalendarWidgetProps> = ({ lang = 'ru' }) => {
  const { meals } = useUserStore();

  const getWeekDays = () => {
    const days = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      days.push(date);
    }

    return days;
  };

  const getMealsForDate = (date: Date) => {
    return meals.filter(meal => {
      const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
      return (
        mealDate.getDate() === date.getDate() &&
        mealDate.getMonth() === date.getMonth() &&
        mealDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const weekDays = getWeekDays();
  const totalCalories = weekDays.reduce((sum, day) => {
    const dayMeals = getMealsForDate(day);
    return sum + dayMeals.reduce((daySum, meal) => daySum + meal.calories, 0);
  }, 0);
  const avgCalories = Math.round(totalCalories / 7);

  return (
    <div style={{
      background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
      border: '1px solid #1f1f1f',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '-50%',
        right: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(156, 39, 176, 0.08) 0%, transparent 70%)',
        animation: 'rotate-slow 30s linear infinite',
      }}></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '28px' }}>📅</span>
            <h3 style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: '800',
              color: '#ffffff',
              letterSpacing: '-0.02em',
            }}>
              Календарь приёмов
            </h3>
          </div>
        </div>

        {/* Week Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '8px',
          marginBottom: '16px',
        }}>
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, index) => (
            <div
              key={day}
              style={{
                textAlign: 'center',
                fontSize: '11px',
                fontWeight: '700',
                color: '#606060',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {day}
            </div>
          ))}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '8px',
        }}>
          {weekDays.map((date, index) => {
            const dayMeals = getMealsForDate(date);
            const dayCalories = dayMeals.reduce((sum, meal) => sum + meal.calories, 0);
            const isToday = date.toDateString() === new Date().toDateString();
            const isPast = date < new Date();

            return (
              <div
                key={date.toISOString()}
                style={{
                  aspectRatio: 1,
                  background: isToday
                    ? 'linear-gradient(145deg, #4CAF5020 0%, #4CAF5010 100%)'
                    : dayCalories > 0
                    ? 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)'
                    : 'linear-gradient(145deg, #0a0a0a 0%, #080808 100%)',
                  border: isToday
                    ? '2px solid #4CAF50'
                    : dayCalories > 0
                    ? '1px solid #262626'
                    : '1px solid #1f1f1f',
                  borderRadius: '12px',
                  padding: '8px 4px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  cursor: isPast ? 'pointer' : 'default',
                  transition: 'all 0.3s ease',
                  boxShadow: isToday ? '0 0 20px rgba(76, 175, 80, 0.3)' : 'none',
                }}
                onMouseEnter={(e) => {
                  if (isPast && dayCalories > 0) {
                    e.currentTarget.style.transform = 'scale(1.1)';
                    e.currentTarget.style.borderColor = '#9C27B0';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.borderColor = isToday ? '#4CAF50' : dayCalories > 0 ? '#262626' : '#1f1f1f';
                }}
              >
                <span style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: dayCalories > 0 ? '#ffffff' : '#404040',
                }}>
                  {date.getDate()}
                </span>
                <span style={{
                  fontSize: '10px',
                  fontWeight: '600',
                  color: dayCalories > 0 ? '#9C27B0' : '#404040',
                }}>
                  {dayCalories > 0 ? `${dayCalories}` : '—'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div style={{
          padding: '12px',
          background: 'rgba(156, 39, 176, 0.1)',
          border: '1px solid rgba(156, 39, 176, 0.3)',
          borderRadius: '12px',
          textAlign: 'center',
        }}>
          <span style={{
            fontSize: '13px',
            fontWeight: '600',
            color: '#b0b0b0',
          }}>
            Среднее за неделю:{' '}
            <span style={{
              fontSize: '15px',
              fontWeight: '800',
              color: '#9C27B0',
              marginLeft: '4px',
            }}>
              {avgCalories} ккал
            </span>
          </span>
        </div>
      </div>

      <style>
        {`
          @keyframes rotate-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

interface NutritionBreakdownWidgetProps {
  lang?: 'ru' | 'en';
}

export const NutritionBreakdownWidget: React.FC<NutritionBreakdownWidgetProps> = ({ lang = 'ru' }) => {
  const { getTodayStats, user } = useUserStore();
  const stats = getTodayStats();

  const macroData = [
    { label: 'Белки', value: stats.protein, target: user?.targetProtein || 150, color: '#2196F3', icon: '💪' },
    { label: 'Жиры', value: stats.fats, target: user?.targetFats || 65, color: '#FF9800', icon: '🥑' },
    { label: 'Углеводы', value: stats.carbs, target: user?.targetCarbs || 200, color: '#9C27B0', icon: '🍞' },
  ];

  return (
    <div style={{
      background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
      border: '1px solid #1f1f1f',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(76, 175, 80, 0.08) 0%, transparent 70%)',
        animation: 'rotate-slow 30s linear infinite',
      }}></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <span style={{ fontSize: '28px' }}>📊</span>
          <h3 style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: '800',
            color: '#ffffff',
            letterSpacing: '-0.02em',
          }}>
            Макронутриенты
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {macroData.map((macro, index) => {
            const percentage = Math.min(100, (macro.value / macro.target) * 100);

            return (
              <div key={macro.label} style={{ animation: `stagger-fade-in 0.5s ease-out ${index * 0.15}s both` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{macro.icon}</span>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#b0b0b0',
                    }}>
                      {macro.label}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: macro.color,
                  }}>
                    {macro.value} / {macro.target}г
                  </span>
                </div>

                <div style={{
                  height: '6px',
                  background: '#1f1f1f',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.5)',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${percentage}%`,
                    background: `linear-gradient(90deg, ${macro.color} 0%, ${macro.color}dd 100%)`,
                    borderRadius: '6px',
                    boxShadow: `0 0 15px ${macro.color}60`,
                    transition: 'width 0.5s ease',
                    position: 'relative',
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                      animation: 'shimmer-slide 2s infinite',
                    }}></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>
        {`
          @keyframes rotate-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @keyframes stagger-fade-in {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes shimmer-slide {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}
      </style>
    </div>
  );
};

interface DailyTipsWidgetProps {
  lang?: 'ru' | 'en';
}

export const DailyTipsWidget: React.FC<DailyTipsWidgetProps> = ({ lang = 'ru' }) => {
  const [currentTip, setCurrentTip] = useState(0);

  const tips = [
    { emoji: '💡', title: 'Пейте воду', text: 'Выпивайте стакан воды за 30 минут до еды для лучшего пищеварения' },
    { emoji: '🥗', title: 'Ешьте овощи', text: 'Пополняйте тарелку овощами на каждом приёме пищи' },
    { emoji: '🍎', title: 'Фрукты вместо сладостей', text: 'Замените десерты на свежие фрукты' },
    { emoji: '🏃', title: 'Будьте активны', text: 'Прогулка после еды помогает сжигать калории' },
    { emoji: '😴', title: 'Высыпайтесь', text: 'Недостаток сна замедляет метаболизм' },
    { emoji: '🧘', title: 'Меньше стресса', text: 'Стресс приводит к перееданию' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
      border: '1px solid #1f1f1f',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '-50%',
        right: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(255, 152, 0, 0.08) 0%, transparent 70%)',
        animation: 'rotate-slow 30s linear infinite',
      }}></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <span style={{ fontSize: '28px' }}>✨</span>
          <h3 style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: '800',
            color: '#ffffff',
            letterSpacing: '-0.02em',
          }}>
            Совет дня
          </h3>
        </div>

        <div style={{
          animation: 'fade-in-up 0.5s ease-out',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '12px',
          }}>
            <span style={{
              fontSize: '32px',
              flexShrink: 0,
              filter: 'drop-shadow(0 4px 8px rgba(255, 152, 0, 0.3))',
            }}>
              {tips[currentTip].emoji}
            </span>
            <div style={{ flex: 1 }}>
              <h4 style={{
                margin: '0 0 6px',
                fontSize: '15px',
                fontWeight: '700',
                color: '#ffffff',
              }}>
                {tips[currentTip].title}
              </h4>
              <p style={{
                margin: 0,
                fontSize: '13px',
                fontWeight: '500',
                color: '#b0b0b0',
                lineHeight: '1.4',
              }}>
                {tips[currentTip].text}
              </p>
            </div>
          </div>

          {/* Dots indicator */}
          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
            {tips.map((_, index) => (
              <div
                key={index}
                style={{
                  width: index === currentTip ? '20px' : '6px',
                  height: '6px',
                  borderRadius: '3px',
                  background: index === currentTip
                    ? 'linear-gradient(90deg, #FF9800 0%, #FF5722 100%)'
                    : '#262626',
                  transition: 'all 0.3s ease',
                  boxShadow: index === currentTip ? '0 0 10px rgba(255, 152, 0, 0.5)' : 'none',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes rotate-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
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
        `}
      </style>
    </div>
  );
};
