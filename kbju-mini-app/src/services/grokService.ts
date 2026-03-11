// GROK (xAI) Integration Service

// Telegram WebApp type declaration (consistent with telegramPaymentService)
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        showPopup: (params: {
          title: string;
          message: string;
          buttons: Array<{ id: string; type: string; text: string }>;
        }) => void;
        openInvoice: (url: string, callback: (status: string) => void) => void;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
          start_param?: string;
        };
      };
    };
  }
}

export interface FoodRecognitionResult {
  name: string;
  emoji: string;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  confidence: number;
}

/**
 * Analyze food image using GROK API
 * Requires xAI API key - users need to provide their own key
 */
export async function analyzeFoodWithGrok(
  imageData: string, // base64 encoded image
  apiKey: string
): Promise<FoodRecognitionResult> {
  const prompt = `Analyze this food image and provide ONLY a JSON response with this exact structure:
{
  "name": "food name in Russian",
  "emoji": "appropriate food emoji",
  "calories": number per 100g,
  "proteins": grams per 100g,
  "fats": grams per 100g,
  "carbs": grams per 100g,
  "confidence": 0-100
}

Estimate portion size as typically served (e.g., "250g plate"). Be specific and accurate. Return ONLY the JSON, no additional text.`;

  try {
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'grok-vision-beta',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageData,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      throw new Error(`GROK API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in GROK response');
    }

    const result = JSON.parse(jsonMatch[0]);

    return {
      name: result.name || 'Неизвестное блюдо',
      emoji: result.emoji || '🍽️',
      calories: Math.round(result.calories || 0),
      proteins: Math.round(result.protein || 0),
      fats: Math.round(result.fats || 0),
      carbs: Math.round(result.carbs || 0),
      confidence: Math.min(100, Math.max(0, result.confidence || 50)),
    };
  } catch (error) {
    console.error('GROK API error:', error);
    throw error;
  }
}

/**
 * Capture photo from Telegram WebApp
 */
export function capturePhotoFromTelegram(): Promise<string> {
  return new Promise((resolve, reject) => {
    // For now, use direct file input approach
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve(event.target?.result as string);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      } else {
        reject(new Error('No file selected'));
      }
    };

    input.click();
  });
}

/**
 * Mock food recognition for testing/demo
 */
export function mockFoodRecognition(): FoodRecognitionResult {
  const mockMeals = [
    {
      name: 'Гречка с курицей',
      emoji: '🍝',
      calories: 280,
      proteins: 24,
      fats: 8,
      carbs: 35,
      confidence: 94,
    },
    {
      name: 'Овсянка с ягодами',
      emoji: '🥣',
      calories: 180,
      proteins: 6,
      fats: 4,
      carbs: 35,
      confidence: 91,
    },
    {
      name: 'Салат Цезарь',
      emoji: '🥗',
      calories: 350,
      proteins: 18,
      fats: 22,
      carbs: 15,
      confidence: 89,
    },
    {
      name: 'Котлета с рисом',
      emoji: '🍛',
      calories: 420,
      proteins: 20,
      fats: 18,
      carbs: 42,
      confidence: 87,
    },
    {
      name: 'Сендвич с тунцом',
      emoji: '🥪',
      calories: 380,
      proteins: 28,
      fats: 14,
      carbs: 32,
      confidence: 92,
    },
  ];

  return mockMeals[Math.floor(Math.random() * mockMeals.length)];
}
