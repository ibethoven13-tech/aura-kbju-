import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';
import { useGamificationStore } from '../hooks/useGamificationStore';

type PeriodType = 'day' | 'week' | 'month';

export const Profile: React.FC = () => {
  const { user, meals, getTodayStats, reset } = useUserStore();
  const { getStatus, getTrialDaysRemaining, isPremiumActive } = useSubscriptionStore();
  const { level, achievements, streaks } = useGamificationStore();
  const [period, setPeriod] = useState<PeriodType>('day');

  const stats = getTodayStats();
  const subscriptionStatus = getStatus();
  const trialDays = getTrialDaysRemaining();
  const isPremium = isPremiumActive();

  const goalEmojis: Record<string, string> = {
    lose: '📉',
    maintain: '⚖️',
    gain: '💪',
  };

  const goalNames: Record<string, string> = {
    lose: 'Похудение',
    maintain: 'Поддержание',
    gain: 'Набор массы',
  };

  const handleReset = () => {
    if (confirm('Вы уверены, что хотите сбросить все данные?')) {
      reset();
      window.location.reload();
    }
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
      {/* Premium Header Section with Avatar */}
      <div style={{
        padding: '32px 24px 24px',
        background: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      }}>
        {/* Profile Card */}
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '24px',
          padding: '24px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Background gradient decoration */}
          <div style={{
            position: 'absolute',
            top: '-50%',
            right: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(76, 175, 80, 0.1) 0%, transparent 70%)',
            animation: 'rotate-slow 30s linear infinite',
          }}></div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', position: 'relative', zIndex: 1 }}>
            {/* Premium Avatar */}
            <div style={{
              position: 'relative',
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                borderRadius: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '36px',
                boxShadow: '0 8px 32px rgba(76, 175, 80, 0.5)',
                position: 'relative',
              }}>
                👤
                {/* Level badge */}
                <div style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                  borderRadius: '12px',
                  padding: '4px 8px',
                  fontSize: '12px',
                  fontWeight: '800',
                  boxShadow: '0 4px 16px rgba(255, 215, 0, 0.5)',
                }}>
                  {level.level}
                </div>
              </div>
            </div>

            {/* User Info */}
            <div style={{ flex: 1 }}>
              <h2 style={{
                margin: '0 0 8px',
                fontSize: '24px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #ffffff 0%, #b0b0b0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.02em',
              }}>
                {user.name}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div style={{
                  padding: '6px 12px',
                  background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  boxShadow: '0 4px 12px rgba(33, 150, 243, 0.4)',
                }}>
                  {goalEmojis[user.goal]} {goalNames[user.goal]}
                </div>
                <div style={{
                  padding: '6px 12px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#b0b0b0',
                }}>
                  {user.age} лет
                </div>
              </div>
              <p style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: '600',
                color: '#808080',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}>
                {level.title}
              </p>
            </div>
          </div>

          {/* XP Bar */}
          <div style={{ marginTop: '20px', position: 'relative', zIndex: 1 }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '8px',
              fontSize: '13px',
              fontWeight: '700',
            }}>
              <span style={{ color: '#808080' }}>XP Progress</span>
              <span style={{ color: '#4CAF50' }}>{level.currentXP} / {level.xpToNextLevel}</span>
            </div>
            <div style={{
              height: '8px',
              background: '#1f1f1f',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.5)',
            }}>
              <div style={{
                height: '100%',
                width: `${(level.currentXP / level.xpToNextLevel) * 100}%`,
                background: 'linear-gradient(90deg, #4CAF50 0%, #66BB6A 50%, #4CAF50 100%)',
                borderRadius: '8px',
                boxShadow: '0 0 20px rgba(76, 175, 80, 0.5)',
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
        </div>
      </div>

      {/* Premium Stats Cards */}
      <div style={{ padding: '0 24px 24px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
        }}>
          {[
            { label: 'Калории', value: stats.calories.toLocaleString(), target: user.targetCalories.toLocaleString(), color: '#4CAF50', icon: '🔥' },
            { label: 'Белки', value: `${stats.protein}г`, target: `${user.targetProtein}г`, color: '#2196F3', icon: '💪' },
            { label: 'Жиры', value: `${stats.fats}г`, target: `${user.targetFats}г`, color: '#FF9800', icon: '🥑' },
            { label: 'Углеводы', value: `${stats.carbs}г`, target: `${user.targetCarbs}г`, color: '#9C27B0', icon: '🍞' },
          ].map((stat, index) => (
            <div
              key={stat.label}
              style={{
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '20px',
                padding: '20px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.3s ease',
                animation: `stagger-fade-in 0.5s ease-out ${index * 0.1}s both`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = stat.color;
                e.currentTarget.style.boxShadow = `0 12px 40px ${stat.color}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = '#1f1f1f';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>{stat.icon}</span>
                <span style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#606060',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>{stat.label}</span>
              </div>
              <div style={{
                fontSize: '28px',
                fontWeight: '800',
                background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}80 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.03em',
                marginBottom: '4px',
              }}>
                {stat.value}
              </div>
              <div style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#808080',
              }}>
                из {stat.target}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Streak Card */}
      <div style={{ padding: '0 24px 24px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)',
          borderRadius: '24px',
          padding: '24px',
          boxShadow: '0 12px 40px rgba(255, 152, 0, 0.4)',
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
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  fontSize: '48px',
                  animation: 'bounce-fire 1s ease-in-out infinite',
                }}>
                  🔥
                </div>
                <div>
                  <h3 style={{
                    margin: '0 0 4px',
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#ffffff',
                  }}>
                    {(streaks?.currentStreak || 0)} дней подряд!
                  </h3>
                  <p style={{
                    margin: 0,
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'rgba(255, 255, 255, 0.9)',
                  }}>
                    {(streaks?.currentStreak || 0) >= 7 ? '🏆 Мастер режима!' : 'Продолжайте в том же духе!'}
                  </p>
                </div>
              </div>
              <div style={{
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '12px 16px',
                textAlign: 'center',
              }}>
                <div style={{
                  fontSize: '24px',
                  fontWeight: '800',
                  color: '#ffffff',
                }}>
                  {streaks?.longestStreak || 0}
                </div>
                <div style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: 'rgba(255, 255, 255, 0.8)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>
                  Рекорд
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body Parameters */}
      <div style={{ padding: '0 24px 24px' }}>
        <h3 style={{
          margin: '0 0 16px',
          fontSize: '18px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          color: '#ffffff',
        }}>
          📐 Параметры тела
        </h3>
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#606060',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}>Вес</div>
              <div style={{
                fontSize: '32px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>{user.weight}</div>
              <div style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#808080',
                marginTop: '4px',
              }}>кг</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#606060',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}>Рост</div>
              <div style={{
                fontSize: '32px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>{user.height}</div>
              <div style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#808080',
                marginTop: '4px',
              }}>см</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#606060',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}>Возраст</div>
              <div style={{
                fontSize: '32px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>{user.age}</div>
              <div style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#808080',
                marginTop: '4px',
              }}>лет</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Status */}
      <div style={{ padding: '0 24px 24px' }}>
        <h3 style={{
          margin: '0 0 16px',
          fontSize: '18px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          color: '#ffffff',
        }}>
          💎 Подписка
        </h3>
        <div style={{
          background: subscriptionStatus === 'active'
            ? 'linear-gradient(135deg, #FFD70020 0%, #FFA50010 100%)'
            : subscriptionStatus === 'trial' && trialDays > 0
            ? 'linear-gradient(135deg, #4CAF5020 0%, #66BB6A10 100%)'
            : 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: subscriptionStatus === 'active'
            ? '2px solid #FFD700'
            : subscriptionStatus === 'trial' && trialDays > 0
            ? '2px solid #4CAF50'
            : '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: subscriptionStatus === 'active'
            ? '0 8px 32px rgba(255, 215, 0, 0.3)'
            : subscriptionStatus === 'trial' && trialDays > 0
            ? '0 8px 32px rgba(76, 175, 80, 0.3)'
            : '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              background: subscriptionStatus === 'active'
                ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)'
                : subscriptionStatus === 'trial' && trialDays > 0
                ? 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)'
                : 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              boxShadow: subscriptionStatus === 'active'
                ? '0 4px 16px rgba(255, 215, 0, 0.5)'
                : subscriptionStatus === 'trial' && trialDays > 0
                ? '0 4px 16px rgba(76, 175, 80, 0.5)'
                : 'none',
            }}>
              {subscriptionStatus === 'active' ? '👑' : subscriptionStatus === 'trial' && trialDays > 0 ? '⏰' : '🔒'}
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{
                margin: '0 0 4px',
                fontSize: '18px',
                fontWeight: '800',
                color: subscriptionStatus === 'active'
                  ? '#FFD700'
                  : subscriptionStatus === 'trial' && trialDays > 0
                  ? '#4CAF50'
                  : '#ffffff',
              }}>
                {subscriptionStatus === 'active'
                  ? 'Premium Активен'
                  : subscriptionStatus === 'trial' && trialDays > 0
                  ? `Пробный период (${trialDays} дней)`
                  : 'Бесплатная версия'}
              </h4>
              <p style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: '600',
                color: '#b0b0b0',
              }}>
                {subscriptionStatus === 'active'
                  ? 'Все функции доступны'
                  : subscriptionStatus === 'trial' && trialDays > 0
                  ? 'Попробуйте все функции бесплатно'
                  : 'Обновитесь до Premium'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements Preview */}
      <div style={{ padding: '0 24px 24px' }}>
        <h3 style={{
          margin: '0 0 16px',
          fontSize: '18px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          color: '#ffffff',
        }}>
          🏆 Достижения
        </h3>
        <div style={{
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
          }}>
            {[
              { icon: '🎯', unlocked: true },
              { icon: '⭐', unlocked: true },
              { icon: '💪', unlocked: (streaks?.currentStreak || 0) >= 7 },
              { icon: '🔒', unlocked: false },
            ].map((achievement, index) => (
              <div
                key={index}
                style={{
                  aspectRatio: 1,
                  background: achievement.unlocked
                    ? 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)'
                    : 'linear-gradient(145deg, #0a0a0a 0%, #080808 100%)',
                  border: achievement.unlocked
                    ? '1px solid #262626'
                    : '1px solid #1f1f1f',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  opacity: achievement.unlocked ? 1 : 0.3,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  if (achievement.unlocked) {
                    e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
                    e.currentTarget.style.borderColor = '#4CAF50';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(76, 175, 80, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                  e.currentTarget.style.borderColor = achievement.unlocked ? '#262626' : '#1f1f1f';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {achievement.icon}
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToAchievements');
              window.dispatchEvent(event);
            }}
            style={{
              width: '100%',
              marginTop: '16px',
              padding: '14px',
              background: 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
              border: '1px solid #262626',
              borderRadius: '12px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#4CAF50';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#262626';
            }}
          >
            Все достижения →
          </button>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div style={{ padding: '0 24px 24px' }}>
        <h3 style={{
          margin: '0 0 16px',
          fontSize: '18px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          color: '#ffffff',
        }}>
          ⚡ Быстрые действия
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
        }}>
          {/* Edit Profile */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'editProfile' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#2196F3';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>✏️</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Профиль</span>
          </button>

          {/* Weight Tracker */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'weightTracker' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#FF9800';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>⚖️</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Вес</span>
          </button>

          {/* Water Tracker */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'waterTracker' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#2196F3';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>💧</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Вода</span>
          </button>

          {/* Favorites */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'favorites' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#E91E63';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>❤️</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Избранное</span>
          </button>

          {/* History */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'history' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#9C27B0';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>📜</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>История</span>
          </button>

          {/* Calendar */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'calendar' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#4CAF50';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>📅</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Календарь</span>
          </button>

          {/* Nutrition Goals */}
          <button
            onClick={() => {
              const event = new CustomEvent('navigateToScreen', { detail: { screen: 'nutritionGoals' } });
              window.dispatchEvent(event);
            }}
            style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '16px',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#FF5722';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#1f1f1f';
            }}
          >
            <span style={{ fontSize: '28px' }}>🎯</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Цели</span>
          </button>
        </div>
      </div>

      {/* Reset Button */}
      <div style={{ padding: '0 24px 24px' }}>
        <button
          onClick={handleReset}
          style={{
            width: '100%',
            padding: '18px',
            background: 'linear-gradient(145deg, #1a0a0a 0%, #0f0f0f 100%)',
            border: '1px solid #262626',
            borderRadius: '16px',
            color: '#FF6B6B',
            fontSize: '15px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.borderColor = '#FF6B6B';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(255, 107, 107, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = '#262626';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
          }}
        >
          🗑️ Сбросить все данные
        </button>
      </div>

      <style>
        {`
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
        `}
      </style>
    </div>
  );
};
