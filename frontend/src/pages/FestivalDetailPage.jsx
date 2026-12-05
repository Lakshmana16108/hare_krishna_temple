import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import { formatDateKolkata, resolveImageUrl } from '../utils/formatters';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function FestivalDetailPage() {
  const { slug } = useParams();
  const { lang, t, pick } = useLanguage();
  const [festival, setFestival] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFestival = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getFestivalBySlug(slug);
      setFestival(res.festival);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadFestival();
  }, [loadFestival]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/festivals"
        className="inline-flex items-center gap-2 text-sm font-semibold text-temple-saffron hover:text-temple-saffron-dark mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('festivals.backToList')}</span>
      </Link>

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadFestival} />}

      {!loading && !error && festival && (
        <article className="devotional-card overflow-hidden">
          {festival.image_url && (
            <div className="bg-temple-cream border-b border-temple-border">
              <img
                src={resolveImageUrl(festival.image_url)}
                alt={pick(festival, 'name')}
                className="w-full max-h-[460px] object-contain mx-auto"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-temple-saffron bg-temple-cream px-3.5 py-1.5 rounded-full border border-temple-border">
              <Calendar className="w-4 h-4" />
              <span>
                {formatDateKolkata(festival.festival_date, lang)}
                {festival.end_date && festival.end_date !== festival.festival_date
                  ? ` – ${formatDateKolkata(festival.end_date, lang)}`
                  : ''}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-temple-brown">
              {pick(festival, 'name')}
            </h1>

            <div className="space-y-4 text-temple-brown/90 leading-relaxed whitespace-pre-line">
              {pick(festival, 'description')}
            </div>

            {pick(festival, 'special_program') && (
              <div className="bg-temple-cream/80 rounded-2xl p-6 border border-temple-border space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-temple-saffron-dark uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>{t('festivals.specialProgram')}</span>
                </div>
                <p className="text-temple-brown leading-relaxed whitespace-pre-line">
                  {pick(festival, 'special_program')}
                </p>
              </div>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
