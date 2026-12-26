// Curated list of major French cities used for dedicated ranking landing pages
// and internal-linking (SEO). Department codes follow the official INSEE codes.
export interface CityInfo {
  slug: string;
  label: string;
  departmentCode: string;
  departmentLabel: string;
  region: string;
}

export const CITIES: CityInfo[] = [
  { slug: "paris", label: "Paris", departmentCode: "75", departmentLabel: "Paris", region: "Île-de-France" },
  { slug: "marseille", label: "Marseille", departmentCode: "13", departmentLabel: "Bouches-du-Rhône", region: "Provence-Alpes-Côte d'Azur" },
  { slug: "lyon", label: "Lyon", departmentCode: "69", departmentLabel: "Rhône", region: "Auvergne-Rhône-Alpes" },
  { slug: "toulouse", label: "Toulouse", departmentCode: "31", departmentLabel: "Haute-Garonne", region: "Occitanie" },
  { slug: "nice", label: "Nice", departmentCode: "06", departmentLabel: "Alpes-Maritimes", region: "Provence-Alpes-Côte d'Azur" },
  { slug: "nantes", label: "Nantes", departmentCode: "44", departmentLabel: "Loire-Atlantique", region: "Pays de la Loire" },
  { slug: "strasbourg", label: "Strasbourg", departmentCode: "67", departmentLabel: "Bas-Rhin", region: "Grand Est" },
  { slug: "montpellier", label: "Montpellier", departmentCode: "34", departmentLabel: "Hérault", region: "Occitanie" },
  { slug: "bordeaux", label: "Bordeaux", departmentCode: "33", departmentLabel: "Gironde", region: "Nouvelle-Aquitaine" },
  { slug: "lille", label: "Lille", departmentCode: "59", departmentLabel: "Nord", region: "Hauts-de-France" },
  { slug: "rennes", label: "Rennes", departmentCode: "35", departmentLabel: "Ille-et-Vilaine", region: "Bretagne" },
  { slug: "reims", label: "Reims", departmentCode: "51", departmentLabel: "Marne", region: "Grand Est" },
];

export function getCityBySlug(slug: string): CityInfo | undefined {
  return CITIES.find((c) => c.slug === slug.toLowerCase());
}
