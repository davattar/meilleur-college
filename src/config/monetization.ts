/**
 * Configuration centralisée de la monétisation pour ClassementCollèges.
 * Laissez un champ vide ("") tant qu'il n'est pas activé : aucun bloc vide
 * ni lien cassé ne s'affiche en production.
 */

export const REVISIONS_4EME_URL = "https://davattar.github.io/revisions-4eme/";

/** Identifiant éditeur Google AdSense (ex. "ca-pub-1234567890123456"). */
export const ADSENSE_CLIENT = "";

/** IDs d'emplacements publicitaires AdSense (créés depuis votre compte AdSense). */
export const ADSENSE_SLOTS = {
  homeBanner: "",
  schoolDetail: "",
  rankingSidebar: "",
};

/** Lien de soutien Ko-fi / Buy Me a Coffee / Stripe Payment Link (laisser vide si non actif). */
export const SUPPORT_URL = "";

export interface PartnerCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  url: string;
  affiliate?: boolean;
  highlight?: boolean;
}

/**
 * Cartes ressources parents / affiliation.
 * Les partenaires sans URL configurée ne sont pas affichés tant que vous n'avez pas
 * renseigné vos liens d'affiliation réels (Superprof, Complétude, Amazon Partenaires, etc.).
 */
export const AFFILIATE_PARTNERS: PartnerCard[] = [
  {
    id: "revisions-4eme",
    badge: "100 % Gratuit",
    title: "Révisions 4ème — Fiches, Quiz & DS corrigés",
    description:
      "Programme officiel de 4ème en 6 matières : 24 fiches claires, 60 flashcards, 60 quiz interactifs et 6 examens blancs notés sur 20, accessibles sur iPhone.",
    cta: "Ouvrir Révisions 4ème",
    url: REVISIONS_4EME_URL,
    highlight: true,
  },
  {
    id: "soutien-scolaire",
    badge: "Soutien scolaire",
    title: "Cours particuliers & stages intensifs",
    description:
      "Accompagnement personnalisé en Maths, Français, Physique-Chimie ou Anglais avec des professeurs qualifiés près de chez vous ou en visio.",
    cta: "Voir les offres partenaires",
    url: "", // Renseignez ici votre lien d'affiliation (ex. Superprof, Complétude, Acadomia…)
    affiliate: true,
  },
  {
    id: "annales-brevet",
    badge: "Cahiers & Annales",
    title: "Cahiers de vacances & annales du Brevet",
    description:
      "Une sélection d'ouvrages parascolaires conformes au programme officiel pour préparer les contrôles et le Diplôme National du Brevet.",
    cta: "Découvrir la sélection",
    url: "", // Renseignez ici votre lien d'affiliation (ex. Amazon Partenaires, Fnac…)
    affiliate: true,
  },
];
