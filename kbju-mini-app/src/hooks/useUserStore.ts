import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Meal, DailyStats } from '../types';
import { calculateUserTarget } from '../utils/kbju';
import { sendMealToBackend, saveUserProfileToBackend } from '../utils/telegram';

interface UserStore {
  user: User | null;
  meals: Meal[];
  onboarded: boolean;
  setUser: (user: User) => void;
  setUserFromBackend: (data: {
    telegramId: string;
    username?: string;
    firstName?: string;
    profile?: any;
    onboarded: boolean;
    subscriptionStatus?: string;
    gamification?: any;
    stats?: any;
  }) => void;
  updateUser: (updates: Partial<User>) => void;
  addMeal: (meal: Omit<Meal, 'id' | 'userId' | 'createdAt'>) => void;
  deleteMeal: (mealId: string) => void;
  setOnboarded: (value: boolean) => void;
  reset: () => void;
  getTodayStats: () => DailyStats;
}

// Custom storage to handle Date serialization
const customStorage = {
  getItem: (name: string) => {
    const str = localStorage.getItem(name);
    if (!str) return null;
    const data = JSON.parse(str);
    // Convert date strings back to Date objects
    if (data.state.user) {
      data.state.user.createdAt = new Date(data.state.user.createdAt);
      data.state.user.updatedAt = new Date(data.state.user.updatedAt);
    }
    if (data.state.meals) {
      data.state.meals = data.state.meals.map((meal: any) => ({
        ...meal,
        date: new Date(meal.date),
        createdAt: new Date(meal.createdAt),
      }));
    }
    return data;
  },
  setItem: (name: string, value: any) => {
    localStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
  },
};

const getDefaultUser = (telegramId: string): User => {
  const targets = calculateUserTarget({
    telegramId,
    gender: 'male',
    age: 30,
    weight: 75,
    height: 175,
    goal: 'maintain',
    activityLevel: 'moderate',
  });

  return {
    id: crypto.randomUUID(),
    telegramId,
    name: 'Пользователь',
    gender: 'male',
    age: 30,
    weight: 75,
    height: 175,
    goal: 'maintain',
    activityLevel: 'moderate',
    targetCalories: targets.calories,
    targetProtein: targets.protein,
    targetCarbs: targets.carbs,
    targetFats: targets.fats,
    currentWeight: 75,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      meals: [],
      onboarded: false,

      setUser: (user) => set({ user }),

      setUserFromBackend: (data) => set((state) => {
        // Create user from backend data
        const targets = calculateUserTarget({
          telegramId: data.telegramId,
          gender: data.profile?.gender || 'male',
          age: data.profile?.age || 30,
          weight: data.profile?.weight || 75,
          height: data.profile?.height || 175,
          goal: data.profile?.goal || 'maintain',
          activityLevel: data.profile?.activityLevel || 'moderate',
        });

        const user: User = {
          id: crypto.randomUUID(),
          telegramId: data.telegramId,
          name: data.firstName || data.username || 'Пользователь',
          gender: data.profile?.gender || 'male',
          age: data.profile?.age || 30,
          weight: data.profile?.weight || 75,
          height: data.profile?.height || 175,
          goal: data.profile?.goal || 'maintain',
          activityLevel: data.profile?.activityLevel || 'moderate',
          targetCalories: targets.calories,
          targetProtein: targets.protein,
          targetCarbs: targets.carbs,
          targetFats: targets.fats,
          currentWeight: data.profile?.weight || 75,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        return {
          user,
          onboarded: data.onboarded,
          meals: state.meals, // Keep existing meals or load from backend
        };
      }),

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates, updatedAt: new Date() } : null,
      })),

      addMeal: (meal) => set((state) => {
        if (!state.user) return state;

        const newMeal: Meal = {
          ...meal,
          id: crypto.randomUUID(),
          userId: state.user.id,
          createdAt: new Date(),
        };

        // Sync with backend in the background
        sendMealToBackend(newMeal).catch((error) => {
          console.error('Failed to sync meal to backend:', error);
        });

        return { meals: [...state.meals, newMeal] };
      }),

      deleteMeal: (mealId) => set((state) => ({
        meals: state.meals.filter((m) => m.id !== mealId),
      })),

      setOnboarded: (value) => set({ onboarded: value }),

      reset: () => set({
        user: null,
        meals: [],
        onboarded: false,
      }),

      getTodayStats: () => {
        const state = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayMeals = state.meals.filter((meal) => {
          const mealDate = meal.date instanceof Date ? meal.date : new Date(meal.date);
          const normalizedDate = new Date(mealDate);
          normalizedDate.setHours(0, 0, 0, 0);
          return normalizedDate.getTime() === today.getTime();
        });

        return {
          date: today,
          calories: todayMeals.reduce((sum, m) => sum + m.calories, 0),
          protein: todayMeals.reduce((sum, m) => sum + (m.protein || 0), 0),
          carbs: todayMeals.reduce((sum, m) => sum + (m.carbs || 0), 0),
          fats: todayMeals.reduce((sum, m) => sum + (m.fats || 0), 0),
          mealsCount: todayMeals.length,
        };
      },
    }),
    {
      name: 'kbju-user-storage',
      storage: customStorage,
    }
  )
);
