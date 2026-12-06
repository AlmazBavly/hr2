'use client'

import { useState, useRef, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Check, X, Edit2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InlineEditFieldProps {
  label: string
  value: string
  onSave: (value: string) => Promise<void>
  type?: 'text' | 'email' | 'tel' | 'textarea'
  placeholder?: string
  validation?: (value: string) => string | null
  disabled?: boolean
  className?: string
  required?: boolean
}

export function InlineEditField({
  label,
  value,
  onSave,
  type = 'text',
  placeholder,
  validation,
  disabled = false,
  className,
  required = false,
}: InlineEditFieldProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      if (type === 'textarea') {
        inputRef.current.select()
      }
    }
  }, [isEditing, type])

  useEffect(() => {
    setEditValue(value)
  }, [value])

  const handleStartEdit = () => {
    if (disabled) return
    setEditValue(value)
    setError(null)
    setIsEditing(true)
  }

  const handleCancel = () => {
    setEditValue(value)
    setError(null)
    setIsEditing(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value
    setEditValue(newValue)

    // Валидация в реальном времени
    if (validation) {
      const validationError = validation(newValue)
      setError(validationError)
    }

    // Простая валидация required
    if (required && !newValue.trim()) {
      setError('Это поле обязательно для заполнения')
    } else if (required && !newValue.trim()) {
      setError(null)
    }
  }

  const handleSave = async () => {
    // Финальная валидация
    if (required && !editValue.trim()) {
      setError('Это поле обязательно для заполнения')
      return
    }

    if (validation) {
      const validationError = validation(editValue)
      if (validationError) {
        setError(validationError)
        return
      }
    }

    if (editValue === value) {
      setIsEditing(false)
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      await onSave(editValue)
      setIsEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при сохранении')
    } finally {
      setIsSaving(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && type !== 'textarea' && !e.shiftKey) {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (!isEditing) {
    return (
      <div className={cn('space-y-2', className)}>
        <label className="text-sm font-medium text-muted-foreground">{label}</label>
        <div className="flex items-center justify-between group">
          <div className="flex-1">
            <p className={cn(
              'text-base',
              !value && 'text-muted-foreground italic'
            )}>
              {value || placeholder || 'Не указано'}
            </p>
          </div>
          {!disabled && (
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
              onClick={handleStartEdit}
              type="button"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    )
  }

  const InputComponent = type === 'textarea' ? Textarea : Input

  return (
    <div className={cn('space-y-2', className)}>
      <label className="text-sm font-medium">{label}</label>
      <div className="space-y-2">
        <div className="relative">
          <InputComponent
            ref={(element: HTMLInputElement | HTMLTextAreaElement | null) => { inputRef.current = element }}
            type={type}
            value={editValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isSaving}
            className={cn(error && 'border-destructive')}
            aria-invalid={!!error}
            aria-describedby={error ? `${label}-error` : undefined}
          />
          {error && (
            <p id={`${label}-error`} className="text-sm text-destructive mt-1" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSave}
            disabled={isSaving || !!error || (required && !editValue.trim())}
            type="button"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Сохранение...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Сохранить
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            disabled={isSaving}
            type="button"
          >
            <X className="h-4 w-4 mr-2" />
            Отмена
          </Button>
        </div>
      </div>
    </div>
  )
}

