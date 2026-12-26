import { College, Lycee } from "../types";

const DATA_GOUV_API_URL = "https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-indicateurs-valeur-ajoutee-colleges/records";
const IPS_API_URL = "https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-ips-colleges-ap2022/records";

/** Thrown when the upstream data.gouv.fr API returns a non-2xx response or is unreachable. */
export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

// OData/Opendatasoft "where" clauses use double quotes to delimit string
// literals. Any double quote coming from user input must be escaped,
// otherwise it breaks the query syntax.
function escapeODataString(value: string): string {
  return value.replace(/"/g, '\\"');
}

async function fetchJson<T = any>(url: URL, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url.toString(), { signal });
  } catch (err) {
    if ((err as any)?.name === "AbortError") throw err;
    throw new ApiError("Impossible de contacter les données du Ministère de l'Éducation Nationale. Vérifiez votre connexion.");
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`API Error (${response.status}):`, body);
    throw new ApiError(`Le service de données a répondu avec une erreur (${response.status}).`, response.status);
  }
  return response.json();
}

export interface FetchCollegesParams {
  query?: string;
  departement?: string;
  secteur?: string;
  limit?: number;
  offset?: number;
  orderBy?: string;
  radius?: number;
  latitude?: number;
  longitude?: number;
  years?: number;
  signal?: AbortSignal;
}

export async function fetchColleges(params: FetchCollegesParams): Promise<{ results: College[]; total_count: number }> {
  const {
    query,
    departement: dept,
    secteur: sect,
    limit = 20,
    offset = 0,
    orderBy = "-taux_de_reussite_g",
    radius,
    latitude,
    longitude,
    years = 3,
    signal,
  } = params;

  const whereClauses: string[] = [];

  // Filter by the last X sessions, anchored to the current year so this
  // stays correct release after release instead of drifting into the past.
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - years + 1;
  whereClauses.push(`year(session) >= ${startYear}`);

  if (query) {
    const safeQuery = escapeODataString(query);
    whereClauses.push(`(suggest(nom_de_l_etablissement, "${safeQuery}") OR nom_de_l_etablissement LIKE "*${safeQuery}*" OR commune LIKE "*${safeQuery}*")`);
  }
  if (dept && dept !== "Tous") {
    if (/^\d+$/.test(dept)) {
      whereClauses.push(`code_departement = "${dept}"`);
    } else {
      whereClauses.push(`departement = "${escapeODataString(dept)}"`);
    }
  }
  if (sect && sect !== "Tous") {
    const sectorValue = sect === "PUBLIC" ? "PU" : "PR";
    whereClauses.push(`secteur = "${sectorValue}"`);
  }

  if (radius && latitude && longitude) {
    whereClauses.push(`distance(geolocalisation, geom'POINT(${longitude} ${latitude})', ${radius}m)`);
  }

  const where = whereClauses.join(" AND ");

  const url = new URL(DATA_GOUV_API_URL);
  url.searchParams.append("limit", limit.toString());
  url.searchParams.append("offset", offset.toString());
  url.searchParams.append("order_by", orderBy);
  if (where) url.searchParams.append("where", where);

  const data = await fetchJson<{ results: any[]; total_count: number }>(url, signal);

  const uais: string[] = data.results.map((c) => c.uai).filter(Boolean);
  if (uais.length > 0) {
    try {
      const ipsData = await fetchIPS(uais, signal);
      data.results = data.results.map((c) => ({ ...c, ips: ipsData[c.uai] ?? null }));
    } catch (e) {
      // IPS is a secondary enrichment — don't fail the whole search if only
      // this lookup breaks, but do propagate a genuine cancellation.
      if ((e as any)?.name === "AbortError") throw e;
      console.warn("IPS lookup failed, showing results without IPS:", e);
    }
  }

  return { results: data.results as College[], total_count: data.total_count };
}

async function fetchIPS(uais: string[], signal?: AbortSignal): Promise<Record<string, number>> {
  const uaiQuery = uais.map((uai) => `uai = "${escapeODataString(uai)}"`).join(" OR ");
  const url = new URL(IPS_API_URL);
  url.searchParams.append("where", uaiQuery);
  url.searchParams.append("limit", "100");

  const data = await fetchJson<{ results: any[] }>(url, signal);
  const ipsMap: Record<string, number> = {};
  data.results.forEach((item) => {
    ipsMap[item.uai] = item.ips;
  });
  return ipsMap;
}

export async function fetchCollegeById(id: string, signal?: AbortSignal): Promise<College | null> {
  const url = new URL(DATA_GOUV_API_URL);
  url.searchParams.append("where", `uai = "${escapeODataString(id)}"`);
  url.searchParams.append("order_by", "-session");
  url.searchParams.append("limit", "10");

  const data = await fetchJson<{ results: any[] }>(url, signal);
  if (data.results.length === 0) return null;

  const college = data.results[0];
  try {
    const ipsData = await fetchIPS([id], signal);
    return { ...college, ips: ipsData[id] ?? null };
  } catch (e) {
    if ((e as any)?.name === "AbortError") throw e;
    return { ...college, ips: null };
  }
}

export async function fetchCollegeHistory(id: string, signal?: AbortSignal): Promise<College[]> {
  const url = new URL(DATA_GOUV_API_URL);
  url.searchParams.append("where", `uai = "${escapeODataString(id)}"`);
  url.searchParams.append("order_by", "session"); // Ascending for the chart
  url.searchParams.append("limit", "10");

  const data = await fetchJson<{ results: any[] }>(url, signal);
  return data.results as College[];
}

export async function fetchNearbyLycees(lat: number, lon: number, radius: number = 5000, signal?: AbortSignal): Promise<Lycee[]> {
  const datasets = [
    "fr-en-indicateurs-valeur-ajoutee-lycees-generaux-et-technologiques",
    "fr-en-indicateurs-valeur-ajoutee-lycees-professionnels",
  ];

  const currentYear = new Date().getFullYear();
  const settled = await Promise.allSettled(
    datasets.map((dataset) => {
      const url = new URL(`https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/${dataset}/records`);
      url.searchParams.append("where", `distance(geolocalisation, geom'POINT(${lon} ${lat})', ${radius}m) AND year(session) = ${currentYear - 1}`);
      url.searchParams.append("limit", "10");
      return fetchJson<{ results: any[] }>(url, signal);
    })
  );

  const allResults: Lycee[] = [];
  for (const result of settled) {
    if (result.status === "fulfilled") {
      allResults.push(...(result.value.results as Lycee[]));
    }
  }
  return allResults;
}
