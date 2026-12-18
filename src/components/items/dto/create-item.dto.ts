import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateItemDto {
  @ApiProperty({ example: 'Item de prueba', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;

  @ApiProperty({ example: 'portfolio', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  public category: string;
}