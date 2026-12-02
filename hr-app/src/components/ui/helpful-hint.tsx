'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X, Lightbulb } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HelpfulHintProps {
  id: string // Уникальный ID для сохранения состояния в localStorage
  title?: string
  message: string
  className?: string
  variant?: 'default' | 'info' | 'success' | 'warning'
}

export function HelpfulHint({
  id,
  title,
  message,
  className,
  variant = 'default',
}: HelpfulHintProps) {
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsDismissed(localStorage.getItem(`hint-dismissed-${id}`) === 'true')
    }, 0)
    return () => clearTimeout(timer)
  }, [id])

  const handleDismiss = () => {
    setIsDismissed(true)
    localStorage.setItem(`hint-dismissed-${id}`, 'true')
  }

  if (isDismissed) {
    return null
  }

  const variantStyles = {
    default: 'bg-primary/10 border-primary/20 text-primary-foreground',
    info: 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100',
    success: 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100',
    warning: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100',
  }

  return (
    <Card className={cn('border-2', variantStyles[variant], className)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="flex-1">
            {title && (
              <h4 className="text-sm font-semibold mb-1">{title}</h4>
            )}
            <p className="text-sm">{message}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 flex-shrink-0"
            onClick={handleDismiss}
            aria-label="Закрыть подсказку"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

