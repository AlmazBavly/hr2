# Документация для бэкенд-инженера

## 📋 Содержание
- [Основные контроллеры](#основные-контроллеры)
- [Сервисы](#сервисы)
- [DTO (Data Transfer Objects)](#dto-data-transfer-objects)
- [Entity и Prisma Schema](#entity-и-prisma-schema)
- [Middleware и Guards](#middleware-и-guards)
- [Конфигурация базы данных](#конфигурация-базы-данных)
- [Аутентификация и API роуты](#аутентификация-и-api-роуты)

---

## Основные контроллеры

### Корневой модуль: `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ResumesModule } from './resumes/resumes.module';
import { VacanciesModule } from './vacancies/vacancies.module';
import { MatchingModule } from './matching/matching.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ResumesModule,
    VacanciesModule,
    MatchingModule,
  ],
})
export class AppModule {}
```

### Точка входа: `src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS setup for frontend
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  });
  
  // API prefix
  app.setGlobalPrefix('api');
  
  // Validation
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));
  
  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('TalentMatch API')
    .setDescription('API документация для TalentMatch')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
  
  // Start the server
  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
```

### Auth Controller: `src/auth/auth.controller.ts`

```typescript
import { Body, Controller, Post, UseGuards, Get, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterCandidateDto, RegisterEmployerDto, RefreshTokenDto } from './dto';
import { JwtRefreshAuthGuard } from './guards/jwt-refresh-auth.guard';
import { Request } from 'express';
import { BaseResponse } from '../common/types';

