import type { User } from '../types';

// Формула Миффлина-Сан Жеора для расчёта BMR (Basal Metabolic Rate)
export function calculateBMR(user: User): number {
  const { gender, weight, height, age } = user;

  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

// Коэффициент активности
export function getActivityMultiplier(level: User['activityLevel']): number {
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  return multipliers[level];
}

// Расчёт TDEE (Total Daily Energy Expenditure)
export function calculateTDEE(user: User): number {
  const bmr = calculateBMR(user);
  const activityMultiplier = getActivityMultiplier(user.activityLevel);
  return Math.round(bmr * activityMultiplier);
}

// Корректировка калорий в зависимости от цели
export function calculateTargetCalories(user: User): number {
  const tdee = calculateTDEE(user);

  switch (user.goal) {
    case 'lose':
      return Math.round(tdee * 0.85); // -15%
    case 'gain':
      return Math.round(tdee * 1.15); // +15%
    case 'maintain':
    default:
      return tdee;
  }
}

// Расчёт макронутриентов
export function calculateMacros(user: User, calories: number) {
  let proteinRatio, carbsRatio, fatsRatio;

  switch (user.goal) {
    case 'lose':
      proteinRatio = 0.35; // 35%
      carbsRatio = 0.35;   // 35%
      fatsRatio = 0.30;    // 30%
      break;
    case 'gain':
      proteinRatio = 0.30; // 30%
      carbsRatio = 0.45;   // 45%
      fatsRatio = 0.25;    // 25%
      break;
    case 'maintain':
    default:
      proteinRatio = 0.25; // 25%
      carbsRatio = 0.50;   // 50%
      fatsRatio = 0.25;    // 25%
  }

  return {
    protein: Math.round((calories * proteinRatio) / 4), // 4 ккал/г
    carbs: Math.round((calories * carbsRatio) / 4),     // 4 ккал/г
    fats: Math.round((calories * fatsRatio) / 9),      // 9 ккал/г
  };
}

// Полный расчёт norm КБЖУ для пользователя
export function calculateUserTarget(user: Partial<User>): {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
} {
  const defaultUser: User = {
    id: '',
    telegramId: '',
    name: '',
    gender: 'male',
    age: 30,
    weight: 75,
    height: 175,
    goal: 'maintain',
    activityLevel: 'moderate',
    targetCalories: 2000,
    targetProtein: 125,
    targetCarbs: 250,
    targetFats: 56,
    currentWeight: 75,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...user,
  };

  const calories = calculateTargetCalories(defaultUser);
  const macros = calculateMacros(defaultUser, calories);

  return {
    calories,
    ...macros,
  };
}

// Форматирование чисел
export function formatNumber(num: number, decimals = 0): string {
  return num.toLocaleString('ru-RU', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Форматирование веса
export function formatWeight(kg: number): string {
  return `${formatNumber(kg, 1)} кг`;
}

// Форматирование калорий
export function formatCalories(kcal: number): string {
  return formatNumber(kcal, 0) + ' ккал';
}
