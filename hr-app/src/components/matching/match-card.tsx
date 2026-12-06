'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Building, 
  MapPin, 
  ChevronRight, 
  Clock, 
  Calendar, 
  Star, 
  ThumbsUp, 
  ThumbsDown,
  Mail,
  FileText,
  X,
  Send,
} from 'lucide-react'
import { Match, ResumeMatch, VacancyMatch } from '@/types/matching'
import { useToast } from '@/components/ui/use-toast'
import { FavoriteButton } from './favorite-button'
import { CandidateCardProfile } from './candidate-card-profile'
import { apiClient, matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Textarea } from '@/components/ui/textarea'
import { ScoreRing } from '@/components/ui/score-ring'
import { getScoreInfo } from '@/lib/score-utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface MatchCardProps {
  match: ResumeMatch | VacancyMatch
  userType: 'candidate' | 'employer'
  onFavoriteUpdate?: (matchId: string, saved: boolean) => void
  onInterestUpdate?: (matchId: string, interested: boolean) => void
}

export function MatchCard({ match, userType, onInterestUpdate, onFavoriteUpdate }: MatchCardProps) {
  const [isInterested, setIsInterested] = useState(
    userType === 'candidate' ? match.candidateInterested : match.employerInterested
  )
  const [isLoading, setIsLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [invitationMessage, setInvitationMessage] = useState('')
  const [interviewFormat, setInterviewFormat] = useState<'IN_PERSON' | 'PHONE' | 'VIDEO_CALL' | ''>('')
  const [pendingInvitation, setPendingInvitation] = useState(() => userType === 'employer' ? (match as VacancyMatch).invitations?.find(({ status }) => status === 'PENDING') ?? null : null)
  const [selfAssessmentCard, setSelfAssessmentCard] = useState(() => userType === 'employer' ? (match as VacancyMatch).selfAssessmentCard ?? null : null)
  const [showRevokeInvitationDialog, setShowRevokeInvitationDialog] = useState(false)
  const [showRevokeCardDialog, setShowRevokeCardDialog] = useState(false)
  const { toast } = useToast()

  const fetchMatchDetails = async () => {
    try {
      const response = await matchingAPI.getMatchById(match.id)
      if (response.data.success) {
        const matchData: VacancyMatch = response.data.data
        // Находим активное приглашение
        const activeInvitation = matchData.invitations?.find((inv) => inv.status === 'PENDING' && inv.fromEmployer)
        setPendingInvitation(activeInvitation || null)
        setSelfAssessmentCard(matchData.selfAssessmentCard || null)
      }
    } catch (error) {
      // Игнорируем ошибки при загрузке деталей
    }
  }

  const isVacancyMatch = userType === 'candidate'
  const detailPath = userType === 'candidate' 
    ? `/candidate/matches/${match.id}` 
    : `/employer/matches/${match.id}`

  const employerMatch = isVacancyMatch ? null : match as VacancyMatch
  const candidate = employerMatch?.resume

  const scoreInfo = getScoreInfo(match.score)

  const handleInterestToggle = async (interested: boolean) => {
    setIsLoading(true)
    try {
      const updateInterest = userType === 'candidate'
        ? matchingAPI.updateCandidateInterest : matchingAPI.updateEmployerInterest
      const { data } = await updateInterest(match.id, interested)
      if (!data.success) throw new Error(data.message)
      
      setIsInterested(interested)
      if (onInterestUpdate) {
        onInterestUpdate(match.id, interested)
      }
      
      toast({
        title: interested ? 'Интерес выражен' : 'Интерес отклонен',
        description: interested 
          ? 'Вы выразили заинтересованность в этом совпадении' 
          : 'Вы отклонили это совпадение',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось обновить статус'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendInvitation = async () => {
    if (!invitationMessage.trim()) {
      toast({
        title: 'Ошибка',
        description: 'Пожалуйста, введите текст приглашения',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)
    try {
      await apiClient.post('/matching/invitations', {
        matchId: match.id,
        message: invitationMessage,
        interviewFormat: interviewFormat || undefined,
      })
      
      toast({
        title: 'Успешно',
        description: 'Приглашение отправлено кандидату',
      })
      
      setIsDialogOpen(false)
      setInvitationMessage('')
      setInterviewFormat('')
      await fetchMatchDetails()
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отправить приглашение'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRevokeInvitation = async () => {
    if (!pendingInvitation) return

    setIsLoading(true)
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
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateAndSendCard = async () => {
    setIsLoading(true)
    try {
      // Создаем карту из шаблона вакансии
      const createResponse = await matchingAPI.createSelfAssessmentCardFromTemplate(match.id)
      
      if (createResponse.data.success) {
        // После создания сразу отправляем кандидату
        const card = createResponse.data.data
        const sendResponse = await matchingAPI.sendSelfAssessmentToCandidate(card.id)
        
        if (sendResponse.data.success) {
          toast({
            title: '✅ Вопросы отправлены кандидату!',
            description: 'Кандидат получит уведомление и сможет ответить на ваши вопросы за несколько минут. Когда кандидат ответит, вы увидите результаты прямо в карточке совпадения.',
            variant: 'success',
          })
          await fetchMatchDetails()
        }
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось создать и отправить вопросы'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRevokeCard = async () => {
    if (!selfAssessmentCard) return

    setIsLoading(true)
    try {
      const response = await matchingAPI.revokeSelfAssessmentCard(selfAssessmentCard.id)
      if (response.data.success) {
        toast({
          title: '✅ Вопросы отозваны',
          description: 'Кандидат больше не видит эти вопросы. Вы можете отправить их снова, если захотите.',
        })
        setSelfAssessmentCard(null)
        setShowRevokeCardDialog(false)
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отозвать вопросы'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }


  return (
    <>
      <Card className="hover:border-primary transition-colors">
        <CardContent>
          {candidate ? (
            <CandidateCardProfile
              name={candidate.candidate?.fullName?.trim() || candidate.title}
              subtitle={candidate.candidate?.fullName ? candidate.title : undefined}
              vacancy={employerMatch?.vacancy?.title}
              summary={candidate.summary}
              skills={candidate.skills.map(({ name }) => name)}
              score={
                <div className="flex flex-col items-end gap-1">
                  <ScoreRing score={match.score} size="md" showLabel showTooltip />
                  <Badge variant="outline" className={`text-xs ${scoreInfo.bgColor} ${scoreInfo.textColor} border-current`}>
                    {scoreInfo.label}
                  </Badge>
                </div>
              }
              status={pendingInvitation ? <Badge variant="outline">Приглашение отправлено</Badge> : undefined}
            />
          ) : (
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-lg font-medium">{(match as ResumeMatch).vacancy.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Building className="size-3.5" />
                  <span>{(match as ResumeMatch).vacancy.employmentType}</span>
                  <MapPin className="size-3.5" />
                  <span>{(match as ResumeMatch).vacancy.location}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(match as ResumeMatch).vacancy.requirements.slice(0, 3).map((req, index) => (
                    <Badge key={index} variant="secondary">{req.name}</Badge>
                  ))}
                  {(match as ResumeMatch).vacancy.requirements.length > 3 && (
                    <Badge variant="outline">+{(match as ResumeMatch).vacancy.requirements.length - 3}</Badge>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <ScoreRing score={match.score} size="md" showLabel showTooltip />
                <Badge variant="outline" className={`text-xs ${scoreInfo.bgColor} ${scoreInfo.textColor} border-current`}>
                  {scoreInfo.label}
                </Badge>
              </div>
            </div>
          )}

          <div className="flex items-center text-xs text-muted-foreground mt-4">
            <Clock className="h-3 w-3 mr-1" />
            <span>Совпадение от {new Date(match.createdAt).toLocaleDateString()}</span>
          </div>
          
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2 flex-wrap">
              {userType === 'employer' && (
                <>
                  {!pendingInvitation && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsDialogOpen(true)}
                      disabled={isLoading}
                      className="hover:bg-green-50 dark:hover:bg-green-950/20 hover:border-green-300 dark:hover:border-green-700 hover:text-green-700 dark:hover:text-green-300 transition-colors duration-200"
                    >
                      <Mail className="h-4 w-4 mr-1" />
                      Пригласить
                    </Button>
                  )}
                  {pendingInvitation && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive transition-colors duration-200"
                        onClick={() => setShowRevokeInvitationDialog(true)}
                        disabled={isLoading}
                      >
                        <X className="h-4 w-4 mr-1" />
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
                  {isInterested && !selfAssessmentCard && (match as VacancyMatch).vacancy?.selfAssessmentTemplate && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCreateAndSendCard}
                      disabled={isLoading}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      Отправить карту самооценки
                    </Button>
                  )}
                  {selfAssessmentCard && selfAssessmentCard.status === 'SENT_TO_CANDIDATE' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive transition-colors duration-200"
                        onClick={() => setShowRevokeCardDialog(true)}
                        disabled={isLoading}
                      >
                        <X className="h-4 w-4 mr-1" />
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
                </>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              {isVacancyMatch && (
                <FavoriteButton
                  matchId={match.id}
                  initialSaved={(match as ResumeMatch).isSaved}
                  onChange={(saved) => onFavoriteUpdate?.(match.id, saved)}
                />
              )}
              {userType === 'candidate' ? (
                <>
                  {!isInterested ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-500 hover:text-green-50 hover:bg-green-500 border-green-200"
                        onClick={() => handleInterestToggle(true)}
                        disabled={isLoading}
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        Откликнуться
                      </Button>

                    </>
                  ) : (
                    <Badge className="bg-green-500 hover:bg-green-500">
                      <ThumbsUp className="h-3 w-3 mr-1" /> Откликнулся
                    </Badge>
                  )}
                  <Link href={detailPath}>
                    <Button size="sm" variant="ghost">
                      Подробнее
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  {!isInterested ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                        onClick={() => handleInterestToggle(false)}
                        disabled={isLoading}
                      >
                        <ThumbsDown className="h-4 w-4 mr-1" />
                        Отклонить
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-500 hover:text-green-50 hover:bg-green-500 border-green-200"
                        onClick={() => handleInterestToggle(true)}
                        disabled={isLoading}
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        Интересно
                      </Button>
                    </>
                  ) : (
                    <Badge className="bg-green-500 hover:bg-green-500">
                      <ThumbsUp className="h-3 w-3 mr-1" /> Интересно
                    </Badge>
                  )}
                  
                  <Link href={detailPath}>
                    <Button size="sm" variant="ghost">
                      Подробнее
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Диалог для отправки приглашения */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Отправить приглашение</DialogTitle>
            <DialogDescription>
              Отправьте личное приглашение кандидату для дальнейшего общения.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <h4 className="font-medium">Кандидат:</h4>
              <p>{(match as VacancyMatch).resume?.title || 'Кандидат'}</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="interviewFormat">Формат собеседования</Label>
              <Select
                value={interviewFormat}
                onValueChange={(value) => setInterviewFormat(value as 'IN_PERSON' | 'PHONE' | 'VIDEO_CALL')}
              >
                <SelectTrigger id="interviewFormat">
                  <SelectValue placeholder="Выберите формат (необязательно)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN_PERSON">Лично в офисе</SelectItem>
                  <SelectItem value="PHONE">По телефону</SelectItem>
                  <SelectItem value="VIDEO_CALL">Видеозвонок</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Выберите предпочтительный формат проведения собеседования
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="message">Текст приглашения</Label>
              <Textarea
                id="message"
                placeholder="Напишите сообщение кандидату..."
                rows={5}
                value={invitationMessage}
                onChange={(e) => setInvitationMessage(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Опишите следующие шаги, контакты для связи и другую важную информацию.
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isLoading}
            >
              Отмена
            </Button>
            <Button
              onClick={handleSendInvitation}
              disabled={isLoading || !invitationMessage.trim()}
            >
              {isLoading ? 'Отправка...' : 'Отправить приглашение'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
