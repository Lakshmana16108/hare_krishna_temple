import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock, User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { publicApi, extractErrorMessage } from '../services/api';
import SectionHeader from '../components/SectionHeader';
import { LoadingState, ErrorState } from '../components/StatusStates';

export default function SpiritualClassesPage() {
  const { t, pick } = useLanguage();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadClasses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.getClasses();
      setClasses(res.classes || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SectionHeader
        eyebrow={t('nav.classes')}
        title={t('classes.pageTitle')}
        subtitle={t('classes.pageSubtitle')}
      />

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} onRetry={loadClasses} />}

      {!loading && !error && classes.length === 0 && (
        <div className="devotional-card p-10 text-center max-w-xl mx-auto">
          <BookOpen className="w-9 h-9 text-temple-gold mx-auto mb-3" />
          <p className="text-temple-grey">{t('classes.emptyText')}</p>
        </div>
      )}

      {!loading && !error && classes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {classes.map((item) => {
            const day = pick(item, 'schedule_day');
            const time = item.schedule_time;
            const teacher = pick(item, 'teacher_name');
            const hasScheduleInfo = Boolean(day || time || teacher);

            return (
              <article
                key={item.id}
                className="devotional-card p-6 sm:p-8 flex flex-col justify-between hover:border-temple-gold/60 transition-colors"
              >
                <div>
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-temple-cream text-temple-saffron border border-temple-border mb-4">
                    {t(`classes.categories.${item.category}`)}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-temple-brown mb-3">
                    {pick(item, 'title')}
                  </h2>
                  <p className="text-temple-grey leading-relaxed whitespace-pre-line">
                    {pick(item, 'description')}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-temple-border space-y-2 text-sm">
                  {hasScheduleInfo ? (
                    <>
                      {day && (
                        <div className="flex items-center gap-2.5 text-temple-brown">
                          <Calendar className="w-4 h-4 text-temple-saffron shrink-0" />
                          <span>
                            <strong className="font-medium">{t('classes.dayLabel')}:</strong> {day}
                          </span>
                        </div>
                      )}
                      {time && (
                        <div className="flex items-center gap-2.5 text-temple-brown">
                          <Clock className="w-4 h-4 text-temple-saffron shrink-0" />
                          <span>
                            <strong className="font-medium">{t('classes.timeLabel')}:</strong> {time}
                          </span>
                        </div>
                      )}
                      {teacher && (
                        <div className="flex items-center gap-2.5 text-temple-brown">
                          <User className="w-4 h-4 text-temple-saffron shrink-0" />
                          <span>
                            <strong className="font-medium">{t('classes.teacherLabel')}:</strong>{' '}
                            {teacher}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-temple-grey italic">{t('classes.schedulePending')}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
