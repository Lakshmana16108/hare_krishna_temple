import { useCallback, useEffect, useState } from 'react';
import { Sunrise, Sunset, UtensilsCrossed, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import { LoadingState, ErrorState } from '../components/StatusStates';

function ProgramTimeline({ title, icon: Icon, iconColor, items, pick, t }) {
  return (
    <section className="devotional-card p-6 sm:p-8">
      <div className="flex items-center gap-3 pb-5 mb-6 border-b border-temple-border">
        <div className="w-11 h-11 rounded-xl bg-temple-cream border border-temple-border flex items-center justify-center shrink-0">
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-temple-brown">{title}</h2>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-temple-grey py-4">{t('sunday.emptyText')}</p>
      ) : (
        <ol className="relative border-l-2 border-temple-border ml-3 space-y-5">
          {items.map((item) => (
            <li key={item.id} className="ml-6">
              <span
                className={`absolute -left-[9px] mt-2 w-4 h-4 rounded-full border-2 ${
                  item.is_prasadam
                    ? 'bg-temple-saffron border-amber-100'
                    : 'bg-white border-temple-gold'
                }`}
              />
              <div
                className={`rounded-xl p-4 border transition-colors ${
                  item.is_prasadam
                    ? 'bg-amber-50/70 border-temple-gold/50'
                    : 'bg-temple-bg border-temple-border'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-temple-saffron-dark">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{item.program_time_formatted}</span>
                  </div>
                  {item.is_prasadam && (
                    <span className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold px-2.5 py-1 rounded-full bg-temple-saffron/15 text-temple-saffron-dark">
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      <span>{t('sunday.prasadamBadge')}</span>
                    </span>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-temple-brown mt-1.5">
                  {pick(item, 'title')}
                </h3>
                {pick(item, 'description') && (
                  <p className="text-sm text-temple-grey mt-1 leading-relaxed">
                    {pick(item, 'description')}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function SundayLoveFeastPage() {
  const { t, pick } = useLanguage();
  const [schedule, setSchedule] = useState({ morning: [], evening: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getSundayProgram();
      setSchedule({
        morning: res.morning || [],
        evening: res.evening || [],
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SectionHeader
        eyebrow={t('sunday.weeklyBadge')}
        title={t('sunday.pageTitle')}
        subtitle={t('sunday.welcome')}
      />

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadSchedule} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <ProgramTimeline
            title={t('sunday.morningHeading')}
            icon={Sunrise}
            iconColor="text-temple-saffron"
            items={schedule.morning}
            pick={pick}
            t={t}
          />
          <ProgramTimeline
            title={t('sunday.eveningHeading')}
            icon={Sunset}
            iconColor="text-temple-gold"
            items={schedule.evening}
            pick={pick}
            t={t}
          />
        </div>
      )}
    </div>
  );
}
