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
import { SalaryDto, CreateRequirementDto } from './create-vacancy.dto';

export class UpdateVacancyDto {
  @ApiProperty({
    description: 'Заголовок вакансии',
    example: 'Senior Frontend Developer',
    required: false,
  })
  @IsString({ message: 'Заголовок должен быть строкой' })
  @MinLength(5, { message: 'Заголовок должен содержать минимум 5 символов' })
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Описание вакансии',
    example: 'Мы ищем опытного Frontend-разработчика...',
    required: false,
  })
  @IsString({ message: 'Описание должно быть строкой' })
  @MinLength(20, { message: 'Описание должно содержать минимум 20 символов' })
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Местоположение',
    example: 'Москва (удаленно)',
    required: false,
  })
  @IsString({ message: 'Местоположение должно быть строкой' })
  @IsOptional()
  location?: string;

  @ApiProperty({
    description: 'Тип занятости',
    example: 'Полный рабочий день',
    required: false,
  })
  @IsString({ message: 'Тип занятости должен быть строкой' })
  @IsOptional()
  employmentType?: string;

  @ApiProperty({
    description: 'Зарплата',
    type: SalaryDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => SalaryDto)
  @IsOptional()
  salary?: SalaryDto;

  @ApiProperty({
    description: 'Требования',
    type: [CreateRequirementDto],
    required: false,
  })
  @IsArray({ message: 'Требования должны быть массивом' })
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'Нужно указать как минимум одно требование' })
  @Type(() => CreateRequirementDto)
  @IsOptional()
  requirements?: CreateRequirementDto[];

  @ApiProperty({
    description: 'Статус активности вакансии',
    example: true,
    required: false,
  })
  @IsBoolean({ message: 'Статус активности должен быть логическим значением' })
  @IsOptional()
  isActive?: boolean;
}
