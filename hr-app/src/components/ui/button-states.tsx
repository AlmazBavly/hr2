'use client'

import { Button } from '@/components/ui/button'
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes } from 'react'

export type ButtonState = 'default' | 'loading' | 'success' | 'error' | 'disabled'

interface ButtonWithStatesProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> {
  state?: ButtonState
  loadingText?: string
  successText?: string
  errorText?: string
  disabledText?: string
  children: React.ReactNode
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function ButtonWithStates({
  state = 'default',
  loadingText,
  successText,
  errorText,
  disabledText,
  children,
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonWithStatesProps) {
  const isDisabled = state === 'disabled' || state === 'loading'

  const getContent = () => {
    switch (state) {
      case 'loading':
        return (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {loadingText || children}
          </>
        )
      case 'success':
        return (
          <>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            {successText || 'Готово!'}
          </>
        )
      case 'error':
        return (
          <>
            <AlertCircle className="w-4 h-4 mr-2" />
            {errorText || 'Ошибка. Попробуйте снова'}
          </>
        )
      case 'disabled':
        return disabledText || children
      default:
        return children
    }
  }

  const getVariant = () => {
    if (state === 'error') return 'destructive'
    if (state === 'success') return 'default'
    return variant
  }

  return (
    <Button
      variant={getVariant()}
      size={size}
      disabled={isDisabled}
      className={cn(
        state === 'disabled' && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {getContent()}
    </Button>
  )
}

