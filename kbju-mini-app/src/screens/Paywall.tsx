import React from 'react';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface PaywallProps {
  lang?: Language;
  onUpgrade?: () => void;
  onLater?: () => void;
}

export const Paywall: React.FC<PaywallProps> = ({ lang = 'ru', onUpgrade, onLater }) => {
  const { t } = useTranslations(lang);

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
      padding: '32px 24px',
    }}>
      {/* Close Button */}
      <button
        onClick={onLater}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'none',
          border: 'none',
          color: '#808080',
          fontSize: '28px',
          cursor: 'pointer',
          padding: '0',
          zIndex: 10,
        }}
      >
        ←
      </button>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px', marginTop: '20px' }}>
        <div style={{
          width: '80px',
          height: '80px',
          background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 215, 0, 0.1) 100%)',
          border: '2px solid rgba(255, 215, 0, 0.3)',
          borderRadius: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px',
        }}>
          <span style={{ fontSize: '40px' }}>⭐</span>
        </div>

        <h1 style={{
          fontSize: '32px',
          fontWeight: '800',
          lineHeight: '1.2',
          letterSpacing: '-0.03em',
          marginBottom: '12px',
          color: '#ffffff',
        }}>
          {t('paywallTitle')}
        </h1>

        <p style={{
          fontSize: '16px',
          fontWeight: '500',
          lineHeight: '1.4',
          letterSpacing: '-0.01em',
          color: '#808080',
          maxWidth: '280px',
          margin: '0 auto',
        }}>
          {t('paywallDescription')}
        </p>
      </div>

      {/* Features */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        marginBottom: '40px',
        flex: 1,
      }}>
        {/* AI Recognition */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '16px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: '24px' }}>📷</span>
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{
              fontSize: '17px',
              fontWeight: '700',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              marginBottom: '6px',
            }}>
              {t('paywallFeatureCamera')}
            </h3>
            <p style={{
              fontSize: '14px',
              fontWeight: '400',
              lineHeight: '1.4',
              letterSpacing: '-0.01em',
              color: '#808080',
            }}>
              {t('paywallFeatureCameraDesc')}
            </p>
          </div>
        </div>

        {/* Advanced Stats */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '16px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: '24px' }}>📊</span>
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{
              fontSize: '17px',
              fontWeight: '700',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              marginBottom: '6px',
            }}>
              {t('paywallFeatureStats')}
            </h3>
            <p style={{
              fontSize: '14px',
              fontWeight: '400',
              lineHeight: '1.4',
              letterSpacing: '-0.01em',
              color: '#808080',
            }}>
              {t('paywallFeatureStatsDesc')}
            </p>
          </div>
        </div>

        {/* Smart Goals */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '16px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: '24px' }}>🎯</span>
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{
              fontSize: '17px',
              fontWeight: '700',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              marginBottom: '6px',
            }}>
              {t('paywallFeatureGoals')}
            </h3>
            <p style={{
              fontSize: '14px',
              fontWeight: '400',
              lineHeight: '1.4',
              letterSpacing: '-0.01em',
              color: '#808080',
            }}>
              {t('paywallFeatureGoalsDesc')}
            </p>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button
          onClick={onUpgrade}
          style={{
            width: '100%',
            padding: '18px',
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
          {t('paywallUpgradeButton')}
        </button>

        <button
          onClick={onLater}
          style={{
            width: '100%',
            padding: '16px',
            borderRadius: '16px',
            background: 'transparent',
            color: '#808080',
            fontWeight: '600',
            fontSize: '15px',
            letterSpacing: '-0.01em',
            border: '1px solid #262626',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#404040';
            e.currentTarget.style.color = '#b0b0b0';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#262626';
            e.currentTarget.style.color = '#808080';
          }}
        >
          {t('paywallLaterButton')}
        </button>
      </div>

      {/* Footer */}
      <p style={{
        marginTop: '24px',
        fontSize: '12px',
        fontWeight: '400',
        lineHeight: '1.4',
        letterSpacing: '-0.01em',
        color: '#404040',
        textAlign: 'center',
      }}>
        Ручной ввод питания всегда бесплатный
      </p>
    </div>
  );
};
