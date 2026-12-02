import { ApiProperty } from '@nestjs/swagger';

export class CriteriaScoreDto {
  @ApiProperty({
    description: 'Идентификатор критерия',
    example: 'req-1',
  })
  criteriaId: string;

  @ApiProperty({
    description: 'Название критерия',
    example: 'JavaScript',
  })
  criteriaName: string;

  @ApiProperty({
    description: 'Категория критерия',
    example: 'hardSkill',
  })
  category: string;

  @ApiProperty({
    description: 'Оценка соответствия по критерию',
    example: 3.5,
  })
  score: number;

  @ApiProperty({
    description: 'Комментарий к оценке',
    example: 'Требуемый уровень: 3, уровень кандидата: 4',
  })
  comment: string;
}

export class MatchDto {
  @ApiProperty({
    description: 'Идентификатор совпадения',
    example: 'match-1',
  })
  id: string;

  @ApiProperty({
    description: 'Идентификатор резюме',
    example: 'resume-1',
  })
  resumeId: string;

  @ApiProperty({
    description: 'Идентификатор вакансии',
    example: 'vacancy-1',
  })
  vacancyId: string;

  @ApiProperty({
    description: 'Общая оценка совпадения',
    example: 3.7,
  })
  score: number;

  @ApiProperty({
    description: 'Оценки по отдельным критериям',
    type: [CriteriaScoreDto],
  })
  criteriaScores: CriteriaScoreDto[];

  @ApiProperty({
    description: 'Просмотрено кандидатом',
    example: false,
  })
  candidateViewed: boolean;

  @ApiProperty({
    description: 'Просмотрено работодателем',
    example: false,
  })
  employerViewed: boolean;

  @ApiProperty({
    description: 'Кандидат проявил интерес',
    example: false,
  })
  candidateInterested: boolean;

  @ApiProperty({
    description: 'Работодатель проявил интерес',
    example: false,
  })
  employerInterested: boolean;

  @ApiProperty({
    description: 'Дата создания',
    example: '2023-01-01T12:00:00.000Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Дата обновления',
    example: '2023-01-01T12:00:00.000Z',
  })
  updatedAt: string;
}

export class ResumeMatchDto extends MatchDto {
  @ApiProperty({
    description: 'Данные вакансии',
    example: {
      id: 'vacancy-1',
      title: 'Senior Frontend Developer',
      employmentType: 'Полный рабочий день',
      location: 'Москва',
      employer: {
        companyName: 'ООО Компания',
      },
    },
  })
  vacancy: any;
}

export class VacancyMatchDto extends MatchDto {
  @ApiProperty({
    description: 'Данные резюме',
    example: {
      id: 'resume-1',
      title: 'Frontend Developer',
      candidate: {
        fullName: 'Иван Иванов',
      },
    },
  })
  resume: any;
}
