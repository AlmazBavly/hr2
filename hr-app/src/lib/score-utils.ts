/**
 * Утилиты для работы с оценками (1-4 балла)
 * Согласно рекомендациям UI/UX дизайнера
 */

export interface ScoreInfo {
  color: string
  label: string
  description: string
  bgColor: string
  textColor: string
}

/**
 * Получить информацию об оценке на основе значения (1-4)
 * Согласно спецификации: проценты с цветовым кодированием
 */
export function getScoreInfo(score: number): ScoreInfo {
  const percentage = getScorePercentage(score)
  
  // 90-100% (3.6-4.0 баллов) → 🟢 ИДЕАЛЬНО ПОДХОДИТ
  if (percentage >= 90) {
    return {
      color: 'hsl(var(--score-excellent))',
      label: 'Отлично подходит',
      description: 'Кандидат идеально соответствует требованиям',
      bgColor: 'bg-green-50 dark:bg-green-950/20',
      textColor: 'text-green-700 dark:text-green-400',
    }
  }
  // 80-89% (3.2-3.5 баллов) → 🟢 ХОРОШО ПОДХОДИТ
  else if (percentage >= 80) {
    return {
      color: 'hsl(var(--score-good))',
      label: 'Хорошо подходит',
      description: 'Кандидат хорошо соответствует требованиям',
      bgColor: 'bg-green-50 dark:bg-green-950/20',
      textColor: 'text-green-600 dark:text-green-400',
    }
  }
  // 70-79% (2.8-3.1 баллов) → 🟡 ПОДХОДИТ
  else if (percentage >= 70) {
    return {
      color: 'hsl(var(--score-warning))',
      label: 'Подходит',
      description: 'Кандидат соответствует минимальным требованиям',
      bgColor: 'bg-yellow-50 dark:bg-yellow-950/20',
      textColor: 'text-yellow-700 dark:text-yellow-400',
    }
  }
  // 60-69% (2.4-2.7 баллов) → 🟠 ВОЗМОЖНО ПОДХОДИТ
  else if (percentage >= 60) {
    return {
      color: 'hsl(var(--score-warning))',
      label: 'Возможно подходит',
      description: 'Требуются дополнительные проверки',
      bgColor: 'bg-orange-50 dark:bg-orange-950/20',
      textColor: 'text-orange-700 dark:text-orange-400',
    }
  }
  // < 60% (< 2.4 баллов) → 🔴 НЕ ПОДХОДИТ
  else {
    return {
      color: 'hsl(var(--score-low))',
      label: 'Не подходит',
      description: 'Кандидат не соответствует требованиям',
      bgColor: 'bg-red-50 dark:bg-red-950/20',
      textColor: 'text-red-700 dark:text-red-400',
    }
  }
}

/**
 * Получить процент заполнения для кругового индикатора
 */
export function getScorePercentage(score: number): number {
  // Оценка 1-4 → процент 0-100%
  return (score / 4) * 100
}

/**
 * Получить цвет для Tailwind классов
 */
export function getScoreColorClass(score: number): string {
  const percentage = getScorePercentage(score)
  if (percentage >= 90) return 'text-score-excellent'
  if (percentage >= 80) return 'text-score-good'
  if (percentage >= 70) return 'text-score-warning'
  if (percentage >= 60) return 'text-orange-600'
  return 'text-score-low'
}

/**
 * Получить звезды для визуализации оценки
 * Согласно спецификации: 90-100% → ⭐⭐⭐⭐⭐, 80-89% → ⭐⭐⭐⭐, и т.д.
 */
export function getScoreStars(score: number): string {
  const percentage = getScorePercentage(score)
  if (percentage >= 90) return '⭐⭐⭐⭐⭐'
  if (percentage >= 80) return '⭐⭐⭐⭐'
  if (percentage >= 70) return '⭐⭐⭐'
  if (percentage >= 60) return '⭐⭐'
  return '⭐'
}

