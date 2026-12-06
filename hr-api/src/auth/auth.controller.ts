import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterCandidateDto, RegisterEmployerDto } from './dto';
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
        refreshToken: result.tokens.refreshToken,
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
        refreshToken: result.tokens.refreshToken,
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
        refreshToken: result.tokens.refreshToken,
      },
      message: 'Вход успешно выполнен',
    };
  }

  @UseGuards(JwtRefreshAuthGuard)
  @Post('refresh')
  @ApiOperation({ summary: 'Обновление токена' })
  @ApiResponse({ status: 200, description: 'Токен успешно обновлен' })
  @ApiResponse({ status: 401, description: 'Неверный refresh токен' })
  async refreshToken(@Req() req: Request): Promise<BaseResponse<any>> {
    // Получаем ID пользователя из запроса (добавлено JWT стратегией)
    const userId = req.user['id'];
    const tokens = await this.authService.refreshTokens(userId);
    
    return {
      success: true,
      data: {
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
      message: 'Токен успешно обновлен',
    };
  }
}
