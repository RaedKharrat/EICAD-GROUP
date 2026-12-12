export interface SitePhone {
  label: string;
  /** Digits only, with country code: used for tel: and wa.me links */
  number: string;
  whatsapp: boolean;
}

export interface SiteStudio {
  city: string;
  country: string;
  note: string;
}

export interface SiteSettingsData {
  company: {
    name: string;
    tagline: string;
    description: string;
  };
  contact: {
    email: string;
    phones: SitePhone[];
    hours: string;
    responseTime: string;
  };
  studios: SiteStudio[];
  social: {
    instagram: string;
    linkedin: string;
    facebook: string;
  };
  stats: {
    foundedYear: number;
    /** Leave null to count from published projects */
    projectsOverride: number | null;
    countriesOverride: number | null;
  };
  home: {
    showIntro: boolean;
    /** Projects shown in turn at the top of the homepage, in this order */
    heroProjectSlugs: string[];
  };
}

export const DEFAULT_SETTINGS: SiteSettingsData = {
  company: {
    name: 'EICAD Group',
    tagline: 'From concept to key',
    description:
      'EICAD Group designs, builds and renovates homes, clinics, hotels and shops. Studios in Tunis and Montréal, working with clients worldwide.',
  },
  contact: {
    email: 'Contact.eicadgroup@gmail.com',
    phones: [
      { label: 'Tunis', number: '21655566536', whatsapp: true },
      { label: 'Canada', number: '15147121919', whatsapp: true },
    ],
    hours: 'Monday to Friday, 9:00 to 18:00',
    responseTime: 'We reply within one working day.',
  },
  studios: [
    { city: 'Tunis', country: 'Tunisia', note: 'Head office and design studio' },
    { city: 'Montréal', country: 'Canada', note: 'North American projects' },
  ],
  social: {
    instagram: 'https://www.instagram.com/eicad_group/',
    linkedin: '',
    facebook: '',
  },
  stats: {
    foundedYear: 2012,
    projectsOverride: null,
    countriesOverride: null,
  },
  home: {
    showIntro: true,
    heroProjectSlugs: ['villa-la-marsa'],
  },
};
