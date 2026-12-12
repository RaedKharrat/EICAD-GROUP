import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteSettings } from './settings.entity';
import { DEFAULT_SETTINGS, SiteSettingsData } from './settings.defaults';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService implements OnModuleInit {
  constructor(
    @InjectRepository(SiteSettings)
    private readonly repo: Repository<SiteSettings>,
  ) {}

  async onModuleInit() {
    const existing = await this.repo.findOne({ where: { id: 1 } });
    if (!existing) {
      await this.repo.save(this.repo.create({ id: 1, data: DEFAULT_SETTINGS, updatedBy: null }));
    }
  }

  /** Stored settings merged over the defaults, so new keys always exist. */
  async get(): Promise<SiteSettingsData & { updatedAt: string | null }> {
    const row = await this.repo.findOne({ where: { id: 1 } });
    const data = row?.data ?? DEFAULT_SETTINGS;
    return {
      company: { ...DEFAULT_SETTINGS.company, ...data.company },
      contact: { ...DEFAULT_SETTINGS.contact, ...data.contact },
      studios: data.studios ?? DEFAULT_SETTINGS.studios,
      social: { ...DEFAULT_SETTINGS.social, ...data.social },
      stats: { ...DEFAULT_SETTINGS.stats, ...data.stats },
      home: {
        showIntro: data.home?.showIntro ?? DEFAULT_SETTINGS.home.showIntro,
        heroProjectSlugs: this.heroSlugs(data.home),
      },
      updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
    };
  }

  /** Settings saved before the hero could rotate hold a single heroProjectSlug. */
  private heroSlugs(home?: Partial<SiteSettingsData['home']> & { heroProjectSlug?: string }): string[] {
    if (home?.heroProjectSlugs?.length) return home.heroProjectSlugs;
    return home?.heroProjectSlug ? [home.heroProjectSlug] : DEFAULT_SETTINGS.home.heroProjectSlugs;
  }

  /** Follows a project whose address changed, or drops one that was deleted (next = null). */
  async replaceHeroSlug(previous: string, next: string | null) {
    const row = await this.repo.findOne({ where: { id: 1 } });
    if (!row) return;
    const slugs = this.heroSlugs(row.data.home);
    if (!slugs.includes(previous)) return;
    const heroProjectSlugs = slugs.flatMap((s) => (s === previous ? (next ? [next] : []) : [s]));
    row.data = { ...row.data, home: { ...row.data.home, heroProjectSlugs } };
    await this.repo.save(row);
  }

  async update(dto: UpdateSettingsDto, by: string) {
    const clean: SiteSettingsData = {
      company: { ...dto.company, name: dto.company.name.trim() },
      contact: {
        ...dto.contact,
        email: dto.contact.email.trim(),
        phones: dto.contact.phones.map((p) => ({ ...p, label: p.label.trim() })),
      },
      studios: dto.studios.filter((s) => s.city.trim()),
      social: dto.social,
      stats: {
        foundedYear: dto.stats.foundedYear,
        projectsOverride: dto.stats.projectsOverride ?? null,
        countriesOverride: dto.stats.countriesOverride ?? null,
      },
      home: dto.home,
    };
    await this.repo.save({ id: 1, data: clean, updatedBy: by });
    return this.get();
  }
}
