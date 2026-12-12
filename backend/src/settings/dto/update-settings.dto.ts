import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

// Empty string, or an http(s) URL
const URL_OR_EMPTY = /^(|https?:\/\/[^\s]{3,300})$/;

class CompanyDto {
  @IsString() @MaxLength(80) name: string;
  @IsString() @MaxLength(120) tagline: string;
  @IsString() @MaxLength(600) description: string;
}

class PhoneDto {
  @IsString() @MaxLength(40) label: string;
  @Matches(/^\d{6,15}$/, { message: 'Phone numbers must be 6 to 15 digits, with the country code and no spaces' })
  number: string;
  @IsBoolean() whatsapp: boolean;
}

class ContactDto {
  @IsEmail({}, { message: 'Enter a valid email address' }) @MaxLength(120) email: string;
  @IsArray() @ArrayMaxSize(6) @ValidateNested({ each: true }) @Type(() => PhoneDto) phones: PhoneDto[];
  @IsString() @MaxLength(120) hours: string;
  @IsString() @MaxLength(160) responseTime: string;
}

class StudioDto {
  @IsString() @MaxLength(60) city: string;
  @IsString() @MaxLength(60) country: string;
  @IsString() @MaxLength(160) note: string;
}

class SocialDto {
  @Matches(URL_OR_EMPTY, { message: 'Instagram must be a full link or empty' }) instagram: string;
  @Matches(URL_OR_EMPTY, { message: 'LinkedIn must be a full link or empty' }) linkedin: string;
  @Matches(URL_OR_EMPTY, { message: 'Facebook must be a full link or empty' }) facebook: string;
}

class StatsDto {
  @IsInt() @Min(1950) @Max(2100) foundedYear: number;
  @IsOptional() @ValidateIf((_, v) => v !== null) @IsInt() @Min(0) @Max(100000) projectsOverride: number | null;
  @IsOptional() @ValidateIf((_, v) => v !== null) @IsInt() @Min(0) @Max(300) countriesOverride: number | null;
}

class HomeDto {
  @IsBoolean() showIntro: boolean;
  @IsArray()
  @ArrayMinSize(1, { message: 'Choose at least one project for the top of the homepage' })
  @ArrayMaxSize(8, { message: 'Choose up to 8 projects for the top of the homepage' })
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(160, { each: true })
  heroProjectSlugs: string[];
}

export class UpdateSettingsDto {
  @ValidateNested() @Type(() => CompanyDto) company: CompanyDto;
  @ValidateNested() @Type(() => ContactDto) contact: ContactDto;
  @IsArray() @ArrayMaxSize(8) @ValidateNested({ each: true }) @Type(() => StudioDto) studios: StudioDto[];
  @ValidateNested() @Type(() => SocialDto) social: SocialDto;
  @ValidateNested() @Type(() => StatsDto) stats: StatsDto;
  @ValidateNested() @Type(() => HomeDto) home: HomeDto;
}
