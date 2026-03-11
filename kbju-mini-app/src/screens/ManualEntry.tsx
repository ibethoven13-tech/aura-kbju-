import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { useTranslations } from '../i18n/translations';
import type { Language } from '../i18n/translations';
import { FoodSearchAutocomplete } from '../components/FoodSearchAutocomplete';
import type { FoodItem } from '../data/foodDatabase';

interface ManualEntryProps {
  lang?: Language;
  onClose?: () => void;
}

const MEAL_EMOJIS = ['🍽️', '🍳', '🥗', '🍜', '🍝', '🍛', '🥪', '🌮', '🍣', '🥙'];

const MEAL_TYPES = [
  { value: 'breakfast', label: '🌅 Завтрак', emoji: '🌅' },
  { value: 'lunch', label: '☀️ Обед', emoji: '☀️' },
  { value: 'dinner', label: '🌙 Ужин', emoji: '🌙' },
  { value: 'snack', label: '🍎 Перекус', emoji: '🍎' },
] as const;

export const ManualEntry: React.FC<ManualEntryProps> = ({ lang = 'ru', onClose }) => {
  const { addMeal } = useUserStore();
  const { t } = useTranslations(lang);

  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState(MEAL_EMOJIS[0]);
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [selectedFromDatabase, setSelectedFromDatabase] = useState(false);

  // Обработчик выбора продукта из базы
  const handleFoodSelect = (food: FoodItem) => {
    setName(food.name);
    setSelectedEmoji(food.emoji);
    setCalories(food.calories.toString());
    setProtein(food.protein.toString());
    setCarbs(food.carbs.toString());
    setFats(food.fats.toString());
    setSelectedFromDatabase(true);
  };

  const handleSubmit = () => {
    if (!name.trim() || !calories) {
      alert('Заполните название и калории');
      return;
    }

    const now = new Date();

    addMeal({
      name: name.trim(),
      emoji: selectedEmoji,
      calories: parseInt(calories) || 0,
      protein: parseInt(protein) || 0,
      carbs: parseInt(carbs) || 0,
      fats: parseInt(fats) || 0,
      portion: 100,
      mealType,
      date: now,
    });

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
            {t('manualEntryTitle')}
          </h1>
          <div style={{ width: '24px' }} />
        </div>
      </div>

      {/* Form Content */}
      <div style={{ flex: 1, padding: '0 20px 20px', overflowY: 'auto' }}>
        {/* Meal Type Selector */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            {t('manualEntryMealType')}
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {MEAL_TYPES.map((type) => (
              <button
                key={type.value}
                onClick={() => setMealType(type.value)}
                style={{
                  padding: '10px 16px',
                  borderRadius: '12px',
                  background: mealType === type.value ? '#ffffff' : '#0a0a0a',
                  color: mealType === type.value ? '#000000' : '#ffffff',
                  fontWeight: '600',
                  fontSize: '14px',
                  letterSpacing: '-0.01em',
                  border: mealType === type.value ? 'none' : '1px solid #1f1f1f',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Name Input with Autocomplete */}
        <div style={{ marginBottom: '20px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            {t('manualEntryName')}
          </p>
          <FoodSearchAutocomplete
            value={name}
            onChange={(value) => {
              setName(value);
              setSelectedFromDatabase(false);
            }}
            onSelect={handleFoodSelect}
            placeholder={t('manualEntryNamePlaceholder') || 'Поиск блюда или продукта...'}
            lang={lang}
          />
          {selectedFromDatabase && (
            <div style={{
              marginTop: '8px',
              padding: '8px 12px',
              background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.2) 0%, rgba(76, 175, 80, 0.1) 100%)',
              border: '1px solid rgba(76, 175, 80, 0.3)',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#4CAF50',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              ✓ КБЖУ заполнены из базы знаний
            </div>
          )}
        </div>

        {/* Emoji Selector */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            {t('manualEntryEmoji')}
          </p>
          <div style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap',
            padding: '16px',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
          }}>
            {MEAL_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                style={{
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: selectedEmoji === emoji ? '#ffffff' : 'transparent',
                  borderRadius: '10px',
                  fontSize: '24px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Nutrition Values */}
        <div>
          <p style={{
            fontSize: '14px',
            fontWeight: '600',
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            color: '#b0b0b0'
          }}>
            {t('manualEntryNutrition')}
          </p>

          {/* Calories */}
          <div style={{
            marginBottom: '12px',
            padding: '16px',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <span style={{ fontSize: '24px' }}>🔥</span>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="0"
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                fontSize: '20px',
                fontWeight: '700',
                letterSpacing: '-0.02em',
                outline: 'none',
              }}
            />
            <span style={{
              fontSize: '15px',
              fontWeight: '500',
              letterSpacing: '-0.01em',
              color: '#606060'
            }}>
              {t('commonKcal')}
            </span>
          </div>

          {/* Proteins, Fats, Carbs */}
          <div style={{ display: 'flex', gap: '12px' }}>
            {/* Protein */}
            <div style={{
              flex: 1,
              padding: '14px',
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{ fontSize: '18px' }}>💪</span>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="0"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '18px',
                  fontWeight: '700',
                  letterSpacing: '-0.02em',
                  outline: 'none',
                  textAlign: 'center',
                }}
              />
              <span style={{
                fontSize: '11px',
                fontWeight: '500',
                letterSpacing: '-0.01em',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                {t('dashboardProteins')}
              </span>
            </div>

            {/* Fats */}
            <div style={{
              flex: 1,
              padding: '14px',
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{ fontSize: '18px' }}>💧</span>
              <input
                type="number"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
                placeholder="0"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '18px',
                  fontWeight: '700',
                  letterSpacing: '-0.02em',
                  outline: 'none',
                  textAlign: 'center',
                }}
              />
              <span style={{
                fontSize: '11px',
                fontWeight: '500',
                letterSpacing: '-0.01em',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                {t('dashboardFats')}
              </span>
            </div>

            {/* Carbs */}
            <div style={{
              flex: 1,
              padding: '14px',
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{ fontSize: '18px' }}>🌾</span>
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                placeholder="0"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '18px',
                  fontWeight: '700',
                  letterSpacing: '-0.02em',
                  outline: 'none',
                  textAlign: 'center',
                }}
              />
              <span style={{
                fontSize: '11px',
                fontWeight: '500',
                letterSpacing: '-0.01em',
                color: '#606060',
                textTransform: 'uppercase',
              }}>
                {t('dashboardCarbs')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Button */}
      <div style={{ padding: '0 20px 32px' }}>
        <button
          onClick={handleSubmit}
          style={{
            width: '100%',
            padding: '18px',
            borderRadius: '14px',
            background: '#ffffff',
            color: '#000000',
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
          {t('manualEntryAdd')}
        </button>
      </div>
    </div>
  );
};
