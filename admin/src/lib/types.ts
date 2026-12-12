export type ProjectPhaseStatus = 'en_etude' | 'encours' | 'terminer';
export type ProjectServiceType = 'architecture' | 'interior' | 'construction' | 'renovation';

export interface EvolutionPhaseSection {
  enabled: boolean;
  includeInProgress?: boolean;
  beforeImages: string[];
  inProgressImages: string[];
  afterImages: string[];
  description?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  titre: string;
  description: string;
  summary: string | null;
  dateDeConstruction: string | null;
  phaseDeProjet: ProjectPhaseStatus;
  service: ProjectServiceType;
  metrage: string | null;
  category: string;
  location: string | null;
  span: 'normal' | 'wide';
  coverImage: string;
  supplImages: string[];
  videos: string[];
  evolutionSection: EvolutionPhaseSection | null;
  highlights: string[];
  comingSoon: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export type InquiryStatus = 'new' | 'in_progress' | 'replied' | 'archived';

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  location: string | null;
  message: string;
  projectSlug: string | null;
  status: InquiryStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type InquiryCounts = Record<InquiryStatus | 'all', number>;

export interface SitePhone {
  label: string;
  number: string;
  whatsapp: boolean;
}

export interface SiteStudio {
  city: string;
  country: string;
  note: string;
}

export interface SiteSettings {
  company: { name: string; tagline: string; description: string };
  contact: { email: string; phones: SitePhone[]; hours: string; responseTime: string };
  studios: SiteStudio[];
  social: { instagram: string; linkedin: string; facebook: string };
  stats: { foundedYear: number; projectsOverride: number | null; countriesOverride: number | null };
  home: { showIntro: boolean; heroProjectSlugs: string[] };
  updatedAt?: string | null;
}

export interface Series {
  key: string;
  count: number;
}

export interface StatsOverview {
  generatedAt: string;
  projects: {
    total: number;
    published: number;
    comingSoon: number;
    byService: Series[];
    byPhase: Series[];
    byYear: Series[];
  };
  inquiries: {
    total: number;
    new: number;
    replied: number;
    last30: number;
    prev30: number;
    byWeek: Series[];
    byService: Series[];
    recent: Array<Pick<Inquiry, 'id' | 'name' | 'email' | 'service' | 'status' | 'projectSlug' | 'createdAt'>>;
  };
  views: {
    total: number;
    last30: number;
    prev30: number;
    byDay: Series[];
    topProjects: Array<{ id: string; slug: string; titre: string; coverImage: string; service: string; views: number }>;
  };
  recentProjects: Array<Pick<ProjectItem, 'id' | 'slug' | 'titre' | 'coverImage' | 'phaseDeProjet' | 'updatedAt'>>;
}
