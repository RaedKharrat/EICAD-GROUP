import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller('api/health')
export class HealthController {
  constructor(private readonly db: DataSource) {}

  /**
   * Lets the host know the API is up. It also runs a one-line query, so the
   * scheduled ping in .github/workflows/keep-alive.yml counts as database
   * activity and a free Supabase project is never paused for inactivity.
   */
  @Get()
  async health() {
    try {
      await this.db.query('SELECT 1');
    } catch {
      throw new ServiceUnavailableException({ ok: false, database: 'unreachable' });
    }
    return { ok: true };
  }
}
