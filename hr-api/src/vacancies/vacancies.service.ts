import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVacancyDto, UpdateVacancyDto } from './dto';
import { MatchingService } from '../matching/matching.service';

@Injectable()
export class VacanciesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => MatchingService))
    private readonly matchingService: MatchingService,
  ) {}

  async getAllVacancies(userId: string) {
    // Получаем профиль работодателя
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Получаем все вакансии работодателя
    const vacancies = await this.prisma.vacancy.findMany({
      where: {
        employerId: employerProfile.id,
      },
      include: {
        requirements: true,
        selfAssessmentTemplate: {
          include: {
            items: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return vacancies;
  }

  async getPublicVacancies() {
    // Получаем все активные вакансии для публичного доступа
    const vacancies = await this.prisma.vacancy.findMany({
      where: {
        isActive: true,
      },
      include: {
        requirements: true,
        employer: {
          select: {
            companyName: true,
            industry: true,
            size: true,
            logoUrl: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return vacancies;
  }

  async getVacancyById(userId: string, vacancyId: string) {
    // Получаем профиль работодателя
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Получаем вакансию
    const vacancy = await this.prisma.vacancy.findUnique({
      where: {
        id: vacancyId,
      },
      include: {
        requirements: true,
        selfAssessmentTemplate: {
          include: {
            items: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    if (!vacancy) {
      throw new NotFoundException('Вакансия не найдена');
    }

    // Проверяем, принадлежит ли вакансия данному работодателю
    if (vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('Доступ запрещен. Это не ваша вакансия');
    }

    return vacancy;
  }

  async createVacancy(userId: string, createVacancyDto: CreateVacancyDto) {
    // Получаем профиль работодателя
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Создаем вакансию с вложенными требованиями и шаблоном карты самооценки
    const vacancy = await this.prisma.vacancy.create({
      data: {
        employerId: employerProfile.id,
        title: createVacancyDto.title,
        description: createVacancyDto.description,
        location: createVacancyDto.location,
        employmentType: createVacancyDto.employmentType,
        salary: { ...createVacancyDto.salary },
        isActive: createVacancyDto.isActive ?? true,
        requirements: {
          create: createVacancyDto.requirements.map(req => ({
            category: req.category,
            name: req.name,
            importance: req.importance,
            minimumLevel: req.minimumLevel,
            isRequired: req.isRequired,
          })),
        },
        selfAssessmentTemplate: createVacancyDto.selfAssessmentItems && createVacancyDto.selfAssessmentItems.length > 0 ? {
          create: {
            items: {
              create: createVacancyDto.selfAssessmentItems.map(item => ({
                category: item.category,
                name: item.name,
                description: item.description,
                normativeScore: item.normativeScore,
                order: item.order,
              })),
            },
          },
        } : undefined,
      },
      include: {
        requirements: true,
        selfAssessmentTemplate: {
          include: {
            items: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    // Автоматически запускаем matching после создания вакансии
    if (vacancy.isActive) {
      await this.matchingService.matchVacancyWithResumes(vacancy.id).catch(err => {
        console.error('Ошибка при сопоставлении вакансии с резюме:', err);
      });
    }

    return vacancy;
  }

  async updateVacancy(userId: string, vacancyId: string, updateVacancyDto: UpdateVacancyDto) {
    // Получаем профиль работодателя
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Проверяем существование вакансии и принадлежность ее данному работодателю
    const existingVacancy = await this.prisma.vacancy.findUnique({
      where: {
        id: vacancyId,
      },
    });

    if (!existingVacancy) {
      throw new NotFoundException('Вакансия не найдена');
    }

    if (existingVacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('Доступ запрещен. Это не ваша вакансия');
    }

    // Обновляем вакансию
    const updateData: any = {};

    // Обновляем основные поля вакансии, если они указаны
    if (updateVacancyDto.title !== undefined) {
      updateData.title = updateVacancyDto.title;
    }
    if (updateVacancyDto.description !== undefined) {
      updateData.description = updateVacancyDto.description;
    }
    if (updateVacancyDto.location !== undefined) {
      updateData.location = updateVacancyDto.location;
    }
    if (updateVacancyDto.employmentType !== undefined) {
      updateData.employmentType = updateVacancyDto.employmentType;
    }
    if (updateVacancyDto.salary !== undefined) {
      updateData.salary = updateVacancyDto.salary;
    }
    if (updateVacancyDto.isActive !== undefined) {
      updateData.isActive = updateVacancyDto.isActive;
    }

    // Начинаем транзакцию для обновления вакансии и связанных данных
    const updatedVacancy = await this.prisma.$transaction(async (prisma) => {
      // Обновляем основные поля вакансии
      await prisma.vacancy.update({
        where: {
          id: vacancyId,
        },
        data: updateData,
      });

      // Если указаны требования, обновляем их (удаляем старые и создаем новые)
      if (updateVacancyDto.requirements) {
        // Удаляем старые требования
        await prisma.vacancyRequirement.deleteMany({
          where: {
            vacancyId,
          },
        });

        // Создаем новые требования
        await Promise.all(
          updateVacancyDto.requirements.map(req =>
            prisma.vacancyRequirement.create({
              data: {
                vacancyId,
                category: req.category,
                name: req.name,
                importance: req.importance,
                minimumLevel: req.minimumLevel,
                isRequired: req.isRequired,
              },
            }),
          ),
        );
      }

      // Получаем обновленную вакансию со всеми связанными данными
      return prisma.vacancy.findUniqueOrThrow({
        where: {
          id: vacancyId,
        },
        include: {
          requirements: true,
        },
      });
    });

    if (updatedVacancy.isActive) {
      await this.matchingService.matchVacancyWithResumes(vacancyId).catch((error) => {
        console.error('Ошибка при сопоставлении вакансии с резюме:', error);
      });
    }

    return updatedVacancy;
  }

  async deleteVacancy(userId: string, vacancyId: string) {
    // Получаем профиль работодателя
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Проверяем существование вакансии и принадлежность ее данному работодателю
    const existingVacancy = await this.prisma.vacancy.findUnique({
      where: {
        id: vacancyId,
      },
    });

    if (!existingVacancy) {
      throw new NotFoundException('Вакансия не найдена');
    }

    if (existingVacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('Доступ запрещен. Это не ваша вакансия');
    }

    // Удаляем вакансию (каскадное удаление благодаря Prisma)
    await this.prisma.vacancy.delete({
      where: {
        id: vacancyId,
      },
    });

    return { success: true };
  }
}
