import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * Supabase publishes every table in "public" through its own web API. Row level
 * security with no policies closes that door, while this backend, which owns the
 * tables, keeps full access. Harmless on an ordinary Postgres.
 */
@Injectable()
export class DatabaseLockdown implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseLockdown.name);

  constructor(private readonly db: DataSource) {}

  async onApplicationBootstrap() {
    for (const { tablePath } of this.db.entityMetadatas) {
      const table = tablePath.split('.').map((part) => `"${part}"`).join('.');
      await this.db.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
    }
    this.logger.log('Row level security is on for every table');
  }
}