@ApiTags('Аутентификация')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('candidate/register')
  @ApiOperation({ summary: 'Регистрация кандидата' })
  @ApiResponse({ status: 201, description: 'Кандидат успешно зарегистрирован' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async registerCandidate(@Body() dto: RegisterCandidateDto): Promise<BaseResponse<any>> {
    const result = await this.authService.registerCandidate(dto);
    return {
      success: true,
      data: {
        user: result.user,
        token: result.tokens.accessToken,
      },
      message: 'Кандидат успешно зарегистрирован',
    };
  }

  @Post('employer/register')
  @ApiOperation({ summary: 'Регистрация работодателя' })
  @ApiResponse({ status: 201, description: 'Работодатель успешно зарегистрирован' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async registerEmployer(@Body() dto: RegisterEmployerDto): Promise<BaseResponse<any>> {
    const result = await this.authService.registerEmployer(dto);
    return {
      success: true,
      data: {
        user: result.user,
        token: result.tokens.accessToken,
      },
      message: 'Работодатель успешно зарегистрирован',
    };
  }

  @Post('login')
  @ApiOperation({ summary: 'Вход в систему' })
  @ApiResponse({ status: 200, description: 'Вход успешно выполнен' })
  @ApiResponse({ status: 401, description: 'Неверные учетные данные' })
  async login(@Body() dto: LoginDto): Promise<BaseResponse<any>> {
    const result = await this.authService.login(dto);
    return {
      success: true,
      data: {
        user: result.user,
        token: result.tokens.accessToken,
      },
      message: 'Вход выполнен успешно',
    };
  }

  @Post('refresh')
  @UseGuards(JwtRefreshAuthGuard)
  @ApiOperation({ summary: 'Обновление токена' })
  async refresh(@Req() req: Request, @Body() dto: RefreshTokenDto): Promise<BaseResponse<any>> {
    const tokens = await this.authService.refreshToken(req.user.id);
    return {
      success: true,
      data: { token: tokens.accessToken },
      message: 'Токен обновлен',
    };
  }
}
```

### Matching Controller: `src/matching/matching.controller.ts`

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Put,
  Delete,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MatchingService } from './matching.service';
import { SelfAssessmentService } from './self-assessment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  UpdateInterestDto,
  CreateInvitationDto,
  UpdateInvitationStatusDto,
  CreateSelfAssessmentCardDto,
  CompleteSelfAssessmentDto,
  SendSelfAssessmentToCandidateDto,
} from './dto';
import { BaseResponse } from '../common/types';
import { UserType } from '../common/types';

@ApiTags('Сопоставления')
@Controller('matching')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchingController {
  constructor(
    private readonly matchingService: MatchingService,
    private readonly selfAssessmentService: SelfAssessmentService,
  ) {}

  @Get('candidate/matches')
  @ApiOperation({ summary: 'Получение совпадений для кандидата' })
  @ApiResponse({ status: 200, description: 'Совпадения успешно получены' })
  async getCandidateMatches(@Request() req): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.CANDIDATE) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }
    const matches = await this.matchingService.getCandidateMatches(req.user.id);
    return { success: true, data: matches };
  }

  @Get('employer/matches')
  @ApiOperation({ summary: 'Получение совпадений для работодателя' })
  @ApiResponse({ status: 200, description: 'Совпадения успешно получены' })
  async getEmployerMatches(@Request() req): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.EMPLOYER) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }
    const matches = await this.matchingService.getEmployerMatches(req.user.id);
    return { success: true, data: matches };
  }

  @Get('match/:id')
  @ApiOperation({ summary: 'Получение деталей совпадения' })
  async getMatchById(@Request() req, @Param('id') id: string): Promise<BaseResponse<any>> {
    const match = await this.matchingService.getMatchById(req.user.id, id);
    return { success: true, data: match };
  }

  @Put('match/:id/interest')
  @ApiOperation({ summary: 'Обновление интереса к совпадению' })
  async updateInterest(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateInterestDto,
  ): Promise<BaseResponse<any>> {
    if (req.user.userType === UserType.CANDIDATE) {
      await this.matchingService.updateCandidateInterest(req.user.id, id, dto.interested);
    } else {
      await this.matchingService.updateEmployerInterest(req.user.id, id, dto.interested);
    }
    return { success: true, message: 'Интерес обновлен' };
  }

  @Post('match/:matchId/create-self-assessment')
  @ApiOperation({ summary: 'Создание карты самооценки из шаблона вакансии' })
  async createSelfAssessmentCardFromTemplate(
    @Request() req,
    @Param('matchId') matchId: string,
  ): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.EMPLOYER) {
      throw new ForbiddenException('Доступ запрещен');
    }
    const card = await this.matchingService.createSelfAssessmentCardFromTemplate(req.user.id, matchId);
    return { success: true, data: card };
  }

  @Post('self-assessment/:cardId/send')
  @ApiOperation({ summary: 'Отправка карты самооценки кандидату' })
  async sendSelfAssessmentToCandidate(
    @Request() req,
    @Param('cardId') cardId: string,
  ): Promise<BaseResponse<any>> {
    await this.selfAssessmentService.sendToCandidate(req.user.id, cardId);
    return { success: true, message: 'Карта отправлена кандидату' };
  }

  @Post('self-assessment/candidate/:cardId/complete')
  @ApiOperation({ summary: 'Заполнение карты самооценки кандидатом' })
  async completeSelfAssessment(
    @Request() req,
    @Param('cardId') cardId: string,
    @Body() dto: CompleteSelfAssessmentDto,
  ): Promise<BaseResponse<any>> {
    const result = await this.selfAssessmentService.completeSelfAssessment(req.user.id, cardId, dto);
    return { success: true, data: result };
  }

  @Post('self-assessment/:cardId/revoke')
  @ApiOperation({ summary: 'Отзыв карты самооценки' })
  async revokeSelfAssessmentCard(
    @Request() req,
    @Param('cardId') cardId: string,
  ): Promise<BaseResponse<any>> {
    await this.selfAssessmentService.revokeSelfAssessmentCard(req.user.id, cardId);
    return { success: true, message: 'Карта отозвана' };
  }

  @Post('invitations')
  @ApiOperation({ summary: 'Создание приглашения на собеседование' })
  async createInvitation(
    @Request() req,
    @Body() dto: CreateInvitationDto,
  ): Promise<BaseResponse<any>> {
    const invitation = await this.matchingService.createInvitation(req.user.id, dto);
    return { success: true, data: invitation };
  }

  @Delete('invitations/:id')
  @ApiOperation({ summary: 'Отзыв приглашения на собеседование' })
  async revokeInvitation(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    await this.matchingService.revokeInvitation(req.user.id, id);
    return { success: true, message: 'Приглашение отозвано' };
  }
}
```

### Vacancies Controller: `src/vacancies/vacancies.controller.ts`

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Request,
  Query,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VacanciesService } from './vacancies.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateVacancyDto, UpdateVacancyDto } from './dto';
import { BaseResponse } from '../common/types';
import { UserType } from '../common/types';

@ApiTags('Вакансии')
@Controller('vacancies')
export class VacanciesController {
  constructor(private readonly vacanciesService: VacanciesService) {}

  @Get('public')
  @ApiOperation({ summary: 'Получение всех публичных вакансий' })
  async getPublicVacancies(): Promise<BaseResponse<any>> {
    const vacancies = await this.vacanciesService.getPublicVacancies();
    return { success: true, data: vacancies };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Получение всех вакансий текущего работодателя' })
  async getAllVacancies(@Request() req): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.EMPLOYER) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }
    const vacancies = await this.vacanciesService.getAllVacancies(req.user.id);
    return { success: true, data: vacancies };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Получение вакансии по ID' })
  async getVacancyById(@Request() req, @Param('id') id: string): Promise<BaseResponse<any>> {
    const vacancy = await this.vacanciesService.getVacancyById(req.user.id, id);
    return { success: true, data: vacancy };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Создание новой вакансии' })
  async createVacancy(
    @Request() req,
    @Body() dto: CreateVacancyDto,
  ): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.EMPLOYER) {
      throw new ForbiddenException('Доступ запрещен');
    }
    const vacancy = await this.vacanciesService.createVacancy(req.user.id, dto);
    return { success: true, data: vacancy };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Put(':id')
  @ApiOperation({ summary: 'Обновление вакансии' })
  async updateVacancy(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateVacancyDto,
  ): Promise<BaseResponse<any>> {
    const vacancy = await this.vacanciesService.updateVacancy(req.user.id, id, dto);
    return { success: true, data: vacancy };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Удаление вакансии' })
  async deleteVacancy(@Request() req, @Param('id') id: string): Promise<BaseResponse<any>> {
    await this.vacanciesService.deleteVacancy(req.user.id, id);
    return { success: true, message: 'Вакансия удалена' };
  }
}
```

---

## Сервисы

### Matching Service: `src/matching/matching.service.ts`

Основные методы:

```typescript
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvitationDto, UpdateInvitationStatusDto } from './dto';

@Injectable()
export class MatchingService {
  constructor(private readonly prisma: PrismaService) {}

  // Получение совпадений для кандидата
  async getCandidateMatches(userId: string) {
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    const resumeIds = candidateProfile.resumes.map(resume => resume.id);

    if (resumeIds.length === 0) {
      return [];
    }

    const matches = await this.prisma.match.findMany({
      where: {
        resumeId: { in: resumeIds },
        score: { gte: 3 },
      },
      include: {
        vacancy: {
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
        },
        invitations: {
          where: { fromEmployer: true },
          select: { id: true, status: true },
        },
        selfAssessmentCard: {
          select: { id: true, status: true },
        },
      },
      orderBy: {
        score: 'desc',
      },
    });

    return matches;
  }

  // Получение совпадений для работодателя
  async getEmployerMatches(userId: string) {
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
    }

    const vacancyIds = employerProfile.vacancies.map(vacancy => vacancy.id);

    if (vacancyIds.length === 0) {
      return [];
    }

    const matches = await this.prisma.match.findMany({
      where: {
        vacancyId: { in: vacancyIds },
        score: { gte: 3 },
      },
      include: {
        resume: {
          include: {
            experiences: true,
            educations: true,
            skills: true,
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
          where: { fromEmployer: true },
          select: { id: true, status: true },
        },
        selfAssessmentCard: {
          select: { id: true, status: true },
        },
      },
      orderBy: {
        score: 'desc',
      },
    });

    return matches;
  }

  // Создание приглашения на собеседование
  async createInvitation(userId: string, dto: CreateInvitationDto) {
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const match = await this.prisma.match.findUnique({
      where: { id: dto.matchId },
      include: { vacancy: true, resume: true },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    if (match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('У вас нет доступа к этому совпадению');
    }

    // Проверяем, нет ли уже активного приглашения
    const existingInvitation = await this.prisma.invitation.findFirst({
      where: {
        matchId: dto.matchId,
        fromEmployer: true,
        status: 'PENDING',
      },
    });

    if (existingInvitation) {
      throw new BadRequestException('Приглашение уже отправлено');
    }

    return this.prisma.invitation.create({
      data: {
        matchId: dto.matchId,
        fromEmployer: true,
        message: dto.message,
        interviewFormat: dto.interviewFormat,
        resumeId: match.resumeId,
        vacancyId: match.vacancyId,
      },
    });
  }

  // Отзыв приглашения
  async revokeInvitation(userId: string, invitationId: string) {
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const invitation = await this.prisma.invitation.findUnique({
      where: { id: invitationId },
      include: { match: { include: { vacancy: true } } },
    });

    if (!invitation) {
      throw new NotFoundException('Приглашение не найдено');
    }

    if (invitation.match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('У вас нет доступа к этому приглашению');
    }

    if (invitation.status !== 'PENDING') {
      throw new BadRequestException('Можно отозвать только ожидающие приглашения');
    }

    if (!invitation.fromEmployer) {
      throw new ForbiddenException('Только работодатель может отозвать приглашение');
    }

    return this.prisma.invitation.delete({
      where: { id: invitationId },
    });
  }

  // Создание карты самооценки из шаблона
  async createSelfAssessmentCardFromTemplate(userId: string, matchId: string) {
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
      include: { vacancies: true },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: {
        vacancy: {
          include: {
            selfAssessmentTemplate: {
              include: { items: { orderBy: { order: 'asc' } } },
            },
          },
        },
      },
    });

    if (!match) {
      throw new NotFoundException('Совпадение не найдено');
    }

    if (match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('У вас нет доступа');
    }

    if (!match.vacancy.selfAssessmentTemplate) {
      throw new BadRequestException('У вакансии нет шаблона самооценки');
    }

    // Проверяем, нет ли уже карты для этого совпадения
    const existingCard = await this.prisma.selfAssessmentCard.findUnique({
      where: { matchId },
    });

    if (existingCard) {
      throw new BadRequestException('Карта самооценки уже создана');
    }

    // Создаем карту из шаблона
    const card = await this.prisma.selfAssessmentCard.create({
      data: {
        matchId,
        status: 'DRAFT',
        items: {
          create: match.vacancy.selfAssessmentTemplate.items.map((item) => ({
            category: item.category,
            name: item.name,
            description: item.description,
            normativeScore: item.normativeScore,
            order: item.order,
          })),
        },
      },
      include: { items: true },
    });

    return card;
  }
}
```

### Self Assessment Service: `src/matching/self-assessment.service.ts`

```typescript
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CompleteSelfAssessmentDto } from './dto';

