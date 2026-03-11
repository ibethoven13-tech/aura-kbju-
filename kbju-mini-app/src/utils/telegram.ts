import WebApp from '@twa-dev/sdk';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

// Initialize Telegram WebApp
export function initTelegramApp() {
  try {
    WebApp.ready();
    WebApp.expand();

    // Set theme based on system
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');

    // Setup main button
    WebApp.MainButton.setText('📊 Открыть профиль');
    WebApp.MainButton.onClick(() => {
      const event = new CustomEvent('navigateToProfile');
      window.dispatchEvent(event);
    });

    // Setup back button
    WebApp.BackButton.show();
    WebApp.BackButton.onClick(() => {
      history.back();
    });

    console.log('Telegram WebApp initialized');
  } catch (error) {
    console.error('Failed to init Telegram WebApp:', error);
  }
}

// Authenticate user with backend
export async function authenticateUser(): Promise<any> {
  try {
    const initData = WebApp.initData;
    const userId = WebApp.initDataUnsafe?.user?.id;

    if (!initData || !userId) {
      console.error('No Telegram init data available');
      return null;
    }

    const response = await fetch(`${BACKEND_URL}/api/auth/telegram`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        initData,
        userId: userId.toString()
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('User authenticated:', data);
      return data.user;
    } else {
      console.error('Authentication failed:', response.status);
      return null;
    }
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

// Send meal to backend
export async function sendMealToBackend(meal: any): Promise<any> {
  try {
    const userId = WebApp.initDataUnsafe?.user?.id;

    if (!userId) {
      console.warn('No user ID, skipping backend sync');
      return null;
    }

    const response = await fetch(`${BACKEND_URL}/api/meals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: userId.toString(),
        meal: {
          ...meal,
          date: new Date().toISOString()
        }
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Meal synced to backend:', data);
      return data;
    }
  } catch (error) {
    console.error('Failed to sync meal to backend:', error);
    return null;
  }
}

// Save user profile
export async function saveUserProfileToBackend(profile: any): Promise<boolean> {
  try {
    const userId = WebApp.initDataUnsafe?.user?.id;

    if (!userId) return false;

    const response = await fetch(`${BACKEND_URL}/api/user/profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: userId.toString(),
        profile
      })
    });

    if (response.ok) {
      console.log('Profile saved to backend');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to save profile:', error);
    return false;
  }
}

