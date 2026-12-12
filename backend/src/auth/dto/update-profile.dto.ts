import { IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsString() @Length(2, 80) name: string;
  @IsEmail({}, { message: 'Enter a valid email address' }) @MaxLength(160) email: string;
  /** Required only when the email changes */
  @IsOptional() @IsString() @MaxLength(200) currentPassword?: string;
}
