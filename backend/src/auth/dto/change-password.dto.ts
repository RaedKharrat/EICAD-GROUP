import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString() @MinLength(1) @MaxLength(200) currentPassword: string;

  @IsString()
  @MinLength(10, { message: 'Use at least 10 characters' })
  @MaxLength(200)
  @Matches(/(?=.*[A-Za-z])(?=.*\d)/, { message: 'Use at least one letter and one number' })
  newPassword: string;
}
