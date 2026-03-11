import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeTheme } from './hooks/useThemeStore'
import { initTelegramApp, authenticateUser, getUserDataFromBackend } from './utils/telegram'
import { useUserStore } from './hooks/useUserStore'

// Инициализируем тему перед рендером
initializeTheme()

// Инициализируем Telegram WebApp и загружаем данные пользователя
const initializeApp = async () => {
  try {
    // Инициализируем Telegram WebApp SDK
    initTelegramApp()

    // Проверяем, запущено ли приложение в Telegram
    const isInTelegram = window.Telegram?.WebApp?.initDataUnsafe !== undefined

    if (isInTelegram) {
      console.log('App is running in Telegram')

      // Аутентифицируем пользователя и загружаем данные с backend
      const authUser = await authenticateUser()
      if (authUser) {
        console.log('User authenticated:', authUser)

        // Загружаем полные данные пользователя с backend
        const backendData = await getUserDataFromBackend()
        if (backendData) {
          const { setUserFromBackend } = useUserStore.getState()

          // Обновляем store данными из backend
          setUserFromBackend({
            telegramId: backendData.user.telegramId,
            username: backendData.user.username,
            firstName: backendData.user.firstName,
            profile: backendData.user.profile,
            onboarded: backendData.user.onboarded,
            subscriptionStatus: backendData.subscriptionStatus,
            gamification: backendData.gamification,
            stats: backendData.stats
          })

          console.log('User data loaded from backend')
        }
      } else {
        console.log('Authentication failed or user not found')
      }
    } else {
      console.log('App is running in browser mode (dev mode)')
    }
  } catch (error) {
    console.error('Failed to initialize app:', error)
  }
}

// Инициализируем приложение
initializeApp()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
