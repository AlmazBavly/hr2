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
  User, 
  MapPin, 
  Calendar, 
  Briefcase,
  GraduationCap,
  Code,
  ArrowLeft,
  Star,
  Mail,
  ThumbsUp,
  ThumbsDown,
  FileText,
  Send,
  X
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Link from 'next/link'
import { VacancyMatch, SelfAssessmentCard } from '@/types/matching'
import { apiClient, matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'

export default function EmployerMatchDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [match, setMatch] = useState<VacancyMatch | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isInterested, setIsInterested] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [selfAssessmentCard, setSelfAssessmentCard] = useState<SelfAssessmentCard | null>(null)
  const [isLoadingCard, setIsLoadingCard] = useState(false)
  const [pendingInvitation, setPendingInvitation] = useState<NonNullable<VacancyMatch['invitations']>[number] | null>(null)
  const [showRevokeInvitationDialog, setShowRevokeInvitationDialog] = useState(false)
  const [showRevokeCardDialog, setShowRevokeCardDialog] = useState(false)

  useEffect(() => {
    fetchMatch()
  }, [params.id])

  useEffect(() => {
    if (match?.id) {
      fetchSelfAssessmentCard()
      fetchMatchDetails()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match?.id])

  const fetchMatchDetails = async () => {
    if (!match?.id) return
    try {
      const response = await matchingAPI.getMatchById(match.id)
      if (response.data.success) {
        const matchData: VacancyMatch = response.data.data
        // Находим активное приглашение
        const activeInvitation = matchData.invitations?.find((inv) => inv.status === 'PENDING' && inv.fromEmployer)
        setPendingInvitation(activeInvitation || null)
      }
    } catch (error) {
      // Игнорируем ошибки
    }
  }

  const fetchMatch = async () => {
    setIsLoading(true)
    try {
      if (!isDemoMode()) {
        const { data } = await matchingAPI.getMatchById(String(params.id))
        if (!data.success) throw new Error(data.message)
        setMatch(data.data)
        setIsInterested(data.data.employerInterested)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockMatch: VacancyMatch = {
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
            }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          resume: {
            id: 'r1',
            candidateId: 'c1',
            title: 'Senior Frontend Developer',
            summary: 'Опытный frontend разработчик с 5+ годами опыта работы с React и TypeScript.',
            isActive: true,
            experiences: [
              {
                position: 'Senior Frontend Developer',
                company: 'ТехноПрогресс',
                location: 'Москва',
                startDate: '2021-01',
                endDate: '',
                isCurrent: true,
                description: 'Разработка фронтенда для корпоративных приложений',
                achievements: ['Повысил производительность на 40%', 'Внедрил TypeScript']
              }
            ],
            educations: [
              {
                institution: 'МГУ',
                degree: 'Магистр',
                fieldOfStudy: 'Информатика',
                startDate: '2014-09',
                endDate: '2016-06',
                isCurrent: false
              }
            ],
            skills: [
              { name: 'React', level: 4, years: 5 },
              { name: 'TypeScript', level: 4, years: 4 },
              { name: 'Redux', level: 3, years: 3 }
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        }
        setMatch(mockMatch)
        setIsInterested(mockMatch.employerInterested)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось загрузить кандидата'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const handleInterestToggle = async (interested: boolean) => {
    setIsUpdating(true)
    try {
      const { data } = await matchingAPI.updateEmployerInterest(params.id as string, interested)
      if (!data.success) throw new Error(data.message)
      setIsInterested(interested)
      
      toast({
        title: interested ? 'Интерес выражен' : 'Интерес отклонен',
        description: interested 
          ? 'Вы выразили заинтересованность в этом кандидате' 
          : 'Вы отклонили этого кандидата',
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

  const handleCreateAndSendCard = async () => {
    if (!match) return
    
    try {
      // Создаем карту из шаблона вакансии
      const createResponse = await matchingAPI.createSelfAssessmentCardFromTemplate(match.id)
      
      if (createResponse.data.success) {
        // После создания сразу отправляем кандидату
        const card = createResponse.data.data
        const sendResponse = await matchingAPI.sendSelfAssessmentToCandidate(card.id)
        
        if (sendResponse.data.success) {
          toast({
            title: '✅ Карта отправлена кандидату!',
            description: 'Кандидат получит уведомление и сможет ответить на ваши вопросы за несколько минут. Когда кандидат ответит, вы увидите результаты прямо здесь.',
            variant: 'success',
          })
          await fetchSelfAssessmentCard()
        }
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось создать и отправить вопросы'),
        variant: 'destructive',
      })
    }
  }

  const fetchSelfAssessmentCard = async () => {
    if (!match?.id) return
    
    setIsLoadingCard(true)
    try {
      const response = await matchingAPI.getEmployerSelfAssessmentCards()
      if (response.data.success) {
        // Находим карту для текущего совпадения
        const card = response.data.data.find((c: SelfAssessmentCard) => c.matchId === match.id)
        if (card) {
          setSelfAssessmentCard(card)
        } else {
          setSelfAssessmentCard(null)
        }
      }
    } catch (error) {
      // Игнорируем ошибки, если карты нет
      console.log('Вопросы не найдены')
      setSelfAssessmentCard(null)
    } finally {
      setIsLoadingCard(false)
    }
  }

  const handleSendCardToCandidate = async () => {
    if (!selfAssessmentCard) return
    
    try {
      const response = await matchingAPI.sendSelfAssessmentToCandidate(selfAssessmentCard.id)
      if (response.data.success) {
        toast({
          title: 'Успешно',
          description: 'Вопросы отправлены кандидату',
        })
        await fetchSelfAssessmentCard()
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отправить вопросы'),
        variant: 'destructive',
      })
    }
  }

  const handleRevokeInvitation = async () => {
    if (!pendingInvitation) return

    try {
      const response = await matchingAPI.revokeInvitation(pendingInvitation.id)
      if (response.data.success) {
        toast({
          title: '✅ Приглашение отозвано',
          description: 'Кандидат больше не видит это приглашение. Вы можете отправить его снова, если захотите.',
        })
        setPendingInvitation(null)
        setShowRevokeInvitationDialog(false)
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отозвать приглашение'),
        variant: 'destructive',
      })
    }
  }

  const handleRevokeCard = async () => {
    if (!selfAssessmentCard || selfAssessmentCard.status !== 'SENT_TO_CANDIDATE') return

    try {
      const response = await matchingAPI.revokeSelfAssessmentCard(selfAssessmentCard.id)
      if (response.data.success) {
        toast({
          title: '✅ Вопросы отозваны',
          description: 'Кандидат больше не видит эти вопросы. Вы можете отправить их снова, если захотите.',
        })
        await fetchSelfAssessmentCard()
        setShowRevokeCardDialog(false)
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отозвать вопросы'),
        variant: 'destructive',
      })
    }
  }

  const handleSendInvitation = async () => {
    try {
      const { data } = await apiClient.post('/matching/invitations', {
        matchId: match?.id,
        message: 'Здравствуйте! Мы просмотрели ваше резюме и хотели бы пригласить вас на собеседование.',
        interviewFormat: 'VIDEO_CALL'
      })
      if (!data.success) throw new Error(data.message)
      
      toast({
        title: 'Успешно',
        description: 'Приглашение отправлено кандидату',
      })
      
      await fetchMatchDetails()
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отправить приглашение'),
        variant: 'destructive',
      })
    }
  }

  function getScoreColor(score: number) {
    if (score >= 3.8) return 'text-green-500'
    if (score >= 3.4) return 'text-amber-500'
    return 'text-blue-500'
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

  if (!match) {
    return (
      <DashboardLayout userType="employer">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Кандидат не найден</h3>
            <p className="text-muted-foreground mb-6">
              Кандидат с указанным ID не существует
            </p>
            <Link href="/employer/matches">
              <Button variant="outline">Вернуться к списку кандидатов</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex items-center gap-4">
          <Link href="/employer/matches">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">{match.resume.title}</h1>
              <div className={`text-2xl font-bold ${getScoreColor(match.score)}`}>
                {match.score}
              </div>
            </div>
            <p className="text-muted-foreground">
              Оценка соответствия резюме требованиям вакансии
            </p>
          </div>
        </DashboardPageHeader>

        <div className="flex gap-4 flex-wrap">
          <Button
            onClick={() => handleInterestToggle(true)}
            disabled={isInterested || isUpdating}
            className={isInterested ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            <ThumbsUp className="h-4 w-4 mr-2" />
            {isInterested ? 'Заинтересован' : 'Выразить интерес'}
          </Button>
          <Button
            variant="outline"
            onClick={() => handleInterestToggle(false)}
            disabled={!isInterested || isUpdating}
          >
            <ThumbsDown className="h-4 w-4 mr-2" />
            Отклонить
          </Button>
          {!selfAssessmentCard && isInterested && match.vacancy?.selfAssessmentTemplate && (
            <Button
              variant="outline"
              onClick={handleCreateAndSendCard}
            >
              <FileText className="h-4 w-4 mr-2" />
              Отправить вопросы кандидату
            </Button>
          )}
          {selfAssessmentCard && selfAssessmentCard.status === 'DRAFT' && (
            <Button
              variant="outline"
              onClick={handleSendCardToCandidate}
            >
              <Send className="h-4 w-4 mr-2" />
              Отправить карту кандидату
            </Button>
          )}
          {selfAssessmentCard && selfAssessmentCard.status === 'SENT_TO_CANDIDATE' && (
            <>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                onClick={() => setShowRevokeCardDialog(true)}
              >
              <X className="h-4 w-4 mr-2" />
              Отозвать вопросы
              </Button>
              <AlertDialog open={showRevokeCardDialog} onOpenChange={setShowRevokeCardDialog}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>⚠️ Вы уверены?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Кандидат больше не будет видеть эти вопросы.
                      Вы можете отправить их снова позже, если захотите.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Отменить</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleRevokeCard}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Да, отозвать
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
          {selfAssessmentCard?.status !== 'SENT_TO_CANDIDATE' && !pendingInvitation && (
            <Button 
              onClick={handleSendInvitation}
              className="hover:bg-green-600 dark:hover:bg-green-700 transition-colors duration-200"
            >
              <Mail className="h-4 w-4 mr-2" />
              Отправить приглашение
            </Button>
          )}
          {pendingInvitation && (
            <>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                onClick={() => setShowRevokeInvitationDialog(true)}
              >
                <X className="h-4 w-4 mr-2" />
                Отозвать приглашение
              </Button>
              <AlertDialog open={showRevokeInvitationDialog} onOpenChange={setShowRevokeInvitationDialog}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>⚠️ Вы уверены?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Кандидат больше не будет видеть это приглашение на собеседование.
                      Вы можете отправить его снова позже, если захотите.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Отменить</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleRevokeInvitation}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Да, отозвать
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>

        {/* Информация о карте самооценки */}
        {!selfAssessmentCard && isInterested && match.vacancy?.selfAssessmentTemplate && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Вопросы для проверки
              </CardTitle>
              <CardDescription className="mt-1">
                Нажмите &quot;Отправить вопросы кандидату&quot;, чтобы создать вопросы из шаблона вакансии и отправить их кандидату.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {selfAssessmentCard && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Вопросы для проверки
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {selfAssessmentCard.status === 'DRAFT' && 'Вопросы созданы из шаблона вакансии. Нажмите "Отправить карту кандидату", чтобы отправить их.'}
                    {selfAssessmentCard.status === 'SENT_TO_CANDIDATE' && 'Вопросы отправлены кандидату. Ожидается ответ.'}
                    {selfAssessmentCard.status === 'COMPLETED' && 'Кандидат ответил на вопросы. Вы можете сравнить оценки и отправить приглашение.'}
                  </CardDescription>
                </div>
                <Badge variant="outline">
                  {selfAssessmentCard.status === 'DRAFT' && 'Черновик'}
                  {selfAssessmentCard.status === 'SENT_TO_CANDIDATE' && 'Отправлено'}
                  {selfAssessmentCard.status === 'COMPLETED' && 'Заполнено'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {selfAssessmentCard.status === 'COMPLETED' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Нормативная оценка (ваша):</p>
                      <p className="text-lg font-semibold text-primary">
                        {selfAssessmentCard.employerScore?.toFixed(1)} / 4.0
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Самооценка кандидата:</p>
                      <p className="text-lg font-semibold text-accent">
                        {selfAssessmentCard.candidateScore?.toFixed(1)} / 4.0
                      </p>
                    </div>
                  </div>
                  {selfAssessmentCard.candidateScore && selfAssessmentCard.employerScore && (
                    <p className="text-sm text-muted-foreground">
                      Разница: {Math.abs(selfAssessmentCard.candidateScore - selfAssessmentCard.employerScore).toFixed(1)} балла
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>О кандидате</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-line">{match.resume.summary}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Опыт работы
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {match.resume.experiences.map((exp, index) => (
              <div key={index} className="border-l-2 border-primary pl-4 pb-4 last:pb-0">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{exp.position}</h3>
                    <p className="text-muted-foreground">{exp.company}</p>
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(exp.startDate + '-01').toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })} - {' '}
                    {exp.isCurrent ? 'Настоящее время' : new Date(exp.endDate + '-01').toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <MapPin className="h-4 w-4" />
                  {exp.location}
                </div>
                <p className="text-muted-foreground mb-3">{exp.description}</p>
                {exp.achievements && exp.achievements.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Ключевые достижения:</h4>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      {exp.achievements.map((achievement, idx) => (
                        <li key={idx}>{achievement}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Образование
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {match.resume.educations.map((edu, index) => (
              <div key={index} className="border-l-2 border-primary pl-4">
                <h3 className="font-semibold">{edu.degree}</h3>
                <p className="text-muted-foreground">{edu.institution}</p>
                <p className="text-sm text-muted-foreground">{edu.fieldOfStudy}</p>
                <div className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(edu.startDate + '-01').toLocaleDateString('ru-RU', { year: 'numeric' })} - {' '}
                  {edu.isCurrent ? 'Настоящее время' : new Date(edu.endDate + '-01').toLocaleDateString('ru-RU', { year: 'numeric' })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Навыки
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {match.resume.skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-sm py-1 px-3">
                  {skill.name} (Уровень {skill.level}, {skill.years} {skill.years === 1 ? 'год' : skill.years < 5 ? 'года' : 'лет'})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Оценка соответствия</CardTitle>
            <CardDescription>
              Детальная оценка по каждому критерию
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {match.criteriaScores.map((criteria) => (
                <div key={criteria.criteriaId} className={`${dashboardStyles.detailRow} p-3`}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-medium">{criteria.criteriaName}</span>
                    </div>
                    <div className={`font-bold ${getScoreColor(criteria.score)}`}>
                      {criteria.score}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{criteria.comment}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

