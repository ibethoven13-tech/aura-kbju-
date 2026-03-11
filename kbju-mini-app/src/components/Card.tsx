import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'gradient' | 'glass';
  padding?: 'small' | 'medium' | 'large';
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'medium',
  style,
  className,
  onClick
}) => {
  const baseStyle: React.CSSProperties = {
    borderRadius: '20px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
    transition: 'all 0.2s',
    cursor: onClick ? 'pointer' : 'default',
    ...style
  };

  const paddingStyles = {
    small: '12px 16px',
    medium: '16px 20px',
    large: '20px 24px'
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    default: {
      background: '#fff',
      padding: paddingStyles[padding]
    },
    gradient: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#fff',
      padding: paddingStyles[padding],
      boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)'
    },
    glass: {
      background: 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      padding: paddingStyles[padding]
    }
  };

  return (
    <div
      style={{ ...baseStyle, ...variantStyles[variant] }}
      className={className}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 8px 32px rgba(102, 126, 234, 0.15)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = variant === 'gradient'
          ? '0 8px 32px rgba(102, 126, 234, 0.3)'
          : '0 4px 20px rgba(0, 0, 0, 0.05)';
      }}
    >
      {children}
    </div>
  );
};
