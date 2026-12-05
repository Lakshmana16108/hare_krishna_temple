import { useCallback, useEffect, useState } from 'react';
import { Sunrise, Sunset, Info, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function DarshanTimingsPage() {
  const { t, pick } = useLanguage();
  const [timings, setTimings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDarshan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getDarshan();
      setTimings(res.timings || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDarshan();
  }, [loadDarshan]);

  const morning = timings.find((item) => item.session_key === 'morning');
  const evening = timings.find((item) => item.session_key === 'evening');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SectionHeader
        eyebrow={t('darshan.dailyBadge')}
        title={t('darshan.pageTitle')}
        subtitle={t('darshan.pageSubtitle')}
      />

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadDarshan} />}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Morning Darshan Card */}
            {morning && (
              <div className="devotional-card p-8 flex flex-col justify-between bg-gradient-to-b from-amber-50/40 to-white">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-temple-border flex items-center justify-center">
                      <Sunrise className="w-7 h-7 text-temple-saffron" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-temple-cream text-temple-saffron border border-temple-border">
                      {t('darshan.dailyBadge')}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-temple-brown">
                    {pick(morning, 'title')}
                  </h2>
                  <div className="mt-5 flex items-baseline flex-wrap gap-2 text-2xl sm:text-3xl font-bold text-temple-saffron-dark">
                    <span>{morning.start_time_formatted}</span>
                    <span className="text-base font-medium text-temple-grey">{t('darshan.to')}</span>
                    <span>{morning.end_time_formatted}</span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-temple-border flex items-center gap-2 text-xs text-temple-grey">
                  <Clock className="w-4 h-4 text-temple-saffron shrink-0" />
                  <span>{t('darshan.pageSubtitle')}</span>
                </div>
              </div>
            )}

            {/* Evening Darshan Card */}
            {evening && (
              <div className="devotional-card p-8 flex flex-col justify-between bg-gradient-to-b from-temple-cream/50 to-white">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-temple-cream border border-temple-border flex items-center justify-center">
                      <Sunset className="w-7 h-7 text-temple-gold" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-temple-cream text-temple-gold border border-temple-border">
                      {t('darshan.dailyBadge')}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-temple-brown">
                    {pick(evening, 'title')}
                  </h2>
                  <div className="mt-5 flex items-baseline flex-wrap gap-2 text-2xl sm:text-3xl font-bold text-temple-saffron-dark">
                    <span>{evening.start_time_formatted}</span>
                    <span className="text-base font-medium text-temple-grey">{t('darshan.to')}</span>
                    <span>{evening.end_time_formatted}</span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-temple-border flex items-center gap-2 text-xs text-temple-grey">
                  <Clock className="w-4 h-4 text-temple-gold shrink-0" />
                  <span>{t('darshan.pageSubtitle')}</span>
                </div>
              </div>
            )}
          </div>

          {/* Schedule Notice */}
          <div className="mt-10 devotional-card bg-temple-cream/70 p-6 flex items-start gap-4">
            <Info className="w-6 h-6 text-temple-saffron shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-temple-brown mb-1">
                {t('darshan.noteTitle')}
              </h3>
              <p className="text-sm sm:text-base text-temple-grey leading-relaxed">
                {pick(morning || evening, 'note') || t('darshan.noteText')}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
