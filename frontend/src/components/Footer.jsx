import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Shield } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ contact, darshan }) {
  const { t, pick } = useLanguage();

  const morning = darshan?.find((d) => d.session_key === 'morning');
  const evening = darshan?.find((d) => d.session_key === 'evening');

  return (
    <footer className="bg-temple-cream border-t border-temple-border text-temple-brown mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Temple Identity */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-temple-brown">{t('site.name')}</h2>
            <p className="text-sm text-temple-grey leading-relaxed">{t('site.tagline')}</p>
            <p className="text-xs text-temple-grey leading-relaxed">{t('site.founderTag')}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-temple-saffron mb-3">
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/darshan-timings" className="hover:text-temple-saffron transition-colors">
                  {t('nav.darshan')}
                </Link>
              </li>
              <li>
                <Link to="/festivals" className="hover:text-temple-saffron transition-colors">
                  {t('nav.festivals')}
                </Link>
              </li>
              <li>
                <Link to="/sunday-love-feast" className="hover:text-temple-saffron transition-colors">
                  {t('nav.sunday')}
                </Link>
              </li>
              <li>
                <Link to="/spiritual-classes" className="hover:text-temple-saffron transition-colors">
                  {t('nav.classes')}
                </Link>
              </li>
              <li>
                <Link to="/srila-prabhupada" className="hover:text-temple-saffron transition-colors">
                  {t('nav.prabhupada')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-temple-saffron transition-colors">
                  {t('nav.contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Daily Darshan Summary */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-temple-saffron mb-3">
              {t('footer.timingsTitle')}
            </h3>
            <div className="space-y-2.5 text-sm text-temple-brown">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-temple-saffron mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">{t('darshan.morningTitle')}</p>
                  <p className="text-temple-grey">
                    {morning
                      ? `${morning.start_time_formatted} – ${morning.end_time_formatted}`
                      : '4:30 AM – 9:00 AM'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-temple-gold mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">{t('darshan.eveningTitle')}</p>
                  <p className="text-temple-grey">
                    {evening
                      ? `${evening.start_time_formatted} – ${evening.end_time_formatted}`
                      : '6:00 PM – 8:00 PM'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Temple Address & Phones */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-temple-saffron mb-3">
              {t('footer.contactTitle')}
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-temple-saffron mt-0.5 shrink-0" />
                <address className="not-italic text-temple-grey leading-relaxed">
                  {contact ? (
                    <>
                      {pick(contact, 'address_line1')},<br />
                      {pick(contact, 'city')},<br />
                      {pick(contact, 'state')} – {contact.postal_code}
                    </>
                  ) : (
                    <>
                      Thenirkulam New Colony,<br />
                      Tirunelveli,<br />
                      Tamil Nadu – 627358
                    </>
                  )}
                </address>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-temple-saffron mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <a
                    href={`tel:${contact?.phone_primary || '9894012628'}`}
                    className="block text-temple-brown hover:text-temple-saffron transition-colors"
                  >
                    {contact?.phone_primary || '9894012628'}
                  </a>
                  {(contact?.phone_secondary || !contact) && (
                    <a
                      href={`tel:${contact?.phone_secondary || '9842125355'}`}
                      className="block text-temple-brown hover:text-temple-saffron transition-colors"
                    >
                      {contact?.phone_secondary || '9842125355'}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-temple-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-temple-grey">
          <div className="text-center sm:text-left space-y-1">
            <p className="font-medium text-temple-saffron">{t('footer.mahamantra')}</p>
            <p>{t('footer.rights')}</p>
          </div>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-temple-grey hover:text-temple-saffron transition-colors shrink-0"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t('nav.admin')}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
