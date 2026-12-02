import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterCandidateDto, RegisterEmployerDto } from './dto';
import { UserType } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async registerCandidate(dto: RegisterCandidateDto) {
    // Проверить, существует ли пользователь с таким email
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });

    if (existingUser) {
      throw new BadRequestException('Пользователь с таким email уже существует');
    }

    // Хэшировать пароль
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Создать пользователя и профиль кандидата в транзакции
    return this.prisma.$transaction(async (prisma) => {
      // Создать пользователя
      const user = await prisma.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          userType: 'CANDIDATE',
        },
      });

      // Создать профиль кандидата
      const candidateProfile = await prisma.candidateProfile.create({
        data: {
          userId: user.id,
          fullName: dto.fullName,
        },
      });

      // Сгенерировать токены
      const tokens = await this.generateTokens(user.id, user.email, 'CANDIDATE');

      return {
        user: {
          id: user.id,
          email: user.email,
          userType: user.userType,
          name: candidateProfile.fullName,
        },
        tokens,
      };
    });
  }

  async registerEmployer(dto: RegisterEmployerDto) {
    // Проверить, существует ли пользователь с таким email
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });

    if (existingUser) {
      throw new BadRequestException('Пользователь с таким email уже существует');
    }

    // Хэшировать пароль
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Создать пользователя и профиль работодателя в транзакции
    return this.prisma.$transaction(async (prisma) => {
      // Создать пользователя
      const user = await prisma.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          userType: 'EMPLOYER',
        },
      });

      // Создать профиль работодателя
      const employerProfile = await prisma.employerProfile.create({
        data: {
          userId: user.id,
          companyName: dto.companyName,
          contactName: dto.contactName,
        },
      });

      // Сгенерировать токены
      const tokens = await this.generateTokens(user.id, user.email, 'EMPLOYER');

      return {
        user: {
          id: user.id,
          email: user.email,
          userType: user.userType,
          name: employerProfile.companyName,
        },
        tokens,
      };
    });
  }

  async login(dto: LoginDto) {
    // Найти пользователя по email
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // Если пользователь не найден
    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    // Проверить пароль
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    // Получить имя пользователя в зависимости от типа
    let name = '';
    if (user.userType === 'CANDIDATE') {
      const profile = await this.prisma.candidateProfile.findUnique({
        where: { userId: user.id },
      });
      name = profile?.fullName || '';
    } else {
      const profile = await this.prisma.employerProfile.findUnique({
        where: { userId: user.id },
      });
      name = profile?.companyName || '';
    }

    // Сгенерировать токены
    const tokens = await this.generateTokens(user.id, user.email, user.userType);

    return {
      user: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        name,
      },
      tokens,
    };
  }

  async refreshTokens(userId: string) {
    // Найти пользователя
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    // Если пользователя нет
    if (!user) {
      throw new UnauthorizedException('Доступ запрещен');
    }

    // Сгенерировать новые токены
    return this.generateTokens(user.id, user.email, user.userType);
  }

  private async generateTokens(userId: string, email: string, userType: UserType) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        {
          sub: userId,
          email,
          userType,
        },
        {
          secret: process.env.JWT_ACCESS_SECRET,
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        {
          sub: userId,
          email,
          userType,
        },
        {
          secret: process.env.JWT_REFRESH_SECRET,
          expiresIn: '7d',
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
