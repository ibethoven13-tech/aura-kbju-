import React, { useEffect, useState } from 'react';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface PaymentSuccessProps {
  lang?: Language;
  onClose?: () => void;
}

export const PaymentSuccess: React.FC<PaymentSuccessProps> = ({ lang = 'ru', onClose }) => {
  const { t } = useTranslations(lang);
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    // Auto-redirect after 3 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (onClose) {
            onClose();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onClose]);

  const handleContinue = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000000',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 24px',
    }}>
      {/* Success Animation */}
      <div style={{
        width: '120px',
        height: '120px',
        background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.2) 0%, rgba(76, 175, 80, 0.1) 100%)',
        border: '3px solid rgba(76, 175, 80, 0.4)',
        borderRadius: '50%',
        display: 'flex',
      alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '32px',
        animation: 'scaleIn 0.5s ease-out',
      }}>
        <span style={{ fontSize: '56px' }}>🎉</span>
      </div>

      {/* Title */}
      <h1 style={{
        fontSize: '32px',
        fontWeight: '800',
        lineHeight: '1.2',
        letterSpacing: '-0.03em',
        marginBottom: '16px',
        color: '#ffffff',
        textAlign: 'center',
      }}>
        {t('paymentSuccessTitle')}
      </h1>

      {/* Description */}
      <p style={{
        fontSize: '16px',
        fontWeight: '500',
        lineHeight: '1.5',
        letterSpacing: '-0.01em',
        color: '#808080',
        textAlign: 'center',
        marginBottom: '48px',
        maxWidth: '280px',
      }}>
        {t('paymentSuccessDescription')}
      </p>

      {/* Features Unlocked */}
      <div style={{
        width: '100%',
        maxWidth: '320px',
        padding: '24px',
        background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0.05) 100%)',
        border: '1px solid rgba(255, 215, 0, 0.2)',
        borderRadius: '20px',
        marginBottom: '40px',
      }}>
        <p style={{
          fontSize: '14px',
          fontWeight: '600',
          lineHeight: '1.3',
          letterSpacing: '-0.01em',
          color: '#FFD700',
          marginBottom: '16px',
          textAlign: 'center',
          textTransform: 'uppercase',
        }}>
          ✨ Разблокировано
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'rgba(76, 175, 80, 0.2)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span style={{ fontSize: '16px' }}>✓</span>
            </div>
            <span style={{
              fontSize: '15px',
              fontWeight: '500',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff'
            }}>
              AI распознавание еды
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'rgba(76, 175, 80, 0.2)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span style={{ fontSize: '16px' }}>✓</span>
            </div>
            <span style={{
              fontSize: '15px',
              fontWeight: '500',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff'
            }}>
              Расширенная статистика
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'rgba(76, 175, 80, 0.2)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span style={{ fontSize: '16px' }}>✓</span>
            </div>
            <span style={{
              fontSize: '15px',
              fontWeight: '500',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff'
            }}>
              Умные цели
            </span>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        style={{
          width: '100%',
          maxWidth: '320px',
          padding: '18px 32px',
          borderRadius: '16px',
          background: '#ffffff',
          color: '#000000',
          fontWeight: '700',
          fontSize: '16px',
          letterSpacing: '-0.01em',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 16px rgba(255, 255, 255, 0.2)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 255, 255, 0.25)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 255, 255, 0.2)';
        }}
      >
        {t('paymentSuccessButton')}
      </button>

      {/* Auto-redirect Info */}
      <p style={{
        marginTop: '20px',
        fontSize: '13px',
        fontWeight: '400',
        lineHeight: '1.4',
        letterSpacing: '-0.01em',
        color: '#606060',
        textAlign: 'center',
      }}>
        Автоматический переход через {countdown} {countdown === 1 ? 'секунду' : countdown > 1 && countdown < 5 ? 'секунды' : 'секунд'}
      </p>

      {/* Animation Keyframes */}
      <style>{`
        @keyframes scaleIn {
          from {
            transform: scale(0.8);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
