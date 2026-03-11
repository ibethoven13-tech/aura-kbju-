import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserLevel {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
  totalXP: number;
  title: string;
}

export interface AchievementProgress {
  achievementId: string;
  progress: number;
  maxProgress: number;
  unlockedAt?: Date;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  streakHistory: Array<{ date: string; meals: number }>;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  completed: boolean;
  expiresAt: Date;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  duration: number; // в днях
  requirements: Array<{ type: string; target: number }>;
  progress: number;
  completed: boolean;
  startedAt?: Date;
}

interface GamificationState {
  // Уровень и XP
  level: UserLevel;

  // Достижения
  achievements: AchievementProgress[];

  // Стрики
  streaks: StreakData;

  // Квесты
  dailyQuests: DailyQuest[];

  // Челленджи
  activeChallenges: Challenge[];

  // Статистика для геймификации
  totalMealsLogged: number;
  totalCaloriesLogged: number;
  perfectDays: number;

  // Действия
  addXP: (amount: number) => void;
  checkLevelUp: () => boolean;
  completeQuest: (questId: string) => void;
  startChallenge: (challengeId: string) => void;
  updateChallengeProgress: (challengeId: string, progress: number) => void;
  updateStreak: () => void;
  unlockAchievement: (achievementId: string) => void;
  resetDailyQuests: () => void;
}

// Заголовки уровней
const LEVEL_TITLES = [
  'Новичок', 'Начинающий', 'Любитель', 'Энтузиаст', 'Продвинутый',
  'Эксперт', 'Мастер', 'Гранд-Мастер', 'Легенда', 'Чемпион'
];

// Формула XP для уровня
const getXPForLevel = (level: number): number => {
  return Math.floor(100 * Math.pow(1.5, level - 1));
};

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      level: {
        level: 1,
        currentXP: 0,
        xpToNextLevel: getXPForLevel(2),
        totalXP: 0,
        title: LEVEL_TITLES[0]
      },

      achievements: [],

      streaks: {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: '',
        streakHistory: []
      },

      dailyQuests: [],

      activeChallenges: [],

      totalMealsLogged: 0,
      totalCaloriesLogged: 0,
      perfectDays: 0,

      addXP: (amount: number) => {
        const state = get();
        const newTotalXP = state.level.totalXP + amount;
        const newCurrentXP = state.level.currentXP + amount;

        let newLevel = state.level.level;
        let newCurrentXPAdjusted = newCurrentXP;
        let levelUp = false;

        // Проверяем повышение уровня
        while (newCurrentXPAdjusted >= state.level.xpToNextLevel) {
          newCurrentXPAdjusted -= state.level.xpToNextLevel;
          newLevel++;
          levelUp = true;
        }

        const titleIndex = Math.min(newLevel - 1, LEVEL_TITLES.length - 1);

        set({
          level: {
            level: newLevel,
            currentXP: newCurrentXPAdjusted,
            xpToNextLevel: getXPForLevel(newLevel + 1),
            totalXP: newTotalXP,
            title: LEVEL_TITLES[titleIndex]
          }
        });

        return levelUp;
      },

      checkLevelUp: () => {
        const state = get();
        return state.level.currentXP >= state.level.xpToNextLevel;
      },

      completeQuest: (questId: string) => {
        const state = get();
        const quest = state.dailyQuests.find(q => q.id === questId);

        if (quest && !quest.completed) {
          const xpGain = quest.xpReward;
          const leveledUp = get().addXP(xpGain);

          set({
            dailyQuests: state.dailyQuests.map(q =>
              q.id === questId ? { ...q, completed: true } : q
            )
          });

          return { xpGain, leveledUp };
        }

        return { xpGain: 0, leveledUp: false };
      },

      startChallenge: (challengeId: string) => {
        const allChallenges = getChallenges();
        const challenge = allChallenges.find(c => c.id === challengeId);

        if (challenge) {
          set({
            activeChallenges: [
              ...get().activeChallenges,
              {
                ...challenge,
                progress: 0,
                completed: false,
                startedAt: new Date()
              }
            ]
          });
        }
      },

      updateChallengeProgress: (challengeId: string, progress: number) => {
        const state = get();
        const challengeIndex = state.activeChallenges.findIndex(c => c.id === challengeId);

        if (challengeIndex !== -1) {
          const challenge = state.activeChallenges[challengeIndex];
          const newProgress = Math.min(challenge.progress + progress, challenge.requirements[0].target);

          const updatedChallenges = [...state.activeChallenges];
          updatedChallenges[challengeIndex] = {
            ...challenge,
            progress: newProgress,
            completed: newProgress >= challenge.requirements[0].target
          };

          set({ activeChallenges: updatedChallenges });

          // Если челлендж завершён, даём награду
          if (newProgress >= challenge.requirements[0].target && !challenge.completed) {
            get().addXP(challenge.xpReward);
          }
        }
      },

      updateStreak: () => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];

        if (state.streaks.lastActiveDate === today) {
          return; // Уже обновляли сегодня
        }

        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        let newStreak = state.streaks.currentStreak;

        if (state.streaks.lastActiveDate === yesterday) {
          newStreak++;
        } else if (state.streaks.lastActiveDate !== today) {
          newStreak = 1;
        }

        set({
          streaks: {
            currentStreak: newStreak,
            longestStreak: Math.max(state.streaks.longestStreak, newStreak),
            lastActiveDate: today,
            streakHistory: [
              ...state.streaks.streakHistory.slice(-29),
              { date: today, meals: 0 }
            ]
          }
        });

        // Награда за стрик
        if (newStreak > 1 && newStreak % 7 === 0) {
          get().addXP(50 * newStreak);
        }
      },

      unlockAchievement: (achievementId: string) => {
        const state = get();
        const existing = state.achievements.find(a => a.achievementId === achievementId);

        if (!existing) {
          set({
            achievements: [
              ...state.achievements,
              {
                achievementId,
                progress: 100,
                maxProgress: 100,
                unlockedAt: new Date()
              }
            ]
          });

          get().addXP(100);
        }
      },

      resetDailyQuests: () => {
        set({ dailyQuests: generateDailyQuests() });
      }
    }),
    {
      name: 'aura-gamification-storage',
      partialize: (state) => ({
        level: state.level,
        achievements: state.achievements,
        streaks: state.streaks,
        totalMealsLogged: state.totalMealsLogged,
        totalCaloriesLogged: state.totalCaloriesLogged,
        perfectDays: state.perfectDays
      })
    }
  )
);

