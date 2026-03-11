import React, { useState, useMemo } from 'react';
import { useUserStore } from '../hooks/useUserStore';

interface WeightEntry {
  date: Date;
  weight: number;
}

interface WeightTrackerProps {
  onClose?: () => void;
}

export const WeightTracker: React.FC<WeightTrackerProps> = ({ onClose }) => {
  const { user, updateUser } = useUserStore();
  const [currentWeight, setCurrentWeight] = useState(user?.weight || 70);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);

  // Load weight history from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem('aura_weight_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setWeightHistory(parsed.map((e: any) => ({
          ...e,
          date: new Date(e.date),
        })));
      } catch (e) {
        console.error('Failed to parse weight history:', e);
      }
    }
  }, []);

  // Mock data for demonstration (last 30 days)
  const chartData = useMemo(() => {
    const mockData: WeightEntry[] = [];
    const today = new Date();

    // Generate mock data - realistic weight trend
    const startWeight = currentWeight + 2;
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      // Random variation with trend
      const trend = (29 - i) * 0.1; // Gradual decrease
      const variation = (Math.random() - 0.5) * 0.3;
      const weight = startWeight - trend + variation;

      mockData.push({ date, weight: Math.round(weight * 10) / 10 });
    }

    // Combine with actual history
    const allData = [...mockData];
    weightHistory.forEach(entry => {
      const existingIndex = allData.findIndex(d =>
        d.date.getTime() === entry.date.getTime()
      );
      if (existingIndex >= 0) {
        allData[existingIndex] = entry;
      } else {
        allData.push(entry);
      }
    });

    return allData.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [currentWeight, weightHistory]);

  const handleSaveWeight = () => {
    if (!currentWeight || currentWeight < 30 || currentWeight > 200) {
      alert('Введите корректный вес (30-200 кг)');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newEntry: WeightEntry = { date: today, weight: currentWeight };
    const updatedHistory = [...weightHistory];
    const existingIndex = updatedHistory.findIndex(e =>
      e.date.getTime() === today.getTime()
    );

    if (existingIndex >= 0) {
      updatedHistory[existingIndex] = newEntry;
    } else {
      updatedHistory.push(newEntry);
    }

    setWeightHistory(updatedHistory);
    localStorage.setItem('aura_weight_history', JSON.stringify(updatedHistory));

    if (user) {
      updateUser({ weight: currentWeight });
    }

    if (onClose) {
      onClose();
    }
  };

  const weightGoal = user?.goal === 'lose' ? (user.weight - 5) : user?.goal === 'gain' ? (user.weight + 5) : (user?.weight ?? 70);
  const progress = user ? ((user.weight - weightGoal) / (chartData[0]?.weight - user.weight || 1)) * 100 : 0;

  const maxWeight = Math.max(...chartData.map(d => d.weight));
  const minWeight = Math.min(...chartData.map(d => d.weight));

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
            Трекинг веса
          </h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Current Weight Input */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
          marginBottom: '20px',
        }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0',
          }}>
            Текущий вес
          </p>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="number"
              value={currentWeight}
              onChange={(e) => setCurrentWeight(Number(e.target.value))}
              step="0.1"
              placeholder="70"
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '12px',
                background: '#0a0a0a',
                border: '1px solid #1f1f1f',
                color: '#ffffff',
                fontSize: '28px',
                fontWeight: '800',
                textAlign: 'center',
                outline: 'none',
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = '#ffffff'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
            />
            <span style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#606060',
            }}>
              кг
            </span>
          </div>
          <button
            onClick={handleSaveWeight}
            style={{
              width: '100%',
              marginTop: '12px',
              padding: '14px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '14px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Записать вес
          </button>
        </div>

        {/* Weight Chart */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
          marginBottom: '20px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#ffffff',
              margin: 0,
            }}>
              График веса
            </p>
            <span style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#606060',
            }}>
              30 дней
            </span>
          </div>

          {/* Simple Line Chart */}
          <div style={{
            height: '120px',
            position: 'relative',
            marginBottom: '12px',
          }}>
            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map((pct, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: `${pct}%`,
                  left: 0,
                  right: 0,
                  height: '1px',
                  background: i === 0 || i === 4 ? '#404040' : '#1a1a1a',
                }}
              />
            ))}

            {/* Line chart */}
            <svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${chartData.length * 20} 100`}
              preserveAspectRatio="none"
              style={{
                overflow: 'visible',
              }}
            >
              <polyline
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={chartData.map((d, i) => {
                  const y = 100 - ((d.weight - minWeight) / (maxWeight - minWeight || 1)) * 100;
                  return `${i * 20},${y}`;
                }).join(' ')}
              />

              {/* Gradient definition */}
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4CAF50" />
                  <stop offset="100%" stopColor="#45a049" />
                </linearGradient>
              </defs>

              {/* Data points */}
              {chartData.map((d, i) => {
                const y = 100 - ((d.weight - minWeight) / (maxWeight - minWeight || 1)) * 100;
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

          {/* Weight range */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '600', color: '#606060' }}>
            <span>{Math.round(minWeight)} кг</span>
            <span>{Math.round(maxWeight)} кг</span>
          </div>
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex',
          gap: '12px',
        }}>
          {[
            {
              label: 'Начало',
              value: `${Math.round(chartData[0]?.weight || currentWeight)} кг`,
              color: '#808080',
            },
            {
              label: 'Сейчас',
              value: `${currentWeight} кг`,
              color: '#ffffff',
            },
            {
              label: 'Цель',
              value: user?.goal === 'lose'
                ? `${Math.round(weightGoal)} кг (-${Math.round(currentWeight - weightGoal)} кг)`
                : user?.goal === 'gain'
                ? `${Math.round(weightGoal)} кг (+${Math.round(weightGoal - currentWeight)} кг)`
                : `${Math.round(weightGoal)} кг`,
              color: '#4CAF50',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                flex: 1,
                padding: '14px',
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '12px',
                textAlign: 'center',
              }}
            >
              <p style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#606060',
                marginBottom: '4px',
                textTransform: 'uppercase',
              }}>
                {stat.label}
              </p>
              <p style={{
                fontSize: '14px',
                fontWeight: '700',
                color: stat.color,
              }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Goal Progress */}
        {user?.goal !== 'maintain' && (
          <div style={{
            marginTop: '20px',
            padding: '16px',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#808080',
              }}>
                Прогресс к цели
              </span>
              <span style={{
                fontSize: '13px',
                fontWeight: '700',
                color: progress > 0 ? '#4CAF50' : progress < 0 ? '#FF6B6B' : '#ffffff',
              }}>
                {Math.round(Math.abs(progress))}%
              </span>
            </div>
            <div style={{
              height: '6px',
              background: '#1a1a1a',
              borderRadius: '3px',
              overflow: 'hidden',
            }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, Math.abs(progress))}%`,
                  background: progress > 0 ? '#4CAF50' : '#FF6B6B',
                  borderRadius: '3px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
