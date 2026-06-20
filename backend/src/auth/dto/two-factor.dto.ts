import { IsString, IsNotEmpty, Length } from 'class-validator';

export class Setup2FaDto {
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class Verify2FaDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  token: string;
}

export class Enable2FaDto {
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  token: string;
}
