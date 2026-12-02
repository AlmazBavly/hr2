import { Module, forwardRef } from '@nestjs/common';
import { VacanciesController } from './vacancies.controller';
import { VacanciesService } from './vacancies.service';
import { MatchingModule } from '../matching/matching.module';

@Module({
  imports: [forwardRef(() => MatchingModule)],
  controllers: [VacanciesController],
  providers: [VacanciesService],
  exports: [VacanciesService],
})
export class VacanciesModule {}
