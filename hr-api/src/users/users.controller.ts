import { Body, Controller, Delete, ForbiddenException, Get, Put, Request, UseGuards, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateUserDto, UpdateCandidateProfileDto, UpdateEmployerProfileDto } from './dto';
import { UserType } from '../common/types';
import { BaseResponse } from '../common/types';

@ApiTags('Пользователи')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Получение данных текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Данные успешно получены' })
  async getCurrentUser(@Request() req): Promise<BaseResponse<any>> {
    const user = await this.usersService.getUserById(req.user.id);
    return {
      success: true,
      data: user,
    };
  }

  @Put('me')
  @ApiOperation({ summary: 'Обновление данных текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Данные успешно обновлены' })
  async updateCurrentUser(
    @Request() req,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<BaseResponse<any>> {
    const user = await this.usersService.updateUser(req.user.id, updateUserDto);
    return {
      success: true,
      data: user,
      message: 'Данные пользователя обновлены',
    };
  }

  @Put('me/profile')
  @ApiOperation({ summary: 'Обновление профиля текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Профиль успешно обновлен' })
  async updateCurrentUserProfile(
    @Request() req,
    @Body() updateProfileDto: unknown,
  ): Promise<BaseResponse<any>> {
    const validation = new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true });
    let user;

    if (req.user.userType === UserType.CANDIDATE) {
      user = await this.usersService.updateCandidateProfile(
        req.user.id,
        await validation.transform(updateProfileDto, { type: 'body', metatype: UpdateCandidateProfileDto }),
      );
    } else if (req.user.userType === UserType.EMPLOYER) {
      user = await this.usersService.updateEmployerProfile(
        req.user.id,
        await validation.transform(updateProfileDto, { type: 'body', metatype: UpdateEmployerProfileDto }),
      );
    } else {
      throw new ForbiddenException('Доступ запрещен');
    }

    return {
      success: true,
      data: user,
      message: 'Профиль пользователя обновлен',
    };
  }

  @Delete('me')
  @ApiOperation({ summary: 'Удаление текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь успешно удален' })
  async deleteCurrentUser(@Request() req): Promise<BaseResponse<any>> {
    await this.usersService.deleteUser(req.user.id);
    return {
      success: true,
      message: 'Пользователь удален',
    };
  }
}
