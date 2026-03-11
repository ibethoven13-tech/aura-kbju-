import React from 'react';

interface StatusBarProps {
  theme?: 'light' | 'dark';
}

export const StatusBar: React.FC<StatusBarProps> = ({ theme = 'light' }) => {
  const [time, setTime] = React.useState('');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`h-[62px] flex items-center justify-between px-5 ${
      theme === 'dark' ? 'bg-black/50 text-white' : 'bg-white text-black'
    }`}>
      <span className="text-[15px] font-semibold">{time}</span>
      <div className="flex items-center gap-1">
        <span className="text-sm">📶</span>
        <span className="text-sm">🔋</span>
      </div>
    </div>
  );
};
