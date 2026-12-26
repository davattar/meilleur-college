import { BookOpen, ExternalLink, Sparkles, GraduationCap } from "lucide-react";
import { AFFILIATE_PARTNERS } from "../config/monetization";

export default function PartnerResources({ compact = false }: { compact?: boolean }) {
  const visiblePartners = AFFILIATE_PARTNERS.filter((p) => Boolean(p.url));
  if (visiblePartners.length === 0) return null;

  const hasAffiliate = visiblePartners.some((p) => p.affiliate);

  return (
    <section className={compact ? "mt-8" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              <Sparkles size={14} /> Ressources recommandées
            </div>
            <h2 className="text-xl md:text-2xl font-display font-bold text-slate-900">
              Accompagner la réussite au collège
            </h2>
          </div>
          {hasAffiliate && (
            <p className="text-[11px] text-slate-400">
              Certains liens sont affiliés : cela finance le site sans surcoût pour vous.
            </p>
          )}
        </div>

        <div className={`grid grid-cols-1 ${visiblePartners.length >= 3 ? "md:grid-cols-3" : visiblePartners.length === 2 ? "md:grid-cols-2" : ""} gap-4`}>
          {visiblePartners.map((partner) => (
            <a
              key={partner.id}
              href={partner.url}
              target="_blank"
              rel={partner.affiliate ? "sponsored noopener noreferrer" : "noopener noreferrer"}
              className={`group rounded-2xl p-6 border transition-all flex flex-col justify-between gap-4 ${
                partner.highlight
                  ? "bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-transparent shadow-lg hover:shadow-xl"
                  : "bg-white text-slate-900 border-slate-200 hover:border-indigo-300 hover:shadow-md"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      partner.highlight
                        ? "bg-white/20 text-white"
                        : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {partner.highlight ? <GraduationCap size={12} /> : <BookOpen size={12} />}
                    {partner.badge}
                  </span>
                  {partner.affiliate && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Partenaire
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-lg leading-snug">{partner.title}</h3>
                <p className={`text-sm leading-relaxed ${partner.highlight ? "text-indigo-100" : "text-slate-600"}`}>
                  {partner.description}
                </p>
              </div>
              <div
                className={`inline-flex items-center gap-2 text-sm font-bold ${
                  partner.highlight
                    ? "text-white group-hover:translate-x-0.5"
                    : "text-indigo-600 group-hover:text-indigo-800"
                } transition-transform`}
              >
                {partner.cta} <ExternalLink size={15} />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
