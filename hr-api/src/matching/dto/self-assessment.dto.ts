import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsInt,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsOptional,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';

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
  @IsInt({ message: 'Нормативная оценка должна быть целым числом' })
  @Min(1, { message: 'Нормативная оценка должна быть не менее 1' })
  @Max(4, { message: 'Нормативная оценка должна быть не более 4' })
  normativeScore: number;

  @ApiProperty({
    description: 'Порядок отображения',
    example: 1,
  })
  @IsInt({ message: 'Порядок должен быть целым числом' })
  order: number;
}

export class CreateSelfAssessmentCardDto {
  @ApiProperty({
    description: 'ID совпадения',
    example: 'match-1',
  })
  @IsString({ message: 'ID должно быть строкой' })
  @IsNotEmpty({ message: 'ID совпадения обязательно' })
  matchId: string;

  @ApiProperty({
    description: 'Пункты самооценки',
    type: [CreateSelfAssessmentItemDto],
  })
  @IsArray({ message: 'Пункты должны быть массивом' })
  @ValidateNested({ each: true })
  @Type(() => CreateSelfAssessmentItemDto)
  items: CreateSelfAssessmentItemDto[];
}

export class UpdateSelfAssessmentItemDto {
  @ApiProperty({
    description: 'Самооценка кандидата (1-4)',
    example: 3,
    minimum: 1,
    maximum: 4,
  })
  @IsInt({ message: 'Самооценка должна быть целым числом' })
  @Min(1, { message: 'Самооценка должна быть не менее 1' })
  @Max(4, { message: 'Самооценка должна быть не более 4' })
  candidateSelfScore: number;
}

export class CompleteSelfAssessmentDto {
  @ApiProperty({
    description: 'Наличие опыта работы по каждому пункту (Да/Нет)',
    type: 'object',
    example: {
      'item-id-1': true,
      'item-id-2': false,
    },
  })
  @IsNotEmpty({ message: 'Ответы обязательны' })
  @IsObject({ message: 'Ответы должны быть объектом' })
  hasExperience: Record<string, boolean>;
}

export class SendSelfAssessmentToCandidateDto {
  @ApiProperty({
    description: 'ID карты самооценки',
    example: 'card-1',
  })
  @IsString({ message: 'ID должно быть строкой' })
  @IsNotEmpty({ message: 'ID карты обязательно' })
  cardId: string;
}

