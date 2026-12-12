import { Controller, Get } from '@nestjs/common';

@Controller('api/health')
export class HealthController {
  /** Lets the host know the API is up. */
  @Get()
  health() {
    return { ok: true };
  }
}
