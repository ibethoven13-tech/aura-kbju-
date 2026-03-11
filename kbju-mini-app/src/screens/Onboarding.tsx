import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useSubscriptionStore } from '../hooks/useSubscriptionStore';
import { calculateUserTarget } from '../utils/kbju';
import { saveUserProfileToBackend } from '../utils/telegram';
import type { User } from '../types';
import WebApp from '@twa-dev/sdk';

const STEP_PERSONAL = 'personal';
const STEP_BODY = 'body';
const STEP_GOAL = 'goal';

type Step = typeof STEP_PERSONAL | typeof STEP_BODY | typeof STEP_GOAL;

interface OnboardingProps {
  onComplete?: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const { setUser, setOnboarded } = useUserStore();
  const { startTrial } = useSubscriptionStore();

  const [step, setStep] = useState<Step>(STEP_PERSONAL);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState(25);
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('lose');

  const handleNext = () => {
    switch (step) {
      case STEP_PERSONAL:
        setStep(STEP_BODY);
        break;
      case STEP_BODY:
        setStep(STEP_GOAL);
        break;
      case STEP_GOAL:
        handleComplete();
        break;
    }
  };

  const handleComplete = () => {
    const telegramId = WebApp.initDataUnsafe.user?.id || '123456';

    const targets = calculateUserTarget({
      telegramId: String(telegramId),
      gender,
      age,
      weight,
      height,
      goal,
      activityLevel: 'moderate',
    });

    const user: User = {
      id: crypto.randomUUID(),
      telegramId: String(telegramId),
      name: WebApp.initDataUnsafe.user?.first_name || 'Пользователь',
      gender,
      age,
      weight,
      height,
      goal,
      activityLevel: 'moderate',
      targetCalories: targets.calories,
      targetProtein: targets.protein,
      targetCarbs: targets.carbs,
      targetFats: targets.fats,
      currentWeight: weight,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setUser(user);
    setOnboarded(true);

    // Start 7-day free trial
    startTrial(user.id);

    // Sync profile with backend
    const profileData = {
      gender,
      age,
      weight,
      height,
      goal,
      activityLevel: 'moderate',
      targetCalories: targets.calories,
      targetProtein: targets.protein,
      targetCarbs: targets.carbs,
      targetFats: targets.fats,
    };

    saveUserProfileToBackend(profileData).catch((error) => {
      console.error('Failed to sync profile to backend:', error);
    });

    if (onComplete) {
      onComplete();
    }

    WebApp.ready();
    WebApp.expand();
  };

  const stepTitles = {
    [STEP_PERSONAL]: 'Создайте профиль',
    [STEP_BODY]: 'Ваши параметры',
    [STEP_GOAL]: 'Ваша цель',
  };

  const stepDescriptions = {
    [STEP_PERSONAL]: 'Расскажите о себе для расчёта нормы',
    [STEP_BODY]: 'Введите актуальные данные',
    [STEP_GOAL]: 'Выберите цель для достижения результата',
  };

  const stepIndex = { [STEP_PERSONAL]: 0, [STEP_BODY]: 1, [STEP_GOAL]: 2 }[step];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000000',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header with Glassmorphism */}
      <div style={{
        padding: '32px 24px 24px',
        background: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: '800',
          lineHeight: '1.2',
          letterSpacing: '-0.03em',
          marginBottom: '8px',
          background: 'linear-gradient(135deg, #ffffff 0%, #b0b0b0 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          {stepTitles[step]}
        </h1>
        <p style={{
          fontSize: '15px',
          fontWeight: '500',
          lineHeight: '1.4',
          letterSpacing: '-0.01em',
          color: '#b0b0b0',
        }}>
          {stepDescriptions[step]}
        </p>
      </div>

      {/* Premium Progress Indicator */}
      <div style={{ padding: '0 24px 24px' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {([STEP_PERSONAL, STEP_BODY, STEP_GOAL] as Step[]).map((s, index) => (
            <React.Fragment key={s}>
              <div
                style={{
                  flex: 1,
                  height: '6px',
                  borderRadius: '3px',
                  background: index <= stepIndex
                    ? 'linear-gradient(90deg, #4CAF50 0%, #66BB6A 100%)'
                    : '#1f1f1f',
                  transition: 'all 0.4s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: index <= stepIndex ? '0 0 20px rgba(76, 175, 80, 0.5)' : 'none',
                }}
              >
                {index <= stepIndex && (
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                    animation: 'shimmer-slide 2s infinite',
                  }}></div>
                )}
              </div>
              {index < 2 && (
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: index < stepIndex ? '#4CAF50' : '#1f1f1f',
                  transition: 'all 0.4s ease',
                }}></div>
              )}
            </React.Fragment>
          ))}
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '12px',
          fontSize: '12px',
          fontWeight: '700',
          color: '#606060',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}>
          <span>Шаг {stepIndex + 1} из 3</span>
          <span>{Math.round((stepIndex + 1) / 3 * 100)}%</span>
        </div>
      </div>

