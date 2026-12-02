import { Prisma } from '@prisma/client';
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvitationDto, UpdateInvitationStatusDto } from './dto';

@Injectable()
export class MatchingService {
  constructor(private readonly prisma: PrismaService) {}

  // Получение совпадений для кандидата
  async getCandidateMatches(userId: string, onlySaved = false) {
    // Получение профиля кандидата
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Получение ID всех резюме кандидата
    const resumeIds = candidateProfile.resumes.map(resume => resume.id);

    // Если у кандидата нет резюме, возвращаем пустой массив
    if (resumeIds.length === 0) {
      return [];
    }

    // Получение всех совпадений для резюме кандидата с оценкой 3+ (оптимизировано для избежания N+1)
    const matches = await this.prisma.match.findMany({
      where: {
        resumeId: { in: resumeIds },
        score: { gte: 3 },
        resume: { isActive: true },
        vacancy: {
          isActive: true,
          ...(onlySaved ? { savedBy: { some: { id: candidateProfile.id } } } : {}),
        },
      },
      include: {
        vacancy: {
          include: {
            requirements: {
              take: 10, // Ограничиваем количество требований
              select: {
                id: true,
                category: true,
                name: true,
                importance: true,
                minimumLevel: true,
                isRequired: true,
              },
            },
            savedBy: { where: { id: candidateProfile.id }, select: { id: true } },
            employer: {
              select: {
                id: true,
                companyName: true,
                industry: true,
                size: true,
                logoUrl: true,
              },
            },
          },
        },
        resume: {
          select: {
            id: true,
            title: true,
            skills: {
              take: 10,
              select: { id: true, name: true, level: true },
            },
          },
        },
        invitations: {
          where: { fromEmployer: true },
          select: {
            id: true,
            status: true,
            interviewFormat: true,
            createdAt: true,
          },
          take: 1, // Только последнее приглашение
        },
        selfAssessmentCard: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      ...(onlySaved ? { distinct: ['vacancyId'] } : {}),
      take: 100,
      orderBy: {
        score: 'desc',
      },
    });

    // Отмечаем, что кандидат просмотрел совпадения
    await Promise.all(
      matches.map(match =>
        this.prisma.match.update({
          where: { id: match.id },
          data: { candidateViewed: true },
        }),
      ),
    );

    return matches.map(({ vacancy: { savedBy, ...vacancy }, ...match }) => ({
      ...match,
      vacancy,
      isSaved: savedBy.length > 0,
    }));
  }

  // Получение совпадений для работодателя
  async getEmployerMatches(userId: string) {
    // Получение профиля работодателя
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Получение ID всех вакансий работодателя
    const vacancyIds = employerProfile.vacancies.map(vacancy => vacancy.id);

    // Если у работодателя нет вакансий, возвращаем пустой массив
    if (vacancyIds.length === 0) {
      return [];
    }

    // Получение всех совпадений для вакансий работодателя с оценкой 3+
    const matches = await this.prisma.match.findMany({
      where: {
        vacancyId: { in: vacancyIds },
        score: { gte: 3 },
        resume: { isActive: true },
        vacancy: { isActive: true },
      },
      include: {
        vacancy: { select: { id: true, title: true, selfAssessmentTemplate: { select: { id: true } } } },
        resume: {
          include: {
            skills: true,
            experiences: true,
            educations: true,
            candidate: {
              select: {
                fullName: true,
                location: true,
                avatarUrl: true,
              },
            },
          },
        },
        invitations: {
          where: {
            fromEmployer: true,

          },
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        selfAssessmentCard: {
          select: {
            id: true,
            status: true,
            sentToCandidateAt: true,
            candidateScore: true,
            items: { select: { candidateHasExperience: true } },
          },
        },
      },
      orderBy: {
        score: 'desc',
      },
    });

    return matches;
  }

  // Получение детальной информации о совпадении
  async getMatchById(userId: string, matchId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: {
        resume: {
          include: {
            skills: true,
            experiences: true,
            educations: true,
            candidate: true,
          },
        },
        vacancy: {
          include: {
            requirements: true,
            employer: true,
            selfAssessmentTemplate: { select: { id: true } },
          },
        },
        invitations: {
          where: {
            fromEmployer: true,
          },
          select: {
            id: true,
            status: true,
            message: true,
            fromEmployer: true,
            interviewFormat: true,
            createdAt: true,
          },
        },
        selfAssessmentCard: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    // Проверяем, имеет ли пользователь доступ к этому совпадению
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        candidateProfile: true,
        employerProfile: true,
      },
    });

    let hasAccess = false;

    if (user?.userType === 'CANDIDATE' && user.candidateProfile) {
      // Проверяем, принадлежит ли резюме этому кандидату
      const resume = await this.prisma.resume.findUnique({
        where: { id: match.resumeId },
        select: { candidateId: true },
      });
      hasAccess = resume?.candidateId === user.candidateProfile.id;
    } else if (user.userType === 'EMPLOYER' && user.employerProfile) {
      // Проверяем, принадлежит ли вакансия этому работодателю
      const vacancy = await this.prisma.vacancy.findUnique({
        where: { id: match.vacancyId },
        select: { employerId: true },
      });
      hasAccess = vacancy?.employerId === user.employerProfile.id;
    }

    if (!hasAccess) {
      throw new ForbiddenException('У вас нет доступа к этому совпадению');
    }

    if (user.userType === 'EMPLOYER' && !match.employerViewedAt) {
      await this.prisma.match.updateMany({
        where: { id: match.id, employerViewedAt: null },
        data: { employerViewed: true, employerViewedAt: new Date() },
      });
    }

    return match;
  }

