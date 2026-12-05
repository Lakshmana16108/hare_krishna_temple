import { useEffect, useState } from 'react';
import { Calendar, Clock, BookOpen, Bell, Image, Sparkles } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { formatDateKolkata } from '../../utils/formatters';

export default function OverviewTab({ onSelectTab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getOverview()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-temple-grey">Loading overview...</p>;
  if (error) return <p className="text-sm text-red-700 bg-red-50 p-4 rounded-xl">{error}</p>;

  const cards = [
    {
      label: 'Sunday Program Items',
      value: data.stats.sundayPrograms,
      icon: Sparkles,
      tab: 'sunday',
    },
    {
      label: 'Published Festivals',
      value: `${data.stats.publishedFestivals} / ${data.stats.totalFestivals}`,
      icon: Calendar,
      tab: 'festivals',
    },
    {
      label: 'Active Spiritual Classes',
      value: data.stats.activeClasses,
      icon: BookOpen,
      tab: 'classes',
    },
    {
      label: 'Active Announcements',
      value: data.stats.activeAnnouncements,
      icon: Bell,
      tab: 'announcements',
    },
    {
      label: 'Media Assets',
      value: data.stats.mediaAssets,
      icon: Image,
      tab: 'media',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Temple Content Overview</h2>
        <p className="text-sm text-temple-grey mt-1">
          All times and schedules operate in Asia/Kolkata (IST) timezone.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectTab(card.tab)}
              className="devotional-card p-5 text-left hover:border-temple-saffron transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-temple-grey font-medium">{card.label}</span>
                <Icon className="w-5 h-5 text-temple-saffron" />
              </div>
              <p className="text-2xl font-bold text-temple-brown mt-2">{card.value}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="devotional-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-temple-brown flex items-center gap-2">
              <Clock className="w-4 h-4 text-temple-saffron" />
              <span>Daily Darshan Timings</span>
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab('darshan')}
              className="text-xs font-semibold text-temple-saffron hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>
          <div className="space-y-2.5 text-sm">
            {data.darshan.map((d) => (
              <div
                key={d.session_key}
                className="flex items-center justify-between p-3 rounded-xl bg-temple-bg border border-temple-border"
              >
                <span className="capitalize font-medium">{d.session_key} Darshan</span>
                <span className="font-semibold text-temple-saffron-dark">
                  {d.start_time_formatted} – {d.end_time_formatted}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="devotional-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-temple-brown flex items-center gap-2">
              <Calendar className="w-4 h-4 text-temple-saffron" />
              <span>Recent Festivals</span>
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab('festivals')}
              className="text-xs font-semibold text-temple-saffron hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>
          {data.recentFestivals.length === 0 ? (
            <p className="text-sm text-temple-grey">No festivals added yet.</p>
          ) : (
            <div className="space-y-2.5 text-sm">
              {data.recentFestivals.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-temple-bg border border-temple-border"
                >
                  <div>
                    <p className="font-medium text-temple-brown">{f.name_en}</p>
                    <p className="text-xs text-temple-grey">
                      {formatDateKolkata(f.festival_date, 'en')}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      f.is_published
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {f.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