@Injectable()
export class SelfAssessmentService {
  constructor(private readonly prisma: PrismaService) {}

  // Отправка карты кандидату
  async sendToCandidate(userId: string, cardId: string) {
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
      include: { match: { include: { vacancy: true } } },
    });

    if (!card) {
      throw new NotFoundException('Карта не найдена');
    }

    if (card.match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('У вас нет доступа');
    }

    if (card.status !== 'DRAFT') {
      throw new BadRequestException('Карта уже отправлена');
    }

    return this.prisma.selfAssessmentCard.update({
      where: { id: cardId },
      data: {
        status: 'SENT_TO_CANDIDATE',
        sentToCandidateAt: new Date(),
      },
    });
  }

  // Заполнение карты кандидатом
  async completeSelfAssessment(userId: string, cardId: string, dto: CompleteSelfAssessmentDto) {
    const candidateProfile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
    });

    if (!candidateProfile) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
      include: {
        items: true,
        match: { include: { resume: true } },
      },
    });

    if (!card) {
      throw new NotFoundException('Карта не найдена');
    }

    if (card.match.resume.candidateId !== candidateProfile.id) {
      throw new ForbiddenException('У вас нет доступа');
    }

    if (card.status !== 'SENT_TO_CANDIDATE') {
      throw new BadRequestException('Карта не была отправлена вам');
    }

    // Обновляем ответы кандидата
    const updatePromises = card.items.map((item) =>
      this.prisma.selfAssessmentItem.update({
        where: { id: item.id },
        data: {
          candidateHasExperience: dto.hasExperience[item.id] ?? false,
        },
      })
    );

    await Promise.all(updatePromises);

    // Рассчитываем итоговую оценку кандидата
    const updatedItems = await this.prisma.selfAssessmentItem.findMany({
      where: { cardId },
    });

    let totalScore = 0;
    let totalWeight = 0;

    updatedItems.forEach((item) => {
      const hasExperience = item.candidateHasExperience ?? false;
      
      if (item.normativeScore >= 3) {
        // Основные процессы: "Да" = normativeScore, "Нет" = 1
        if (hasExperience) {
          totalScore += item.normativeScore;
          totalWeight += item.normativeScore;
        } else {
          totalScore += 1;
          totalWeight += item.normativeScore;
        }
      } else {
        // Дополнительные процессы: только "Да" учитывается
        if (hasExperience) {
          totalScore += item.normativeScore;
          totalWeight += item.normativeScore;
        }
      }
    });

    const candidateScore = totalWeight > 0 ? totalScore / totalWeight : 0;

    // Обновляем карту
    const updatedCard = await this.prisma.selfAssessmentCard.update({
      where: { id: cardId },
      data: {
        status: 'COMPLETED',
        candidateScore,
        completedAt: new Date(),
      },
      include: { items: true },
    });

    return updatedCard;
  }

  // Отзыв карты
  async revokeSelfAssessmentCard(userId: string, cardId: string) {
    const employerProfile = await this.prisma.employerProfile.findUnique({
      where: { userId },
    });

    if (!employerProfile) {
      throw new ForbiddenException('Доступ запрещен');
    }

    const card = await this.prisma.selfAssessmentCard.findUnique({
      where: { id: cardId },
      include: { match: { include: { vacancy: true } } },
    });

    if (!card) {
      throw new NotFoundException('Карта не найдена');
    }

    if (card.match.vacancy.employerId !== employerProfile.id) {
      throw new ForbiddenException('У вас нет доступа');
    }

    if (card.status !== 'SENT_TO_CANDIDATE') {
      throw new BadRequestException('Можно отозвать только отправленные карты');
    }

    return this.prisma.selfAssessmentCard.update({
      where: { id: cardId },
      data: {
        status: 'DRAFT',
        sentToCandidateAt: null,
      },
    });
  }
}
```

### Auth Service: `src/auth/auth.service.ts`

```typescript
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterCandidateDto, RegisterEmployerDto } from './dto';
import { UserType } from '../common/types';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async registerCandidate(dto: RegisterCandidateDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });

    if (existingUser) {
      throw new BadRequestException('Пользователь с таким email уже существует');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          userType: 'CANDIDATE',
        },
      });

      const candidateProfile = await prisma.candidateProfile.create({
        data: {
          userId: user.id,
          fullName: dto.fullName,
        },
      });

      const tokens = await this.generateTokens(user.id, user.email, 'CANDIDATE');

      return {
        user: {
          id: user.id,
          email: user.email,
          userType: user.userType,
        },
        tokens,
      };
    });
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Неверные учетные данные');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверные учетные данные');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.userType);

    return {
      user: {
        id: user.id,
        email: user.email,
        userType: user.userType,
      },
      tokens,
    };
  }

  private async generateTokens(userId: string, email: string, userType: UserType) {
    const payload = { sub: userId, email, userType };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });

    return { accessToken, refreshToken };
  }
}
```

---

## DTO (Data Transfer Objects)

### Create Vacancy DTO: `src/vacancies/dto/create-vacancy.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SalaryDto {
  @ApiProperty({ description: 'Минимальная зарплата', example: 100000 })
  @IsNumber({}, { message: 'Минимальная зарплата должна быть числом' })
  @Min(0, { message: 'Минимальная зарплата не может быть отрицательной' })
  min: number;

  @ApiProperty({ description: 'Максимальная зарплата', example: 150000 })
  @IsNumber({}, { message: 'Максимальная зарплата должна быть числом' })
  @Min(0, { message: 'Максимальная зарплата не может быть отрицательной' })
  max: number;

  @ApiProperty({ description: 'Валюта', example: 'RUB' })
  @IsString({ message: 'Валюта должна быть строкой' })
  @IsNotEmpty({ message: 'Валюта обязательна' })
  currency: string;
}

