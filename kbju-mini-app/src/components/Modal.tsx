import React from 'react';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'small' | 'medium' | 'large';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'medium'
}) => {
  if (!isOpen) return null;

  const sizeStyles = {
    small: { maxWidth: '320px' },
    medium: { maxWidth: '400px' },
    large: { maxWidth: '500px' }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '20px',
        padding: '24px',
        width: '100%',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        ...sizeStyles[size]
      }}>
        {title && (
          <h2 style={{
            margin: '0 0 16px 0',
            fontSize: '20px',
            fontWeight: '700',
            color: '#1a1a2e'
          }}>
            {title}
          </h2>
        )}

        <div style={{ marginBottom: '20px' }}>
          {children}
        </div>

        {footer || (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button
              variant="secondary"
              onClick={onClose}
              style={{ flex: 1 }}
            >
              Закрыть
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
