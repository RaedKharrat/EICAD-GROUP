import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RateLimiter, clientIp } from '../common/rate-limiter';
import { InquiriesService } from './inquiries.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';

// 5 messages per visitor every 10 minutes
const submitLimiter = new RateLimiter(5, 10 * 60 * 1000);

@Controller('api/inquiries')
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  /** Public: the site's contact form posts here. */
  @Post()
  async create(@Body() dto: CreateInquiryDto, @Req() req: Request) {
    const ip = clientIp(req);
    if (!submitLimiter.hit(ip)) {
      throw new HttpException(
        'Too many messages from this connection. Please try again in a few minutes, or reach us on WhatsApp.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    // Bots fill the hidden field: pretend it worked, store nothing
    if (dto.website) return { received: true };
    return this.inquiries.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Query('status') status?: string, @Query('q') q?: string) {
    return this.inquiries.list({ status, q });
  }

  @UseGuards(JwtAuthGuard)
  @Get('counts')
  counts() {
    return this.inquiries.counts();
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateInquiryDto) {
    return this.inquiries.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.inquiries.remove(id);
  }
}
