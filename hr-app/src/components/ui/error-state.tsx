'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle, RefreshCw, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  onContactSupport?: () => void
  supportHref?: string
  className?: string
}

export function ErrorState({
  title = 'Не удалось загрузить данные',
  description = 'Произошла ошибка при загрузке. Пожалуйста, попробуйте обновить страницу.',
  onRetry,
  onContactSupport,
  supportHref,
  className,
}: ErrorStateProps) {
  return (
    <Card className={cn('border-destructive/20', className)}>
      <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
        <div className="flex gap-3">
          {onRetry && (
            <Button onClick={onRetry} variant="outline" aria-label="Попробовать загрузить данные снова">
              <RefreshCw className="w-4 h-4 mr-2" />
              Попробовать снова
            </Button>
          )}
          {onContactSupport && (
            <Button onClick={onContactSupport} variant="ghost" aria-label="Связаться с поддержкой">
              <HelpCircle className="w-4 h-4 mr-2" />
              Связаться с поддержкой
            </Button>
          )}
          {supportHref && !onContactSupport && (
            <Link href={supportHref}>
              <Button variant="ghost" aria-label="Связаться с поддержкой">
                <HelpCircle className="w-4 h-4 mr-2" />
                Связаться с поддержкой
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

