import React from 'react';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface WelcomeProps {
  lang?: Language;
  onStart?: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ lang = 'ru', onStart }) => {
  const { t } = useTranslations(lang);

  const handleStart = () => {
    if (onStart) {
      onStart();
    } else {
      // Dispatch event to navigate to onboarding
      const event = new CustomEvent('navigateToOnboarding');
      window.dispatchEvent(event);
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
      {/* Logo/Icon */}
      <div style={{
        width: '120px',
        height: '120px',
        background: 'linear-gradient(135deg, #ffffff 0%, #e0e0e0 100%)',
        borderRadius: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '32px',
        boxShadow: '0 8px 32px rgba(255, 255, 255, 0.15)',
      }}>
        <span style={{ fontSize: '56px' }}>🔥</span>
      </div>

      {/* Title */}
      <h1 style={{
        fontSize: '36px',
        fontWeight: '800',
        lineHeight: '1.2',
        letterSpacing: '-0.03em',
        marginBottom: '16px',
        color: '#ffffff',
        textAlign: 'center',
      }}>
        {t('welcomeTitle')}
      </h1>

      {/* Tagline */}
      <p style={{
        fontSize: '18px',
        fontWeight: '500',
        lineHeight: '1.4',
        letterSpacing: '-0.01em',
        color: '#808080',
        marginBottom: '24px',
        textAlign: 'center',
      }}>
        {t('welcomeTagline')}
      </p>

      {/* Description */}
      <p style={{
        fontSize: '15px',
        fontWeight: '400',
        lineHeight: '1.5',
        letterSpacing: '-0.01em',
        color: '#606060',
        marginBottom: '48px',
        textAlign: 'center',
        maxWidth: '280px',
      }}>
        {t('welcomeDescription')}
      </p>

      {/* Trial Badge */}
      <div style={{
        padding: '12px 24px',
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '16px',
        marginBottom: '40px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <span style={{ fontSize: '18px' }}>✨</span>
        <span style={{
          fontSize: '15px',
          fontWeight: '600',
          letterSpacing: '-0.01em',
          color: '#ffffff',
        }}>
          {t('welcomeTrialBadge')}
        </span>
      </div>

      {/* Features List */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        marginBottom: '48px',
        width: '100%',
        maxWidth: '320px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          padding: '16px',
          background: '#0a0a0a',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
        }}>
          <span style={{ fontSize: '24px' }}>📷</span>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              marginBottom: '2px'
            }}>
              AI распознавание
            </p>
            <p style={{
              fontSize: '13px',
              fontWeight: '400',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#606060'
            }}>
              Фото еды → калории
            </p>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          padding: '16px',
          background: '#0a0a0a',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
        }}>
          <span style={{ fontSize: '24px' }}>📊</span>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              marginBottom: '2px'
            }}>
              Трекинг КБЖУ
            </p>
            <p style={{
              fontSize: '13px',
              fontWeight: '400',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#606060'
            }}>
              Контроль питания
            </p>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          padding: '16px',
          background: '#0a0a0a',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
        }}>
          <span style={{ fontSize: '24px' }}>🎯</span>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              marginBottom: '2px'
            }}>
              Умные цели
            </p>
            <p style={{
              fontSize: '13px',
              fontWeight: '400',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#606060'
            }}>
              Персональный план
            </p>
          </div>
        </div>
      </div>

      {/* Start Button */}
      <button
        onClick={handleStart}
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
        {t('welcomeStartButton')}
      </button>

      {/* Footer */}
      <p style={{
        marginTop: '32px',
        fontSize: '13px',
        fontWeight: '400',
        lineHeight: '1.4',
        letterSpacing: '-0.01em',
        color: '#404040',
        textAlign: 'center',
      }}>
        Продолжая, вы принимаете условия использования
      </p>
    </div>
  );
};
