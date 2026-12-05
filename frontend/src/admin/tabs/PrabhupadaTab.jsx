import { useEffect, useState } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import { resolveImageUrl } from '../../utils/formatters';

export default function PrabhupadaTab() {
  const [content, setContent] = useState(null);
  const [activeLangTab, setActiveLangTab] = useState('en');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    adminApi
      .getPrabhupada()
      .then((res) => setContent(res.content))
      .catch((err) => setStatus({ type: 'error', message: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, []);

  const saveEnglishOnly = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await adminApi.updatePrabhupada({
        subtitle_en: content.subtitle_en,
        heading_en: content.heading_en,
        biography_en: content.biography_en,
      });
      setContent(res.content);
      setStatus({
        type: 'success',
        message: 'English Śrīla Prabhupāda content saved. Tamil content was untouched.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const saveTamilOnly = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await adminApi.updatePrabhupada({
        subtitle_ta: content.subtitle_ta,
        heading_ta: content.heading_ta,
        biography_ta: content.biography_ta,
      });
      setContent(res.content);
      setStatus({
        type: 'success',
        message: 'Tamil Śrīla Prabhupāda content saved. English content was untouched.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const saveDisplaySettings = async () => {
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await adminApi.updatePrabhupada({
        portrait_url: content.portrait_url || null,
        is_published: Boolean(content.is_published),
      });
      setContent(res.content);
      setStatus({ type: 'success', message: 'Portrait and publication status updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-temple-grey">Loading Śrīla Prabhupāda content...</p>;
  if (!content) return <p className="text-sm text-red-700">Content record not found.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Śrīla Prabhupāda Content</h2>
        <p className="text-sm text-temple-grey mt-1 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-temple-saffron shrink-0" />
          <span>
            English and Tamil versions are saved independently so editing one language never overwrites the other.
          </span>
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

      {/* Portrait & Publish Status */}
      <div className="devotional-card p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <img
            src={resolveImageUrl(content.portrait_url) || '/images/srila-prabhupada.jpg'}
            alt="Portrait"
            className="w-16 h-16 rounded-xl object-cover object-top border border-temple-border"
          />
          <div className="flex-1">
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Portrait Image Path
            </label>
            <input
              type="text"
              value={content.portrait_url || ''}
              onChange={(e) => setContent({ ...content, portrait_url: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-temple-brown cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(content.is_published)}
              onChange={(e) => setContent({ ...content, is_published: e.target.checked })}
              className="accent-temple-saffron"
            />
            <span>Published</span>
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={saveDisplaySettings}
            className="px-4 py-2 rounded-xl bg-temple-brown text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </div>

      {/* Separate Language Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActiveLangTab('en')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
            activeLangTab === 'en'
              ? 'bg-temple-saffron text-white border-temple-saffron'
              : 'bg-white text-temple-brown border-temple-border'
          }`}
        >
          English Content
        </button>
        <button
          type="button"
          onClick={() => setActiveLangTab('ta')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
            activeLangTab === 'ta'
              ? 'bg-temple-saffron text-white border-temple-saffron'
              : 'bg-white text-temple-brown border-temple-border'
          }`}
        >
          Tamil Content (தமிழ்)
        </button>
      </div>

      {activeLangTab === 'en' ? (
        <form onSubmit={saveEnglishOnly} className="devotional-card p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Subtitle (English)
            </label>
            <input
              type="text"
              required
              value={content.subtitle_en}
              onChange={(e) => setContent({ ...content, subtitle_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Heading (English)
            </label>
            <input
              type="text"
              required
              value={content.heading_en}
              onChange={(e) => setContent({ ...content, heading_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Complete Biography & Philosophy (English — separate paragraphs with blank lines)
            </label>
            <textarea
              rows={18}
              required
              value={content.biography_en}
              onChange={(e) => setContent({ ...content, biography_en: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm leading-relaxed"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save English Content</span>
          </button>
        </form>
      ) : (
        <form onSubmit={saveTamilOnly} className="devotional-card p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Subtitle (Tamil)
            </label>
            <input
              type="text"
              required
              value={content.subtitle_ta}
              onChange={(e) => setContent({ ...content, subtitle_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Heading (Tamil)
            </label>
            <input
              type="text"
              required
              value={content.heading_ta}
              onChange={(e) => setContent({ ...content, heading_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Complete Biography & Philosophy (Tamil — separate paragraphs with blank lines)
            </label>
            <textarea
              rows={18}
              required
              value={content.biography_ta}
              onChange={(e) => setContent({ ...content, biography_ta: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm leading-relaxed"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Tamil Content</span>
          </button>
        </form>
      )}
    </div>
  );
}
