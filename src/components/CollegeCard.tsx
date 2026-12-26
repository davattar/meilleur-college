import { Link } from "react-router-dom";
import { MapPin, Star, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { College } from "../types";
import { cn } from "../lib/utils";

export default function CollegeCard({ college, index = 0 }: { college: College; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index, 8) * 0.03 }}
      whileHover={{ y: -4 }}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-blue-300 transition-all shadow-sm"
    >
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <span
              className={cn(
                "text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider w-fit",
                college.secteur === "PU" ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
              )}
            >
              {college.secteur === "PU" ? "PUBLIC" : "PRIVE"}
            </span>
            {college.ips != null && (
              <span className="text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider bg-slate-100 text-slate-600 w-fit">
                IPS: {college.ips.toFixed(1)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-amber-500">
            <Star size={14} fill="currentColor" />
            <span className="text-sm font-bold">{college.taux_de_reussite_g?.toFixed(1) ?? "0"}%</span>
          </div>
        </div>

        <div>
          <h3 className="font-display font-bold text-lg leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
            {college.nom_de_l_etablissement}
          </h3>
          <div className="flex items-center gap-1 text-slate-500 text-sm mt-1">
            <MapPin size={14} />
            <span>{college.commune} ({college.departement})</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">Note Moyenne</p>
            <p className="font-bold text-slate-700">{college.note_a_l_ecrit_g?.toFixed(1) ?? "0"}/20</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold">V. Ajoutée</p>
            <p
              className={cn(
                "font-bold",
                (college.va_du_taux_de_reussite_g ?? 0) >= 0 ? "text-green-600" : "text-red-600"
              )}
            >
              {(college.va_du_taux_de_reussite_g ?? 0) > 0 ? "+" : ""}
              {college.va_du_taux_de_reussite_g?.toFixed(1) ?? "0"}
            </p>
          </div>
        </div>
      </div>
      <Link
        to={`/college/${college.uai}`}
        className="flex items-center justify-center gap-2 w-full py-3 bg-slate-50 group-hover:bg-blue-600 group-hover:text-white transition-all text-sm font-semibold border-t border-slate-100"
      >
        Voir les détails <ArrowRight size={16} />
      </Link>
    </motion.div>
  );
}