// Get user data from backend
export async function getUserDataFromBackend(): Promise<any> {
  try {
    const userId = WebApp.initDataUnsafe?.user?.id;

    if (!userId) return null;

    const response = await fetch(`${BACKEND_URL}/api/user/${userId.toString()}`);

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (error) {
    console.error('Failed to fetch user data:', error);
    return null;
  }
}

// Get stats from backend
export async function getStatsFromBackend(): Promise<any> {
  try {
    const userId = WebApp.initDataUnsafe?.user?.id;

    if (!userId) return null;

    const response = await fetch(`${BACKEND_URL}/api/user/${userId.toString()}/stats`);

    if (response.ok) {
      const data = await response.json();
      return data.stats;
    }
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    return null;
  }
}

// Show Telegram popup notification
export function showTelegramPopup(message: string, title: string = 'Уведомление') {
  WebApp.showPopup({
    title,
    message,
    buttons: [
      { text: 'OK', type: 'default' }
    ]
  });
}

// Show main button
export function showMainButton(text: string, onClick: () => void) {
  WebApp.MainButton.setText(text);
  WebApp.MainButton.onClick(onClick);
  WebApp.MainButton.show();
}

// Hide main button
export function hideMainButton() {
  WebApp.MainButton.hide();
}

// Setup back button
export function setupBackButton(onClick: () => void) {
  WebApp.BackButton.show();
  WebApp.BackButton.onClick(onClick);
}

// Hide back button
export function hideBackButton() {
  WebApp.BackButton.hide();
}

// Setup haptic feedback
export function hapticFeedback(type: 'light' | 'medium' | 'heavy' | 'error' | 'success' = 'light') {
  try {
    if (WebApp.HapticFeedback) {
      switch (type) {
        case 'light':
          WebApp.HapticFeedback.impactOccurred('light');
          break;
        case 'medium':
          WebApp.HapticFeedback.impactOccurred('medium');
          break;
        case 'heavy':
          WebApp.HapticFeedback.impactOccurred('heavy');
          break;
        case 'error':
          WebApp.HapticFeedback.notificationOccurred('error');
          break;
        case 'success':
          WebApp.HapticFeedback.notificationOccurred('success');
          break;
      }
    }
  } catch (error) {
    console.log('Haptic feedback not available');
  }
}

// Show native alert
export function showAlert(message: string) {
  WebApp.showAlert(message);
}

// Close Mini App
export function closeMiniApp() {
  WebApp.close();
}

// Ready for display
export function readyForDisplay() {
  WebApp.ready();
}

// Expand Mini App
export function expandMiniApp() {
  WebApp.expand();
}

// Get user info
export function getUserInfo() {
  return WebApp.initDataUnsafe;
}

// Get platform
export function getPlatform() {
  return WebApp.platform;
}

// Check if in Telegram
export function isInTelegram() {
  return WebApp.initDataUnsafe !== undefined;
}

// Setup header color
export function setHeaderColor(color: string) {
  try {
    WebApp.setHeaderColor(color as any);
  } catch (e) {
    console.log('setHeaderColor not available');
  }
}

// Set background color
export function setBackgroundColor(color: string) {
  try {
    WebApp.setBackgroundColor(color as any);
  } catch (e) {
    console.log('setBackgroundColor not available');
  }
}

// Enable closing confirmation
export function enableClosingConfirmation() {
  WebApp.BackButton.show();
}

// Scan QR code (for camera feature)
export async function scanQRCode(): Promise<string | null> {
  try {
    const result = await WebApp.showPopup({
      message: 'Сканируйте штрих-код продукта',
      buttons: [
        { id: 'cancel', type: 'cancel' }
      ]
    });

    // This would need custom camera implementation
    return null;
  } catch (error) {
    console.error('QR scan failed:', error);
    return null;
  }
}

// Invoice (for payments)
export function showInvoice(invoiceUrl: string) {
  WebApp.openInvoice(invoiceUrl, (status: string) => {
    if (status === 'paid') {
      // Payment successful
      showTelegramPopup('✅ Оплата прошла успешно!', 'Премиум активирован');
    } else if (status === 'cancelled') {
      showTelegramPopup('❌ Оплата отменена', 'Попробуйте еще раз');
    }
  });
}

// Setup scan QR popup
export function setupScanQRPopup(callback: (data: string) => void) {
  WebApp.showPopup({
    message: 'Сканируйте штрих-код или выберите из базы',
    buttons: [
      { id: 'cancel', type: 'cancel' }
    ]
  });
}

// Get version
export function getVersion() {
  return WebApp.version;
}

// Expand to full height
export function expand() {
  WebApp.expand();
}

// Close on confirmation
export function closeOnConfirmation() {
  WebApp.BackButton.show();
  WebApp.BackButton.onClick(() => {
    WebApp.showPopup({
      message: 'Вы уверены, что хотите выйти?',
      buttons: [
        { id: 'cancel', type: 'cancel' },
        { id: 'confirm', type: 'default', text: 'Выйти' } as any
      ]
    });
  });
}

export default {
  initTelegramApp,
  authenticateUser,
  sendMealToBackend,
  saveUserProfileToBackend,
  getUserDataFromBackend,
  getStatsFromBackend,
  showTelegramPopup,
  showMainButton,
  hideMainButton,
  setupBackButton,
  hideBackButton,
  hapticFeedback,
  showAlert,
  closeMiniApp,
  readyForDisplay,
  expandMiniApp,
  getUserInfo,
  getPlatform,
  isInTelegram,
  setHeaderColor,
  setBackgroundColor,
  enableClosingConfirmation,
  scanQRCode,
  showInvoice,
  setupScanQRPopup,
  getVersion,
  expand,
  closeOnConfirmation
};
