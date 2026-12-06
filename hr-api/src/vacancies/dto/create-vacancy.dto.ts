import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SalaryDto {
  @ApiProperty({
    description: 'Минимальная зарплата',
    example: 100000,
  })
  @IsNumber({}, { message: 'Минимальная зарплата должна быть числом' })
  @Min(0, { message: 'Минимальная зарплата не может быть отрицательной' })
  min: number;

  @ApiProperty({
    description: 'Максимальная зарплата',
    example: 150000,
  })
  @IsNumber({}, { message: 'Максимальная зарплата должна быть числом' })
  @Min(0, { message: 'Максимальная зарплата не может быть отрицательной' })
  max: number;

  @ApiProperty({
    description: 'Валюта',
    example: 'RUB',
  })
  @IsString({ message: 'Валюта должна быть строкой' })
  @IsNotEmpty({ message: 'Валюта обязательна' })
  currency: string;
}

export class CreateRequirementDto {
  @ApiProperty({
    description: 'Категория требования',
    example: 'hardSkill',
  })
  @IsString({ message: 'Категория должна быть строкой' })
  @IsNotEmpty({ message: 'Категория обязательна' })
  category: string;

  @ApiProperty({
    description: 'Название требования',
    example: 'JavaScript',
  })
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название обязательно' })
  name: string;

  @ApiProperty({
    description: 'Нормативная оценка значимости требования для работодателя (1-4). 1 - низкая значимость, 4 - критическая значимость. Используется в расчете итоговой оценки соответствия кандидата.',
    example: 3,
    minimum: 1,
    maximum: 4,
  })
  @IsNumber({}, { message: 'Нормативная оценка значимости должна быть числом' })
  @Min(1, { message: 'Нормативная оценка значимости не может быть меньше 1' })
  @Max(4, { message: 'Нормативная оценка значимости не может быть больше 4' })
  importance: number;

  @ApiProperty({
    description: 'Минимальный уровень (1-4)',
    example: 2,
  })
  @IsNumber({}, { message: 'Минимальный уровень должен быть числом' })
  @Min(1, { message: 'Минимальный уровень не может быть меньше 1' })
  minimumLevel: number;

  @ApiProperty({
    description: 'Обязательное требование',
    example: true,
  })
  @IsBoolean({ message: 'Обязательность должна быть логическим значением' })
  isRequired: boolean;
}

export class CreateSelfAssessmentItemDto {
  @ApiProperty({
    description: 'Категория критерия',
    example: 'hardSkill',
  })
  @IsString({ message: 'Категория должна быть строкой' })
  @IsNotEmpty({ message: 'Категория обязательна' })
  category: string;

  @ApiProperty({
    description: 'Название критерия',
    example: 'JavaScript',
  })
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название обязательно' })
  name: string;

  @ApiProperty({
    description: 'Описание критерия',
    example: 'Знание JavaScript на уровне разработки',
    required: false,
  })
  @IsString({ message: 'Описание должно быть строкой' })
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Нормативная оценка работодателя (1-4)',
    example: 3,
    minimum: 1,
    maximum: 4,
  })
  @IsNumber({}, { message: 'Нормативная оценка должна быть числом' })
  @Min(1, { message: 'Нормативная оценка должна быть не менее 1' })
  @Max(4, { message: 'Нормативная оценка должна быть не более 4' })
  normativeScore: number;

  @ApiProperty({
    description: 'Порядок отображения',
    example: 1,
  })
  @IsNumber({}, { message: 'Порядок должен быть числом' })
  order: number;
}

export class CreateVacancyDto {
  @ApiProperty({
    description: 'Заголовок вакансии',
    example: 'Senior Frontend Developer',
  })
  @IsString({ message: 'Заголовок должен быть строкой' })
  @MinLength(5, { message: 'Заголовок должен содержать минимум 5 символов' })
  @IsNotEmpty({ message: 'Заголовок обязателен' })
  title: string;

  @ApiProperty({
    description: 'Описание вакансии',
    example: 'Мы ищем опытного Frontend-разработчика...',
  })
  @IsString({ message: 'Описание должно быть строкой' })
  @MinLength(20, { message: 'Описание должно содержать минимум 20 символов' })
  @IsNotEmpty({ message: 'Описание обязательно' })
  description: string;

  @ApiProperty({
    description: 'Местоположение',
    example: 'Москва (удаленно)',
  })
  @IsString({ message: 'Местоположение должно быть строкой' })
  @IsNotEmpty({ message: 'Местоположение обязательно' })
  location: string;

  @ApiProperty({
    description: 'Тип занятости',
    example: 'Полный рабочий день',
  })
  @IsString({ message: 'Тип занятости должен быть строкой' })
  @IsNotEmpty({ message: 'Тип занятости обязателен' })
  employmentType: string;

  @ApiProperty({
    description: 'Зарплата',
    type: SalaryDto,
  })
  @ValidateNested()
  @Type(() => SalaryDto)
  salary: SalaryDto;

  @ApiProperty({
    description: 'Требования',
    type: [CreateRequirementDto],
  })
  @IsArray({ message: 'Требования должны быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум одно требование' })
  @Type(() => CreateRequirementDto)
  requirements: CreateRequirementDto[];

  @ApiProperty({
    description: 'Карта самооценки (шаблон)',
    type: [CreateSelfAssessmentItemDto],
    required: false,
  })
  @IsArray({ message: 'Пункты самооценки должны быть массивом' })
  @ValidateNested({ each: true })
  @Type(() => CreateSelfAssessmentItemDto)
  @IsOptional()
  selfAssessmentItems?: CreateSelfAssessmentItemDto[];

  @ApiProperty({
    description: 'Статус активности вакансии',
    example: true,
    default: true,
  })
  @IsBoolean({ message: 'Статус активности должен быть логическим значением' })
  @IsOptional()
  isActive?: boolean = true;
}