  async updateCandidateFavorite(userId: string, matchId: string, saved: boolean) {
    const match = await this.prisma.match.findFirst({
      where: { id: matchId, resume: { candidate: { userId } } },
      select: { vacancyId: true, resume: { select: { candidateId: true } } },
    });
    if (!match) throw new NotFoundException('Совпадение не найдено');

    const candidate = { id: match.resume.candidateId };
    await this.prisma.vacancy.update({
      where: { id: match.vacancyId },
      data: { savedBy: saved ? { connect: candidate } : { disconnect: candidate } },
    });

    return { saved };
  }

  // Обновление интереса к совпадению (для кандидата)
  async updateCandidateInterest(userId: string, matchId: string, interested: boolean) {
    // Проверяем, что пользователь является кандидатом и имеет доступ к совпадению
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: { resume: true },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    const resumeIds = candidateProfile.resumes.map(resume => resume.id);
    if (!resumeIds.includes(match.resumeId)) {
      throw new ForbiddenException('У вас нет доступа к этому совпадению');
    }

    // Обновляем интерес кандидата к совпадению
    return this.prisma.match.update({
      where: { id: matchId },
      data: { candidateInterested: interested },
    });
  }

  // Обновление интереса к совпадению (для работодателя)
  async updateEmployerInterest(userId: string, matchId: string, interested: boolean) {
    // Проверяем, что пользователь является работодателем и имеет доступ к совпадению
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: { vacancy: true },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    const vacancyIds = employerProfile.vacancies.map(vacancy => vacancy.id);
    if (!vacancyIds.includes(match.vacancyId)) {
      throw new ForbiddenException('У вас нет доступа к этому совпадению');
    }

    // Обновляем интерес работодателя к совпадению
    const updatedMatch = await this.prisma.match.update({
      where: { id: matchId },
      data: { employerInterested: interested },
    });

    return updatedMatch;
  }

  /**
   * Создание карты самооценки из шаблона вакансии для конкретного совпадения
   */
  async createSelfAssessmentCardFromTemplate(userId: string, matchId: string) {
    // Проверяем, что пользователь является работодателем
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException(
        'Доступ запрещен. Вы не являетесь работодателем',
      );
    }

