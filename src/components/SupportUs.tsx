import { Heart, Coffee, Share2, GraduationCap } from "lucide-react";
import { SUPPORT_URL, REVISIONS_4EME_URL } from "../config/monetization";

/**
 * Bloc de soutien / don piloté par `src/config/monetization.ts`.
 * Tant que SUPPORT_URL est vide, redirige proprement vers le partage du site
 * ou vers Révisions 4ème plutôt que vers un lien Ko-fi factice.
 */
export default function SupportUs({ compact = false }: { compact?: boolean }) {
  const hasSupportUrl = Boolean(SUPPORT_URL);

  const handleShare = async () => {
    const shareData = {
      title: "ClassementCollèges",
      text: "Comparez le taux de réussite au brevet, la valeur ajoutée et l'IPS de tous les collèges de France.",
      url: window.location.origin + import.meta.env.BASE_URL,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Annulé par l'utilisateur
      }
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
    } catch {
      // Presse-papiers non disponible
    }
  };

  if (compact) {
    if (!hasSupportUrl) {
      return (
        <a
          href={REVISIONS_4EME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-200 transition-colors"
        >
          <GraduationCap size={16} /> Révisions 4ème (gratuit)
        </a>
      );
    }
    return (
      <a
        href={SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-blue-200 transition-colors"
      >
        <Heart size={16} /> Soutenir le site
      </a>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center gap-8 justify-between">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-blue-200 text-sm font-bold uppercase tracking-wider">
            <Heart size={16} /> Gratuit &amp; indépendant
          </div>
          <h3 className="text-2xl font-display font-bold">Ce site est gratuit et accessible à toutes les familles</h3>
          <p className="text-blue-100 max-w-xl">
            ClassementCollèges donne un accès clair aux données officielles du Ministère de l'Éducation Nationale.
            {hasSupportUrl
              ? " Si l'outil vous a aidé, un petit coup de pouce permet de continuer à l'améliorer."
              : " Partagez-le autour de vous ou découvrez notre espace gratuit de révisions 4ème !"}
          </p>
        </div>
        {hasSupportUrl ? (
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
          >
            <Coffee size={18} /> Faire un don
          </a>
        ) : (
          <div className="shrink-0 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 bg-white text-blue-700 px-5 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg cursor-pointer"
            >
              <Share2 size={18} /> Partager le site
            </button>
            <a
              href={REVISIONS_4EME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-blue-500/30 border border-white/30 text-white px-5 py-3 rounded-xl font-bold hover:bg-blue-500/45 transition-colors"
            >
              <GraduationCap size={18} /> Révisions 4ème
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
