import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type ProjectPhaseStatus = 'en_etude' | 'encours' | 'terminer';
export type ProjectServiceType =
  | 'architecture'
  | 'interior'
  | 'construction'
  | 'renovation';

export interface EvolutionPhaseSection {
  enabled: boolean;
  includeInProgress?: boolean;
  beforeImages: string[];
  inProgressImages: string[];
  afterImages: string[];
  description?: string;
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  slug: string;

  @Column()
  titre: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  summary: string | null;

  @Column({ type: 'varchar', nullable: true })
  dateDeConstruction: string | null;

  @Column({
    type: 'varchar',
    default: 'terminer',
  })
  phaseDeProjet: ProjectPhaseStatus;

  @Column({
    type: 'varchar',
    default: 'architecture',
  })
  service: ProjectServiceType;

  @Column({ type: 'varchar', nullable: true })
  metrage: string | null;

  @Column({ type: 'varchar', default: 'Residential' })
  category: string;

  @Column({ type: 'varchar', nullable: true })
  location: string | null;

  @Column({ type: 'varchar', default: 'normal' })
  span: 'normal' | 'wide';

  @Column({ type: 'varchar' })
  coverImage: string;

  @Column({ type: 'jsonb', default: [] })
  supplImages: string[];

  @Column({ type: 'jsonb', default: [] })
  videos: string[];

  @Column({ type: 'jsonb', nullable: true })
  evolutionSection: EvolutionPhaseSection | null;

  @Column({ type: 'jsonb', default: [] })
  highlights: string[];

  @Column({ type: 'boolean', default: false })
  comingSoon: boolean;

  @Column({ type: 'int', default: 0 })
  displayOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
