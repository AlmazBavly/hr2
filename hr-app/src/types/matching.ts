// Типы для сопоставления и критериев оценки

import { Resume } from './resume'
import { Vacancy } from './vacancy'

export interface CriteriaScore {
  criteriaId: string
  criteriaName: string
  category: string
  score: number
  comment: string
}

export interface Match {
  id: string
  resumeId: string
  vacancyId: string
  score: number
  criteriaScores: CriteriaScore[]
  candidateViewed: boolean
  employerViewed: boolean
  candidateInterested: boolean
  employerInterested: boolean
  createdAt: string
  updatedAt: string
}

export interface ResumeMatch extends Match {
  isSaved?: boolean
  invitations?: Array<{ id: string; status: string }>
  vacancy: Vacancy
}

export interface VacancyMatch extends Match {
  employerViewedAt?: string
  invitations?: Array<{ id: string; status: string; createdAt: string; fromEmployer?: boolean }>
  vacancy?: Pick<Vacancy, 'id' | 'title'> & { selfAssessmentTemplate?: { id: string } }
  resume: Resume & { candidate?: { fullName: string } }
  selfAssessmentCard?: {
    id: string
    status: SelfAssessmentCard['status']
    sentToCandidateAt?: string
    candidateScore?: number
    items?: Array<{ candidateHasExperience: boolean }>
  }
}

export interface MatchDetail extends Match {
  resume: Resume
  vacancy: Vacancy
}

// Типы запросов API

export interface MatchListResponse {
  success: boolean
  data: Match[]
  message?: string
}

export interface ResumeMatchesResponse {
  success: boolean
  data: ResumeMatch[]
  message?: string
}

export interface VacancyMatchesResponse {
  success: boolean
  data: VacancyMatch[]
  message?: string
}

export interface MatchDetailResponse {
  success: boolean
  data: MatchDetail
  message?: string
}

export interface UpdateMatchInterestRequest {
  matchId: string
  interested: boolean
}

export interface UpdateMatchInterestResponse {
  success: boolean
  data: Match
  message?: string
}

export interface Invitation {
  id: string
  matchId: string
  fromEmployer: boolean
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  interviewFormat?: 'IN_PERSON' | 'PHONE' | 'VIDEO_CALL'
  createdAt: string
  updatedAt: string
}

export interface CreateInvitationRequest {
  matchId: string
  message: string
  interviewFormat?: 'IN_PERSON' | 'PHONE' | 'VIDEO_CALL'
}

export interface UpdateInvitationStatusRequest {
  invitationId: string
  status: 'accepted' | 'rejected'
}

export interface InvitationResponse {
  success: boolean
  data: Invitation
  message?: string
}

export interface InvitationsListResponse {
  success: boolean
  data: Invitation[]
  message?: string
}

// Self Assessment Types
export interface SelfAssessmentItem {
  id: string
  category: string
  name: string
  description?: string
  normativeScore?: number // Скрыто от кандидата
  candidateHasExperience?: boolean // Есть ли у кандидата опыт (Да/Нет)
  order: number
}

export interface SelfAssessmentCard {
  id: string
  matchId: string
  status: 'DRAFT' | 'SENT_TO_CANDIDATE' | 'COMPLETED'
  candidateScore?: number
  employerScore?: number // Скрыто от кандидата
  sentToCandidateAt?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
  items: SelfAssessmentItem[]
  match?: {
    resume?: Resume
    vacancy?: Vacancy
  }
}

export interface CreateSelfAssessmentCardRequest {
  matchId: string
  items: {
    category: string
    name: string
    description?: string
    normativeScore: number
    order: number
  }[]
}

export interface CompleteSelfAssessmentRequest {
  hasExperience: Record<string, boolean> // Для каждого пункта: есть ли опыт (Да/Нет)
}

export interface SelfAssessmentCardResponse {
  success: boolean
  data: SelfAssessmentCard
  message?: string
}

export interface SelfAssessmentCardsListResponse {
  success: boolean
  data: SelfAssessmentCard[]
  message?: string
}
