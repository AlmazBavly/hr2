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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ResumesService } from './resumes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateResumeDto, UpdateResumeDto } from './dto';
import { BaseResponse } from '../common/types';
import { UserType } from '../common/types';

@ApiTags('Резюме')
@Controller('resumes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Get()
  @ApiOperation({ summary: 'Получение всех резюме текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Резюме успешно получены' })
  async getAllResumes(@Request() req): Promise<BaseResponse<any>> {
    // Проверяем, что пользователь является кандидатом
    if (req.user.userType !== UserType.CANDIDATE) {
      return {
        success: false,
        message: 'Доступ запрещен. Вы не являетесь кандидатом',
      };
    }

    const resumes = await this.resumesService.getAllResumes(req.user.id);
    return {
      success: true,
      data: resumes,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получение резюме по ID' })
  @ApiResponse({ status: 200, description: 'Резюме успешно получено' })
  @ApiResponse({ status: 404, description: 'Резюме не найдено' })
  async getResumeById(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    // Проверяем, что пользователь является кандидатом
    if (req.user.userType !== UserType.CANDIDATE) {
      return {
        success: false,
        message: 'Доступ запрещен. Вы не являетесь кандидатом',
      };
    }

    const resume = await this.resumesService.getResumeById(req.user.id, id);
    return {
      success: true,
      data: resume,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Создание нового резюме' })
  @ApiResponse({ status: 201, description: 'Резюме успешно создано' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async createResume(
    @Request() req,
    @Body() createResumeDto: CreateResumeDto,
  ): Promise<BaseResponse<any>> {
    // Проверяем, что пользователь является кандидатом
    if (req.user.userType !== UserType.CANDIDATE) {
      return {
        success: false,
        message: 'Доступ запрещен. Вы не являетесь кандидатом',
      };
    }

    const resume = await this.resumesService.createResume(
      req.user.id,
      createResumeDto,
    );
    return {
      success: true,
      data: resume,
      message: 'Резюме успешно создано',
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновление резюме по ID' })
  @ApiResponse({ status: 200, description: 'Резюме успешно обновлено' })
  @ApiResponse({ status: 404, description: 'Резюме не найдено' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async updateResume(
    @Request() req,
    @Param('id') id: string,
    @Body() updateResumeDto: UpdateResumeDto,
  ): Promise<BaseResponse<any>> {
    // Проверяем, что пользователь является кандидатом
    if (req.user.userType !== UserType.CANDIDATE) {
      return {
        success: false,
        message: 'Доступ запрещен. Вы не являетесь кандидатом',
      };
    }

    const resume = await this.resumesService.updateResume(
      req.user.id,
      id,
      updateResumeDto,
    );
    return {
      success: true,
      data: resume,
      message: 'Резюме успешно обновлено',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удаление резюме по ID' })
  @ApiResponse({ status: 200, description: 'Резюме успешно удалено' })
  @ApiResponse({ status: 404, description: 'Резюме не найдено' })
  async deleteResume(
    @Request() req,
    @Param('id') id: string,
  ): Promise<BaseResponse<any>> {
    // Проверяем, что пользователь является кандидатом
    if (req.user.userType !== UserType.CANDIDATE) {
      return {
        success: false,
        message: 'Доступ запрещен. Вы не являетесь кандидатом',
      };
    }

    await this.resumesService.deleteResume(req.user.id, id);
    return {
      success: true,
      message: 'Резюме успешно удалено',
    };
  }
}
