import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    description: 'Email пользователя',
    example: 'user@example.com',
    required: false,
  })
  @IsEmail({}, { message: 'Некорректный формат email' })
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: 'Текущий пароль пользователя',
    example: 'currentPassword123',
    required: false,
  })
  @IsString({ message: 'Текущий пароль должен быть строкой' })
  @IsOptional()
  currentPassword?: string;

  @ApiProperty({
    description: 'Новый пароль пользователя',
    example: 'newPassword123',
    required: false,
  })
  @IsString({ message: 'Новый пароль должен быть строкой' })
  @MinLength(6, { message: 'Новый пароль должен содержать минимум 6 символов' })
  @IsOptional()
  newPassword?: string;
}
