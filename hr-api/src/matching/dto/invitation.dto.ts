import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength, MaxLength, IsEnum, IsIn, IsOptional, IsUUID } from 'class-validator';

export enum InterviewFormat {
  IN_PERSON = 'IN_PERSON',
  PHONE = 'PHONE',
  VIDEO_CALL = 'VIDEO_CALL',
}

export class CreateInvitationDto {
  @ApiProperty({
    description: 'ID совпадения',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsNotEmpty({ message: 'ID совпадения обязательно' })
  @IsString({ message: 'ID должно быть строкой' })
  @IsUUID('4', { message: 'ID совпадения должен быть валидным UUID' })
  matchId: string;

  @ApiProperty({
    description: 'Сообщение приглашения',
    example: 'Здравствуйте! Мы хотели бы пригласить вас на собеседование...',
  })
  @IsNotEmpty({ message: 'Сообщение обязательно' })
  @IsString({ message: 'Сообщение должно быть строкой' })
  @MinLength(10, { message: 'Сообщение должно содержать минимум 10 символов' })
  @MaxLength(1000, { message: 'Сообщение не должно превышать 1000 символов' })
  message: string;

  @ApiProperty({
    description: 'Формат проведения собеседования',
    example: 'VIDEO_CALL',
    enum: InterviewFormat,
    required: false,
  })
  @IsEnum(InterviewFormat, { message: 'Неверный формат собеседования' })
  @IsOptional()
  interviewFormat?: InterviewFormat;
}

export class UpdateInvitationStatusDto {
  @ApiProperty({
    description: 'Статус приглашения',
    example: 'accepted',
    enum: ['accepted', 'rejected'],
  })
  @IsIn(['accepted', 'rejected'], { message: 'Статус должен быть accepted или rejected' })
  status: 'accepted' | 'rejected';
}
