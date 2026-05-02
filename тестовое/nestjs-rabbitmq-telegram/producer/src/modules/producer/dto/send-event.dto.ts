import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject } from 'class-validator';

export class SendEventDto {
  @ApiProperty({ example: 'user.registered', description: 'Тип события' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: { userId: 42, email: 'user@example.com' }, description: 'Данные события' })
  @IsObject()
  data: Record<string, any>;
}
