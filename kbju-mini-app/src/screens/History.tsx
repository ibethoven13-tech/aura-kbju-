import React, { useState, useMemo } from 'react';
import { useUserStore } from '../hooks/useUserStore';

interface HistoryProps {
  lang?: Language;
  onClose?: () => void;
}

type Language = 'ru' | 'en';

export const History: React.FC<HistoryProps> = ({ lang = 'ru', onClose }) => {
  const { meals, addMeal, deleteMeal } = useUserStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editingMeal, setEditingMeal] = useState<typeof meals[0] | null>(null);

  // Group meals by date
  const mealsByDate = useMemo(() => {
    const grouped = new Map<string, typeof meals>();

    meals.forEach(meal => {
      const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
      const dateKey = mealDate.toISOString().split('T')[0];

      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(meal);
    });

    // Sort dates descending
    const sortedDates = Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a));

    return sortedDates.map(dateKey => ({
      date: new Date(dateKey),
      meals: grouped.get(dateKey)!
    }));
  }, [meals]);

  // Filter by search
  const filteredDates = useMemo(() => {
    if (!searchQuery) return mealsByDate;

    return mealsByDate.filter(({ meals: dayMeals }) =>
      dayMeals.some(meal =>
        meal.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [mealsByDate, searchQuery]);

  // Get meal type label
  const getMealTypeLabel = (type: string) => {
    const labels = {
      breakfast: 'Завтрак',
      lunch: 'Обед',
      dinner: 'Ужин',
      snack: 'Перекус'
    };
    return labels[type as keyof typeof labels] || type;
  };

  // Calculate daily totals
  const getDailyTotals = (dayMeals: typeof meals) => {
    return dayMeals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      fats: acc.fats + meal.fats,
      carbs: acc.carbs + meal.carbs
    }), { calories: 0, protein: 0, fats: 0, carbs: 0 });
  };

  // Copy meal to today
  const copyMealToToday = (meal: typeof meals[0]) => {
    addMeal({
      ...meal,
      date: new Date()
    });
  };

  // Delete meal
  const handleDeleteMeal = (mealId: string) => {
    if (confirm('Удалить эту запись?')) {
      deleteMeal(mealId);
    }
  };

  // Format date
  const formatDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - compareDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    if (diffDays === 2) return 'Позавчера';

    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
    });
  };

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
            История
          </h1>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '20px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 Поиск по названию"
          style={{
            width: '100%',
            padding: '14px 16px',
            background: '#121212',
            border: '1px solid #1f1f1f',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '15px',
            outline: 'none',
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = '#262626'}
          onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
        />
      </div>

      {/* History List */}
      <div style={{ padding: '0 20px 20px' }}>
        {filteredDates.length === 0 ? (
          <div style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
          }}>
            <p style={{
              fontSize: '48px',
              marginBottom: '12px',
            }}>
              🍽️
            </p>
            <p style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#b0b0b0',
              marginBottom: '8px',
            }}>
              {searchQuery ? 'Ничего не найдено' : 'История пуста'}
            </p>
            <p style={{
              fontSize: '12px',
              fontWeight: '500',
              color: '#606060',
            }}>
              {searchQuery ? 'Попробуйте другой запрос' : 'Добавьте первый приём пищи'}
            </p>
          </div>
        ) : (
          filteredDates.map(({ date, meals: dayMeals }) => {
            const totals = getDailyTotals(dayMeals);

            return (
              <div
                key={date.toISOString()}
                style={{
                  marginBottom: '24px',
                }}
              >
                {/* Date Header */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: '700',
                    margin: 0,
                  }}>
                    {formatDate(date)}
                  </h3>
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                  }}>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      padding: '4px 8px',
                      background: '#1a1a1a',
                      borderRadius: '6px',
                      color: '#b0b0b0',
                    }}>
                      {dayMeals.length} {dayMeals.length === 1 ? 'запись' : dayMeals.length < 5 ? 'записи' : 'записей'}
                    </span>
                  </div>
                </div>

                {/* Daily Totals */}
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  marginBottom: '12px',
                }}>
                  <div style={{
                    flex: 1,
                    padding: '10px',
                    background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '700',
                      color: '#ffffff',
                      marginBottom: '2px',
                    }}>
                      {totals.calories}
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
                  <div style={{
                    flex: 1,
                    padding: '10px',
                    background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '700',
                      color: '#4CAF50',
                      marginBottom: '2px',
                    }}>
                      {totals.protein}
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
                  <div style={{
                    flex: 1,
                    padding: '10px',
                    background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '700',
                      color: '#FFC107',
                      marginBottom: '2px',
                    }}>
                      {totals.fats}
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
                  <div style={{
                    flex: 1,
                    padding: '10px',
                    background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '700',
                      color: '#FF5722',
                      marginBottom: '2px',
                    }}>
                      {totals.carbs}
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

                {/* Meals List */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}>
                  {dayMeals.map((meal) => (
                    <div
                      key={meal.id}
                      style={{
                        padding: '14px',
                        background: '#0a0a0a',
                        border: '1px solid #1f1f1f',
                        borderRadius: '12px',
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                      }}>
                        {/* Emoji */}
                        <span style={{
                          fontSize: '28px',
                          minWidth: '40px',
                          textAlign: 'center',
                        }}>
                          {meal.emoji}
                        </span>

                        {/* Info */}
                        <div style={{ flex: 1 }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '4px',
                          }}>
                            <p style={{
                              fontSize: '14px',
                              fontWeight: '600',
                              color: '#ffffff',
                              margin: 0,
                            }}>
                              {meal.name}
                            </p>
                            <span style={{
                              fontSize: '10px',
                              fontWeight: '600',
                              padding: '2px 6px',
                              background: '#1a1a1a',
                              borderRadius: '4px',
                              color: '#808080',
                            }}>
                              {getMealTypeLabel(meal.mealType)}
                            </span>
                          </div>

                          <p style={{
                            fontSize: '12px',
                            fontWeight: '500',
                            color: '#606060',
                            margin: 0,
                          }}>
                            {meal.calories} ккал • Б: {meal.protein}г • Ж: {meal.fats}г • У: {meal.carbs}г
                          </p>
                        </div>

                        {/* Actions */}
                        <div style={{
                          display: 'flex',
                          gap: '4px',
                        }}>
                          <button
                            onClick={() => copyMealToToday(meal)}
                            style={{
                              padding: '8px',
                              background: 'transparent',
                              border: '1px solid #262626',
                              borderRadius: '8px',
                              color: '#4CAF50',
                              fontSize: '16px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = '#1a1a1a';
                              e.currentTarget.style.borderColor = '#4CAF50';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.borderColor = '#262626';
                            }}
                            title="Скопировать на сегодня"
                          >
                            📋
                          </button>
                          <button
                            onClick={() => handleDeleteMeal(meal.id)}
                            style={{
                              padding: '8px',
                              background: 'transparent',
                              border: '1px solid #262626',
                              borderRadius: '8px',
                              color: '#FF6B6B',
                              fontSize: '16px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = '#1a1a1a';
                              e.currentTarget.style.borderColor = '#FF6B6B';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.borderColor = '#262626';
                            }}
                            title="Удалить"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Stats Footer */}
      {meals.length > 0 && (
        <div style={{
          padding: '20px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          borderTop: '1px solid #1f1f1f',
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
          }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '20px',
                fontWeight: '800',
                color: '#ffffff',
                marginBottom: '4px',
              }}>
                {meals.length}
              </p>
              <p style={{
                fontSize: '10px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                Всего записей
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '20px',
                fontWeight: '800',
                color: '#4CAF50',
                marginBottom: '4px',
              }}>
                {mealsByDate.length}
              </p>
              <p style={{
                fontSize: '10px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                Дней
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontSize: '20px',
                fontWeight: '800',
                color: '#FFC107',
                marginBottom: '4px',
              }}>
                {Math.round(meals.reduce((sum, m) => sum + m.calories, 0) / meals.length)}
              </p>
              <p style={{
                fontSize: '10px',
                fontWeight: '600',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                Среднее
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
