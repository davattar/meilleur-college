import { useState, useEffect, useRef } from "react";
import { AlertTriangle, LayoutGrid, Map as MapIcon, ChevronDown } from "lucide-react";
import { fetchColleges, ApiError } from "../services/api";
import { College } from "../types";
import { cn } from "../lib/utils";
import CollegeCard from "./CollegeCard";
import CollegeMap from "./CollegeMap";

const PAGE_SIZE = 24;

interface RankingExplorerProps {
  /** Department code (e.g. "75") to permanently scope this ranking to. */
  fixedDepartment?: string;
  /** Extra free-text term (typically a commune name) applied on top of the department filter. */
  fixedQuery?: string;
}

export default function RankingExplorer({ fixedDepartment, fixedQuery }: RankingExplorerProps) {
  const [colleges, setColleges] = useState<College[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [secteur, setSecteur] = useState("Tous");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = async (offset: number, append: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    append ? setLoadingMore(true) : setLoading(true);
    setError(null);
    try {
      const data = await fetchColleges({
        departement: fixedDepartment,
        query: fixedQuery,
        secteur,
        limit: PAGE_SIZE,
        offset,
        signal: controller.signal,
      });
      setColleges((prev) => (append ? [...prev, ...data.results] : data.results));
      setTotalCount(data.total_count);
    } catch (e) {
      if ((e as any)?.name === "AbortError") return;
      setError(e instanceof ApiError ? e.message : "Une erreur inattendue est survenue. Réessayez dans quelques instants.");
      if (!append) setColleges([]);
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    load(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixedDepartment, fixedQuery, secteur]);

  // De-duplicate by UAI (a school can appear once per session in the raw API response).
  const seen = new Set<string>();
  const displayColleges = colleges.filter((c) => (seen.has(c.uai) ? false : (seen.add(c.uai), true)));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div className="flex flex-wrap bg-slate-100 rounded-lg p-1 w-fit max-w-full overflow-x-auto">
          {["Tous", "PUBLIC", "PRIVE"].map((s) => (
            <button
              key={s}
              onClick={() => setSecteur(s)}
              className={cn(
                "min-h-[38px] px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
                secteur === s ? "bg-white shadow-sm text-blue-600" : "text-slate-500"
              )}
            >
              {s === "Tous" ? "Tous secteurs" : s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500">{totalCount} établissements trouvés</span>
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={cn("p-1.5 rounded-md transition-colors", viewMode === "grid" ? "bg-white shadow-sm text-blue-600" : "text-slate-400")}
              title="Vue grille"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={cn("p-1.5 rounded-md transition-colors", viewMode === "map" ? "bg-white shadow-sm text-blue-600" : "text-slate-400")}
              title="Vue carte"
            >
              <MapIcon size={16} />
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Impossible de charger les résultats</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="bg-white h-64 rounded-2xl border border-slate-100 animate-pulse"></div>
          ))}
        </div>
      ) : viewMode === "map" ? (
        <CollegeMap colleges={displayColleges} height={560} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {displayColleges.map((college, i) => (
              <CollegeCard key={`${college.uai}-${college.session}`} college={college} index={i} />
            ))}
          </div>
          {!error && displayColleges.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-slate-500">Aucun collège trouvé pour cette zone.</p>
            </div>
          )}
          {displayColleges.length < totalCount && displayColleges.length > 0 && (
            <div className="flex justify-center pt-4">
              <button
                onClick={() => load(colleges.length, true)}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors disabled:opacity-50"
              >
                {loadingMore ? "Chargement..." : "Charger plus de collèges"} <ChevronDown size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
