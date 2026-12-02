import { Module, forwardRef } from '@nestjs/common';
import { ResumesController } from './resumes.controller';
import { ResumesService } from './resumes.service';
import { MatchingModule } from '../matching/matching.module';

@Module({
  imports: [forwardRef(() => MatchingModule)],
  controllers: [ResumesController],
  providers: [ResumesService],
  exports: [ResumesService],
})
export class ResumesModule {}
