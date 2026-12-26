import { useState, useEffect, useRef, FormEvent, useMemo } from "react";
import { Search, MapPin, Filter, AlertTriangle, TrendingUp, ShieldCheck, BarChart3, Navigation, LayoutGrid, Map as MapIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { fetchColleges, ApiError } from "../services/api";
import { College } from "../types";
import { cn } from "../lib/utils";
import { useSEO } from "../hooks/useSEO";
import CollegeCard from "../components/CollegeCard";
import CollegeMap from "../components/CollegeMap";
import SupportUs from "../components/SupportUs";
import PartnerResources from "../components/PartnerResources";
import AdSlot from "../components/AdSlot";
import { ADSENSE_SLOTS } from "../config/monetization";
import { CITIES } from "../data/cities";

const STORAGE_KEY = "college_search_state";

export default function Home() {
  useSEO({
    title: "Classement des collèges de France",
    description:
      "Comparez le taux de réussite au brevet, la valeur ajoutée et l'IPS de tous les collèges de France à partir des données officielles du Ministère de l'Éducation Nationale.",
    canonicalPath: "/",
  });

  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("Tous");
  const [selectedSecteur, setSelectedSecteur] = useState("Tous");
  const [radius, setRadius] = useState<number>(0);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  const didInitRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const loadColleges = async (overrideParams: Record<string, unknown> = {}) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const params = {
        query: searchQuery,
        departement: selectedDept,
        secteur: selectedSecteur,
        radius: radius > 0 ? radius * 1000 : undefined,
        latitude: userLocation?.lat,
        longitude: userLocation?.lon,
        limit: 50, // Fetch more to allow grouping
        signal: controller.signal,
        ...overrideParams,
      };
      const data = await fetchColleges(params);
      setColleges(data.results);
    } catch (e) {
      if ((e as any)?.name === "AbortError") return; // superseded by a newer request
      setColleges([]);
      setError(
        e instanceof ApiError
          ? e.message
          : "Une erreur inattendue est survenue pendant la recherche. Réessayez dans quelques instants."
      );
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  };

  // Runs exactly once on mount: restore a previous search from
  // sessionStorage, or fetch the default "top colleges" list. Guarded by a
  // ref (not by re-checking sessionStorage) so it can never race against
  // the "persist state" effect below.
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;

    const savedState = sessionStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setSearchQuery(parsed.searchQuery || "");
        setSelectedDept(parsed.selectedDept || "Tous");
        setSelectedSecteur(parsed.selectedSecteur || "Tous");
        setRadius(parsed.radius || 0);
        if (Array.isArray(parsed.colleges) && parsed.colleges.length > 0) {
          setColleges(parsed.colleges);
          setLoading(false);
          return;
        }
      } catch {
        // corrupted sessionStorage entry — fall through to a fresh fetch
      }
    }
    loadColleges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist state for the "back to search" flow from a college detail page.
  useEffect(() => {
    if (!didInitRef.current) return;
    const state = { searchQuery, selectedDept, selectedSecteur, radius, colleges };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [searchQuery, selectedDept, selectedSecteur, radius, colleges]);

  // Sector is a discrete toggle, so re-fetch immediately when it changes.
  useEffect(() => {
    if (!didInitRef.current) return;
    loadColleges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSecteur]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    loadColleges();
  };

  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    loadColleges();
  };

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
      });
    }
  };

  // Group by UAI and take the most recent session for the list
  const displayColleges = useMemo(() => {
    const map = new Map<string, College>();
    colleges.forEach((c) => {
      const existing = map.get(c.uai);
      if (!existing || c.session > existing.session) {
        map.set(c.uai, c);
      }
    });
    return Array.from(map.values()).sort((a, b) => (b.taux_de_reussite_g || 0) - (a.taux_de_reussite_g || 0));
  }, [colleges]);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative py-12 md:py-20 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white tracking-tight"
            >
              Trouvez le meilleur collège pour votre enfant
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-slate-400"
            >
              Comparez les indicateurs de réussite, la valeur ajoutée et l'IPS de tous les collèges de France.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2 bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/10"
            >
              <div className="flex-grow flex items-center px-4 gap-3 bg-white rounded-xl">
                <Search className="text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Nom du collège, ville..."
                  className="w-full py-4 bg-transparent outline-none text-slate-900"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/20">
                Rechercher
              </button>
            </motion.form>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {CITIES.slice(0, 6).map((city) => (
                <Link
                  key={city.slug}
                  to={`/classement/${city.slug}`}
                  className="text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-3 py-1.5 transition-colors"
                >
                  Collèges à {city.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats / Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: <TrendingUp className="text-blue-600" />, title: "Valeur Ajoutée", desc: "Mesure la capacité d'un collège à faire progresser ses élèves." },
            { icon: <ShieldCheck className="text-green-600" />, title: "Indice IPS", desc: "L'Indice de Position Sociale mesure la mixité sociale de l'établissement." },
            { icon: <BarChart3 className="text-purple-600" />, title: "Historique 3 ans", desc: "Suivez l'évolution des performances sur les trois dernières années." },
          ].map((feature, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">{feature.icon}</div>
              <h3 className="font-display font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-slate-500 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-64 space-y-6">
            <form onSubmit={handleFilterSubmit} className="bg-white p-6 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 mb-6">
                <Filter size={18} className="text-blue-600" />
                <h3 className="font-bold">Filtres</h3>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Département</label>
                  <input
                    type="text"
                    placeholder="Code (ex: 75) ou Nom"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Rayon (km)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="50"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                    />
                    <button
                      type="button"
                      onClick={handleLocationRequest}
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        userLocation ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                      )}
                      title="Utiliser ma position"
                    >
                      <Navigation size={18} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Secteur</label>
                  <div className="space-y-2">
                    {["Tous", "PUBLIC", "PRIVE"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSecteur(s)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                          selectedSecteur === s ? "bg-blue-50 text-blue-700 font-medium" : "hover:bg-slate-50 text-slate-600"
                        )}
                      >
                        {s === "Tous" ? "Tous les secteurs" : s}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Appliquer les filtres
                </button>
              </div>
            </form>
          </aside>

          {/* Results Grid */}
          <div className="flex-grow space-y-6">
            <div className="flex flex-wrap gap-4 justify-between items-center">
              <h2 className="font-display font-bold text-2xl">
                {searchQuery ? `Résultats pour "${searchQuery}"` : "Top Collèges"}
              </h2>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-500">{displayColleges.length} établissements trouvés</span>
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
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white h-64 rounded-2xl border border-slate-100 animate-pulse"></div>
                ))}
              </div>
            ) : viewMode === "map" ? (
              <CollegeMap colleges={displayColleges} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayColleges.map((college, i) => (
                  <CollegeCard key={`${college.uai}-${college.session}`} college={college} index={i} />
                ))}
              </div>
            )}

            {!loading && !error && displayColleges.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                <p className="text-slate-500">Aucun collège trouvé pour cette recherche.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdSlot slot={ADSENSE_SLOTS.homeBanner} format="horizontal" />
      </div>

      <PartnerResources />

      <SupportUs />
    </div>
  );
}
