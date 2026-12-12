import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { INQUIRY_STATUSES, InquiryStatus } from '../inquiry.entity';

export class UpdateInquiryDto {
  @IsOptional() @IsIn(INQUIRY_STATUSES) status?: InquiryStatus;
  @IsOptional() @IsString() @MaxLength(4000) note?: string;
}
