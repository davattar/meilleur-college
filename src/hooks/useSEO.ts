import { useEffect } from "react";

interface SEOOptions {
  title: string;
  description: string;
  canonicalPath?: string;
}

function setMetaTag(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/**
 * Lightweight per-page SEO helper. This app has no server-side rendering,
 * so this only affects the client-rendered DOM (helpful for the Google
 * crawler, which executes JS, and for anyone editing tab titles/sharing
 * links) — it does not replace proper SSR meta tags for all crawlers.
 */
export function useSEO({ title, description, canonicalPath }: SEOOptions) {
  useEffect(() => {
    const fullTitle = `${title} | ClassementCollèges`;
    document.title = fullTitle;
    setMetaTag("name", "description", description);
    setMetaTag("property", "og:title", fullTitle);
    setMetaTag("property", "og:description", description);
    setMetaTag("name", "twitter:title", fullTitle);
    setMetaTag("name", "twitter:description", description);

    if (canonicalPath) {
      const origin = window.location.origin;
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const href = `${origin}${base}${canonicalPath}`;
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", href);
      setMetaTag("property", "og:url", href);
    }
  }, [title, description, canonicalPath]);
}