    // Получаем совпадение с вакансией
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: {
        vacancy: {
          include: {
            selfAssessmentTemplate: {
              include: {
                items: {
                  orderBy: { order: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    // Проверяем, принадлежит ли вакансия этому работодателю
    const vacancyIds = employerProfile.vacancies.map((v) => v.id);
    if (!vacancyIds.includes(match.vacancyId)) {
      throw new ForbiddenException(
        'У вас нет доступа к этому совпадению',
      );
    }

    // Проверяем наличие шаблона карты самооценки
    if (!match.vacancy.selfAssessmentTemplate || !match.vacancy.selfAssessmentTemplate.items || match.vacancy.selfAssessmentTemplate.items.length === 0) {
      throw new BadRequestException(
        'Для этой вакансии не создана карта самооценки. Создайте карту самооценки в настройках вакансии.',
      );
    }

    // Проверяем, не создана ли уже карта для этого совпадения
    const existingCard = await this.prisma.selfAssessmentCard.findUnique({
      where: { matchId },
    });

    if (existingCard) {
      throw new BadRequestException(
        'Карта самооценки для этого совпадения уже создана',
      );
    }

    // Вычисляем нормативную оценку работодателя
    const template = match.vacancy.selfAssessmentTemplate;
    const employerScore =
      template.items.reduce((sum, item) => sum + item.normativeScore, 0) /
      template.items.length;

    // Создаем карту самооценки из шаблона
    const card = await this.prisma.selfAssessmentCard.create({
      data: {
        matchId: matchId,
        status: 'DRAFT',
        employerScore: Math.round(employerScore * 10) / 10,
        items: {
          create: template.items.map((item) => ({
            category: item.category,
            name: item.name,
            description: item.description,
            normativeScore: item.normativeScore,
            order: item.order,
          })),
        },
      },
      include: {
        items: {
          orderBy: { order: 'asc' },
        },
        match: {
          include: {
            resume: {
              include: {
                candidate: true,
              },
            },
            vacancy: true,
          },
        },
      },
    });

    return card;
  }

  // Отправка приглашения кандидату
  async createInvitation(userId: string, createInvitationDto: CreateInvitationDto) {
    // Проверяем, что пользователь является работодателем
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Получаем совпадение
    const match = await this.prisma.match.findUnique({
      where: { id: createInvitationDto.matchId },
      include: { vacancy: true, resume: true },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    // Проверяем, принадлежит ли вакансия этому работодателю
    const vacancyIds = employerProfile.vacancies.map(vacancy => vacancy.id);
    if (!vacancyIds.includes(match.vacancyId)) {
      throw new ForbiddenException('У вас нет доступа к этому совпадению');
    }

    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { matchId: match.id },
      select: { status: true },
    });
    if (card?.status === 'SENT_TO_CANDIDATE') {
      throw new BadRequestException('Дождитесь ответов кандидата на вопросы самооценки');
    }

    // Создаем приглашение с обработкой race condition через UNIQUE constraint
    try {
      const invitation = await this.prisma.invitation.create({
        data: {
          matchId: match.id,
          fromEmployer: true,
          message: createInvitationDto.message,
          status: 'PENDING',
          resumeId: match.resumeId,
          vacancyId: match.vacancyId,
          interviewFormat: createInvitationDto.interviewFormat,
        },
      });

      return invitation;
    } catch (error) {
      // Обработка ошибки уникальности (race condition предотвращен)
      if (error.code === 'P2002') {
        throw new BadRequestException('Приглашение уже отправлено для этого совпадения');
      }
      throw error;
    }
  }

  /**
   * Отзыв приглашения (удаление)
   */
  async revokeInvitation(userId: string, invitationId: string) {
    // Проверяем, что пользователь является работодателем
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    // Получаем приглашение
    const invitation = await this.prisma.invitation.findUnique({
      where: { id: invitationId },
      include: {
        match: {
          include: {
            vacancy: true,
          },
        },
      },
    });

    if (!invitation) {
      throw new NotFoundException('Приглашение не найдено');
    }

    // Проверяем, что приглашение от работодателя
    if (!invitation.fromEmployer) {
      throw new ForbiddenException('Это приглашение не от работодателя');
    }

    // Проверяем, что вакансия принадлежит этому работодателю
    const vacancyIds = employerProfile.vacancies.map(vacancy => vacancy.id);
    if (!vacancyIds.includes(invitation.match.vacancyId)) {
      throw new ForbiddenException('У вас нет доступа к этому приглашению');
    }

    // Проверяем статус - можно отозвать только если приглашение еще не принято/отклонено
    if (invitation.status !== 'PENDING') {
      throw new BadRequestException(
        'Приглашение можно отозвать только если оно еще не принято или отклонено кандидатом',
      );
    }

    // Удаляем приглашение
    const deleted = await this.prisma.invitation.deleteMany({
      where: { id: invitationId, status: 'PENDING' },
    });
    if (deleted.count === 0) throw new BadRequestException('Статус приглашения уже изменился');

    return { success: true, message: 'Приглашение успешно отозвано' };
  }

  // Обновление статуса приглашения
  async updateInvitationStatus(
    userId: string,
    invitationId: string,
    updateInvitationStatusDto: UpdateInvitationStatusDto,
  ) {
    // Получаем приглашение
    const invitation = await this.prisma.invitation.findUnique({
      where: { id: invitationId },
      include: { match: true },
    });

    if (!invitation) {
      throw new NotFoundException('Приглашение не найдено');
    }

    // Проверяем, что пользователь имеет доступ к приглашению
    // Только кандидат может обновлять статус приглашения от работодателя
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Проверяем, что приглашение относится к резюме кандидата
    const resumeIds = candidateProfile.resumes.map(resume => resume.id);
    if (!resumeIds.includes(invitation.match.resumeId)) {
      throw new ForbiddenException('У вас нет доступа к этому приглашению');
    }

    // Проверяем, что приглашение отправлено работодателем
    if (!invitation.fromEmployer) {
      throw new BadRequestException('Это не приглашение от работодателя');
    }

    // Обновляем статус приглашения
    const status = updateInvitationStatusDto.status.toUpperCase() as 'ACCEPTED' | 'REJECTED';
    if (invitation.status === status) return invitation;
    try {
      return await this.prisma.invitation.update({
        where: { id: invitationId, status: 'PENDING' },
        data: { status },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2002', 'P2025'].includes(error.code)) {
        throw new BadRequestException('Статус приглашения уже изменился');
      }
      throw error;
    }
  }

  async getCandidateResumeViews(userId: string) {
    const views = await this.prisma.match.findMany({
      where: {
        resume: { candidate: { userId } },
        employerViewedAt: { not: null },
      },
      select: {
        id: true,
        employerViewedAt: true,
        resume: { select: { id: true, title: true } },
        vacancy: { select: { title: true, employer: { select: { companyName: true } } } },
      },
      orderBy: { employerViewedAt: 'desc' },
    });

    return views.map(({ id, employerViewedAt, resume, vacancy }) => ({
      id,
      resumeId: resume.id,
      resumeTitle: resume.title,
      companyName: vacancy.employer.companyName,
      vacancyTitle: vacancy.title,
      viewedAt: employerViewedAt,
    }));
  }

  // Получение всех приглашений для кандидата
  async getCandidateInvitations(userId: string) {
    // Проверяем, что пользователь является кандидатом
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    // Получаем ID всех резюме кандидата
    const resumeIds = candidateProfile.resumes.map(resume => resume.id);

    // Если у кандидата нет резюме, возвращаем пустой массив
    if (resumeIds.length === 0) {
      return [];
    }

    // Получаем все приглашения для резюме кандидата
    const invitations = await this.prisma.invitation.findMany({
      where: {
        resumeId: { in: resumeIds },
        fromEmployer: true,
      },
      include: {
        match: {
          select: {
            selfAssessmentCard: {
              select: {
                id: true,
                status: true,
                sentToCandidateAt: true,
                completedAt: true,
                items: {
                  select: { id: true, name: true, description: true, category: true, candidateHasExperience: true },
                },
              },
            },
          },
        },
        vacancy: {
          include: {
            employer: {
              select: {
                companyName: true,
                industry: true,
                size: true,
                logoUrl: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return invitations.map(({ match, ...invitation }) => ({
      ...invitation,
      status: invitation.status.toLowerCase(),
      vacancyTitle: invitation.vacancy.title,
      companyName: invitation.vacancy.employer.companyName,
      selfAssessmentCard: match.selfAssessmentCard?.status === 'DRAFT' ? null : match.selfAssessmentCard,
    }));
  }

  // Алгоритм сопоставления резюме и вакансий
  // Этот метод будет вызываться при создании нового резюме или вакансии
  async matchResumeWithVacancies(resumeId: string) {
    const resume = await this.prisma.resume.findUnique({
      where: { id: resumeId },
      include: {
        skills: true,
        experiences: true,
        educations: true,
      },
    });

    if (!resume) {
      throw new NotFoundException('Резюме не найдено');
    }

    // Получаем все активные вакансии
    const vacancies = await this.prisma.vacancy.findMany({
      where: { isActive: true },
      include: {
        requirements: true,
      },
    });

    if (!resume.isActive) return [];

    const matches = await Promise.all(vacancies.map(vacancy => this.saveMatch(resume, vacancy)));
    return matches.filter(match => match !== null);
  }

  // Алгоритм сопоставления вакансий и резюме
  // Этот метод будет вызываться при создании новой вакансии
  async matchVacancyWithResumes(vacancyId: string) {
    const vacancy = await this.prisma.vacancy.findUnique({
      where: { id: vacancyId },
      include: {
        requirements: true,
      },
    });

    if (!vacancy) {
      throw new NotFoundException('Вакансия не найдена');
    }

    // Получаем все активные резюме
    const resumes = await this.prisma.resume.findMany({
      where: { isActive: true },
      include: {
        skills: true,
        experiences: true,
        educations: true,
      },
    });

    if (!vacancy.isActive) return [];

    const matches = await Promise.all(resumes.map(resume => this.saveMatch(resume, vacancy)));
    return matches.filter(match => match !== null);
  }

  private async saveMatch(
    resume: Prisma.ResumeGetPayload<{ include: { skills: true; experiences: true; educations: true } }>,
    vacancy: Prisma.VacancyGetPayload<{ include: { requirements: true } }>,
  ) {
    const { score, criteriaScores } = this.calculateMatchScore(resume, vacancy);
    const key = { resumeId: resume.id, vacancyId: vacancy.id };
    const scores = { score, criteriaScores };

    if (score < 3) {
      await this.prisma.match.updateMany({ where: key, data: scores });
      return null;
    }

    return this.prisma.match.upsert({
      where: { resumeId_vacancyId: key },
      create: { ...key, ...scores },
      update: scores,
    });
  }

  /**
   * Методика 1. Оценка документов кандидата
   * 
   * Алгоритм оценки соответствия резюме кандидата требованиям вакансии:
   * 1. Для каждого требования вакансии выполняется проверка наличия и соответствия в документах кандидата
   * 2. Каждый критерий оценивается по шкале 1-4:
   *    - 1 балл: Критерий не выполнен или не найден в документах
   *    - 2 балла: Критерий частично выполнен (ниже минимального уровня)
   *    - 3 балла: Критерий полностью выполнен (соответствует минимальному уровню)
   *    - 4 балла: Критерий превышает требования (превосходит минимальный уровень)
   * 3. Оценки умножаются на вес важности критерия (importance: 1-4)
   * 4. Вычисляется средняя взвешенная оценка
   * 5. Обязательные требования (isRequired=true) с оценкой 1 автоматически снижают итоговую оценку до 1
   */
  private calculateMatchScore(resume: any, vacancy: any) {
    // Шаг 1: Инициализация структур для хранения оценок
    const criteriaScores = []; // Массив детальных оценок по каждому критерию
    let totalScore = 0; // Сумма взвешенных оценок
    let totalWeight = 0; // Сумма весов всех критериев

    // Шаг 2: Оценка соответствия по каждому требованию вакансии
    for (const requirement of vacancy.requirements) {
      // 2.1. Определение веса критерия (важность от 1 до 4)
      const weight = requirement.importance;
      totalWeight += weight;

      // 2.2. Начальная оценка (по умолчанию - не соответствует)
      let criteriaScore = 1;
      let comment = '';

      // 2.3. Оценка в зависимости от категории требования
      if (requirement.category === 'hardSkill' || requirement.category === 'softSkill') {
        // Оценка навыков (hard skills и soft skills)
        criteriaScore = this.evaluateSkillCriterion(resume, requirement);
        comment = this.getSkillComment(resume, requirement, criteriaScore);
      } else if (requirement.category === 'experience') {
        // Оценка опыта работы
        criteriaScore = this.evaluateExperienceCriterion(resume, requirement);
        comment = this.getExperienceComment(resume, requirement, criteriaScore);
      } else if (requirement.category === 'education') {
        // Оценка образования
        criteriaScore = this.evaluateEducationCriterion(resume, requirement);
        comment = this.getEducationComment(resume, requirement, criteriaScore);
      }

      // Шаг 3: Обработка обязательных требований
      // Если обязательное требование не выполнено (оценка = 1), итоговая оценка = 1
      if (requirement.isRequired && criteriaScore === 1) {
        totalScore = 1;
        totalWeight = 1;
        // Добавляем информацию о критическом несоответствии
        criteriaScores.push({
          criteriaId: requirement.id,
          criteriaName: requirement.name,
          category: requirement.category,
          score: criteriaScore,
          comment: `КРИТИЧНО: Обязательное требование не выполнено. ${comment}`,
        });
        // Прерываем оценку, так как обязательное требование не выполнено
        break;
      } else {
        // Шаг 4: Учет оценки с весом важности
        totalScore += criteriaScore * weight;
        
        // Сохранение детальной оценки по критерию
        criteriaScores.push({
          criteriaId: requirement.id,
          criteriaName: requirement.name,
          category: requirement.category,
          score: criteriaScore,
          comment,
        });
      }
    }

    // Шаг 5: Вычисление итоговой взвешенной оценки
    const finalScore = totalWeight > 0 ? totalScore / totalWeight : 1;

    // Шаг 6: Округление до одного десятичного знака
    const roundedScore = Math.round(finalScore * 10) / 10;

    return {
      score: roundedScore,
      criteriaScores,
    };
  }

  /**
   * Оценка навыка (hard skill или soft skill)
   * Возвращает оценку от 1 до 4
   */
  private evaluateSkillCriterion(resume: any, requirement: any): number {
    // Поиск соответствующего навыка в резюме
    const skill = resume.skills.find(
      (s: any) => s.name.toLowerCase() === requirement.name.toLowerCase(),
    );

    if (!skill) {
      return 1; // Навык не найден
    }

    // Сравнение уровня навыка с требуемым минимальным уровнем
    if (skill.level < requirement.minimumLevel) {
      return 2; // Частично соответствует (ниже требуемого)
    } else if (skill.level === requirement.minimumLevel) {
      return 3; // Полностью соответствует
    } else {
      return 4; // Превосходит требования
    }
  }

  /**
   * Комментарий к оценке навыка
   */
  private getSkillComment(resume: any, requirement: any, score: number): string {
    const skill = resume.skills.find(
      (s: any) => s.name.toLowerCase() === requirement.name.toLowerCase(),
    );

    if (!skill) {
      return 'Навык не найден в документах кандидата';
    }

    switch (score) {
      case 2:
        return `Уровень навыка ниже требуемого. Требуется: ${requirement.minimumLevel}, у кандидата: ${skill.level}`;
      case 3:
        return `Уровень навыка соответствует требованиям: ${skill.level}`;
      case 4:
        return `Уровень навыка превышает требования. Требуется: ${requirement.minimumLevel}, у кандидата: ${skill.level}`;
      default:
        return 'Навык не найден';
    }
  }

  /**
   * Оценка опыта работы
   * Возвращает оценку от 1 до 4
   */
  private evaluateExperienceCriterion(resume: any, requirement: any): number {
    // Проверка наличия соответствующего опыта работы
    const experienceMatch = resume.experiences.some((exp: any) =>
      exp.position.toLowerCase().includes(requirement.name.toLowerCase()) ||
      exp.company.toLowerCase().includes(requirement.name.toLowerCase()),
    );

    if (!experienceMatch) {
      return 1; // Соответствующий опыт не найден
    }

    // Вычисление общего стажа работы в годах
    const totalExperience = this.calculateTotalExperience(resume.experiences);

    // Сравнение опыта с требуемым минимальным уровнем (в годах)
    if (totalExperience < requirement.minimumLevel) {
      return 2; // Частично соответствует
    } else if (totalExperience >= requirement.minimumLevel * 1.5) {
      return 4; // Значительно превышает требования
    } else {
      return 3; // Соответствует требованиям
    }
  }

  /**
   * Вычисление общего стажа работы в годах
   */
  private calculateTotalExperience(experiences: any[]): number {
    return experiences.reduce((total, exp) => {
      const startDate = new Date(exp.startDate);
      const endDate = exp.isCurrent ? new Date() : new Date(exp.endDate);
      const years = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
      return total + Math.max(0, years); // Исключаем отрицательные значения
    }, 0);
  }

  /**
   * Комментарий к оценке опыта работы
   */
  private getExperienceComment(resume: any, requirement: any, score: number): string {
    const experienceMatch = resume.experiences.some((exp: any) =>
      exp.position.toLowerCase().includes(requirement.name.toLowerCase()) ||
      exp.company.toLowerCase().includes(requirement.name.toLowerCase()),
    );

    if (!experienceMatch) {
      return 'Соответствующий опыт работы не найден в документах кандидата';
    }

    const totalExperience = this.calculateTotalExperience(resume.experiences);

    switch (score) {
      case 2:
        return `Опыт работы меньше требуемого. Требуется: ${requirement.minimumLevel} лет, у кандидата: ${totalExperience.toFixed(1)} лет`;
      case 3:
        return `Опыт работы соответствует требованиям: ${totalExperience.toFixed(1)} лет`;
      case 4:
        return `Опыт работы значительно превышает требования. Требуется: ${requirement.minimumLevel} лет, у кандидата: ${totalExperience.toFixed(1)} лет`;
      default:
        return 'Опыт не найден';
    }
  }

  /**
   * Оценка образования
   * Возвращает оценку от 1 до 4
   */
  private evaluateEducationCriterion(resume: any, requirement: any): number {
    // Проверка наличия соответствующего образования
    const educationMatch = resume.educations.some((edu: any) =>
      edu.institution.toLowerCase().includes(requirement.name.toLowerCase()) ||
      edu.fieldOfStudy.toLowerCase().includes(requirement.name.toLowerCase()) ||
      edu.degree.toLowerCase().includes(requirement.name.toLowerCase()),
    );

    if (!educationMatch) {
      return 1; // Соответствующее образование не найдено
    }

    return 3; // Соответствует требованиям
  }

  /**
   * Комментарий к оценке образования
   */
  private getEducationComment(resume: any, requirement: any, score: number): string {
    const educationMatch = resume.educations.some((edu: any) =>
      edu.institution.toLowerCase().includes(requirement.name.toLowerCase()) ||
      edu.fieldOfStudy.toLowerCase().includes(requirement.name.toLowerCase()) ||
      edu.degree.toLowerCase().includes(requirement.name.toLowerCase()),
    );

    if (!educationMatch) {
      return 'Соответствующее образование не найдено в документах кандидата';
    }

    if (score === 3) {
      return 'Образование соответствует требованиям вакансии';
    }

    return 'Образование не соответствует требованиям';
  }
}
