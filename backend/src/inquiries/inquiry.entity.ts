import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type InquiryStatus = 'new' | 'in_progress' | 'replied' | 'archived';
export const INQUIRY_STATUSES: InquiryStatus[] = ['new', 'in_progress', 'replied', 'archived'];

/** A message sent from the site's contact form. */
@Entity('inquiries')
export class Inquiry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 160 })
  email: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  service: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  location: string | null;

  @Column({ type: 'text' })
  message: string;

  /** Set when the visitor came from a project page */
  @Column({ type: 'varchar', length: 160, nullable: true })
  projectSlug: string | null;

  @Index()
  @Column({ type: 'varchar', length: 20, default: 'new' })
  status: InquiryStatus;

  /** Internal note, never shown on the site */
  @Column({ type: 'text', default: '' })
  note: string;

  @Index()
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
