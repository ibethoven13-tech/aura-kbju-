import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type AccentColor = 'white' | 'blue' | 'green' | 'purple' | 'orange' | 'pink';

interface ThemeState {
  mode: ThemeMode;
  accentColor: AccentColor;
  customBackground?: string;
  useSystemFonts: boolean;
  reducedMotion: boolean;
  highContrast: boolean;

  // Actions
  setTheme: (mode: ThemeMode) => void;
  setAccentColor: (color: AccentColor) => void;
  setCustomBackground: (color: string) => void;
  toggleReducedMotion: () => void;
  toggleHighContrast: () => void;
  resetTheme: () => void;
}

// Цветовые схемы для тем
export const themes = {
  dark: {
    background: {
      primary: '#000000',
      secondary: '#0a0a0a',
      tertiary: '#141414',
      elevated: '#1a1a1a',
      card: '#0a0a0a',
      input: '#141414'
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
      tertiary: '#808080',
      muted: '#505050'
    },
    border: {
      primary: '#262626',
      light: '#1f1f1f'
    },
    shadow: 'rgba(0, 0, 0, 0.3)',
    glow: 'rgba(255, 255, 255, 0.1)'
  },

  light: {
    background: {
      primary: '#ffffff',
      secondary: '#f8f8f8',
      tertiary: '#f0f0f0',
      elevated: '#ffffff',
      card: '#ffffff',
      input: '#f5f5f5'
    },
    text: {
      primary: '#1a1a1a',
      secondary: '#404040',
      tertiary: '#808080',
      muted: '#a0a0a0'
    },
    border: {
      primary: '#e0e0e0',
      light: '#d0d0d0'
    },
    shadow: 'rgba(0, 0, 0, 0.1)',
    glow: 'rgba(0, 0, 0, 0.05)'
  }
};

// Акцентные цвета
export const accentColors = {
  white: {
    primary: '#ffffff',
    secondary: '#f0f0f0',
    text: '#000000',
    glow: 'rgba(255, 255, 255, 0.5)'
  },
  blue: {
    primary: '#2196F3',
    secondary: '#42A5F5',
    text: '#ffffff',
    glow: 'rgba(33, 150, 243, 0.5)'
  },
  green: {
    primary: '#4CAF50',
    secondary: '#66BB6A',
    text: '#ffffff',
    glow: 'rgba(76, 175, 80, 0.5)'
  },
  purple: {
    primary: '#9C27B0',
    secondary: '#BA68C8',
    text: '#ffffff',
    glow: 'rgba(156, 39, 176, 0.5)'
  },
  orange: {
    primary: '#FF9800',
    secondary: '#FFA726',
    text: '#ffffff',
    glow: 'rgba(255, 152, 0, 0.5)'
  },
  pink: {
    primary: '#E91E63',
    secondary: '#EC407A',
    text: '#ffffff',
    glow: 'rgba(233, 30, 99, 0.5)'
  }
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'dark',
      accentColor: 'white',
      useSystemFonts: false,
      reducedMotion: false,
      highContrast: false,

      setTheme: (mode) => {
        set({ mode });
        // Применяем тему к документу
        document.documentElement.setAttribute('data-theme', mode);

        // Обновляем CSS переменные
        // Для 'auto' режима определяем системную тему
        const actualTheme = mode === 'auto'
          ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
          : mode;

        const theme = themes[actualTheme as 'dark' | 'light'];
        if (theme) {
          Object.entries(theme.background).forEach(([key, value]) => {
            document.documentElement.style.setProperty(`--bg-${key}`, value);
          });

          Object.entries(theme.text).forEach(([key, value]) => {
            document.documentElement.style.setProperty(`--text-${key}`, value);
          });

          Object.entries(theme.border).forEach(([key, value]) => {
            document.documentElement.style.setProperty(`--border-${key}`, value);
          });
        }
      },

      setAccentColor: (color) => {
        set({ accentColor: color });

        // Обновляем CSS переменные для акцентного цвета
        const accent = accentColors[color];
        if (accent) {
          document.documentElement.style.setProperty('--color-accent', accent.primary);
          document.documentElement.style.setProperty('--color-accent-secondary', accent.secondary);
          document.documentElement.style.setProperty('--color-accent-text', accent.text);
          document.documentElement.style.setProperty('--color-accent-glow', accent.glow);
        }
      },

      setCustomBackground: (color) => {
        set({ customBackground: color });
        document.documentElement.style.setProperty('--bg-custom', color);
      },

      toggleReducedMotion: () => {
        set((state) => {
          const newValue = !state.reducedMotion;
          document.documentElement.style.setProperty('--reduced-motion', newValue ? '1' : '0');
          return { reducedMotion: newValue };
        });
      },

      toggleHighContrast: () => {
        set((state) => {
          const newValue = !state.highContrast;
          document.documentElement.style.setProperty('--high-contrast', newValue ? '1' : '0');
          return { highContrast: newValue };
        });
      },

      resetTheme: () => {
        set({
          mode: 'dark',
          accentColor: 'white',
          useSystemFonts: false,
          reducedMotion: false,
          highContrast: false,
          customBackground: undefined
        });

        // Сбрасываем к теме по умолчанию
        document.documentElement.setAttribute('data-theme', 'dark');

        const theme = themes.dark;
        Object.entries(theme.background).forEach(([key, value]) => {
          document.documentElement.style.setProperty(`--bg-${key}`, value);
        });

        Object.entries(theme.text).forEach(([key, value]) => {
          document.documentElement.style.setProperty(`--text-${key}`, value);
        });

        Object.entries(accentColors.white).forEach(([key, value]) => {
          if (key.startsWith('primary')) {
            document.documentElement.style.setProperty(`--color-${key}`, value);
          }
        });
      }
    }),
    {
      name: 'aura-theme-storage'
    }
  )
);

// Инициализация темы при загрузке
export const initializeTheme = () => {
  const theme = useThemeStore.getState();

  // Применяем сохранённую тему
  document.documentElement.setAttribute('data-theme', theme.mode);

  // Применяем акцентный цвет
  const accent = accentColors[theme.accentColor];
  if (accent) {
    document.documentElement.style.setProperty('--color-accent', accent.primary);
    document.documentElement.style.setProperty('--color-accent-secondary', accent.secondary);
    document.documentElement.style.setProperty('--color-accent-text', accent.text);
    document.documentElement.style.setProperty('--color-accent-glow', accent.glow);
  }

  // Проверяем системные настройки
  if (theme.mode === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const actualTheme = prefersDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', actualTheme);
  }

  // Проверяем предпочтение reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    document.documentElement.style.setProperty('--reduced-motion', '1');
  }
};

// Хук для применения стилей на основе темы
export const useThemeStyles = () => {
  const { mode, accentColor, reducedMotion } = useThemeStore();

  const theme = mode === 'auto'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : mode;

  const colors = themes[theme as keyof typeof themes];
  const accent = accentColors[accentColor];

  return {
    theme: theme as 'light' | 'dark',
    colors,
    accent,
    reducedMotion
  };
};

export default useThemeStore;
