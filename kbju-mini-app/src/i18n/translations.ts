// Переводы AURA
export type Language = 'ru' | 'en';

export const translations = {
  ru: {
    // App
    appName: 'AURA',
    appTagline: 'Твой персональный тренер по питанию',

    // Navigation
    navHome: 'Главная',
    navCalendar: 'Календарь',
    navProfile: 'Профиль',
    navStats: 'Статистика',

    // Onboarding
    onboardingTitle: 'AURA',
    onboardingStep1: 'Расскажите о себе для расчёта нормы',
    onboardingStep2: 'Ваши параметры',
    onboardingStep3: 'Ваша цель',
    onboardingGender: 'Пол',
    onboardingAge: 'Возраст',
    onboardingWeight: 'Вес',
    onboardingHeight: 'Рост',
    onboardingYourGoal: 'Ваша цель',
    onboardingGoalLose: '📉 Похудение',
    onboardingGoalMaintain: '⚖️ Поддержание',
    onboardingGoalGain: '💪 Набор массы',
    onboardingDailyNorm: 'Ваша дневная норма:',
    onboardingCaloriesPerDay: 'ккалорий в день',
    onboardingBack: '← Назад',
    onboardingContinue: 'Продолжить →',
    onboardingStart: 'Начать',

    // Dashboard
    dashboardToday: 'Сегодня',
    dashboardCalories: 'Калории',
    dashboardProteins: 'Белки',
    dashboardFats: 'Жиры',
    dashboardCarbs: 'Углеводы',
    dashboardAddMeal: '+ Добавить приём пищи',
    dashboardTodaysMeals: 'Сегодняшние приёмы',
    dashboardNoMeals: 'Пока нет записей',
    dashboardStats: '📊 Статистика',

    // Calendar
    calendarTitle: 'Календарь питания',
    calendarToday: 'Сегодня',

    // Profile
    profileTitle: 'Профиль',
    profileYourParams: 'Ваши параметры',
    profileGender: 'Пол',
    profileAge: 'Возраст',
    profileWeight: 'Вес',
    profileHeight: 'Рост',
    profileYourGoal: 'Ваша цель',
    profileGoalLose: '📉 Похудение',
    profileGoalMaintain: '⚖️ Поддержание',
    profileGoalGain: '💪 Набор массы',
    profileDailyNorm: 'Ваша дневная норма',
    profileCalories: 'Калории',
    profileChangeParams: 'Изменить параметры',

    // Add Meal
    addMealTitle: 'Добавить приём пищи',
    addMealManual: 'Ввести вручную',
    addMealManualDesc: 'Укажите название и КБЖУ',
    addMealPhoto: 'Сфотографировать',
    addMealPhotoDesc: 'ИИ определит продукт и КБЖУ',
    addMealOrRecent: 'ИЛИ ВЫБЕРИТЕ ИЗ НЕДАВНИХ',

    // Manual Entry
    manualEntryTitle: 'Ввести вручную',
    manualEntryEditTitle: 'Изменить запись',
    manualEntryFromDB: 'Выбрать из базы продуктов',
    manualEntryHideDB: 'Скрыть базу продуктов',
    manualEntrySearch: '🔍 Поиск продуктов...',
    manualEntryPopular: '⭐ Популярное',
    manualEntryForGoal: '💡 Для цели',
    manualEntryNotFound: 'Ничего не найдено',
    manualEntryName: 'Название блюда',
    manualEntryNamePlaceholder: 'Например: Гречка с курицей',
    manualEntryEmoji: 'Выберите иконку',
    manualEntryMealType: 'Тип приёма',
    manualEntryBreakfast: '🌅 Завтрак',
    manualEntryLunch: '☀️ Обед',
    manualEntryDinner: '🌙 Ужин',
    manualEntrySnack: '🍎 Перекус',
    manualEntryNutrition: 'Пищевая ценность',
    manualEntryCalories: '🔥 Калории',
    manualEntryProteins: '💪 Белки (г)',
    manualEntryFats: '💧 Жиры (г)',
    manualEntryCarbs: '🌾 Углеводы (г)',
    manualEntryCancel: 'Отмена',
    manualEntryAdd: 'Добавить',
    manualEntrySave: 'Сохранить',
    manualEntryFillRequired: 'Заполните название и калории',

    // Photo Recognition
    photoTitle: 'Распознавание еды',
    photoAnalyzing: 'Анализируем...',
    photoTakePhoto: 'Сфотографировать',
    photoTakePhotoDesc: 'Сделайте фото блюда',
    photoSelectGallery: 'Выбрать из галереи',
    photoSelectGalleryDesc: 'Загрузите готовое фото',
    photoAnalyzingDesc: 'Распознаём продукт и рассчитываем КБЖУ',
    photoAPIRequest: 'API запрос:',

    // Confirm Meal
    confirmTitle: 'Подтверждение',
    confirmPortion: 'Размер порции',
    confirmNutrition: '🔥 Пищевая ценность',
    confirmKcal: 'ккал',
    confirmEdit: '✏️ Изменить',
    confirmAdd: '✓ Добавить',
    confirmNoData: 'Нет данных для подтверждения',
    confirmToMain: 'На главную',

    // Stats
    statsTitle: 'Статистика',
    statsWeek: 'За неделю',
    statsMonth: 'За месяц',
    statsAvgPerDay: 'Среднее в день',
    statsDays: 'дней',
    statsGoalProgress: 'Прогресс по цели',
    statsDaysWithEntries: 'Дней с записями',
    statsTotalMeals: 'Всего добавлено',
    statsMealsAdded: 'приёмов пищи',
    statsDailyChart: 'Калории по дням',
    statsAtOrBelow: 'Норма или ниже',
    statsAboveNorm: 'Выше нормы',
    statsFrequentMeals: 'Частые блюда',
    statsBelowNorm: '▼',
    statsAboveNormArrow: '▲',
    statsFromNorm: 'от нормы',

    // Achievements
    achievementsTitle: 'Достижения',
    achievementsUnlocked: 'Разблокировано',
    achievementsTotal: 'всего',
    achievementsCategory: 'Категория',
    achievementsAll: 'Все',
    achievementsStreak: '🔥 Серии',
    achievementsGoals: '🎯 Цели',
    achievementsMilestones: '📊 Вехи',
    achievementsPerfection: '⭐ Совершенство',
    achievementsProgress: 'Прогресс',
    achievementsUnlock: 'Разблокировать',
    achievementsNew: 'Новое!',
    achievementsJustUnlocked: 'Только что разблокировано!',
    achievementsCongrats: 'Поздравляем!',
    achievementsKeepGoing: 'Продолжайте в том же духе!',

    // Settings
    settingsTitle: 'Настройки',
    settingsLanguage: 'Язык',
    settingsRussian: 'Русский',
    settingsEnglish: 'English',

    // Common
    commonNo: 'Нет',
    commonYes: 'Да',
    commonDelete: 'Удалить',
    commonEdit: 'Изменить',
    commonSave: 'Сохранить',
    commonCancel: 'Отмена',
    commonConfirm: 'Подтвердить',
    commonLoading: 'Загрузка...',
    commonError: 'Ошибка',
    commonTryAgain: 'Попробуйте снова',
    commonOf: 'из',
    commonGrams: 'г',
    commonKcal: 'ккал',

    // Meals
    mealsBreakfast: 'Завтрак',
    mealsLunch: 'Обед',
    mealsDinner: 'Ужин',
    mealsSnack: 'Перекус',
    mealsAt: 'в',

    // Welcome
    welcomeTitle: 'Добро пожаловать в AURA',
    welcomeTagline: 'Твой персональный тренер по питанию',
    welcomeDescription: 'Отслеживай калории, управляй питанием и достигай целей с помощью AI',
    welcomeTrialBadge: '7 дней бесплатно',
    welcomeStartButton: 'Начать использовать',

    // Subscription
    subscriptionTitle: 'Подписка',
    subscriptionStatus: 'Статус',
    subscriptionStatusTrial: 'Пробный период',
    subscriptionStatusActive: 'Активна',
    subscriptionStatusExpired: 'Истекла',
    subscriptionStatusCancelled: 'Отменена',
    subscriptionTrialDaysLeft: 'Осталось дней',
    subscriptionTrialEnds: 'Пробный период заканчивается',
    subscriptionPlanMonthly: 'Месячная',
    subscriptionPlanYearly: 'Годовая',
    subscriptionManage: 'Управление подпиской',
    subscriptionUpgrade: 'Оформить подписку',
    subscriptionRenew: 'Продлить подписку',

    // Trial Banner
    trialBannerTitle: '🎉 Пробный период',
    trialBannerDescription: 'Попробуйте все функции Premium бесплатно',
    trialBannerDays: 'Осталось',
    trialBannerDay: 'день',
    trialBannerDaysMultiple: 'дней',

    // Paywall
    paywallTitle: 'Премиум функции',
    paywallDescription: 'Получите максимум от AURA с Premium подпиской',
    paywallFeatureCamera: '📷 AI распознавание еды',
    paywallFeatureCameraDesc: 'Сканируйте блюда камерой — ИИ определит калории и КБЖУ',
    paywallFeatureStats: '📊 Расширенная статистика',
    paywallFeatureStatsDesc: 'Детальные отчёты и аналитика питания',
    paywallFeatureGoals: '🎯 Умные цели',
    paywallFeatureGoalsDesc: 'Персональные рекомендации на основе ваших данных',
    paywallUpgradeButton: 'Оформить Premium',
    paywallLaterButton: 'Позже',

    // Payment
    paymentTitle: 'Выберите план',
    paymentDescription: 'Отмена в любой момент',
    paymentPlanMonthly: 'Ежемесячно',
    paymentPlanYearly: 'Ежегодно',
    paymentYearlySave: 'Экономия',
    paymentStars: 'Telegram Stars',
    paymentPerMonth: '/мес',
    paymentSubscribeButton: 'Оформить подписку',
    paymentProcessing: 'Обработка...',

    // Payment Success
    paymentSuccessTitle: '🎉 Подписка активирована!',
    paymentSuccessDescription: 'Теперь доступны все Premium функции',
    paymentSuccessButton: 'Отлично!',

    // Subscription Settings
    subscriptionSettingsTitle: 'Подписка',
    subscriptionSettingsCurrent: 'Текущий план',
    subscriptionSettingsNextBilling: 'Следующее списание',
    subscriptionSettingsCancel: 'Отменить подписку',
    subscriptionSettingsConfirmCancel: 'Вы уверены, что хотите отменить подписку?',
    subscriptionSettingsCancelled: 'Подписка отменена',
    subscriptionSettingsReactivate: 'Возобновить',
  },

  en: {
    // App
    appName: 'AURA',
    appTagline: 'Your personal nutrition coach',

    // Navigation
    navHome: 'Home',
    navCalendar: 'Calendar',
    navProfile: 'Profile',
    navStats: 'Statistics',

    // Onboarding
    onboardingTitle: 'AURA',
    onboardingStep1: 'Tell us about yourself for calculation',
    onboardingStep2: 'Your parameters',
    onboardingStep3: 'Your goal',
    onboardingGender: 'Gender',
    onboardingAge: 'Age',
    onboardingWeight: 'Weight',
    onboardingHeight: 'Height',
    onboardingYourGoal: 'Your goal',
    onboardingGoalLose: '📉 Lose weight',
    onboardingGoalMaintain: '⚖️ Maintain',
    onboardingGoalGain: '💪 Gain muscle',
    onboardingDailyNorm: 'Your daily norm:',
    onboardingCaloriesPerDay: 'calories per day',
    onboardingBack: '← Back',
    onboardingContinue: 'Continue →',
    onboardingStart: 'Start',

    // Dashboard
    dashboardToday: 'Today',
    dashboardCalories: 'Calories',
    dashboardProteins: 'Proteins',
    dashboardFats: 'Fats',
    dashboardCarbs: 'Carbs',
    dashboardAddMeal: '+ Add meal',
    dashboardTodaysMeals: "Today's meals",
    dashboardNoMeals: 'No meals logged yet',
    dashboardStats: '📊 Statistics',

    // Calendar
    calendarTitle: 'Food calendar',
    calendarToday: 'Today',

    // Profile
    profileTitle: 'Profile',
    profileYourParams: 'Your parameters',
    profileGender: 'Gender',
    profileAge: 'Age',
    profileWeight: 'Weight',
    profileHeight: 'Height',
    profileYourGoal: 'Your goal',
    profileGoalLose: '📉 Lose weight',
    profileGoalMaintain: '⚖️ Maintain',
    profileGoalGain: '💪 Gain muscle',
    profileDailyNorm: 'Your daily norm',
    profileCalories: 'Calories',
    profileChangeParams: 'Change parameters',

    // Add Meal
    addMealTitle: 'Add meal',
    addMealManual: 'Enter manually',
    addMealManualDesc: 'Enter name and macros',
    addMealPhoto: 'Take photo',
    addMealPhotoDesc: 'AI will recognize food and macros',
    addMealOrRecent: 'OR SELECT FROM RECENT',

    // Manual Entry
    manualEntryTitle: 'Enter manually',
    manualEntryEditTitle: 'Edit entry',
    manualEntryFromDB: 'Select from food database',
    manualEntryHideDB: 'Hide food database',
    manualEntrySearch: '🔍 Search foods...',
    manualEntryPopular: '⭐ Popular',
    manualEntryForGoal: '💡 For your goal',
    manualEntryNotFound: 'Nothing found',
    manualEntryName: 'Dish name',
    manualEntryNamePlaceholder: 'e.g., Buckwheat with chicken',
    manualEntryEmoji: 'Select emoji',
    manualEntryMealType: 'Meal type',
    manualEntryBreakfast: '🌅 Breakfast',
    manualEntryLunch: '☀️ Lunch',
    manualEntryDinner: '🌙 Dinner',
    manualEntrySnack: '🍎 Snack',
    manualEntryNutrition: 'Nutritional value',
    manualEntryCalories: '🔥 Calories',
    manualEntryProteins: '💪 Protein (g)',
    manualEntryFats: '💧 Fat (g)',
    manualEntryCarbs: '🌾 Carbs (g)',
    manualEntryCancel: 'Cancel',
    manualEntryAdd: 'Add',
    manualEntrySave: 'Save',
    manualEntryFillRequired: 'Fill name and calories',

    // Photo Recognition
    photoTitle: 'Food recognition',
    photoAnalyzing: 'Analyzing...',
    photoTakePhoto: 'Take photo',
    photoTakePhotoDesc: 'Take a photo of your meal',
    photoSelectGallery: 'Select from gallery',
    photoSelectGalleryDesc: 'Upload existing photo',
    photoAnalyzingDesc: 'Recognizing food and calculating macros',
    photoAPIRequest: 'API request:',

    // Confirm Meal
    confirmTitle: 'Confirmation',
    confirmPortion: 'Portion size',
    confirmNutrition: '🔥 Nutritional value',
    confirmKcal: 'kcal',
    confirmEdit: '✏️ Edit',
    confirmAdd: '✓ Add',
    confirmNoData: 'No data to confirm',
    confirmToMain: 'To main',

    // Stats
    statsTitle: 'Statistics',
    statsWeek: 'This week',
    statsMonth: 'This month',
    statsAvgPerDay: 'Average per day',
    statsDays: 'days',
    statsGoalProgress: 'Goal progress',
    statsDaysWithEntries: 'Days with entries',
    statsTotalMeals: 'Total added',
    statsMealsAdded: 'meals logged',
    statsDailyChart: 'Daily calories',
    statsAtOrBelow: 'At or below norm',
    statsAboveNorm: 'Above norm',
    statsFrequentMeals: 'Frequent meals',
    statsBelowNorm: '▼',
    statsAboveNormArrow: '▲',
    statsFromNorm: 'from norm',

    // Achievements
    achievementsTitle: 'Achievements',
    achievementsUnlocked: 'Unlocked',
    achievementsTotal: 'total',
    achievementsCategory: 'Category',
    achievementsAll: 'All',
    achievementsStreak: '🔥 Streaks',
    achievementsGoals: '🎯 Goals',
    achievementsMilestones: '📊 Milestones',
    achievementsPerfection: '⭐ Perfection',
    achievementsProgress: 'Progress',
    achievementsUnlock: 'Unlock',
    achievementsNew: 'New!',
    achievementsJustUnlocked: 'Just unlocked!',
    achievementsCongrats: 'Congratulations!',
    achievementsKeepGoing: 'Keep it up!',

    // Settings
    settingsTitle: 'Settings',
    settingsLanguage: 'Language',
    settingsRussian: 'Русский',
    settingsEnglish: 'English',

    // Common
    commonNo: 'No',
    commonYes: 'Yes',
    commonDelete: 'Delete',
    commonEdit: 'Edit',
    commonSave: 'Save',
    commonCancel: 'Cancel',
    commonConfirm: 'Confirm',
    commonLoading: 'Loading...',
    commonError: 'Error',
    commonTryAgain: 'Try again',
    commonOf: 'of',
    commonGrams: 'g',
    commonKcal: 'kcal',

    // Meals
    mealsBreakfast: 'Breakfast',
    mealsLunch: 'Lunch',
    mealsDinner: 'Dinner',
    mealsSnack: 'Snack',
    mealsAt: 'at',

    // Welcome
    welcomeTitle: 'Welcome to AURA',
    welcomeTagline: 'Your personal nutrition coach',
    welcomeDescription: 'Track calories, manage nutrition, and achieve your goals with AI',
    welcomeTrialBadge: '7 days free',
    welcomeStartButton: 'Get Started',

    // Subscription
    subscriptionTitle: 'Subscription',
    subscriptionStatus: 'Status',
    subscriptionStatusTrial: 'Trial',
    subscriptionStatusActive: 'Active',
    subscriptionStatusExpired: 'Expired',
    subscriptionStatusCancelled: 'Cancelled',
    subscriptionTrialDaysLeft: 'Days left',
    subscriptionTrialEnds: 'Trial ends',
    subscriptionPlanMonthly: 'Monthly',
    subscriptionPlanYearly: 'Yearly',
    subscriptionManage: 'Manage Subscription',
    subscriptionUpgrade: 'Get Premium',
    subscriptionRenew: 'Renew Subscription',

    // Trial Banner
    trialBannerTitle: '🎉 Free Trial',
    trialBannerDescription: 'Try all Premium features for free',
    trialBannerDays: 'Days left',
    trialBannerDay: 'day',
    trialBannerDaysMultiple: 'days',

    // Paywall
    paywallTitle: 'Premium Features',
    paywallDescription: 'Get the most out of AURA with Premium',
    paywallFeatureCamera: '📷 AI Food Recognition',
    paywallFeatureCameraDesc: 'Scan meals with camera — AI detects calories and macros',
    paywallFeatureStats: '📊 Advanced Statistics',
    paywallFeatureStatsDesc: 'Detailed reports and nutrition analytics',
    paywallFeatureGoals: '🎯 Smart Goals',
    paywallFeatureGoalsDesc: 'Personal recommendations based on your data',
    paywallUpgradeButton: 'Get Premium',
    paywallLaterButton: 'Later',

    // Payment
    paymentTitle: 'Choose Your Plan',
    paymentDescription: 'Cancel anytime',
    paymentPlanMonthly: 'Monthly',
    paymentPlanYearly: 'Yearly',
    paymentYearlySave: 'Save',
    paymentStars: 'Telegram Stars',
    paymentPerMonth: '/mo',
    paymentSubscribeButton: 'Subscribe',
    paymentProcessing: 'Processing...',

    // Payment Success
    paymentSuccessTitle: '🎉 Subscription Activated!',
    paymentSuccessDescription: 'All Premium features are now available',
    paymentSuccessButton: 'Great!',

    // Subscription Settings
    subscriptionSettingsTitle: 'Subscription',
    subscriptionSettingsCurrent: 'Current Plan',
    subscriptionSettingsNextBilling: 'Next Billing',
    subscriptionSettingsCancel: 'Cancel Subscription',
    subscriptionSettingsConfirmCancel: 'Are you sure you want to cancel?',
    subscriptionSettingsCancelled: 'Subscription Cancelled',
    subscriptionSettingsReactivate: 'Reactivate',
  },
};

// Helper function to get translation
export function t(lang: Language, key: keyof typeof translations.ru): string {
  return translations[lang][key] || translations.ru[key];
}

// Hook for using translations
export function useTranslations(lang: Language) {
  return {
    t: (key: keyof typeof translations.ru) => t(lang, key),
    lang,
  };
}
