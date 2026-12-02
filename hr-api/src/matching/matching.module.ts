import { Module } from '@nestjs/common';
import { MatchingController } from './matching.controller';
import { MatchingService } from './matching.service';
import { SelfAssessmentService } from './self-assessment.service';

@Module({
  controllers: [MatchingController],
  providers: [MatchingService, SelfAssessmentService],
  exports: [MatchingService, SelfAssessmentService],
})
export class MatchingModule {}
