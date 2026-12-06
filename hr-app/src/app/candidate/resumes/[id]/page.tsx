'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useState, useEffect } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  FileText, 
  Edit, 
  Trash2, 
  Save,
  Calendar, 
  MapPin, 
  Briefcase,
  GraduationCap,
  Code,
  Clock,
  CheckCircle2
} from 'lucide-react'
import Link from 'next/link'
import { Resume } from '@/types/resume'
import { apiClient, resumeAPI, getApiErrorMessage } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export default function ResumeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [resume, setResume] = useState<Resume | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editedResume, setEditedResume] = useState<Resume | null>(null)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    fetchResume()
  }, [params.id])

  useEffect(() => {
    // Проверяем параметр edit из URL
    const editParam = searchParams.get('edit')
    if (editParam === 'true' && resume && !isEditing) {
      setIsEditing(true)
      setEditedResume(resume)
      // Убираем параметр из URL
      router.replace(`/candidate/resumes/${params.id}`, { scroll: false })
    }
  }, [searchParams, resume, params.id, router, isEditing])

  useEffect(() => {
    if (isEditing && resume && editedResume) {
      const hasChanges = JSON.stringify(resume) !== JSON.stringify(editedResume)
      setHasChanges(hasChanges)
    }
  }, [editedResume, resume, isEditing])

  const fetchResume = async () => {
    setIsLoading(true)
    try {
      // В реальном приложении здесь был бы запрос к API
      // Сейчас используем моковые данные для демонстрации
      if (!isDemoMode()) {
        const { data } = await resumeAPI.getResumeById(String(params.id))
        if (!data.success) throw new Error(data.message)
        setResume(data.data)
        setEditedResume(data.data)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockResume: Resume = {
          id: params.id as string,
          candidateId: 'c1',
          title: 'Fullstack разработчик',
          summary: 'Опытный fullstack разработчик с 5+ годами опыта работы с React, Node.js и TypeScript. Специализируюсь на создании масштабируемых веб-приложений.',
          isActive: true,
          experiences: [
            {
              position: 'Senior Fullstack Developer',
              company: 'ТехноПрогресс',
              location: 'Москва (удаленно)',
              startDate: '2021-01',
              endDate: '',
              isCurrent: true,
              description: 'Разработка и поддержка корпоративных веб-приложений. Работа с командой из 8 разработчиков.',
              achievements: [
                'Повысил производительность приложения на 40%',
                'Внедрил TypeScript в проект',
                'Обучил 3 junior разработчиков'
              ]
            },
            {
              position: 'Frontend Developer',
              company: 'Инновация Софт',
              location: 'Санкт-Петербург',
              startDate: '2019-06',
              endDate: '2020-12',
              isCurrent: false,
              description: 'Разработка пользовательских интерфейсов для веб-приложений',
              achievements: [
                'Оптимизировал процесс разработки',
                'Внедрил систему тестирования'
              ]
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
            { name: 'Node.js', level: 4, years: 4 },
            { name: 'TypeScript', level: 4, years: 4 },
            { name: 'PostgreSQL', level: 3, years: 3 },
            { name: 'MongoDB', level: 3, years: 2 }
          ],
          createdAt: '2023-10-01T00:00:00Z',
          updatedAt: '2023-11-10T00:00:00Z'
        }
        setResume(mockResume)
        setEditedResume(mockResume)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось загрузить резюме'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
    setHasChanges(false)
  }

  const handleSave = async () => {
    if (!editedResume) return

    try {
      // В реальном приложении здесь был бы запрос к API
      const { title, summary, isActive } = editedResume
      const { data } = await resumeAPI.updateResume(String(params.id), { title, summary, isActive })
      if (!data.success) throw new Error(data.message)
      setResume(editedResume)
      setIsEditing(false)
      setHasChanges(false)
      toast({
        title: 'Успешно',
        description: 'Резюме сохранено',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось сохранить резюме'),
        variant: 'destructive',
      })
    }
  }

  const handleFieldChange = <Field extends keyof Resume,>(field: Field, value: Resume[Field]) => {
    if (!editedResume) return
    setEditedResume({ ...editedResume, [field]: value })
  }

  const handleDelete = async () => {
    if (!confirm('Вы уверены, что хотите удалить это резюме?')) return

    try {
      await apiClient.delete(`/resumes/${params.id}`)
      toast({
        title: 'Успешно',
        description: 'Резюме удалено',
      })
      router.push('/candidate/resumes')
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось удалить резюме'),
        variant: 'destructive',
      })
    }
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

  if (!resume) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Резюме не найдено</h3>
            <p className="text-muted-foreground mb-6">
              Резюме с указанным ID не существует или было удалено
            </p>
            <Link href="/candidate/resumes">
              <Button variant="outline">Вернуться к списку резюме</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {isEditing && editedResume ? (
                <Input
                  value={editedResume.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  className="text-3xl font-bold tracking-tight max-w-md"
                />
              ) : (
                <h1 className="text-3xl font-bold tracking-tight">{resume.title}</h1>
              )}
              {!isEditing && (
                resume.isActive ? (
                  <Badge className="bg-green-500/10 text-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Активно
                  </Badge>
                ) : (
                  <Badge variant="secondary">Неактивно</Badge>
                )
              )}
            </div>
            <p className="text-muted-foreground">
              Обновлено: {new Date(resume.updatedAt).toLocaleDateString('ru-RU')}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {isEditing && editedResume && (
              <div className={`${dashboardStyles.detailRow} flex items-center gap-3 p-3`}>
                <Switch
                  id="resume-status"
                  checked={editedResume.isActive}
                  onCheckedChange={(checked) => handleFieldChange('isActive', checked)}
                />
                <Label htmlFor="resume-status" className="cursor-pointer">
                  {editedResume.isActive ? 'Активно (ищу работу)' : 'Неактивно (временно не ищу работу)'}
                </Label>
              </div>
            )}
            <div className="flex gap-2">
              {!isEditing ? (
                <>
                  <Button variant="outline" onClick={handleEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    Редактировать
                  </Button>
                  <Button variant="destructive" onClick={handleDelete}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Удалить
                  </Button>
                </>
              ) : (
                <Button onClick={handleSave} disabled={!hasChanges}>
                  <Save className="h-4 w-4 mr-2" />
                  Сохранить
                </Button>
              )}
            </div>
          </div>
        </DashboardPageHeader>

        <Card>
          <CardHeader>
            <CardTitle>О себе</CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing && editedResume ? (
              <Textarea
                value={editedResume.summary}
                onChange={(e) => handleFieldChange('summary', e.target.value)}
                className="min-h-[100px]"
              />
            ) : (
              <p className="text-muted-foreground whitespace-pre-line">{resume.summary}</p>
            )}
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
            {resume.experiences.map((exp, index) => (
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
            {resume.educations.map((edu, index) => (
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
              {resume.skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-sm py-1 px-3">
                  {skill.name} (Уровень {skill.level}, {skill.years} {skill.years === 1 ? 'год' : skill.years < 5 ? 'года' : 'лет'})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

