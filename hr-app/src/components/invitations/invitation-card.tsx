'use client'
import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import styles from '@/components/dashboard/Dashboard.module.css'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { 
  Building, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  FileText, 
  Mail, 
  History 
} from 'lucide-react'
import Link from 'next/link'

interface Invitation {
  id: string
  vacancyTitle: string
  companyName: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  selfAssessmentCard?: {
    id: string
    status: 'SENT_TO_CANDIDATE' | 'COMPLETED'
    sentToCandidateAt?: string | null
    completedAt?: string | null
    items: Array<{
      id: string
      name: string
      description?: string
      category: string
      candidateHasExperience?: boolean
    }>
  }
}

interface InvitationCardProps {
  invitation: Invitation
}

export function InvitationCard({ invitation }: InvitationCardProps) {
  return (
    <div className={`${styles.listRow} p-4 transition-colors`}>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
        <div className="flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <Building className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-semibold">{invitation.companyName}</h3>
            {invitation.status === 'pending' && (
              <Badge variant="outline" className="flex items-center gap-1 border-blue-200 dark:border-blue-800">
                <Clock className="h-3 w-3" />
                Ожидает ответа
              </Badge>
            )}
            {invitation.status === 'accepted' && (
              <Badge className="bg-green-500/10 text-green-500 flex items-center gap-1 border-green-200 dark:border-green-800">
                <CheckCircle2 className="h-3 w-3" />
                Принято
              </Badge>
            )}
            {invitation.status === 'rejected' && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <XCircle className="h-3 w-3" />
                Отклонено
              </Badge>
            )}
          </div>
          <p className="font-medium mb-2">{invitation.vacancyTitle}</p>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {invitation.message}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {new Date(invitation.createdAt).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
        <Button asChild variant="ghost" size="sm" className="h-8 gap-1">
          <Link href={`/candidate/invitations/${invitation.id}`}>
            Подробнее
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      
      {/* История взаимодействий */}
      <div className="mt-4 pt-4 border-t">
        <div className="flex items-center gap-2 mb-3">
          <History className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            История взаимодействий
          </h4>
        </div>
        <div className="space-y-2 text-sm">
          {invitation.selfAssessmentCard?.status === 'COMPLETED' && (
            <div className="flex items-start gap-2 text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                {invitation.selfAssessmentCard.completedAt && (
                  <span className="font-medium">
                    {new Date(invitation.selfAssessmentCard.completedAt).toLocaleString('ru-RU')}
                  </span>
                )}
                {' '}Вы ответили на вопросы
                {invitation.selfAssessmentCard.items && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Ваши ответы: {invitation.selfAssessmentCard.items.filter(i => i.candidateHasExperience).length} &quot;Да&quot;, {invitation.selfAssessmentCard.items.filter(i => i.candidateHasExperience === false).length} &quot;Нет&quot;
                  </div>
                )}
              </div>
            </div>
          )}
          {invitation.selfAssessmentCard && (
            <div className="flex items-start gap-2 text-blue-600 dark:text-blue-400">
              <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                {invitation.selfAssessmentCard.sentToCandidateAt && (
                  <span className="font-medium">
                    {new Date(invitation.selfAssessmentCard.sentToCandidateAt).toLocaleString('ru-RU')}
                  </span>
                )}
                {' '}Компания отправила вам вопросы для проверки
                {invitation.selfAssessmentCard.items && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {invitation.selfAssessmentCard.items.length} вопросов для проверки
                  </div>
                )}
              </div>
            </div>
          )}
          <div className="flex items-start gap-2 text-purple-600 dark:text-purple-400">
            <Mail className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-medium">
                {new Date(invitation.createdAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
              {' '}Компания пригласила вас на собеседование
              <div className="text-xs text-muted-foreground mt-1">
                Должность: {invitation.vacancyTitle}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Карта самооценки */}
      {invitation.selfAssessmentCard && (
        <div className="mt-4 pt-4 border-t">
          {invitation.selfAssessmentCard.status === 'SENT_TO_CANDIDATE' ? (
            <Alert className="mb-4 border-primary/50 bg-primary/5">
              <FileText className="h-4 w-4" />
              <AlertTitle>Компания попросила вас ответить на вопросы</AlertTitle>
              <AlertDescription>
                Компания хочет лучше узнать, подходите ли вы для этой вакансии. 
                Это займет всего 2-3 минуты. Ответьте на вопросы, чтобы продолжить процесс отбора.
              </AlertDescription>
            </Alert>
          ) : invitation.selfAssessmentCard.status === 'COMPLETED' ? (
            <div className="space-y-4">
              <Alert className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertTitle className="text-green-900 dark:text-green-100">
                  Карта самооценки заполнена
                </AlertTitle>
                <AlertDescription className="text-green-800 dark:text-green-200">
                  Компания {invitation.companyName} получила вашу информацию. 
                  Они свяжутся с вами в течение 24 часов, если вы подходите для собеседования.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                  Ваши ответы
                </h4>
                {invitation.selfAssessmentCard.items.map((item) => (
                  <Card key={item.id} className={`${dashboardStyles.detailRow} p-4`}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h5 className="font-semibold mb-1">{item.name}</h5>
                          {item.description && (
                            <p className="text-sm text-muted-foreground">
                              {item.description}
                            </p>
                          )}
                        </div>
                        {item.candidateHasExperience !== undefined && (
                          <div className={`flex items-center gap-2 text-lg font-bold ${
                            item.candidateHasExperience 
                              ? 'text-green-600 dark:text-green-400' 
                              : 'text-blue-600 dark:text-blue-400'
                          }`}>
                            <span>
                              {item.candidateHasExperience ? 'Да' : 'Нет'}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : null}
          
          {invitation.selfAssessmentCard.status === 'SENT_TO_CANDIDATE' && (
            <Link href={`/candidate/self-assessment/${invitation.selfAssessmentCard.id}`}>
              <Button className="w-full mt-4">
                <FileText className="h-4 w-4 mr-2" />
                Заполнить карту (~3 мин)
              </Button>
            </Link>
          )}
        </div>
      )}

    </div>
  )
}

