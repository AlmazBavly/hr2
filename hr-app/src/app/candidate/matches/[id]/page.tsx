'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Building, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Star,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react'
import Link from 'next/link'
import { ResumeMatch } from '@/types/matching'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { ScoreRing } from '@/components/ui/score-ring'
import { getScoreInfo, getScorePercentage } from '@/lib/score-utils'

export default function MatchDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [match, setMatch] = useState<ResumeMatch | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isInterested, setIsInterested] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    fetchMatch()
  }, [params.id])

  const fetchMatch = async () => {
    setIsLoading(true)
    try {
      if (!isDemoMode()) {
        const { data } = await matchingAPI.getMatchById(String(params.id))
        if (!data.success) throw new Error(data.message)
        setMatch(data.data)
        setIsInterested(data.data.candidateInterested)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockMatch: ResumeMatch = {
          id: params.id as string,
          resumeId: 'r1',
          vacancyId: 'v1',
          score: 3.9,
          candidateViewed: true,
          employerViewed: true,
          candidateInterested: false,
          employerInterested: true,
          criteriaScores: [
            {
              criteriaId: 'req1',
              criteriaName: 'React',
              category: 'hardSkill',
              score: 4,
              comment: 'Уровень навыка превышает требования. Требуется: 3, у кандидата: 4'
            },
            {
              criteriaId: 'req2',
              criteriaName: 'TypeScript',
              category: 'hardSkill',
              score: 4,
              comment: 'Уровень навыка превышает требования. Требуется: 3, у кандидата: 4'
            },
            {
              criteriaId: 'req3',
              criteriaName: 'Опыт работы',
              category: 'experience',
              score: 3,
              comment: 'Опыт работы соответствует требованиям: 5.0 лет'
            }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          vacancy: {
            id: 'v1',
            employerId: 'e1',
            title: 'Senior Frontend Developer',
            description: 'Мы ищем опытного frontend разработчика для работы над современными веб-приложениями. Вам предстоит работать с React, TypeScript и современными инструментами разработки.',
            location: 'Москва (удаленно)',
            employmentType: 'Полный рабочий день',
            salary: {
              min: 150000,
              max: 200000,
              currency: 'RUB'
            },
            requirements: [
              { id: 'req1', category: 'hardSkill', name: 'React', importance: 4, minimumLevel: 3, isRequired: true },
              { id: 'req2', category: 'hardSkill', name: 'TypeScript', importance: 3, minimumLevel: 3, isRequired: true },
              { id: 'req3', category: 'experience', name: 'Frontend разработка', importance: 4, minimumLevel: 3, isRequired: true }
            ],
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        }
        setMatch(mockMatch)
        setIsInterested(mockMatch.candidateInterested)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось загрузить вакансию'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const handleInterestToggle = async (interested: boolean) => {
    setIsUpdating(true)
    try {
      const { data } = await matchingAPI.updateCandidateInterest(String(params.id), interested)
      if (!data.success) throw new Error(data.message)
      setIsInterested(interested)
      toast({
        title: interested ? 'Интерес выражен' : 'Интерес отклонен',
        description: interested 
          ? 'Вы выразили заинтересованность в этой вакансии' 
          : 'Вы отклонили эту вакансию',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось обновить статус'),
        variant: 'destructive',
      })
    } finally {
      setIsUpdating(false)
    }
  }

  function getScoreColor(score: number) {
    if (score >= 3.8) return 'text-green-500'
    if (score >= 3.4) return 'text-amber-500'
    return 'text-blue-500'
  }

  if (isLoading) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </DashboardLayout>
    )
  }

  if (!match) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Вакансия не найдена</h3>
            <p className="text-muted-foreground mb-6">
              Вакансия с указанным ID не существует
            </p>
            <Link href="/candidate/matches">
              <Button variant="outline">Вернуться к списку вакансий</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex items-center gap-4">
          <Link href="/candidate/matches">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">{match.vacancy.title}</h1>
              <ScoreRing score={match.score} size="md" showLabel={true} showTooltip={true} />
            </div>
            <div className="flex items-center gap-2">
              {getScoreInfo(match.score).label && (
                <Badge variant="outline" className={getScoreInfo(match.score).bgColor + ' ' + getScoreInfo(match.score).textColor}>
                  {getScoreInfo(match.score).label}
                </Badge>
              )}
              <p className="text-sm text-muted-foreground">
                {getScoreInfo(match.score).description}
              </p>
            </div>
          </div>
        </DashboardPageHeader>


        {/* CTA кнопки */}
        {match.score >= 3.0 ? (
          <Card className="border-green-500/20 bg-green-50 dark:bg-green-950/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg mb-1 text-green-600 dark:text-green-400">Вы подходите!</h3>
                  <p className="text-sm text-muted-foreground">
                    Ваша оценка {Math.round(getScorePercentage(match.score))}% означает, что вы соответствуете требованиям этой вакансии.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => handleInterestToggle(true)}
                    disabled={isInterested || isUpdating}
                    className={isInterested ? 'bg-green-500 hover:bg-green-600' : ''}
                  >
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    {isInterested ? 'Заинтересован' : 'Откликнуться'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-amber-500/20 bg-amber-50 dark:bg-amber-950/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg mb-1">⚠️ Частичное соответствие</h3>
                  <p className="text-sm text-muted-foreground">
                    Ваша оценка {Math.round(getScorePercentage(match.score))}% ниже минимального порога. Рекомендуем рассмотреть похожие вакансии с менее строгими требованиями.
                  </p>
                </div>
                <Button asChild variant="outline">
                  <Link href="/candidate/matches">Подходящие вакансии</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Описание вакансии</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-line">{match.vacancy.description}</p>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Детали вакансии</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Компания:</span>
                <span className="font-medium">Работодатель</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Местоположение:</span>
                <span className="font-medium">{match.vacancy.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Тип занятости:</span>
                <span className="font-medium">{match.vacancy.employmentType}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Зарплата:</span>
                <span className="font-medium">
                  {match.vacancy.salary.min.toLocaleString()} - {match.vacancy.salary.max.toLocaleString()} {match.vacancy.salary.currency}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Требования</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {match.vacancy.requirements.map((req) => {
                  const criteriaScore = match.criteriaScores.find(cs => cs.criteriaId === req.id)
                  return (
                    <div key={req.id} className={`${dashboardStyles.detailRow} p-3`}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-medium">{req.name}</span>
                          {req.isRequired && (
                            <Badge variant="destructive" className="ml-2 text-xs">Обязательно</Badge>
                          )}
                        </div>
                        {criteriaScore && (
                          <div className={`font-bold tabular-nums ${getScoreColor(criteriaScore.score)}`}>
                            {Math.round(getScorePercentage(criteriaScore.score))}%
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Категория: {req.category === 'hardSkill' ? 'Технический навык' : req.category === 'experience' ? 'Опыт' : req.category}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

