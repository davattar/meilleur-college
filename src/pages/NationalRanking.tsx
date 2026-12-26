import { Link } from "react-router-dom";
import { useSEO } from "../hooks/useSEO";
import RankingExplorer from "../components/RankingExplorer";
import { CITIES } from "../data/cities";

export default function NationalRanking() {
  const year = new Date().getFullYear();
  useSEO({
    title: `Classement national des collèges ${year}`,
    description: `Classement complet des collèges de France ${year} : taux de réussite au brevet, valeur ajoutée et IPS pour chaque établissement, public et privé.`,
    canonicalPath: "/classement",
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900">Classement national des collèges {year}</h1>
        <p className="text-slate-600 max-w-3xl">
          Explorez le classement de tous les collèges de France, triés par taux de réussite au brevet. Filtrez par
          secteur, ou consultez directement une grande ville ci-dessous.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          {CITIES.map((city) => (
            <Link
              key={city.slug}
              to={`/classement/${city.slug}`}
              className="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-full px-3 py-1.5 transition-colors"
            >
              {city.label}
            </Link>
          ))}
        </div>
      </div>

      <RankingExplorer />
    </div>
  );
}
