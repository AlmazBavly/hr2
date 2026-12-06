'use client'

import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Camera, Upload, X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/toast'

interface AvatarUploadProps {
  currentAvatarUrl?: string
  fallbackText: string
  onUpload: (file: File) => Promise<string>
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

const sizeClasses = {
  sm: 'h-16 w-16',
  md: 'h-24 w-24',
  lg: 'h-32 w-32',
}

export function AvatarUpload({
  currentAvatarUrl,
  fallbackText,
  onUpload,
  size = 'lg',
  disabled = false,
}: AvatarUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentAvatarUrl)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragEnter = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (disabled) return

    const file = e.dataTransfer.files[0]
    if (file) {
      await handleFile(file)
    }
  }

  const handleFileInput = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      await handleFile(file)
    }
  }

  const handleFile = async (file: File) => {
    // Валидация типа файла
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Неверный формат файла',
        description: 'Пожалуйста, загрузите изображение',
        variant: 'destructive',
      })
      return
    }

    // Валидация размера (максимум 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'Файл слишком большой',
        description: 'Максимальный размер: 5MB',
        variant: 'destructive',
      })
      return
    }

    setIsUploading(true)

    try {
      // Показываем превью сразу
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)

      // Загружаем на сервер
      const url = await onUpload(file)
      setPreviewUrl(url)
      
      toast({
        title: 'Фото обновлено',
        description: 'Ваше фото успешно загружено',
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: 'Ошибка загрузки',
        description: error instanceof Error ? error.message : 'Не удалось загрузить фото',
        variant: 'destructive',
      })
      setPreviewUrl(currentAvatarUrl)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleRemove = () => {
    setPreviewUrl(undefined)
    toast({
      title: 'Фото удалено',
      description: 'Фото будет удалено после сохранения',
    })
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={cn(
          'relative group',
          sizeClasses[size],
          isDragging && 'ring-2 ring-primary ring-offset-2',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Avatar className={cn('h-full w-full', sizeClasses[size])}>
          <AvatarImage src={previewUrl} alt="Avatar" />
          <AvatarFallback className="text-lg">
            {fallbackText}
          </AvatarFallback>
        </Avatar>

        {!disabled && (
          <>
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center">
              <Camera className="h-6 w-6 text-white" />
            </div>

            {previewUrl && (
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handleRemove}
                type="button"
              >
                <X className="h-3 w-3" />
              </Button>
            )}

            {isUploading && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              </div>
            )}
          </>
        )}
      </div>

      {!disabled && (
        <div className="flex flex-col gap-2 items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
            disabled={isUploading}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            type="button"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Загрузка...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                {previewUrl ? 'Изменить фото' : 'Загрузить фото'}
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground text-center max-w-xs">
            Перетащите изображение сюда или нажмите для выбора
            <br />
            JPG, PNG, до 5MB
          </p>
        </div>
      )}
    </div>
  )
}

