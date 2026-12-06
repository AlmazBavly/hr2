import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';

import { ResumesModule } from './resumes/resumes.module';
import { VacanciesModule } from './vacancies/vacancies.module';
import { MatchingModule } from './matching/matching.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ResumesModule,
    VacanciesModule,
    MatchingModule,
  ],
})
export class AppModule { }
