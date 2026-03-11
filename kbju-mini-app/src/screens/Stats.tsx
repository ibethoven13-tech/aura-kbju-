import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useTranslations } from '../i18n/translations';
import type { Language, Meal } from '../types';

interface StatsScreenProps {
  lang?: Language;
  achievements?: any[];
}

export const Stats: React.FC<StatsScreenProps> = ({ lang = 'ru', achievements = [] }) => {
  const { t } = useTranslations(lang);
  const { meals, user } = useUserStore();

  const [period, setPeriod] = useState<'week' | 'month'>('week');

  // Calculate period stats
  const getPeriodStats = () => {
    const now = new Date();
    const days = period === 'week' ? 7 : 30;
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const periodMeals = meals.filter((m) => new Date(m.date) >= startDate);
    const totalCalories = periodMeals.reduce((sum, m) => sum + m.calories, 0);
    const totalProteins = periodMeals.reduce((sum, m) => sum + m.protein, 0);
    const totalFats = periodMeals.reduce((sum, m) => sum + m.fats, 0);
    const totalCarbs = periodMeals.reduce((sum, m) => sum + m.carbs, 0);

    const daysWithEntries = new Set(periodMeals.map((m) => new Date(m.date).toDateString())).size;
    const avgPerDay = daysWithEntries > 0 ? Math.round(totalCalories / daysWithEntries) : 0;

    return {
      totalCalories,
      avgPerDay,
      daysWithEntries,
      totalMeals: periodMeals.length,
      proteins: totalProteins,
      fats: totalFats,
      carbs: totalCarbs,
    };
  };

  // Get daily calories for chart
  const getDailyCalories = () => {
    const now = new Date();
    const days = period === 'week' ? 7 : 30;
    const dailyData: { date: Date; calories: number; target: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      date.setHours(0, 0, 0, 0);

      const dayMeals = meals.filter((m) => {
        const mealDate = m.date instanceof Date ? m.date : new Date(m.date);
        const normalizedDate = new Date(mealDate);
        normalizedDate.setHours(0, 0, 0, 0);
        return normalizedDate.getTime() === date.getTime();
      });

      dailyData.push({
        date,
        calories: dayMeals.reduce((sum, m) => sum + m.calories, 0),
        target: user?.targetCalories || 2000,
      });
    }

    return dailyData;
  };

  // Calculate streak
  const getStreak = () => {
    let streak = 0;
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayMeals = meals.filter((m) => {
        const mealDate = m.date instanceof Date ? m.date : new Date(m.date);
        const normalizedDate = new Date(mealDate);
        normalizedDate.setHours(0, 0, 0, 0);
        return normalizedDate.getTime() === date.getTime();
      });

      if (dayMeals.length > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return streak;
  };

  const periodStats = getPeriodStats();
  const dailyCalories = getDailyCalories();
  const streak = getStreak();
  const maxCalories = Math.max(...dailyCalories.map(d => Math.max(d.calories, d.target)));

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #080808 0%, #0d0d0d 100%)',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
      paddingBottom: '120px',
      padding: '20px',
    }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: '800',
          lineHeight: '1.2',
          letterSpacing: '-0.03em',
          marginBottom: '4px',
          background: 'linear-gradient(135deg, #ffffff 0%, #808080 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          {t('statsTitle')}
        </h1>
        <p style={{
          fontSize: '14px',
          fontWeight: '500',
          lineHeight: '1.4',
          color: '#606060',
        }}>
          Твой прогресс за {period === 'week' ? 'неделю' : 'месяц'}
        </p>
      </div>

      {/* Period Toggle */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        padding: '4px',
        background: '#0f0f0f',
        borderRadius: '14px',
        border: '1px solid #1f1f1f',
      }}>
        <button
          onClick={() => setPeriod('week')}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '10px',
            background: period === 'week' ? '#ffffff' : 'transparent',
            color: period === 'week' ? '#000000' : '#606060',
            fontWeight: '700',
            fontSize: '14px',
            letterSpacing: '-0.01em',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          {t('statsWeek')}
        </button>
        <button
          onClick={() => setPeriod('month')}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '10px',
            background: period === 'month' ? '#ffffff' : 'transparent',
            color: period === 'month' ? '#000000' : '#606060',
            fontWeight: '700',
            fontSize: '14px',
            letterSpacing: '-0.01em',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          {t('statsMonth')}
        </button>
      </div>

      {/* Streak Card */}
      <div style={{
        marginBottom: '20px',
        padding: '20px',
        background: 'linear-gradient(135deg, #FF6B6B 0%, #ee5a6f 100%)',
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
        }}>
          🔥
        </div>
        <div style={{ flex: 1 }}>
          <p style={{
            fontSize: '13px',
            fontWeight: '600',
            lineHeight: '1.3',
            color: 'rgba(255, 255, 255, 0.8)',
            marginBottom: '2px',
          }}>
            Твоя серия
          </p>
          <p style={{
            fontSize: '28px',
            fontWeight: '800',
            lineHeight: '1',
            letterSpacing: '-0.03em',
            color: '#ffffff',
          }}>
            {streak} {streak === 1 ? 'день' : streak > 1 && streak < 5 ? 'дня' : 'дней'}
          </p>
        </div>
      </div>

      {/* Calorie Chart */}
      <div style={{
        marginBottom: '20px',
        padding: '20px',
        background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
        border: '1px solid #1f1f1f',
        borderRadius: '20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <p style={{
              fontSize: '13px',
              fontWeight: '600',
              lineHeight: '1.3',
              color: '#808080',
              marginBottom: '4px',
            }}>
              Среднее в день
            </p>
            <p style={{
              fontSize: '24px',
              fontWeight: '800',
              lineHeight: '1',
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}>
              {periodStats.avgPerDay}
              <span style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#606060',
                marginLeft: '4px',
              }}> ккал</span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{
              fontSize: '13px',
              fontWeight: '600',
              lineHeight: '1.3',
              color: '#808080',
              marginBottom: '4px',
            }}>
              Цель
            </p>
            <p style={{
              fontSize: '18px',
              fontWeight: '700',
              lineHeight: '1',
              color: '#ffffff',
            }}>
              {user?.targetCalories || 2000}
            </p>
          </div>
        </div>

        {/* Bar Chart */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '6px',
          height: '100px',
          marginBottom: '12px',
        }}>
          {dailyCalories.map((day, index) => {
            const heightPct = maxCalories > 0 ? (day.calories / maxCalories) * 100 : 0;
            const isToday = index === dailyCalories.length - 1;
            const isOverTarget = day.calories > day.target;

            return (
              <div
                key={index}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: `${heightPct}%`,
                    minWidth: '8px',
                    borderRadius: '4px',
                    background: isOverTarget
                      ? 'linear-gradient(180deg, #FF6B6B 0%, #ee5a6f 100%)'
                      : isToday
                      ? 'linear-gradient(180deg, #4ECDC4 0%, #44a08d 100%)'
                      : 'linear-gradient(180deg, #ffffff 0%, #e0e0e0 100%)',
                    position: 'relative',
                  }}
                >
                  {day.calories > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '-20px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '10px',
                      fontWeight: '700',
                      color: '#808080',
                      whiteSpace: 'nowrap',
                    }}>
                      {day.calories > 0 && day.calories}
                    </div>
                  )}
                </div>
                <div style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  background: isToday ? '#4ECDC4' : '#262626',
                }} />
              </div>
            );
          })}
        </div>

        {/* Target Line */}
        <div style={{
          position: 'relative',
          height: '4px',
          background: '#1a1a1a',
          borderRadius: '2px',
          marginBottom: '8px',
        }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: `${Math.min(100, (periodStats.avgPerDay / (user?.targetCalories || 2000)) * 100)}%`,
              height: '100%',
              background: periodStats.avgPerDay <= (user?.targetCalories || 2000)
                ? 'linear-gradient(90deg, #4CAF50 0%, #66BB6A 100%)'
                : 'linear-gradient(90deg, #FF6B6B 0%, #ee5a6f 100%)',
              borderRadius: '2px',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{
            fontSize: '11px',
            fontWeight: '600',
            color: '#606060',
          }}>
            {period === 'week' ? '7 дней' : '30 дней'}
          </span>
          <span style={{
            fontSize: '11px',
            fontWeight: '600',
            color: periodStats.avgPerDay <= (user?.targetCalories || 2000) ? '#4CAF50' : '#FF6B6B',
          }}>
            {Math.round((periodStats.avgPerDay / (user?.targetCalories || 2000)) * 100)}% от нормы
          </span>
        </div>
      </div>

      {/* Macro Stats */}
      <div style={{
        marginBottom: '20px',
        padding: '20px',
        background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
        border: '1px solid #1f1f1f',
        borderRadius: '20px',
      }}>
        <p style={{
          fontSize: '13px',
          fontWeight: '600',
          lineHeight: '1.3',
          color: '#808080',
          marginBottom: '16px',
        }}>
          Макронутриенты за период
        </p>

        <div style={{ display: 'flex', gap: '12px' }}>
          {[
            { label: 'Белки', value: Math.round(periodStats.proteins), color: '#4CAF50', unit: 'г' },
            { label: 'Углеводы', value: Math.round(periodStats.carbs), color: '#FFC107', unit: 'г' },
            { label: 'Жиры', value: Math.round(periodStats.fats), color: '#FF5722', unit: 'г' },
          ].map((macro) => (
            <div
              key={macro.label}
              style={{
                flex: 1,
                padding: '16px 12px',
                background: '#0a0a0a',
                borderRadius: '14px',
                border: '1px solid #1f1f1f',
                textAlign: 'center',
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                margin: '0 auto 8px',
                background: `${macro.color}20`,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <span style={{ fontSize: '16px' }}>
                  {macro.label === 'Белки' ? '💪' : macro.label === 'Углеводы' ? '🌾' : '💧'}
                </span>
              </div>
              <p style={{
                fontSize: '20px',
                fontWeight: '800',
                lineHeight: '1',
                color: macro.color,
                marginBottom: '2px',
              }}>
                {macro.value}
              </p>
              <p style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                {macro.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{
        display: 'flex',
        gap: '12px',
      }}>
        <div style={{
          flex: 1,
          padding: '16px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
        }}>
          <p style={{
            fontSize: '11px',
            fontWeight: '600',
            lineHeight: '1.3',
            color: '#606060',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            Дней с записями
          </p>
          <p style={{
            fontSize: '24px',
            fontWeight: '800',
            lineHeight: '1',
            color: '#ffffff',
          }}>
            {periodStats.daysWithEntries}
            <span style={{
              fontSize: '13px',
              fontWeight: '600',
              color: '#606060',
              marginLeft: '2px',
            }}>
              /{period === 'week' ? 7 : 30}
            </span>
          </p>
        </div>

        <div style={{
          flex: 1,
          padding: '16px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
        }}>
          <p style={{
            fontSize: '11px',
            fontWeight: '600',
            lineHeight: '1.3',
            color: '#606060',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            Всего приёмов
          </p>
          <p style={{
            fontSize: '24px',
            fontWeight: '800',
            lineHeight: '1',
            color: '#ffffff',
          }}>
            {periodStats.totalMeals}
          </p>
        </div>
      </div>
    </div>
  );
};
