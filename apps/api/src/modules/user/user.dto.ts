import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: 'User display name', example: 'John Doe' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'User avatar URL', example: 'https://example.com/avatar.jpg' })
  @IsOptional()
  @IsString()
  @IsUrl()
  image?: string;
}

export class UserProfileDto {
  @ApiProperty({ description: 'User ID', example: 'clx1234567890' })
  id!: string;

  @ApiProperty({ description: 'User email', example: 'user@example.com' })
  email!: string;

  @ApiPropertyOptional({ description: 'User display name', example: 'John Doe' })
  name!: string | null;

  @ApiPropertyOptional({ description: 'User avatar URL', example: 'https://example.com/avatar.jpg' })
  image!: string | null;

  @ApiProperty({ description: 'Whether the email is verified', example: true })
  emailVerified!: boolean;

  @ApiProperty({ description: 'Account creation date', example: '2026-01-15T10:30:00.000Z' })
  createdAt!: Date;
}

export class DeletedResponseDto {
  @ApiProperty({ description: 'Deletion status', example: true })
  deleted!: boolean;
}
