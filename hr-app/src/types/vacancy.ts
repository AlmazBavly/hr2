// Базовые типы для вакансий

export interface VacancyRequirement {
  id?: string
  category: string
  name: string
  importance: number
  minimumLevel: number
  isRequired: boolean
}

export interface Salary {
  min: number
  max: number
  currency: string
}

export interface SelfAssessmentItem {
  category: string
  name: string
  description?: string
  normativeScore: number
  order: number
}

export interface VacancyFormValues {
  title: string
  description: string
  location: string
  employmentType: string
  salary: Salary
  requirements: VacancyRequirement[]
  selfAssessmentItems?: SelfAssessmentItem[]
  isActive: boolean
}

export interface Vacancy extends VacancyFormValues {
  id: string
  employerId: string
  employer?: { companyName: string }
  createdAt: string
  updatedAt: string
}

// Типы для запросов API
export interface CreateVacancyRequest {
  title: string
  description: string
  location: string
  employmentType: string
  salary: Salary
  requirements: Omit<VacancyRequirement, 'id'>[]
  selfAssessmentItems?: SelfAssessmentItem[]
  isActive: boolean
}

export interface UpdateVacancyRequest extends CreateVacancyRequest {
  id: string
}

export interface VacancyResponse {
  success: boolean
  data: Vacancy
  message?: string
}

export interface VacanciesListResponse {
  success: boolean
  data: Vacancy[]
  message?: string
}

// Константы для форм
export const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Полный рабочий день' },
  { value: 'part-time', label: 'Неполный рабочий день' },
  { value: 'contract', label: 'Контракт' },
  { value: 'temporary', label: 'Временно' },
  { value: 'internship', label: 'Стажировка' },
  { value: 'remote', label: 'Удаленно' },
]

export const REQUIREMENT_CATEGORIES = [
  { value: 'hardSkill', label: 'Технический навык' },
  { value: 'softSkill', label: 'Личное качество' },
  { value: 'language', label: 'Язык' },
  { value: 'education', label: 'Образование' },
  { value: 'experience', label: 'Опыт' },
  { value: 'certification', label: 'Сертификат' },
]

export const CURRENCIES = [
  { value: 'RUB', label: '₽ (RUB)' },
  { value: 'USD', label: '$ (USD)' },
  { value: 'EUR', label: '€ (EUR)' },
]

export const IMPORTANCE_LEVELS = [
  { value: 1, label: '1 - Низкая значимость' },
  { value: 2, label: '2 - Средняя значимость' },
  { value: 3, label: '3 - Высокая значимость' },
  { value: 4, label: '4 - Критическая значимость' },
]

export const MINIMUM_LEVELS = [
  { value: 1, label: 'Начальный' },
  { value: 2, label: 'Средний' },
  { value: 3, label: 'Продвинутый' },
  { value: 4, label: 'Эксперт' },
]
