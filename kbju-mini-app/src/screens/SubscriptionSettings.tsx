import React from 'react';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';
import { PRICING, formatPrice, calculateSavings } from '../types/subscription';

interface SubscriptionSettingsProps {
  lang?: Language;
  onClose?: () => void;
  onUpgrade?: () => void;
}

export const SubscriptionSettings: React.FC<SubscriptionSettingsProps> = ({ lang = 'ru', onClose, onUpgrade }) => {
  const { t } = useTranslations(lang);
  const { subscription, canUseCamera, getTrialDaysRemaining, isPremiumActive, getStatus, cancelSubscription } = useSubscriptionStore();

  const status = getStatus();
  const trialDays = getTrialDaysRemaining();
  const isPremium = isPremiumActive();
  const savings = calculateSavings();

  const handleCancel = () => {
    if (confirm(t('subscriptionSettingsConfirmCancel'))) {
      cancelSubscription();
      window.location.reload();
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'trial':
        return t('subscriptionStatusTrial');
      case 'active':
        return t('subscriptionStatusActive');
      case 'expired':
        return t('subscriptionStatusExpired');
      case 'cancelled':
        return t('subscriptionStatusCancelled');
      default:
        return '—';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'trial':
        return '#FFD700';
      case 'active':
        return '#4CAF50';
      case 'expired':
        return '#F44336';
      case 'cancelled':
        return '#FF9800';
      default:
        return '#808080';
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
    }}>
      {/* Header */}
      <div style={{ padding: '20px 20px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
            fontSize: '18px',
            fontWeight: '700',
            lineHeight: '1.2',
            letterSpacing: '-0.02em',
            color: '#ffffff'
          }}>
            {t('subscriptionSettingsTitle')}
          </h1>
          <div style={{ width: '24px' }} />
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '0 20px 20px' }}>
        {/* Current Status Card */}
        <div style={{
          background: 'linear-gradient(180deg, #0f0f0f 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: isPremium ? 'linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 215, 0, 0.1) 100%)' : 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
              border: isPremium ? '1px solid rgba(255, 215, 0, 0.3)' : '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span style={{ fontSize: '24px' }}>{isPremium ? '⭐' : '✨'}</span>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{
                fontSize: '14px',
                fontWeight: '500',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#808080',
                marginBottom: '4px'
              }}>
                {t('subscriptionStatus')}
              </p>
              <p style={{
                fontSize: '20px',
                fontWeight: '700',
                lineHeight: '1.2',
                letterSpacing: '-0.02em',
                color: getStatusColor(),
              }}>
                {getStatusText()}
              </p>
            </div>
          </div>

          {/* Trial Info */}
          {status === 'trial' && trialDays > 0 && (
            <div style={{
              padding: '16px',
              background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0.05) 100%)',
              border: '1px solid rgba(255, 215, 0, 0.2)',
              borderRadius: '14px',
              marginBottom: '16px',
            }}>
              <p style={{
                fontSize: '15px',
                fontWeight: '600',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#ffffff',
                marginBottom: '6px',
              }}>
                🎉 {t('trialBannerTitle')}
              </p>
              <p style={{
                fontSize: '14px',
                fontWeight: '400',
                lineHeight: '1.4',
                letterSpacing: '-0.01em',
                color: '#b0b0b0',
              }}>
                {t('trialBannerDays')} {trialDays} {trialDays === 1 ? t('trialBannerDay') : t('trialBannerDaysMultiple')}
              </p>
            </div>
          )}

          {/* Active Subscription Info */}
          {status === 'active' && subscription && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  color: '#808080',
                }}>
                  {t('subscriptionSettingsCurrent')}
                </span>
                <span style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  color: '#ffffff',
                }}>
                  {subscription.plan === 'monthly' ? t('subscriptionPlanMonthly') : t('subscriptionPlanYearly')}
                </span>
              </div>

              {subscription.subscriptionEndsAt && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    lineHeight: '1.3',
                    letterSpacing: '-0.01em',
                    color: '#808080',
                  }}>
                    {t('subscriptionSettingsNextBilling')}
                  </span>
                  <span style={{
                    fontSize: '15px',
                    fontWeight: '600',
                    lineHeight: '1.3',
                    letterSpacing: '-0.01em',
                    color: '#ffffff',
                  }}>
                    {subscription.subscriptionEndsAt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Action Button */}
          {!isPremium && (
            <button
              onClick={onUpgrade}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '14px',
                background: '#ffffff',
                color: '#000000',
                fontWeight: '700',
                fontSize: '15px',
                letterSpacing: '-0.01em',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {t('subscriptionUpgrade')}
            </button>
          )}

          {isPremium && status === 'active' && (
            <button
              onClick={handleCancel}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '14px',
                background: 'transparent',
                color: '#F44336',
                fontWeight: '600',
                fontSize: '15px',
                letterSpacing: '-0.01em',
                border: '1px solid #F44336',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(244, 67, 54, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              {t('subscriptionSettingsCancel')}
            </button>
          )}
        </div>

        {/* Pricing Info */}
        {!isPremium && (
          <div style={{
            background: 'linear-gradient(180deg, #0f0f0f 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '20px',
            padding: '24px',
            marginBottom: '16px',
          }}>
            <p style={{
              fontSize: '16px',
              fontWeight: '700',
              lineHeight: '1.3',
              letterSpacing: '-0.02em',
              color: '#ffffff',
              marginBottom: '20px',
            }}>
              💎 {t('paymentTitle')}
            </p>

            {/* Monthly Plan */}
            <div style={{
              padding: '16px',
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              borderRadius: '14px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <p style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  color: '#ffffff',
                  marginBottom: '4px'
                }}>
                  {t('paymentPlanMonthly')}
                </p>
                <p style={{
                  fontSize: '13px',
                  fontWeight: '400',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  color: '#606060'
                }}>
                  {t('paymentDescription')}
                </p>
              </div>
              <p style={{
                fontSize: '18px',
                fontWeight: '700',
                lineHeight: '1',
                letterSpacing: '-0.02em',
                color: '#ffffff'
              }}>
                {formatPrice(PRICING.monthly)}
              </p>
            </div>

            {/* Yearly Plan */}
            <div style={{
              padding: '16px',
              background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0.05) 100%)',
              border: '1px solid rgba(255, 215, 0, 0.2)',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <p style={{
                    fontSize: '15px',
                    fontWeight: '600',
                    lineHeight: '1.3',
                    letterSpacing: '-0.01em',
                    color: '#ffffff'
                  }}>
                    {t('paymentPlanYearly')}
                  </p>
                  <span style={{
                    padding: '4px 8px',
                    background: 'rgba(255, 215, 0, 0.2)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: '700',
                    letterSpacing: '0.02em',
                    color: '#FFD700',
                  }}>
                    -{savings}%
                  </span>
                </div>
                <p style={{
                  fontSize: '13px',
                  fontWeight: '400',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  color: '#606060'
                }}>
                  {formatPrice(PRICING.yearly)} {t('paymentPerMonth')}
                </p>
              </div>
              <p style={{
                fontSize: '18px',
                fontWeight: '700',
                lineHeight: '1',
                letterSpacing: '-0.02em',
                color: '#FFD700'
              }}>
                {formatPrice(PRICING.yearly)}
              </p>
            </div>
          </div>
        )}

        {/* Features List */}
        <div style={{
          background: 'linear-gradient(180deg, #0f0f0f 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '20px',
          padding: '24px',
        }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            color: '#b0b0b0',
            marginBottom: '16px'
          }}>
            Premium функции:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '18px' }}>📷</span>
              <span style={{
                fontSize: '14px',
                fontWeight: '500',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#ffffff'
              }}>
                AI распознавание еды
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '18px' }}>📊</span>
              <span style={{
                fontSize: '14px',
                fontWeight: '500',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                color: '#ffffff'
              }}>
                Расширенная статистика
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '18px' }}>🎯</span>
              <span style={{
                fontSize: '14px',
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
      </div>
    </div>
  );
};
