import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/darshan-timings', label: t('nav.darshan') },
    { to: '/festivals', label: t('nav.festivals') },
    { to: '/sunday-love-feast', label: t('nav.sunday') },
    { to: '/spiritual-classes', label: t('nav.classes') },
    { to: '/srila-prabhupada', label: t('nav.prabhupada') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-temple-cream text-temple-saffron font-semibold'
        : 'text-temple-brown hover:text-temple-saffron hover:bg-temple-cream/60'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block w-full px-4 py-3 rounded-xl text-base font-medium transition-colors ${
      isActive
        ? 'bg-temple-cream text-temple-saffron font-semibold border border-temple-border'
        : 'text-temple-brown hover:bg-temple-cream/70'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-temple-bg/95 backdrop-blur-md border-b border-temple-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Temple Brand */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center min-w-0 shrink-0"
          >
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-bold text-temple-brown truncate">
                {t('site.shortName')}
              </span>
              <span className="block text-[11px] text-temple-grey truncate">
                {t('site.locationTag')}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls: Language Switcher + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full bg-temple-cream border border-temple-border p-0.5 text-xs sm:text-sm"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-temple-saffron text-white shadow-xs'
                    : 'text-temple-brown hover:text-temple-saffron'
                }`}
              >
                English
              </button>
              <span className="text-temple-border select-none px-0.5">|</span>
              <button
                type="button"
                onClick={() => setLang('ta')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                  lang === 'ta'
                    ? 'bg-temple-saffron text-white shadow-xs'
                    : 'text-temple-brown hover:text-temple-saffron'
                }`}
              >
                தமிழ்
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t('nav.menuClose') : t('nav.menuOpen')}
              className="xl:hidden p-2 rounded-lg text-temple-brown hover:bg-temple-cream border border-temple-border transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="xl:hidden border-t border-temple-border bg-temple-bg px-4 py-4 space-y-1.5 shadow-lg"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