export class CreateRequirementDto {
  @ApiProperty({ description: 'Категория требования', example: 'hardSkill' })
  @IsString({ message: 'Категория должна быть строкой' })
  @IsNotEmpty({ message: 'Категория обязательна' })
  category: string;

  @ApiProperty({ description: 'Название требования', example: 'JavaScript' })
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название обязательно' })
  name: string;

  @ApiProperty({ description: 'Нормативная оценка значимости (1-4)', example: 3 })
  @IsNumber({}, { message: 'Нормативная оценка должна быть числом' })
  @Min(1, { message: 'Нормативная оценка не может быть меньше 1' })
  @Max(4, { message: 'Нормативная оценка не может быть больше 4' })
  importance: number;

  @ApiProperty({ description: 'Минимальный уровень (1-4)', example: 2 })
  @IsNumber({}, { message: 'Минимальный уровень должен быть числом' })
  @Min(1, { message: 'Минимальный уровень не может быть меньше 1' })
  minimumLevel: number;

  @ApiProperty({ description: 'Обязательное требование', example: true })
  @IsBoolean({ message: 'Обязательность должна быть логическим значением' })
  isRequired: boolean;
}

export class CreateSelfAssessmentItemDto {
  @ApiProperty({ description: 'Категория критерия', example: 'hardSkill' })
  @IsString({ message: 'Категория должна быть строкой' })
  @IsNotEmpty({ message: 'Категория обязательна' })
  category: string;

