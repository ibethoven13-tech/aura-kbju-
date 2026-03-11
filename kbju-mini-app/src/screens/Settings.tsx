import React, { useState, useEffect } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';
import { useThemeStore } from '../hooks/useThemeStore';
import { ThemePicker } from '../components/ThemePicker';

interface SettingsProps {
  lang?: 'ru' | 'en';
  onClose?: () => void;
}

type UnitsType = 'metric' | 'imperial';
type NotificationsType = 'all' | 'important' | 'none';

interface SettingsItem {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  onClick?: () => void;
}

interface SettingsSection {
  title: string;
  icon: string;
  items: SettingsItem[];
  currentValue?: string;
  onChange?: (value: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ lang: initialLang = 'ru', onClose }) => {
  const { user, reset: resetUserData, meals } = useUserStore();
  const { reset: resetSubscription } = useSubscriptionStore();
  const { mode: themeMode, setTheme, accentColor, setAccentColor } = useThemeStore();

  const [language, setLanguage] = useState<'ru' | 'en'>(initialLang);
  const [units, setUnits] = useState<UnitsType>('metric');
  const [notifications, setNotifications] = useState<NotificationsType>('all');
  const [showThemePicker, setShowThemePicker] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem('aura_language') as 'ru' | 'en';
    if (savedLanguage) setLanguage(savedLanguage);

    const savedUnits = localStorage.getItem('aura_units') as UnitsType;
    if (savedUnits) setUnits(savedUnits);

    const savedNotifications = localStorage.getItem('aura_notifications') as NotificationsType;
    if (savedNotifications) setNotifications(savedNotifications);
  }, []);

  // Save settings to localStorage
  const saveSetting = (key: string, value: string) => {
    localStorage.setItem(key, value);
  };

  // Export data to JSON
  const exportData = () => {
    const data = {
      user,
      meals,
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aura_data_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Reset all data
  const handleResetAll = () => {
    if (confirm('Вы уверены, что хотите сбросить все данные? Это действие нельзя отменить.')) {
      localStorage.clear();
      resetUserData();
      resetSubscription();
      window.location.reload();
    }
  };

  // Reset user data only
  const handleResetUser = () => {
    if (confirm('Сбросить данные пользователя и приёмы пищи?')) {
      localStorage.removeItem('aura_user');
      localStorage.removeItem('aura_meals');
      localStorage.removeItem('aura_weight_history');
      localStorage.removeItem('aura_favorites');
      resetUserData();
      window.location.reload();
    }
  };

  const settingsSections = [
    {
      title: 'Язык',
      icon: '🌐',
      items: [
        { id: 'ru', label: 'Русский', value: 'ru' },
        { id: 'en', label: 'English', value: 'en' },
      ],
      currentValue: language,
      onChange: (value: string) => {
        setLanguage(value as 'ru' | 'en');
        saveSetting('aura_language', value);
      }
    },
    {
      title: 'Тема оформления',
      icon: '🎨',
      items: [
        {
          id: 'theme-picker',
          label: 'Открыть выбор темы',
          value: 'picker',
          onClick: () => setShowThemePicker(true)
        } as SettingsItem,
        {
          id: 'theme-current',
          label: `Текущая: ${themeMode === 'auto' ? 'Авто' : themeMode === 'dark' ? 'Тёмная' : 'Светлая'}`,
          value: themeMode,
          disabled: true
        } as SettingsItem
      ]
    },
    {
      title: 'Единицы измерения',
      icon: '📏',
      items: [
        { id: 'metric', label: 'Метрическая (кг, мл)', value: 'metric' },
        { id: 'imperial', label: 'Имперская (фунты, oz)', value: 'imperial' },
      ],
      currentValue: units,
      onChange: (value: string) => {
        setUnits(value as UnitsType);
        saveSetting('aura_units', value);
      }
    },
    {
      title: 'Уведомления',
      icon: '🔔',
      items: [
        { id: 'all', label: 'Все', value: 'all' },
        { id: 'important', label: 'Важные', value: 'important' },
        { id: 'none', label: 'Отключить', value: 'none' },
      ],
      currentValue: notifications,
      onChange: (value: string) => {
        setNotifications(value as NotificationsType);
        saveSetting('aura_notifications', value);
      }
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000000',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      paddingBottom: '120px',
    }}>
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid #1f1f1f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
          <h1 style={{
            fontSize: '20px',
            fontWeight: '700',
            lineHeight: '1.2',
            margin: 0,
          }}>
            Настройки
          </h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Settings Sections */}
        {settingsSections.map((section) => (
          <div
            key={section.title}
            style={{
              marginBottom: '24px',
            }}
          >
            <p style={{
              fontSize: '13px',
              fontWeight: '600',
              lineHeight: '1.3',
              letterSpacing: '0.05em',
              color: '#606060',
              marginBottom: '12px',
              textTransform: 'uppercase',
            }}>
              {section.icon} {section.title}
            </p>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}>
              {section.items.filter(item => item).map((item) => (
                <button
                  key={item.id}
                  onClick={() => (item as any).onClick ? (item as any).onClick() : section.onChange?.(item.value)}
                  style={{
                    width: '100%',
                    padding: '16px',
                    background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    border: section.currentValue === item.value
                      ? '1px solid #262626'
                      : '1px solid #1f1f1f',
                    borderRadius: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                  onMouseEnter={(e) => {
                    if (section.currentValue !== item.value) {
                      e.currentTarget.style.borderColor = '#262626';
                      e.currentTarget.style.background = '#161616';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (section.currentValue !== item.value) {
                      e.currentTarget.style.borderColor = '#1f1f1f';
                      e.currentTarget.style.background = 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)';
                    }
                  }}
                >
                  <span style={{
                    fontSize: '15px',
                    fontWeight: '500',
                    lineHeight: '1.3',
                    letterSpacing: '-0.01em',
                    color: '#ffffff',
                  }}>
                    {item.label}
                  </span>
                  {section.currentValue === item.value && (
                    <span style={{
                      fontSize: '18px',
                      color: '#4CAF50',
                    }}>
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Data Management */}
        <div style={{
          marginBottom: '24px',
        }}>
          <p style={{
            fontSize: '13px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '0.05em',
            color: '#606060',
            marginBottom: '12px',
            textTransform: 'uppercase',
          }}>
            💾 Данные
          </p>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}>
            {/* Export Data */}
            <button
              onClick={exportData}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#262626';
                e.currentTarget.style.background = '#161616';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1f1f1f';
                e.currentTarget.style.background = 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)';
              }}
            >
              <span style={{ fontSize: '18px' }}>📤</span>
              <span style={{
                flex: 1,
                fontSize: '15px',
                fontWeight: '500',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#ffffff',
                textAlign: 'left',
              }}>
                Экспорт данных
              </span>
              <span style={{ fontSize: '18px', color: '#404040' }}>→</span>
            </button>

            {/* Statistics */}
            <div style={{
              padding: '16px',
              background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
              border: '1px solid #1f1f1f',
              borderRadius: '14px',
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}>
                <span style={{
                  fontSize: '13px',
                  fontWeight: '500',
                  color: '#b0b0b0',
                }}>
                  Статистика
                </span>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
              }}>
                <div style={{
                  padding: '10px',
                  background: '#0a0a0a',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}>
                  <p style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#ffffff',
                    marginBottom: '2px',
                  }}>
                    {meals.length}
                  </p>
                  <p style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    color: '#606060',
                    textTransform: 'uppercase',
                  }}>
                    Записей
                  </p>
                </div>
                <div style={{
                  padding: '10px',
                  background: '#0a0a0a',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}>
                  <p style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#4CAF50',
                    marginBottom: '2px',
                  }}>
                    {user?.name}
                  </p>
                  <p style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    color: '#606060',
                    textTransform: 'uppercase',
                  }}>
                    Пользователь
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div>
          <p style={{
            fontSize: '13px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '0.05em',
            color: '#606060',
            marginBottom: '12px',
            textTransform: 'uppercase',
          }}>
            ⚠️ Сброс данных
          </p>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}>
            {/* Reset User Data */}
            <button
              onClick={handleResetUser}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(145deg, #1a0a0a 0%, #0f0f0f 100%)',
                border: '1px solid #262626',
                borderRadius: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3d2626';
                e.currentTarget.style.background = '#1f0f0f';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#262626';
                e.currentTarget.style.background = 'linear-gradient(145deg, #1a0a0a 0%, #0f0f0f 100%)';
              }}
            >
              <span style={{ fontSize: '18px' }}>🔄</span>
              <span style={{
                flex: 1,
                fontSize: '15px',
                fontWeight: '500',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#FFA726',
                textAlign: 'left',
              }}>
                Сбросить данные пользователя
              </span>
              <span style={{ fontSize: '18px', color: '#404040' }}>→</span>
            </button>

            {/* Reset All Data */}
            <button
              onClick={handleResetAll}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(145deg, #1a0a0a 0%, #0f0f0f 100%)',
                border: '1px solid #262626',
                borderRadius: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3d2626';
                e.currentTarget.style.background = '#1f0f0f';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#262626';
                e.currentTarget.style.background = 'linear-gradient(145deg, #1a0a0a 0%, #0f0f0f 100%)';
              }}
            >
              <span style={{ fontSize: '18px' }}>🗑️</span>
              <span style={{
                flex: 1,
                fontSize: '15px',
                fontWeight: '500',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#FF6B6B',
                textAlign: 'left',
              }}>
                Сбросить все данные
              </span>
              <span style={{ fontSize: '18px', color: '#404040' }}>→</span>
            </button>
          </div>
        </div>

        {/* App Info */}
        <div style={{ marginTop: '32px', textAlign: 'center' }}>
          <p style={{
            fontSize: '11px',
            fontWeight: '500',
            lineHeight: '1.4',
            letterSpacing: '-0.01em',
            color: '#404040',
          }}>
            AURA KBJU v1.0 • Made with ❤️
          </p>
          <p style={{
            fontSize: '10px',
            fontWeight: '400',
            lineHeight: '1.4',
            color: '#303030',
            marginTop: '4px',
          }}>
            {meals.length} записей • {user?.name || 'Гость'}
          </p>
        </div>
      </div>

      {/* Theme Picker Modal */}
      {showThemePicker && (
        <div
          onClick={() => setShowThemePicker(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'flex-end',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxHeight: '80vh',
              background: 'var(--color-bg-elevated)',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              padding: '24px',
              border: '1px solid var(--color-border)',
              overflowY: 'auto',
              animation: 'slideUp 0.3s ease-out'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px'
            }}>
              <h2 style={{
                margin: 0,
                fontSize: '20px',
                fontWeight: '700',
                color: 'var(--color-text-primary)'
              }}>
                Тема оформления
              </h2>
              <button
                onClick={() => setShowThemePicker(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: '0',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>

            <ThemePicker lang={language} />
          </div>
        </div>
      )}
    </div>
  );
};
