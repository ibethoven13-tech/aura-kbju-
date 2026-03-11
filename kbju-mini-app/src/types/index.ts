// Common types
export type Language = 'ru' | 'en';
export type Goal = 'lose' | 'maintain' | 'gain';

// User types
export interface User {
  id: string;
  telegramId: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  weight: number; // kg
  height: number; // cm
  goal: Goal;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  targetCalories: number;
  targetProtein: number; // g
  targetCarbs: number; // g
  targetFats: number; // g
  currentWeight: number;
  createdAt: Date;
  updatedAt: Date;
}

// Meal types
export interface Meal {
  id: string;
  userId: string;
  name: string;
  emoji?: string;
  calories: number;
  protein: number; // g
  carbs: number; // g
  fats: number; // g
  portion: number; // g
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: Date;
  createdAt: Date;
}

// Food recognition result
export interface FoodRecognition {
  name: string;
  emoji?: string;
  confidence: number; // 0-1
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  portion: number; // g per portion
}

// Daily stats
export interface DailyStats {
  date: Date;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  mealsCount: number;
}

// Weight progress
export interface WeightEntry {
  id: string;
  userId: string;
  weight: number;
  date: Date;
}

// Re-export subscription types
export type { SubscriptionPlan, SubscriptionStatus, Subscription, TelegramInvoiceResponse } from './subscription';
export { PRICING, canUserUseCamera, getTrialDaysRemaining, isPremiumActive, getTrialEndDate, getSubscriptionEndDate, formatPrice, calculateSavings } from './subscription';
