import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateSelfAssessmentCardDto,
  CompleteSelfAssessmentDto,
  SendSelfAssessmentToCandidateDto,
} from './dto';

@Injectable()
export class SelfAssessmentService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Создание карты самооценки работодателем
   */
  async createSelfAssessmentCard(
    userId: string,
    createDto: CreateSelfAssessmentCardDto,
  ) {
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

    // Получаем совпадение
    const match = await this.prisma.match.findUnique({
      where: { id: createDto.matchId },
      include: { vacancy: true, resume: true },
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

    // Проверяем, не создана ли уже карта для этого совпадения
    const existingCard = await this.prisma.selfAssessmentCard.findUnique({
      where: { matchId: createDto.matchId },
    });

    if (existingCard) {
      throw new BadRequestException(
        'Карта самооценки для этого совпадения уже создана',
      );
    }

    // Вычисляем нормативную оценку работодателя (среднее значение нормативных оценок)
    const employerScore =
      createDto.items.reduce((sum, item) => sum + item.normativeScore, 0) /
      createDto.items.length;

    // Создаем карту самооценки
    const card = await this.prisma.selfAssessmentCard.create({
      data: {
        matchId: createDto.matchId,
        status: 'DRAFT',
        employerScore: Math.round(employerScore * 10) / 10,
        items: {
          create: createDto.items.map((item, index) => ({
            category: item.category,
            name: item.name,
            description: item.description,
            normativeScore: item.normativeScore,
            order: item.order || index + 1,
          })),
        },
      },
      include: {
        items: true,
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

  /**
   * Отправка карты самооценки кандидату
   */
  async sendToCandidate(
    userId: string,
    sendDto: SendSelfAssessmentToCandidateDto,
  ) {
    // Проверяем, что пользователь является работодателем
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException(
        'Доступ запрещен. Вы не являетесь работодателем',
      );
    }

    // Получаем карту
    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: sendDto.cardId },
      include: {
        match: {
          include: {
            vacancy: {
              include: {
                employer: true,
              },
            },
          },
        },
      },
    });

    if (!card) {
      throw new NotFoundException('Карта самооценки не найдена');
    }

    // Проверяем, что вакансия принадлежит этому работодателю
    if (card.match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException(
        'У вас нет доступа к этой карте самооценки',
      );
    }

    // Проверяем статус
    if (card.status !== 'DRAFT') {
      throw new BadRequestException(
        'Карта уже отправлена кандидату или заполнена',
      );
    }

    // Обновляем статус и дату отправки
    const updatedCard = await this.prisma.selfAssessmentCard.update({
      where: { id: sendDto.cardId, status: 'DRAFT' },
      data: {
        status: 'SENT_TO_CANDIDATE',
        sentToCandidateAt: new Date(),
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

    return updatedCard;
  }

  /**
   * Отзыв карты самооценки (возврат в статус DRAFT)
   */
  async revokeSelfAssessmentCard(userId: string, cardId: string) {
    // Проверяем, что пользователь является работодателем
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException(
        'Доступ запрещен. Вы не являетесь работодателем',
      );
    }

    // Получаем карту
    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
      include: {
        match: {
          include: {
            vacancy: {
              include: {
                employer: true,
              },
            },
          },
        },
      },
    });

    if (!card) {
      throw new NotFoundException('Карта самооценки не найдена');
    }

    // Проверяем, что вакансия принадлежит этому работодателю
    if (card.match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException(
        'У вас нет доступа к этой карте самооценки',
      );
    }

    // Проверяем статус - можно отозвать только если карта отправлена, но еще не заполнена
    if (card.status !== 'SENT_TO_CANDIDATE') {
      throw new BadRequestException(
        'Карту можно отозвать только если она отправлена, но еще не заполнена кандидатом',
      );
    }

    // Возвращаем карту в статус DRAFT
    const updatedCard = await this.prisma.selfAssessmentCard.update({
      where: { id: cardId, status: 'SENT_TO_CANDIDATE' },
      data: {
        status: 'DRAFT',
        sentToCandidateAt: null,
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

    return updatedCard;
  }

  /**
   * Получение карты самооценки для кандидата (без нормативных оценок)
   */
  async getCardForCandidate(userId: string, cardId: string) {
    // Проверяем, что пользователь является кандидатом
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException(
        'Доступ запрещен. Вы не являетесь кандидатом',
      );
    }

    // Получаем карту
    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
      include: {
        items: {
          orderBy: { order: 'asc' },
        },
        match: {
          include: {
            resume: true,
            vacancy: {
              include: {
                employer: true,
              },
            },
          },
        },
      },
    });

    if (!card || card.status === 'DRAFT') {
      throw new NotFoundException('Карта самооценки не найдена');
    }

    // Проверяем, что резюме принадлежит этому кандидату
    const resumeIds = candidateProfile.resumes.map((r) => r.id);
    if (!resumeIds.includes(card.match.resumeId)) {
      throw new ForbiddenException(
        'У вас нет доступа к этой карте самооценки',
      );
    }

    // Убираем нормативные оценки из ответа (кандидат их не должен видеть)
    const itemsWithoutNormativeScores = card.items.map((item) => ({
      id: item.id,
      category: item.category,
      name: item.name,
      description: item.description,
      candidateHasExperience: item.candidateHasExperience,
      order: item.order,
      // normativeScore не включаем в ответ
    }));

    const { employerScore, ...candidateCard } = card;
    return { ...candidateCard, items: itemsWithoutNormativeScores };
  }

  /**
   * Получение всех карт самооценки для кандидата
   */
  async getCardsForCandidate(userId: string) {
    // Проверяем, что пользователь является кандидатом
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException(
        'Доступ запрещен. Вы не являетесь кандидатом',
      );
    }

    const resumeIds = candidateProfile.resumes.map((r) => r.id);

    // Получаем все совпадения кандидата
    const matches = await this.prisma.match.findMany({
      where: {
        resumeId: { in: resumeIds },
      },
      select: { id: true },
    });

    const matchIds = matches.map((m) => m.id);

    // Получаем все карты самооценки для этих совпадений
    const cards = await this.prisma.selfAssessmentCard.findMany({
      where: {
        matchId: { in: matchIds },
        status: { in: ['SENT_TO_CANDIDATE', 'COMPLETED'] },
      },
      include: {
        items: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            category: true,
            name: true,
            description: true,
            candidateHasExperience: true,
            order: true,
            // normativeScore не включаем
          },
        },
        match: {
          include: {
            vacancy: {
              include: {
                employer: {
                  select: {
                    companyName: true,
                    logoUrl: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return cards.map(({ employerScore, ...candidateCard }) => candidateCard);
  }

  /**
   * Заполнение карты самооценки кандидатом
   */
  async completeSelfAssessment(
    userId: string,
    cardId: string,
    completeDto: CompleteSelfAssessmentDto,
  ) {
    // Проверяем, что пользователь является кандидатом
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException(
        'Доступ запрещен. Вы не являетесь кандидатом',
      );
    }

    // Получаем карту
    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
      include: {
        items: true,
        match: {
          include: {
            resume: true,
          },
        },
      },
    });

    if (!card) {
      throw new NotFoundException('Карта самооценки не найдена');
    }

    // Проверяем, что резюме принадлежит этому кандидату
    const resumeIds = candidateProfile.resumes.map((r) => r.id);
    if (!resumeIds.includes(card.match.resumeId)) {
      throw new ForbiddenException(
        'У вас нет доступа к этой карте самооценки',
      );
    }

    // Проверяем статус
    if (card.status !== 'SENT_TO_CANDIDATE') {
      throw new BadRequestException(
        'Карта самооценки уже заполнена или еще не отправлена',
      );
    }

    // Проверяем, что все пункты заполнены
    if (Object.keys(completeDto.hasExperience).length !== card.items.length) {
      throw new BadRequestException(
        'Необходимо ответить на все пункты самооценки',
      );
    }

    const answers = card.items.map((item) => {
      const candidateHasExperience = completeDto.hasExperience[item.id];
      if (typeof candidateHasExperience !== 'boolean') {
        throw new BadRequestException(`Необходимо ответить на пункт "${item.name}"`);
      }
      return { where: { id: item.id }, data: { candidateHasExperience } };
    });

    // Вычисляем итоговую оценку кандидата согласно новой логике:
    // 1. Для основных процессов (normativeScore >= 3):
    //    - "Да" = normativeScore (нормативная оценка работодателя)
    //    - "Нет" = 1 (отсутствие опыта учитывается в среднем)
    // 2. Для дополнительных процессов (normativeScore < 3):
    //    - "Да" = normativeScore (учитывается в среднем)
    //    - "Нет" = не учитывается в расчете среднего (исключается из знаменателя)
    
    let totalScore = 0;
    let itemsCount = 0; // Количество пунктов, учитываемых в среднем
    
    for (const item of card.items) {
      const hasExperience = completeDto.hasExperience[item.id];
      
      if (hasExperience === true) {
        // Если "Да" - используем нормативную оценку
        totalScore += item.normativeScore;
        itemsCount++;
      } else {
        // Если "Нет"
        if (item.normativeScore >= 3) {
          // Основной процесс - учитываем "Нет" как 1 балл
          totalScore += 1;
          itemsCount++;
        } else {
          // Дополнительный процесс - не учитываем в среднем
          // (не добавляем в itemsCount)
        }
      }
    }
    
    // Вычисляем средний балл только по учитываемым пунктам
    const candidateScore = itemsCount > 0 ? totalScore / itemsCount : 0;

    await this.prisma.selfAssessmentCard.update({
      where: { id: cardId, status: 'SENT_TO_CANDIDATE' },
      data: {
        status: 'COMPLETED',
        candidateScore: Math.round(candidateScore * 10) / 10,
        completedAt: new Date(),
        items: { update: answers },
      },
    });

    return this.getCardForCandidate(userId, cardId);
  }

  /**
   * Получение карты самооценки для работодателя (с нормативными оценками)
   */
  async getCardForEmployer(userId: string, cardId: string) {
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

    // Получаем карту
    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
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
            vacancy: {
              include: {
                employer: true,
              },
            },
          },
        },
      },
    });

    if (!card) {
      throw new NotFoundException('Карта самооценки не найдена');
    }

    // Проверяем, что вакансия принадлежит этому работодателю
    const vacancyIds = employerProfile.vacancies.map((v) => v.id);
    if (!vacancyIds.includes(card.match.vacancyId)) {
      throw new ForbiddenException(
        'У вас нет доступа к этой карте самооценки',
      );
    }

    return card;
  }

  /**
   * Получение всех карт самооценки для работодателя
   */
  async getCardsForEmployer(userId: string) {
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

    const vacancyIds = employerProfile.vacancies.map((v) => v.id);

    // Получаем все совпадения работодателя
    const matches = await this.prisma.match.findMany({
      where: {
        vacancyId: { in: vacancyIds },
      },
      select: { id: true },
    });

    const matchIds = matches.map((m) => m.id);

    // Получаем все карты самооценки для этих совпадений
    const cards = await this.prisma.selfAssessmentCard.findMany({
      where: {
        matchId: { in: matchIds },
      },
      include: {
        items: {
          orderBy: { order: 'asc' },
        },
        match: {
          include: {
            resume: {
              include: {
                candidate: {
                  select: {
                    fullName: true,
                    avatarUrl: true,
                  },
                },
              },
            },
            vacancy: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return cards;
  }
}

