import { useAuthStore } from '@/store/auth'
import { createLocalDemoSession } from '@/app/demo/actions'

// Демо пользователи для тестирования (без аутентификации)
const demoUsers = {
  candidate: {
    id: 'demo-candidate-123',
    email: 'demo.candidate@talentmatch.local',
    userType: 'candidate' as const,
    name: 'Иван Кандидатов',
  },
  employer: {
    id: 'demo-employer-123',
    email: 'demo.employer@talentmatch.local',
    userType: 'employer' as const,
    name: 'ООО ТехноПрогресс',
  }
}

/**
 * Функция для быстрого входа под демо-пользователем
 * Работает напрямую без аутентификации через API
 * Используется только для тестирования интерфейса личных кабинетов
 */
export function loginAsTestUser(userType: 'candidate' | 'employer') {
  if (process.env.NEXT_PUBLIC_ENABLE_DEMO !== 'true' || process.env.NEXT_PUBLIC_PERSISTENT_DEMO === 'true') return null
  const user = demoUsers[userType]
  if (user) {
    const { setUser } = useAuthStore.getState()
    setUser(user)
    // Сохраняем специальный токен для демо-режима
    localStorage.setItem('token', 'demo-token-no-auth')
    sessionStorage.removeItem('refreshToken')
    localStorage.setItem('demo-mode', 'true')
    localStorage.setItem('demo-user-type', userType)
    return user
  }
  return null
}

/**
 * Проверка, находится ли пользователь в демо-режиме
 */
export function isDemoMode(): boolean {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_ENABLE_DEMO !== 'true' ||
      process.env.NEXT_PUBLIC_PERSISTENT_DEMO === 'true') return false
  return localStorage.getItem('token') === 'demo-token-no-auth'
}

/**
 * Выход из демо-режима
 */
export function logoutDemo() {
  localStorage.removeItem('demo-mode')
  localStorage.removeItem('demo-user-type')
  const { logout } = useAuthStore.getState()
  logout()
}

export async function signInToDemo(role: 'candidate' | 'employer') {
  if (process.env.NEXT_PUBLIC_ENABLE_DEMO !== 'true') return false
  if (process.env.NEXT_PUBLIC_PERSISTENT_DEMO !== 'true') return !!loginAsTestUser(role)

  const session = await createLocalDemoSession(role)
  if (!session) return false

  const { token, refreshToken, user } = session
  localStorage.setItem('token', token)
  sessionStorage.setItem('refreshToken', refreshToken)
  localStorage.removeItem('demo-mode')
  localStorage.removeItem('demo-user-type')
  useAuthStore.getState().setUser({ ...user, userType: role })
  return true
}
