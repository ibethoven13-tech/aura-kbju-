import React, { useState } from 'react';
import { useUserStore } from '../hooks/useUserStore';

interface FoodResultProps {
  imageData: string;
  onClose: () => void;
  onAddMeal: () => void;
}

// Mock recognition result - в реальности это будет API вызов
const mockRecognition = {
  name: 'Спагетти карбонара',
  emoji: '🍝',
  confidence: 0.94,
  calories: 168,
  proteins: 7.2,
  carbs: 20.8,
  fats: 6.4,
  portion: 100,
};

export const FoodResult: React.FC<FoodResultProps> = ({ imageData, onClose, onAddMeal }) => {
  const { addMeal } = useUserStore();
  const [portion, setPortion] = useState(250); // grams
  const [isAdding, setIsAdding] = useState(false);

  const result = mockRecognition;
  const multiplier = portion / result.portion;

  const handleAdd = async () => {
    setIsAdding(true);

    const meal = {
      name: result.name,
      emoji: result.emoji,
      calories: Math.round(result.calories * multiplier),
      protein: Math.round(result.proteins * multiplier * 10) / 10,
      carbs: Math.round(result.carbs * multiplier * 10) / 10,
      fats: Math.round(result.fats * multiplier * 10) / 10,
      portion,
      mealType: 'lunch' as const,
      date: new Date(),
    };

    addMeal(meal);

    setTimeout(() => {
      setIsAdding(false);
      onAddMeal();
    }, 500);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#000000', color: '#ffffff', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px' }}>
        <button
          onClick={onClose}
          style={{
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            borderRadius: '50%',
            color: '#ffffff',
            fontSize: '18px',
            fontWeight: '600',
            cursor: 'pointer',
          }}
        >
          ←
        </button>
        <p style={{ fontSize: '16px', fontWeight: '600', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#ffffff' }}>Результат распознавания</p>
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px', overflowY: 'auto' }}>
        {/* Food image */}
        <div style={{
          background: 'linear-gradient(180deg, #0f0f0f 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '24px',
          padding: '32px',
          marginBottom: '24px',
          textAlign: 'center',
        }}>
          <span style={{ fontSize: '64px', display: 'block', marginBottom: '12px' }}>{result.emoji}</span>
          <p style={{ fontSize: '20px', fontWeight: '700', lineHeight: '1.3', letterSpacing: '-0.01em', marginBottom: '12px', color: '#ffffff' }}>{result.name}</p>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            background: '#ffffff',
            borderRadius: '20px',
          }}>
            <span style={{ color: '#000000', fontSize: '14px', fontWeight: '600' }}>✓</span>
            <span style={{ color: '#000000', fontSize: '14px', fontWeight: '500', letterSpacing: '-0.01em' }}>Точность {Math.round(result.confidence * 100)}%</span>
          </div>
        </div>

        {/* Portion selector */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.3', letterSpacing: '-0.01em', marginBottom: '12px', color: '#b0b0b0' }}>Размер порции</p>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            padding: '12px',
          }}>
            <button
              onClick={() => setPortion(Math.max(50, portion - 50))}
              style={{
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0a0a0a',
                border: '1px solid #262626',
                borderRadius: '10px',
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              −
            </button>
            <div style={{ flex: 1, textAlign: 'center' }}>
              <p style={{ fontSize: '20px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.02em', color: '#ffffff' }}>{portion}</p>
              <p style={{ fontSize: '12px', fontWeight: '400', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#808080' }}>грамм ({(portion / 100).toFixed(1)} порции)</p>
            </div>
            <button
              onClick={() => setPortion(Math.min(1000, portion + 50))}
              style={{
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                color: '#000000',
                fontSize: '18px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              +
            </button>
          </div>
        </div>

        {/* KBJU Card */}
        <div style={{
          background: 'linear-gradient(180deg, #0f0f0f 0%, #0a0a0a 100%)',
          border: '1px solid #1f1f1f',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <span style={{ fontSize: '20px' }}>🔥</span>
            <p style={{ fontSize: '15px', fontWeight: '600', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#ffffff' }}>Пищевая ценность</p>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <p style={{ fontSize: '32px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.03em', marginBottom: '4px', color: '#ffffff' }}>
              {Math.round(result.calories * multiplier)} ккал
            </p>
            <p style={{ fontSize: '13px', fontWeight: '400', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#808080' }}>на выбранную порцию</p>
          </div>

          {/* Macro details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                flex: 1,
                background: '#0a0a0a',
                border: '1px solid #1f1f1f',
                borderRadius: '12px',
                padding: '12px',
              }}>
                <p style={{ fontSize: '12px', fontWeight: '500', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#808080', marginBottom: '4px' }}>Белки</p>
                <p style={{ fontSize: '16px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.02em', color: '#ffffff' }}>
                  {Math.round(result.proteins * multiplier * 10) / 10}г
                </p>
              </div>
              <div style={{
                flex: 1,
                background: '#0a0a0a',
                border: '1px solid #1f1f1f',
                borderRadius: '12px',
                padding: '12px',
              }}>
                <p style={{ fontSize: '12px', fontWeight: '500', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#808080', marginBottom: '4px' }}>Углеводы</p>
                <p style={{ fontSize: '16px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.02em', color: '#ffffff' }}>
                  {Math.round(result.carbs * multiplier * 10) / 10}г
                </p>
              </div>
            </div>
            <div style={{
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              borderRadius: '12px',
              padding: '12px',
            }}>
              <p style={{ fontSize: '12px', fontWeight: '500', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#808080', marginBottom: '4px' }}>Жиры</p>
              <p style={{ fontSize: '16px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.02em', color: '#ffffff' }}>
                {Math.round(result.fats * multiplier * 10) / 10}г
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '16px',
              background: '#0a0a0a',
              border: '1px solid #1f1f1f',
              borderRadius: '14px',
              color: '#ffffff',
              fontWeight: '600',
              fontSize: '15px',
              letterSpacing: '-0.01em',
              cursor: 'pointer',
            }}
          >
            ✏️ Изменить
          </button>
          <button
            onClick={handleAdd}
            disabled={isAdding}
            style={{
              flex: 1,
              padding: '16px',
              background: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              color: '#000000',
              fontWeight: '700',
              fontSize: '15px',
              letterSpacing: '-0.01em',
              cursor: isAdding ? 'not-allowed' : 'pointer',
              opacity: isAdding ? 0.7 : 1,
            }}
          >
            {isAdding ? '✓ Добавлено!' : '✓ Добавить'}
          </button>
        </div>
      </div>
    </div>
  );
};
