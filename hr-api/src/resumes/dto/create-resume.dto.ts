import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateExperienceDto {
  @ApiProperty({
    description: 'Должность',
    example: 'Frontend Developer',
  })
  @IsString({ message: 'Должность должна быть строкой' })
  @IsNotEmpty({ message: 'Должность обязательна' })
  position: string;

  @ApiProperty({
    description: 'Название компании',
    example: 'ООО Технологии',
  })
  @IsString({ message: 'Название компании должно быть строкой' })
  @IsNotEmpty({ message: 'Название компании обязательно' })
  company: string;

  @ApiProperty({
    description: 'Местоположение',
    example: 'Москва',
  })
  @IsString({ message: 'Местоположение должно быть строкой' })
  @IsNotEmpty({ message: 'Местоположение обязательно' })
  location: string;

  @ApiProperty({
    description: 'Дата начала работы (в формате YYYY-MM)',
    example: '2020-01',
  })
  @IsDateString({ strict: false }, { message: 'Неверный формат даты начала' })
  @IsNotEmpty({ message: 'Дата начала работы обязательна' })
  startDate: string;

  @ApiProperty({
    description: 'Дата окончания работы (в формате YYYY-MM)',
    example: '2022-01',
    required: false,
  })
  @IsDateString({ strict: false }, { message: 'Неверный формат даты окончания' })
  @IsOptional()
  endDate?: string;

  @ApiProperty({
    description: 'Текущее место работы',
    example: true,
    default: false,
  })
  @IsBoolean({ message: 'Поле должно быть логическим значением' })
  @IsOptional()
  isCurrent: boolean = false;

  @ApiProperty({
    description: 'Описание обязанностей',
    example: 'Разработка веб-приложений с использованием React...',
  })
  @IsString({ message: 'Описание должно быть строкой' })
  @MinLength(10, { message: 'Описание должно содержать минимум 10 символов' })
  @IsNotEmpty({ message: 'Описание обязательно' })
  description: string;

  @ApiProperty({
    description: 'Достижения',
    example: ['Улучшил производительность на 30%', 'Внедрил новую методологию'],
    type: [String],
  })
  @IsArray({ message: 'Достижения должны быть массивом' })
  @IsString({ each: true, message: 'Каждое достижение должно быть строкой' })
  achievements: string[];
}

export class CreateEducationDto {
  @ApiProperty({
    description: 'Название учебного заведения',
    example: 'МГУ',
  })
  @IsString({ message: 'Название учебного заведения должно быть строкой' })
  @IsNotEmpty({ message: 'Название учебного заведения обязательно' })
  institution: string;

  @ApiProperty({
    description: 'Степень',
    example: 'Бакалавр',
  })
  @IsString({ message: 'Степень должна быть строкой' })
  @IsNotEmpty({ message: 'Степень обязательна' })
  degree: string;

  @ApiProperty({
    description: 'Специальность',
    example: 'Информатика',
  })
  @IsString({ message: 'Специальность должна быть строкой' })
  @IsNotEmpty({ message: 'Специальность обязательна' })
  fieldOfStudy: string;

  @ApiProperty({
    description: 'Дата начала обучения (в формате YYYY-MM)',
    example: '2016-09',
  })
  @IsDateString({ strict: false }, { message: 'Неверный формат даты начала' })
  @IsNotEmpty({ message: 'Дата начала обучения обязательна' })
  startDate: string;

  @ApiProperty({
    description: 'Дата окончания обучения (в формате YYYY-MM)',
    example: '2020-06',
    required: false,
  })
  @IsDateString({ strict: false }, { message: 'Неверный формат даты окончания' })
  @IsOptional()
  endDate?: string;

  @ApiProperty({
    description: 'Текущее место обучения',
    example: false,
    default: false,
  })
  @IsBoolean({ message: 'Поле должно быть логическим значением' })
  @IsOptional()
  isCurrent: boolean = false;
}

export class CreateSkillDto {
  @ApiProperty({
    description: 'Название навыка',
    example: 'React',
  })
  @IsString({ message: 'Название навыка должно быть строкой' })
  @IsNotEmpty({ message: 'Название навыка обязательно' })
  name: string;

  @ApiProperty({
    description: 'Уровень навыка (1-4)',
    example: 3,
    minimum: 1,
    maximum: 4,
  })
  @IsNumber({}, { message: 'Уровень должен быть числом' })
  @Min(1, { message: 'Уровень не может быть меньше 1' })
  level: number;

  @ApiProperty({
    description: 'Опыт в годах',
    example: 2.5,
    minimum: 0,
  })
  @IsNumber({}, { message: 'Опыт должен быть числом' })
  @Min(0, { message: 'Опыт не может быть отрицательным' })
  years: number;
}

export class CreateResumeDto {
  @ApiProperty({
    description: 'Заголовок резюме',
    example: 'Senior Frontend Developer',
  })
  @IsString({ message: 'Заголовок должен быть строкой' })
  @MinLength(5, { message: 'Заголовок должен содержать минимум 5 символов' })
  @IsNotEmpty({ message: 'Заголовок обязателен' })
  title: string;

  @ApiProperty({
    description: 'Краткая информация о себе',
    example: 'Frontend разработчик с 5-летним опытом работы в...',
  })
  @IsString({ message: 'Информация о себе должна быть строкой' })
  @MinLength(20, {
    message: 'Информация о себе должна содержать минимум 20 символов',
  })
  @IsNotEmpty({ message: 'Информация о себе обязательна' })
  summary: string;

  @ApiProperty({
    description: 'Опыт работы',
    type: [CreateExperienceDto],
  })
  @IsArray({ message: 'Опыт работы должен быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум одно место работы' })
  @Type(() => CreateExperienceDto)
  experiences: CreateExperienceDto[];

  @ApiProperty({
    description: 'Образование',
    type: [CreateEducationDto],
  })
  @IsArray({ message: 'Образование должно быть массивом' })
  @ValidateNested({ each: true })
  @Type(() => CreateEducationDto)
  educations: CreateEducationDto[];

  @ApiProperty({
    description: 'Навыки',
    type: [CreateSkillDto],
  })
  @IsArray({ message: 'Навыки должны быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум один навык' })
  @Type(() => CreateSkillDto)
  skills: CreateSkillDto[];

  @ApiProperty({
    description: 'Статус активности резюме',
    example: true,
    default: true,
  })
  @IsBoolean({ message: 'Статус активности должен быть логическим значением' })
  @IsOptional()
  isActive?: boolean = true;
}
