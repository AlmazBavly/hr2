'use client'

import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2, TrendingUp, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MotivationalMessageProps {
  type: 'step-completed' | 'progress-update' | 'welcome-back'
  message: string
  progress?: number
  remainingSteps?: number
  className?: string
}

const messages = {
  'step-completed': {
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-950/20',
    borderColor: 'border-green-200 dark:border-green-800',
  },
  'progress-update': {
    icon: TrendingUp,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/20',
  },
  'welcome-back': {
    icon: Sparkles,
    color: 'text-accent',
    bgColor: 'bg-accent/10',
    borderColor: 'border-accent/20',
  },
}

export function MotivationalMessage({
  type,
  message,
  progress,
  remainingSteps,
  className,
}: MotivationalMessageProps) {
  const config = messages[type]
  const Icon = config.icon

  return (
    <Card className={cn(
      'border-2',
      config.bgColor,
      config.borderColor,
      className
    )}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn(
            'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
            config.bgColor
          )}>
            <Icon className={cn('w-5 h-5', config.color)} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground mb-1">
              {message}
            </p>
            {progress !== undefined && (
              <div className="text-xs text-muted-foreground">
                Прогресс: {Math.round(progress)}%
              </div>
            )}
            {remainingSteps !== undefined && remainingSteps > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                Осталось разделов: {remainingSteps}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

