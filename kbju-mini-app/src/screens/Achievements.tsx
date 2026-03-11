import React, { useMemo } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { ACHIEVEMENTS } from '../data/achievements';
import type { Achievement } from '../data/achievements';

interface AchievementsScreenProps {
  lang?: 'ru' | 'en';
  achievements?: Achievement[];
  onClose?: () => void;
}

const ACHIEVEMENT_CATEGORIES = [
  { key: 'streak', label: 'Серии', emoji: '🔥', color: '#FF6B6B' },
  { key: 'meals', label: 'Записи', emoji: '🍽️', color: '#4ECDC4' },
  { key: 'calories', label: 'Калории', emoji: '⚡', color: '#FFC107' },
  { key: 'special', label: 'Особые', emoji: '🌟', color: '#9B59B6' },
] as const;

export const Achievements: React.FC<AchievementsScreenProps> = ({
  lang = 'ru',
  achievements: userAchievements = [],
  onClose
}) => {
  const { meals, user } = useUserStore();

  // Calculate progress for all achievements
  const achievementsWithProgress = useMemo(() => {
    return ACHIEVEMENTS.map(achievement => {
      const userAchievement = userAchievements.find(a => a.id === achievement.id);

      if (userAchievement?.unlocked) {
        return { ...achievement, ...userAchievement };
      }

      // Calculate current progress
      let progress = 0;
      if (achievement.id.startsWith('first_meal')) {
        progress = meals.length >= 1 ? achievement.maxProgress : 0;
      } else if (achievement.id.startsWith('streak_')) {
        // Calculate streak
        let streak = 0;
        const now = new Date();
        for (let i = 0; i < 365; i++) {
          const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
          date.setHours(0, 0, 0, 0);
          const dayMeals = meals.filter(m => {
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
        progress = Math.min(streak, achievement.maxProgress);
      } else if (achievement.id.startsWith('meals_')) {
        progress = Math.min(meals.length, achievement.maxProgress);
      } else if (achievement.id.startsWith('calories_')) {
        const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);
        progress = Math.min(totalCalories / 1000, achievement.maxProgress);
      }

      return {
        ...achievement,
        progress,
        unlocked: userAchievement?.unlocked || false,
        unlockedAt: userAchievement?.unlockedAt,
      };
    });
  }, [meals, userAchievements]);

  // Group by category
  const groupedAchievements = useMemo(() => {
    const grouped: Record<string, Achievement[]> = {
      streak: [],
      meals: [],
      calories: [],
      special: [],
    };

    achievementsWithProgress.forEach(achievement => {
      const category = achievement.id.split('_')[0];
      if (grouped[category]) {
        grouped[category].push(achievement);
      } else {
        grouped.special.push(achievement);
      }
    });

    return grouped;
  }, [achievementsWithProgress]);

  const unlockedCount = achievementsWithProgress.filter(a => a.unlocked).length;
  const totalCount = achievementsWithProgress.length;
  const completionPercentage = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #050505 0%, #0a0a0a 100%)',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      paddingBottom: '120px',
    }}>
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid #1f1f1f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          {onClose && (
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
          )}
          <h1 style={{
            fontSize: '28px',
            fontWeight: '800',
            lineHeight: '1.2',
            letterSpacing: '-0.03em',
            margin: 0,
            background: 'linear-gradient(135deg, #ffffff 0%, #808080 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Достижения
          </h1>
        </div>

        {/* Overall Progress */}
        <div style={{
          padding: '16px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#808080',
            }}>
              Разблокировано
            </span>
            <span style={{
              fontSize: '14px',
              fontWeight: '700',
              color: '#ffffff',
            }}>
              {unlockedCount}/{totalCount}
            </span>
          </div>

          <div style={{
            height: '8px',
            background: '#1a1a1a',
            borderRadius: '4px',
            overflow: 'hidden',
            marginBottom: '8px',
          }}>
            <div style={{
              height: '100%',
              width: `${completionPercentage}%`,
              background: 'linear-gradient(90deg, #FFD700 0%, #FFA500 100%)',
              borderRadius: '4px',
              transition: 'width 0.3s ease',
            }} />
          </div>

          <span style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#FFD700',
          }}>
            {completionPercentage}% завершено
          </span>
        </div>
      </div>

      {/* Achievements by Category */}
      <div style={{ padding: '20px' }}>
        {ACHIEVEMENT_CATEGORIES.map(category => {
          const categoryAchievements = groupedAchievements[category.key] || [];
          if (categoryAchievements.length === 0) return null;

          return (
            <div key={category.key} style={{ marginBottom: '32px' }}>
              {/* Category Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <span style={{ fontSize: '24px' }}>{category.emoji}</span>
                <h2 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  margin: 0,
                  color: category.color,
                }}>
                  {category.label}
                </h2>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#606060',
                }}>
                  ({categoryAchievements.filter(a => a.unlocked).length}/{categoryAchievements.length})
                </span>
              </div>

              {/* Achievements List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {categoryAchievements.map(achievement => (
                  <div
                    key={achievement.id}
                    style={{
                      padding: '16px',
                      background: achievement.unlocked
                        ? 'linear-gradient(135deg, rgba(255, 215, 0, 0.15) 0%, rgba(255, 165, 0, 0.08) 100%)'
                        : 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                      border: achievement.unlocked
                        ? '1px solid rgba(255, 215, 0, 0.3)'
                        : '1px solid #1f1f1f',
                      borderRadius: '16px',
                      opacity: achievement.unlocked ? 1 : 0.6,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      {/* Icon */}
                      <div style={{
                        width: '56px',
                        height: '56px',
                        minWidth: '56px',
                        background: achievement.unlocked
                          ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)'
                          : '#1a1a1a',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '28px',
                      }}>
                        {achievement.icon}
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <h3 style={{
                            fontSize: '15px',
                            fontWeight: '700',
                            lineHeight: '1.3',
                            margin: 0,
                            color: achievement.unlocked ? '#FFD700' : '#ffffff',
                          }}>
                            {achievement.title[lang]}
                          </h3>
                          {achievement.unlocked && (
                            <span style={{
                              padding: '2px 8px',
                              background: 'rgba(255, 215, 0, 0.2)',
                              borderRadius: '8px',
                              fontSize: '10px',
                              fontWeight: '700',
                              color: '#FFD700',
                            }}>
                              ✓
                            </span>
                          )}
                        </div>
                        <p style={{
                          fontSize: '13px',
                          fontWeight: '500',
                          lineHeight: '1.4',
                          margin: 0,
                          color: '#808080',
                        }}>
                          {achievement.description[lang]}
                        </p>
                      </div>

                      {/* Progress */}
                      <div style={{ textAlign: 'right' }}>
                        <span style={{
                          fontSize: '20px',
                          fontWeight: '800',
                          lineHeight: '1',
                          color: achievement.unlocked ? '#FFD700' : '#ffffff',
                        }}>
                          {achievement.progress}/{achievement.maxProgress}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {!achievement.unlocked && (
                      <div style={{ marginTop: '12px' }}>
                        <div style={{
                          height: '4px',
                          background: '#1a1a1a',
                          borderRadius: '2px',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%',
                            width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                            background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: '2px',
                            transition: 'width 0.3s ease',
                          }} />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {unlockedCount === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
        }}>
          <div style={{
            fontSize: '64px',
            marginBottom: '16px',
          }}>
            🏆
          </div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            marginBottom: '8px',
            color: '#ffffff',
          }}>
            Пока нет достижений
          </h3>
          <p style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#606060',
            lineHeight: '1.5',
          }}>
            Добавляйте блюда и следите за питанием, чтобы разблокировать достижения
          </p>
        </div>
      )}
    </div>
  );
};
