import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import { formatDateKolkata, resolveImageUrl } from '../utils/formatters';
import SectionHeader from '../components/SectionHeader';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function FestivalsPage() {
  const { lang, t, pick } = useLanguage();
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFestivals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getFestivals();
      setFestivals(res.festivals || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFestivals();
  }, [loadFestivals]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SectionHeader
        eyebrow={t('nav.festivals')}
        title={t('festivals.pageTitle')}
        subtitle={t('festivals.pageSubtitle')}
      />

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadFestivals} />}

      {!loading && !error && festivals.length === 0 && (
        <div className="devotional-card p-10 text-center max-w-2xl mx-auto">
          <Calendar className="w-10 h-10 text-temple-gold mx-auto mb-4" />
          <h2 className="text-xl font-bold text-temple-brown mb-2">
            {t('festivals.emptyTitle')}
          </h2>
          <p className="text-temple-grey leading-relaxed">{t('festivals.emptyText')}</p>
        </div>
      )}

      {!loading && !error && festivals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {festivals.map((festival) => (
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
                  <Calendar className="w-4 h-4" />
                  <span>
                    {formatDateKolkata(festival.festival_date, lang)}
                    {festival.end_date && festival.end_date !== festival.festival_date
                      ? ` – ${formatDateKolkata(festival.end_date, lang)}`
                      : ''}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-temple-brown mb-2">
                  {pick(festival, 'name')}
                </h2>
                <p className="text-sm text-temple-grey leading-relaxed mb-4 flex-1 line-clamp-4">
                  {pick(festival, 'description')}
                </p>
                {pick(festival, 'special_program') && (
                  <div className="bg-temple-cream rounded-xl p-3 text-xs text-temple-brown mb-4 border border-temple-border">
                    <span className="font-semibold block mb-0.5 text-temple-saffron-dark">
                      {t('festivals.specialProgram')}
                    </span>
                    <p className="line-clamp-2">{pick(festival, 'special_program')}</p>
                  </div>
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
  );
}
