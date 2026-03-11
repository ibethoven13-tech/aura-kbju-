import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface NutritionGoalsProps {
  lang?: Language;
  onClose?: () => void;
}

const MACRO_PRESETS = [
  { name: 'Баланс', proteins: 25, fats: 30, carbs: 45 },
  { name: 'Низкоуглеводный', proteins: 35, fats: 30, carbs: 35 },
  { name: 'Высокобелковый', proteins: 40, fats: 20, carbs: 40 },
  { name: 'Кето', proteins: 25, fats: 70, carbs: 5 },
  { name: 'Низкожирный', proteins: 30, fats: 15, carbs: 55 },
] as const;

export const NutritionGoals: React.FC<NutritionGoalsProps> = ({ lang = 'ru', onClose }) => {
  const { user, updateUser } = useUserStore();
  const { t } = useTranslations(lang);

  const [proteins, setProteins] = useState(user?.targetProtein || 100);
  const [fats, setFats] = useState(user?.targetFats || 70);
  const [carbs, setCarbs] = useState(user?.targetCarbs || 150);
  const [waterGoal, setWaterGoal] = useState(2000); // ml
  const [reminderBreakfast, setReminderBreakfast] = useState(true);
  const [reminderLunch, setReminderLunch] = useState(true);
  const [reminderDinner, setReminderDinner] = useState(true);

  const total = proteins + fats + carbs;
  const proteinPercent = Math.round((proteins / (proteins + fats + carbs)) * 100 * 4);
  const fatPercent = Math.round((fats / (proteins + fats + carbs)) * 100 * 9);
  const carbPercent = Math.round((carbs / (proteins + fats + carbs)) * 100 * 4);

  const handleSave = () => {
    if (user) {
      // Recalculate calories based on new macros
      const totalCalories = proteins * 4 + fats * 9 + carbs * 4;

      updateUser({
        targetProtein: proteins,
        targetFats: fats,
        targetCarbs: carbs,
        targetCalories: totalCalories,
      });

      // Save to localStorage
      localStorage.setItem('aura_nutrition_goals', JSON.stringify({
        waterGoal,
        reminderBreakfast,
        reminderLunch,
        reminderDinner,
      }));

      if (onClose) {
        onClose();
      }
    }
  };

  const handlePresetSelect = (preset: typeof MACRO_PRESETS[number]) => {
    const totalCalories = user?.targetCalories || 2000;
    setProteins(Math.round((totalCalories * preset.proteins / 100) / 4));
    setFats(Math.round((totalCalories * preset.fats / 100) / 9));
    setCarbs(Math.round((totalCalories * preset.carbs / 100) / 4));
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000000',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      paddingBottom: '120px',
    }}>
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid #1f1f1f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
            fontSize: '20px',
            fontWeight: '700',
            lineHeight: '1.2',
            letterSpacing: '-0.02em',
            margin: 0,
          }}>
            Цели питания
          </h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Presets */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Готовые схемы
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {MACRO_PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handlePresetSelect(preset)}
                style={{
                  padding: '10px 16px',
                  borderRadius: '12px',
                  background: '#0a0a0a',
                  border: '1px solid #1f1f1f',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1f1f1f';
                }}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Macros */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Свой расчёт КБЖУ (грамм)
          </p>

          <div style={{ display: 'flex', gap: '12px' }}>
            {[
              { label: 'Белки', value: proteins, onChange: setProteins, color: '#4CAF50', unit: 'г' },
              { label: 'Жиры', value: fats, onChange: setFats, color: '#FF5722', unit: 'г' },
              { label: 'Углеводы', value: carbs, onChange: setCarbs, color: '#FFC107', unit: 'г' },
            ].map((macro) => (
              <div
                key={macro.label}
                style={{
                  flex: 1,
                  padding: '14px',
                  background: '#0a0a0a',
                  border: '1px solid #1f1f1f',
                  borderRadius: '12px',
                  textAlign: 'center',
                }}
              >
                <p style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#606060',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                }}>
                  {macro.label}
                </p>
                <input
                  type="number"
                  value={macro.value}
                  onChange={(e) => macro.onChange(Number(e.target.value))}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: macro.color,
                    fontSize: '24px',
                    fontWeight: '800',
                    textAlign: 'center',
                    outline: 'none',
                  }}
                />
                <p style={{
                  fontSize: '11px',
                  fontWeight: '500',
                  color: '#606060',
                  marginTop: '4px',
                }}>
                  {macro.unit}
                </p>
              </div>
            ))}
          </div>

          {/* Preview */}
          <div style={{
            marginTop: '16px',
            padding: '12px',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            borderRadius: '12px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#606060' }}>
                Примерные калории:
              </span>
              <span style={{ fontSize: '14px', fontWeight: '700', color: '#ffffff' }}>
                {proteins * 4 + fats * 9 + carbs * 4} ккал
              </span>
            </div>
            <div style={{
              height: '6px',
              background: '#1a1a1a',
              borderRadius: '3px',
              overflow: 'hidden',
              display: 'flex',
            }}>
              <div style={{
                width: `${(proteins * 4 / (proteins * 4 + fats * 9 + carbs * 4)) * 100}%`,
                background: '#4CAF50',
                height: '100%',
              }} />
              <div style={{
                width: `${(fats * 9 / (proteins * 4 + fats * 9 + carbs * 4)) * 100}%`,
                background: '#FF5722',
                height: '100%',
              }} />
              <div style={{
                width: `${(carbs * 4 / (proteins * 4 + fats * 9 + carbs * 4)) * 100}%`,
                background: '#FFC107',
                height: '100%',
              }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#4CAF50' }}>
                Б: {Math.round((proteins * 4 / (proteins * 4 + fats * 9 + carbs * 4)) * 100)}%
              </span>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#FF5722' }}>
                Ж: {Math.round((fats * 9 / (proteins * 4 + fats * 9 + carbs * 4)) * 100)}%
              </span>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#FFC107' }}>
                У: {Math.round((carbs * 4 / (proteins * 4 + fats * 9 + carbs * 4)) * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Water Goal */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Цель по воде (мл)
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[1500, 2000, 2500, 3000].map((goal) => (
              <button
                key={goal}
                onClick={() => setWaterGoal(goal)}
                style={{
                  padding: '12px 20px',
                  borderRadius: '12px',
                  background: waterGoal === goal ? '#4ECDC4' : '#0a0a0a',
                  border: waterGoal === goal ? 'none' : '1px solid #1f1f1f',
                  color: waterGoal === goal ? '#000000' : '#ffffff',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {goal} мл
              </button>
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            Напоминания о приёмах пищи
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Завтрак', key: 'breakfast', state: reminderBreakfast, setter: setReminderBreakfast, time: '08:00' },
              { label: 'Обед', key: 'lunch', state: reminderLunch, setter: setReminderLunch, time: '13:00' },
              { label: 'Ужин', key: 'dinner', state: reminderDinner, setter: setReminderDinner, time: '19:00' },
            ].map((reminder) => (
              <div
                key={reminder.key}
                onClick={() => reminder.setter(!reminder.state)}
                style={{
                  padding: '16px',
                  background: '#0a0a0a',
                  border: '1px solid #1f1f1f',
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#262626';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1f1f1f';
                }}
              >
                <span style={{
                  fontSize: '15px',
                  fontWeight: '500',
                  color: '#ffffff',
                }}>
                  {reminder.label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#808080',
                  }}>
                    {reminder.time}
                  </span>
                  <div style={{
                    width: '44px',
                    height: '24px',
                    background: reminder.state ? '#4CAF50' : '#262626',
                    borderRadius: '12px',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                  }}>
                    <div style={{
                      position: 'absolute',
                      left: reminder.state ? '20px' : '4px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '20px',
                      height: '20px',
                      background: '#fff',
                      borderRadius: '50%',
                      transition: 'all 0.2s ease',
                    }} />
                  </div>
                </div>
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
        }}>
          <p style={{
            fontSize: '13px',
            fontWeight: '500',
            lineHeight: '1.4',
            color: '#4CAF50',
          }}>
            💡 Изменение норм КБЖУ автоматически пересчитает вашу суточную норму калорий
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
