import React from 'react';

interface ProgressBarProps {
  current: number;
  target: number;
  color?: 'green' | 'blue' | 'yellow' | 'red';
  height?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
}

const colorClasses = {
  green: {
    bg: 'bg-green-100',
    fill: 'bg-green-500',
    text: 'text-green-600',
  },
  blue: {
    bg: 'bg-blue-100',
    fill: 'bg-blue-500',
    text: 'text-blue-600',
  },
  yellow: {
    bg: 'bg-yellow-100',
    fill: 'bg-yellow-500',
    text: 'text-yellow-600',
  },
  red: {
    bg: 'bg-red-100',
    fill: 'bg-red-500',
    text: 'text-red-600',
  },
};

const heightClasses = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  current,
  target,
  color = 'green',
  height = 'md',
  showPercentage = false,
}) => {
  const percentage = Math.min((current / target) * 100, 100);
  const colors = colorClasses[color];

  return (
    <div className="w-full">
      <div className={`w-full ${colors.bg} rounded-full overflow-hidden ${heightClasses[height]}`}>
        <div
          className={`h-full ${colors.fill} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showPercentage && (
        <div className={`text-sm font-semibold ${colors.text} mt-1`}>
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
};
