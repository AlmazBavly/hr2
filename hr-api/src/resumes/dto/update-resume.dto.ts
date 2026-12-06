import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CreateEducationDto, CreateExperienceDto, CreateSkillDto } from './create-resume.dto';

export class UpdateResumeDto {
  @ApiProperty({
    description: 'Заголовок резюме',
    example: 'Senior Frontend Developer',
    required: false,
  })
  @IsString({ message: 'Заголовок должен быть строкой' })
  @MinLength(5, { message: 'Заголовок должен содержать минимум 5 символов' })
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Краткая информация о себе',
    example: 'Frontend разработчик с 5-летним опытом работы в...',
    required: false,
  })
  @IsString({ message: 'Информация о себе должна быть строкой' })
  @MinLength(20, {
    message: 'Информация о себе должна содержать минимум 20 символов',
  })
  @IsOptional()
  summary?: string;

  @ApiProperty({
    description: 'Опыт работы',
    type: [CreateExperienceDto],
    required: false,
  })
  @IsArray({ message: 'Опыт работы должен быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум одно место работы' })
  @Type(() => CreateExperienceDto)
  @IsOptional()
  experiences?: CreateExperienceDto[];

  @ApiProperty({
    description: 'Образование',
    type: [CreateEducationDto],
    required: false,
  })
  @IsArray({ message: 'Образование должно быть массивом' })
  @ValidateNested({ each: true })
  @Type(() => CreateEducationDto)
  @IsOptional()
  educations?: CreateEducationDto[];

  @ApiProperty({
    description: 'Навыки',
    type: [CreateSkillDto],
    required: false,
  })
  @IsArray({ message: 'Навыки должны быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум один навык' })
  @Type(() => CreateSkillDto)
  @IsOptional()
  skills?: CreateSkillDto[];

  @ApiProperty({
    description: 'Статус активности резюме',
    example: true,
    required: false,
  })
  @IsBoolean({ message: 'Статус активности должен быть логическим значением' })
  @IsOptional()
  isActive?: boolean;
}
