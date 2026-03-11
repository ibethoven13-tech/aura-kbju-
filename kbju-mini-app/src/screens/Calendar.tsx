import React, { useState, useMemo } from 'react';
import { useUserStore } from '../hooks/useUserStore';

interface CalendarProps {
  lang?: Language;
  onClose?: () => void;
}

type Language = 'ru' | 'en';
type ViewType = 'month' | 'year';

export const Calendar: React.FC<CalendarProps> = ({ lang = 'ru', onClose }) => {
  const { meals } = useUserStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Get current month/year
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Days in month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  // Month names
  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  // Day names
  const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  // Calculate streak days
  const streakDays = useMemo(() => {
    const daysWithMeals = new Set<string>();

    meals.forEach(meal => {
      const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
      const dateKey = mealDate.toISOString().split('T')[0];
      daysWithMeals.add(dateKey);
    });

    // Calculate current streak
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dateKey = date.toISOString().split('T')[0];
      if (daysWithMeals.has(dateKey)) {
        streak++;
      } else if (i > 0) {
        // Allow today to not have meals yet
        break;
      }
    }

    return { days: daysWithMeals, streak };
  }, [meals]);

  // Get meal data for a specific date
  const getMealsForDate = (date: Date) => {
    return meals.filter(meal => {
      const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
      const normalizedMealDate = new Date(mealDate);
      normalizedMealDate.setHours(0, 0, 0, 0);

      const normalizedDate = new Date(date);
      normalizedDate.setHours(0, 0, 0, 0);

      return normalizedMealDate.getTime() === normalizedDate.getTime();
    });
  };

  // Check if date is today
  const isToday = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return today.getTime() === compareDate.getTime();
  };

  // Check if date has meals
  const hasMeals = (date: Date) => {
    const dateKey = date.toISOString().split('T')[0];
    return streakDays.days.has(dateKey);
  };

  // Get day status
  const getDayStatus = (date: Date) => {
    const dayMeals = getMealsForDate(date);
    if (dayMeals.length === 0) return 'empty';

    const totalCalories = dayMeals.reduce((sum, m) => sum + m.calories, 0);
    const targetCalories = 2000; // Could get from user

    if (totalCalories >= targetCalories) return 'success';
    if (totalCalories >= targetCalories * 0.8) return 'warning';
    return 'low';
  };

  // Navigate to previous month
  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  // Navigate to next month
  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Navigate to previous year
  const prevYear = () => {
    setCurrentDate(new Date(currentYear - 1, 0, 1));
  };

  // Navigate to next year
  const nextYear = () => {
    setCurrentDate(new Date(currentYear + 1, 0, 1));
  };

  // Go to today
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Handle day click
  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
  };

  // Close modal
  const closeModal = () => {
    setSelectedDate(null);
  };

  // Generate year view data
  const yearViewData = useMemo(() => {
    const months = [];
    for (let month = 0; month < 12; month++) {
      const daysInMonth = new Date(currentYear, month + 1, 0).getDate();
      let totalDaysWithMeals = 0;

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(currentYear, month, day);
        if (hasMeals(date)) {
          totalDaysWithMeals++;
        }
      }

      months.push({
        month,
        name: monthNames[month],
        totalDays: daysInMonth,
        daysWithMeals: totalDaysWithMeals,
        percentage: Math.round((totalDaysWithMeals / daysInMonth) * 100)
      });
    }
    return months;
  }, [currentYear, streakDays.days]);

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
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: '20px',
              fontWeight: '700',
              lineHeight: '1.2',
              margin: 0,
            }}>
              Календарь
            </h1>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ padding: '20px' }}>
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
        }}>
          <button
            onClick={() => setView('month')}
            style={{
              flex: 1,
              padding: '10px',
              background: view === 'month' ? '#1f1f1f' : 'transparent',
              border: '1px solid #1f1f1f',
              borderRadius: '8px',
              color: view === 'month' ? '#ffffff' : '#808080',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Месяц
          </button>
          <button
            onClick={() => setView('year')}
            style={{
              flex: 1,
              padding: '10px',
              background: view === 'year' ? '#1f1f1f' : 'transparent',
              border: '1px solid #1f1f1f',
              borderRadius: '8px',
              color: view === 'year' ? '#ffffff' : '#808080',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Год
          </button>
        </div>

        {view === 'month' ? (
          <>
            {/* Month Navigation */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
            }}>
              <button
                onClick={prevMonth}
                style={{
                  padding: '8px 16px',
                  background: '#1f1f1f',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                ←
              </button>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  margin: 0,
                }}>
                  {monthNames[currentMonth]} {currentYear}
                </h2>
              </div>
              <button
                onClick={nextMonth}
                style={{
                  padding: '8px 16px',
                  background: '#1f1f1f',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                →
              </button>
            </div>

            <button
              onClick={goToToday}
              style={{
                width: '100%',
                padding: '12px',
                background: '#1f1f1f',
                border: '1px solid #262626',
                borderRadius: '8px',
                color: '#b0b0b0',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '20px',
              }}
            >
              Сегодня
            </button>

            {/* Calendar Grid */}
            <div style={{
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '14px',
              padding: '16px',
            }}>
              {/* Day Names */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '4px',
                marginBottom: '8px',
              }}>
                {dayNames.map((day, index) => (
                  <div
                    key={day}
                    style={{
                      textAlign: 'center',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: index >= 5 ? '#4CAF50' : '#606060',
                      padding: '8px 0',
                    }}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '4px',
              }}>
                {/* Empty cells before first day */}
                {Array.from({ length: (firstDayOfMonth + 6) % 7 }).map((_, index) => (
                  <div key={`empty-${index}`} style={{ padding: '8px 0' }} />
                ))}

                {/* Days of month */}
                {Array.from({ length: daysInMonth }).map((_, index) => {
                  const day = index + 1;
                  const date = new Date(currentYear, currentMonth, day);
                  const status = getDayStatus(date);
                  const today = isToday(date);

                  return (
                    <button
                      key={day}
                      onClick={() => handleDayClick(date)}
                      style={{
                        padding: '8px 0',
                        background: today
                          ? 'rgba(76, 175, 80, 0.2)'
                          : status === 'success'
                          ? 'rgba(76, 175, 80, 0.15)'
                          : status === 'warning'
                          ? 'rgba(255, 193, 7, 0.15)'
                          : status === 'low'
                          ? 'rgba(255, 87, 34, 0.15)'
                          : 'transparent',
                        border: today
                          ? '1px solid #4CAF50'
                          : hasMeals(date)
                          ? '1px solid #262626'
                          : '1px solid transparent',
                        borderRadius: '8px',
                        color: today
                          ? '#4CAF50'
                          : hasMeals(date)
                          ? '#ffffff'
                          : '#404040',
                        fontSize: '13px',
                        fontWeight: today || hasMeals(date) ? '700' : '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        position: 'relative',
                      }}
                    >
                      {day}
                      {hasMeals(date) && (
                        <div style={{
                          position: 'absolute',
                          bottom: '2px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: '4px',
                          height: '4px',
                          borderRadius: '50%',
                          background: status === 'success'
                            ? '#4CAF50'
                            : status === 'warning'
                            ? '#FFC107'
                            : '#FF5722',
                        }} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={{
              display: 'flex',
              gap: '16px',
              marginTop: '16px',
              justifyContent: 'center',
            }}>
              {[
                { color: '#4CAF50', label: 'Норма' },
                { color: '#FFC107', label: 'Почти' },
                { color: '#FF5722', label: 'Мало' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: item.color,
                  }} />
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#606060',
                  }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Year View */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
            }}>
              <button
                onClick={prevYear}
                style={{
                  padding: '8px 16px',
                  background: '#1f1f1f',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                ←
              </button>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  margin: 0,
                }}>
                  {currentYear}
                </h2>
              </div>
              <button
                onClick={nextYear}
                style={{
                  padding: '8px 16px',
                  background: '#1f1f1f',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                →
              </button>
            </div>

            {/* Year Stats */}
            <div style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '14px',
              marginBottom: '20px',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}>
                <span style={{
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#b0b0b0',
                }}>
                  Текущий стрик
                </span>
                <span style={{
                  fontSize: '20px',
                  fontWeight: '800',
                  color: '#4CAF50',
                }}>
                  {streakDays.streak} дней
                </span>
              </div>
              <div style={{
                fontSize: '11px',
                fontWeight: '500',
                color: '#606060',
              }}>
                {yearViewData.reduce((sum, m) => sum + m.daysWithMeals, 0)} дней с записями
              </div>
            </div>

            {/* Month Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
            }}>
              {yearViewData.map((month) => (
                <button
                  key={month.month}
                  onClick={() => {
                    setCurrentDate(new Date(currentYear, month.month, 1));
                    setView('month');
                  }}
                  style={{
                    padding: '12px',
                    background: month.daysWithMeals > 0
                      ? 'rgba(76, 175, 80, 0.1)'
                      : '#121212',
                    border: month.daysWithMeals > 0
                      ? '1px solid rgba(76, 175, 80, 0.3)'
                      : '1px solid #1f1f1f',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <p style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: month.daysWithMeals > 0 ? '#4CAF50' : '#606060',
                    marginBottom: '4px',
                    margin: 0,
                  }}>
                    {month.name}
                  </p>
                  <p style={{
                    fontSize: '10px',
                    fontWeight: '500',
                    color: '#404040',
                    margin: 0,
                  }}>
                    {month.daysWithMeals}/{month.totalDays}
                  </p>
                  <div style={{
                    height: '3px',
                    background: '#1a1a1a',
                    borderRadius: '2px',
                    marginTop: '6px',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${month.percentage}%`,
                      background: 'linear-gradient(90deg, #4CAF50 0%, #66BB6A 100%)',
                      borderRadius: '2px',
                    }} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Day Detail Modal */}
      {selectedDate && (
        <div
          onClick={closeModal}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#121212',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              padding: '20px',
              maxWidth: '400px',
              width: '100%',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '700',
                margin: 0,
              }}>
                {selectedDate.toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                })}
              </h3>
              <button
                onClick={closeModal}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#808080',
                  fontSize: '20px',
                  cursor: 'pointer',
                  padding: '0',
                }}
              >
                ×
              </button>
            </div>

            {(() => {
              const dayMeals = getMealsForDate(selectedDate);
              const totalCalories = dayMeals.reduce((sum, m) => sum + m.calories, 0);
              const totalProteins = dayMeals.reduce((sum, m) => sum + m.protein, 0);
              const totalFats = dayMeals.reduce((sum, m) => sum + m.fats, 0);
              const totalCarbs = dayMeals.reduce((sum, m) => sum + m.carbs, 0);

              if (dayMeals.length === 0) {
                return (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px 0',
                  }}>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#606060',
                    }}>
                      Нет записей
                    </p>
                  </div>
                );
              }

              return (
                <>
                  {/* Totals */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '8px',
                    marginBottom: '16px',
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{
                        fontSize: '16px',
                        fontWeight: '700',
                        color: '#ffffff',
                        marginBottom: '2px',
                      }}>
                        {totalCalories}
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
                        {totalProteins}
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
                        {totalFats}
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
                        {totalCarbs}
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
                    maxHeight: '300px',
                    overflowY: 'auto',
                  }}>
                    {dayMeals.map((meal, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '12px',
                          background: '#0a0a0a',
                          border: '1px solid #1f1f1f',
                          borderRadius: '10px',
                          marginBottom: '8px',
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                        }}>
                          <span style={{ fontSize: '20px' }}>
                            {meal.emoji}
                          </span>
                          <div style={{ flex: 1 }}>
                            <p style={{
                              fontSize: '14px',
                              fontWeight: '600',
                              color: '#ffffff',
                              marginBottom: '2px',
                            }}>
                              {meal.name}
                            </p>
                            <p style={{
                              fontSize: '11px',
                              fontWeight: '500',
                              color: '#606060',
                            }}>
                              {meal.calories} ккал
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
