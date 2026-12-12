import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

/** Page views per project per day: small, and easy to chart. */
@Entity('project_view_days')
@Unique(['day', 'projectId'])
export class ProjectViewDay {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  day: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'int', default: 0 })
  count: number;
}
