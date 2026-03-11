import React, { useState, useEffect, useRef } from 'react';
import { searchFood, searchFoodByCategory, CATEGORY_NAMES, type FoodItem } from '../data/foodDatabase';

interface FoodSearchAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (food: FoodItem) => void;
  placeholder?: string;
  categoryFilter?: FoodItem['category'];
  lang?: 'ru' | 'en';
}

export const FoodSearchAutocomplete: React.FC<FoodSearchAutocompleteProps> = ({
  value,
  onChange,
  onSelect,
  placeholder = 'Поиск продуктов...',
  categoryFilter,
  lang = 'ru',
}) => {
  const [showResults, setShowResults] = useState(false);
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Поиск при изменении ввода
  useEffect(() => {
    if (value.trim().length >= 2) {
      const results = categoryFilter
        ? searchFoodByCategory(value, categoryFilter)
        : searchFood(value);
      setSearchResults(results);
      setShowResults(results.length > 0);
      setSelectedIndex(-1);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [value, categoryFilter]);

  // Закрытие при клике вне
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showResults || searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < searchResults.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          onSelect(searchResults[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowResults(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleSelect = (food: FoodItem) => {
    onChange(food.name);
    onSelect(food);
    setShowResults(false);
  };

  const getCategoryLabel = (category: FoodItem['category']) => {
    return CATEGORY_NAMES[category];
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={(e) => {
          if (searchResults.length > 0) {
            setShowResults(true);
          }
          e.currentTarget.style.borderColor = '#ffffff';
        }}
        onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
        placeholder={placeholder}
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
          transition: 'border-color 0.2s ease',
        }}
      />

      {showResults && searchResults.length > 0 && (
        <div
          ref={resultsRef}
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            maxHeight: '300px',
            overflowY: 'auto',
            background: '#0f0f0f',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
            zIndex: 100,
          }}
        >
          {/* Категория фильтра если есть */}
          {categoryFilter && (
            <div style={{
              padding: '10px 16px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#606060',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              borderBottom: '1px solid #1f1f1f',
            }}>
              {getCategoryLabel(categoryFilter)}
            </div>
          )}

          {searchResults.map((food, index) => (
            <div
              key={food.id}
              onClick={() => handleSelect(food)}
              onMouseEnter={() => setSelectedIndex(index)}
              style={{
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                background: index === selectedIndex ? '#1a1a1a' : 'transparent',
                borderBottom: index < searchResults.length - 1 ? '1px solid #1f1f1f' : 'none',
                transition: 'background 0.15s ease',
              }}
            >
              {/* Emoji */}
              <div style={{
                width: '44px',
                height: '44px',
                minWidth: '44px',
                background: '#1a1a1a',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
              }}>
                {food.emoji}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  lineHeight: '1.3',
                  letterSpacing: '-0.01em',
                  color: '#ffffff',
                  marginBottom: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {food.name}
                </div>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#808080',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <span>{food.calories} ккал</span>
                  <span style={{ color: '#4040400' }}>•</span>
                  <span style={{ color: '#4CAF50' }}>Б: {food.protein}г</span>
                  <span style={{ color: '#FFC107' }}>У: {food.carbs}г</span>
                  <span style={{ color: '#FF5722' }}>Ж: {food.fats}г</span>
                </div>
              </div>

              {/* Portion */}
              {food.portion && (
                <div style={{
                  padding: '4px 10px',
                  background: '#262626',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#b0b0b0',
                  whiteSpace: 'nowrap',
                }}>
                  {food.portion}
                </div>
              )}
            </div>
          ))}

          {/* Кнопка "Показать все результаты" если результатов много */}
          {searchResults.length >= 10 && (
            <div
              onClick={() => setShowResults(false)}
              style={{
                padding: '12px 16px',
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: '600',
                color: '#808080',
                cursor: 'pointer',
                borderTop: '1px solid #1f1f1f',
              }}
            >
              Показаны первые 10 результатов
            </div>
          )}
        </div>
      )}

      {/* Стрелка для открытия результатов если они есть */}
      {value && searchResults.length > 0 && !showResults && (
        <button
          onClick={() => setShowResults(true)}
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: '#606060',
            fontSize: '18px',
            cursor: 'pointer',
            padding: '4px',
          }}
        >
          ▼
        </button>
      )}
    </div>
  );
};
