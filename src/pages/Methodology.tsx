import { motion } from "motion/react";
import { Info, Database, ShieldCheck, BarChart3, ExternalLink, HelpCircle } from "lucide-react";
import { useSEO } from "../hooks/useSEO";

const FAQ = [
  {
    q: "D'où viennent les données ?",
    a: "Toutes les données proviennent de la plateforme officielle data.education.gouv.fr, publiée par la DEPP (Direction de l'évaluation, de la prospective et de la performance) du Ministère de l'Éducation Nationale. Nous ne collectons ni ne modifions aucune donnée.",
  },
  {
    q: "À quelle fréquence le classement est-il mis à jour ?",
    a: "Les indicateurs sont republiés par le Ministère chaque année, généralement après la session du brevet. Le site utilise les trois sessions les plus récentes disponibles pour l'historique.",
  },
  {
    q: "Le taux de réussite est-il le seul critère à regarder ?",
    a: "Non. Un taux de réussite élevé peut simplement refléter un public déjà favorisé académiquement. La Valeur Ajoutée et l'IPS donnent une image plus juste de l'apport réel de l'établissement.",
  },
  {
    q: "Le site est-il affilié à l'Éducation Nationale ?",
    a: "Non, ClassementCollèges est un projet indépendant qui réutilise des données ouvertes (open data) librement accessibles à tous. Il n'est ni édité ni validé par le Ministère.",
  },
];

export default function Methodology() {
  useSEO({
    title: "Méthodologie et sources des données",
    description: "Comprenez comment sont calculés le taux de réussite, la valeur ajoutée et l'IPS des collèges, et d'où proviennent les données utilisées sur ClassementCollèges.",
    canonicalPath: "/methodologie",
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl font-display font-bold text-slate-900">Méthodologie et Sources</h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Comprendre comment sont calculés les indicateurs de performance des collèges est essentiel pour interpréter les résultats de manière juste.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="bg-blue-100 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600">
            <Database size={24} />
          </div>
          <h2 className="text-xl font-display font-bold">Origine des données</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Les données proviennent de la plateforme <strong>data.gouv.fr</strong> et sont produites par la DEPP (Direction de l'évaluation, de la prospective et de la performance) du Ministère de l'Éducation Nationale.
          </p>
          <a
            href="https://data.education.gouv.fr/explore/dataset/fr-en-indicateurs-valeur-ajoutee-colleges/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800"
          >
            Consulter le jeu de données <ExternalLink size={14} />
          </a>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="bg-green-100 w-12 h-12 rounded-2xl flex items-center justify-center text-green-600">
            <ShieldCheck size={24} />
          </div>
          <h2 className="text-xl font-display font-bold">Fiabilité</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Nous utilisons les indicateurs <strong>IVAC</strong> (Indicateurs de Valeur Ajoutée des Collèges). Contrairement aux classements simplistes, ces données prennent en compte le contexte social des élèves.
          </p>
        </div>
      </div>

      <section className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 space-y-8">
        <h2 className="text-2xl font-display font-bold flex items-center gap-3">
          <BarChart3 className="text-blue-400" /> Les 3 indicateurs clés
        </h2>

        <div className="space-y-8">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-blue-400">1. Le taux de réussite au brevet</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              C'est le pourcentage d'élèves ayant obtenu le diplôme. Bien qu'important, il dépend fortement du niveau initial des élèves à l'entrée en 6ème.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-blue-400">2. La note moyenne aux épreuves écrites</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Elle reflète le niveau académique réel atteint par les élèves, indépendamment du contrôle continu qui peut varier selon les établissements.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-blue-400">3. La Valeur Ajoutée</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              C'est l'indicateur le plus "juste". Il mesure ce que le collège a apporté à l'élève en comparant ses résultats à ceux d'élèves ayant un profil social et scolaire similaire au niveau national.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-blue-50 border border-blue-100 rounded-3xl p-8 flex gap-6 items-start">
        <div className="bg-blue-600 text-white p-2 rounded-lg shrink-0">
          <Info size={20} />
        </div>
        <div className="space-y-2">
          <h3 className="font-bold text-blue-900">Note sur le classement</h3>
          <p className="text-sm text-blue-800 leading-relaxed">
            Un collège avec un taux de réussite de 100% n'est pas forcément "meilleur" qu'un collège à 90% si ce dernier accueille des élèves en grande difficulté et affiche une forte valeur ajoutée. Nous vous encourageons à regarder l'ensemble des indicateurs.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-3 text-slate-900">
          <HelpCircle className="text-blue-600" /> Questions fréquentes
        </h2>
        <div className="space-y-4">
          {FAQ.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white p-6 rounded-2xl border border-slate-200"
            >
              <h3 className="font-bold text-slate-900 mb-2">{item.q}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