  @ApiProperty({ description: 'Название критерия', example: 'JavaScript' })
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название обязательно' })
  name: string;

  @ApiProperty({ description: 'Описание критерия', required: false })
  @IsString({ message: 'Описание должно быть строкой' })
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Нормативная оценка работодателя (1-4)', example: 3 })
  @IsNumber({}, { message: 'Нормативная оценка должна быть числом' })
  @Min(1, { message: 'Нормативная оценка должна быть не менее 1' })
  @Max(4, { message: 'Нормативная оценка должна быть не более 4' })
  normativeScore: number;

  @ApiProperty({ description: 'Порядок отображения', example: 1 })
  @IsNumber({}, { message: 'Порядок должен быть числом' })
  order: number;
}

export class CreateVacancyDto {
  @ApiProperty({ description: 'Заголовок вакансии', example: 'Senior Frontend Developer' })
  @IsString({ message: 'Заголовок должен быть строкой' })
  @MinLength(5, { message: 'Заголовок должен содержать минимум 5 символов' })
  @IsNotEmpty({ message: 'Заголовок обязателен' })
  title: string;

  @ApiProperty({ description: 'Описание вакансии' })
  @IsString({ message: 'Описание должно быть строкой' })
  @MinLength(20, { message: 'Описание должно содержать минимум 20 символов' })
  @IsNotEmpty({ message: 'Описание обязательно' })
  description: string;

