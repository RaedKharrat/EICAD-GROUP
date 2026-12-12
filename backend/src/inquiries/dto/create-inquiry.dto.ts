import { IsEmail, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class CreateInquiryDto {
  @IsString() @Length(2, 120) name: string;
  @IsEmail({}, { message: 'Enter a valid email address' }) @MaxLength(160) email: string;
  @IsOptional() @Matches(/^[+\d\s().-]{0,40}$/, { message: 'Enter a valid phone number' }) phone?: string;
  @IsOptional() @IsString() @MaxLength(60) service?: string;
  @IsOptional() @IsString() @MaxLength(120) location?: string;
  @IsString() @Length(10, 5000, { message: 'Please write at least a sentence about your project' }) message: string;
  @IsOptional() @Matches(/^[a-z0-9-]{0,160}$/) projectSlug?: string;
  /** Honeypot: humans never see or fill this field */
  @IsOptional() @IsString() @MaxLength(200) website?: string;
}
