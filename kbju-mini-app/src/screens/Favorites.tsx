import React, { useState, useMemo, useEffect } from 'react';
import { useUserStore } from '../hooks/useUserStore';
import { FOOD_DATABASE } from '../data/foodDatabase';

interface FavoritesProps {
  lang?: Language;
  onClose?: () => void;
}

type Language = 'ru' | 'en';

interface FavoriteMeal {
  id: string;
  name: string;
  emoji: string;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  category: string;
  dateAdded: Date;
}

export const Favorites: React.FC<FavoritesProps> = ({ lang = 'ru', onClose }) => {
  const { addMeal } = useUserStore();
  const [favorites, setFavorites] = useState<FavoriteMeal[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showCustomMeal, setShowCustomMeal] = useState(false);
  const [customMeal, setCustomMeal] = useState({
    name: '',
    emoji: '🍽️',
    calories: '',
    protein: '',
    fats: '',
    carbs: '',
    category: 'breakfast'
  });

  // Load favorites from localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('aura_favorites');
    if (savedFavorites) {
      try {
        const parsed = JSON.parse(savedFavorites);
        setFavorites(parsed.map((f: any) => ({
          ...f,
          dateAdded: new Date(f.dateAdded)
        })));
      } catch (e) {
        console.error('Failed to parse favorites:', e);
      }
    }
  }, []);

  // Save favorites to localStorage
  const saveFavorites = (newFavorites: FavoriteMeal[]) => {
    setFavorites(newFavorites);
    localStorage.setItem('aura_favorites', JSON.stringify(newFavorites));
  };

  // Categories
  const categories = [
    { id: 'all', name: 'Все', emoji: '🍽️' },
    { id: 'breakfast', name: 'Завтрак', emoji: '🍳' },
    { id: 'lunch', name: 'Обед', emoji: '🍲' },
    { id: 'dinner', name: 'Ужин', emoji: '🍽️' },
    { id: 'snack', name: 'Перекус', emoji: '🍎' },
    { id: 'custom', name: 'Свои', emoji: '⭐' },
  ];

  // Filter favorites by category
  const filteredFavorites = useMemo(() => {
    if (selectedCategory === 'all') return favorites;
    return favorites.filter(f => f.category === selectedCategory);
  }, [favorites, selectedCategory]);

  // Add to favorites from database
  const addToFavorites = (foodItem: typeof FOOD_DATABASE[0]) => {
    const newFavorite: FavoriteMeal = {
      id: `fav_${Date.now()}`,
      name: foodItem.name,
      emoji: foodItem.emoji,
      calories: foodItem.calories,
      protein: foodItem.protein,
      fats: foodItem.fats,
      carbs: foodItem.carbs,
      category: 'custom',
      dateAdded: new Date()
    };

    saveFavorites([...favorites, newFavorite]);
  };

  // Add quick meal from favorites
  const addFavoriteMeal = (favorite: FavoriteMeal, mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    addMeal({
      name: favorite.name,
      emoji: favorite.emoji,
      calories: favorite.calories,
      protein: favorite.protein,
      fats: favorite.fats,
      carbs: favorite.carbs,
      portion: 100,
      mealType,
      date: new Date()
    });
  };

  // Remove from favorites
  const removeFavorite = (id: string) => {
    const newFavorites = favorites.filter(f => f.id !== id);
    saveFavorites(newFavorites);
  };

  // Create custom meal
  const createCustomMeal = () => {
    if (!customMeal.name || !customMeal.calories) return;

    const newFavorite: FavoriteMeal = {
      id: `custom_${Date.now()}`,
      name: customMeal.name,
      emoji: customMeal.emoji,
      calories: parseFloat(customMeal.calories),
      protein: parseFloat(customMeal.protein) || 0,
      fats: parseFloat(customMeal.fats) || 0,
      carbs: parseFloat(customMeal.carbs) || 0,
      category: 'custom',
      dateAdded: new Date()
    };

    saveFavorites([...favorites, newFavorite]);
    setCustomMeal({
      name: '',
      emoji: '🍽️',
      calories: '',
      protein: '',
      fats: '',
      carbs: '',
      category: 'breakfast'
    });
    setShowCustomMeal(false);
  };

  // Popular meals from database that can be favorited
  const popularMeals = FOOD_DATABASE.filter(item =>
    item.category === 'dishes' &&
    !favorites.some(f => f.name === item.name)
  ).slice(0, 12);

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
            margin: 0,
          }}>
            Избранное
          </h1>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Custom Meal Button */}
        <button
          onClick={() => setShowCustomMeal(!showCustomMeal)}
          style={{
            width: '100%',
            padding: '16px',
            background: 'linear-gradient(135deg, #FFC107 0%, #FFB300 100%)',
            color: '#000000',
            fontWeight: '700',
            fontSize: '14px',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <span>⭐</span>
          <span>Создать свой приём пищи</span>
        </button>

        {/* Custom Meal Form */}
        {showCustomMeal && (
          <div style={{
            padding: '16px',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            marginBottom: '20px',
          }}>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '16px',
            }}>
              Новое блюдо
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#606060',
                  marginBottom: '4px',
                  display: 'block',
                }}>
                  Название
                </label>
                <input
                  type="text"
                  value={customMeal.name}
                  onChange={(e) => setCustomMeal({ ...customMeal, name: e.target.value })}
                  placeholder="Название блюда"
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#0a0a0a',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    color: '#ffffff',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#FFC107'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
                />
              </div>

              <div>
                <label style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#606060',
                  marginBottom: '4px',
                  display: 'block',
                }}>
                  Эмодзи
                </label>
                <input
                  type="text"
                  value={customMeal.emoji}
                  onChange={(e) => setCustomMeal({ ...customMeal, emoji: e.target.value })}
                  placeholder="🍽️"
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#0a0a0a',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    color: '#ffffff',
                    fontSize: '20px',
                    textAlign: 'center',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#FFC107'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
                />
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '8px',
              }}>
                {[
                  { key: 'calories', label: 'Ккал', placeholder: '200' },
                  { key: 'protein', label: 'Белки (г)', placeholder: '10' },
                  { key: 'fats', label: 'Жиры (г)', placeholder: '8' },
                  { key: 'carbs', label: 'Углев. (г)', placeholder: '30' },
                ].map((field) => (
                  <div key={field.key}>
                    <label style={{
                      fontSize: '11px',
                      fontWeight: '600',
                      color: '#606060',
                      marginBottom: '4px',
                      display: 'block',
                    }}>
                      {field.label}
                    </label>
                    <input
                      type="number"
                      value={customMeal[field.key as keyof typeof customMeal]}
                      onChange={(e) => setCustomMeal({ ...customMeal, [field.key]: e.target.value })}
                      placeholder={field.placeholder}
                      style={{
                        width: '100%',
                        padding: '10px',
                        background: '#0a0a0a',
                        border: '1px solid #1f1f1f',
                        borderRadius: '8px',
                        color: '#ffffff',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                      onFocus={(e) => e.currentTarget.style.borderColor = '#FFC107'}
                      onBlur={(e) => e.currentTarget.style.borderColor = '#1f1f1f'}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={createCustomMeal}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'linear-gradient(135deg, #FFC107 0%, #FFB300 100%)',
                  color: '#000000',
                  fontWeight: '700',
                  fontSize: '14px',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                }}
              >
                Сохранить
              </button>
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              style={{
                padding: '8px 16px',
                background: selectedCategory === category.id
                  ? '#1f1f1f'
                  : '#121212',
                border: selectedCategory === category.id
                  ? '1px solid #262626'
                  : '1px solid #1f1f1f',
                borderRadius: '20px',
                color: selectedCategory === category.id
                  ? '#ffffff'
                  : '#808080',
                fontSize: '13px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{category.emoji}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>

        {/* Favorites List */}
        {filteredFavorites.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
            marginBottom: '20px',
          }}>
            {filteredFavorites.map((favorite) => (
              <div
                key={favorite.id}
                style={{
                  padding: '14px',
                  background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
                  border: '1px solid #1f1f1f',
                  borderRadius: '12px',
                  position: 'relative',
                }}
              >
                {/* Remove Button */}
                <button
                  onClick={() => removeFavorite(favorite.id)}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'none',
                    border: 'none',
                    color: '#404040',
                    fontSize: '14px',
                    cursor: 'pointer',
                    padding: '0',
                  }}
                >
                  ×
                </button>

                {/* Emoji */}
                <div style={{
                  fontSize: '32px',
                  marginBottom: '8px',
                }}>
                  {favorite.emoji}
                </div>

                {/* Name */}
                <p style={{
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#ffffff',
                  marginBottom: '8px',
                  lineHeight: '1.3',
                }}>
                  {favorite.name}
                </p>

                {/* KBJU */}
                <div style={{
                  display: 'flex',
                  gap: '4px',
                  marginBottom: '8px',
                }}>
                  {[
                    { value: favorite.calories, label: 'ккал', color: '#ffffff' },
                    { value: favorite.protein, label: 'б', color: '#4CAF50' },
                    { value: favorite.fats, label: 'ж', color: '#FFC107' },
                    { value: favorite.carbs, label: 'у', color: '#FF5722' },
                  ].map((item) => (
                    <span
                      key={item.label}
                      style={{
                        fontSize: '10px',
                        fontWeight: '600',
                        color: item.color,
                        background: `${item.color}20`,
                        padding: '2px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      {item.value}
                    </span>
                  ))}
                </div>

                {/* Quick Add Buttons */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '4px',
                }}>
                  {[
                    { type: 'breakfast' as const, label: 'З', emoji: '🍳' },
                    { type: 'lunch' as const, label: 'О', emoji: '🍲' },
                    { type: 'dinner' as const, label: 'У', emoji: '🍽️' },
                    { type: 'snack' as const, label: 'П', emoji: '🍎' },
                  ].map((mealType) => (
                    <button
                      key={mealType.type}
                      onClick={() => addFavoriteMeal(favorite, mealType.type)}
                      style={{
                        padding: '8px',
                        background: '#0a0a0a',
                        border: '1px solid #1f1f1f',
                        borderRadius: '6px',
                        color: '#808080',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#262626';
                        e.currentTarget.style.color = '#ffffff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#1f1f1f';
                        e.currentTarget.style.color = '#808080';
                      }}
                      title={mealType.type === 'breakfast' ? 'Завтрак' :
                             mealType.type === 'lunch' ? 'Обед' :
                             mealType.type === 'dinner' ? 'Ужин' : 'Перекус'}
                    >
                      {mealType.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            background: 'linear-gradient(145deg, #121212 0%, #0a0a0a 100%)',
            border: '1px solid #1f1f1f',
            borderRadius: '14px',
            marginBottom: '20px',
          }}>
            <p style={{
              fontSize: '48px',
              marginBottom: '12px',
            }}>
              ⭐
            </p>
            <p style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#b0b0b0',
              marginBottom: '8px',
            }}>
              Пока пусто
            </p>
            <p style={{
              fontSize: '12px',
              fontWeight: '500',
              color: '#606060',
            }}>
              Добавьте любимые блюда для быстрого доступа
            </p>
          </div>
        )}

        {/* Popular Meals to Add */}
        {popularMeals.length > 0 && (
          <div>
            <p style={{
              fontSize: '15px',
              fontWeight: '600',
              color: '#ffffff',
              marginBottom: '12px',
            }}>
              Популярное
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
            }}>
              {popularMeals.map((meal) => (
                <button
                  key={meal.id}
                  onClick={() => addToFavorites(meal)}
                  style={{
                    padding: '12px',
                    background: '#121212',
                    border: '1px solid #1f1f1f',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#262626';
                    e.currentTarget.style.background = '#161616';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#1f1f1f';
                    e.currentTarget.style.background = '#121212';
                  }}
                >
                  <span style={{ fontSize: '24px' }}>{meal.emoji}</span>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '500',
                    color: '#b0b0b0',
                    textAlign: 'center',
                    lineHeight: '1.2',
                  }}>
                    {meal.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
