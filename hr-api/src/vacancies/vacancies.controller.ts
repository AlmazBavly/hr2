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
  @ApiResponse({ status: 200, description: 'Вакансии успешно получены' })
  async getPublicVacancies(): Promise<BaseResponse<any>> {
    const vacancies = await this.vacanciesService.getPublicVacancies();
    return {
      success: true,
      data: vacancies,
    };
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Получение всех вакансий текущего работодателя' })
  @ApiResponse({ status: 200, description: 'Вакансии успешно получены' })
  async getAllVacancies(@Request() req): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const vacancies = await this.vacanciesService.getAllVacancies(req.user.id);
      return {
        success: true,
        data: vacancies,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Получение вакансии по ID' })
  @ApiResponse({ status: 200, description: 'Вакансия успешно получена' })
  @ApiResponse({ status: 404, description: 'Вакансия не найдена' })
  async getVacancyById(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const vacancy = await this.vacanciesService.getVacancyById(req.user.id, id);
      return {
        success: true,
        data: vacancy,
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

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Создание новой вакансии' })
  @ApiResponse({ status: 201, description: 'Вакансия успешно создана' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async createVacancy(
    @Request() req,
    @Body() createVacancyDto: CreateVacancyDto,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const vacancy = await this.vacanciesService.createVacancy(
        req.user.id,
        createVacancyDto,
      );
      return {
        success: true,
        data: vacancy,
        message: 'Вакансия успешно создана',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Put(':id')
  @ApiOperation({ summary: 'Обновление вакансии по ID' })
  @ApiResponse({ status: 200, description: 'Вакансия успешно обновлена' })
  @ApiResponse({ status: 404, description: 'Вакансия не найдена' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async updateVacancy(
    @Request() req,
    @Param('id') id: string,
    @Body() updateVacancyDto: UpdateVacancyDto,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      const vacancy = await this.vacanciesService.updateVacancy(
        req.user.id,
        id,
        updateVacancyDto,
      );
      return {
        success: true,
        data: vacancy,
        message: 'Вакансия успешно обновлена',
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

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Удаление вакансии по ID' })
  @ApiResponse({ status: 200, description: 'Вакансия успешно удалена' })
  @ApiResponse({ status: 404, description: 'Вакансия не найдена' })
  async deleteVacancy(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    try {
      // Проверяем, что пользователь является работодателем
      if (req.user.userType !== UserType.EMPLOYER) {
        throw new ForbiddenException('Доступ запрещен. Вы не являетесь работодателем');
      }

      await this.vacanciesService.deleteVacancy(req.user.id, id);
      return {
        success: true,
        message: 'Вакансия успешно удалена',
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
}
