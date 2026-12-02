import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateEmployerProfileDto {
  @ApiProperty({
    description: 'Название компании',
    example: 'ООО Компания',
    required: false,
  })
  @IsString({ message: 'Название компании должно быть строкой' })
  @IsOptional()
  companyName?: string;

  @ApiProperty({
    description: 'Имя контактного лица',
    example: 'Петр Петров',
    required: false,
  })
  @IsString({ message: 'Имя контактного лица должно быть строкой' })
  @IsOptional()
  contactName?: string;

  @ApiProperty({
    description: 'Отрасль компании',
    example: 'IT',
    required: false,
  })
  @IsString({ message: 'Отрасль должна быть строкой' })
  @IsOptional()
  industry?: string;

  @ApiProperty({
    description: 'Размер компании',
    example: '50-100 сотрудников',
    required: false,
  })
  @IsString({ message: 'Размер компании должен быть строкой' })
  @IsOptional()
  size?: string;

  @ApiProperty({
    description: 'Описание компании',
    example: 'Мы IT-компания, которая...',
    required: false,
  })
  @IsString({ message: 'Описание должно быть строкой' })
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'URL сайта компании',
    example: 'https://example.com',
    required: false,
  })
  @IsString({ message: 'URL сайта должен быть строкой' })
  @IsOptional()
  websiteUrl?: string;

  @ApiProperty({
    description: 'URL логотипа компании',
    example: 'https://example.com/logo.png',
    required: false,
  })
  @IsString({ message: 'URL логотипа должен быть строкой' })
  @IsOptional()
  logoUrl?: string;
}
