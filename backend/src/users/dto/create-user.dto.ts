import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  MinLength,
  IsObject,
  IsString,
} from 'class-validator';
import { UserRole } from '../enums/user-role.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  fullName: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiProperty({ example: 'role-uuid', required: false })
  @IsString()
  @IsOptional()
  roleId?: string;

  @ApiProperty({ example: 'uuid', required: false })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({ example: { bio: 'Author bio' }, required: false })
  @IsObject()
  @IsOptional()
  settings?: any;
}
