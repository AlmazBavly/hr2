'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react'
import { getScoreInfo, getScorePercentage } from '@/lib/score-utils'
import { cn } from '@/lib/utils'

interface CriteriaScore {
  criteriaId: string
  criteriaName: string
  category: string
  score: number
  comment: string
  importance?: number
  isRequired?: boolean
}

interface MatchBreakdownProps {
  score: number
  criteriaScores?: CriteriaScore[]
  className?: string
  userType?: 'candidate' | 'employer'
}

export function MatchBreakdown({ score, criteriaScores = [], className, userType = 'candidate' }: MatchBreakdownProps) {
  const scoreInfo = getScoreInfo(score)
  const scorePercentage = Math.round(getScorePercentage(score))

  const getCriteriaIcon = (criteriaScore: number, isRequired?: boolean) => {
    if (isRequired && criteriaScore === 1) {
      return <XCircle className="h-4 w-4 text-destructive" />
    }
    if (criteriaScore >= 3) {
      return <CheckCircle2 className="h-4 w-4 text-green-500" />
    }
    if (criteriaScore >= 2) {
      return <AlertTriangle className="h-4 w-4 text-amber-500" />
    }
    return <XCircle className="h-4 w-4 text-gray-400" />
  }

  const getCriteriaColor = (criteriaScore: number, isRequired?: boolean) => {
    if (isRequired && criteriaScore === 1) {
      return 'border-destructive bg-destructive/5'
    }
    if (criteriaScore >= 3) {
      return 'border-green-500 bg-green-50 dark:bg-green-950/20'
    }
    if (criteriaScore >= 2) {
      return 'border-amber-500 bg-amber-50 dark:bg-amber-950/20'
    }
    return 'border-gray-300 bg-gray-50 dark:bg-gray-800'
  }

  const getImportanceLabel = (importance?: number) => {
    if (!importance) return ''
    if (importance === 4) return 'Критический'
    if (importance === 3) return 'Важный'
    if (importance === 2) return 'Желательный'
    return 'Низкий'
  }

  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="h-5 w-5" />
          Анализ совпадения
        </CardTitle>
        <CardDescription>
          Детальная разбивка оценки по каждому критерию
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Итоговая оценка */}
        <div className={cn(
          'p-4 rounded-lg border-2',
          scoreInfo.bgColor,
          scoreInfo.textColor,
          'border-current'
        )}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-1">Итоговая оценка</p>
              <p className="text-xs opacity-80">{scoreInfo.description}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tabular-nums">
                {userType === 'candidate' ? `${scorePercentage}%` : `${score.toFixed(1)} / 4.0`}
              </p>
              <Badge variant="outline" className="mt-1 border-current">
                {scoreInfo.label}
              </Badge>
            </div>
          </div>
        </div>

        {/* Детали по критериям */}
        {criteriaScores.length > 0 ? (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Оценка по критериям:</h4>
            <div className="space-y-2">
              {criteriaScores.map((criteria) => (
                <div
                  key={criteria.criteriaId}
                  className={cn(
                    'rounded-lg border p-3',
                    getCriteriaColor(criteria.score, criteria.isRequired)
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getCriteriaIcon(criteria.score, criteria.isRequired)}
                        <span className="font-medium text-sm">{criteria.criteriaName}</span>
                        {criteria.isRequired && (
                          <Badge variant="destructive" className="text-xs">
                            Обязательно
                          </Badge>
                        )}
                        {criteria.importance && (
                          <Badge variant="outline" className="text-xs">
                            {getImportanceLabel(criteria.importance)}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">
                        {criteria.comment}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Категория: {criteria.category}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold tabular-nums">
                        {userType === 'candidate' 
                          ? `${Math.round(getScorePercentage(criteria.score))}%`
                          : `${criteria.score.toFixed(1)} / 4`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Info className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              Детальная информация по критериям будет доступна после полного анализа
            </p>
          </div>
        )}

        {/* Рекомендации */}
        {score < 3.5 && (
          <div className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-1">
              💡 Рекомендации для улучшения:
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-300">
              {score < 3.0
                ? 'К сожалению, вы не подходите по минимальным требованиям. Рекомендуем рассмотреть похожие вакансии с менее строгими требованиями.'
                : 'Для повышения совпадения добавьте больше опыта в указанных навыках или рассмотрите возможность получения дополнительного образования.'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