// Генерация ежедневных квестов
function generateDailyQuests(): DailyQuest[] {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 59, 999);

  return [
    {
      id: 'daily-log-3-meals',
      title: 'Запиши 3 приёма пищи',
      description: 'Отслеживай питание регулярно',
      xpReward: 25,
      progress: 0,
      target: 3,
      completed: false,
      expiresAt: tomorrow
    },
    {
      id: 'daily-hit-calorie-goal',
      title: 'Попади в цель по калориям',
      description: 'Не превышай и не недобирай',
      xpReward: 30,
      progress: 0,
      target: 1,
      completed: false,
      expiresAt: tomorrow
    },
    {
      id: 'daily-drink-water',
      title: 'Выпей 2л воды',
      description: 'Оставайся гидратированным',
      xpReward: 20,
      progress: 0,
      target: 2000,
      completed: false,
      expiresAt: tomorrow
    }
  ];
}

// Доступные челленджи
function getChallenges(): Challenge[] {
  return [
    {
      id: 'week-streak',
      title: 'Недельный стрик',
      description: 'Логи еды 7 дней подряд',
      xpReward: 200,
      duration: 7,
      requirements: [{ type: 'meals_logged', target: 7 }],
      progress: 0,
      completed: false
    },
    {
      id: 'calorie-master',
      title: 'Мастер калорий',
      description: 'Попади в цель 5 дней подряд',
      xpReward: 150,
      duration: 7,
      requirements: [{ type: 'perfect_days', target: 5 }],
      progress: 0,
      completed: false
    },
    {
      id: 'protein-hero',
      title: 'Белковый герой',
      description: 'Получи 100г белка 5 дней',
      xpReward: 120,
      duration: 7,
      requirements: [{ type: 'protein_days', target: 5 }],
      progress: 0,
      completed: false
    },
    {
      id: 'water-warrior',
      title: 'Воин воды',
      description: 'Пей 2л воды 10 дней',
      xpReward: 180,
      duration: 14,
      requirements: [{ type: 'water_days', target: 10 }],
      progress: 0,
      completed: false
    }
  ];
}

// Инициализация при первом запуске
export const initializeGamification = () => {
  const state = useGamificationStore.getState();

  // Если нет ежедневных квестов, генерируем
  if (state.dailyQuests.length === 0) {
    useGamificationStore.setState({ dailyQuests: generateDailyQuests() });
  }
};

export { generateDailyQuests, getChallenges };
