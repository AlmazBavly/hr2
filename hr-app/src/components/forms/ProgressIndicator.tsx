'use client'

import { CheckCircle2, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Step {
  id: string
  label: string
  completed?: boolean
}

interface ProgressIndicatorProps {
  steps: Step[]
  currentStep: number
  className?: string
}

export function ProgressIndicator({ steps, currentStep, className }: ProgressIndicatorProps) {
  const completedCount = steps.filter(s => s.completed).length
  const progressPercentage = (completedCount / steps.length) * 100

  return (
    <div className={cn('w-full', className)}>
      {/* Процент готовности */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-medium text-foreground">
          Прогресс заполнения
        </div>
        <div className="text-sm font-bold text-primary">
          {Math.round(progressPercentage)}%
        </div>
      </div>

      {/* Прогресс-бар */}
      <div className="w-full h-2 bg-muted rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-gradient-primary transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Шаги */}
      <div className="relative flex items-center justify-between">
        {/* Линия между шагами */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted -z-10" />
        <div 
          className="absolute top-5 left-0 h-0.5 bg-green-500 transition-all duration-500 -z-10"
          style={{ width: `${(completedCount / (steps.length - 1)) * 100}%` }}
        />
        
        {steps.map((step, index) => {
          const isCompleted = step.completed || index < currentStep
          const isCurrent = index === currentStep

          return (
            <div key={step.id} className="flex-1 flex flex-col items-center relative z-10">
              {/* Иконка шага */}
              <div className="relative mb-2">
                {isCompleted ? (
                  <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                ) : isCurrent ? (
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center ring-4 ring-primary/20">
                    <Circle className="w-6 h-6 text-primary-foreground fill-primary-foreground" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <Circle className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Название шага */}
              <div className="text-center">
                <div
                  className={cn(
                    'text-xs font-medium',
                    isCurrent ? 'text-primary' : isCompleted ? 'text-green-600' : 'text-muted-foreground'
                  )}
                >
                  {step.label}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

