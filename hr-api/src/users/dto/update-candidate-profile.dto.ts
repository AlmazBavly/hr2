import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCandidateProfileDto {
  @ApiProperty({
    description: 'Полное имя кандидата',
    example: 'Иван Иванов',
    required: false,
  })
  @IsString({ message: 'Имя должно быть строкой' })
  @IsOptional()
  fullName?: string;

  @ApiProperty({
    description: 'Номер телефона кандидата',
    example: '+79001234567',
    required: false,
  })
  @IsString({ message: 'Номер телефона должен быть строкой' })
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: 'Биография кандидата',
    example: 'Опытный разработчик с 5-летним стажем...',
    required: false,
  })
  @IsString({ message: 'Биография должна быть строкой' })
  @IsOptional()
  bio?: string;

  @ApiProperty({
    description: 'Местоположение кандидата',
    example: 'Москва',
    required: false,
  })
  @IsString({ message: 'Местоположение должно быть строкой' })
  @IsOptional()
  location?: string;

  @ApiProperty({
    description: 'URL аватара кандидата',
    example: 'https://example.com/avatar.jpg',
    required: false,
  })
  @IsString({ message: 'URL аватара должен быть строкой' })
  @IsOptional()
  avatarUrl?: string;
}
