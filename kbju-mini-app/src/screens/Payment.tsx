import React, { useState, useEffect } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';
import { PRICING, formatPrice, calculateSavings } from '../types/subscription';
import { mockPaymentFlow, handlePaymentSuccess, getMonthlyPrice } from '../services/telegramPaymentService';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';
import type { SubscriptionPlan } from '../types/subscription';

interface PaymentProps {
  lang?: Language;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const Payment: React.FC<PaymentProps> = ({ lang = 'ru', onSuccess, onCancel }) => {
  const { t } = useTranslations(lang);
  const { user } = useUserStore();
  const { activateSubscription } = useSubscriptionStore();

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showYearlySavings, setShowYearlySavings] = useState(false);

  const savings = calculateSavings();
  const monthlyYearlyPrice = getMonthlyPrice('yearly');

  useEffect(() => {
    // Show yearly savings highlight on mount
    const timer = setTimeout(() => setShowYearlySavings(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleSubscribe = async () => {
    if (!user) return;

    setIsProcessing(true);

    try {
      // Mock payment flow (in production, use real Telegram Stars payment)
      const result = await mockPaymentFlow(selectedPlan);

      if (result.success && user?.id) {
        // Activate subscription in store
        activateSubscription(user.id, selectedPlan);

        // Call success callback after a short delay
        setTimeout(() => {
          setIsProcessing(false);
          if (onSuccess) {
            onSuccess();
          }
        }, 1000);
      } else {
        setIsProcessing(false);
        alert('Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setIsProcessing(false);
      alert('An error occurred. Please try again.');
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
      padding: '32px 24px',
    }}>
      {/* Close Button */}
      <button
        onClick={onCancel}
        disabled={isProcessing}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'none',
          border: 'none',
          color: '#808080',
          fontSize: '28px',
          cursor: isProcessing ? 'not-allowed' : 'pointer',
          padding: '0',
          zIndex: 10,
          opacity: isProcessing ? 0.5 : 1,
        }}
      >
        ←
      </button>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px', marginTop: '20px' }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '800',
          lineHeight: '1.2',
          letterSpacing: '-0.03em',
          marginBottom: '8px',
          color: '#ffffff',
        }}>
          {t('paymentTitle')}
        </h1>

        <p style={{
          fontSize: '15px',
          fontWeight: '500',
          lineHeight: '1.4',
          letterSpacing: '-0.01em',
          color: '#808080',
        }}>
          {t('paymentDescription')}
        </p>
      </div>

      {/* Plans */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
        {/* Monthly Plan */}
        <button
          onClick={() => setSelectedPlan('monthly')}
          disabled={isProcessing}
          style={{
            width: '100%',
            padding: '20px',
            borderRadius: '16px',
            background: selectedPlan === 'monthly' ? '#ffffff' : '#0a0a0a',
            color: selectedPlan === 'monthly' ? '#000000' : '#ffffff',
            border: selectedPlan === 'monthly' ? 'none' : '1px solid #1f1f1f',
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            opacity: isProcessing ? 0.6 : 1,
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{
                fontSize: '17px',
                fontWeight: '700',
                lineHeight: '1.2',
                letterSpacing: '-0.01em',
                marginBottom: '6px'
              }}>
                {t('paymentPlanMonthly')}
              </p>
              <p style={{
                fontSize: '13px',
                fontWeight: '400',
                lineHeight: '1.3',
                letterSpacing: '-0.01em',
                opacity: 0.7
              }}>
                {formatPrice(PRICING.monthly)} {t('paymentPerMonth')}
              </p>
            </div>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              border: selectedPlan === 'monthly' ? '2px solid #000000' : '2px solid #404040',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {selectedPlan === 'monthly' && (
                <div style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#000000'
                }} />
              )}
            </div>
          </div>
        </button>

        {/* Yearly Plan */}
        <button
          onClick={() => setSelectedPlan('yearly')}
          disabled={isProcessing}
          style={{
            width: '100%',
            padding: '20px',
            borderRadius: '16px',
            background: selectedPlan === 'yearly'
              ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)'
              : 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 165, 0, 0.05) 100%)',
            color: selectedPlan === 'yearly' ? '#000000' : '#ffffff',
            border: selectedPlan === 'yearly' ? 'none' : '1px solid rgba(255, 215, 0, 0.2)',
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            opacity: isProcessing ? 0.6 : 1,
            textAlign: 'left',
            position: 'relative',
          }}
        >
          {/* Savings Badge */}
          <div style={{
            position: 'absolute',
            top: '-8px',
            right: '16px',
            padding: '4px 12px',
            background: selectedPlan === 'yearly' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 215, 0, 0.2)',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '700',
            letterSpacing: '0.02em',
            color: selectedPlan === 'yearly' ? '#000000' : '#FFD700',
          }}>
            {t('paymentYearlySave')} {savings}%
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{
                fontSize: '17px',
                fontWeight: '700',
                lineHeight: '1.2',
                letterSpacing: '-0.01em',
                marginBottom: '6px'
              }}>
                {t('paymentPlanYearly')}
              </p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <p style={{
                  fontSize: '13px',
                  fontWeight: '400',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  opacity: 0.7,
                  textDecoration: 'line-through'
                }}>
                  {formatPrice(PRICING.monthly * 12)}
                </p>
                <p style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  opacity: 0.9
                }}>
                  ≈ {formatPrice(monthlyYearlyPrice)} {t('paymentPerMonth')}
                </p>
              </div>
            </div>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              border: selectedPlan === 'yearly' ? '2px solid #000000' : '2px solid #FFD700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {selectedPlan === 'yearly' && (
                <div style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#000000'
                }} />
              )}
            </div>
          </div>
        </button>
      </div>

      {/* Total */}
      <div style={{
        padding: '16px 20px',
        background: '#0a0a0a',
        border: '1px solid #1f1f1f',
        borderRadius: '14px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>⭐</span>
          <div>
            <p style={{
              fontSize: '14px',
              fontWeight: '500',
              lineHeight: '1.3',
              letterSpacing: '-0.01em',
              color: '#808080'
            }}>
              {t('paymentStars')}
            </p>
          </div>
        </div>
        <p style={{
          fontSize: '24px',
          fontWeight: '800',
          lineHeight: '1',
          letterSpacing: '-0.03em',
          color: '#ffffff'
        }}>
          {formatPrice(selectedPlan === 'monthly' ? PRICING.monthly : PRICING.yearly)}
        </p>
      </div>

      {/* Subscribe Button */}
      <button
        onClick={handleSubscribe}
        disabled={isProcessing}
        style={{
          width: '100%',
          padding: '18px',
          borderRadius: '16px',
          background: isProcessing ? '#404040' : '#ffffff',
          color: isProcessing ? '#808080' : '#000000',
          fontWeight: '700',
          fontSize: '16px',
          letterSpacing: '-0.01em',
          border: 'none',
          cursor: isProcessing ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          opacity: isProcessing ? 0.7 : 1,
          marginBottom: '16px',
        }}
        onMouseEnter={(e) => {
          if (!isProcessing) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 255, 255, 0.25)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {isProcessing ? t('paymentProcessing') : t('paymentSubscribeButton')}
      </button>

      {/* Cancel Button */}
      <button
        onClick={onCancel}
        disabled={isProcessing}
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
          cursor: isProcessing ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          opacity: isProcessing ? 0.5 : 1,
        }}
        onMouseEnter={(e) => {
          if (!isProcessing) {
            e.currentTarget.style.borderColor = '#404040';
            e.currentTarget.style.color = '#b0b0b0';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#262626';
          e.currentTarget.style.color = '#808080';
        }}
      >
        {t('commonCancel')}
      </button>

      {/* Info */}
      <p style={{
        marginTop: '24px',
        fontSize: '12px',
        fontWeight: '400',
        lineHeight: '1.4',
        letterSpacing: '-0.01em',
        color: '#404040',
        textAlign: 'center',
      }}>
        Оплата через Telegram Stars • Отмена в любой момент
      </p>
    </div>
  );
};
