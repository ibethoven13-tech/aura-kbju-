import React, { useState, useEffect } from 'react';
import { useThemeStore, themes, accentColors, type ThemeMode, type AccentColor } from '../hooks/useThemeStore';

interface ThemePickerProps {
  lang?: 'ru' | 'en';
}

const translations = {
  ru: {
    title: 'Тема оформления',
    theme: 'Тема',
    accent: 'Акцентный цвет',
    modes: {
      light: 'Светлая',
      dark: 'Тёмная',
      auto: 'Авто'
    },
    accents: {
      white: 'Белый',
      blue: 'Синий',
      green: 'Зелёный',
      purple: 'Фиолетовый',
      orange: 'Оранжевый',
      pink: 'Розовый'
    },
    preview: 'Предпросмотр'
  },
  en: {
    title: 'Theme',
    theme: 'Theme',
    accent: 'Accent Color',
    modes: {
      light: 'Light',
      dark: 'Dark',
      auto: 'Auto'
    },
    accents: {
      white: 'White',
      blue: 'Blue',
      green: 'Green',
      purple: 'Purple',
      orange: 'Orange',
      pink: 'Pink'
    },
    preview: 'Preview'
  }
};

export const ThemePicker: React.FC<ThemePickerProps> = ({ lang = 'ru' }) => {
  const t = translations[lang];
  const { mode, accentColor, setTheme, setAccentColor } = useThemeStore();

  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');

    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const getEffectiveTheme = (): 'light' | 'dark' => {
    if (mode === 'auto') {
      return systemTheme;
    }
    return mode;
  };

  const effectiveTheme = getEffectiveTheme();
  const currentColors = themes[effectiveTheme];
  const currentAccent = accentColors[accentColor];

  return (
    <div style={{ padding: '20px' }}>
      <h3 style={{
        fontSize: '18px',
        fontWeight: '700',
        marginBottom: '20px',
        color: 'var(--color-text-primary)'
      }}>
        {t.title}
      </h3>

      {/* Theme Mode Selection */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '12px',
          color: 'var(--color-text-secondary)'
        }}>
          {t.theme}
        </p>

        <div style={{
          display: 'flex',
          gap: '8px',
          background: 'var(--color-bg-tertiary)',
          padding: '4px',
          borderRadius: '12px'
        }}>
          {(Object.keys(t.modes) as ThemeMode[]).map((themeMode) => (
            <button
              key={themeMode}
              onClick={() => setTheme(themeMode)}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: mode === themeMode
                  ? `var(--color-accent)`
                  : 'transparent',
                color: mode === themeMode
                  ? `var(--color-accent-text)`
                  : 'var(--color-text-secondary)',
              }}
            >
              {t.modes[themeMode]}
            </button>
          ))}
        </div>
      </div>

      {/* Accent Color Selection */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '12px',
          color: 'var(--color-text-secondary)'
        }}>
          {t.accent}
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px'
        }}>
          {(Object.keys(t.accents) as AccentColor[]).map((color) => {
            const accent = accentColors[color];
            return (
              <button
                key={color}
                onClick={() => setAccentColor(color)}
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: `2px solid ${accentColor === color ? accent.glow : 'var(--color-border)'}`,
                  background: accent.primary,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: accentColor === color
                    ? `0 0 20px ${accent.glow}`
                    : 'none',
                  transform: accentColor === color ? 'scale(1.05)' : 'scale(1)',
                }}
                onMouseEnter={(e) => {
                  if (accentColor !== color) {
                    e.currentTarget.style.transform = 'scale(1.02)';
                    e.currentTarget.style.borderColor = accent.glow;
                  }
                }}
                onMouseLeave={(e) => {
                  if (accentColor !== color) {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: accent.secondary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px'
                }}>
                  {color === 'white' && '⚪'}
                  {color === 'blue' && '🔵'}
                  {color === 'green' && '🟢'}
                  {color === 'purple' && '🟣'}
                  {color === 'orange' && '🟠'}
                  {color === 'pink' && '💖'}
                </div>
                <span style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: accent.text
                }}>
                  {t.accents[color]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Card */}
      <div>
        <p style={{
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '12px',
          color: 'var(--color-text-secondary)'
        }}>
          {t.preview}
        </p>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: `var(--color-bg-${effectiveTheme === 'dark' ? 'elevated' : 'card'})`,
          border: '1px solid var(--color-border)',
          boxShadow: effectiveTheme === 'dark'
            ? '0 4px 12px rgba(0, 0, 0, 0.3)'
            : '0 4px 12px rgba(0, 0, 0, 0.1)',
        }}>
          <h4 style={{
            margin: '0 0 12px',
            fontSize: '16px',
            fontWeight: '700',
            color: 'var(--color-text-primary)'
          }}>
            Пример карточки
          </h4>

          <button style={{
            width: '100%',
            padding: '12px',
            borderRadius: '10px',
            background: 'var(--color-accent)',
            color: 'var(--color-accent-text)',
            fontSize: '14px',
            fontWeight: '600',
            border: 'none',
            cursor: 'pointer',
          }}>
            Кнопка с акцентом
          </button>

          <div style={{
            marginTop: '12px',
            display: 'flex',
            gap: '8px'
          }}>
            <div style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              background: currentAccent.secondary + '20',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '20px' }}>🎯</span>
            </div>
            <div style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              background: currentAccent.secondary + '20',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '20px' }}>⚡</span>
            </div>
            <div style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              background: currentAccent.secondary + '20',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '20px' }}>🔥</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
