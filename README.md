<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# ClassementCollèges — Classement des collèges de France

Application web permettant de comparer le taux de réussite au brevet, la valeur ajoutée et l'IPS de tous
les collèges de France, à partir des données ouvertes du Ministère de l'Éducation Nationale
(data.education.gouv.fr).

View your app in AI Studio: https://ai.studio/apps/fad676d7-f0eb-4aa6-bcf5-00595121120e

## Fonctionnalités

- Recherche par nom/ville, filtre par département, secteur (public/privé) et rayon géographique (géolocalisation navigateur)
- Bascule grille / carte interactive (Leaflet + OpenStreetMap) sur l'accueil, le classement et chaque fiche collège
- Classement national (`/classement`) et pages dédiées par grande ville (`/classement/:slug`, voir `src/data/cities.ts`)
- Fiche détaillée par collège : historique 3 ans, valeur ajoutée, IPS, lycées à proximité, carte de situation
- SEO : meta tags par page, Open Graph, `robots.txt`, `sitemap.xml` généré au build
- Bloc "Soutenir le site" (voir `src/components/SupportUs.tsx` — à personnaliser avec votre propre lien de don)

## Run Locally

**Prerequisites:** Node.js 20+

1. Install dependencies:
   `npm install`
2. (Optionnel) Set the `GEMINI_API_KEY` in `.env.local` if you wire up a Gemini-powered feature — the
   dependency is present but currently unused by the app.
3. Run the app:
   `npm run dev`

## Build & déploiement

`npm run build` génère `dist/` et régénère automatiquement `public/sitemap.xml` (via le script
`scripts/generate-sitemap.mjs`). Pour pointer le sitemap et les URLs canoniques vers votre vrai domaine
plutôt que l'URL Cloud Run par défaut :

```
SITE_URL=https://votre-domaine.fr npm run build
```

Avant de publier, pensez à :
1. Personnaliser `SUPPORT_URL` dans `src/components/SupportUs.tsx` avec votre vrai lien de don (Ko-fi, Buy Me a Coffee, Stripe...).
2. Soumettre `sitemap.xml` à Google Search Console une fois le domaine final connu.
3. Vérifier que le routing côté serveur (Cloud Run) redirige bien toutes les routes vers `index.html` (nécessaire pour une SPA avec React Router) — c'est déjà le cas sur le déploiement actuel.
