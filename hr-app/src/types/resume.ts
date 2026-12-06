// Базовые типы для резюме

export interface Skill {
  id?: string
  name: string
  level: number
  years: number
}

export interface Education {
  id?: string
  institution: string
  degree: string
  fieldOfStudy: string
  startDate: string
  endDate: string
  isCurrent: boolean
}

export interface Experience {
  id?: string
  position: string
  company: string
  location: string
  startDate: string
  endDate: string
  isCurrent: boolean
  description: string
  achievements: string[]
}

export interface ResumeFormValues {
  title: string
  summary: string
  experiences: Experience[]
  educations: Education[]
  skills: Skill[]
  isActive: boolean
}

export interface Resume extends ResumeFormValues {
  id: string
  candidateId: string
  createdAt: string
  updatedAt: string
}

// Типы для запросов API
export interface CreateResumeRequest {
  title: string
  summary: string
  experiences: Omit<Experience, 'id'>[]
  educations: Omit<Education, 'id'>[]
  skills: Omit<Skill, 'id'>[]
  isActive: boolean
}

export interface UpdateResumeRequest extends CreateResumeRequest {
  id: string
}

export interface ResumeResponse {
  success: boolean
  data: Resume
  message?: string
}

export interface ResumesListResponse {
  success: boolean
  data: Resume[]
  message?: string
}
