'use client'

import { getScoreInfo, getScorePercentage } from '@/lib/score-utils'
import { cn } from '@/lib/utils'
import { HelpCircle } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface ScoreRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  showTooltip?: boolean
  className?: string
}

const sizeConfig = {
  sm: {
    ring: 40,
    stroke: 4,
    fontSize: 'text-xs', // Уменьшено для лучшего вписывания в круг 40px
    labelSize: 'text-xs',
  },
  md: {
    ring: 64,
    stroke: 6,
    fontSize: 'text-lg', // Оптимизировано для круга 64px
    labelSize: 'text-sm',
  },
  lg: {
    ring: 80,
    stroke: 8,
    fontSize: 'text-xl', // Оптимизировано для круга 80px
    labelSize: 'text-base',
  },
}

export function ScoreRing({
  score,
  size = 'md',
  showLabel = true,
  showTooltip = true,
  className,
}: ScoreRingProps) {
  const config = sizeConfig[size]
  const scoreInfo = getScoreInfo(score)
  const percentage = getScorePercentage(score)
  const radius = (config.ring - config.stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  const content = (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={config.ring}
        height={config.ring}
        className="transform -rotate-90"
      >
        {/* Фоновый круг */}
        <circle
          cx={config.ring / 2}
          cy={config.ring / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={config.stroke}
          className="text-muted"
          opacity={0.2}
        />
        {/* Прогресс круг */}
        <circle
          cx={config.ring / 2}
          cy={config.ring / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={config.stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={scoreInfo.textColor}
          style={{
            transition: 'stroke-dashoffset 0.5s ease-in-out',
          }}
        />
      </svg>
      {/* Центральный текст - только проценты */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn('font-bold tabular-nums', config.fontSize, scoreInfo.textColor)}>
          {percentage.toFixed(0)}%
        </span>
      </div>
    </div>
  )

  if (showTooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-flex items-center gap-1 cursor-help">
              {content}
              <HelpCircle className="h-3 w-3 text-muted-foreground" />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p className="font-semibold">{scoreInfo.label}</p>
              <p className="text-xs text-muted-foreground">{scoreInfo.description}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Оценка {percentage}% означает, что кандидат подходит по критериям этой вакансии
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return content
}

