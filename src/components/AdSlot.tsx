import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT } from "../config/monetization";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slot: string;
  className?: string;
  format?: "auto" | "horizontal" | "rectangle";
}

let adsenseScriptLoaded = false;

/**
 * Emplacement Google AdSense discret.
 * Ne rend strictement rien si ADSENSE_CLIENT ou `slot` ne sont pas renseignés.
 */
export default function AdSlot({ slot, className = "", format = "auto" }: AdSlotProps) {
  const pushedRef = useRef(false);
  const enabled = Boolean(ADSENSE_CLIENT && slot);

  useEffect(() => {
    if (!enabled) return;

    if (!adsenseScriptLoaded) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`;
      script.crossOrigin = "anonymous";
      document.head.appendChild(script);
      adsenseScriptLoaded = true;
    }

    if (!pushedRef.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch {
        // Ignoré si un bloqueur de pub est actif.
      }
    }
  }, [enabled, slot]);

  if (!enabled) return null;

  return (
    <div className={`w-full overflow-hidden text-center ${className}`}>
      <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Publicité</div>
      <ins
        className="adsbygoogle block"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
