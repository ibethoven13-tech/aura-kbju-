import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  fullWidth = false,
  style,
  className
}) => {
  const baseStyle: React.CSSProperties = {
    padding: size === 'small' ? '12px 20px' : size === 'large' ? '20px 28px' : '16px 24px',
    borderRadius: '16px',
    fontWeight: '700',
    fontSize: size === 'small' ? '14px' : size === 'large' ? '18px' : '16px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none',
    transition: 'all 0.2s',
    fontFamily: "'Outfit', sans-serif",
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : 'auto',
    ...style
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#fff',
      boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
    },
    secondary: {
      background: '#fff',
      color: '#667eea',
      border: '2px solid #e5e7eb'
    },
    success: {
      background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      color: '#fff',
      boxShadow: '0 8px 24px rgba(17, 153, 142, 0.3)'
    },
    danger: {
      background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
      color: '#fff',
      boxShadow: '0 8px 24px rgba(220, 38, 38, 0.3)'
    },
    ghost: {
      background: 'transparent',
      color: '#667eea'
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...baseStyle, ...variantStyles[variant] }}
      className={className}
      onMouseEnter={(e) => {
        if (!disabled && variant === 'primary') {
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {children}
    </button>
  );
};
