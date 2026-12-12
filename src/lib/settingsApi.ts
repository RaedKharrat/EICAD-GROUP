import { cache } from "react";
import { BACKEND_API_URL } from "./projectsApi";

/* Contact details, studios and homepage figures, edited in the back office.
   The site always renders: if the API is unreachable, these defaults are used. */

export interface SitePhone {
  label: string;
  number: string;
  whatsapp: boolean;
}

export interface SiteSettings {
  company: { name: string; tagline: string; description: string };
  contact: { email: string; phones: SitePhone[]; hours: string; responseTime: string };
  studios: Array<{ city: string; country: string; note: string }>;
  social: { instagram: string; linkedin: string; facebook: string };
  stats: { foundedYear: number; projectsOverride: number | null; countriesOverride: number | null };
  home: { showIntro: boolean; heroProjectSlugs: string[] };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  company: {
    name: "EICAD Group",
    tagline: "From concept to key",
    description:
      "EICAD Group designs, builds and renovates homes, clinics, hotels and shops. Studios in Tunis and Montréal, working with clients worldwide.",
  },
  contact: {
    email: "Contact.eicadgroup@gmail.com",
    phones: [
      { label: "Tunis", number: "21655566536", whatsapp: true },
      { label: "Canada", number: "15147121919", whatsapp: true },
    ],
    hours: "Monday to Friday, 9:00 to 18:00",
    responseTime: "We reply within one working day.",
  },
  studios: [
    { city: "Tunis", country: "Tunisia", note: "Design studio and site teams for projects in Tunisia and North Africa." },
    { city: "Montréal", country: "Canada", note: "Client meetings and design coordination for North America." },
  ],
  social: { instagram: "https://www.instagram.com/eicad_group/", linkedin: "", facebook: "" },
  stats: { foundedYear: 2012, projectsOverride: null, countriesOverride: null },
  home: { showIntro: true, heroProjectSlugs: ["villa-la-marsa"] },
};

/** One request per page render, however many components ask. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/settings`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return DEFAULT_SETTINGS;
    const data = (await res.json()) as Partial<SiteSettings>;
    return {
      company: { ...DEFAULT_SETTINGS.company, ...data.company },
      contact: { ...DEFAULT_SETTINGS.contact, ...data.contact },
      studios: data.studios?.length ? data.studios : DEFAULT_SETTINGS.studios,
      social: { ...DEFAULT_SETTINGS.social, ...data.social },
      stats: { ...DEFAULT_SETTINGS.stats, ...data.stats },
      home: { ...DEFAULT_SETTINGS.home, ...data.home },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
});

/** "+216 55 566 536" style display for stored digits. */
export function formatPhone(digits: string): string {
  if (digits.startsWith("216") && digits.length === 11)
    return `+216 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  if (digits.startsWith("1") && digits.length === 11)
    return `+1 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  return `+${digits}`;
}

export const whatsappNumbers = (s: SiteSettings) => s.contact.phones.filter((p) => p.whatsapp && p.number);
