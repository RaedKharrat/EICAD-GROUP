import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import type { SiteSettingsData } from './settings.defaults';

/** A single row (id = 1) holding everything the public site reads. */
@Entity('site_settings')
export class SiteSettings {
  @PrimaryColumn({ type: 'int' })
  id: number;

  @Column({ type: 'jsonb' })
  data: SiteSettingsData;

  @Column({ type: 'varchar', nullable: true })
  updatedBy: string | null;

  @UpdateDateColumn()
  updatedAt: Date;
}
