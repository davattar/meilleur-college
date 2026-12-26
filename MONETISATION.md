# Guide de monétisation — ClassementCollèges (`meilleur-college`)

Toute la configuration de monétisation est centralisée dans **`src/config/monetization.ts`**.
Tant qu'un identifiant ou une URL est laissé vide (`""`), **aucun encart vide ni lien cassé** n'apparaît sur le site.

1. **Google AdSense (publicités automatiques / encarts)**
   - Créez un compte sur [adsense.google.com](https://www.google.com/adsense/start/) et ajoutez votre domaine (idéalement un nom de domaine `.fr` personnalisé).
   - Créez vos blocs d'annonces et renseignez `ADSENSE_CLIENT` (`"ca-pub-..."`) et `ADSENSE_SLOTS` (`homeBanner`, `schoolDetail`, `rankingSidebar`) dans `src/config/monetization.ts`.
   - Décommentez/ajoutez le fichier `public/ads.txt` exigé par Google.

2. **Affiliation parents (soutien scolaire & livres)**
   - Inscrivez-vous aux programmes partenaires (Superprof, Complétude, Acadomia, Amazon Partenaires, Fnac…) et collez vos URLs affiliées dans `AFFILIATE_PARTNERS` (`soutien-scolaire`, `annales-brevet`).
   - La mention légale de transparence s'affiche automatiquement dès qu'au moins un lien affilié est actif.

3. **Dons / soutien direct (Ko-fi, Buy Me a Coffee ou lien de paiement Stripe)**
   - Renseignez `SUPPORT_URL` dans `src/config/monetization.ts` : le bloc « Soutenir le site » bascule automatiquement en bouton de don.

4. **Nom de domaine `.fr` personnalisé (optionnel, ~6–8 €/an)**
   - Pour maximiser le SEO Google et l'acceptation AdSense, achetez un domaine (OVH / Cloudflare Registrar) et configurez-le dans GitHub → *Settings → Pages → Custom domain*.
   - Pensez alors à rebuilder avec `SITE_URL=https://votre-domaine.fr VITE_BASE_PATH=/ npm run build`.
