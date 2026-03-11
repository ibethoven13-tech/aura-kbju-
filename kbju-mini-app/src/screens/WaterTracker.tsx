import React, { useState, useMemo, useEffect } from 'react';
import { useUserStore } from '../hooks/useUserStore';

interface WaterTrackerProps {
  lang?: Language;
  onClose?: () => void;
}

type Language = 'ru' | 'en';

interface WaterEntry {
  date: Date;
  amount: number;
}

const WATER_GOALS = [1500, 2000, 2500, 3000];

export const WaterTracker: React.FC<WaterTrackerProps> = ({ lang = 'ru', onClose }) => {
  const { user } = useUserStore();
  const [waterGoal, setWaterGoal] = useState<number>(2000);
  const [waterHistory, setWaterHistory] = useState<WaterEntry[]>([]);
  const [todayIntake, setTodayIntake] = useState<number>(0);

  // Load water history from localStorage
  useEffect(() => {
    const savedGoal = localStorage.getItem('aura_water_goal');
    if (savedGoal) {
      setWaterGoal(parseInt(savedGoal));
    }

    const savedHistory = localStorage.getItem('aura_water_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setWaterHistory(parsed.map((e: any) => ({
          ...e,
          date: new Date(e.date)
        })));
      } catch (e) {
        console.error('Failed to parse water history:', e);
      }
    }
  }, []);

  // Calculate today's intake
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEntries = waterHistory.filter(entry => {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === today.getTime();
    });

    setTodayIntake(todayEntries.reduce((sum, entry) => sum + entry.amount, 0));
  }, [waterHistory]);

  // Save water goal
  const saveWaterGoal = (goal: number) => {
    setWaterGoal(goal);
    localStorage.setItem('aura_water_goal', goal.toString());
  };

  // Add water intake
  const addWater = (amount: number) => {
    const newEntry: WaterEntry = {
      date: new Date(),
      amount
    };

    const updatedHistory = [...waterHistory, newEntry];
    setWaterHistory(updatedHistory);
    localStorage.setItem('aura_water_history', JSON.stringify(updatedHistory));
  };

  // Calculate last 7 days data
  const weeklyData = useMemo(() => {
    const data = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dayEntries = waterHistory.filter(entry => {
        const entryDate = new Date(entry.date);
        entryDate.setHours(0, 0, 0, 0);
        return entryDate.getTime() === date.getTime();
      });

      data.push({
        date,
        amount: dayEntries.reduce((sum, entry) => sum + entry.amount, 0)
      });
    }

    return data;
  }, [waterHistory]);

  // Calculate percentage
  const percentage = Math.min(100, Math.round((todayIntake / waterGoal) * 100));

  // Quick add amounts
  const quickAdds = [100, 250, 500];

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
            Вода
          </h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Water Goal Selector */}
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
            Цель на день
          </p>
          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}>
            {WATER_GOALS.map(goal => (
              <button
                key={goal}
                onClick={() => saveWaterGoal(goal)}
                style={{
                  flex: '1 1 calc(50% - 4px)',
                  minWidth: '80px',
                  padding: '12px',
                  background: waterGoal === goal
                    ? 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)'
                    : '#1a1a1a',
                  border: waterGoal === goal
                    ? '1px solid #2196F3'
                    : '1px solid #262626',
                  borderRadius: '10px',
                  color: waterGoal === goal
                    ? '#ffffff'
                    : '#808080',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {goal} мл
              </button>
            ))}
          </div>
        </div>

        {/* Today's Progress */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '14px',
          marginBottom: '20px',
          textAlign: 'center',
        }}>
          {/* Water Icon with Progress Ring */}
          <div style={{
            position: 'relative',
            width: '160px',
            height: '160px',
            margin: '0 auto 16px',
          }}>
            {/* Progress Ring */}
            <svg
              width="160"
              height="160"
              viewBox="0 0 160 160"
              style={{ transform: 'rotate(-90deg)' }}
            >
              {/* Background Circle */}
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="12"
              />
              {/* Progress Circle */}
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="url(#waterGradient)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${440 * (percentage / 100)} 440`}
                style={{
                  transition: 'stroke-dasharray 0.5s ease'
                }}
              />
              <defs>
                <linearGradient id="waterGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2196F3" />
                  <stop offset="100%" stopColor="#03A9F4" />
                </linearGradient>
              </defs>
            </svg>

            {/* Water Drop Icon */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
            }}>
              <p style={{
                fontSize: '48px',
                fontWeight: '800',
                color: '#2196F3',
                lineHeight: '1',
                marginBottom: '4px',
              }}>
                {percentage}%
              </p>
              <p style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#606060',
              }}>
                {todayIntake} / {waterGoal} мл
              </p>
            </div>
          </div>

          {/* Remaining */}
          {todayIntake < waterGoal && (
            <div style={{
              padding: '10px 16px',
              background: 'rgba(33, 150, 243, 0.1)',
              border: '1px solid rgba(33, 150, 243, 0.3)',
              borderRadius: '10px',
              display: 'inline-block',
            }}>
              <p style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#2196F3',
                margin: 0,
              }}>
                Осталось {waterGoal - todayIntake} мл 💧
              </p>
            </div>
          )}

          {todayIntake >= waterGoal && (
            <div style={{
              padding: '10px 16px',
              background: 'rgba(76, 175, 80, 0.1)',
              border: '1px solid rgba(76, 175, 80, 0.3)',
              borderRadius: '10px',
              display: 'inline-block',
            }}>
              <p style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#4CAF50',
                margin: 0,
              }}>
                Цель достигнута! 🎉
              </p>
            </div>
          )}
        </div>

        {/* Quick Add Buttons */}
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
            Быстрое добавление
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
          }}>
            {quickAdds.map(amount => (
              <button
                key={amount}
                onClick={() => addWater(amount)}
                style={{
                  padding: '16px',
                  background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '18px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>+{amount}</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '500',
                  opacity: 0.8,
                }}>
                  {amount === 100 ? '1/2 стакана' : amount === 250 ? '1 стакан' : 'большой стакан'}
                </span>
              </button>
            ))}
          </div>

          {/* Custom Amount */}
          <div style={{
            display: 'flex',
            gap: '8px',
            marginTop: '12px',
          }}>
            <input
              type="number"
              placeholder="Количество (мл)"
              id="customWaterAmount"
              style={{
                flex: 1,
                padding: '12px',
                background: '#0a0a0a',
                border: '1px solid #1f1f1f',
                borderRadius: '10px',
                color: '#ffffff',
                fontSize: '14px',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = '#2196F3'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
            />
            <button
              onClick={() => {
                const input = document.getElementById('customWaterAmount') as HTMLInputElement;
                const amount = parseInt(input?.value || '0');
                if (amount > 0 && amount <= 2000) {
                  addWater(amount);
                  if (input) input.value = '';
                }
              }}
              style={{
                padding: '12px 20px',
                background: '#1f1f1f',
                border: '1px solid #262626',
                borderRadius: '10px',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Добавить
            </button>
          </div>
        </div>

        {/* Weekly Chart */}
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
            За неделю
          </p>

          <div style={{
            height: '100px',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '8px',
            marginBottom: '8px',
          }}>
            {weeklyData.map((day, index) => {
              const height = Math.min(100, (day.amount / waterGoal) * 100);
              const isToday = index === weeklyData.length - 1;

              return (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span style={{
                    fontSize: '9px',
                    fontWeight: '600',
                    color: '#b0b0b0',
                  }}>
                    {day.amount > 0 ? `${day.amount}` : ''}
                  </span>
                  <div style={{
                    width: '100%',
                    height: `${height}%`,
                    minHeight: '4px',
                    background: isToday
                      ? 'linear-gradient(180deg, #2196F3 0%, #1976D2 100%)'
                      : day.amount >= waterGoal
                      ? 'linear-gradient(180deg, #4CAF50 0%, #66BB6A 100%)'
                      : 'linear-gradient(180deg, #666666 0%, #444444 100%)',
                    borderRadius: '4px 4px 0 0',
                    position: 'relative',
                  }}>
                    {day.amount >= waterGoal && (
                      <div style={{
                        position: 'absolute',
                        top: '-16px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '10px',
                      }}>
                        💧
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Day Labels */}
          <div style={{
            display: 'flex',
            gap: '8px',
            fontSize: '9px',
            fontWeight: '600',
            color: '#606060',
          }}>
            {weeklyData.map((day, index) => (
              <div
                key={index}
                style={{
                  flex: 1,
                  textAlign: 'center',
                }}
              >
                {day.date.toLocaleDateString('ru-RU', { weekday: 'short' })}
              </div>
            ))}
          </div>
        </div>

        {/* Hydration Tips */}
        <div style={{
          padding: '16px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '14px',
        }}>
          <p style={{
            fontSize: '15px',
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: '12px',
          }}>
            Советы по гидратации 💡
          </p>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}>
            {[
              'Пейте стакан воды утром натощак',
              'Держите бутылку воды рядом',
              'Установите напоминания',
              'Пейте до еды за 30 минут',
            ].map((tip, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px',
                  background: '#0a0a0a',
                  border: '1px solid #1f1f1f',
                  borderRadius: '8px',
                }}
              >
                <span style={{
                  fontSize: '16px',
                  minWidth: '24px',
                  textAlign: 'center',
                }}>
                  {index + 1}
                </span>
                <span style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#b0b0b0',
                }}>
                  {tip}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
