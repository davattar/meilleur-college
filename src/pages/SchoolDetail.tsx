import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, MapPin, GraduationCap, Award, TrendingUp, BookOpen, ExternalLink, School, Star, AlertTriangle } from "lucide-react";
import { fetchCollegeById, fetchCollegeHistory, fetchNearbyLycees, ApiError } from "../services/api";
import { College, Lycee } from "../types";
import { cn } from "../lib/utils";
import { useSEO } from "../hooks/useSEO";
import CollegeMap from "../components/CollegeMap";
import PartnerResources from "../components/PartnerResources";
import AdSlot from "../components/AdSlot";
import { ADSENSE_SLOTS } from "../config/monetization";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

export default function SchoolDetail() {
  const { id } = useParams<{ id: string }>();
  const [college, setCollege] = useState<College | null>(null);
  const [history, setHistory] = useState<College[]>([]);
  const [nearbyLycees, setNearbyLycees] = useState<Lycee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useSEO({
    title: college ? college.nom_de_l_etablissement : "Fiche collège",
    description: college
      ? `${college.nom_de_l_etablissement} à ${college.commune} : taux de réussite au brevet ${college.taux_de_reussite_g ?? "N/A"}%, valeur ajoutée, IPS et historique sur 3 ans.`
      : "Consultez les indicateurs officiels de ce collège.",
    canonicalPath: id ? `/college/${id}` : undefined,
  });

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    loadData(id, controller.signal);
    return () => controller.abort();
  }, [id]);

  const loadData = async (schoolId: string, signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const results = await fetchCollegeHistory(schoolId, signal);
      if (results.length === 0) {
        setNotFound(true);
        return;
      }
      setHistory(results);
      const mostRecent = results[results.length - 1];

      const collegeWithIps = await fetchCollegeById(schoolId, signal);
      setCollege(collegeWithIps);

      if (mostRecent.geolocalisation) {
        try {
          const lycees = await fetchNearbyLycees(mostRecent.geolocalisation.lat, mostRecent.geolocalisation.lon, 5000, signal);
          setNearbyLycees(lycees);
        } catch (e) {
          if ((e as any)?.name !== "AbortError") console.warn("Nearby lycées lookup failed:", e);
        }
      }
    } catch (e) {
      if ((e as any)?.name === "AbortError") return;
      setError(e instanceof ApiError ? e.message : "Impossible de charger les informations de cet établissement.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-500">Chargement des données...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="mx-auto text-red-500" size={40} />
        <h2 className="text-2xl font-bold">Impossible de charger cette fiche</h2>
        <p className="text-slate-500 max-w-md mx-auto">{error}</p>
        <Link to="/" className="text-blue-600 hover:underline inline-block">Retour à l'accueil</Link>
      </div>
    );
  }

  if (notFound || !college) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Collège non trouvé</h2>
        <Link to="/" className="text-blue-600 hover:underline">Retour à l'accueil</Link>
      </div>
    );
  }

  const historyData = history.map((h) => ({
    session: h.session,
    reussite: h.taux_de_reussite_g,
    note: h.note_a_l_ecrit_g,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
        <ChevronLeft size={16} /> Retour à la recherche
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className={cn(
                "text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider",
                college.secteur === "PU" ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
              )}>
                {college.secteur === "PU" ? "PUBLIC" : "PRIVE"}
              </span>
              <span className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase tracking-wider">
                Code: {college.uai}
              </span>
              {college.ips != null && (
                <span className="text-xs font-bold bg-green-50 text-green-700 px-3 py-1 rounded-full uppercase tracking-wider">
                  IPS: {college.ips.toFixed(1)}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 leading-tight">
              {college.nom_de_l_etablissement}
            </h1>
            <div className="flex items-center gap-2 text-slate-500">
              <MapPin size={18} className="text-blue-600" />
              <span className="text-lg">{college.commune}, {college.departement}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-blue-600 text-white p-6 rounded-2xl text-center min-w-[140px] flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">Taux de Réussite</p>
              <p className="text-4xl font-display font-bold">{college.taux_de_reussite_g?.toFixed(1) ?? "0"}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Key Indicators */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-display font-bold mb-8 flex items-center gap-2">
              <TrendingUp className="text-blue-600" /> Évolution sur {historyData.length} session{historyData.length > 1 ? "s" : ""}
            </h2>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="session" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line type="monotone" dataKey="reussite" name="Taux de réussite (%)" stroke="#2563eb" strokeWidth={3} dot={{ r: 6, fill: "#2563eb" }} />
                  <Line type="monotone" dataKey="note" name="Note moyenne (/20)" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6, fill: "#8b5cf6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-display font-bold mb-8 flex items-center gap-2">
              <Award className="text-blue-600" /> Indicateurs détaillés ({college.session})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Note moyenne écrit</p>
                    <p className="text-xl font-bold">{college.note_a_l_ecrit_g?.toFixed(1) ?? "0"}/20</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-xl text-green-600">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Valeur ajoutée (réussite)</p>
                    <p className={cn(
                      "text-xl font-bold",
                      (college.va_du_taux_de_reussite_g ?? 0) >= 0 ? "text-green-600" : "text-red-600"
                    )}>
                      {(college.va_du_taux_de_reussite_g ?? 0) > 0 ? "+" : ""}{college.va_du_taux_de_reussite_g?.toFixed(1) ?? "0"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location map */}
          {college.geolocalisation && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
              <h2 className="text-xl font-display font-bold mb-6 flex items-center gap-2">
                <MapPin className="text-blue-600" /> Carte de situation
              </h2>
              <CollegeMap colleges={[college]} singleMarker height={320} />
            </div>
          )}

          {/* Nearby Lycees Section */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-display font-bold mb-6 flex items-center gap-2">
              <School className="text-blue-600" /> Lycées à proximité
            </h2>
            {nearbyLycees.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {nearbyLycees.map((lycee) => (
                  <div key={lycee.uai} className="p-4 border border-slate-100 rounded-2xl hover:border-blue-200 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 uppercase">
                        {lycee.secteur === "PU" ? "PUBLIC" : "PRIVE"}
                      </span>
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <Star size={12} fill="currentColor" />
                        {lycee.taux_de_reussite_g?.toFixed(1)}%
                      </div>
                    </div>
                    <h4 className="font-bold text-sm line-clamp-1">{lycee.nom_de_l_etablissement}</h4>
                    <p className="text-xs text-slate-500">{lycee.commune}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">Aucun lycée trouvé à proximité immédiate.</p>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-lg">
            <h3 className="font-display font-bold text-lg mb-6">Informations Pratiques</h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="bg-white/10 p-2 rounded-xl h-fit">
                  <MapPin size={20} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Localisation</p>
                  <p className="text-sm">{college.commune}</p>
                  <p className="text-sm text-slate-400">{college.departement}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-white/10 p-2 rounded-xl h-fit">
                  <GraduationCap size={20} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Type d'établissement</p>
                  <p className="text-sm">{college.secteur === "PU" ? "Enseignement Public" : "Enseignement Privé"}</p>
                </div>
              </div>

              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(college.nom_de_l_etablissement + " " + college.commune)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-blue-50 transition-colors mt-4"
              >
                Rechercher l'établissement <ExternalLink size={16} />
              </a>
            </div>
          </div>

          <div className="bg-blue-50 rounded-3xl p-8 border border-blue-100">
            <h3 className="font-display font-bold text-blue-900 mb-4">L'Indice IPS</h3>
            <p className="text-sm text-blue-700 leading-relaxed mb-4">
              L'Indice de Position Sociale (IPS) permet d'appréhender le milieu social des élèves. Plus il est élevé, plus l'élève évolue dans un contexte familial favorable à la réussite scolaire.
            </p>
            <p className="text-xs text-blue-600 italic">
              Source: Ministère de l'Éducation Nationale
            </p>
          </div>
        </div>
        <AdSlot slot={ADSENSE_SLOTS.schoolDetail} className="mt-10" />
        <PartnerResources compact />
      </div>
    </div>
  );
}
