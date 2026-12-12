import {
  EvolutionPhaseSection,
  PHASE_LABELS,
  Project,
  ProjectPhaseStatus,
  projects as fallbackProjects,
  ProjectServiceType,
  SERVICE_LABELS,
} from "@/app/projects/project-data";

export const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/**
 * Next can resize local files and the remote hosts in next.config.ts.
 * Uploads served from the backend (often a private/local host) are
 * passed through as-is.
 */
export function canOptimizeImage(src: string): boolean {
  if (src.startsWith("/")) return true;
  return /^https:\/\/(images\.unsplash\.com|res\.cloudinary\.com)\//.test(src);
}

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return "/ProjectsAssets/p1/cover.jpg";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) return `${BACKEND_API_URL}${url}`;
  return url;
}

interface RawBackendProject {
  id: string;
  slug: string;
  titre: string;
  description: string;
  summary?: string | null;
  dateDeConstruction?: string | null;
  phaseDeProjet?: ProjectPhaseStatus;
  service?: ProjectServiceType;
  metrage?: string | null;
  category?: string;
  location?: string | null;
  span?: "normal" | "wide";
  coverImage: string;
  supplImages?: string[];
  videos?: string[];
  evolutionSection?: EvolutionPhaseSection | null;
  highlights?: string[];
  comingSoon?: boolean;
}

export function normalizeBackendProject(raw: RawBackendProject): Project {
  const service: ProjectServiceType = raw.service || "architecture";
  const phaseDeProjet: ProjectPhaseStatus = raw.phaseDeProjet || "terminer";
  const supplImages = Array.isArray(raw.supplImages)
    ? raw.supplImages.map(resolveMediaUrl)
    : [];
  const videos = Array.isArray(raw.videos)
    ? raw.videos.map((v) =>
        v.startsWith("/uploads/") ? `${BACKEND_API_URL}${v}` : v
      )
    : [];

  const details: Array<{ label: string; value: string }> = [
    { label: "Service", value: SERVICE_LABELS[service] || service },
    { label: "Catégorie", value: raw.category || "Residential" },
    { label: "Phase / Statut", value: PHASE_LABELS[phaseDeProjet] || phaseDeProjet },
  ];

  if (raw.metrage) {
    details.push({ label: "Métrage", value: raw.metrage });
  }
  if (raw.dateDeConstruction) {
    details.push({
      label: "Date de construction",
      value: raw.dateDeConstruction,
    });
  }
  if (raw.location) {
    details.push({ label: "Localisation", value: raw.location });
  }

  const evolutionSection: EvolutionPhaseSection | null =
    raw.evolutionSection && raw.evolutionSection.enabled
      ? {
          enabled: true,
          includeInProgress:
            Boolean(raw.evolutionSection.includeInProgress) ||
            (raw.evolutionSection.inProgressImages?.length ?? 0) > 0,
          beforeImages: (raw.evolutionSection.beforeImages || []).map(
            resolveMediaUrl
          ),
          inProgressImages: (raw.evolutionSection.inProgressImages || []).map(
            resolveMediaUrl
          ),
          afterImages: (raw.evolutionSection.afterImages || []).map(
            resolveMediaUrl
          ),
          description: raw.evolutionSection.description || "",
        }
      : null;

  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.titre,
    titre: raw.titre,
    category: raw.category || "Architecture",
    service,
    phaseDeProjet,
    metrage: raw.metrage || null,
    dateDeConstruction: raw.dateDeConstruction || null,
    location: raw.location || "Tunisia",
    year: raw.dateDeConstruction || "",
    span: raw.span || "normal",
    coverImage: resolveMediaUrl(raw.coverImage),
    gallery: supplImages,
    supplImages,
    videos,
    evolutionSection,
    summary: raw.summary || raw.description.slice(0, 160),
    description: raw.description,
    details,
    highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
    comingSoon: Boolean(raw.comingSoon),
  };
}

export async function getDynamicProjects(): Promise<Project[]> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/projects`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return fallbackProjects;
    }
    const data: RawBackendProject[] = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return fallbackProjects;
    }
    return data.map(normalizeBackendProject);
  } catch {
    return fallbackProjects;
  }
}

export async function getDynamicProjectBySlug(
  slug: string
): Promise<Project | null> {
  try {
    const res = await fetch(
      `${BACKEND_API_URL}/api/projects/${encodeURIComponent(slug)}`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) }
    );
    if (res.ok) {
      const data: RawBackendProject = await res.json();
      return normalizeBackendProject(data);
    }
  } catch {
    // Fallback to static seed if backend isn't reachable
  }

  return fallbackProjects.find((p) => p.slug === slug) || null;
}
