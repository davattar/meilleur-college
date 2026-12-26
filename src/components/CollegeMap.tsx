import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import { College } from "../types";

// react-leaflet's default marker icon references image files that Vite
// doesn't resolve the way Leaflet's CSS expects, leaving broken markers.
// A small inline SVG pin sidesteps that entirely — no bundler asset wiring
// required, and we get colored markers per sector for free.
function pinIcon(color: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38">
      <path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 24 14 24s14-13.5 14-24C28 6.3 21.7 0 14 0z" fill="${color}"/>
      <circle cx="14" cy="14" r="6" fill="white"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34],
  });
}

const PUBLIC_ICON = pinIcon("#2563eb");
const PRIVATE_ICON = pinIcon("#9333ea");
const SINGLE_ICON = pinIcon("#dc2626");

interface CollegeMapProps {
  colleges: College[];
  height?: number;
  /** When true, renders exactly one marker centered on the first college (used on the school detail page). */
  singleMarker?: boolean;
}

const FRANCE_CENTER: [number, number] = [46.6, 2.4];

export default function CollegeMap({ colleges, height = 480, singleMarker = false }: CollegeMapProps) {
  const withCoords = colleges.filter((c) => c.geolocalisation?.lat && c.geolocalisation?.lon);

  const center: [number, number] =
    singleMarker && withCoords[0]?.geolocalisation
      ? [withCoords[0].geolocalisation!.lat, withCoords[0].geolocalisation!.lon]
      : FRANCE_CENTER;
  const zoom = singleMarker ? 14 : withCoords.length > 0 ? 6 : 5;

  if (withCoords.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500 text-sm"
      >
        Aucune coordonnée disponible pour afficher la carte.
      </div>
    );
  }

  return (
    <div style={{ height }} className="rounded-2xl overflow-hidden border border-slate-200">
      <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }} scrollWheelZoom={!singleMarker}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withCoords.map((college) => (
          <Marker
            key={`${college.uai}-${college.session}`}
            position={[college.geolocalisation!.lat, college.geolocalisation!.lon]}
            icon={singleMarker ? SINGLE_ICON : college.secteur === "PU" ? PUBLIC_ICON : PRIVATE_ICON}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-bold text-sm">{college.nom_de_l_etablissement}</p>
                <p className="text-xs text-slate-500">{college.commune}</p>
                <p className="text-xs">
                  Réussite : <strong>{college.taux_de_reussite_g?.toFixed(1) ?? "N/A"}%</strong>
                </p>
                {!singleMarker && (
                  <Link to={`/college/${college.uai}`} className="text-xs font-semibold text-blue-600 hover:underline">
                    Voir la fiche →
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