  @ApiProperty({ description: 'Местоположение', example: 'Москва (удаленно)' })
  @IsString({ message: 'Местоположение должно быть строкой' })
  @IsNotEmpty({ message: 'Местоположение обязательно' })
  location: string;

  @ApiProperty({ description: 'Тип занятости', example: 'Полный рабочий день' })
  @IsString({ message: 'Тип занятости должен быть строкой' })
  @IsNotEmpty({ message: 'Тип занятости обязателен' })
  employmentType: string;

  @ApiProperty({ description: 'Зарплата', type: SalaryDto })
  @ValidateNested()
  @Type(() => SalaryDto)
  salary: SalaryDto;

  @ApiProperty({ description: 'Требования', type: [CreateRequirementDto] })
  @IsArray({ message: 'Требования должны быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум одно требование' })
  @Type(() => CreateRequirementDto)
  requirements: CreateRequirementDto[];

  @ApiProperty({ description: 'Карта самооценки (шаблон)', type: [CreateSelfAssessmentItemDto], required: false })
  @IsArray({ message: 'Пункты самооценки должны быть массивом' })
  @ValidateNested({ each: true })
  @Type(() => CreateSelfAssessmentItemDto)
  @IsOptional()
  selfAssessmentItems?: CreateSelfAssessmentItemDto[];

  @ApiProperty({ description: 'Статус активности вакансии', example: true, default: true })
  @IsBoolean({ message: 'Статус активности должен быть логическим значением' })
  @IsOptional()
  isActive?: boolean = true;
}
```

### Self Assessment DTO: `src/matching/dto/self-assessment.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsInt,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsRecord,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSelfAssessmentItemDto {
  @ApiProperty({ description: 'Категория критерия', example: 'hardSkill' })
  @IsString({ message: 'Категория должна быть строкой' })
  @IsNotEmpty({ message: 'Категория обязательна' })
  category: string;

  @ApiProperty({ description: 'Название критерия', example: 'JavaScript' })
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название обязательно' })
  name: string;

  @ApiProperty({ description: 'Описание критерия', required: false })
  @IsString({ message: 'Описание должно быть строкой' })
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Нормативная оценка работодателя (1-4)', example: 3 })
  @IsInt({ message: 'Нормативная оценка должна быть целым числом' })
  @Min(1, { message: 'Нормативная оценка должна быть не менее 1' })
  @Max(4, { message: 'Нормативная оценка должна быть не более 4' })
  normativeScore: number;

  @ApiProperty({ description: 'Порядок отображения', example: 1 })
  @IsInt({ message: 'Порядок должен быть целым числом' })
  order: number;
}

export class CreateSelfAssessmentCardDto {
  @ApiProperty({ description: 'ID совпадения', example: 'uuid' })
  @IsString({ message: 'ID совпадения должен быть строкой' })
  @IsNotEmpty({ message: 'ID совпадения обязателен' })
  matchId: string;

  @ApiProperty({ description: 'Пункты самооценки', type: [CreateSelfAssessmentItemDto] })
  @IsArray({ message: 'Пункты должны быть массивом' })
  @ValidateNested({ each: true })
  @Type(() => CreateSelfAssessmentItemDto)
  items: CreateSelfAssessmentItemDto[];
}

export class CompleteSelfAssessmentDto {
  @ApiProperty({
    description: 'Ответы кандидата (ключ - ID пункта, значение - есть ли опыт)',
    example: { 'item-id-1': true, 'item-id-2': false },
  })
  @IsRecord({}, { message: 'Ответы должны быть объектом' })
  hasExperience: Record<string, boolean>;
}

export class SendSelfAssessmentToCandidateDto {
  @ApiProperty({ description: 'ID карты самооценки', example: 'uuid' })
  @IsString({ message: 'ID должен быть строкой' })
  @IsNotEmpty({ message: 'ID обязателен' })
  cardId: string;
}
```

### Invitation DTO: `src/matching/dto/invitation.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsOptional,
} from 'class-validator';

export enum InterviewFormat {
  IN_PERSON = 'IN_PERSON',
  PHONE = 'PHONE',
  VIDEO_CALL = 'VIDEO_CALL',
}

export class CreateInvitationDto {
  @ApiProperty({ description: 'ID совпадения', example: 'uuid' })
  @IsString({ message: 'ID совпадения должен быть строкой' })
  @IsNotEmpty({ message: 'ID совпадения обязателен' })
  matchId: string;

  @ApiProperty({ description: 'Сообщение приглашения' })
  @IsString({ message: 'Сообщение должно быть строкой' })
  @IsNotEmpty({ message: 'Сообщение обязательно' })
  message: string;

  @ApiProperty({
    description: 'Формат собеседования',
    enum: InterviewFormat,
    required: false,
  })
  @IsEnum(InterviewFormat)
  @IsOptional()
  interviewFormat?: InterviewFormat;
}

