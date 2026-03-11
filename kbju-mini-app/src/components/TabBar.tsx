import React from 'react';

export type TabType = 'home' | 'stats' | 'profile' | 'settings';

interface TabBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

interface Tab {
  id: TabType;
  icon: string;
  label: string;
}

const tabs: Tab[] = [
  { id: 'home', icon: '🏠', label: 'Главная' },
  { id: 'stats', icon: '📊', label: 'Статистика' },
  { id: 'profile', icon: '👤', label: 'Профиль' },
  { id: 'settings', icon: '⚙️', label: 'Настройки' },
];

export const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: '#000000',
      borderTop: '1px solid #1f1f1f',
      paddingBottom: 'env(safe-area-inset-bottom, 8px)',
      paddingTop: '8px',
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '0 16px' }}>
        <div style={{
          display: 'flex',
          background: '#0a0a0a',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 -1px 3px rgba(0, 0, 0, 0.3)',
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                padding: '10px 16px',
                minWidth: '64px',
                borderRadius: '12px',
                transition: 'all 0.2s ease',
                background: activeTab === tab.id ? '#ffffff' : 'transparent',
                color: activeTab === tab.id ? '#000000' : '#606060',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: '20px' }}>{tab.icon}</span>
              <span style={{
                fontSize: '10px',
                fontWeight: activeTab === tab.id ? '600' : '500',
                letterSpacing: '0.02em',
                textTransform: 'uppercase',
              }}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
