import React, { useState, useMemo } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';

type PeriodType = 'day' | 'week' | 'month' | 'year';

interface StatisticsProps {
  lang?: Language;
  onClose?: () => void;
}

type Language = 'ru' | 'en';

export const Statistics: React.FC<StatisticsProps> = ({ lang = 'ru', onClose }) => {
  const { user, meals } = useUserStore();
  const [period, setPeriod] = useState<PeriodType>('week');

  // Filter meals by period
  const filteredMeals = useMemo(() => {
    if (!meals || meals.length === 0) return [];

    const now = new Date();
    const cutoffDate = new Date();

    switch (period) {
      case 'day':
        cutoffDate.setDate(now.getDate() - 1);
        break;
      case 'week':
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return meals.filter(meal => {
      const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
      return mealDate >= cutoffDate && mealDate <= now;
    });
  }, [meals, period]);

  // Calculate total stats
  const totalStats = useMemo(() => {
    return filteredMeals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      fats: acc.fats + meal.fats,
      carbs: acc.carbs + meal.carbs,
      count: acc.count + 1
    }), { calories: 0, protein: 0, fats: 0, carbs: 0, count: 0 });
  }, [filteredMeals]);

  // Calculate stats by meal type
  const statsByMealType = useMemo(() => {
    const types = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
    return types.map(type => ({
      type,
      label: {
        breakfast: 'Завтрак',
        lunch: 'Обед',
        dinner: 'Ужин',
        snack: 'Перекус'
      }[type],
      meals: filteredMeals.filter(m => m.mealType === type),
      totalCalories: filteredMeals.filter(m => m.mealType === type).reduce((sum, m) => sum + m.calories, 0),
      totalProteins: filteredMeals.filter(m => m.mealType === type).reduce((sum, m) => sum + m.protein, 0),
      totalFats: filteredMeals.filter(m => m.mealType === type).reduce((sum, m) => sum + m.fats, 0),
      totalCarbs: filteredMeals.filter(m => m.mealType === type).reduce((sum, m) => sum + m.carbs, 0)
    })).filter(item => item.meals.length > 0);
  }, [filteredMeals]);

  // Calculate daily averages
  const dailyAverages = useMemo(() => {
    const days = period === 'day' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : 365;
    return {
      calories: Math.round(totalStats.calories / days),
      protein: Math.round((totalStats.protein / days) * 10) / 10,
      fats: Math.round((totalStats.fats / days) * 10) / 10,
      carbs: Math.round((totalStats.carbs / days) * 10) / 10
    };
  }, [totalStats, period]);

  // Calculate daily data for chart
  const dailyData = useMemo(() => {
    const days = period === 'day' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : 30;
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dayMeals = filteredMeals.filter(meal => {
        const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
        const normalizedMealDate = new Date(mealDate);
        normalizedMealDate.setHours(0, 0, 0, 0);
        return normalizedMealDate.getTime() === date.getTime();
      });

      data.push({
        date,
        calories: dayMeals.reduce((sum, m) => sum + m.calories, 0),
        protein: dayMeals.reduce((sum, m) => sum + m.protein, 0),
        fats: dayMeals.reduce((sum, m) => sum + m.fats, 0),
        carbs: dayMeals.reduce((sum, m) => sum + m.carbs, 0)
      });
    }

    return data;
  }, [filteredMeals, period]);

  // Max value for chart scaling
  const maxCalories = Math.max(...dailyData.map(d => d.calories), user?.targetCalories || 2000);

  // Get weight history
  const weightHistory = useMemo(() => {
    try {
      const saved = localStorage.getItem('aura_weight_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((e: any) => ({
          ...e,
          date: new Date(e.date)
        }));
      }
    } catch (e) {
      console.error('Failed to parse weight history:', e);
    }
    return [];
  }, []);

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Дата', 'Тип', 'Название', 'Калории', 'Белки', 'Жиры', 'Углеводы'];
    const rows = filteredMeals.map(meal => [
      meal.date instanceof Date ? meal.date.toLocaleDateString('ru-RU') : new Date(meal.date).toLocaleDateString('ru-RU'),
      meal.mealType,
      meal.name,
      meal.calories,
      meal.protein,
      meal.fats,
      meal.carbs
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `aura_stats_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user) return null;

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000000',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      paddingBottom: '120px',
    }}>
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid #1f1f1f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#ffffff',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '0',
            }}
          >
            ←
          </button>
          <h1 style={{
            fontSize: '20px',
            fontWeight: '700',
            lineHeight: '1.2',
            margin: 0,
          }}>
            Статистика
          </h1>
        </div>
      </div>

      {/* Period Selector */}
      <div style={{ padding: '20px' }}>
        <div style={{
          display: 'flex',
          gap: '8px',
          background: '#121212',
          borderRadius: '12px',
          padding: '4px',
        }}>
          {(['day', 'week', 'month', 'year'] as PeriodType[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                flex: 1,
                padding: '10px',
                background: period === p ? '#1f1f1f' : 'transparent',
                border: 'none',
                borderRadius: '8px',
                color: period === p ? '#ffffff' : '#808080',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {p === 'day' ? 'День' : p === 'week' ? 'Неделя' : p === 'month' ? 'Месяц' : 'Год'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ padding: '0 20px 20px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginBottom: '20px',
        }}>
          <div style={{
            padding: '16px',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
          }}>
            <p style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#606060',
              marginBottom: '4px',
              textTransform: 'uppercase',
            }}>
              Всего калорий
            </p>
            <p style={{
              fontSize: '20px',
              fontWeight: '800',
              color: '#ffffff',
            }}>
              {totalStats.calories.toLocaleString('ru-RU')}
            </p>
          </div>
          <div style={{
            padding: '16px',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
          }}>
            <p style={{
              fontSize: '11px',
              fontWeight: '600',
              color: '#606060',
              marginBottom: '4px',
              textTransform: 'uppercase',
            }}>
              Записей
            </p>
            <p style={{
              fontSize: '20px',
              fontWeight: '800',
              color: '#ffffff',
            }}>
              {totalStats.count}
            </p>
          </div>
        </div>

        {/* Daily Averages */}
        <div style={{
          padding: '16px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '14px',
          marginBottom: '20px',
        }}>
          <p style={{
            fontSize: '13px',
            fontWeight: '600',
            color: '#b0b0b0',
            marginBottom: '12px',
          }}>
            Среднее в день
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '8px',
          }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#ffffff',
                marginBottom: '2px',
              }}>
                {dailyAverages.calories}
              </p>
              <p style={{
                fontSize: '9px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                ккал
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#4CAF50',
                marginBottom: '2px',
              }}>
                {dailyAverages.protein}
              </p>
              <p style={{
                fontSize: '9px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                белки
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#FFC107',
                marginBottom: '2px',
              }}>
                {dailyAverages.fats}
              </p>
              <p style={{
                fontSize: '9px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                жиры
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#FF5722',
                marginBottom: '2px',
              }}>
                {dailyAverages.carbs}
              </p>
              <p style={{
                fontSize: '9px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                углев.
              </p>
            </div>
          </div>
        </div>

        {/* Daily Calorie Chart */}
        <div style={{
          padding: '16px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '14px',
          marginBottom: '20px',
        }}>
          <p style={{
            fontSize: '15px',
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: '16px',
          }}>
            Калории по дням
          </p>

          {/* Bar Chart */}
          <div style={{
            height: '120px',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '4px',
            marginBottom: '8px',
          }}>
            {dailyData.map((day, index) => {
              const height = Math.max(10, (day.calories / maxCalories) * 100);
              const isToday = index === dailyData.length - 1;

              return (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    height: `${height}%`,
                    background: isToday
                      ? 'linear-gradient(180deg, #4CAF50 0%, #66BB6A 100%)'
                      : day.calories >= (user?.targetCalories || 2000)
                      ? 'linear-gradient(180deg, #FFC107 0%, #FFB300 100%)'
                      : 'linear-gradient(180deg, #666666 0%, #444444 100%)',
                    borderRadius: '4px 4px 0 0',
                    minHeight: '4px',
                    position: 'relative',
                  }}
                >
                  {day.calories > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '-20px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '9px',
                      fontWeight: '600',
                      color: '#b0b0b0',
                      whiteSpace: 'nowrap',
                    }}>
                      {day.calories}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Target Line */}
          <div style={{
            position: 'relative',
            marginBottom: '8px',
          }}>
            <div style={{
              position: 'absolute',
              left: '0',
              right: '0',
              top: `-${(user?.targetCalories || 2000) / maxCalories * 120}px`,
              height: '1px',
              background: 'rgba(255, 255, 255, 0.2)',
              borderStyle: 'dashed',
            }} />
          </div>

          {/* Date Labels */}
          <div style={{
            display: 'flex',
            gap: '4px',
            fontSize: '8px',
            fontWeight: '600',
            color: '#606060',
          }}>
            {dailyData.map((day, index) => (
              <div
                key={index}
                style={{
                  flex: 1,
                  textAlign: 'center',
                }}
              >
                {index === 0 || index === dailyData.length - 1 || index === Math.floor(dailyData.length / 2)
                  ? day.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
                  : ''}
              </div>
            ))}
          </div>
        </div>

        {/* Stats by Meal Type - Pie Chart */}
        {statsByMealType.length > 0 && (
          <div style={{
            padding: '16px',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            marginBottom: '20px',
          }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '16px',
            }}>
              Распределение по приёмам пищи
            </p>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              {/* Pie Chart */}
              <div style={{
                position: 'relative',
                width: '120px',
                height: '120px',
                flexShrink: 0,
              }}>
                <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                  {statsByMealType.map((item, index) => {
                    const percentage = item.totalCalories / totalStats.calories;
                    const dashArray = percentage * 251.2;
                    const offset = index === 0
                      ? 0
                      : statsByMealType.slice(0, index).reduce((sum, i) => sum + (i.totalCalories / totalStats.calories) * 251.2, 0);

                    const colors = ['#4CAF50', '#FFC107', '#FF5722', '#2196F3'];

                    return (
                      <circle
                        key={item.type}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={colors[index]}
                        strokeWidth="20"
                        strokeDasharray={`${dashArray} 251.2`}
                        strokeDashoffset={`-${offset}`}
                        style={{ transition: 'all 0.3s ease' }}
                      />
                    );
                  })}
                </svg>
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                }}>
                  <p style={{
                    fontSize: '18px',
                    fontWeight: '800',
                    color: '#ffffff',
                    lineHeight: '1',
                  }}>
                    {totalStats.calories}
                  </p>
                  <p style={{
                    fontSize: '8px',
                    fontWeight: '600',
                    color: '#606060',
                  }}>
                    ккал
                  </p>
                </div>
              </div>

              {/* Legend */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {statsByMealType.map((item, index) => {
                  const colors = ['#4CAF50', '#FFC107', '#FF5722', '#2196F3'];
                  const percentage = Math.round((item.totalCalories / totalStats.calories) * 100);

                  return (
                    <div key={item.type} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '3px',
                        background: colors[index],
                      }} />
                      <div style={{ flex: 1 }}>
                        <p style={{
                          fontSize: '12px',
                          fontWeight: '500',
                          color: '#ffffff',
                          marginBottom: '1px',
                        }}>
                          {item.label}
                        </p>
                        <p style={{
                          fontSize: '10px',
                          fontWeight: '600',
                          color: '#606060',
                        }}>
                          {item.totalCalories} ккал ({percentage}%)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Weight Trend */}
        {weightHistory.length > 0 && (
          <div style={{
            padding: '16px',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            marginBottom: '20px',
          }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '16px',
            }}>
              Тренд веса
            </p>

            <div style={{
              height: '80px',
              position: 'relative',
              marginBottom: '8px',
            }}>
              <svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${weightHistory.length * 20} 80`}
                preserveAspectRatio="none"
                style={{
                  overflow: 'visible',
                }}
              >
                <polyline
                  fill="none"
                  stroke="url(#weightGradient)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={weightHistory.map((entry: any, i: number) => {
                    const minWeight = Math.min(...weightHistory.map((w: any) => w.weight));
                    const maxWeight = Math.max(...weightHistory.map((w: any) => w.weight));
                    const y = 75 - ((entry.weight - minWeight) / (maxWeight - minWeight || 1)) * 70;
                    return `${i * 20},${y}`;
                  }).join(' ')}
                />

                <defs>
                  <linearGradient id="weightGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4CAF50" />
                    <stop offset="100%" stopColor="#45a049" />
                  </linearGradient>
                </defs>

                {weightHistory.map((entry: any, i: number) => {
                  const minWeight = Math.min(...weightHistory.map((w: any) => w.weight));
                  const maxWeight = Math.max(...weightHistory.map((w: any) => w.weight));
                  const y = 75 - ((entry.weight - minWeight) / (maxWeight - minWeight || 1)) * 70;

                  return (
                    <circle
                      key={i}
                      cx={i * 20}
                      cy={y}
                      r="3"
                      fill="#4CAF50"
                    />
                  );
                })}
              </svg>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: '600', color: '#606060' }}>
              <span>{Math.round(Math.min(...weightHistory.map((w: any) => w.weight)))} кг</span>
              <span>{Math.round(Math.max(...weightHistory.map((w: any) => w.weight)))} кг</span>
            </div>
          </div>
        )}

        {/* Export Button */}
        <button
          onClick={exportToCSV}
          style={{
            width: '100%',
            padding: '14px',
            background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
            color: '#ffffff',
            fontWeight: '700',
            fontSize: '14px',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          📊 Экспорт в CSV
        </button>
      </div>
    </div>
  );
};
