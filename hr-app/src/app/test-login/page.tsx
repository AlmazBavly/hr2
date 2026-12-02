'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Редирект со старой страницы test-login на новую /demo
 * Эта страница сохранена для обратной совместимости
 */
export default function TestLoginPage() {
  const router = useRouter()

  useEffect(() => {
    // Перенаправляем на новую страницу демо-входа
    router.replace('/demo')
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground">Перенаправление...</p>
    </div>
  )
}
