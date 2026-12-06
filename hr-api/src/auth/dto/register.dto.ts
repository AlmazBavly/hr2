import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserType } from '../../common/types';

export class RegisterDto {
  @ApiProperty({
    description: 'Email пользователя',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: 'Некорректный формат email' })
  @IsNotEmpty({ message: 'Email обязателен' })
  email: string;

  @ApiProperty({
    description: 'Пароль пользователя',
    example: 'password123',
  })
  @IsString({ message: 'Пароль должен быть строкой' })
  @IsNotEmpty({ message: 'Пароль обязателен' })
  @MinLength(6, { message: 'Пароль должен содержать минимум 6 символов' })
  password: string;

  @ApiProperty({
    required: false,
    description: 'Тип пользователя (кандидат или работодатель)',
    enum: UserType,
    example: 'CANDIDATE',
  })
  @IsOptional()
  @IsEnum(UserType, { message: 'Тип пользователя должен быть CANDIDATE или EMPLOYER' })
  userType?: UserType;
}

export class RegisterCandidateDto extends RegisterDto {
  @ApiProperty({
    description: 'Полное имя кандидата',
    example: 'Иван Иванов',
  })
  @IsString({ message: 'Имя должно быть строкой' })
  @IsNotEmpty({ message: 'Имя обязательно' })
  fullName: string;
}

export class RegisterEmployerDto extends RegisterDto {
  @ApiProperty({
    description: 'Название компании',
    example: 'ООО Компания',
  })
  @IsString({ message: 'Название компании должно быть строкой' })
  @IsNotEmpty({ message: 'Название компании обязательно' })
  companyName: string;

  @ApiProperty({
    description: 'Имя контактного лица',
    example: 'Петр Петров',
  })
  @IsString({ message: 'Имя контактного лица должно быть строкой' })
  @IsNotEmpty({ message: 'Имя контактного лица обязательно' })
  contactName: string;
}
