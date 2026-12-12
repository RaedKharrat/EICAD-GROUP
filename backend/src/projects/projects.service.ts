import {
  Injectable,
  NotFoundException,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './project.entity';
import { SettingsService } from '../settings/settings.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { INITIAL_PROJECTS_SEED } from './projects.seed';

@Injectable()
export class ProjectsService implements OnModuleInit {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    private readonly settings: SettingsService,
  ) {}

  async onModuleInit() {
    const count = await this.projectsRepository.count();
    if (count === 0) {
      this.logger.log('Seeding initial EICAD portfolio projects...');
      for (const item of INITIAL_PROJECTS_SEED) {
        const entity = this.projectsRepository.create(item);
        await this.projectsRepository.save(entity);
      }
      this.logger.log(`Seeded ${INITIAL_PROJECTS_SEED.length} projects.`);
    }
  }

  private slugify(text: string): string {
    return text
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async generateUniqueSlug(
    titleOrSlug: string,
    excludeId?: string,
  ): Promise<string> {
    const baseSlug = this.slugify(titleOrSlug) || `projet-${Date.now()}`;
    let candidate = baseSlug;
    let counter = 1;

    while (true) {
      const existing = await this.projectsRepository.findOne({
        where: { slug: candidate },
      });
      if (!existing || existing.id === excludeId) {
        return candidate;
      }
      counter += 1;
      candidate = `${baseSlug}-${counter}`;
    }
  }

  async findAll(filters?: {
    service?: string;
    phaseDeProjet?: string;
    category?: string;
  }): Promise<Project[]> {
    const qb = this.projectsRepository
      .createQueryBuilder('project')
      .orderBy('project.displayOrder', 'ASC')
      .addOrderBy('project.createdAt', 'DESC');

    if (filters?.service) {
      qb.andWhere('project.service = :service', { service: filters.service });
    }
    if (filters?.phaseDeProjet) {
      qb.andWhere('project.phaseDeProjet = :phaseDeProjet', {
        phaseDeProjet: filters.phaseDeProjet,
      });
    }
    if (filters?.category) {
      qb.andWhere('LOWER(project.category) = LOWER(:category)', {
        category: filters.category,
      });
    }

    return qb.getMany();
  }

  async findByIdOrSlug(idOrSlug: string): Promise<Project> {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        idOrSlug,
      );

    let project: Project | null = null;
    if (isUuid) {
      project = await this.projectsRepository.findOne({
        where: { id: idOrSlug },
      });
    }
    if (!project) {
      project = await this.projectsRepository.findOne({
        where: { slug: idOrSlug },
      });
    }

    if (!project) {
      throw new NotFoundException(`Projet "${idOrSlug}" introuvable`);
    }
    return project;
  }

  async create(dto: CreateProjectDto): Promise<Project> {
    const slug = await this.generateUniqueSlug(dto.slug || dto.titre);
    const project = this.projectsRepository.create({
      titre: dto.titre,
      slug,
      description: dto.description,
      summary: dto.summary || dto.description.slice(0, 160),
      dateDeConstruction: dto.dateDeConstruction || null,
      phaseDeProjet: dto.phaseDeProjet,
      service: dto.service,
      metrage: dto.metrage || null,
      category: dto.category,
      location: dto.location || null,
      span: dto.span || 'normal',
      coverImage: dto.coverImage,
      supplImages: dto.supplImages || [],
      videos: dto.videos || [],
      evolutionSection: dto.evolutionSection
        ? {
            enabled: Boolean(dto.evolutionSection.enabled),
            includeInProgress: Boolean(dto.evolutionSection.includeInProgress),
            beforeImages: dto.evolutionSection.beforeImages || [],
            inProgressImages: dto.evolutionSection.inProgressImages || [],
            afterImages: dto.evolutionSection.afterImages || [],
            description: dto.evolutionSection.description || '',
          }
        : null,
      highlights: dto.highlights || [],
      comingSoon: dto.comingSoon ?? false,
      displayOrder: dto.displayOrder ?? 0,
    });

    return this.projectsRepository.save(project);
  }

  async update(id: string, dto: UpdateProjectDto): Promise<Project> {
    const project = await this.findByIdOrSlug(id);
    const previousSlug = project.slug;

    if (dto.slug || (dto.titre && dto.titre !== project.titre)) {
      project.slug = await this.generateUniqueSlug(
        dto.slug || dto.titre || project.titre,
        project.id,
      );
    }

    if (dto.titre !== undefined) project.titre = dto.titre;
    if (dto.description !== undefined) project.description = dto.description;
    if (dto.summary !== undefined) project.summary = dto.summary;
    if (dto.dateDeConstruction !== undefined)
      project.dateDeConstruction = dto.dateDeConstruction;
    if (dto.phaseDeProjet !== undefined)
      project.phaseDeProjet = dto.phaseDeProjet;
    if (dto.service !== undefined) project.service = dto.service;
    if (dto.metrage !== undefined) project.metrage = dto.metrage;
    if (dto.category !== undefined) project.category = dto.category;
    if (dto.location !== undefined) project.location = dto.location;
    if (dto.span !== undefined) project.span = dto.span;
    if (dto.coverImage !== undefined) project.coverImage = dto.coverImage;
    if (dto.supplImages !== undefined) project.supplImages = dto.supplImages;
    if (dto.videos !== undefined) project.videos = dto.videos;
    if (dto.evolutionSection !== undefined) {
      project.evolutionSection = dto.evolutionSection
        ? {
            enabled: Boolean(dto.evolutionSection.enabled),
            includeInProgress: Boolean(dto.evolutionSection.includeInProgress),
            beforeImages: dto.evolutionSection.beforeImages || [],
            inProgressImages: dto.evolutionSection.inProgressImages || [],
            afterImages: dto.evolutionSection.afterImages || [],
            description: dto.evolutionSection.description || '',
          }
        : null;
    }
    if (dto.highlights !== undefined) project.highlights = dto.highlights;
    if (dto.comingSoon !== undefined) project.comingSoon = dto.comingSoon;
    if (dto.displayOrder !== undefined) project.displayOrder = dto.displayOrder;

    const saved = await this.projectsRepository.save(project);
    if (saved.slug !== previousSlug) await this.settings.replaceHeroSlug(previousSlug, saved.slug);
    return saved;
  }

  /** Saves the gallery order: ids in display order. */
  async reorder(ids: string[]): Promise<{ updated: number }> {
    await this.projectsRepository.manager.transaction(async (em) => {
      for (const [index, id] of ids.entries()) {
        await em.update(Project, { id }, { displayOrder: index });
      }
    });
    return { updated: ids.length };
  }

  async remove(id: string): Promise<{ deleted: boolean; id: string }> {
    const project = await this.findByIdOrSlug(id);
    await this.projectsRepository.manager.query(
      'DELETE FROM project_view_days WHERE "projectId" = $1',
      [project.id],
    );
    await this.projectsRepository.remove(project);
    await this.settings.replaceHeroSlug(project.slug, null);
    return { deleted: true, id: project.id };
  }
}