export class UpdateInvitationStatusDto {
  @ApiProperty({ description: 'Статус приглашения', enum: ['ACCEPTED', 'REJECTED'] })
  @IsEnum(['ACCEPTED', 'REJECTED'], { message: 'Статус должен быть ACCEPTED или REJECTED' })
  @IsNotEmpty({ message: 'Статус обязателен' })
  status: 'ACCEPTED' | 'REJECTED';
}
```

---

## Entity и Prisma Schema

### Prisma Schema: `prisma/schema.prisma`

Основные модели:

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  userType  UserType
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  candidateProfile CandidateProfile?
  employerProfile  EmployerProfile?
}

enum UserType {
  CANDIDATE
  EMPLOYER
}

model CandidateProfile {
  id        String   @id @default(uuid())
  userId    String   @unique
  fullName  String
  phone     String?
  bio       String?
  location  String?
  avatarUrl String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  resumes Resume[]
}

model EmployerProfile {
  id          String   @id @default(uuid())
  userId      String   @unique
  companyName String
  contactName String
  industry    String?
  size        String?
  description String?
  websiteUrl  String?
  logoUrl     String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  vacancies Vacancy[]
}

model Resume {
  id          String   @id @default(uuid())
  candidateId String
  title       String
  summary     String
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  candidate     CandidateProfile    @relation(fields: [candidateId], references: [id], onDelete: Cascade)
  experiences   ResumeExperience[]
  educations    ResumeEducation[]
  skills        ResumeSkill[]
  matches       Match[]
  invitations   Invitation[]
}

model Vacancy {
  id           String   @id @default(uuid())
  employerId   String
  title        String
  description  String
  location     String
  employmentType String
  salary       Json
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  employer     EmployerProfile     @relation(fields: [employerId], references: [id], onDelete: Cascade)
  requirements VacancyRequirement[]
  selfAssessmentTemplate VacancySelfAssessmentTemplate?
  matches      Match[]
  invitations  Invitation[]
}

model Match {
  id                 String   @id @default(uuid())
  resumeId           String
  vacancyId          String
  score              Float
  criteriaScores     Json
  candidateViewed    Boolean  @default(false)
  employerViewed     Boolean  @default(false)
  candidateInterested Boolean  @default(false)
  employerInterested Boolean  @default(false)
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  resume      Resume       @relation(fields: [resumeId], references: [id], onDelete: Cascade)
  vacancy     Vacancy      @relation(fields: [vacancyId], references: [id], onDelete: Cascade)
  invitations Invitation[]
  selfAssessmentCard SelfAssessmentCard?

  @@unique([resumeId, vacancyId])
}

model Invitation {
  id            String          @id @default(uuid())
  matchId       String
  fromEmployer  Boolean
  message       String
  status        InvitationStatus @default(PENDING)
  interviewFormat InterviewFormat?
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  match      Match    @relation(fields: [matchId], references: [id], onDelete: Cascade)
  resume     Resume?  @relation(fields: [resumeId], references: [id])
  vacancy    Vacancy? @relation(fields: [vacancyId], references: [id])
  resumeId   String?
  vacancyId  String?
}

enum InvitationStatus {
  PENDING
  ACCEPTED
  REJECTED
}

enum InterviewFormat {
  IN_PERSON
  PHONE
  VIDEO_CALL
}

model SelfAssessmentCard {
  id                String                @id @default(uuid())
  matchId           String                @unique
  status            SelfAssessmentStatus  @default(DRAFT)
  candidateScore    Float?
  employerScore     Float?
  sentToCandidateAt DateTime?
  completedAt      DateTime?
  createdAt         DateTime              @default(now())
  updatedAt         DateTime              @updatedAt

  match  Match                 @relation(fields: [matchId], references: [id], onDelete: Cascade)
  items  SelfAssessmentItem[]
}

enum SelfAssessmentStatus {
  DRAFT
  SENT_TO_CANDIDATE
  COMPLETED
}

model SelfAssessmentItem {
  id                    String            @id @default(uuid())
  cardId                String
  category              String
  name                  String
  description           String?
  normativeScore       Int
  candidateHasExperience Boolean?
  order                 Int
  createdAt             DateTime          @default(now())
  updatedAt             DateTime          @updatedAt

  card SelfAssessmentCard @relation(fields: [cardId], references: [id], onDelete: Cascade)

  @@index([cardId])
}
```

---

## Middleware и Guards

### JWT Auth Guard: `src/auth/guards/jwt-auth.guard.ts`

```typescript
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Можно переопределить canActivate и handleRequest для более гибкой логики аутентификации
}
```

