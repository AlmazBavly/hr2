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
  Briefcase, 
  Edit, 
  Trash2, 
  MapPin, 
  Calendar, 
  DollarSign,
  CheckCircle2,
  Clock,
  Users,
  ArrowLeft,
  Pause,
  Play
} from 'lucide-react'
import Link from 'next/link'
import { Vacancy } from '@/types/vacancy'
import { apiClient, vacancyAPI, getApiErrorMessage } from '@/lib/api-client'
import { useToast } from '@/components/ui/use-toast'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { isDemoMode } from '@/lib/test-auth'

export default function VacancyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [vacancy, setVacancy] = useState<Vacancy | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchVacancy()
  }, [params.id])

  const fetchVacancy = async () => {
    setIsLoading(true)
    try {
      // В реальном приложении здесь был бы запрос к API
      if (!isDemoMode()) {
        const { data } = await vacancyAPI.getVacancyById(String(params.id))
        if (!data.success) throw new Error(data.message)
        setVacancy(data.data)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockVacancy: Vacancy = {
          id: params.id as string,
          employerId: 'e1',
          title: 'Frontend Developer',
          description: 'Мы ищем опытного frontend разработчика для работы над современными веб-приложениями. Вам предстоит работать с React, TypeScript и современными инструментами разработки.',
          location: 'Москва (удаленно)',
          employmentType: 'Полный рабочий день',
          salary: {
            min: 120000,
            max: 180000,
            currency: 'RUB'
          },
          requirements: [
            { category: 'hardSkill', name: 'React', importance: 4, minimumLevel: 3, isRequired: true },
            { category: 'hardSkill', name: 'TypeScript', importance: 3, minimumLevel: 3, isRequired: true },
            { category: 'experience', name: 'Frontend разработка', importance: 4, minimumLevel: 3, isRequired: true }
          ],
          isActive: true,
          createdAt: '2023-10-01T00:00:00Z',
          updatedAt: '2023-11-12T00:00:00Z'
        }
        setVacancy(mockVacancy)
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

  const handleStatusChange = async (isActive: boolean) => {
    if (!vacancy) return

    // Сохраняем предыдущее состояние для отката при ошибке
    const previousState = vacancy.isActive
    
    // Оптимистичное обновление - сразу обновляем состояние
    setVacancy({ ...vacancy, isActive })

    // В демо-режиме просто обновляем состояние локально
    if (isDemoMode()) {
      toast({
        title: 'Успешно',
        description: isActive ? 'Подбор кандидатов возобновлен' : 'Набор кандидатов приостановлен',
      })
      return
    }

    try {
      const { data } = await vacancyAPI.updateVacancy(String(params.id), { isActive })
      setVacancy(data.data)
      toast({
        title: isActive ? 'Подбор кандидатов возобновлен' : 'Набор кандидатов приостановлен',
      })
    } catch (error) {
      setVacancy({ ...vacancy, isActive: previousState })
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось изменить статус вакансии'),
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async () => {
    if (!confirm('Вы уверены, что хотите удалить эту вакансию?')) return

    try {
      await apiClient.delete(`/vacancies/${params.id}`)
      toast({
        title: 'Успешно',
        description: 'Вакансия удалена',
      })
      router.push('/employer/vacancies')
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось удалить вакансию'),
        variant: 'destructive',
      })
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout userType="employer">
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </DashboardLayout>
    )
  }

  if (!vacancy) {
    return (
      <DashboardLayout userType="employer">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Вакансия не найдена</h3>
            <p className="text-muted-foreground mb-6">
              Вакансия с указанным ID не существует или была удалена
            </p>
            <Link href="/employer/vacancies">
              <Button variant="outline">Вернуться к списку вакансий</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <Link href="/employer/vacancies">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold tracking-tight">{vacancy.title}</h1>
                {vacancy.isActive ? (
                  <Badge className="bg-green-500/10 text-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Активна
                  </Badge>
                ) : (
                  <Badge variant="secondary">Неактивна</Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                Обновлено: {new Date(vacancy.updatedAt).toLocaleDateString('ru-RU')}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className={`${dashboardStyles.detailRow} flex items-center gap-3 p-3`}>
              <Switch
                id="vacancy-status"
                checked={vacancy.isActive}
                onCheckedChange={handleStatusChange}
              />
              <Label htmlFor="vacancy-status" className="cursor-pointer flex items-center gap-2">
                {vacancy.isActive ? (
                  <>
                    <Play className="h-4 w-4 text-green-500" />
                    <span>Ведется подбор кандидатов</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-4 w-4 text-orange-500" />
                    <span>Приостановлен набор кандидатов</span>
                  </>
                )}
              </Label>
            </div>
            <div className="flex gap-2">
              <Link href={`/employer/vacancies/${vacancy.id}/edit`}>
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Редактировать
                </Button>
              </Link>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Удалить
              </Button>
            </div>
          </div>
        </DashboardPageHeader>

        <Card>
          <CardHeader>
            <CardTitle>Описание вакансии</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-line">{vacancy.description}</p>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Детали вакансии</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Местоположение:</span>
                <span className="font-medium">{vacancy.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Тип занятости:</span>
                <span className="font-medium">{vacancy.employmentType}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Зарплата:</span>
                <span className="font-medium">
                  {vacancy.salary.min.toLocaleString()} - {vacancy.salary.max.toLocaleString()} {vacancy.salary.currency}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Кандидатов:</span>
                <span className="font-medium">12</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Требования</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {vacancy.requirements.map((req, index) => (
                  <div key={index} className={`${dashboardStyles.detailRow} p-3`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-medium">{req.name}</span>
                        {req.isRequired && (
                          <Badge variant="destructive" className="ml-2 text-xs">Обязательно</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Категория: {req.category === 'hardSkill' ? 'Технический навык' : req.category === 'experience' ? 'Опыт' : req.category}</p>
                      <p>Минимальный уровень: {req.minimumLevel}</p>
                      <p>Важность: {req.importance}/4</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Подходящие кандидаты</CardTitle>
              <Link href={`/employer/matches?vacancyId=${vacancy.id}`}>
                <Button variant="outline">Все кандидаты</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { id: '1', name: 'Алексей Петров', score: 3.9, status: 'invited', skills: ['React', 'TypeScript'] },
                { id: '2', name: 'Елена Смирнова', score: 3.7, status: 'card_sent', skills: ['React', 'JavaScript'] },
                { id: '3', name: 'Дмитрий Иванов', score: 3.5, status: 'ready_for_interview', skills: ['React', 'Next.js'] }
              ].map((candidate) => (
                <div key={candidate.id} className={`${dashboardStyles.detailRow} p-3 transition-colors hover:border-primary`}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <Users className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{candidate.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            Оценка: {candidate.score}
                          </Badge>
                          {candidate.status === 'invited' && (
                            <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs">
                              Приглашен
                            </Badge>
                          )}
                          {candidate.status === 'card_sent' && (
                            <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs">
                              Вопросы отправлены
                            </Badge>
                          )}
                          {candidate.status === 'ready_for_interview' && (
                            <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 text-xs">
                              Готов к собеседованию
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {candidate.skills.map((skill, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Link href={`/employer/matches/${candidate.id}`}>
                      <Button variant="ghost" size="sm">
                        Подробнее
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

