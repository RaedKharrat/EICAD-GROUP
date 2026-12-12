export type ProjectPhaseStatus = "en_etude" | "encours" | "terminer";
export type ProjectServiceType =
  | "architecture"
  | "interior"
  | "construction"
  | "renovation";

export interface EvolutionPhaseSection {
  enabled: boolean;
  includeInProgress?: boolean;
  beforeImages: string[];
  inProgressImages: string[];
  afterImages: string[];
  description?: string;
}

export type Project = {
  id: string;
  slug: string;
  title: string;
  titre: string;
  category: string;
  service: ProjectServiceType;
  phaseDeProjet: ProjectPhaseStatus;
  metrage: string | null;
  dateDeConstruction: string | null;
  location: string;
  year: string;
  span: "normal" | "wide";
  coverImage: string;
  gallery: string[];
  supplImages: string[];
  videos: string[];
  evolutionSection: EvolutionPhaseSection | null;
  summary: string;
  description: string;
  details: Array<{ label: string; value: string }>;
  highlights: string[];
  comingSoon?: boolean;
};

export const PHASE_LABELS: Record<ProjectPhaseStatus, string> = {
  en_etude: "In design",
  encours: "Under construction",
  terminer: "Completed",
};

export const SERVICE_LABELS: Record<ProjectServiceType, string> = {
  architecture: "Architecture",
  interior: "Interior Design",
  construction: "Construction",
  renovation: "Renovation",
};

