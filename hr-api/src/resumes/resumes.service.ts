import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResumeDto, UpdateResumeDto } from './dto';
import { MatchingService } from '../matching/matching.service';

@Injectable()
export class ResumesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => MatchingService))
    private readonly matchingService: MatchingService,
  ) {}

  async getAllResumes(userId: string) {
    // Получаем профиль кандидата
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Получаем все резюме кандидата
    const resumes = await this.prisma.resume.findMany({
      where: {
        candidateId: candidateProfile.id,
      },
      include: {
        experiences: true,
        educations: true,
        skills: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return resumes;
  }

  async getResumeById(userId: string, resumeId: string) {
    // Получаем профиль кандидата
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Получаем резюме
    const resume = await this.prisma.resume.findUnique({
      where: {
        id: resumeId,
      },
      include: {
        experiences: true,
        educations: true,
        skills: true,
      },
    });

    if (!resume) {
      throw new NotFoundException('Резюме не найдено');
    }

    // Проверяем, принадлежит ли резюме данному кандидату
    if (resume.candidateId !== candidateProfile.id) {
      throw new ForbiddenException('Доступ запрещен. Это не ваше резюме');
    }

    return resume;
  }

  async createResume(userId: string, createResumeDto: CreateResumeDto) {
    // Получаем профиль кандидата
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Создаем резюме с вложенными данными (опыт, образование, навыки)
    const resume = await this.prisma.resume.create({
      data: {
        candidateId: candidateProfile.id,
        title: createResumeDto.title,
        summary: createResumeDto.summary,
        isActive: createResumeDto.isActive ?? true,
        experiences: {
          create: createResumeDto.experiences.map(exp => ({
            position: exp.position,
            company: exp.company,
            location: exp.location,
            startDate: new Date(exp.startDate),
            endDate: exp.endDate ? new Date(exp.endDate) : null,
            isCurrent: exp.isCurrent,
            description: exp.description,
            achievements: exp.achievements,
          })),
        },
        educations: {
          create: createResumeDto.educations.map(edu => ({
            institution: edu.institution,
            degree: edu.degree,
            fieldOfStudy: edu.fieldOfStudy,
            startDate: new Date(edu.startDate),
            endDate: edu.endDate ? new Date(edu.endDate) : null,
            isCurrent: edu.isCurrent,
          })),
        },
        skills: {
          create: createResumeDto.skills.map(skill => ({
            name: skill.name,
            level: skill.level,
            years: skill.years,
          })),
        },
      },
      include: {
        experiences: true,
        educations: true,
        skills: true,
      },
    });

    // Автоматически запускаем matching после создания резюме
    if (resume.isActive) {
      await this.matchingService.matchResumeWithVacancies(resume.id).catch(err => {
        console.error('Ошибка при сопоставлении резюме с вакансиями:', err);
      });
    }

    return resume;
  }

  async updateResume(userId: string, resumeId: string, updateResumeDto: UpdateResumeDto) {
    // Получаем профиль кандидата
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Проверяем существование резюме и принадлежность его данному кандидату
    const existingResume = await this.prisma.resume.findUnique({
      where: {
        id: resumeId,
      },
    });

    if (!existingResume) {
      throw new NotFoundException('Резюме не найдено');
    }

    if (existingResume.candidateId !== candidateProfile.id) {
      throw new ForbiddenException('Доступ запрещен. Это не ваше резюме');
    }

    // Обновляем резюме
    const updateData: any = {};

    // Обновляем основные поля резюме, если они указаны
    if (updateResumeDto.title !== undefined) {
      updateData.title = updateResumeDto.title;
    }
    if (updateResumeDto.summary !== undefined) {
      updateData.summary = updateResumeDto.summary;
    }
    if (updateResumeDto.isActive !== undefined) {
      updateData.isActive = updateResumeDto.isActive;
    }

    // Начинаем транзакцию для обновления резюме и связанных данных
    const updatedResume = await this.prisma.$transaction(async (prisma) => {
      // Обновляем основные поля резюме
      await prisma.resume.update({
        where: {
          id: resumeId,
        },
        data: updateData,
      });

      // Если указан опыт работы, обновляем его (удаляем старый и создаем новый)
      if (updateResumeDto.experiences) {
        // Удаляем старый опыт работы
        await prisma.resumeExperience.deleteMany({
          where: {
            resumeId,
          },
        });

        // Создаем новый опыт работы
        await Promise.all(
          updateResumeDto.experiences.map(exp =>
            prisma.resumeExperience.create({
              data: {
                resumeId,
                position: exp.position,
                company: exp.company,
                location: exp.location,
                startDate: new Date(exp.startDate),
                endDate: exp.endDate ? new Date(exp.endDate) : null,
                isCurrent: exp.isCurrent,
                description: exp.description,
                achievements: exp.achievements,
              },
            }),
          ),
        );
      }

      // Если указано образование, обновляем его
      if (updateResumeDto.educations) {
        // Удаляем старое образование
        await prisma.resumeEducation.deleteMany({
          where: {
            resumeId,
          },
        });

        // Создаем новое образование
        await Promise.all(
          updateResumeDto.educations.map(edu =>
            prisma.resumeEducation.create({
              data: {
                resumeId,
                institution: edu.institution,
                degree: edu.degree,
                fieldOfStudy: edu.fieldOfStudy,
                startDate: new Date(edu.startDate),
                endDate: edu.endDate ? new Date(edu.endDate) : null,
                isCurrent: edu.isCurrent,
              },
            }),
          ),
        );
      }

      // Если указаны навыки, обновляем их
      if (updateResumeDto.skills) {
        // Удаляем старые навыки
        await prisma.resumeSkill.deleteMany({
          where: {
            resumeId,
          },
        });

        // Создаем новые навыки
        await Promise.all(
          updateResumeDto.skills.map(skill =>
            prisma.resumeSkill.create({
              data: {
                resumeId,
                name: skill.name,
                level: skill.level,
                years: skill.years,
              },
            }),
          ),
        );
      }

      // Получаем обновленное резюме со всеми связанными данными
      return prisma.resume.findUniqueOrThrow({
        where: {
          id: resumeId,
        },
        include: {
          experiences: true,
          educations: true,
          skills: true,
        },
      });
    });

    if (updatedResume.isActive) {
      await this.matchingService.matchResumeWithVacancies(resumeId).catch((error) => {
        console.error('Ошибка при сопоставлении резюме с вакансиями:', error);
      });
    }

    return updatedResume;
  }

  async deleteResume(userId: string, resumeId: string) {
    // Получаем профиль кандидата
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Проверяем существование резюме и принадлежность его данному кандидату
    const existingResume = await this.prisma.resume.findUnique({
      where: {
        id: resumeId,
      },
    });

    if (!existingResume) {
      throw new NotFoundException('Резюме не найдено');
    }

    if (existingResume.candidateId !== candidateProfile.id) {
      throw new ForbiddenException('Доступ запрещен. Это не ваше резюме');
    }

    // Удаляем резюме (каскадное удаление благодаря Prisma)
    await this.prisma.resume.delete({
      where: {
        id: resumeId,
      },
    });

    return { success: true };
  }
}
