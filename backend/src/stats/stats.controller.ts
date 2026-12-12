import { Controller, Get, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RateLimiter, clientIp } from '../common/rate-limiter';
import { StatsService } from './stats.service';

// One counted view per visitor per project every 30 minutes
const viewLimiter = new RateLimiter(1, 30 * 60 * 1000);

@Controller('api')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  /** Public, fire-and-forget: the project page pings this once per visit. */
  @Post('track/project/:slug')
  @HttpCode(204)
  async track(@Param('slug') slug: string, @Req() req: Request) {
    if (!/^[a-z0-9-]{1,160}$/.test(slug)) return;
    if (!viewLimiter.hit(`${clientIp(req)}:${slug}`)) return;
    await this.stats.trackView(slug);
  }

  @UseGuards(JwtAuthGuard)
  @Get('stats/overview')
  overview() {
    return this.stats.overview();
  }
}
