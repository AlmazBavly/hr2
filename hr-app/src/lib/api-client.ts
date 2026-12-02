import type { CreateResumeRequest } from '@/types/resume'
import type { CreateVacancyRequest } from '@/types/vacancy'
import type { CompleteSelfAssessmentRequest, CreateInvitationRequest, CreateSelfAssessmentCardRequest } from '@/types/matching'

type Credentials = { email: string; password: string }

import axios, { AxiosError } from 'axios'
import { useAuthStore } from '@/store/auth'

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error)) return fallback

  const message = error.response?.data?.message
  if (Array.isArray(message)) return message.filter(Boolean).join(' ') || fallback
  return message || fallback
}

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 секунд timeout
  headers: {
    'Content-Type': 'application/json',
  },
})

let lastRefresh: { previous: string; current: string } | undefined
let refreshRequest: { accessToken: string; result: Promise<string | null> } | undefined

function refreshSession(accessToken: string, refreshToken: string) {
  if (refreshRequest?.accessToken === accessToken) return refreshRequest.result

  const result = axios.post(`${API_URL}/auth/refresh`, undefined, {
    headers: { Authorization: `Bearer ${refreshToken}` },
    timeout: 30000,
  }).then(({ data: { data } }) => {
    if (localStorage.getItem('token') !== accessToken) return null
    lastRefresh = { previous: accessToken, current: data.token }
    localStorage.setItem('token', data.token)
    sessionStorage.setItem('refreshToken', data.refreshToken)
    return data.token as string
  }).catch((error) => {
    if (error.response?.status === 401 && localStorage.getItem('token') === accessToken) {
      useAuthStore.getState().logout()
    }
    return null
  }).finally(() => {
    if (refreshRequest?.result === result) refreshRequest = undefined
  })

  refreshRequest = { accessToken, result }
  return result
}

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token && token !== 'demo-token-no-auth' && !config.url?.startsWith('/auth/') && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle errors
apiClient.interceptors.response.use(
  (response) => {
    if (response.data?.success === false) {
      throw new AxiosError(response.data.message, undefined, response.config, response.request, response)
    }
    return response
  },
  async (error) => {
    // Обработка timeout ошибок
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      // Показываем toast только на клиенте
      if (typeof window !== 'undefined') {
        import('@/components/ui/toast').then(({ toast }) => {
          toast({
            title: 'Запрос занял слишком много времени',
            description: 'Попробуйте обновить страницу или повторите запрос позже',
            variant: 'destructive',
          })
        })
      }
    }

    if (typeof window !== 'undefined' && error.response?.status === 401) {
      const token = localStorage.getItem('token')
      const config = error.config
      if (token && config && !config.sessionRetried && lastRefresh?.current === token &&
        config.headers?.Authorization === `Bearer ${lastRefresh.previous}`) {
        config.sessionRetried = true
        config.headers.Authorization = `Bearer ${token}`
        return apiClient(config)
      }
      if (token && config?.headers?.Authorization === `Bearer ${token}`) {
        const refreshToken = sessionStorage.getItem('refreshToken')
        if (refreshToken && !config.sessionRetried) {
          const newToken = await refreshSession(token, refreshToken)
          if (newToken && localStorage.getItem('token') === newToken) {
            config.sessionRetried = true
            config.headers.Authorization = `Bearer ${newToken}`
            return apiClient(config)
          }
        } else {
          useAuthStore.getState().logout()
        }
      }
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  // Кандидаты
  registerCandidate: (data: Credentials & { fullName: string }) => apiClient.post('/auth/candidate/register', data),
  loginCandidate: (data: Credentials) => apiClient.post('/auth/login', data),
  
  // Работодатели
  registerEmployer: (data: Credentials & { companyName: string; contactName: string }) => apiClient.post('/auth/employer/register', data),
  loginEmployer: (data: Credentials) => apiClient.post('/auth/login', data),
  
  // Общие
  refreshToken: (refreshToken: string) => apiClient.post('/auth/refresh', undefined, { headers: { Authorization: `Bearer ${refreshToken}` } }),
}

// User API
export const userAPI = {
  // Получение текущего пользователя
  getCurrentUser: () => apiClient.get('/users/me'),
  
  // Обновление профиля пользователя
  updateUser: (data: { email?: string; currentPassword?: string; newPassword?: string }) => apiClient.put('/users/me', data),
  
  // Обновление профиля кандидата/работодателя
  updateProfile: (data: Record<string, string | undefined>) => apiClient.put('/users/me/profile', data),
  
  // Удаление аккаунта
  deleteAccount: () => apiClient.delete('/users/me'),
}

// Resume API
export const resumeAPI = {
  // Получение всех резюме текущего пользователя
  getAllResumes: () => apiClient.get('/resumes'),
  
  // Получение резюме по ID
  getResumeById: (id: string) => apiClient.get(`/resumes/${id}`),
  
  // Создание нового резюме
  createResume: (data: CreateResumeRequest) => apiClient.post('/resumes', data),
  
  // Обновление резюме
  updateResume: (id: string, data: Partial<CreateResumeRequest>) => apiClient.put(`/resumes/${id}`, data),
  
  // Удаление резюме
  deleteResume: (id: string) => apiClient.delete(`/resumes/${id}`),
}

// Vacancy API
export const vacancyAPI = {
  // Получение всех вакансий текущего работодателя
  getAllVacancies: () => apiClient.get('/vacancies'),
  
  // Получение публичных вакансий
  getPublicVacancies: () => apiClient.get('/vacancies/public'),
  
  // Получение вакансии по ID
  getVacancyById: (id: string) => apiClient.get(`/vacancies/${id}`),
  
  // Создание новой вакансии
  createVacancy: (data: CreateVacancyRequest) => apiClient.post('/vacancies', data),
  
  // Обновление вакансии
  updateVacancy: (id: string, data: Partial<CreateVacancyRequest>) => apiClient.put(`/vacancies/${id}`, data),
  
  // Удаление вакансии
  deleteVacancy: (id: string) => apiClient.delete(`/vacancies/${id}`),
}

// Matching API
export const matchingAPI = {
  getCandidateFavorites: () => apiClient.get('/matching/candidate/favorites'),

  updateCandidateFavorite: (id: string, saved: boolean) =>
    apiClient.put(`/matching/candidate/match/${id}/favorite`, { interested: saved }),

  getCandidateResumeViews: () => apiClient.get('/matching/candidate/resume-views'),
  // Получение совпадений для кандидата
  getCandidateMatches: () => apiClient.get('/matching/candidate/matches'),
  
  // Получение совпадений для работодателя
  getEmployerMatches: () => apiClient.get('/matching/employer/matches'),
  
  // Получение детальной информации о совпадении
  getMatchById: (id: string) => apiClient.get(`/matching/match/${id}`),
  
  // Обновление интереса кандидата к совпадению
  updateCandidateInterest: (id: string, interested: boolean) => 
    apiClient.put(`/matching/candidate/match/${id}/interest`, { interested }),
  
  // Обновление интереса работодателя к совпадению
  updateEmployerInterest: (id: string, interested: boolean) => 
    apiClient.put(`/matching/employer/match/${id}/interest`, { interested }),
  
  // Отправка приглашения кандидату
  createInvitation: (data: CreateInvitationRequest) => apiClient.post('/matching/invitations', data),
  
  // Обновление статуса приглашения
  updateInvitationStatus: (id: string, status: 'accepted' | 'rejected') => 
    apiClient.put(`/matching/invitations/${id}/status`, { status }),
  
  // Получение всех приглашений для кандидата
  getCandidateInvitations: () => apiClient.get('/matching/candidate/invitations'),
  
  // Self Assessment API
  // Создание карты самооценки работодателем
  createSelfAssessmentCard: (data: CreateSelfAssessmentCardRequest) => apiClient.post('/matching/self-assessment', data),
  
  // Создание карты самооценки из шаблона вакансии для совпадения
  createSelfAssessmentCardFromTemplate: (matchId: string) => 
    apiClient.post(`/matching/match/${matchId}/create-self-assessment`),
  
  // Отправка карты самооценки кандидату
  sendSelfAssessmentToCandidate: (cardId: string) => 
    apiClient.post(`/matching/self-assessment/${cardId}/send`),
  
  // Отзыв карты самооценки
  revokeSelfAssessmentCard: (cardId: string) => 
    apiClient.post(`/matching/self-assessment/${cardId}/revoke`),
  
  // Отзыв приглашения на собеседование
  revokeInvitation: (invitationId: string) => 
    apiClient.delete(`/matching/invitations/${invitationId}`),
  
  // Получение всех карт самооценки для кандидата
  getCandidateSelfAssessmentCards: () => 
    apiClient.get('/matching/self-assessment/candidate'),
  
  // Получение карты самооценки для кандидата
  getCandidateSelfAssessmentCard: (cardId: string) => 
    apiClient.get(`/matching/self-assessment/candidate/${cardId}`),
  
  // Заполнение карты самооценки кандидатом
  completeSelfAssessment: (cardId: string, data: CompleteSelfAssessmentRequest) =>
    apiClient.post(`/matching/self-assessment/candidate/${cardId}/complete`, data),
  
  // Получение всех карт самооценки для работодателя
  getEmployerSelfAssessmentCards: () => 
    apiClient.get('/matching/self-assessment/employer'),
  
  // Получение карты самооценки для работодателя
  getEmployerSelfAssessmentCard: (cardId: string) => 
    apiClient.get(`/matching/self-assessment/employer/${cardId}`),
}