export const projects: Project[] = [
  {
    id: "01",
    slug: "orl-office",
    title: "ORL Office",
    titre: "ORL Office",
    category: "Medical Office",
    service: "construction",
    phaseDeProjet: "terminer",
    metrage: "45 m²",
    dateDeConstruction: "2026",
    location: "Soukra, Tunisia",
    year: "2026",
    span: "normal",
    coverImage: "/ProjectsAssets/p1/cover.jpg",
    gallery: [
      "/ProjectsAssets/p1/detail-1.jpg",
      "/ProjectsAssets/p1/detail-2.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p1/detail-1.jpg",
      "/ProjectsAssets/p1/detail-2.jpg",
    ],
    videos: [],
    evolutionSection: {
      enabled: true,
      includeInProgress: true,
      beforeImages: ["/ProjectsAssets/p1/detail-1.jpg"],
      inProgressImages: ["/ProjectsAssets/p1/detail-2.jpg"],
      afterImages: ["/ProjectsAssets/p1/cover.jpg"],
      description:
        "Transformation complète du cabinet médical : restructuration des espaces d’attente, réseaux techniques en cours de chantier, et finitions cliniques chaleureuses.",
    },
    summary:
      "A modern medical office renovation focused on functional workflow and patient comfort.",
    description:
      "The ORL Office project is a meticulous renovation aimed at optimizing the medical workspace. The design balances a clinical necessity with a welcoming atmosphere, featuring clean lines, sterile yet warm materials, and a layout that enhances both patient experience and professional efficiency.",
    details: [
      { label: "Service", value: "Construction" },
      { label: "Category", value: "Medical Office" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "45 m²" },
      { label: "Date de construction", value: "2026" },
    ],
    highlights: [
      "Optimized patient flow and waiting areas",
      "Ergonomic medical workspace design",
      "Warm, modern aesthetic",
    ],
  },
  {
    id: "02",
    slug: "villa-la-marsa",
    title: "Villa La Marsa",
    titre: "Villa La Marsa",
    category: "Residential",
    service: "architecture",
    phaseDeProjet: "terminer",
    metrage: "210 m²",
    dateDeConstruction: "2023",
    location: "La Marsa, Tunisia",
    year: "2023",
    span: "wide",
    coverImage: "/ProjectsAssets/p2/cover.jpg",
    gallery: [
      "/ProjectsAssets/p2/detail-1.jpg",
      "/ProjectsAssets/p2/detail-2.jpg",
      "/ProjectsAssets/p2/detail-3.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p2/detail-1.jpg",
      "/ProjectsAssets/p2/detail-2.jpg",
      "/ProjectsAssets/p2/detail-3.jpg",
    ],
    videos: [],
    evolutionSection: null,
    summary:
      "A contemporary residential architecture project featuring elegant lines and optimal space utilization.",
    description:
      "Located in the beautiful coastal town of La Marsa, this residential villa is a testament to contemporary architecture. The design integrates spacious living areas with elegant facades, maximizing natural light and offering a seamless transition between indoor and outdoor environments.",
    details: [
      { label: "Service", value: "Architecture" },
      { label: "Category", value: "Residential" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "210 m²" },
      { label: "Date de construction", value: "2023" },
    ],
    highlights: [
      "Contemporary architectural lines",
      "Expansive windows for natural lighting",
      "Seamless indoor-outdoor integration",
    ],
  },
  {
    id: "03",
    slug: "villa-lamaro",
    title: "Villa Lamaro",
    titre: "Villa Lamaro",
    category: "Residential",
    service: "interior",
    phaseDeProjet: "terminer",
    metrage: "250 m²",
    dateDeConstruction: "2023",
    location: "Saint-Tropez, France",
    year: "2023",
    span: "normal",
    coverImage: "/ProjectsAssets/p3-lamaro/cover.jpg",
    gallery: [
      "/ProjectsAssets/p3-lamaro/detail-1.jpg",
      "/ProjectsAssets/p3-lamaro/detail-2.jpg",
      "/ProjectsAssets/p3-lamaro/detail-3.jpg",
      "/ProjectsAssets/p3-lamaro/detail-4.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p3-lamaro/detail-1.jpg",
      "/ProjectsAssets/p3-lamaro/detail-2.jpg",
      "/ProjectsAssets/p3-lamaro/detail-3.jpg",
      "/ProjectsAssets/p3-lamaro/detail-4.jpg",
    ],
    videos: [],
    evolutionSection: null,
    summary:
      "A luxurious interior design and renovation blending Mediterranean charm with modern sophistication.",
    description:
      "Villa Lamaro represents a comprehensive interior design and renovation of a prestigious property in Saint-Tropez. The project breathes new life into the residence, harmonizing the classic French Riviera aesthetic with highly refined, modern interior elements and bespoke finishes.",
    details: [
      { label: "Service", value: "Interior Design" },
      { label: "Category", value: "Residential" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "250 m²" },
      { label: "Date de construction", value: "2023" },
    ],
    highlights: [
      "Luxurious bespoke finishes",
      "Modernization of classic Mediterranean architecture",
      "Refined, sophisticated color palette",
    ],
  },
  {
    id: "05",
    slug: "dubai-penthouse",
    title: "Penthouse Dubai",
    titre: "Penthouse Dubai",
    category: "Residential",
    service: "interior",
    phaseDeProjet: "terminer",
    metrage: "120 m²",
    dateDeConstruction: "2024",
    location: "Dubai, UAE",
    year: "2024",
    span: "wide",
    coverImage: "/ProjectsAssets/p5-penthous/cover.jpg",
    gallery: [
      "/ProjectsAssets/p5-penthous/detail-1.jpg",
      "/ProjectsAssets/p5-penthous/detail-2.jpg",
      "/ProjectsAssets/p5-penthous/detail-3.jpg",
      "/ProjectsAssets/p5-penthous/detail-5.jpg",
      "/ProjectsAssets/p5-penthous/detail-6.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p5-penthous/detail-1.jpg",
      "/ProjectsAssets/p5-penthous/detail-2.jpg",
      "/ProjectsAssets/p5-penthous/detail-3.jpg",
      "/ProjectsAssets/p5-penthous/detail-5.jpg",
      "/ProjectsAssets/p5-penthous/detail-6.jpg",
    ],
    videos: [],
    evolutionSection: null,
    summary:
      "An exclusive penthouse renovation featuring high-end materials and panoramic views.",
    description:
      "This Dubai penthouse renovation transforms an urban apartment into a sky-high luxury retreat. The interior design utilizes premium materials, sophisticated lighting, and custom joinery to complement the sweeping views of the city skyline, delivering an unmatched residential experience.",
    details: [
      { label: "Service", value: "Interior Design" },
      { label: "Category", value: "Residential" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "120 m²" },
      { label: "Date de construction", value: "2024" },
    ],
    highlights: [
      "Premium material selection",
      "Custom architectural joinery",
      "Enhanced spatial flow and lighting",
    ],
  },
  {
    id: "08",
    slug: "duplex-lac",
    title: "Duplex Lac",
    titre: "Duplex Lac",
    category: "Residential",
    service: "construction",
    phaseDeProjet: "terminer",
    metrage: "150 m²",
    dateDeConstruction: "2021",
    location: "Les Berges du Lac, Tunisia",
    year: "2021",
    span: "wide",
    coverImage: "/ProjectsAssets/p9-duplexlac/cover.jpg",
    gallery: [
      "/ProjectsAssets/p9-duplexlac/detail-1.jpg",
      "/ProjectsAssets/p9-duplexlac/detail-2.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p9-duplexlac/detail-1.jpg",
      "/ProjectsAssets/p9-duplexlac/detail-2.jpg",
    ],
    videos: [],
    evolutionSection: {
      enabled: true,
      includeInProgress: true,
      beforeImages: ["/ProjectsAssets/p9-duplexlac/detail-1.jpg"],
      inProgressImages: ["/ProjectsAssets/p9-duplexlac/detail-2.jpg"],
      afterImages: ["/ProjectsAssets/p9-duplexlac/cover.jpg"],
      description:
        "Suivi complet du chantier de construction et d’aménagement intérieur du duplex aux Berges du Lac.",
    },
    summary:
      "A complete construction and interior design project for a premium duplex residence.",
    description:
      "This project in Les Berges du Lac encompasses both construction and comprehensive interior design. The duplex features generous proportions, high-quality finishes, and a cohesive design language that ensures both luxury and comfort for modern family living.",
    details: [
      { label: "Service", value: "Construction" },
      { label: "Category", value: "Residential" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "150 m²" },
      { label: "Date de construction", value: "2021" },
    ],
    highlights: [
      "Turnkey construction and design",
      "Spacious, open-plan layouts",
      "High-end residential detailing",
    ],
  },
  {
    id: "09",
    slug: "motel-ndjamena",
    title: "Motel N'Djamena",
    titre: "Motel N'Djamena",
    category: "Hospitality",
    service: "architecture",
    phaseDeProjet: "terminer",
    metrage: "1200 m²",
    dateDeConstruction: "2020",
    location: "N'Djamena, Chad",
    year: "2020",
    span: "normal",
    coverImage: "/ProjectsAssets/p10-motel/cover.jpg",
    gallery: [
      "/ProjectsAssets/p10-motel/detail-2.jpg",
      "/ProjectsAssets/p10-motel/detail-3.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p10-motel/detail-2.jpg",
      "/ProjectsAssets/p10-motel/detail-3.jpg",
    ],
    videos: [],
    evolutionSection: null,
    summary:
      "A large-scale hospitality project combining architecture, construction, and interior design.",
    description:
      "The Motel N'Djamena project is a significant hospitality development involving full-scale architecture, interior design, and construction. Designed to accommodate travelers with comfort and style, the facility features robust materials suited to the local climate and an inviting interior aesthetic.",
    details: [
      { label: "Service", value: "Architecture" },
      { label: "Category", value: "Hospitality" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "1200 m²" },
      { label: "Date de construction", value: "2020" },
    ],
    highlights: [
      "Comprehensive hospitality design",
      "Climate-responsive architecture",
      "Durable and stylish interiors",
    ],
  },
  {
    id: "10",
    slug: "hammamet-residential",
    title: "Hammamet Project",
    titre: "Hammamet Project",
    category: "Residential",
    service: "interior",
    phaseDeProjet: "terminer",
    metrage: "100 m²",
    dateDeConstruction: "2021",
    location: "Hammamet, Tunisia",
    year: "2021",
    span: "normal",
    coverImage: "/ProjectsAssets/p11-maison%20de%20vaccancehamamet/cover.jpg",
    gallery: [
      "/ProjectsAssets/p11-maison%20de%20vaccancehamamet/detail-2.jpg",
      "/ProjectsAssets/p11-maison%20de%20vaccancehamamet/detail-3.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p11-maison%20de%20vaccancehamamet/detail-2.jpg",
      "/ProjectsAssets/p11-maison%20de%20vaccancehamamet/detail-3.jpg",
    ],
    videos: [],
    evolutionSection: null,
    summary:
      "An elegant interior renovation transforming a residential space into a modern sanctuary.",
    description:
      "This residential interior design and renovation project in Hammamet rejuvenates an existing home. The updated design focuses on creating a harmonious living environment with careful attention to material selection, lighting, and spatial arrangement.",
    details: [
      { label: "Service", value: "Interior Design" },
      { label: "Category", value: "Residential" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "100 m²" },
      { label: "Date de construction", value: "2021" },
    ],
    highlights: [
      "Modern interior transformation",
      "Harmonious material and color palette",
      "Tailored residential upgrades",
    ],
  },
  {
    id: "11",
    slug: "polyclinic-misrata",
    title: "Polyclinic Misrata",
    titre: "Polyclinic Misrata",
    category: "Healthcare",
    service: "construction",
    phaseDeProjet: "terminer",
    metrage: "2400 m²",
    dateDeConstruction: "2018",
    location: "Misrata, Libya",
    year: "2018",
    span: "wide",
    coverImage: "/ProjectsAssets/p12-libya%20clinic/cover.jpg",
    gallery: [
      "/ProjectsAssets/p12-libya%20clinic/detail-2.jpg",
      "/ProjectsAssets/p12-libya%20clinic/detail-3.jpg",
    ],
    supplImages: [
      "/ProjectsAssets/p12-libya%20clinic/detail-2.jpg",
      "/ProjectsAssets/p12-libya%20clinic/detail-3.jpg",
    ],
    videos: [],
    evolutionSection: null,
    summary:
      "A comprehensive medical facility project integrating architecture, construction, and interior design.",
    description:
      "The Polyclinic Misrata is a major healthcare project that required a synchronized approach to construction, architecture, and interior design. The facility is engineered to meet strict medical standards while providing a reassuring, clean, and highly functional environment for both patients and medical staff.",
    details: [
      { label: "Service", value: "Construction" },
      { label: "Category", value: "Healthcare" },
      { label: "Phase", value: "Terminé" },
      { label: "Métrage", value: "2400 m²" },
      { label: "Date de construction", value: "2018" },
    ],
    highlights: [
      "Specialized healthcare architecture",
      "Integrated technical and medical systems",
      "Functional and reassuring interior design",
    ],
  },
];
