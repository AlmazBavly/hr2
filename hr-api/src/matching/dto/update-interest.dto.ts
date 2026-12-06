import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateInterestDto {
  @ApiProperty({
    description: 'Интерес к совпадению',
    example: true,
  })
  @IsBoolean({ message: 'Поле должно быть логическим значением' })
  @IsNotEmpty({ message: 'Поле не может быть пустым' })
  interested: boolean;
}
