import { useParams, Link, Navigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useSEO } from "../hooks/useSEO";
import RankingExplorer from "../components/RankingExplorer";
import { getCityBySlug } from "../data/cities";

export default function CityRanking() {
  const { slug } = useParams<{ slug: string }>();
  const city = slug ? getCityBySlug(slug) : undefined;
  const year = new Date().getFullYear();

  useSEO({
    title: city ? `Classement des collèges à ${city.label} (${year})` : "Ville introuvable",
    description: city
      ? `Comparez les collèges de ${city.label} (${city.departmentLabel}) : taux de réussite au brevet, valeur ajoutée et IPS, à partir des données officielles.`
      : "",
    canonicalPath: city ? `/classement/${city.slug}` : undefined,
  });

  if (!city) {
    return <Navigate to="/classement" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link to="/classement" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-medium">
        <ChevronLeft size={16} /> Retour au classement national
      </Link>

      <div className="space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{city.region}</span>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900">
          Classement des collèges à {city.label}
        </h1>
        <p className="text-slate-600 max-w-3xl">
          Palmarès des collèges publics et privés de {city.label} et du département {city.departmentLabel} ({city.departmentCode}),
          basé sur le taux de réussite au brevet, la valeur ajoutée et l'Indice de Position Sociale.
        </p>
      </div>

      <RankingExplorer fixedDepartment={city.departmentCode} fixedQuery={city.label} />
    </div>
  );
}
