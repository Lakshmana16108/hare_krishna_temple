import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sunrise,
  Sunset,
  Calendar,
  MapPin,
  Phone,
  ArrowRight,
  Bell,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import { formatDateKolkata, resolveImageUrl } from '../utils/formatters';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function HomePage() {
  const { lang, t, pick, setOverrides } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHome = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getHome();
      setData(res);
      if (res.translations) {
        setOverrides(res.translations);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [setOverrides]);

  useEffect(() => {
    fetchHome();
  }, [fetchHome]);

  const morning = data?.darshan?.find((d) => d.session_key === 'morning');
  const evening = data?.darshan?.find((d) => d.session_key === 'evening');
  const contact = data?.contact;
  const prabhupada = data?.prabhupada;

  return (
    <div>
      {/* A. HERO SECTION — Actual Temple Deity Photograph as Visual Centrepiece */}
      <section className="bg-temple-cream/70 border-b border-temple-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Deity Photograph — Dominant, Uncropped, Respectful */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <figure className="rounded-2xl overflow-hidden bg-[#19130f] border-2 border-temple-gold/40 shadow-xl">
                <img
                  src="/images/temple-deity-altar.jpg"
                  alt={t('hero.deityCaption')}
                  className="w-full h-auto block object-contain"
                />
                <figcaption className="px-4 py-2.5 bg-temple-brown text-temple-cream/90 text-xs sm:text-sm text-center">
                  {t('hero.deityCaption')}
                </figcaption>
              </figure>
            </div>

            {/* Hero Text & Primary Calls to Action */}
            <div className="lg:col-span-5 order-2 lg:order-1 space-y-5">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-temple-saffron bg-white px-3.5 py-1.5 rounded-full border border-temple-border shadow-2xs">
                {t('hero.templeLabel')}
              </span>

              <h1 className="text-3xl sm:text-5xl font-bold text-temple-brown tracking-tight">
                {t('hero.greeting')}
              </h1>

              <p className="text-xl sm:text-2xl font-semibold text-temple-saffron-dark leading-snug">
                {t('hero.heading')}
              </p>

              <p className="text-base text-temple-grey leading-relaxed">
                {t('hero.subtext')}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/darshan-timings"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-temple-saffron text-white font-semibold text-sm sm:text-base hover:bg-temple-saffron-dark transition-colors shadow-sm"
                >
                  <span>{t('hero.ctaDarshan')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/sunday-love-feast"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-temple-brown border border-temple-border font-semibold text-sm sm:text-base hover:bg-temple-cream transition-colors"
                >
                  <span>{t('hero.ctaSunday')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements Strip (when published) */}
      {data?.announcements?.length > 0 && (
        <section className="bg-amber-50/70 border-b border-temple-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-2">
            {data.announcements.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 bg-white rounded-xl p-3.5 border border-temple-border"
              >
                <Bell className="w-5 h-5 text-temple-saffron shrink-0 mt-0.5" />
                <div className="text-sm">
                  <span className="font-semibold text-temple-brown mr-2">
                    {pick(item, 'title')}:
                  </span>
                  <span className="text-temple-grey">{pick(item, 'body')}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading && <LoadingState />}
      {!loading && error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorState message={error} onRetry={fetchHome} />
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* B. DAILY DARSHAN TIMINGS PREVIEW */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-temple-saffron bg-temple-cream px-3 py-1 rounded-full border border-temple-border mb-3">
                {t('darshan.dailyBadge')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-temple-brown">
                {t('darshan.previewTitle')}
              </h2>
              <p className="mt-2.5 text-temple-grey">{t('darshan.previewSubtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {/* Morning Card */}
              <div className="devotional-card p-6 sm:p-8 flex items-start gap-4 hover:border-temple-gold/60 transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-temple-border flex items-center justify-center shrink-0">
                  <Sunrise className="w-6 h-6 text-temple-saffron" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-temple-saffron">
                    {t('darshan.dailyBadge')}
                  </span>
                  <h3 className="text-lg font-bold text-temple-brown mt-1">
                    {morning ? pick(morning, 'title') : t('darshan.morningTitle')}
                  </h3>
                  <p className="text-2xl font-bold text-temple-saffron-dark mt-2">
                    {morning
                      ? `${morning.start_time_formatted} – ${morning.end_time_formatted}`
                      : '4:30 AM – 9:00 AM'}
                  </p>
                </div>
              </div>

              {/* Evening Card */}
              <div className="devotional-card p-6 sm:p-8 flex items-start gap-4 hover:border-temple-gold/60 transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-temple-border flex items-center justify-center shrink-0">
                  <Sunset className="w-6 h-6 text-temple-gold" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-temple-gold">
                    {t('darshan.dailyBadge')}
                  </span>
                  <h3 className="text-lg font-bold text-temple-brown mt-1">
                    {evening ? pick(evening, 'title') : t('darshan.eveningTitle')}
                  </h3>
                  <p className="text-2xl font-bold text-temple-saffron-dark mt-2">
                    {evening
                      ? `${evening.start_time_formatted} – ${evening.end_time_formatted}`
                      : '6:00 PM – 8:00 PM'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <Link
                to="/darshan-timings"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-temple-cream text-temple-brown border border-temple-border font-semibold text-sm hover:border-temple-saffron hover:text-temple-saffron transition-colors"
              >
                <span>{t('darshan.viewFull')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* C. UPCOMING FESTIVALS */}
          <section className="bg-temple-cream/50 border-y border-temple-border py-14 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-temple-brown">
                    {t('festivals.previewTitle')}
                  </h2>
                  <p className="mt-2 text-temple-grey max-w-2xl">
                    {t('festivals.previewSubtitle')}
                  </p>
                </div>
                <Link
                  to="/festivals"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-temple-saffron hover:text-temple-saffron-dark shrink-0"
                >
                  <span>{t('festivals.viewAll')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {data.festivals.length === 0 ? (
                <div className="devotional-card p-8 text-center max-w-2xl mx-auto">
                  <Calendar className="w-8 h-8 text-temple-gold mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-temple-brown mb-2">
                    {t('festivals.emptyTitle')}
                  </h3>
                  <p className="text-sm text-temple-grey leading-relaxed">
                    {t('festivals.emptyText')}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.festivals.map((festival) => (
                    <article
                      key={festival.id}
                      className="devotional-card overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                    >
                      {festival.image_url && (
                        <div className="aspect-video bg-temple-cream overflow-hidden">
                          <img
                            src={resolveImageUrl(festival.image_url)}
                            alt={pick(festival, 'name')}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-temple-saffron mb-2">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDateKolkata(festival.festival_date, lang)}</span>
                        </div>
                        <h3 className="text-lg font-bold text-temple-brown mb-2">
                          {pick(festival, 'name')}
                        </h3>
                        <p className="text-sm text-temple-grey line-clamp-3 mb-4 flex-1">
                          {pick(festival, 'description')}
                        </p>
                        {pick(festival, 'special_program') && (
                          <p className="text-xs text-temple-brown bg-temple-cream px-3 py-2 rounded-lg mb-4 line-clamp-2">
                            {pick(festival, 'special_program')}
                          </p>
                        )}
                        <Link
                          to={`/festivals/${festival.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-temple-saffron hover:text-temple-saffron-dark"
                        >
                          <span>{t('festivals.viewDetails')}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* D. SUNDAY LOVE FEAST PREVIEW */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
            <div className="devotional-card bg-temple-cream/60 p-8 sm:p-12">
              <div className="max-w-3xl mx-auto text-center space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-temple-saffron bg-white px-3.5 py-1 rounded-full border border-temple-border">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('sunday.weeklyBadge')}</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-temple-brown">
                  {t('sunday.previewTitle')}
                </h2>
                <p className="text-base sm:text-lg text-temple-grey leading-relaxed">
                  {t('sunday.previewSubtitle')}
                </p>
                <div className="pt-3">
                  <Link
                    to="/sunday-love-feast"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-temple-saffron text-white font-semibold text-sm sm:text-base hover:bg-temple-saffron-dark transition-colors shadow-sm"
                  >
                    <span>{t('sunday.viewProgram')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* E. ŚRĪLA PRABHUPĀDA INTRODUCTION */}
          <section className="bg-temple-cream/40 border-y border-temple-border py-14 sm:py-16">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="devotional-card p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-5">
                  <div className="rounded-2xl overflow-hidden border border-temple-border bg-temple-cream">
                    <img
                      src={resolveImageUrl(prabhupada?.portrait_url) || '/images/srila-prabhupada.jpg'}
                      alt={t('prabhupada.portraitCaption')}
                      loading="lazy"
                      className="w-full h-auto block object-cover object-top"
                    />
                  </div>
                </div>
                <div className="md:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-temple-saffron">
                    <BookOpen className="w-4 h-4" />
                    <span>{prabhupada ? pick(prabhupada, 'subtitle') : t('prabhupada.subtitle')}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-temple-brown">
                    {t('prabhupada.previewHeading')}
                  </h2>
                  <p className="text-temple-grey leading-relaxed">{t('prabhupada.previewText')}</p>
                  <div className="pt-2">
                    <Link
                      to="/srila-prabhupada"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-temple-brown text-white font-semibold text-sm hover:bg-temple-saffron-dark transition-colors"
                    >
                      <span>{t('prabhupada.previewButton')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* F. TEMPLE CONTACT PREVIEW */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
            <div className="devotional-card p-8 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-temple-brown">
                  {t('contact.previewTitle')}
                </h2>
                <p className="text-temple-grey leading-relaxed">{t('contact.previewSubtitle')}</p>
                <div className="pt-2">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-temple-saffron text-white font-semibold text-sm hover:bg-temple-saffron-dark transition-colors"
                  >
                    <span>{t('contact.contactButton')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="bg-temple-cream rounded-2xl p-6 border border-temple-border space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-temple-saffron mt-0.5 shrink-0" />
                  <address className="not-italic text-sm sm:text-base text-temple-brown leading-relaxed">
                    {contact ? (
                      <>
                        {pick(contact, 'address_line1')},<br />
                        {pick(contact, 'city')},<br />
                        {pick(contact, 'state')} – {contact.postal_code}.
                      </>
                    ) : (
                      <>
                        Thenirkulam New Colony,<br />
                        Tirunelveli,<br />
                        Tamil Nadu – 627358.
                      </>
                    )}
                  </address>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-temple-saffron mt-0.5 shrink-0" />
                  <div className="space-y-1 text-sm sm:text-base font-medium">
                    <a
                      href={`tel:${contact?.phone_primary || '9894012628'}`}
                      className="block text-temple-brown hover:text-temple-saffron"
                    >
                      {contact?.phone_primary || '9894012628'}
                    </a>
                    {(contact?.phone_secondary || !contact) && (
                      <a
                        href={`tel:${contact?.phone_secondary || '9842125355'}`}
                        className="block text-temple-brown hover:text-temple-saffron"
                      >
                        {contact?.phone_secondary || '9842125355'}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
