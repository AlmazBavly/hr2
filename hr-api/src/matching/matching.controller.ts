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
    try {
      // Проверяем, что пользователь является кандидатом
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const matches = await this.matchingService.getCandidateMatches(req.user.id);
      return {
        success: true,
        data: matches,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('employer/matches')
  @ApiOperation({ summary: 'Получение совпадений для работодателя' })
  @ApiResponse({ status: 200, description: 'Совпадения успешно получены' })
  async getEmployerMatches(@Request() req): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const matches = await this.matchingService.getEmployerMatches(req.user.id);
      return {
        success: true,
        data: matches,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('match/:id')
  @ApiOperation({ summary: 'Получение детальной информации о совпадении' })
  @ApiResponse({ status: 200, description: 'Совпадение успешно получено' })
  @ApiResponse({ status: 404, description: 'Совпадение не найдено' })
  async getMatchById(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    try {
      const match = await this.matchingService.getMatchById(req.user.id, id);
      return {
        success: true,
        data: match,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message,
        };
      }
      if (error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Get('candidate/favorites')
  async getCandidateFavorites(@Request() req): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.CANDIDATE) throw new ForbiddenException();
    return { success: true, data: await this.matchingService.getCandidateMatches(req.user.id, true) };
  }

  @Put('candidate/match/:id/favorite')
  async updateCandidateFavorite(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateInterestDto,
  ): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.CANDIDATE) throw new ForbiddenException();
    return { success: true, data: await this.matchingService.updateCandidateFavorite(req.user.id, id, dto.interested) };
  }

  @Put('candidate/match/:id/interest')
  @ApiOperation({ summary: 'Обновление интереса кандидата к совпадению' })
  @ApiResponse({ status: 200, description: 'Интерес успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Совпадение не найдено' })
  async updateCandidateInterest(
    @Request() req,
    @Param('id') id: string,
    @Body() updateInterestDto: UpdateInterestDto,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является кандидатом
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const match = await this.matchingService.updateCandidateInterest(
        req.user.id,
        id,
        updateInterestDto.interested,
      );
      return {
        success: true,
        data: match,
        message: 'Интерес успешно обновлен',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message,
        };
      }
      if (error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Put('employer/match/:id/interest')
  @ApiOperation({ summary: 'Обновление интереса работодателя к совпадению' })
  @ApiResponse({ status: 200, description: 'Интерес успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Совпадение не найдено' })
  async updateEmployerInterest(
    @Request() req,
    @Param('id') id: string,
    @Body() updateInterestDto: UpdateInterestDto,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const match = await this.matchingService.updateEmployerInterest(
        req.user.id,
        id,
        updateInterestDto.interested,
      );
      return {
        success: true,
        data: match,
        message: 'Интерес успешно обновлен',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message,
        };
      }
      if (error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Post('invitations')
  @ApiOperation({ summary: 'Отправка приглашения кандидату' })
  @ApiResponse({ status: 201, description: 'Приглашение успешно отправлено' })
  @ApiResponse({ status: 404, description: 'Совпадение не найдено' })
  async createInvitation(
    @Request() req,
    @Body() createInvitationDto: CreateInvitationDto,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const invitation = await this.matchingService.createInvitation(
        req.user.id,
        createInvitationDto,
      );
      return {
        success: true,
        data: invitation,
        message: 'Приглашение успешно отправлено',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message,
        };
      }
      if (error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Put('invitations/:id/status')
  @ApiOperation({ summary: 'Обновление статуса приглашения' })
  @ApiResponse({ status: 200, description: 'Статус приглашения успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Приглашение не найдено' })
  async updateInvitationStatus(
    @Request() req,
    @Param('id') id: string,
    @Body() updateInvitationStatusDto: UpdateInvitationStatusDto,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является кандидатом
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const invitation = await this.matchingService.updateInvitationStatus(
        req.user.id,
        id,
        updateInvitationStatusDto,
      );
      return {
        success: true,
        data: invitation,
        message: 'Статус приглашения успешно обновлен',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        return {
          success: false,
          message: error.message,
        };
      }
      if (error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Get('candidate/resume-views')
  @ApiOperation({ summary: 'История просмотров резюме кандидата' })
  async getCandidateResumeViews(@Request() req): Promise<BaseResponse<any>> {
    if (req.user.userType !== UserType.CANDIDATE) {
      throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
    }

    return { success: true, data: await this.matchingService.getCandidateResumeViews(req.user.id) };
  }

  @Get('candidate/invitations')
  @ApiOperation({ summary: 'Получение всех приглашений для кандидата' })
  @ApiResponse({ status: 200, description: 'Приглашения успешно получены' })
  async getCandidateInvitations(@Request() req): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является кандидатом
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const invitations = await this.matchingService.getCandidateInvitations(req.user.id);
      return {
        success: true,
        data: invitations,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // ========== Self Assessment Endpoints ==========

  @Post('self-assessment')
  @ApiOperation({ summary: 'Создание карты самооценки работодателем' })
  @ApiResponse({ status: 201, description: 'Карта самооценки успешно создана' })
  async createSelfAssessmentCard(
    @Request() req,
    @Body() createDto: CreateSelfAssessmentCardDto,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const card = await this.selfAssessmentService.createSelfAssessmentCard(
        req.user.id,
        createDto,
      );
      return {
        success: true,
        data: card,
        message: 'Карта самооценки успешно создана',
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Post('match/:matchId/create-self-assessment')
  @ApiOperation({ summary: 'Создание карты самооценки из шаблона вакансии для совпадения' })
  @ApiResponse({ status: 201, description: 'Карта самооценки успешно создана из шаблона' })
  async createSelfAssessmentCardFromTemplate(
    @Request() req,
    @Param('matchId') matchId: string,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const card = await this.matchingService.createSelfAssessmentCardFromTemplate(
        req.user.id,
        matchId,
      );
      return {
        success: true,
        data: card,
        message: 'Карта самооценки успешно создана из шаблона вакансии',
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Post('self-assessment/:cardId/send')
  @ApiOperation({ summary: 'Отправка карты самооценки кандидату' })
  @ApiResponse({ status: 200, description: 'Карта успешно отправлена кандидату' })
  async sendSelfAssessmentToCandidate(
    @Request() req,
    @Param('cardId') cardId: string,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const card = await this.selfAssessmentService.sendToCandidate(req.user.id, {
        cardId,
      });
      return {
        success: true,
        data: card,
        message: 'Карта самооценки успешно отправлена кандидату',
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Post('self-assessment/:cardId/revoke')
  @ApiOperation({ summary: 'Отзыв карты самооценки' })
  @ApiResponse({ status: 200, description: 'Карта успешно отозвана' })
  async revokeSelfAssessmentCard(
    @Request() req,
    @Param('cardId') cardId: string,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const card = await this.selfAssessmentService.revokeSelfAssessmentCard(req.user.id, cardId);
      return {
        success: true,
        data: card,
        message: 'Карта самооценки успешно отозвана',
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Delete('invitations/:id')
  @ApiOperation({ summary: 'Отзыв приглашения на собеседование' })
  @ApiResponse({ status: 200, description: 'Приглашение успешно отозвано' })
  async revokeInvitation(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const result = await this.matchingService.revokeInvitation(req.user.id, id);
      return {
        success: true,
        data: result,
        message: 'Приглашение успешно отозвано',
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Get('self-assessment/candidate')
  @ApiOperation({ summary: 'Получение всех карт самооценки для кандидата' })
  @ApiResponse({ status: 200, description: 'Карты успешно получены' })
  async getCandidateSelfAssessmentCards(
    @Request() req,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const cards = await this.selfAssessmentService.getCardsForCandidate(req.user.id);
      return {
        success: true,
        data: cards,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('self-assessment/candidate/:cardId')
  @ApiOperation({ summary: 'Получение карты самооценки для кандидата' })
  @ApiResponse({ status: 200, description: 'Карта успешно получена' })
  async getCandidateSelfAssessmentCard(
    @Request() req,
    @Param('cardId') cardId: string,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const card = await this.selfAssessmentService.getCardForCandidate(
        req.user.id,
        cardId,
      );
      return {
        success: true,
        data: card,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Post('self-assessment/candidate/:cardId/complete')
  @ApiOperation({ summary: 'Заполнение карты самооценки кандидатом' })
  @ApiResponse({ status: 200, description: 'Карта самооценки успешно заполнена' })
  async completeSelfAssessment(
    @Request() req,
    @Param('cardId') cardId: string,
    @Body() completeDto: CompleteSelfAssessmentDto,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.CANDIDATE) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь кандидатом');
      }

      const card = await this.selfAssessmentService.completeSelfAssessment(
        req.user.id,
        cardId,
        completeDto,
      );
      return {
        success: true,
        data: card,
        message: 'Карта самооценки успешно заполнена',
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }

  @Get('self-assessment/employer')
  @ApiOperation({ summary: 'Получение всех карт самооценки для работодателя' })
  @ApiResponse({ status: 200, description: 'Карты успешно получены' })
  async getEmployerSelfAssessmentCards(
    @Request() req,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const cards = await this.selfAssessmentService.getCardsForEmployer(req.user.id);
      return {
        success: true,
        data: cards,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get('self-assessment/employer/:cardId')
  @ApiOperation({ summary: 'Получение карты самооценки для работодателя' })
  @ApiResponse({ status: 200, description: 'Карта успешно получена' })
  async getEmployerSelfAssessmentCard(
    @Request() req,
    @Param('cardId') cardId: string,
  ): Promise<BaseResponse<any>> {
    try {
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const card = await this.selfAssessmentService.getCardForEmployer(
        req.user.id,
        cardId,
      );
      return {
        success: true,
        data: card,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        return {
          success: false,
          message: error.message,
        };
      }
      throw error;
    }
  }
}
