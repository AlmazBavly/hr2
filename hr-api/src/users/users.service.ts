import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto, UpdateCandidateProfileDto, UpdateEmployerProfileDto } from './dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        userType: true,
        candidateProfile: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            bio: true,
            location: true,
            avatarUrl: true,
          },
        },
        employerProfile: {
          select: {
            id: true,
            companyName: true,
            contactName: true,
            industry: true,
            size: true,
            description: true,
            websiteUrl: true,
            logoUrl: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    return user;
  }

  async updateUser(userId: string, updateUserDto: UpdateUserDto) {
    // Находим пользователя
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    const updateData: any = {};

    // Обновление email, если он указан и отличается от текущего
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      // Проверяем, не занят ли email
      const existingUser = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
      });

      if (existingUser && existingUser.id !== userId) {
        throw new BadRequestException('Этот email уже используется');
      }

      updateData.email = updateUserDto.email;
    }

    // Обновление пароля, если указан текущий и новый пароль
    if (updateUserDto.currentPassword && updateUserDto.newPassword) {
      // Проверяем текущий пароль
      const isPasswordValid = await bcrypt.compare(
        updateUserDto.currentPassword,
        user.password,
      );

      if (!isPasswordValid) {
        throw new BadRequestException('Неверный текущий пароль');
      }

      // Хэшируем новый пароль
      updateData.password = await bcrypt.hash(updateUserDto.newPassword, 10);
    }

    // Обновляем пользователя, если есть что обновлять
    if (Object.keys(updateData).length > 0) {
      await this.prisma.user.update({
        where: { id: userId },
        data: updateData,
      });
    }

    // Получаем обновленного пользователя
    return this.getUserById(userId);
  }

  async updateCandidateProfile(
    userId: string,
    updateProfileDto: UpdateCandidateProfileDto,
  ) {
    // Проверяем, что пользователь существует и является кандидатом
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { candidateProfile: true },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (user.userType !== 'CANDIDATE' || !user.candidateProfile) {
      throw new BadRequestException('Пользователь не является кандидатом');
    }

    // Обновляем профиль кандидата
    await this.prisma.candidateProfile.update({
      where: { userId },
      data: updateProfileDto,
    });

    // Возвращаем обновленного пользователя
    return this.getUserById(userId);
  }

  async updateEmployerProfile(
    userId: string,
    updateProfileDto: UpdateEmployerProfileDto,
  ) {
    // Проверяем, что пользователь существует и является работодателем
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employerProfile: true },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (user.userType !== 'EMPLOYER' || !user.employerProfile) {
      throw new BadRequestException('Пользователь не является работодателем');
    }

    // Обновляем профиль работодателя
    await this.prisma.employerProfile.update({
      where: { userId },
      data: updateProfileDto,
    });

    // Возвращаем обновленного пользователя
    return this.getUserById(userId);
  }

  async deleteUser(userId: string) {
    // Проверяем, что пользователь существует
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    // Удаляем пользователя (каскадное удаление благодаря Prisma)
    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { success: true };
  }
}
