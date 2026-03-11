import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useTranslations } from '../i18n/translations';
import type { Language, Goal } from '../types';

interface EditProfileProps {
  lang?: Language;
  onClose?: () => void;
}

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Сидячий', multiplier: 1.2 },
  { value: 'light', label: 'Лёгкая', multiplier: 1.375 },
  { value: 'moderate', label: 'Умеренная', multiplier: 1.55 },
  { value: 'active', label: 'Активная', multiplier: 1.725 },
  { value: 'very_active', label: 'Очень активная', multiplier: 1.9 },
] as const;

const GOALS: Array<{ value: Goal; emoji: string; label: string }> = [
  { value: 'lose', emoji: '📉', label: 'Похудение' },
  { value: 'maintain', emoji: '⚖️', label: 'Поддержание' },
  { value: 'gain', emoji: '💪', label: 'Набор массы' },
];

export const EditProfile: React.FC<EditProfileProps> = ({ lang = 'ru', onClose }) => {
  const { user, updateUser } = useUserStore();
  const { t } = useTranslations(lang);

  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age || 30);
  const [weight, setWeight] = useState(user?.weight || 70);
  const [height, setHeight] = useState(user?.height || 170);
  const [goal, setGoal] = useState<Goal>(user?.goal || 'maintain');
  const [activityLevel, setActivityLevel] = useState(user?.activityLevel || 'moderate');

  // Calculate calories based on Mifflin-St Jeor equation
  const calculateCalories = () => {
    if (!user) return 2000;

    // Mifflin-St Jeor equation
    let bmr: number;
    if (user.gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const activity = ACTIVITY_LEVELS.find(l => l.value === activityLevel)?.multiplier || 1.55;
    let tdee = bmr * activity;

    // Adjust based on goal
    switch (goal) {
      case 'lose':
        tdee -= 500;
        break;
      case 'gain':
        tdee += 300;
        break;
      case 'maintain':
      default:
        break;
    }

    return Math.round(tdee);
  };

  const calculateMacros = (calories: number) => {
    let proteinRatio, fatRatio, carbRatio;

    switch (goal) {
      case 'lose':
        proteinRatio = 0.35;
        fatRatio = 0.25;
        carbRatio = 0.40;
        break;
      case 'gain':
        proteinRatio = 0.30;
        fatRatio = 0.25;
        carbRatio = 0.45;
        break;
      case 'maintain':
      default:
        proteinRatio = 0.25;
        fatRatio = 0.30;
        carbRatio = 0.45;
        break;
    }

    return {
      proteins: Math.round((calories * proteinRatio) / 4),
      fats: Math.round((calories * fatRatio) / 9),
      carbs: Math.round((calories * carbRatio) / 4),
    };
  };

  const handleSave = () => {
    if (!name.trim() || !age || !weight || !height) {
      alert('Заполните все поля');
      return;
    }

    const targetCalories = calculateCalories();
    const { proteins, fats, carbs } = calculateMacros(targetCalories);

    updateUser({
      name: name.trim(),
      age,
      weight,
      height,
      goal,
      activityLevel,
      targetCalories,
      targetProtein: proteins,
      targetFats: fats,
      targetCarbs: carbs,
    });

    if (onClose) {
      onClose();
    }
  };

  if (!user) return null;

  const previewCalories = calculateCalories();
  const { proteins, fats, carbs } = calculateMacros(previewCalories);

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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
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
            Изменить параметры
          </h1>
          <div style={{ width: '24px' }} />
        </div>
      </div>

      {/* Form Content */}
      <div style={{ flex: 1, padding: '0 20px 20px', overflowY: 'auto' }}>
        {/* Name */}
        <div style={{ marginBottom: '20px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Имя
          </p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ваше имя"
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: '14px',
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: '500',
              letterSpacing: '-0.01em',
              outline: 'none',
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = '#ffffff'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
          />
        </div>

        {/* Age, Weight, Height */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Возраст', value: age, onChange: setAge, suffix: 'лет', min: 10, max: 100 },
            { label: 'Вес', value: weight, onChange: setWeight, suffix: 'кг', min: 30, max: 200 },
            { label: 'Рост', value: height, onChange: setHeight, suffix: 'см', min: 100, max: 250 },
          ].map((field) => (
            <div key={field.label} style={{ flex: 1 }}>
              <p style={{
                fontSize: '12px',
                fontWeight: '600',
                lineHeight: '1.3',
                letterSpacing: '0.05em',
                color: '#606060',
                marginBottom: '8px',
                textTransform: 'uppercase',
              }}>
                {field.label}
              </p>
              <input
                type="number"
                value={field.value}
                onChange={(e) => field.onChange(Number(e.target.value))}
                min={field.min}
                max={field.max}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '12px',
                  background: '#0a0a0a',
                  border: '1px solid #1f1f1f',
                  color: '#ffffff',
                  fontSize: '18px',
                  fontWeight: '700',
                  letterSpacing: '-0.02em',
                  outline: 'none',
                  textAlign: 'center',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#ffffff'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
              />
            </div>
          ))}
        </div>

        {/* Goal */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Ваша цель
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {GOALS.map((g) => (
              <button
                key={g.value}
                onClick={() => setGoal(g.value)}
                style={{
                  flex: '1 1 calc(33.333% - 6px)',
                  minWidth: '80px',
                  padding: '14px 12px',
                  borderRadius: '12px',
                  background: goal === g.value ? '#ffffff' : '#0a0a0a',
                  color: goal === g.value ? '#000000' : '#ffffff',
                  fontWeight: '600',
                  fontSize: '13px',
                  letterSpacing: '-0.01em',
                  border: goal === g.value ? 'none' : '1px solid #1f1f1f',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ fontSize: '20px' }}>{g.emoji}</span>
                <span>{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Activity Level */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Уровень активности
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {ACTIVITY_LEVELS.map((level) => (
              <button
                key={level.value}
                onClick={() => setActivityLevel(level.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: activityLevel === level.value ? '#ffffff' : '#0a0a0a',
                  color: activityLevel === level.value ? '#000000' : '#ffffff',
                  fontWeight: '600',
                  fontSize: '14px',
                  letterSpacing: '-0.01em',
                  border: activityLevel === level.value ? 'none' : '1px solid #1f1f1f',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{level.label}</span>
                {activityLevel === level.value && (
                  <span style={{
                    padding: '4px 10px',
                    background: '#000000',
                    color: '#ffffff',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}>
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
          marginBottom: '20px',
        }}>
          <p style={{
            fontSize: '12px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '0.05em',
            color: '#606060',
            marginBottom: '16px',
            textTransform: 'uppercase',
          }}>
            Расчётная норма
          </p>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}>
            <div>
              <p style={{
                fontSize: '12px',
                fontWeight: '500',
                color: '#808080',
                marginBottom: '4px',
              }}>Калории</p>
              <p style={{
                fontSize: '32px',
                fontWeight: '800',
                lineHeight: '1',
                letterSpacing: '-0.03em',
                color: '#ffffff',
              }}>
                {previewCalories}
              </p>
            </div>
            <div style={{
              padding: '8px 16px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: '600',
              color: '#ffffff',
            }}>
              ккал/день
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { label: 'Белки', value: proteins, color: '#4CAF50' },
              { label: 'Углеводы', value: carbs, color: '#FFC107' },
              { label: 'Жиры', value: fats, color: '#FF5722' },
            ].map((macro) => (
              <div
                key={macro.label}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#0a0a0a',
                  borderRadius: '10px',
                  textAlign: 'center',
                  border: '1px solid #1f1f1f',
                }}
              >
                <p style={{
                  fontSize: '10px',
                  fontWeight: '600',
                  color: '#606060',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                }}>
                  {macro.label}
                </p>
                <p style={{
                  fontSize: '18px',
                  fontWeight: '800',
                  lineHeight: '1',
                  color: macro.color,
                }}>
                  {macro.value}г
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div style={{
          padding: '12px',
          background: 'rgba(76, 175, 80, 0.1)',
          border: '1px solid rgba(76, 175, 80, 0.3)',
          borderRadius: '12px',
          marginBottom: '20px',
        }}>
          <p style={{
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '1.4',
            color: '#4CAF50',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            💡 Норма рассчитана по формуле Миффлина-Сан Жеора
          </p>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ padding: '0 20px 32px' }}>
        <button
          onClick={handleSave}
          style={{
            width: '100%',
            padding: '18px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
            color: '#ffffff',
            fontWeight: '700',
            fontSize: '16px',
            letterSpacing: '-0.01em',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          Сохранить изменения
        </button>
      </div>
    </div>
  );
};
