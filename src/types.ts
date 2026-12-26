export interface College {
  nom_de_l_etablissement: string;
  uai: string;
  commune: string;
  departement: string;
  secteur: string; // "PR" or "PU"
  taux_de_reussite_g: number | null;
  note_a_l_ecrit_g: number | null;
  va_du_taux_de_reussite_g: number | null;
  va_de_la_note_g: number | null;
  session: string;
  geolocalisation?: {
    lat: number;
    lon: number;
  };
  ips?: number | null;
}

export interface Lycee {
  nom_de_l_etablissement: string;
  uai: string;
  commune: string;
  departement: string;
  secteur: string;
  taux_de_reussite_g: number | null;
  note_a_l_ecrit_g: number | null;
  va_du_taux_de_reussite_g: number | null;
  va_de_la_note_g: number | null;
  session: string;
  geolocalisation?: {
    lat: number;
    lon: number;
  };
}

export interface SearchFilters {
  query: string;
  departement: string;
  secteur: string;
  radius?: number;
  latitude?: number;
  longitude?: number;
}