### JWT Strategy: `src/auth/strategies/jwt.strategy.ts`

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, userType: true },
    });

    if (!user) {
      throw new UnauthorizedException('Доступ запрещен');
    }

    return user;
  }
}
```

### JWT Refresh Guard: `src/auth/guards/jwt-refresh-auth.guard.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtRefreshAuthGuard extends AuthGuard('jwt-refresh') {}
```

---

## Конфигурация базы данных

### Prisma Service: `src/prisma/prisma.service.ts`

```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Helper function for cleaning up the database (useful for tests)
  async cleanDatabase() {
    if (process.env.NODE_ENV !== 'production') {
      const tablenames = await this.$queryRaw<
        Array<{ tablename: string }>
      >`SELECT tablename FROM pg_tables WHERE schemaname='public'`;

      const tables = tablenames
        .map(({ tablename }) => tablename)
        .filter((name) => name !== '_prisma_migrations')
        .map((name) => `"public"."${name}"`)
        .join(', ');

      try {
        await this.$executeRawUnsafe(`TRUNCATE TABLE ${tables} CASCADE;`);
      } catch (error) {
        console.log('Error cleaning database', error);
      }
    } else {
      throw new Error('Cannot clean database in production environment');
    }
  }
}
```

### Prisma Module: `src/prisma/prisma.module.ts`

```typescript
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### Подключение к БД

**Переменные окружения (.env):**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/talentmatch?schema=public"
```

**Миграции:**

```bash
# Создание миграции
npx prisma migrate dev --name migration_name

# Применение миграций в продакшене
npx prisma migrate deploy

# Генерация Prisma Client
npx prisma generate
```

---

## Аутентификация и API роуты

### API Endpoints

#### Аутентификация (`/api/auth`)

- `POST /auth/candidate/register` - Регистрация кандидата
- `POST /auth/employer/register` - Регистрация работодателя
- `POST /auth/login` - Вход в систему
- `POST /auth/refresh` - Обновление токена

#### Вакансии (`/api/vacancies`)

- `GET /vacancies/public` - Публичные вакансии (без авторизации)
- `GET /vacancies` - Все вакансии работодателя (требует авторизации)
- `GET /vacancies/:id` - Получение вакансии по ID
- `POST /vacancies` - Создание вакансии
- `PUT /vacancies/:id` - Обновление вакансии
- `DELETE /vacancies/:id` - Удаление вакансии

#### Резюме (`/api/resumes`)

- `GET /resumes` - Все резюме кандидата
- `GET /resumes/:id` - Получение резюме по ID
- `POST /resumes` - Создание резюме
- `PUT /resumes/:id` - Обновление резюме
- `DELETE /resumes/:id` - Удаление резюме

#### Сопоставления (`/api/matching`)

- `GET /matching/candidate/matches` - Совпадения для кандидата
- `GET /matching/employer/matches` - Совпадения для работодателя
- `GET /matching/match/:id` - Детали совпадения
- `PUT /matching/match/:id/interest` - Обновление интереса
- `POST /matching/match/:matchId/create-self-assessment` - Создание карты из шаблона
- `POST /matching/self-assessment` - Создание карты самооценки
- `POST /matching/self-assessment/:cardId/send` - Отправка карты кандидату
- `GET /matching/self-assessment/candidate` - Карты для кандидата
- `GET /matching/self-assessment/candidate/:cardId` - Детали карты для кандидата
- `POST /matching/self-assessment/candidate/:cardId/complete` - Заполнение карты
- `GET /matching/self-assessment/employer` - Карты для работодателя
- `GET /matching/self-assessment/employer/:cardId` - Детали карты для работодателя
- `POST /matching/self-assessment/:cardId/revoke` - Отзыв карты
- `POST /matching/invitations` - Создание приглашения
- `DELETE /matching/invitations/:id` - Отзыв приглашения

### Swagger документация

Доступна по адресу: `http://localhost:4000/api/docs`

Включает:
- Описание всех endpoints
- Схемы DTO
- Примеры запросов и ответов
- Возможность тестирования API

---

## Общие типы

### Base Response: `src/common/types/index.ts`

```typescript
export interface BaseResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export enum UserType {
  CANDIDATE = 'CANDIDATE',
  EMPLOYER = 'EMPLOYER',
}
```

---

## Алгоритм сопоставления

Алгоритм реализован в `MatchingService.matchResumeWithVacancies()`:

1. Для каждого требования вакансии ищется соответствующий элемент в резюме
2. Каждое соответствие оценивается по шкале 1-4
3. Рассчитывается взвешенный средний балл с учетом важности требований
4. Сохраняются только совпадения с оценкой 3+

---

## Обработка ошибок

Используются стандартные исключения NestJS:

- `NotFoundException` - ресурс не найден
- `ForbiddenException` - доступ запрещен
- `BadRequestException` - некорректные данные
- `UnauthorizedException` - не авторизован

Все исключения автоматически преобразуются в JSON ответы с соответствующими HTTP статусами.

