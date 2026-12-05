import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { timeToInputValue } from '../../utils/formatters';

export default function DarshanTab() {
  const [timings, setTimings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    adminApi
      .getDarshan()
      .then((res) => setTimings(res.timings || []))
      .catch((err) => setStatus({ type: 'error', message: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (sessionKey, field, value) => {
    setTimings((prev) =>
      prev.map((item) => (item.session_key === sessionKey ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (item) => {
    setSavingKey(item.session_key);
    setStatus({ type: '', message: '' });
    try {
      const res = await adminApi.updateDarshan(item.session_key, {
        title_en: item.title_en,
        title_ta: item.title_ta,
        start_time: timeToInputValue(item.start_time),
        end_time: timeToInputValue(item.end_time),
        note_en: item.note_en || '',
        note_ta: item.note_ta || '',
        is_active: Boolean(item.is_active),
      });
      setTimings((prev) =>
        prev.map((t) => (t.session_key === item.session_key ? res.timing : t))
      );
      setStatus({
        type: 'success',
        message: `${item.session_key.toUpperCase()} Darshan timings saved to database.`,
      });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setSavingKey('');
    }
  };

  if (loading) return <p className="text-sm text-temple-grey">Loading darshan timings...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Daily Darshan Timings</h2>
        <p className="text-sm text-temple-grey mt-1">
          Configure recurring daily morning and evening Darshan hours in both English and Tamil.
        </p>
      </div>

      {status.message && (
        <div
          className={`p-3.5 rounded-xl text-sm border ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {status.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {timings.map((item) => (
          <div key={item.session_key} className="devotional-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-temple-border pb-3">
              <h3 className="text-lg font-bold capitalize text-temple-brown">
                {item.session_key} Darshan
              </h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-temple-cream text-temple-saffron-dark">
                {item.start_time_formatted} – {item.end_time_formatted}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-temple-grey mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  value={timeToInputValue(item.start_time)}
                  onChange={(e) => handleChange(item.session_key, 'start_time', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-temple-grey mb-1">End Time</label>
                <input
                  type="time"
                  value={timeToInputValue(item.end_time)}
                  onChange={(e) => handleChange(item.session_key, 'end_time', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-temple-grey mb-1">
                Title (English)
              </label>
              <input
                type="text"
                value={item.title_en}
                onChange={(e) => handleChange(item.session_key, 'title_en', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-temple-grey mb-1">
                Title (Tamil)
              </label>
              <input
                type="text"
                value={item.title_ta}
                onChange={(e) => handleChange(item.session_key, 'title_ta', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-temple-grey mb-1">
                Notice (English)
              </label>
              <textarea
                rows={2}
                value={item.note_en || ''}
                onChange={(e) => handleChange(item.session_key, 'note_en', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-temple-grey mb-1">
                Notice (Tamil)
              </label>
              <textarea
                rows={2}
                value={item.note_ta || ''}
                onChange={(e) => handleChange(item.session_key, 'note_ta', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
            </div>

            <button
              type="button"
              disabled={savingKey === item.session_key}
              onClick={() => handleSave(item)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {savingKey === item.session_key ? 'Saving...' : `Save ${item.session_key} Timing`}
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
