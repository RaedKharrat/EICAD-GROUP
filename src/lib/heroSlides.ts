import path from "path";
import sharp from "sharp";
import type { Project } from "@/app/projects/project-data";
import { canOptimizeImage } from "./projectsApi";

export interface HeroSlide {
  slug: string;
  title: string;
  meta: string;
  src: string;
  unoptimized: boolean;
}

const MAX_SLIDES = 5;
// The photo fills about 60% of a desktop screen, full height: smaller files look blurry
const MIN_WIDTH = 900;

const widths = new Map<string, number>();

/** Pixel width of a photo in /public; Infinity (trusted) when it lives elsewhere. */
async function photoWidth(src: string): Promise<number> {
  if (!src.startsWith("/")) return Infinity;
  const known = widths.get(src);
  if (known !== undefined) return known;
  try {
    const file = path.join(/* turbopackIgnore: true */ process.cwd(), "public", decodeURIComponent(src));
    const width = (await sharp(file).metadata()).width ?? Infinity;
    widths.set(src, width);
    return width;
  } catch {
    return Infinity;
  }
}

/**
 * Projects for the rotating hero: the one picked in the back office first, then
 * the others in their saved order, leaving out photos too small to fill it.
 */
export async function getHeroSlides(live: Project[], firstSlug: string): Promise<HeroSlide[]> {
  const first = live.find((p) => p.slug === firstSlug) ?? live[0];
  if (!first) return [];
  const others = live.filter((p) => p.slug !== first.slug);
  const sizes = await Promise.all(others.map((p) => photoWidth(p.coverImage)));
  return [first, ...others.filter((_, i) => sizes[i] >= MIN_WIDTH)].slice(0, MAX_SLIDES).map((p) => ({
    slug: p.slug,
    title: p.title,
    meta: [p.location, p.year].filter(Boolean).join(", "),
    src: p.coverImage,
    unoptimized: !canOptimizeImage(p.coverImage),
  }));
}