      {/* Form Content */}
      <div style={{ flex: 1, padding: '0 24px 24px' }}>
        {step === STEP_PERSONAL && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', animation: 'fade-in-up 0.4s ease-out' }}>
            {/* Gender Selection - Premium */}
            <div>
              <p style={{
                fontSize: '13px',
                fontWeight: '700',
                lineHeight: '1.3',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: '16px',
                color: '#606060',
              }}>Пол</p>
              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  onClick={() => setGender('male')}
                  style={{
                    flex: 1,
                    padding: '24px 16px',
                    borderRadius: '20px',
                    background: gender === 'male'
                      ? 'linear-gradient(145deg, #ffffff 0%, #f0f0f0 100%)'
                      : 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    color: gender === 'male' ? '#000000' : '#ffffff',
                    fontWeight: '700',
                    fontSize: '15px',
                    letterSpacing: '-0.01em',
                    border: gender === 'male' ? 'none' : '1px solid #1f1f1f',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    boxShadow: gender === 'male'
                      ? '0 8px 32px rgba(255, 255, 255, 0.3)'
                      : '0 4px 20px rgba(0, 0, 0, 0.3)',
                    transform: gender === 'male' ? 'scale(1.02)' : 'scale(1)',
                  }}
                  onMouseEnter={(e) => {
                    if (gender !== 'male') {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.borderColor = '#4CAF50';
                      e.currentTarget.style.boxShadow = '0 8px 30px rgba(76, 175, 80, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (gender !== 'male') {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = '#1f1f1f';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                    }
                  }}
                >
                  <span style={{ fontSize: '32px', filter: gender === 'male' ? 'none' : 'grayscale(0.3)' }}>👨</span>
                  Мужской
                </button>
                <button
                  onClick={() => setGender('female')}
                  style={{
                    flex: 1,
                    padding: '24px 16px',
                    borderRadius: '20px',
                    background: gender === 'female'
                      ? 'linear-gradient(145deg, #ffffff 0%, #f0f0f0 100%)'
                      : 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                    color: gender === 'female' ? '#000000' : '#ffffff',
                    fontWeight: '700',
                    fontSize: '15px',
                    letterSpacing: '-0.01em',
                    border: gender === 'female' ? 'none' : '1px solid #1f1f1f',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    boxShadow: gender === 'female'
                      ? '0 8px 32px rgba(255, 255, 255, 0.3)'
                      : '0 4px 20px rgba(0, 0, 0, 0.3)',
                    transform: gender === 'female' ? 'scale(1.02)' : 'scale(1)',
                  }}
                  onMouseEnter={(e) => {
                    if (gender !== 'female') {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.borderColor = '#E91E63';
                      e.currentTarget.style.boxShadow = '0 8px 30px rgba(233, 30, 99, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (gender !== 'female') {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = '#1f1f1f';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                    }
                  }}
                >
                  <span style={{ fontSize: '32px', filter: gender === 'female' ? 'none' : 'grayscale(0.3)' }}>👩</span>
                  Женский
                </button>
              </div>
            </div>

            {/* Age Selector - Premium */}
            <div>
              <p style={{
                fontSize: '13px',
                fontWeight: '700',
                lineHeight: '1.3',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: '16px',
                color: '#606060',
              }}>Возраст</p>
              <div style={{
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '24px',
                padding: '24px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <button
                    onClick={() => setAge(Math.max(14, age - 1))}
                    style={{
                      width: '64px',
                      height: '64px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
                      border: '2px solid #262626',
                      borderRadius: '50%',
                      fontSize: '28px',
                      fontWeight: '800',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1)';
                      e.currentTarget.style.borderColor = '#4CAF50';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(76, 175, 80, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.borderColor = '#262626';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
                    }}
                  >
                    −
                  </button>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <span style={{
                      fontSize: '64px',
                      fontWeight: '800',
                      lineHeight: '1',
                      letterSpacing: '-0.03em',
                      background: 'linear-gradient(135deg, #ffffff 0%, #b0b0b0 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}>{age}</span>
                    <span style={{
                      fontSize: '18px',
                      color: '#808080',
                      fontWeight: '700',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      marginLeft: '8px',
                    }}>лет</span>
                  </div>
                  <button
                    onClick={() => setAge(Math.min(100, age + 1))}
                    style={{
                      width: '64px',
                      height: '64px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                      border: 'none',
                      borderRadius: '50%',
                      fontSize: '28px',
                      fontWeight: '800',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 8px 24px rgba(76, 175, 80, 0.5)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.15)';
                      e.currentTarget.style.boxShadow = '0 12px 32px rgba(76, 175, 80, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(76, 175, 80, 0.5)';
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === STEP_BODY && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', animation: 'fade-in-up 0.4s ease-out' }}>
            {/* Weight Selector - Premium */}
            <div>
              <p style={{
                fontSize: '13px',
                fontWeight: '700',
                lineHeight: '1.3',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: '16px',
                color: '#606060',
              }}>Вес</p>
              <div style={{
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '24px',
                padding: '24px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <button
                    onClick={() => setWeight(Math.max(30, weight - 1))}
                    style={{
                      width: '64px',
                      height: '64px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
                      border: '2px solid #262626',
                      borderRadius: '50%',
                      fontSize: '28px',
                      fontWeight: '800',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1)';
                      e.currentTarget.style.borderColor = '#FF9800';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 152, 0, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.borderColor = '#262626';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
                    }}
                  >
                    −
                  </button>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <span style={{
                      fontSize: '64px',
                      fontWeight: '800',
                      lineHeight: '1',
                      letterSpacing: '-0.03em',
                      background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}>{weight}</span>
                    <span style={{
                      fontSize: '18px',
                      color: '#808080',
                      fontWeight: '700',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      marginLeft: '8px',
                    }}>кг</span>
                  </div>
                  <button
                    onClick={() => setWeight(Math.min(200, weight + 1))}
                    style={{
                      width: '64px',
                      height: '64px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)',
                      border: 'none',
                      borderRadius: '50%',
                      fontSize: '28px',
                      fontWeight: '800',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 8px 24px rgba(255, 152, 0, 0.5)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.15)';
                      e.currentTarget.style.boxShadow = '0 12px 32px rgba(255, 152, 0, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 152, 0, 0.5)';
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Height Selector - Premium */}
            <div>
              <p style={{
                fontSize: '13px',
                fontWeight: '700',
                lineHeight: '1.3',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: '16px',
                color: '#606060',
              }}>Рост</p>
              <div style={{
                background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                border: '1px solid #1f1f1f',
                borderRadius: '24px',
                padding: '24px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <button
                    onClick={() => setHeight(Math.max(140, height - 1))}
                    style={{
                      width: '64px',
                      height: '64px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(145deg, #1a1a1a 0%, #121212 100%)',
                      border: '2px solid #262626',
                      borderRadius: '50%',
                      fontSize: '28px',
                      fontWeight: '800',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1)';
                      e.currentTarget.style.borderColor = '#2196F3';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(33, 150, 243, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.borderColor = '#262626';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
                    }}
                  >
                    −
                  </button>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <span style={{
                      fontSize: '64px',
                      fontWeight: '800',
                      lineHeight: '1',
                      letterSpacing: '-0.03em',
                      background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}>{height}</span>
                    <span style={{
                      fontSize: '18px',
                      color: '#808080',
                      fontWeight: '700',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      marginLeft: '8px',
                    }}>см</span>
                  </div>
                  <button
                    onClick={() => setHeight(Math.min(220, height + 1))}
                    style={{
                      width: '64px',
                      height: '64px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                      border: 'none',
                      borderRadius: '50%',
                      fontSize: '28px',
                      fontWeight: '800',
                      color: '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 8px 24px rgba(33, 150, 243, 0.5)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.15)';
                      e.currentTarget.style.boxShadow = '0 12px 32px rgba(33, 150, 243, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(33, 150, 243, 0.5)';
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === STEP_GOAL && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fade-in-up 0.4s ease-out' }}>
            {[
              { value: 'lose' as const, emoji: '📉', label: 'Похудение', color: '#4CAF50', desc: 'Создайте дефицит калорий' },
              { value: 'maintain' as const, emoji: '⚖️', label: 'Поддержание веса', color: '#2196F3', desc: 'Сохраняйте баланс' },
              { value: 'gain' as const, emoji: '💪', label: 'Набор массы', color: '#FF9800', desc: 'Профицит для роста мышц' },
            ].map((goalOption, index) => (
              <button
                key={goalOption.value}
                onClick={() => setGoal(goalOption.value)}
                style={{
                  padding: '24px 20px',
                  borderRadius: '20px',
                  background: goal === goalOption.value
                    ? `linear-gradient(145deg, ${goalOption.color}20 0%, ${goalOption.color}10 100%)`
                    : 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                  border: goal === goalOption.value
                    ? `2px solid ${goalOption.color}`
                    : '1px solid #1f1f1f',
                  color: goal === goalOption.value ? goalOption.color : '#ffffff',
                  fontWeight: '700',
                  fontSize: '18px',
                  letterSpacing: '-0.01em',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  boxShadow: goal === goalOption.value
                    ? `0 8px 32px ${goalOption.color}40`
                    : '0 4px 20px rgba(0, 0, 0, 0.3)',
                  transform: goal === goalOption.value ? 'scale(1.02)' : 'scale(1)',
                  animation: `stagger-fade-in 0.5s ease-out ${index * 0.1}s both`,
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (goal !== goalOption.value) {
                    e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                    e.currentTarget.style.borderColor = goalOption.color;
                    e.currentTarget.style.boxShadow = `0 8px 30px ${goalOption.color}30`;
                  }
                }}
                onMouseLeave={(e) => {
                  if (goal !== goalOption.value) {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.borderColor = '#1f1f1f';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                  }
                }}
              >
                <span style={{
                  fontSize: '42px',
                  filter: goal === goalOption.value ? 'none' : 'grayscale(0.3)',
                }}>{goalOption.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div>{goalOption.label}</div>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '500',
                    opacity: 0.7,
                    marginTop: '2px',
                  }}>
                    {goalOption.desc}
                  </div>
                </div>
                {goal === goalOption.value && (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    background: `linear-gradient(135deg, ${goalOption.color} 0%, ${goalOption.color}80 100%)`,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    boxShadow: `0 4px 12px ${goalOption.color}50`,
                  }}>
                    ✓
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Premium Continue Button */}
      <div style={{ padding: '0 24px 32px' }}>
        <button
          onClick={handleNext}
          style={{
            width: '100%',
            padding: '20px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
            color: '#ffffff',
            fontWeight: '800',
            fontSize: '17px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 8px 32px rgba(76, 175, 80, 0.5)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(76, 175, 80, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(76, 175, 80, 0.5)';
          }}
        >
          {step === STEP_GOAL ? '🚀 Начать использовать' : 'Продолжить →'}
        </button>
      </div>

      <style>
        {`
          @keyframes fade-in-up {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes stagger-fade-in {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes shimmer-slide {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(100%);
            }
          }
        `}
      </style>
    </div>
  );
};
