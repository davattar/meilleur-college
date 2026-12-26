import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Suspense, lazy, useState } from "react";
import { GraduationCap, MapPin, BarChart3, Info, Menu, X } from "lucide-react";
import { CITIES } from "./data/cities";
import SupportUs from "./components/SupportUs";

// Route-level code splitting: keeps the initial bundle lean (Leaflet and
// Recharts are only pulled in once a user actually visits a page that needs them).
const Home = lazy(() => import("./pages/Home"));
const SchoolDetail = lazy(() => import("./pages/SchoolDetail"));
const Methodology = lazy(() => import("./pages/Methodology"));
const NationalRanking = lazy(() => import("./pages/NationalRanking"));
const CityRanking = lazy(() => import("./pages/CityRanking"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
    </div>
  );
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const links = [
    { to: "/", label: "Accueil" },
    { to: "/classement", label: "Classement" },
    { to: "/methodologie", label: "Méthodologie" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-blue-600 p-1.5 rounded-lg text-white group-hover:bg-blue-700 transition-colors">
              <GraduationCap size={24} />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900">
              Classement<span className="text-blue-600">Collèges</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 py-4 px-4 space-y-4">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setIsMenuOpen(false)} className="block text-base font-medium text-slate-600">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap size={24} className="text-blue-500" />
              <span className="font-display font-bold text-xl text-white">ClassementCollèges</span>
            </div>
            <p className="text-sm leading-relaxed">
              La plateforme de référence pour comparer les collèges de France en toute transparence,
              basée sur les données ouvertes du Ministère de l'Éducation Nationale.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Liens utiles</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Accueil</Link></li>
              <li><Link to="/classement" className="hover:text-white transition-colors">Classement national</Link></li>
              <li><Link to="/methodologie" className="hover:text-white transition-colors">Méthodologie</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Grandes villes</h4>
            <ul className="space-y-2 text-sm">
              {CITIES.slice(0, 6).map((city) => (
                <li key={city.slug}>
                  <Link to={`/classement/${city.slug}`} className="hover:text-white transition-colors">
                    Collèges à {city.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Données</h4>
            <p className="text-sm mb-4">
              Source : Ministère de l'Éducation Nationale (data.gouv.fr)
            </p>
            <div className="flex gap-4 mb-6">
              <BarChart3 size={20} />
              <Info size={20} />
              <MapPin size={20} />
            </div>
            <SupportUs compact />
          </div>
        </div>
        <div className="border-t border-slate-800 mt-12 pt-8 text-center text-xs">
          <p>&copy; {new Date().getFullYear()} ClassementCollèges. Tous droits réservés. Données publiques (Licence Ouverte / Etalab).</p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/classement" element={<NationalRanking />} />
              <Route path="/classement/:slug" element={<CityRanking />} />
              <Route path="/college/:id" element={<SchoolDetail />} />
              <Route path="/methodologie" element={<Methodology />} />
              <Route path="*" element={<div className="py-20 text-center">Page non trouvée</div>} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
