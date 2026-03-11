/**
 * Сервис звуковых эффектов и тактильной обратной связи
 */

type SoundEffect =
  | 'click'
  | 'success'
  | 'error'
  | 'achievement'
  | 'notification'
  | 'add_meal'
  | 'level_up'
  | 'streak';

// Кэш для Audio объектов
const audioCache: Record<string, HTMLAudioElement> = {};

/**
 * Инициализация аудио системы
 */
export const initAudio = () => {
  try {
    // Проверяем поддержку Web Audio API
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) {
      console.warn('Web Audio API не поддерживается');
      return false;
    }

    // Создаём простые звуки используя Web Audio API
    return true;
  } catch (error) {
    console.warn('Ошибка инициализации аудио:', error);
    return false;
  }
};

/**
 * Генерация простого звука с помощью Web Audio API
 */
const generateTone = (frequency: number, duration: number, volume: number = 0.1) => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(volume, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + duration);

    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + duration);
  } catch (error) {
    // Silently fail if audio is blocked
  }
};

/**
 * Воспроизвести звуковой эффект
 */
export const playSound = (effect: SoundEffect, volume: number = 0.1) => {
  // Проверяем включены ли звуки в настройках
  const soundEnabled = localStorage.getItem('aura_sound_enabled') !== 'false';
  if (!soundEnabled) return;

  switch (effect) {
    case 'click':
      generateTone(800, 0.1, volume * 0.3);
      break;
    case 'success':
      generateTone(523, 0.1, volume);
      setTimeout(() => generateTone(659, 0.1, volume), 100);
      setTimeout(() => generateTone(784, 0.15, volume), 200);
      break;
    case 'error':
      generateTone(200, 0.2, volume * 0.5);
      break;
    case 'achievement':
      // Fanfare
      generateTone(523, 0.1, volume);
      setTimeout(() => generateTone(659, 0.1, volume), 80);
      setTimeout(() => generateTone(784, 0.1, volume), 160);
      setTimeout(() => generateTone(1047, 0.2, volume), 240);
      break;
    case 'notification':
      generateTone(440, 0.15, volume * 0.5);
      setTimeout(() => generateTone(550, 0.15, volume * 0.5), 150);
      break;
    case 'add_meal':
      generateTone(600, 0.1, volume * 0.4);
      setTimeout(() => generateTone(800, 0.15, volume * 0.3), 80);
      break;
    case 'level_up':
      generateTone(523, 0.1, volume);
      setTimeout(() => generateTone(659, 0.1, volume), 100);
      setTimeout(() => generateTone(784, 0.1, volume), 200);
      setTimeout(() => generateTone(1047, 0.25, volume), 300);
      break;
    case 'streak':
      generateTone(440, 0.15, volume);
      setTimeout(() => generateTone(554, 0.15, volume), 100);
      setTimeout(() => generateTone(659, 0.2, volume), 200);
      break;
  }
};

/**
 * Тактильная обратная связь (vibration)
 */
export const vibrate = (pattern: number | number[] = 10) => {
  // Проверяем поддержку vibration API
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
};

/**
 * Комбинированная обратная связь (звук + вибрация)
 */
export const hapticFeedback = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error') => {
  const patterns = {
    light: 10,
    medium: [20, 30, 20],
    heavy: [50, 50, 50],
    success: [10, 30, 10, 30],
    error: [50, 30, 50]
  };

  vibrate(patterns[type]);

  const sounds = {
    light: 'click' as SoundEffect,
    medium: 'click' as SoundEffect,
    heavy: 'click' as SoundEffect,
    success: 'success' as SoundEffect,
    error: 'error' as SoundEffect
  };

  playSound(sounds[type], 0.15);
};

/**
 * Управление настройками звука
 */
export const toggleSound = (enabled: boolean) => {
  localStorage.setItem('aura_sound_enabled', String(enabled));
};

export const isSoundEnabled = (): boolean => {
  return localStorage.getItem('aura_sound_enabled') !== 'false';
};

/**
 * Управление настройками вибрации
 */
export const toggleHaptic = (enabled: boolean) => {
  localStorage.setItem('aura_haptic_enabled', String(enabled));
};

export const isHapticEnabled = (): boolean => {
  return localStorage.getItem('aura_haptic_enabled') !== 'false';
};

/**
 * Предустановленные комбинации для событий
 */
export const feedbackEvents = {
  buttonClick: () => hapticFeedback('light'),

  mealAdded: () => {
    playSound('add_meal', 0.2);
    vibrate([20]);
  },

  goalReached: () => {
    playSound('achievement', 0.3);
    vibrate([50, 50, 50]);
  },

  levelUp: () => {
    playSound('level_up', 0.3);
    vibrate([30, 50, 30, 50, 30]);
  },

  achievement: () => {
    playSound('achievement', 0.35);
    vibrate([50, 30, 50, 30, 50]);
  },

  streak: () => {
    playSound('streak', 0.25);
    vibrate([20, 40, 20]);
  },

  error: () => {
    playSound('error', 0.2);
    vibrate([50]);
  },

  notification: () => {
    playSound('notification', 0.25);
    vibrate([20, 30, 20]);
  }
};

export default {
  playSound,
  vibrate,
  hapticFeedback,
  toggleSound,
  toggleHaptic,
  isSoundEnabled,
  isHapticEnabled,
  feedbackEvents,
  initAudio
};
